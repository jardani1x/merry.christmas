// Greeting cards live entirely in the link: #card-<names and message in hex>. Nothing is sent to any server.
export const HOME = 'https://jardani1x.github.io/merry.christmas/';
export const MAX = { to: 24, from: 24, msg: 90 }, SEP = '\u001f';
const clean = (s, n) => [...String(s || '').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, ' ').trim()].slice(0, n).join('');
export function encode({ to, from, msg }) { const b = new TextEncoder().encode([clean(to, MAX.to), clean(from, MAX.from), clean(msg, MAX.msg)].join(SEP)); return 'card-' + [...b].map(v => v.toString(16).padStart(2, '0')).join(''); }
export function decode(hash) {
  const m = /^#?card-((?:[0-9a-f]{2}){2,1200})$/i.exec(hash || ''); if (!m) return null;
  try { const [to, from, msg] = new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(m[1].match(/../g), h => parseInt(h, 16))).split(SEP); const c = { to: clean(to, MAX.to), from: clean(from, MAX.from), msg: clean(msg, MAX.msg) }; return c.to || c.from || c.msg ? c : null; } catch { return null; }
}
export const onSite = () => location.hostname.endsWith('github.io') || ['localhost', '127.0.0.1'].includes(location.hostname);
export const link = c => (onSite() ? location.origin + location.pathname : HOME) + '#' + encode(c);
