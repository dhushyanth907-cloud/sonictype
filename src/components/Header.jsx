import { Volume2, ChevronDown, EyeOff, Moon, Sun } from 'lucide-react';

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
      className={`h-[56px] w-full shrink-0 px-4 sm:px-[54px] border-b transition-colors duration-200 flex items-center justify-between gap-3 ${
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
        <span className="font-display font-bold text-[20px] leading-none tracking-[-0.02em] text-text select-none transition-colors duration-200">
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
        <div className="relative inline-flex items-center h-[30px] min-w-[84px] rounded-[8px] border border-border bg-control transition-colors duration-200 hover:border-text/40 focus-within:ring-2 focus-within:ring-accent focus-within:ring-offset-1 focus-within:ring-offset-bg">
          <Volume2
            className="w-[14px] h-[14px] text-label absolute left-[9px] pointer-events-none transition-colors duration-200"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <select
            value={sound}
            onChange={(e) => onSoundChange(e.target.value)}
            aria-label="Sound profile"
            className="appearance-none bg-transparent h-full w-full pl-[28px] pr-[26px] rounded-[8px] font-ui text-[12px] font-medium text-text cursor-pointer focus:outline-none transition-colors duration-200"
          >
            {SOUND_OPTIONS.map((opt) => (
              <option
                key={opt.value}
                value={opt.value}
                disabled={opt.isVoice && !speechSupported}
              >
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="w-[13px] h-[13px] text-label absolute right-[8px] pointer-events-none transition-colors duration-200"
            strokeWidth={1.75}
            aria-hidden="true"
          />
        </div>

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
