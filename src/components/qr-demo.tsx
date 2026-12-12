import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { Play, Pause } from 'lucide-react';

const SCENES = [
  { label: 'Weekday 9 AM', destination: 'scan → menu Restaurant menu', color: '#829BFF' },
  { label: 'Friday evening', destination: 'scan → Happy-hour deals', color: '#73D9F5' },
  { label: 'Weekend', destination: 'scan → Weekend brunch menu', color: '#A5D8F5' },
];

function drawFakeQr(canvas: HTMLCanvasElement, color: string, seed: number) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const size = canvas.width;
  const cells = 21;
  const cell = size / cells;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = color;
  let s = seed * 7919 + 13;
  const rand = () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
  const isFinder = (r: number, c: number) =>
    (r < 7 && c < 7) || (r < 7 && c >= cells - 7) || (r >= cells - 7 && c < 7);
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      if (isFinder(r, c)) continue;
      if (rand() > 0.52) ctx.fillRect(c * cell, r * cell, cell, cell);
    }
  }
  const finder = (x: number, y: number) => {
    ctx.fillRect(x, y, cell * 7, cell * 7);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x + cell, y + cell, cell * 5, cell * 5);
    ctx.fillStyle = color;
    ctx.fillRect(x + cell * 2, y + cell * 2, cell * 3, cell * 3);
  };
  finder(0, 0);
  finder(cell * (cells - 7), 0);
  finder(0, cell * (cells - 7));
}

export function AnimatedQrDemo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scene, setScene] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setScene((s) => (s + 1) % SCENES.length), 2600);
    return () => window.clearInterval(id);
  }, [playing]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawFakeQr(canvas, SCENES[scene].color, scene + 1);
  }, [scene]);

  const current = SCENES[scene];

  return (
    <div className="relative mx-auto w-full max-w-sm">
      <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-br from-primary-600/20 via-secondary-500/10 to-accent-400/20 blur-2xl" />
      <div className="glass glass-edge relative overflow-hidden p-6">
        <div className="relative mx-auto w-fit">
          <canvas ref={canvasRef} width={252} height={252} className="rounded-xl shadow-card" aria-label="Animated QR code demo" />
          <div className="pointer-events-none absolute inset-x-3 h-0.5 animate-scan-line rounded-full bg-accent-400 shadow-[0_0_12px_#73D9F5]" />
        </div>

        <div className="mt-5 rounded-xl bg-white/40 p-3.5 text-left dark:bg-white/10">
          <div className="flex items-center justify-between gap-2">
            <span className="badge bg-primary-100 text-primary-700 dark:bg-primary-900/60 dark:text-primary-300">
              {current.label}
            </span>
            <button
              onClick={() => setPlaying((p) => !p)}
              className="btn-ghost p-1.5"
              aria-label={playing ? 'Pause demo' : 'Play demo'}
            >
              {playing ? <Pause size={15} /> : <Play size={15} />}
            </button>
          </div>
          <p key={current.label} className="mt-2 animate-fade-up text-sm font-semibold text-ink-800 dark:text-ink-100">
            {current.destination}
          </p>
          <p className="mt-0.5 text-xs text-ink-400">Same printed code — destination changes by rule.</p>
        </div>

        <div className="mt-3 flex justify-center gap-1.5">
          {SCENES.map((s, i) => (
            <button
              key={s.label}
              onClick={() => setScene(i)}
              className={`h-2 rounded-full transition-all ${i === scene ? 'w-6 bg-accent-400 shadow-cyan-glow' : 'w-2 bg-silver-300 dark:bg-white/15'}`}
              aria-label={`Show ${s.label} scenario`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
