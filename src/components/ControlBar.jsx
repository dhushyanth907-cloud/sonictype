import { useId, useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import SegmentedControl, {
  SEGMENT_GROUP_CLASS,
  getSegmentItemClass,
} from './SegmentedControl.jsx';
import DropdownMenu from './DropdownMenu.jsx';
import classicExercises from '../data/classicExercises.json';

const WORD_SET_OPTIONS = [
  { value: 'home-row', label: 'Home Row' },
  { value: 'top-bottom', label: 'Top/Bottom' },
  { value: 'mixed', label: 'Mixed' },
];

const CLASSIC_EXERCISE_OPTIONS = [...classicExercises]
  .sort((a, b) => a.id - b.id)
  .map((ex) => ({
    value: String(ex.id),
    label: ex.label,
  }));

const OTHER_MODE_ITEMS = [
  { value: 'quotes', label: 'Quotes' },
  { value: 'para', label: 'Paragraphs' },
  { value: 'code', label: 'Code' },
  { value: 'weak-keys', label: 'Weak Keys' },
];

function ModeBoxButton({ label, active, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={`h-[32px] px-[12px] rounded-[8px] border font-ui text-[12px] font-medium leading-none whitespace-nowrap inline-flex items-center justify-center shrink-0 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 focus-visible:ring-offset-bg ${
        active
          ? 'text-accent bg-accent/15 border-accent/30'
          : 'text-label bg-control border-border hover:text-text hover:border-text/40'
      }`}
    >
      {label}
    </button>
  );
}

const STANDARD_LENGTH_ITEMS = [
  { value: '15s', label: '15s' },
  { value: '30s', label: '30s' },
  { value: '60s', label: '60s' },
  { value: '120s', label: '120s' },
  { divider: true },
  { value: '10w', label: '10w' },
  { value: '25w', label: '25w' },
  { value: '50w', label: '50w' },
];

const QUOTES_LENGTH_ITEMS = [
  { value: '15s', label: '15s' },
  { value: '30s', label: '30s' },
  { value: '60s', label: '60s' },
  { value: '120s', label: '120s' },
  { divider: true },
  { value: 'single', label: '1 Quote' },
  { value: '5quotes', label: '5 Quotes' },
];

const PARA_LENGTH_ITEMS = [
  { value: '15s', label: '15s' },
  { value: '30s', label: '30s' },
  { value: '60s', label: '60s' },
  { value: '120s', label: '120s' },
  { divider: true },
  { value: '1para', label: '1 Para' },
  { value: '3paras', label: '3 Paras' },
];

const ERROR_RULE_ITEMS = [
  { value: 'flow', label: 'Flow' },
  { divider: true },
  { value: 'stop', label: 'Stop-on-Error' },
];

export default function ControlBar({
  mode,
  onModeChange,
  length,
  onLengthChange,
  errorRule,
  onErrorRuleChange,
  classicExerciseId = 1,
  onClassicExerciseSelect,
  onClassicToggle,
  onClassicMenuOpen,
  wordSet = 'mixed',
  onWordSetSelect,
  onWordsMenuToggle,
  onWordsMenuOpen,
  openMenu = null,
  onMenuClose,
  hidden = false,
}) {
  const classicAnchorRef = useRef(null);
  const wordsAnchorRef = useRef(null);
  const classicMenuId = useId();
  const wordsMenuId = useId();

  const isClassicActive = mode === 'classic';
  const isWordsActive = mode === 'words';
  const isCustomActive = mode === 'custom';
  const isClassicOpen = openMenu === 'classic';
  const isWordsOpen = openMenu === 'words';
  const isLengthDisabled = isCustomActive || isClassicActive;

  const lengthItems =
    mode === 'quotes'
      ? QUOTES_LENGTH_ITEMS
      : mode === 'para'
        ? PARA_LENGTH_ITEMS
        : STANDARD_LENGTH_ITEMS;

  const selectedExercise = CLASSIC_EXERCISE_OPTIONS.find(
    (opt) => opt.value === String(classicExerciseId)
  );
  const classicLabel = isClassicActive
    ? (selectedExercise?.label ?? 'Classic Drills')
    : 'Classic Drills';

  const selectedWordSet = WORD_SET_OPTIONS.find((opt) => opt.value === wordSet);
  const wordsLabel = isWordsActive ? (selectedWordSet?.label ?? 'Words') : 'Words';

  const handleClassicTriggerKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isClassicOpen) onClassicMenuOpen?.();
    }
  };

  const handleWordsTriggerKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isWordsOpen) onWordsMenuOpen?.();
    }
  };

  return (
    <section
      aria-label="Test controls"
      aria-hidden={hidden || undefined}
      inert={hidden || undefined}
      className={`relative z-30 w-full max-w-[1040px] flex flex-col items-center gap-[8px] transition-opacity duration-200 ${
        hidden ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-wrap items-center justify-center gap-x-[10px] gap-y-2 max-w-full">
        <div className="inline-flex flex-wrap items-center justify-center gap-[10px] max-w-full">
          <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-label select-none shrink-0 transition-colors duration-200">
            MODE
          </span>

          <div ref={classicAnchorRef} className="relative inline-flex w-[128px] shrink-0">
            <button
              type="button"
              aria-label="Classic Drills exercise"
              aria-pressed={isClassicActive}
              aria-haspopup="menu"
              aria-expanded={isClassicOpen}
              aria-controls={isClassicOpen ? classicMenuId : undefined}
              onMouseDown={(e) => e.preventDefault()}
              onClick={onClassicToggle}
              onKeyDown={handleClassicTriggerKeyDown}
              className={`inline-flex items-center justify-center gap-[6px] h-[32px] w-full px-[10px] rounded-[8px] border font-ui text-[12px] font-medium leading-none whitespace-nowrap cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 focus-visible:ring-offset-bg ${
                isClassicActive
                  ? 'text-accent bg-accent/15 border-accent/30'
                  : 'text-label bg-control border-border hover:text-text hover:border-text/40'
              }`}
            >
              <span className="whitespace-nowrap">{classicLabel}</span>
              <ChevronDown
                className={`w-[12px] h-[12px] shrink-0 opacity-80 pointer-events-none transition-transform duration-150 ${
                  isClassicOpen ? 'rotate-180' : ''
                }`}
                strokeWidth={2}
                aria-hidden="true"
              />
            </button>

            <DropdownMenu
              id={classicMenuId}
              open={isClassicOpen}
              active={isClassicActive}
              value={String(classicExerciseId)}
              options={CLASSIC_EXERCISE_OPTIONS}
              ariaLabel="Classic Drills exercises"
              anchorRef={classicAnchorRef}
              onSelect={(val) => onClassicExerciseSelect?.(Number(val))}
              onClose={onMenuClose}
            />
          </div>
        </div>

        <div role="group" aria-label="Mode" className={SEGMENT_GROUP_CLASS}>
          <div ref={wordsAnchorRef} className="relative inline-flex w-[120px] shrink-0 sm:ml-[3px]">
            <button
              type="button"
              aria-label="Words word set"
              aria-pressed={isWordsActive}
              aria-haspopup="menu"
              aria-expanded={isWordsOpen}
              aria-controls={isWordsOpen ? wordsMenuId : undefined}
              onMouseDown={(e) => e.preventDefault()}
              onClick={onWordsMenuToggle}
              onKeyDown={handleWordsTriggerKeyDown}
              className={`${getSegmentItemClass({ active: isWordsActive })} w-full px-[10px] gap-[6px] justify-center text-center`}
            >
              <span className="whitespace-nowrap">{wordsLabel}</span>
              <ChevronDown
                className={`w-[12px] h-[12px] shrink-0 opacity-80 pointer-events-none transition-transform duration-150 ${
                  isWordsOpen ? 'rotate-180' : ''
                }`}
                strokeWidth={2}
                aria-hidden="true"
              />
            </button>

            <DropdownMenu
              id={wordsMenuId}
              open={isWordsOpen}
              active={isWordsActive}
              value={wordSet}
              options={WORD_SET_OPTIONS}
              ariaLabel="Words word set"
              anchorRef={wordsAnchorRef}
              onSelect={(val) => onWordSetSelect?.(val)}
              onClose={onMenuClose}
            />
          </div>

          {OTHER_MODE_ITEMS.map((item) => {
            const isActive = mode === item.value;
            return (
              <div key={item.value} className="contents">
                <span
                  aria-hidden="true"
                  className="hidden sm:block w-px h-[14px] bg-border/60 mx-[4px] shrink-0"
                />
                <button
                  type="button"
                  aria-pressed={isActive}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => onModeChange(item.value)}
                  className={getSegmentItemClass({ active: isActive })}
                >
                  {item.label}
                </button>
              </div>
            );
          })}
        </div>

        <ModeBoxButton
          label="Custom"
          active={isCustomActive}
          onClick={() => onModeChange('custom')}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-[12px] gap-y-2 max-w-full">
        <div className="flex flex-wrap items-center justify-center gap-x-[10px] gap-y-2 max-w-full">
          <span
            className={`text-[10px] font-bold uppercase tracking-[0.06em] text-label select-none shrink-0 transition-[opacity,color] duration-200 ${
              isLengthDisabled ? 'opacity-40' : ''
            }`}
          >
            LENGTH
          </span>
          <SegmentedControl
            items={lengthItems}
            value={length}
            onChange={onLengthChange}
            ariaLabel="Length"
            disabled={isLengthDisabled}
          />
        </div>

        <span
          aria-hidden="true"
          className="hidden sm:block w-px h-[18px] bg-border/60 shrink-0"
        />

        <div className="flex flex-wrap items-center justify-center gap-x-[10px] gap-y-2 max-w-full">
          <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-label select-none shrink-0 transition-colors duration-200">
            ERROR RULE
          </span>
          <SegmentedControl
            items={ERROR_RULE_ITEMS}
            value={errorRule}
            onChange={onErrorRuleChange}
            ariaLabel="Error rule"
          />
        </div>
      </div>
    </section>
  );
}
