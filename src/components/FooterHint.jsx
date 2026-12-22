export default function FooterHint({ hidden = false, restartArmed = false }) {
  return (
    <footer
      aria-hidden={hidden || undefined}
      className={`flex items-center justify-center gap-[6px] text-[11px] font-medium text-label select-none transition-[opacity,color] duration-200 ${
        hidden ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <kbd
        className={`inline-flex items-center justify-center h-[22px] px-[8px] rounded-[5px] border font-ui text-[11px] font-medium leading-none transition-colors duration-200 ${
          restartArmed
            ? 'border-accent/50 bg-accent/15 text-accent'
            : 'border-border bg-control text-label'
        }`}
      >
        Tab
      </kbd>
      <span aria-hidden="true">+</span>
      <kbd className="inline-flex items-center justify-center h-[22px] px-[8px] rounded-[5px] border border-border bg-control text-label font-ui text-[11px] font-medium leading-none transition-colors duration-200">
        Enter
      </kbd>
      <span className="ml-[2px]">to restart</span>
    </footer>
  );
}
