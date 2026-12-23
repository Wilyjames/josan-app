// PLANSPIEL-FASSUNG, DIRECT · K1 (ligne 30) — « Die nächste Stunde » et « Ganze Ereignisse », calculés par les moteurs de l'app sur le plan déjà lu.
// Scripts d'origine : ausfuhr/f/x11.js, f/x4.js, bauer/kommt-neu.mjs, bauer/szen-neu.mjs. Lecture seule ; l'heure vient toujours de K.jetzt.
import { std } from './szene.js'
const NICHT = 'Der Wochenplan ist nicht gelesen.'

/** x11 : ce qui devient rouge bientôt, et les Schichten de l'heure, du jour et des 7 jours. `objekt` : la Schicht de la semaine en cours dans la ville. */
export function kommtVon(EIN, H, { OZ, Z, LE, montagVon, montag }) {
  const W = OZ.wocheHolen(EIN); if (!H.gelesen || !W.gelesen) throw new Error(H.grund || W.grund || NICHT)
  // la semaine lue s'arrête au lundi suivant : pour les 7 jours, la semaine d'après est lue aussi (le script d'origine la laissait dehors)
  const W7 = LE.weltLesen(EIN.stand, [montag, Z.plusTage(montag, 7)]); if (!W7.gelesen) throw new Error(W7.grund || NICHT)
  const E = W.welt.engagements, jm = EIN.jetzt, mm = (e) => e.posten.reduce((n, p) => n + p.anzahl, 0), je = new Map(E.map((e) => [e.engagementId, e]))
  const sch = (a, b, L = E) => { const l = L.filter((e) => e.segment.von < b && e.segment.bis > a); return [l.length, l.reduce((n, e) => n + mm(e), 0)] }
  const objekt = (id) => { const m = /\|(\d+)\|(\d+)$/.exec(id || ''), e = je.get(id); return m && e && montagVon(Z.tagVon(e.segment.von)) === montag ? `schicht:${m[1]}-${m[2]}` : null }
  return { jetzt: jm, schluessel: Object.keys(H).join(','), sch1: sch(jm, jm + 60), schHeute: sch(jm, Z.berlinMinuten(Z.plusTage(EIN.heute, 1), '00:00')), sch7: sch(jm, jm + 7 * 1440, W7.welt.engagements),
    beginnt: E.filter((e) => e.segment.von >= jm && e.segment.von < jm + 60).map((e) => [e.engagementId, e.baustelle, e.segment.von, e.segment.bis]), endet: E.filter((e) => e.segment.bis >= jm && e.segment.bis < jm + 60).length,
    rot: H.punkte.map((p) => ({ titel: p.titel, text: p.text, ab: p.rotText, handeln: p.handelnText, eid: p.engagementIds[0], objekt: objekt(p.engagementIds[0]), stunden: std(p.minuten), geste: p.geste ? p.geste.text : null, schonRot: p.schonRot })) }
}

// ---------- La forme de la page (D2) ----------
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', '|': '/' }
/** Un texte pour la page : la même règle que `s` de bauer/daten.mjs. */
export const s = (v) => v == null ? '' : String(v).replace(/[&<>"|]/g, (c) => ESC[c]).replace(/\s+/g, ' ').replace(/\b(\d{1,3})(\d{3})(,\d+)? (Std|€)/g, '$1.$2$3 $4').replace(/\b(\d{4})-(\d\d)-(\d\d)\b(?!T)/g, '$3.$2.$1').replace(/\b20\d\d-W0?(\d+)\b/g, 'KW $1').replace(/\b(20\d\d)-(0[1-9]|1[0-2])\b(?!-)/g, '$2/$1').replace(/-&gt;/g, '→').replace(/problem_gemeldet/g, '„Problem gemeldet“').trim()
const F = new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', weekday: 'short', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
const zeit = (min) => Object.fromEntries(F.formatToParts(new Date(min * 60000)).map((p) => [p.type, p.value]))
export const wann = (von, bis) => { const a = zeit(von), b = zeit(bis); return `${a.weekday.replace('.', '')} ${a.day}.${a.month}.${a.year}, ${a.hour}:${a.minute}–${b.hour}:${b.minute} Uhr` }
/** kommt-neu : les champs neufs par horizon ; hUhr = la minute du calcul. KENN : objet de l'app → [maison, pièce, objet de la page][]. */
export const kommtPacken = (N, KENN) => ({
  h1: { rot: N.rot.map((y) => [s(y.titel), s(y.text), s(y.ab), s(y.geste), y.stunden ?? null, y.objekt && KENN[y.objekt] ? KENN[y.objekt][0] : null]), n: N.rot.length, be: N.beginnt.map((b) => s(`${b[1]}, ${wann(b[2], b[3])}`)), sch: N.sch1 },
  heute: { sch: N.schHeute }, h7: { sch: N.sch7 }, hUhr: N.jetzt })
const ORT = { einsatzleitung: 'el', wochenplan: 'el', mitarbeiter: 'mi', sakra: 'sa', berichte: 'ln', projektmanager: 'pm', projekte: 'pm', teamleiter: 'tl', antraege: 'tl', fuhrpark: 'fp', fahrgemeinschaft: 'fg', kraftstoff: 'kr', unterkunft: 'uk', material: 'ma', verwaltung: 'vw', qm: 'qm', kommunikation: 'ko', finanzen: 'st', statistiker: 'st', chefin: 'gf', signale: 'rs', administrator: 'ad', lohn: 'lo', zwilling: 'zw' }
/** szen-neu : `m.halt.h.s` et la minute du calcul. Un événement sans pas garde UNE ligne avec sa raison : la page lit toujours le premier pas. */
export const szenenPacken = (N) => ({ sUhr: N.jetzt, s: N.szenarien.map((q) => [s(q.titel), q.schritte.length ? q.schritte.map((y) => [s(y.t), s(y.satz), y.verloren, y.offen, y.orte.map((o) => ORT[o] || 'zw'), y.bester ? s(y.bester.titel) + ': ' + s(y.bester.satz) : '', s(y.ohne)]) : [['jetzt', s(q.grund || 'Nicht gelesen.'), null, null, [], '', '']]]) })
