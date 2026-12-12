export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  plan: string;
  subscribed_until: string | null;
  created_at: string;
  updated_at: string;
}

export interface QrStyle {
  fgColor: string;
  bgColor: string;
  gradientEnabled: boolean;
  gradientTo: string;
  cornerStyle: 'square' | 'rounded' | 'extra-rounded';
  dotStyle: 'square' | 'rounded' | 'classy' | 'dots';
  frameLabel: string;
}

export const DEFAULT_STYLE: QrStyle = {
  fgColor: '#09090B',
  bgColor: '#FFFFFF',
  gradientEnabled: false,
  gradientTo: '#6C5CE7',
  cornerStyle: 'rounded',
  dotStyle: 'rounded',
  frameLabel: '',
};

export interface QrCode {
  id: string;
  user_id: string;
  slug: string;
  title: string;
  destination_url: string;
  logo_url: string | null;
  style: Partial<QrStyle>;
  scan_count: number;
  created_at: string;
  updated_at: string;
}

export interface RedirectEvent {
  id: number;
  qr_id: string;
  user_id: string;
  device_type: string | null;
  country: string | null;
  created_at: string;
}

export function qrUrl(slug: string): string {
  return `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/redirect/${slug}`;
}

export function fullStyle(style: Partial<QrStyle> | null | undefined): QrStyle {
  return { ...DEFAULT_STYLE, ...(style ?? {}) };
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}
