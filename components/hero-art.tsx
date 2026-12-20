export function HeroArt() {
  return (
    <svg
      viewBox="0 0 560 440"
      className="h-auto w-full"
      role="img"
      aria-label="সিমুলেটরে একটি রোবট দাগ ধরে চলছে; তার তিনটি সেন্সরের একটি দাগ দেখছে এবং পাশে ল্যাপের অগ্রগতি ও কোডের ফল দেখানো হয়েছে"
    >
      <defs>
        <pattern id="hero-grid" width="36" height="36" patternUnits="userSpaceOnUse">
          <path d="M 36 0 L 0 0 0 36" fill="none" stroke="rgba(104,138,180,0.12)" strokeWidth="1" />
        </pattern>
        <linearGradient id="hero-panel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0e1a2c" />
          <stop offset="100%" stopColor="#080f1a" />
        </linearGradient>
        <radialGradient id="hero-glow" cx="0.5" cy="0.45" r="0.6">
          <stop offset="0%" stopColor="rgba(200,242,90,0.15)" />
          <stop offset="100%" stopColor="rgba(200,242,90,0)" />
        </radialGradient>
      </defs>

      <rect x="1" y="1" width="558" height="438" rx="30" fill="url(#hero-panel)" stroke="#1e2c42" strokeWidth="2" />
      <rect x="1" y="1" width="558" height="438" rx="30" fill="url(#hero-grid)" />
      <circle cx="330" cy="210" r="230" fill="url(#hero-glow)" />

      <path
        d="M 64 336 C 150 392, 232 352, 248 272 S 330 122, 470 96"
        fill="none"
        stroke="#1b2c46"
        strokeWidth="80"
        strokeLinecap="round"
      />
      <path
        d="M 64 336 C 150 392, 232 352, 248 272 S 330 122, 470 96"
        fill="none"
        stroke="#0d1727"
        strokeWidth="70"
        strokeLinecap="round"
      />
      <path
        d="M 64 336 C 150 392, 232 352, 248 272 S 330 122, 470 96"
        fill="none"
        stroke="rgba(200,242,90,0.13)"
        strokeWidth="38"
        strokeLinecap="round"
      />
      <path
        d="M 64 336 C 150 392, 232 352, 248 272 S 330 122, 470 96"
        fill="none"
        stroke="#e9f2fc"
        strokeWidth="20"
        strokeLinecap="round"
      />

      <g transform="translate(470 96) rotate(-10.5)">
        {[-42, -28, -14, 0, 14, 28].map((y, index) => (
          <rect
            key={y}
            x={-6}
            y={y}
            width={12}
            height={14}
            fill={index % 2 === 0 ? "#c8f25a" : "#0b1422"}
          />
        ))}
      </g>

      <g transform="translate(256 266) rotate(-64)">
        <ellipse cx="2" cy="6" rx="38" ry="30" fill="rgba(0,0,0,0.38)" />

        <line x1="46" y1="-22" x2="96" y2="-21" stroke="#5fd4ea" strokeWidth="1.5" strokeDasharray="4 5" opacity="0.45" />
        <line x1="46" y1="0" x2="104" y2="0" stroke="#c8f25a" strokeWidth="2" strokeDasharray="5 5" opacity="0.8" />
        <line x1="46" y1="22" x2="96" y2="21" stroke="#5fd4ea" strokeWidth="1.5" strokeDasharray="4 5" opacity="0.45" />

        <rect x="-20" y="-31" width="40" height="12" rx="4" fill="#30496c" />
        <rect x="-20" y="19" width="40" height="12" rx="4" fill="#30496c" />

        <rect x="-35" y="-23" width="64" height="46" rx="12" fill="#16273f" stroke="#46658f" strokeWidth="2.5" />
        <rect x="-25" y="-14" width="42" height="28" rx="8" fill="#1d3352" />

        <path d="M 2 0 H 19 M 12 -7 L 20 0 L 12 7" fill="none" stroke="#5fd4ea" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

        <rect x="35" y="-28" width="11" height="56" rx="5" fill="#0b1422" stroke="#2b3d57" strokeWidth="2" />
        <circle cx="41" cy="-22" r="4" fill="#22344d" />
        <circle cx="41" cy="0" r="9" fill="rgba(200,242,90,0.3)" />
        <circle cx="41" cy="0" r="4.2" fill="#c8f25a" />
        <circle cx="41" cy="22" r="4" fill="#22344d" />
      </g>

      <g transform="translate(28 26)">
        <rect width="150" height="36" rx="11" fill="rgba(7,11,17,0.86)" stroke="#1e2c42" />
        <circle cx="18" cy="18" r="4" fill="#c8f25a" />
        <text x="30" y="22" fontFamily="'JetBrains Mono', monospace" fontSize="12" fill="#e7eff9">
          LAP 64%
        </text>
        <rect x="92" y="15" width="44" height="6" rx="3" fill="#1c2c44" />
        <rect x="92" y="15" width="28" height="6" rx="3" fill="#c8f25a" />
      </g>

      <g transform="translate(392 26)">
        <rect width="140" height="36" rx="11" fill="rgba(7,11,17,0.86)" stroke="#1e2c42" />
        <text x="16" y="22" fontFamily="'JetBrains Mono', monospace" fontSize="12" fill="#93a6be">
          t = 12.4 s
        </text>
      </g>

      <g transform="translate(28 372)">
        <rect width="256" height="42" rx="12" fill="rgba(7,11,17,0.9)" stroke="#1e2c42" />
        <text x="16" y="26" fontFamily="'JetBrains Mono', monospace" fontSize="12.5" fill="#5fd4ea">
          robot.read_line()
        </text>
        <text x="158" y="26" fontFamily="'JetBrains Mono', monospace" fontSize="12.5" fill="#c8f25a">
          → (0, 1, 0)
        </text>
      </g>

      <g transform="translate(336 372)">
        <rect width="196" height="42" rx="12" fill="rgba(7,11,17,0.9)" stroke="#1e2c42" />
        <text x="16" y="26" fontFamily="'JetBrains Mono', monospace" fontSize="12" fill="#93a6be">
          x 412 · y 268 · θ 24°
        </text>
      </g>
    </svg>
  );
}
