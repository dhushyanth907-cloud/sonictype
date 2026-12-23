import { useCallback, useEffect, useRef, useState } from 'react';
import { generateText } from '../utils/generateText.js';
import { playErrorSound, playKeySound } from '../audio/synth.js';
import { cancelSpeech, speakKey } from '../audio/speech.js';
import {
  calculateAccuracy,
  calculateRawWpm,
  calculateWpm,
  countCompletedWords,
  countCorrectChars,
  countTotalWords,
} from '../utils/stats.js';

const APPEND_BUFFER_CHARS = 120;
const SECTION_APPEND_BUFFER_CHARS = 200;
const FOCUS_APPEND_BUFFER_CHARS = 950;
const TICK_INTERVAL_MS = 200;

function isSectionMode(mode) {
  return mode === 'quotes' || mode === 'para';
}

function getTestConfig(mode, length) {
  if (mode === 'custom' || mode === 'classic') {
    return {
      isTimed: false,
      durationSeconds: null,
      wordCount: null,
      sectionCount: null,
      trackSectionProgress: false,
    };
  }
  if (mode === 'quotes' && length === 'single') {
    return {
      isTimed: false,
      durationSeconds: null,
      wordCount: null,
      sectionCount: 1,
      trackSectionProgress: false,
    };
  }
  if (mode === 'quotes' && length === '5quotes') {
    return {
      isTimed: false,
      durationSeconds: null,
      wordCount: null,
      sectionCount: 5,
      trackSectionProgress: true,
    };
  }
  if (mode === 'para' && length === '1para') {
    return {
      isTimed: false,
      durationSeconds: null,
      wordCount: null,
      sectionCount: 1,
      trackSectionProgress: true,
    };
  }
  if (mode === 'para' && length === '3paras') {
    return {
      isTimed: false,
      durationSeconds: null,
      wordCount: null,
      sectionCount: 3,
      trackSectionProgress: true,
    };
  }
  if (length.endsWith('s')) {
    return {
      isTimed: true,
      durationSeconds: parseInt(length, 10),
      wordCount: null,
      sectionCount: null,
      trackSectionProgress: false,
    };
  }
  return {
    isTimed: false,
    durationSeconds: null,
    wordCount: parseInt(length, 10),
    sectionCount: null,
    trackSectionProgress: false,
  };
}

function countCompletedSections(ranges, cursorIndex, isFinished = false) {
  if (!ranges || ranges.length === 0) return 0;
  if (isFinished) return ranges.length;
  let done = 0;
  for (const range of ranges) {
    if (cursorIndex > range.end) {
      done += 1;
    }
  }
  return done;
}

function getAuthorAtCursor(quoteRanges, cursorIndex) {
  if (!quoteRanges || quoteRanges.length === 0) return null;
  for (const range of quoteRanges) {
    if (cursorIndex <= range.end) {
      return range.author;
    }
  }
  return quoteRanges[quoteRanges.length - 1].author;
}

function createInitialPayload(
  mode,
  wordSet,
  config,
  customText,
  classicExerciseId,
  weakKeys,
  lastItem = '',
  expanded = false
) {
  return generateText({
    mode,
    wordSet,
    isTimed: config.isTimed,
    wordCount: config.wordCount ?? 25,
    sectionCount: config.sectionCount,
    quoteCount: config.sectionCount ?? 1,
    customText,
    classicExerciseId,
    weakKeys,
    lastItem,
    append: false,
    expanded,
  });
}

function countCorrectExcludingAuto(userInput, targetText, autoIndents) {
  if (!autoIndents || autoIndents.length === 0) {
    return countCorrectChars(userInput, targetText);
  }

  let autoCount = 0;
  for (const range of autoIndents) {
    if (range.end <= userInput.length) {
      autoCount += range.end - range.start;
    } else if (range.start < userInput.length) {
      autoCount += userInput.length - range.start;
    }
  }

  return Math.max(0, countCorrectChars(userInput, targetText) - autoCount);
}

function deleteLastWord(str) {
  if (!str.length) return '';
  let i = str.length;
  while (i > 0 && (str[i - 1] === ' ' || str[i - 1] === '\n')) {
    i -= 1;
  }
  while (i > 0 && str[i - 1] !== ' ' && str[i - 1] !== '\n') {
    i -= 1;
  }
  return str.slice(0, i);
}

function buildInitialStats(config) {
  return {
    wpm: 0,
    rawWpm: 0,
    accuracy: 100,
    elapsedSeconds: 0,
    remainingSeconds: config.isTimed ? config.durationSeconds : null,
    progress: 0,
  };
}

function buildEmptyAnalytics() {
  return {
    samples: [],
    weakKeys: {},
    mistakePairs: {},
  };
}

export function useTypingEngine({
  mode,
  wordSet = 'mixed',
  length,
  errorRule,
  sound = 'mech',
  customText = '',
  customVersion = 0,
  classicExerciseId = 1,
  weakKeys = {},
  paused = false,
  zen = false,
  onExitZen = null,
}) {
  const config = getTestConfig(mode, length);
  const configKey = `${mode}|${mode === 'words' ? wordSet : ''}|${length}|${errorRule}|${customVersion}|${classicExerciseId}`;

  const [initialPayload] = useState(() =>
    createInitialPayload(mode, wordSet, config, customText, classicExerciseId, weakKeys)
  );
  const [targetText, setTargetText] = useState(initialPayload.text);
  const [sectionRanges, setSectionRanges] = useState(
    initialPayload.ranges || initialPayload.quoteRanges || []
  );
  const [focusKeys, setFocusKeys] = useState(initialPayload.focusKeys || []);
  const [userInput, setUserInput] = useState('');
  const [status, setStatus] = useState('idle'); // 'idle' | 'running' | 'finished'
  const [isFocused, setIsFocused] = useState(false);
  const [restartArmed, setRestartArmed] = useState(false);
  const [stats, setStats] = useState(() => buildInitialStats(config));
  const [results, setResults] = useState(null);
  const [lastKeystroke, setLastKeystroke] = useState(null);

  const textareaRef = useRef(null);
  const timerRef = useRef(null);
  const prevConfigKeyRef = useRef(configKey);

  // Refs as synchronous source of truth (prevents stale closures & StrictMode double-counting)
  const modeRef = useRef(mode);
  const wordSetRef = useRef(wordSet);
  const configRef = useRef(config);
  const errorRuleRef = useRef(errorRule);
  const soundRef = useRef(sound);
  const customTextRef = useRef(customText);
  const classicExerciseIdRef = useRef(classicExerciseId);
  const weakKeysRef = useRef(weakKeys);
  const pausedRef = useRef(paused);
  const zenRef = useRef(zen);
  const onExitZenRef = useRef(onExitZen);
  const lastItemRef = useRef(initialPayload.lastItem);
  const sectionDeckRef = useRef(initialPayload.deck || null);
  const targetTextRef = useRef(initialPayload.text);
  const sectionRangesRef = useRef(initialPayload.ranges || initialPayload.quoteRanges || []);
  const userInputRef = useRef('');
  const statusRef = useRef('idle');
  const restartArmedRef = useRef(false);
  const autoIndentsRef = useRef([]);
  const lastKeyDownRepeatRef = useRef(false);

  const startTimeRef = useRef(null);
  const lastSampledSecondRef = useRef(0);
  const totalKeystrokesRef = useRef(0);
  const correctKeystrokesRef = useRef(0);
  const errorsThisSecondRef = useRef(0);
  const keystrokeIdRef = useRef(0);
  const finishIdRef = useRef(0);
  const analyticsRef = useRef(buildEmptyAnalytics());

  modeRef.current = mode;
  wordSetRef.current = wordSet;
  configRef.current = config;
  errorRuleRef.current = errorRule;
  soundRef.current = sound;
  customTextRef.current = customText;
  classicExerciseIdRef.current = classicExerciseId;
  weakKeysRef.current = weakKeys;
  pausedRef.current = paused;
  zenRef.current = zen;
  onExitZenRef.current = onExitZen;

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const disarmRestart = useCallback(() => {
    if (restartArmedRef.current) {
      restartArmedRef.current = false;
      setRestartArmed(false);
    }
  }, []);

  const keepCursorAtEnd = useCallback(() => {
    const el = textareaRef.current;
    if (!el || pausedRef.current) return;
    const len = el.value.length;
    if (el.selectionStart !== len || el.selectionEnd !== len) {
      el.setSelectionRange(len, len);
    }
  }, []);

  const focusInput = useCallback(() => {
    const el = textareaRef.current;
    if (!el || pausedRef.current) return;
    el.focus({ preventScroll: true });
    const len = el.value.length;
    el.setSelectionRange(len, len);
  }, []);

  const recordError = useCallback((targetChar, typedChar) => {
    errorsThisSecondRef.current += 1;
    const analytics = analyticsRef.current;
    analytics.weakKeys[targetChar] = (analytics.weakKeys[targetChar] || 0) + 1;
    if (!analytics.mistakePairs[targetChar]) {
      analytics.mistakePairs[targetChar] = {};
    }
    analytics.mistakePairs[targetChar][typedChar] =
      (analytics.mistakePairs[targetChar][typedChar] || 0) + 1;
  }, []);

  const computeProgress = useCallback((input, target, elapsedSeconds, cfg) => {
    if (cfg.isTimed) {
      return Math.min(100, Math.max(0, (elapsedSeconds / cfg.durationSeconds) * 100));
    }
    if (cfg.trackSectionProgress) {
      return target.length > 0
        ? Math.min(100, Math.max(0, (input.length / target.length) * 100))
        : 0;
    }
    const total = countTotalWords(target);
    if (total === 0) return 0;
    const done = countCompletedWords(input, target);
    return Math.min(100, Math.max(0, (done / total) * 100));
  }, []);

  const finishTest = useCallback(
    (forcedElapsedMs = null, { endedEarly = false } = {}) => {
      if (statusRef.current === 'finished') return;
      clearTimer();
      cancelSpeech();

      const cfg = configRef.current;
      const nowElapsed =
        startTimeRef.current !== null ? performance.now() - startTimeRef.current : 0;
      const elapsedMs =
        forcedElapsedMs !== null
          ? forcedElapsedMs
          : cfg.isTimed
            ? Math.min(nowElapsed, cfg.durationSeconds * 1000)
            : nowElapsed;

      const correctChars = countCorrectExcludingAuto(
        userInputRef.current,
        targetTextRef.current,
        autoIndentsRef.current
      );
      const wpm = calculateWpm(correctChars, elapsedMs);
      const rawWpm = calculateRawWpm(totalKeystrokesRef.current, elapsedMs);
      const accuracy = calculateAccuracy(
        correctKeystrokesRef.current,
        totalKeystrokesRef.current
      );

      const finalSecond =
        cfg.isTimed && !endedEarly
          ? cfg.durationSeconds
          : Math.max(1, Math.ceil(elapsedMs / 1000));

      const analytics = analyticsRef.current;
      if (cfg.isTimed && !endedEarly) {
        while (lastSampledSecondRef.current < finalSecond) {
          lastSampledSecondRef.current += 1;
          const isLast = lastSampledSecondRef.current === finalSecond;
          analytics.samples.push({
            second: lastSampledSecondRef.current,
            wpm: isLast ? wpm : calculateWpm(correctChars, lastSampledSecondRef.current * 1000),
            errors: isLast ? errorsThisSecondRef.current : 0,
          });
          if (isLast) errorsThisSecondRef.current = 0;
        }
      } else if (finalSecond > lastSampledSecondRef.current) {
        while (lastSampledSecondRef.current < finalSecond) {
          lastSampledSecondRef.current += 1;
          const isLast = lastSampledSecondRef.current === finalSecond;
          analytics.samples.push({
            second: lastSampledSecondRef.current,
            wpm: isLast ? wpm : calculateWpm(correctChars, lastSampledSecondRef.current * 1000),
            errors: isLast ? errorsThisSecondRef.current : 0,
          });
          if (isLast) errorsThisSecondRef.current = 0;
        }
      }

      const elapsedSeconds =
        cfg.isTimed && !endedEarly
          ? cfg.durationSeconds
          : Math.floor(elapsedMs / 1000);
      const remainingSeconds = cfg.isTimed
        ? endedEarly
          ? Math.max(0, cfg.durationSeconds - elapsedSeconds)
          : 0
        : null;
      const progress = endedEarly
        ? computeProgress(userInputRef.current, targetTextRef.current, elapsedSeconds, cfg)
        : 100;

      const finalStats = {
        wpm,
        rawWpm,
        accuracy,
        elapsedSeconds,
        remainingSeconds,
        progress,
      };

      statusRef.current = 'finished';
      finishIdRef.current += 1;
      const wrongKeystrokes = Math.max(0, totalKeystrokesRef.current - correctKeystrokesRef.current);

      setStatus('finished');
      setStats(finalStats);
      setResults({
        ...finalStats,
        finishId: finishIdRef.current,
        endedEarly: Boolean(endedEarly),
        elapsedMs,
        finalCorrect: correctChars,
        wrongKeystrokes,
        samples: analytics.samples.map((s) => ({ ...s })),
        weakKeys: { ...analytics.weakKeys },
        mistakePairs: Object.fromEntries(
          Object.entries(analytics.mistakePairs).map(([k, v]) => [k, { ...v }])
        ),
        totalKeystrokes: totalKeystrokesRef.current,
        correctKeystrokes: correctKeystrokesRef.current,
      });
    },
    [clearTimer, computeProgress]
  );

  const stop = useCallback(() => {
    if (statusRef.current !== 'running') return;
    finishTest(null, { endedEarly: true });
  }, [finishTest]);

  const tick = useCallback(() => {
    if (statusRef.current !== 'running' || startTimeRef.current === null) return;

    const cfg = configRef.current;
    const elapsedMs = performance.now() - startTimeRef.current;

    if (cfg.isTimed && elapsedMs >= cfg.durationSeconds * 1000) {
      finishTest(cfg.durationSeconds * 1000);
      return;
    }

    const wholeSeconds = Math.floor(elapsedMs / 1000);
    if (wholeSeconds > lastSampledSecondRef.current) {
      const correctChars = countCorrectExcludingAuto(
        userInputRef.current,
        targetTextRef.current,
        autoIndentsRef.current
      );
      const wpm = calculateWpm(correctChars, elapsedMs);
      const rawWpm = calculateRawWpm(totalKeystrokesRef.current, elapsedMs);
      const accuracy = calculateAccuracy(
        correctKeystrokesRef.current,
        totalKeystrokesRef.current
      );

      while (lastSampledSecondRef.current < wholeSeconds) {
        lastSampledSecondRef.current += 1;
        const isCurrent = lastSampledSecondRef.current === wholeSeconds;
        analyticsRef.current.samples.push({
          second: lastSampledSecondRef.current,
          wpm: calculateWpm(correctChars, lastSampledSecondRef.current * 1000),
          errors: isCurrent ? errorsThisSecondRef.current : 0,
        });
        if (isCurrent) {
          errorsThisSecondRef.current = 0;
        }
      }

      const remainingSeconds = cfg.isTimed
        ? Math.max(0, cfg.durationSeconds - wholeSeconds)
        : null;
      const progress = computeProgress(
        userInputRef.current,
        targetTextRef.current,
        wholeSeconds,
        cfg
      );

      setStats({
        wpm,
        rawWpm,
        accuracy,
        elapsedSeconds: wholeSeconds,
        remainingSeconds,
        progress,
      });
    }
  }, [computeProgress, finishTest]);

  const startTest = useCallback(() => {
    if (statusRef.current !== 'idle') return;
    startTimeRef.current = performance.now();
    lastSampledSecondRef.current = 0;
    statusRef.current = 'running';
    setStatus('running');
    clearTimer();
    timerRef.current = setInterval(tick, TICK_INTERVAL_MS);
  }, [clearTimer, tick]);

  const resetTest = useCallback(
    (shouldFocus = true) => {
      clearTimer();
      cancelSpeech();
      disarmRestart();

      const cfg = configRef.current;
      const payload = createInitialPayload(
        modeRef.current,
        wordSetRef.current,
        cfg,
        customTextRef.current,
        classicExerciseIdRef.current,
        weakKeysRef.current,
        lastItemRef.current,
        zenRef.current
      );

      lastItemRef.current = payload.lastItem;
      sectionDeckRef.current = payload.deck || null;
      targetTextRef.current = payload.text;
      const nextRanges = payload.ranges || payload.quoteRanges || [];
      sectionRangesRef.current = nextRanges;
      userInputRef.current = '';
      autoIndentsRef.current = [];
      statusRef.current = 'idle';
      startTimeRef.current = null;
      lastSampledSecondRef.current = 0;
      totalKeystrokesRef.current = 0;
      correctKeystrokesRef.current = 0;
      errorsThisSecondRef.current = 0;
      analyticsRef.current = buildEmptyAnalytics();

      setTargetText(payload.text);
      setSectionRanges(nextRanges);
      setFocusKeys(payload.focusKeys || []);
      setUserInput('');
      setStatus('idle');
      setStats(buildInitialStats(cfg));
      setResults(null);
      setLastKeystroke(null);

      if (shouldFocus && !pausedRef.current) {
        requestAnimationFrame(() => focusInput());
      }

      if (soundRef.current === 'voice-prompt' && !pausedRef.current && payload.text.length > 0) {
        speakKey(payload.text[0]);
      }
    },
    [clearTimer, disarmRestart, focusInput]
  );

  // Reset when mode, length, errorRule, or submitted custom text changes (skip initial mount)
  useEffect(() => {
    if (prevConfigKeyRef.current !== configKey) {
      prevConfigKeyRef.current = configKey;
      resetTest(true);
    }
  }, [configKey, resetTest]);

  // Top up timed tests when entering Focus mode so the expanded viewport stays filled
  useEffect(() => {
    if (!zen || statusRef.current === 'finished') return;
    const cfg = configRef.current;
    if (!cfg.isTimed) return;

    const activeMode = modeRef.current;
    const sectionMode = isSectionMode(activeMode);
    let target = targetTextRef.current;
    const currentLen = userInputRef.current.length;
    let changed = false;
    let rangesAdded = false;

    while (target.length - currentLen < FOCUS_APPEND_BUFFER_CHARS) {
      const sep = activeMode === 'code' ? '\n\n' : sectionMode ? '\n' : ' ';
      const more = generateText({
        mode: activeMode,
        wordSet: wordSetRef.current,
        isTimed: true,
        weakKeys: weakKeysRef.current,
        lastItem: lastItemRef.current,
        append: true,
        expanded: true,
        baseOffset: sectionMode ? target.length + sep.length : 0,
        deck: activeMode === 'para' ? sectionDeckRef.current : null,
      });
      lastItemRef.current = more.lastItem;
      if (activeMode === 'para') {
        sectionDeckRef.current = more.deck || null;
      }
      target = `${target}${sep}${more.text}`;
      changed = true;
      const appendedRanges = more.ranges || more.quoteRanges;
      if (sectionMode && appendedRanges?.length) {
        sectionRangesRef.current = [...sectionRangesRef.current, ...appendedRanges];
        rangesAdded = true;
      }
      if (!more.text) break;
    }

    if (changed) {
      targetTextRef.current = target;
      setTargetText(target);
    }
    if (rangesAdded) {
      setSectionRanges(sectionRangesRef.current);
    }
  }, [zen]);

  // Cancel speech when tab is hidden or modals open
  useEffect(() => {
    if (paused) {
      cancelSpeech();
    }
  }, [paused]);

  // Sync initial focus state, cancel speech on hidden tab, & cleanup timer on unmount
  useEffect(() => {
    if (!pausedRef.current) {
      focusInput();
      setIsFocused(document.activeElement === textareaRef.current);
    }

    const handleVisibility = () => {
      if (document.hidden) cancelSpeech();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      cancelSpeech();
      clearTimer();
    };
  }, [clearTimer, focusInput]);

  const applyDeletion = useCallback(
    (nextValue, playAudio = true) => {
      if (statusRef.current === 'finished') return;

      // Trim any auto-indent ranges invalidated by deletion
      while (autoIndentsRef.current.length > 0) {
        const top = autoIndentsRef.current[autoIndentsRef.current.length - 1];
        if (top.end > nextValue.length) {
          autoIndentsRef.current.pop();
        } else {
          break;
        }
      }

      userInputRef.current = nextValue;
      setUserInput(nextValue);

      if (playAudio) {
        const activeSound = soundRef.current;
        if (activeSound === 'voice-feedback') {
          speakKey('Backspace');
        } else if (activeSound === 'voice-prompt') {
          const nextChar = targetTextRef.current[nextValue.length];
          if (nextChar) speakKey(nextChar);
        } else {
          playKeySound(activeSound, { isError: false });
        }
      }

      const cfg = configRef.current;
      if (!cfg.isTimed) {
        const progress = computeProgress(nextValue, targetTextRef.current, 0, cfg);
        setStats((prev) => (prev.progress === progress ? prev : { ...prev, progress }));
      }
    },
    [computeProgress]
  );

  const handleInputChange = useCallback(
    (e) => {
      if (pausedRef.current || statusRef.current === 'finished') return;

      const prev = userInputRef.current;
      const rawNext = e.target.value;

      if (rawNext.length < prev.length) {
        // Check if single Backspace is right after an auto-filled code indent
        const isSingleBackspace = rawNext.length === prev.length - 1;
        const topIndent =
          autoIndentsRef.current.length > 0
            ? autoIndentsRef.current[autoIndentsRef.current.length - 1]
            : null;

        if (isSingleBackspace && topIndent && topIndent.end === prev.length) {
          autoIndentsRef.current.pop();
          applyDeletion(prev.slice(0, topIndent.start));
          requestAnimationFrame(() => keepCursorAtEnd());
          return;
        }

        // Deletion (Backspace) — keep prefix only, never erase analytics counts
        applyDeletion(prev.slice(0, rawNext.length));
        return;
      }

      if (rawNext.length === prev.length) return;

      const added = rawNext.slice(prev.length);
      let current = prev;
      let target = targetTextRef.current;
      let targetChanged = false;
      let rangesAppended = false;
      const cfg = configRef.current;
      const rule = errorRuleRef.current;
      const activeMode = modeRef.current;
      const sectionMode = isSectionMode(activeMode);
      const activeSound = soundRef.current;
      const isRepeat = lastKeyDownRepeatRef.current;
      lastKeyDownRepeatRef.current = false;
      let latestKeystroke = null;
      let audioPlayedThisEvent = false;

      for (let i = 0; i < added.length; i += 1) {
        if (statusRef.current === 'finished') break;

        const typedChar = added[i];
        const isBlockedInStop =
          rule === 'stop' &&
          current.length > 0 &&
          current[current.length - 1] !== target[current.length - 1];

        let keyIsError = false;
        let isMatch = false;

        if (isBlockedInStop) {
          const expectedChar = target[current.length - 1];
          isMatch = typedChar === expectedChar;
          keyIsError = true;
          totalKeystrokesRef.current += 1;
          if (!isMatch) {
            recordError(expectedChar, typedChar);
          }
          keystrokeIdRef.current += 1;
          latestKeystroke = { char: typedChar, correct: false, id: keystrokeIdRef.current };
        } else {
          if (statusRef.current === 'idle') {
            startTest();
          }

          if (current.length >= target.length) {
            break;
          }

          const expectedChar = target[current.length];
          isMatch = typedChar === expectedChar;
          keyIsError = !isMatch;
          current += typedChar;
          totalKeystrokesRef.current += 1;

          if (isMatch) {
            correctKeystrokesRef.current += 1;
          } else {
            recordError(expectedChar, typedChar);
          }

          keystrokeIdRef.current += 1;
          latestKeystroke = { char: typedChar, correct: isMatch, id: keystrokeIdRef.current };
        }

        // Single trigger point for keystroke audio (error buzz replaces normal click)
        if (i === added.length - 1) {
          audioPlayedThisEvent = true;
          if (keyIsError) {
            playErrorSound(activeSound, { repeat: isRepeat });
            if (activeSound === 'voice-feedback') {
              speakKey(typedChar);
            }
          } else if (activeSound === 'voice-feedback') {
            speakKey(typedChar);
          } else if (activeSound !== 'voice-prompt') {
            playKeySound(activeSound, { isError: false });
          }
        }

        if (isBlockedInStop) {
          continue;
        }

        // Code mode: after a correct Enter, auto-fill the next line's leading spaces
        if (activeMode === 'code' && isMatch && typedChar === '\n') {
          let indentEnd = current.length;
          while (indentEnd < target.length && target[indentEnd] === ' ') {
            indentEnd += 1;
          }
          if (indentEnd > current.length) {
            const start = current.length;
            current += target.slice(start, indentEnd);
            autoIndentsRef.current.push({ start, end: indentEnd });
          }
        }

        const appendBuffer = zenRef.current
          ? FOCUS_APPEND_BUFFER_CHARS
          : sectionMode
            ? SECTION_APPEND_BUFFER_CHARS
            : APPEND_BUFFER_CHARS;
        if (cfg.isTimed && target.length - current.length < appendBuffer) {
          const sep = activeMode === 'code' ? '\n\n' : sectionMode ? '\n' : ' ';
          const more = generateText({
            mode: activeMode,
            wordSet: wordSetRef.current,
            isTimed: true,
            weakKeys: weakKeysRef.current,
            lastItem: lastItemRef.current,
            append: true,
            expanded: zenRef.current,
            baseOffset: sectionMode ? target.length + sep.length : 0,
            deck: activeMode === 'para' ? sectionDeckRef.current : null,
          });
          lastItemRef.current = more.lastItem;
          if (activeMode === 'para') {
            sectionDeckRef.current = more.deck || null;
          }
          target = `${target}${sep}${more.text}`;
          targetChanged = true;
          const appendedRanges = more.ranges || more.quoteRanges;
          if (sectionMode && appendedRanges?.length) {
            sectionRangesRef.current = [...sectionRangesRef.current, ...appendedRanges];
            rangesAppended = true;
          }
        }

        if (!cfg.isTimed && current.length === target.length) {
          const canFinish = rule === 'flow' || isMatch;
          if (canFinish) {
            userInputRef.current = current;
            if (targetChanged) {
              targetTextRef.current = target;
              setTargetText(target);
            }
            setUserInput(current);
            setLastKeystroke(latestKeystroke);
            finishTest();
            return;
          }
        }
      }

      // Voice Prompt speaks the next target character after the keystroke (if not finished)
      if (
        audioPlayedThisEvent &&
        activeSound === 'voice-prompt' &&
        statusRef.current !== 'finished'
      ) {
        const nowBlocked =
          rule === 'stop' &&
          current.length > 0 &&
          current[current.length - 1] !== target[current.length - 1];
        if (nowBlocked) {
          speakKey('Backspace');
        } else if (current.length < target.length) {
          speakKey(target[current.length]);
        }
      }

      if (latestKeystroke) {
        setLastKeystroke(latestKeystroke);
      }

      if (targetChanged) {
        targetTextRef.current = target;
        setTargetText(target);
      }

      if (rangesAppended) {
        setSectionRanges(sectionRangesRef.current);
      }

      if (current !== prev) {
        userInputRef.current = current;
        setUserInput(current);

        if (!cfg.isTimed) {
          const progress = computeProgress(current, target, 0, cfg);
          setStats((prevStats) =>
            prevStats.progress === progress ? prevStats : { ...prevStats, progress }
          );
        }
      } else {
        // Sync cursor to end when Stop-on-Error blocks input
        requestAnimationFrame(() => keepCursorAtEnd());
      }
    },
    [applyDeletion, computeProgress, finishTest, keepCursorAtEnd, recordError, startTest]
  );

  const handleKeyDown = useCallback(
    (e) => {
      if (pausedRef.current) return;
      lastKeyDownRepeatRef.current = Boolean(e.repeat);

      // Tab arms restart (leave Shift+Tab alone for keyboard navigation)
      if (e.key === 'Tab') {
        if (!e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey) {
          e.preventDefault();
          restartArmedRef.current = true;
          setRestartArmed(true);
        } else {
          disarmRestart();
        }
        return;
      }

      // Enter confirms restart when armed, otherwise types a newline
      if (e.key === 'Enter' && restartArmedRef.current) {
        e.preventDefault();
        resetTest(true);
        return;
      }

      // Esc exits Focus mode when on; otherwise stops a running test early
      if (e.key === 'Escape') {
        if (e.repeat) {
          e.preventDefault();
          return;
        }
        if (zenRef.current) {
          e.preventDefault();
          onExitZenRef.current?.();
          return;
        }
        if (statusRef.current === 'running') {
          e.preventDefault();
          stop();
          return;
        }
      }

      // Any other key disarms restart
      if (restartArmedRef.current) {
        disarmRestart();
      }

      if (statusRef.current === 'finished') {
        e.preventDefault();
        return;
      }

      // Consistent Ctrl+Backspace / Alt+Backspace word deletion across platforms
      if (e.key === 'Backspace' && (e.ctrlKey || e.altKey)) {
        e.preventDefault();
        const next = deleteLastWord(userInputRef.current);
        applyDeletion(next);
        requestAnimationFrame(() => keepCursorAtEnd());
        return;
      }

      // Atomic Backspace removal of auto-filled code indentation
      if (e.key === 'Backspace' && autoIndentsRef.current.length > 0) {
        const top = autoIndentsRef.current[autoIndentsRef.current.length - 1];
        if (top.end === userInputRef.current.length) {
          e.preventDefault();
          autoIndentsRef.current.pop();
          applyDeletion(userInputRef.current.slice(0, top.start));
          requestAnimationFrame(() => keepCursorAtEnd());
        }
      }
    },
    [applyDeletion, disarmRestart, keepCursorAtEnd, resetTest, stop]
  );

  const handleFocus = useCallback(() => {
    setIsFocused(true);
    requestAnimationFrame(() => keepCursorAtEnd());
  }, [keepCursorAtEnd]);

  const handleBlur = useCallback(() => {
    setIsFocused(false);
    lastKeyDownRepeatRef.current = false;
    disarmRestart();
  }, [disarmRestart]);

  // Determine caret index (Stop-on-Error keeps caret on the wrong trailing char)
  const hasStopError =
    errorRule === 'stop' &&
    userInput.length > 0 &&
    userInput[userInput.length - 1] !== targetText[userInput.length - 1];

  const caretIndex = hasStopError ? userInput.length - 1 : userInput.length;
  const author =
    mode === 'quotes' ? getAuthorAtCursor(sectionRanges, caretIndex) : null;
  const expectedChar =
    status !== 'finished' && !hasStopError && userInput.length < targetText.length
      ? targetText[userInput.length]
      : null;
  const totalWords = config.isTimed ? null : countTotalWords(targetText);
  const completedWords = config.isTimed ? null : countCompletedWords(userInput, targetText);
  const totalSections = config.trackSectionProgress ? sectionRanges.length : null;
  const completedSections = config.trackSectionProgress
    ? countCompletedSections(sectionRanges, caretIndex, status === 'finished')
    : null;
  const sectionLabel =
    mode === 'para' ? (totalSections === 1 ? 'para' : 'paras') : 'quotes';

  return {
    textareaRef,
    targetText,
    author,
    focusKeys,
    userInput,
    status,
    isFocused,
    restartArmed,
    stats,
    results,
    lastKeystroke,
    hasStopError,
    expectedChar,
    isTimed: config.isTimed,
    caretIndex,
    totalWords,
    completedWords,
    totalSections,
    completedSections,
    sectionLabel,
    focusInput,
    keepCursorAtEnd,
    handleInputChange,
    handleKeyDown,
    handleFocus,
    handleBlur,
    resetTest,
    stop,
  };
}
