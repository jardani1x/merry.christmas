// What are we counting down to? Singapore time (UTC+8), whatever the visitor's own clock says.
const SGT = 8 * 3600e3;
export function next(now = Date.now()) {
  const y = new Date(now + SGT).getUTCFullYear(), at = (yy, m, d) => Date.UTC(yy, m, d) - SGT, list = [[at(y, 11, 25), 'Christmas Day', 'Merry Christmas!'], [at(y + 1, 0, 1), String(y + 1), `Happy New Year ${y + 1}!`]]; const [when, name, cheer] = list.find(q => q[0] > now); return { when, name, cheer, newYear: name !== 'Christmas Day' };
}
export function words(ms) { const s = Math.max(0, Math.ceil(ms / 1000)), d = Math.floor(s / 86400), p = n => String(n).padStart(2, '0'); return (d ? `${d} ${d === 1 ? 'day' : 'days'} ` : '') + `${p(Math.floor(s / 3600) % 24)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`; }
