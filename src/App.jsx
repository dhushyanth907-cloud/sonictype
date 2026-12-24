import { useCallback, useEffect, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import ControlBar from './components/ControlBar.jsx';
import StatsRow from './components/StatsRow.jsx';
import TypingArea from './components/TypingArea.jsx';
import VirtualKeyboard from './components/VirtualKeyboard.jsx';
import FooterHint from './components/FooterHint.jsx';
import ZenHint from './components/ZenHint.jsx';
import CustomTextModal from './components/CustomTextModal.jsx';
import ResultsModal from './components/ResultsModal.jsx';
import { useTypingEngine } from './hooks/useTypingEngine.js';
import { unlockAudio } from './audio/synth.js';
import { cancelSpeech, isSpeechSupported, speakKey } from './audio/speech.js';
import {
  loadClassicExercise,
  loadInitialModeState,
  loadParaLength,
  loadQuotesLength,
  loadSound,
  loadTheme,
  loadWeakKeys,
  recordFinishedTest,
  saveClassicExercise,
  saveMode,
  saveParaLength,
  saveQuotesLength,
  saveSound,
  saveTheme,
  saveWordSet,
} from './utils/storage.js';

const VOICE_MODES = new Set(['voice-prompt', 'voice-feedback']);

export default function App() {
  const speechSupported = isSpeechSupported();

  const [theme, setTheme] = useState(() => loadTheme());
  const [initialModeState] = useState(() => loadInitialModeState());
  const [mode, setMode] = useState(initialModeState.mode);
  const [wordSet, setWordSet] = useState(initialModeState.wordSet);
  const [length, setLength] = useState('30s');
  const [quotesLength, setQuotesLength] = useState(() => loadQuotesLength());
  const [paraLength, setParaLength] = useState(() => loadParaLength());
  const [classicExerciseId, setClassicExerciseId] = useState(() => loadClassicExercise());
  const [errorRule, setErrorRule] = useState('flow');
  const [sound, setSound] = useState(() => {
    const saved = loadSound();
    return VOICE_MODES.has(saved) && !isSpeechSupported() ? 'mech' : saved;
  });
  const [zen, setZen] = useState(false);
  const [showFingerGuide, setShowFingerGuide] = useState(true);

  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState(null); // null | 'sound' | 'classic' | 'words'
  const [customText, setCustomText] = useState('');
  const [customVersion, setCustomVersion] = useState(0);

  const [cumulativeWeakKeys, setCumulativeWeakKeys] = useState(() => loadWeakKeys());
  const [resultsModalOpen, setResultsModalOpen] = useState(false);
  const [savedSummary, setSavedSummary] = useState(null);
  const lastSavedFinishIdRef = useRef(0);

  const isAnyModalOpen = customModalOpen || resultsModalOpen;
  const isTypingPaused = isAnyModalOpen || openMenu !== null;

  // Apply theme attribute, persist, and update browser theme-color meta tag
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'light' ? '#f8fafc' : '#0f172a');
    }
  }, [theme]);

  // Unlock shared AudioContext on first user interaction
  useEffect(() => {
    const unlock = () => {
      unlockAudio();
    };
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  const exitZen = useCallback(() => {
    setZen(false);
  }, []);

  const activeLength =
    mode === 'quotes' ? quotesLength : mode === 'para' ? paraLength : length;

  const handleLengthChange = useCallback(
    (nextLength) => {
      if (mode === 'quotes') {
        setQuotesLength(nextLength);
        saveQuotesLength(nextLength);
      } else if (mode === 'para') {
        setParaLength(nextLength);
        saveParaLength(nextLength);
      } else {
        setLength(nextLength);
      }
    },
    [mode]
  );

  const engine = useTypingEngine({
    mode,
    wordSet,
    length: activeLength,
    errorRule,
    sound,
    customText,
    customVersion,
    classicExerciseId,
    weakKeys: cumulativeWeakKeys,
    paused: isTypingPaused,
    zen,
    onExitZen: exitZen,
  });

  // Save finished test stats exactly once (StrictMode-safe via unique finishId ref)
  useEffect(() => {
    const res = engine.results;
    if (!res || !res.finishId || lastSavedFinishIdRef.current === res.finishId) return;

    lastSavedFinishIdRef.current = res.finishId;
    const saved = recordFinishedTest({
      mode,
      wordSet,
      wpm: res.wpm,
      weakKeys: res.weakKeys,
      mistakePairs: res.mistakePairs,
      endedEarly: Boolean(res.endedEarly),
    });
    setSavedSummary({
      bestWpm: saved.bestWpm,
      isNewBest: saved.isNewBest,
      displayStreak: saved.displayStreak,
    });
    setCumulativeWeakKeys(saved.weakKeys);
    setResultsModalOpen(true);
  }, [engine.results, mode, wordSet]);

  const refocusAfterModal = useCallback(() => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => engine.focusInput());
    });
  }, [engine.focusInput]);

  const handleModeChange = useCallback((nextMode) => {
    cancelSpeech();
    setOpenMenu(null);
    if (nextMode === 'custom') {
      setCustomModalOpen(true);
      return;
    }
    setMode(nextMode);
    saveMode(nextMode);
  }, []);

  const handleMenuClose = useCallback(
    ({ refocus = false } = {}) => {
      setOpenMenu(null);
      if (refocus) {
        refocusAfterModal();
      }
    },
    [refocusAfterModal]
  );

  const handleClassicToggle = useCallback(() => {
    cancelSpeech();
    if (mode !== 'classic') {
      setOpenMenu(null);
      setMode('classic');
      saveMode('classic');
      requestAnimationFrame(() => engine.focusInput());
      return;
    }
    if (openMenu === 'classic') {
      setOpenMenu(null);
      refocusAfterModal();
    } else {
      setOpenMenu('classic');
    }
  }, [engine.focusInput, mode, openMenu, refocusAfterModal]);

  const handleClassicMenuOpen = useCallback(() => {
    cancelSpeech();
    if (mode !== 'classic') {
      setOpenMenu(null);
      setMode('classic');
      saveMode('classic');
      requestAnimationFrame(() => engine.focusInput());
      return;
    }
    setOpenMenu('classic');
  }, [engine.focusInput, mode]);

  const handleClassicExerciseSelect = useCallback(
    (nextId) => {
      cancelSpeech();
      const unchanged = mode === 'classic' && classicExerciseId === nextId;
      setClassicExerciseId(nextId);
      saveClassicExercise(nextId);
      setMode('classic');
      saveMode('classic');
      setOpenMenu(null);
      if (unchanged) {
        engine.resetTest(false);
      }
      refocusAfterModal();
    },
    [classicExerciseId, engine.resetTest, mode, refocusAfterModal]
  );

  const handleWordsMenuToggle = useCallback(() => {
    cancelSpeech();
    if (mode !== 'words') {
      setOpenMenu(null);
      setMode('words');
      saveMode('words');
      requestAnimationFrame(() => engine.focusInput());
      return;
    }
    if (openMenu === 'words') {
      setOpenMenu(null);
      refocusAfterModal();
    } else {
      setOpenMenu('words');
    }
  }, [engine.focusInput, mode, openMenu, refocusAfterModal]);

  const handleWordsMenuOpen = useCallback(() => {
    cancelSpeech();
    if (mode !== 'words') {
      setOpenMenu(null);
      setMode('words');
      saveMode('words');
      requestAnimationFrame(() => engine.focusInput());
      return;
    }
    setOpenMenu('words');
  }, [engine.focusInput, mode]);

  const handleWordSetSelect = useCallback(
    (nextWordSet) => {
      cancelSpeech();
      const unchanged = mode === 'words' && wordSet === nextWordSet;
      setWordSet(nextWordSet);
      saveWordSet(nextWordSet);
      setMode('words');
      saveMode('words');
      setOpenMenu(null);
      if (unchanged) {
        engine.resetTest(false);
      }
      refocusAfterModal();
    },
    [engine.resetTest, mode, refocusAfterModal, wordSet]
  );

  const handleCloseCustomModal = useCallback(() => {
    setCustomModalOpen(false);
    refocusAfterModal();
  }, [refocusAfterModal]);

  const handleStartCustom = useCallback(
    (cleanedText) => {
      cancelSpeech();
      setCustomText(cleanedText);
      setCustomVersion((v) => v + 1);
      setMode('custom');
      setCustomModalOpen(false);
      refocusAfterModal();
    },
    [refocusAfterModal]
  );

  const handleNextTest = useCallback(() => {
    setResultsModalOpen(false);
    engine.resetTest(false);
    refocusAfterModal();
  }, [engine.resetTest, refocusAfterModal]);

  const handlePracticeWeakKeys = useCallback(() => {
    setResultsModalOpen(false);
    if (mode === 'weak-keys') {
      engine.resetTest(false);
    } else {
      setMode('weak-keys');
      saveMode('weak-keys');
    }
    refocusAfterModal();
  }, [engine.resetTest, mode, refocusAfterModal]);

  const handleExitZen = useCallback(() => {
    setZen(false);
    requestAnimationFrame(() => engine.focusInput());
  }, [engine.focusInput]);

  const handleZenToggle = useCallback(() => {
    setOpenMenu(null);
    setZen((prev) => !prev);
    requestAnimationFrame(() => engine.focusInput());
  }, [engine.focusInput]);

  const handleThemeChange = useCallback(
    (nextTheme) => {
      setTheme(nextTheme);
      requestAnimationFrame(() => engine.focusInput());
    },
    [engine.focusInput]
  );

  const handleSoundMenuToggle = useCallback(() => {
    if (openMenu === 'sound') {
      setOpenMenu(null);
      refocusAfterModal();
    } else {
      setOpenMenu('sound');
    }
  }, [openMenu, refocusAfterModal]);

  const handleSoundMenuOpen = useCallback(() => {
    setOpenMenu('sound');
  }, []);

  const handleSoundChange = useCallback(
    (nextSound) => {
      unlockAudio();
      cancelSpeech();
      setSound(nextSound);
      saveSound(nextSound);
      setOpenMenu(null);

      if (nextSound === 'voice-prompt' && !isAnyModalOpen && engine.status !== 'finished') {
        const promptChar = engine.hasStopError ? 'Backspace' : engine.expectedChar;
        if (promptChar) speakKey(promptChar);
      }

      refocusAfterModal();
    },
    [
      engine.expectedChar,
      engine.hasStopError,
      engine.status,
      isAnyModalOpen,
      refocusAfterModal,
    ]
  );

  // Global Esc handler: modals and dropdown menus close first (capture phase);
  // then exit Focus mode if active, or stop a running typing session early.
  useEffect(() => {
    if (isTypingPaused) return;
    const onWindowKeyDown = (e) => {
      if (e.key !== 'Escape' || e.repeat || e.defaultPrevented) return;
      if (zen) {
        e.preventDefault();
        handleExitZen();
        return;
      }
      if (engine.status === 'running') {
        e.preventDefault();
        engine.stop();
      }
    };
    window.addEventListener('keydown', onWindowKeyDown);
    return () => window.removeEventListener('keydown', onWindowKeyDown);
  }, [engine.status, engine.stop, handleExitZen, isTypingPaused, zen]);

  const weakKeysHint =
    mode === 'weak-keys'
      ? engine.focusKeys.length > 0
        ? `Focusing on: ${engine.focusKeys.join(', ')}`
        : 'Finish a few tests to find your weak keys'
      : null;

  return (
    <div className="min-h-[calc(100vh/1.1)] w-full flex flex-col bg-bg text-text font-ui overflow-x-hidden transition-colors duration-200">
      <Header
        sound={sound}
        onSoundChange={handleSoundChange}
        soundMenuOpen={openMenu === 'sound'}
        onSoundMenuToggle={handleSoundMenuToggle}
        onSoundMenuOpen={handleSoundMenuOpen}
        onSoundMenuClose={handleMenuClose}
        speechSupported={speechSupported}
        zen={zen}
        onZenToggle={handleZenToggle}
        theme={theme}
        onThemeChange={handleThemeChange}
      />

      <main
        className={`flex-1 w-full flex flex-col items-center justify-center py-2 ${
          zen ? 'px-4 sm:px-8' : 'px-4 sm:px-6'
        }`}
      >
        {!zen && (
          <ControlBar
            mode={mode}
            onModeChange={handleModeChange}
            length={activeLength}
            onLengthChange={handleLengthChange}
            errorRule={errorRule}
            onErrorRuleChange={setErrorRule}
            classicExerciseId={classicExerciseId}
            onClassicExerciseSelect={handleClassicExerciseSelect}
            onClassicToggle={handleClassicToggle}
            onClassicMenuOpen={handleClassicMenuOpen}
            wordSet={wordSet}
            onWordSetSelect={handleWordSetSelect}
            onWordsMenuToggle={handleWordsMenuToggle}
            onWordsMenuOpen={handleWordsMenuOpen}
            openMenu={openMenu}
            onMenuClose={handleMenuClose}
          />
        )}

        {!zen && (
          <div className="w-full max-w-[756px] mt-8 sm:mt-[44px]">
            <StatsRow
              stats={engine.stats}
              status={engine.status}
              isTimed={engine.isTimed}
              completedWords={engine.completedWords}
              totalWords={engine.totalWords}
              completedSections={engine.completedSections}
              totalSections={engine.totalSections}
              sectionLabel={engine.sectionLabel}
              onStop={engine.stop}
            />
          </div>
        )}

        <div
          className={`relative w-full ${
            zen
              ? 'max-w-[min(86vw,1080px)] py-2'
              : 'max-w-[756px] mt-3 sm:mt-[14px]'
          }`}
        >
          <TypingArea
            textareaRef={engine.textareaRef}
            targetText={engine.targetText}
            userInput={engine.userInput}
            status={engine.status}
            isFocused={engine.isFocused}
            caretIndex={engine.caretIndex}
            author={engine.author}
            hint={weakKeysHint}
            paused={isTypingPaused}
            zen={zen}
            focusInput={engine.focusInput}
            keepCursorAtEnd={engine.keepCursorAtEnd}
            onInputChange={engine.handleInputChange}
            onKeyDown={engine.handleKeyDown}
            onFocus={engine.handleFocus}
            onBlur={engine.handleBlur}
          />
        </div>

        {!zen && (
          <div className="w-full max-w-[666px] mt-6 sm:mt-[32px]">
            <VirtualKeyboard
              expectedChar={engine.expectedChar}
              hasStopError={engine.hasStopError}
              status={engine.status}
              lastKeystroke={engine.lastKeystroke}
              showFingerGuide={showFingerGuide}
              onToggleFingerGuide={() => setShowFingerGuide((prev) => !prev)}
              onRefocus={engine.focusInput}
            />
          </div>
        )}
      </main>

      <div
        className={`w-full shrink-0 flex flex-col items-center px-4 ${
          zen ? 'pt-[10px] pb-[16px]' : 'pt-[8px] pb-[12px] gap-[6px]'
        }`}
      >
        {zen ? (
          <ZenHint visible={true} onExitZen={handleExitZen} />
        ) : (
          <>
            <FooterHint restartArmed={engine.restartArmed} />
            <footer className="max-w-[756px] text-center font-ui text-[11px] leading-[1.4] text-muted/80 transition-colors duration-200">
              SonicType &mdash; Minimal typing practice &amp; speed test with Words, Quotes, Paragraphs, Code, Weak Keys, and Classic Drills.
            </footer>
          </>
        )}
      </div>

      <CustomTextModal
        isOpen={customModalOpen}
        initialText={customText}
        onClose={handleCloseCustomModal}
        onStart={handleStartCustom}
      />

      <ResultsModal
        isOpen={resultsModalOpen}
        results={engine.results}
        mode={mode}
        length={activeLength}
        classicExerciseId={classicExerciseId}
        wordSet={wordSet}
        savedSummary={savedSummary}
        onNextTest={handleNextTest}
        onPracticeWeakKeys={handlePracticeWeakKeys}
      />
    </div>
  );
}
