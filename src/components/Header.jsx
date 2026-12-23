import { useId, useMemo, useRef } from 'react';
import { ChevronDown, Volume2, EyeOff, Moon, Sun } from 'lucide-react';
import DropdownMenu from './DropdownMenu.jsx';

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
  soundMenuOpen = false,
  onSoundMenuToggle,
  onSoundMenuOpen,
  onSoundMenuClose,
  speechSupported = true,
  zen,
  onZenToggle,
  theme,
  onThemeChange,
}) {
  const soundAnchorRef = useRef(null);
  const soundMenuId = useId();

  const soundOptions = useMemo(
    () =>
      SOUND_OPTIONS.map((opt) => ({
        value: opt.value,
        label: opt.label,
        disabled: opt.isVoice && !speechSupported,
      })),
    [speechSupported]
  );

  const selectedSound = SOUND_OPTIONS.find((opt) => opt.value === sound);
  const soundLabel = selectedSound?.label ?? 'Mech';

  const handleSoundKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!soundMenuOpen) onSoundMenuOpen?.();
    }
  };

  return (
    <header
      className={`relative z-40 min-h-[56px] w-full shrink-0 px-4 py-2 sm:py-0 sm:h-[56px] sm:px-[54px] border-b transition-colors duration-200 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 ${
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
        <div ref={soundAnchorRef} className="relative inline-flex w-[144px] shrink-0">
          <button
            type="button"
            aria-label="Sound profile"
            aria-haspopup="menu"
            aria-expanded={soundMenuOpen}
            aria-controls={soundMenuOpen ? soundMenuId : undefined}
            onMouseDown={(e) => e.preventDefault()}
            onClick={onSoundMenuToggle}
            onKeyDown={handleSoundKeyDown}
            className="w-full h-[30px] px-[8px] gap-[5px] rounded-[8px] border border-border bg-control font-ui text-[12px] font-medium leading-none text-text inline-flex items-center justify-between cursor-pointer transition-colors duration-200 hover:border-text/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 focus-visible:ring-offset-bg"
          >
            <Volume2
              className="w-[14px] h-[14px] text-label shrink-0 pointer-events-none transition-colors duration-200"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <span className="flex-1 text-center whitespace-nowrap">{soundLabel}</span>
            <ChevronDown
              className={`w-[12px] h-[12px] text-label shrink-0 pointer-events-none transition-transform duration-150 ${
                soundMenuOpen ? 'rotate-180' : ''
              }`}
              strokeWidth={2}
              aria-hidden="true"
            />
          </button>

          <DropdownMenu
            id={soundMenuId}
            open={soundMenuOpen}
            active={true}
            value={sound}
            options={soundOptions}
            ariaLabel="Sound profile"
            anchorRef={soundAnchorRef}
            onSelect={(val) => onSoundChange?.(val)}
            onClose={onSoundMenuClose}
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
