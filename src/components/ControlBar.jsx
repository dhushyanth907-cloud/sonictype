import { ListOrdered, Type } from 'lucide-react';
import SegmentedControl from './SegmentedControl.jsx';
import SelectControl from './SelectControl.jsx';
import classicExercises from '../data/classicExercises.json';

const WORD_SET_OPTIONS = [
  { value: 'home-row', label: 'Home Row' },
  { value: 'top-bottom', label: 'Top/Bottom row' },
  { value: 'mixed', label: 'Mixed words' },
];

const CLASSIC_EXERCISE_OPTIONS = [...classicExercises]
  .sort((a, b) => a.id - b.id)
  .map((ex) => ({
    value: String(ex.id),
    label: ex.label,
  }));

const MODE_ITEMS = [
  { value: 'words', label: 'Words' },
  { value: 'quotes', label: 'Quotes' },
  { value: 'para', label: 'Para' },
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
  onClassicExerciseChange,
  wordSet = 'mixed',
  onWordSetChange,
  hidden = false,
}) {
  const isClassicActive = mode === 'classic';
  const isWordsActive = mode === 'words';
  const isCustomActive = mode === 'custom';
  const isLengthDisabled = isCustomActive || isClassicActive;
  const lengthItems =
    mode === 'quotes'
      ? QUOTES_LENGTH_ITEMS
      : mode === 'para'
        ? PARA_LENGTH_ITEMS
        : STANDARD_LENGTH_ITEMS;

  return (
    <section
      aria-label="Test controls"
      aria-hidden={hidden || undefined}
      inert={hidden || undefined}
      className={`w-full max-w-[1040px] flex flex-col items-center gap-[8px] transition-opacity duration-200 ${
        hidden ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-wrap items-center justify-center gap-x-[10px] gap-y-2 max-w-full">
        <div className="inline-flex flex-wrap items-center justify-center gap-[10px] max-w-full">
          <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-label select-none shrink-0 transition-colors duration-200">
            MODE
          </span>

          <ModeBoxButton
            label="Classic Drills"
            active={isClassicActive}
            onClick={() => onModeChange('classic')}
          />

          {isClassicActive && (
            <SelectControl
              icon={ListOrdered}
              value={String(classicExerciseId)}
              onChange={(val) => onClassicExerciseChange?.(Number(val))}
              options={CLASSIC_EXERCISE_OPTIONS}
              ariaLabel="Exercise"
              className="shrink-0"
            />
          )}
        </div>

        <SegmentedControl
          items={MODE_ITEMS}
          value={mode}
          onChange={onModeChange}
          ariaLabel="Mode"
        />

        {isWordsActive && (
          <SelectControl
            icon={Type}
            value={wordSet}
            onChange={(val) => onWordSetChange?.(val)}
            options={WORD_SET_OPTIONS}
            ariaLabel="Word set"
            className="shrink-0"
          />
        )}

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
