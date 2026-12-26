/** Original artwork: a sunlit arched window, an armchair, a side table, a lamp and a plant. */
export function HeroCorner() {
  return (
    <svg viewBox="0 0 520 460" role="img" aria-label="An armchair, side table and lamp beside a sunlit arched window" className="w-full">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6d9a8" /><stop offset="1" stopColor="#f4ead8" /></linearGradient>
        <radialGradient id="lamp"><stop offset="0" stopColor="#ffd58a" stopOpacity=".7" /><stop offset="1" stopColor="#ffd58a" stopOpacity="0" /></radialGradient>
      </defs>
      <path d="M110 380V170a150 150 0 0 1 300 0v210z" fill="url(#sky)" />
      <circle cx="322" cy="140" r="34" fill="#eeb05c" />
      <path d="M110 300q70-50 150-10t150-22v112H110z" fill="#a9b59a" />
      <path d="M260 24v356M110 222h300" stroke="#e6dccb" strokeWidth="8" />
      <path d="M102 380V170a158 158 0 0 1 316 0v210" fill="none" stroke="#c2a06a" strokeWidth="6" />
      <ellipse cx="256" cy="412" rx="210" ry="26" fill="#b9684a" opacity=".55" />
      <ellipse cx="426" cy="170" rx="80" ry="90" fill="url(#lamp)" />
      <path d="M426 172v226M398 400h56" stroke="#1f2a23" strokeWidth="6" strokeLinecap="round" />
      <path d="M398 128h56l20 54h-96z" fill="#f1e2c4" />
      <path d="M178 360l-10 46M318 360l12 46" stroke="#4e3524" strokeWidth="11" strokeLinecap="round" />
      <rect x="180" y="214" width="138" height="124" rx="56" fill="#98401f" />
      <rect x="194" y="228" width="110" height="104" rx="44" fill="#b4522f" />
      <rect x="160" y="304" width="178" height="62" rx="24" fill="#a9482a" />
      <rect x="178" y="298" width="142" height="30" rx="14" fill="#c2603a" />
      <rect x="146" y="272" width="36" height="92" rx="18" fill="#b4522f" />
      <rect x="316" y="272" width="36" height="92" rx="18" fill="#b4522f" />
      <rect x="254" y="262" width="48" height="42" rx="12" fill="#f1e2c4" />
      <path d="M352 338h56M362 340l-6 66M398 340l6 66" stroke="#4e3524" strokeWidth="8" strokeLinecap="round" />
      <path d="M368 318h18v18h-18z" fill="#f7f3ec" />
      <path d="M92 340c-60-30-52-110-14-140 6 44 30 60 14 140zm2 0c52-12 76-60 56-110-36 28-58 62-56 110zm-2-6c-24-56-4-118 26-138 18 48 8 100-26 138z" fill="#5f7560" />
      <path d="M62 332h64l-10 70H72z" fill="#c2a06a" />
    </svg>
  );
}
