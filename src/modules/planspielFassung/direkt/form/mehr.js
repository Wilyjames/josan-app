// C2-ANSCHLUSS-PLAN, 23.12.2026 : ce qu'une carte sait et ne disait pas. PUR. Rien n'est inventé : tout vient de l'objet que la maison a déjà ; ce que l'app n'a pas se dit.
//  · fuenfVon(o)  : les cinq questions (geplant, getan, beweise, fehlt, geste). Une réponse vide se lit dans l'état, les conditions, le délai et le Handgriff du même objet.
//  · mehrVon(o)   : les réponses en plus, l'essentiel d'abord : chaque cause avec qui et jusqu'à quand, le titre entier, les autres questions, ce qui en fait partie, la fraîcheur.
const L = (x) => (Array.isArray(x) ? x : []), txt = (x) => String(x ?? '').replace(/\s+/g, ' ').trim(), klein = (t) => t.toLowerCase().replace(/[\s.,·|]+/g, ' ').trim()
const kurz = (t, max = 260) => (t.length <= max ? t : t.slice(0, max).replace(/\s+\S*$/, '') + ' …')
export const MEHR_NAME = Object.freeze({ ursache: 'Ursache', titel: 'Genau', frage: 'Noch gefragt', teil: 'Gehört dazu', stand: 'Stand der Angaben' })

const EINGETRAGEN = 'In der App nichts eingetragen.', BELEGT = /geprüft|bestätigt|beleg|unterschr|gesendet|gelesen|angenommen|eingereicht|gültig/i
/** Où la chose elle-même est la preuve : elle est dans l'app. */
const SACHE = { antrag: 'Der Antrag steht in der App.', nachricht: 'Die Nachricht liegt in der App.', ablauf: 'Der Ablauf läuft in der App.', signal: 'Die App hat es selbst gemeldet', pruefung: 'Die Prüfung steht in der App.' }
const LEERE_GESTE = /^(keine?|nichts|–|-)\.?$/i

export function fuenfVon(o) {
  const f = o.fuenf || {}, wort = (k) => { const x = txt(f[k]); return LEERE_GESTE.test(x) && /^(getan|beweise)$/.test(k) && txt(o.grund) ? `Noch nichts. ${txt(o.grund)}` : x }, bed = L(o.bedingungen), ok = bed.filter((b) => b.zustand === 'ok').map((b) => txt(b.name)).filter(Boolean), frist = txt(o.frist), unter = txt(o.unter), k = txt(o.kurz), g = L(o.gesten).map((x) => txt(x.name)).find(Boolean)
  const nur = L(o.enthaelt).length > 0   // un paquet de choses finies : il n'a plus de plan propre
  const geplant = wort('geplant') || (frist ? `Zu erledigen bis ${frist}.` : unter ? `${unter}.` : nur ? 'Abgeschlossen, hier ist nichts mehr geplant.' : o.zustand === 'ok' ? 'Dafür ist nichts mehr geplant.' : 'Keine Frist eingetragen.')
  const getan = wort('getan') || (ok.length ? `${ok.join(' · ')}.` : bed.length ? 'Noch kein Schritt ist erledigt.' : EINGETRAGEN)
  const belegt = ok.filter((n) => BELEGT.test(n)), seit = /^seit\s/.test(k) ? `, ${k}` : ''
  const beweise = wort('beweise') || (belegt.length ? `${belegt.join(' · ')}.` : SACHE[o.art] ? (o.art === 'signal' ? `${SACHE.signal}${seit}.` : SACHE[o.art]) : EINGETRAGEN)
  const fehlt = wort('fehlt') || bed.filter((b) => b.zustand === 'blockiert' || b.zustand === 'offen').map((b) => txt(b.name)).join(' · ') || (o.zustand === 'ok' || o.zustand === 'ohne' ? 'Nichts.' : txt(o.grund) || EINGETRAGEN)
  const dran = txt(o.verantwortlich), eigen = wort('geste')
  const geste = eigen && !(LEERE_GESTE.test(eigen) && (g || dran)) ? (LEERE_GESTE.test(eigen) ? 'Hier ist gerade nichts zu tun.' : eigen) : g || (dran && o.zustand !== 'ok' ? `Dran ist: ${dran}.` : 'Hier ist gerade nichts zu tun.')
  return [geplant, getan, beweise, fehlt, geste]
}

const FUENF = /^(was ist (geplant|erledigt)|welche nachweise gibt es|was fehlt|was ist der nächste schritt|was liegt dabei|was steht hier)/i
export function mehrVon(o) {
  const aus = [], dazu = (k, t) => { const x = txt(t); if (x && !aus.some((y) => klein(y.text) === klein(x))) aus.push({ k, text: kurz(x) }) }
  for (const p of L(o.punkte).slice(0, 8)) dazu('ursache', [`${txt(p.titel)}${p.ursache ? `: ${txt(p.ursache)}` : ''}`, p.zustaendig && `dran: ${txt(p.zustaendig)}`, p.frist && `bis: ${txt(p.frist)}`].filter(Boolean).join(' · '))
  // le titre entier tombait dès qu'il y avait un sous-titre ; il ne revient que s'il dit autre chose que ce qui est déjà écrit
  const titel = txt(o.titel), da = klein([o.name, o.unter, o.grund, o.kurz].map(txt).join(' ')); if (titel && txt(o.unter) && !klein(titel).split(' ').every((w) => da.includes(w))) dazu('titel', titel)
  for (const q of L(o.fragen)) { const a = L(q.antwort).map(txt).filter(Boolean); if (a.length && !FUENF.test(txt(q.frage))) dazu('frage', `${txt(q.frage)} ${a.join(' · ')}`) }
  const teile = L(o.teile); for (const t of teile.slice(0, 8)) dazu('teil', [t.name, t.grund, t.stand].map(txt).filter(Boolean).join(' · ')); if (teile.length > 8) dazu('teil', `und ${teile.length - 8} weitere`)
  for (const v of L(o.vierDaten)) { const z = L(v.zeilen).filter((x) => txt(x.text) && !/^nicht hinterlegt$/.test(txt(x.text)) && txt(x.name) !== 'Wirkung'); if (z.length) dazu('stand', `${txt(v.name)}: ${z.map((x) => `${txt(x.name)} ${txt(x.text)}`).join(', ')}`) }
  return aus
}
