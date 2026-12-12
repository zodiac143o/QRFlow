import { useEffect, useRef, useState } from 'react';
import { renderQrToCanvas } from '@/lib/qr';
import { fullStyle, type QrStyle } from '@/lib/types';

export function QrPreview({
  value,
  style,
  logoUrl,
  size = 224,
  onCanvas,
}: {
  value: string;
  style?: Partial<QrStyle>;
  logoUrl?: string | null;
  size?: number;
  onCanvas?: (canvas: HTMLCanvasElement) => void;
}) {
  const holder = useRef<HTMLDivElement>(null);
  const onCanvasRef = useRef(onCanvas);
  onCanvasRef.current = onCanvas;
  const [failed, setFailed] = useState(false);
  const styleKey = JSON.stringify(fullStyle(style));

  useEffect(() => {
    let cancelled = false;
    setFailed(false);
    void (async () => {
      try {
        const canvas = await renderQrToCanvas(value, { style, logoUrl, width: size * 2 });
        if (cancelled || !holder.current) return;
        holder.current.replaceChildren(canvas);
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.display = 'block';
        onCanvasRef.current?.(canvas);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, styleKey, logoUrl, size]);

  return (
    <div
      className="overflow-hidden rounded-xl bg-white shadow-card dark:shadow-none"
      style={{ width: size, height: size }}
      ref={holder}
    >
      {failed && (
        <div className="flex h-full w-full items-center justify-center text-xs text-ink-400">
          Preview unavailable
        </div>
      )}
    </div>
  );
}
