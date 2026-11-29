// Școala de Facilitare mark: two chevrons around a red post-it. Uses currentColor for the chevrons.
export function Logo({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round">
        <path d="M34 22 12 50 34 78" />
        <path d="M66 22 88 50 66 78" />
      </g>
      <rect x="42" y="33" width="16" height="34" rx="4" fill="#FF343E" />
    </svg>
  );
}
