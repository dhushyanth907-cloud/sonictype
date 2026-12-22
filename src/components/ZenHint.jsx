export default function ZenHint({ visible = false, onExitZen }) {
  return (
    <div
      aria-hidden={!visible || undefined}
      inert={!visible || undefined}
      className={`flex items-center justify-center gap-[4px] text-[11px] font-ui font-medium text-label select-none whitespace-nowrap transition-[opacity,color] duration-200 ${
        visible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      <span>Esc to</span>
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={onExitZen}
        className="text-label hover:text-text underline decoration-border underline-offset-[3px] transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-1 focus-visible:ring-offset-bg rounded-[3px]"
      >
        exit Focus
      </button>
      <span aria-hidden="true" className="mx-[2px]">
        &middot;
      </span>
      <span>Tab + Enter to restart</span>
    </div>
  );
}
