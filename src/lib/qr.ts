import QRCode from 'qrcode';
import { fullStyle, type QrStyle } from './types';

export interface QrRenderOptions {
  style?: Partial<QrStyle>;
  logoUrl?: string | null;
  width?: number;
}

const LOGO_SCALE = 0.28;

/** Draw the QR (with optional gradient and centered logo) onto a canvas. */
export async function renderQrToCanvas(
  text: string,
  opts: QrRenderOptions = {},
): Promise<HTMLCanvasElement> {
  const style = fullStyle(opts.style);
  const width = opts.width ?? 512;
  const canvas = document.createElement('canvas');

  await QRCode.toCanvas(canvas, text, {
    errorCorrectionLevel: 'H',
    margin: 0,
    width,
    color: {
      dark: style.fgColor,
      light: style.bgColor,
    },
  });

  if (style.gradientEnabled) applyGradient(canvas, style.fgColor, style.gradientTo);

  if (opts.logoUrl) {
    try {
      await drawLogo(canvas, opts.logoUrl);
    } catch {
      // Logo is decorative; skip on failure.
    }
  }

  return canvas;
}

function applyGradient(canvas: HTMLCanvasElement, from: string, to: string): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  grad.addColorStop(0, from);
  grad.addColorStop(1, to);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = 'source-over';
}

async function drawLogo(canvas: HTMLCanvasElement, logoUrl: string): Promise<void> {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('logo load failed'));
    img.src = logoUrl;
  });
  const ctx = canvas.getContext('2d')!;
  const side = canvas.width * LOGO_SCALE;
  const pad = canvas.width * 0.02;
  const x = (canvas.width - side) / 2;
  const y = (canvas.height - side) / 2;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(x - pad, y - pad, side + pad * 2, side + pad * 2, side * 0.18);
  } else {
    ctx.rect(x - pad, y - pad, side + pad * 2, side + pad * 2);
  }
  ctx.fill();
  ctx.drawImage(img, x, y, side, side);
}

/** Build an SVG string from the rasterized canvas (pixel-accurate, incl. gradient + logo). */
export async function renderQrToSvg(text: string, opts: QrRenderOptions = {}): Promise<string> {
  const style = fullStyle(opts.style);
  const canvas = await renderQrToCanvas(text, { ...opts, width: 512 });
  const ctx = canvas.getContext('2d')!;
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const cells: string[] = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];
      if (a > 0 && (r < 200 || g < 200 || b < 200)) {
        cells.push(`<rect x="${x}" y="${y}" width="1" height="1"/>`);
      }
    }
  }
  const gradId = 'qrflow-grad';
  const defs = style.gradientEnabled
    ? `<defs><linearGradient id="${gradId}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${style.fgColor}"/><stop offset="1" stop-color="${style.gradientTo}"/></linearGradient></defs>`
    : '';
  const fill = style.gradientEnabled ? `url(#${gradId})` : style.fgColor;
  const bgRect = `<rect width="${width}" height="${height}" fill="${style.bgColor}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges">${defs}${bgRect}<g fill="${fill}">${cells.join('')}</g></svg>`;
}

function download(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function downloadPng(canvas: HTMLCanvasElement, name: string): void {
  canvas.toBlob((blob) => {
    if (blob) download(blob, `${name}.png`);
  }, 'image/png');
}

export async function downloadSvg(
  text: string,
  opts: QrRenderOptions,
  name: string,
): Promise<void> {
  const svg = await renderQrToSvg(text, opts);
  download(new Blob([svg], { type: 'image/svg+xml' }), `${name}.svg`);
}

export async function downloadPdf(
  canvas: HTMLCanvasElement,
  name: string,
  label: string,
  url: string,
): Promise<void> {
  const { default: JsPDF } = await import('jspdf');
  const pdf = new JsPDF({ unit: 'pt', format: 'a4' });
  const pageW = pdf.internal.pageSize.getWidth();
  const side = 300;
  const x = (pageW - side) / 2;
  pdf.setFontSize(20);
  pdf.text(label, pageW / 2, 100, { align: 'center' });
  pdf.addImage(canvas.toDataURL('image/png'), 'PNG', x, 140, side, side);
  pdf.setFontSize(10);
  pdf.setTextColor(120);
  pdf.text(url, pageW / 2, 470, { align: 'center' });
  pdf.save(`${name}.pdf`);
}
