/* Aus dem, was die App rechnet, wird das, was die Stadt zeichnet. Reine Funktionen: laufen hier und später auch in der App. */
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '|': '/' };
export const s = (v) => v == null ? '' : String(v).replace(/[&<>"|]/g, (c) => ESC[c]).replace(/\s+/g, ' ').replace(/\b(\d{1,3})(\d{3})(,\d+)? (Std|€)/g, '$1.$2$3 $4').replace(/\b(\d{4})-(\d\d)-(\d\d)\b(?!T)/g, '$3.$2.$1').replace(/\b20\d\d-W0?(\d+)\b/g, 'KW $1').replace(/\b(20\d\d)-(0[1-9]|1[0-2])\b(?!-)/g, '$2/$1').replace(/-&gt;/g, '→').replace(/problem_gemeldet/g, '„Problem gemeldet“').trim();
const Z = { ok: 'ok', ja: 'ok', erledigt: 'ok', offen: 'w', wartet: 'w', blockiert: 'x', nein: 'x', ohne: 's', laeuft: 'b' };
export const zc = (z) => Z[z] || (z ? 'w' : 's');
const FUNK = /gsm|funk/i, BUS = /bus|sprinter|transit|vito|crafter|ducato|transporter|t5|t6|caravelle|trafic|master|jumper|boxer|movano|vivaro/i;
export function figur(o, haus, stufe) {
  switch (o.art) {
    case 'schicht': return 'schicht'; case 'person': return /einsatz|heute/.test(stufe || '') ? 'helm' : 'mensch'; case 'baustelle': return 'bau'; case 'fahrzeug': return BUS.test(o.name || '') ? 'bus' : 'wagen';
    case 'dokument': return /führerschein|schein|ausweis/i.test(o.name || '') ? 'ausweis' : 'mappe'; case 'material': return FUNK.test(o.name || '') ? 'funk' : 'paket';
    case 'beleg': return /kraftstoff/.test(haus) ? 'beleg' : /statistiker|finanzen/.test(haus) ? 'rechnung' : 'blatt'; case 'antrag': return 'brief'; case 'projekt': return 'plan'; case 'signal': return 'signal'; case 'ablauf': return 'uhr'; default: return 'blatt';
  }
}
/* ein Ding: alles, was die App über es weiß, ohne technische Kennung */
export function ding(o, haus, lk) {
  const b = (o.bedingungen || []).map((x) => [s(x.name || x.titel), zc(x.zustand), s(x.wer || '')]).filter((x) => x[0]);
  const w = (o.weg || []).map((x) => [s(x.name), s(x.text), x.zustand === 'ja' || x.zustand === 'ok' ? 'ok' : x.zustand === 'nein' || x.zustand === 'blockiert' ? 'x' : x.zustand === 'ohne' ? 's' : 'w']);
  const f = o.fuenf || {}, q = [f.geplant, f.getan, f.beweise, f.fehlt, f.geste].map(s);
  const name = s(o.name || o.titel), titel = s(o.titel), unter = s(o.unter) || (titel && titel !== name ? titel : '');
  return { a: figur(o, haus, o.stufe), n: name, u: unter, z: zc(o.zustand), g: s(o.grund), v: s(o.verantwortlich), f: s(o.frist), s: typeof o.stunden === 'number' ? Math.round(o.stunden * 100) / 100 : null, k: s(o.kurz), b, w, q: q.some(Boolean) ? q : null, h: (o.gesten || []).map((g) => s(g.name)).filter(Boolean).slice(0, 6), l: [...new Set((o.links || []).map((x) => typeof x === 'string' ? x : (x && (x.id || x.ziel)) || '').map(lk).filter(Boolean))].slice(0, 14) };
}
