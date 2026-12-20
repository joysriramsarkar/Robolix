export function RobotMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="রোবোপথ লোগো"
    >
      <rect width="64" height="64" rx="16" fill="#0f1826" stroke="#2e4263" />
      <path
        d="M8 46 C 18 46, 22 38, 30 38 S 44 32, 54 18"
        fill="none"
        stroke="#c8f25a"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray="7 6"
      />
      <rect
        x="21"
        y="27"
        width="22"
        height="19"
        rx="6"
        fill="#142032"
        stroke="#c8f25a"
        strokeWidth="2.5"
      />
      <circle cx="28" cy="36" r="2.6" fill="#5fd4ea" />
      <circle cx="36" cy="36" r="2.6" fill="#5fd4ea" />
      <path d="M32 27 V 20" stroke="#c8f25a" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="32" cy="17.5" r="3.2" fill="#c8f25a" />
    </svg>
  );
}
