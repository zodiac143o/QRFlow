/**
 * Decorative 3D-style crystal QR sculpture built from layered CSS + SVG.
 * Pure DOM — no WebGL — so it renders instantly on any device and respects
 * reduced-motion via the global stylesheet override.
 */
export function CrystalQrSculpture() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[420px] select-none" aria-hidden>
      {/* Ambient cyan under-glow + soft blue floor shadow */}
      <div className="absolute inset-x-8 bottom-2 h-16 rounded-full bg-glacier/40 blur-2xl" />
      <div className="absolute inset-x-16 bottom-0 h-8 rounded-[50%] bg-primary-500/25 blur-xl" />

      {/* Floating transparent glass ring behind */}
      <div className="absolute -left-6 top-10 h-28 w-28 animate-float-slow rounded-full border border-white/70 bg-white/15 shadow-glass backdrop-blur-md" />
      <div className="absolute -right-4 bottom-16 h-20 w-20 animate-float rounded-full border border-white/60 bg-white/20 shadow-glass backdrop-blur-md" />

      {/* The crystal slab */}
      <div className="absolute inset-0 animate-float-slow">
        {/* Glass depth: lower layer offset to suggest thickness */}
        <div className="absolute inset-0 translate-x-2 translate-y-3 rounded-[30px] bg-glacier/25 blur-[2px]" />

        {/* Main slab */}
        <div
          className="absolute inset-0 overflow-hidden rounded-[30px] border border-white/85"
          style={{
            background:
              'linear-gradient(150deg, rgba(255,255,255,0.72) 0%, rgba(220,238,255,0.42) 38%, rgba(165,216,245,0.30) 62%, rgba(255,255,255,0.55) 100%)',
            backdropFilter: 'blur(24px) saturate(160%)',
            WebkitBackdropFilter: 'blur(24px) saturate(160%)',
            boxShadow:
              '0 24px 60px rgba(102,153,204,0.25), inset 0 2px 3px rgba(255,255,255,0.95), inset 0 -3px 8px rgba(115,217,245,0.28), inset 3px 0 6px rgba(255,255,255,0.5)',
          }}
        >
          {/* Bevelled edge illumination */}
          <div className="absolute inset-0 rounded-[30px] border-2 border-white/40" style={{ clipPath: 'polygon(0 0, 100% 0, 100% 12%, 12% 12%, 12% 100%, 0 100%)', opacity: 0.6 }} />

          {/* Cyan edge illumination */}
          <div className="pointer-events-none absolute inset-0 rounded-[30px]" style={{ boxShadow: 'inset 0 0 26px rgba(115,217,245,0.35)' }} />

          {/* Refraction streaks */}
          <div className="absolute -left-1/4 top-0 h-full w-1/2 rotate-[24deg] bg-gradient-to-r from-transparent via-white/45 to-transparent" />
          <div className="absolute -right-1/4 bottom-0 h-full w-1/3 -rotate-[18deg] bg-gradient-to-r from-transparent via-white/25 to-transparent" />

          {/* Silver metallic QR artwork */}
          <div className="absolute inset-0 flex items-center justify-center p-9">
            <MetalQr />
          </div>

          {/* Animated scanning light */}
          <div className="pointer-events-none absolute inset-x-6 h-[3px] animate-scan-line rounded-full bg-accent-400/90 shadow-[0_0_18px_6px_rgba(115,217,245,0.45)]" />

          {/* Gloss highlight */}
          <div className="pointer-events-none absolute inset-x-6 top-2 h-10 rounded-full bg-white/50 blur-md" />
        </div>
      </div>

      {/* Sparkles */}
      <span className="sparkle animate-twinkle" style={{ left: '6%', top: '18%', animationDelay: '0s' }} />
      <span className="sparkle animate-twinkle" style={{ right: '4%', top: '34%', width: 10, height: 10, animationDelay: '1.2s' }} />
      <span className="sparkle animate-twinkle" style={{ left: '16%', bottom: '10%', width: 9, height: 9, animationDelay: '2.1s' }} />
      <span className="sparkle animate-twinkle" style={{ right: '14%', bottom: '20%', width: 12, height: 12, animationDelay: '0.6s' }} />
    </div>
  );
}

/** Decorative metallic QR pattern (not scannable — artwork only) */
function MetalQr() {
  const cells: { x: number; y: number; s?: number; o?: number }[] = [];
  // deterministic pseudo-random grid
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let r = 0; r < 15; r++) {
    for (let c = 0; c < 15; c++) {
      const finder = (r < 5 && c < 5) || (r < 5 && c > 9) || (r > 9 && c < 5);
      if (finder) continue;
      if (rand() > 0.5) cells.push({ x: c, y: r, o: 0.55 + rand() * 0.45 });
    }
  }
  return (
    <svg viewBox="0 0 15 15" className="h-full w-full" style={{ filter: 'drop-shadow(0 2px 3px rgba(23,43,61,0.25))' }}>
      <defs>
        <linearGradient id="mq-silver" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F8FCFF" />
          <stop offset="0.4" stopColor="#C5D3E2" />
          <stop offset="0.6" stopColor="#8CA3B8" />
          <stop offset="0.82" stopColor="#E2EBF4" />
          <stop offset="1" stopColor="#F1F6FB" />
        </linearGradient>
        <linearGradient id="mq-cyan" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#A9EAFB" />
          <stop offset="1" stopColor="#73D9F5" />
        </linearGradient>
      </defs>
      {/* finder squares */}
      {[[0, 0], [10, 0], [0, 10]].map(([fx, fy]) => (
        <g key={`${fx}-${fy}`}>
          <rect x={fx} y={fy} width="5" height="5" rx="1" fill="url(#mq-silver)" />
          <rect x={fx + 1.2} y={fy + 1.2} width="2.6" height="2.6" rx="0.6" fill="rgba(255,255,255,0.95)" />
          <rect x={fx + 1.8} y={fy + 1.8} width="1.4" height="1.4" rx="0.4" fill="url(#mq-cyan)" />
        </g>
      ))}
      {cells.map((cell, i) => (
        <rect
          key={i}
          x={cell.x}
          y={cell.y}
          width={cell.s ?? 1}
          height={cell.s ?? 1}
          rx="0.25"
          fill={i % 7 === 3 ? 'url(#mq-cyan)' : 'url(#mq-silver)'}
          opacity={cell.o}
        />
      ))}
    </svg>
  );
}
