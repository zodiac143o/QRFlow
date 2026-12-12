const ALPHABET = 'abcdefghijkmnpqrstuvwxyz23456789';

export function randomSlug(length = 8): string {
  let out = '';
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  for (let i = 0; i < length; i++) out += ALPHABET[bytes[i] % ALPHABET.length];
  return out;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatNumber(n: number): string {
  return n.toLocaleString();
}

export function className(names: (string | false | null | undefined)[]): string {
  return names.filter(Boolean).join(' ');
}
