import { Volume2, EyeOff, Moon, Sun } from 'lucide-react';
import SelectControl from './SelectControl.jsx';

const SOUND_OPTIONS = [
  { value: 'mech', label: 'Mech', isVoice: false },
  { value: 'membrane', label: 'Membrane', isVoice: false },
  { value: 'typewriter', label: 'Typewriter', isVoice: false },
  { value: 'mute', label: 'Mute', isVoice: false },
  { value: 'voice-prompt', label: 'Voice Prompt', isVoice: true },
  { value: 'voice-feedback', label: 'Voice Feedback', isVoice: true },
];

export default function Header({
  sound,
  onSoundChange,
  speechSupported = true,
  zen,
  onZenToggle,
  theme,
  onThemeChange,
}) {
  return (
    <header
      className={`min-h-[56px] w-full shrink-0 px-4 py-2 sm:py-0 sm:h-[56px] sm:px-[54px] border-b transition-colors duration-200 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 ${
        zen ? 'border-transparent' : 'border-border/50'
      }`}
    >
      <div className="flex items-center gap-[8px] shrink-0">
        <img
          src="/logo.svg"
          alt="sonictype"
          width="27"
          height="27"
          className="w-[27px] h-[27px] block shrink-0"
        />
        <span className="font-brand font-semibold text-[20px] leading-none tracking-[-0.02em] text-text select-none transition-colors duration-200">
          sonictype
        </span>
      </div>

      <div
        aria-hidden={zen || undefined}
        inert={zen || undefined}
        className={`flex items-center gap-[8px] shrink-0 transition-opacity duration-200 ${
          zen ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <SelectControl
          icon={Volume2}
          value={sound}
          onChange={onSoundChange}
          ariaLabel="Sound profile"
          options={SOUND_OPTIONS.map((opt) => ({
            value: opt.value,
            label: opt.label,
            disabled: opt.isVoice && !speechSupported,
          }))}
        />

        <button
          type="button"
          aria-pressed={zen}
          aria-label="Toggle Focus mode"
          title="Focus mode"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onZenToggle}
          className={`w-[30px] h-[30px] rounded-[8px] border flex items-center justify-center shrink-0 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 focus-visible:ring-offset-bg ${
            zen
              ? 'bg-accent/15 border-accent/30 text-accent'
              : 'bg-control border-border text-label hover:text-text'
          }`}
        >
          <EyeOff className="w-[14px] h-[14px]" strokeWidth={1.75} aria-hidden="true" />
        </button>

        <div
          role="group"
          aria-label="Theme"
          className="w-[60px] h-[30px] p-[2px] rounded-[8px] border border-border bg-control flex items-center gap-[2px] shrink-0 transition-colors duration-200"
        >
          <button
            type="button"
            aria-pressed={theme === 'dark'}
            aria-label="Dark theme"
            title="Dark theme"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onThemeChange('dark')}
            className={`flex-1 h-full rounded-[5px] border flex items-center justify-center transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              theme === 'dark'
                ? 'border-accent/30 bg-accent/15 text-accent'
                : 'border-transparent text-label hover:text-text'
            }`}
          >
            <Moon className="w-[13px] h-[13px]" strokeWidth={1.75} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-pressed={theme === 'light'}
            aria-label="Light theme"
            title="Light theme"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onThemeChange('light')}
            className={`flex-1 h-full rounded-[5px] border flex items-center justify-center transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              theme === 'light'
                ? 'border-accent/30 bg-accent/15 text-accent'
                : 'border-transparent text-label hover:text-text'
            }`}
          >
            <Sun className="w-[13px] h-[13px]" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
