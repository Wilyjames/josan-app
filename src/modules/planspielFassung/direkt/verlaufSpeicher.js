// ============================================================
//  PLANSPIEL-FASSUNG, DIRECT — LE VERLAUF, LU UNE FOIS PUIS TENU À JOUR (C2-PLAN-BILD, 23.12.2026).
//  Mesuré en production : 20 s par passage, et un passage par minute. Les 20 000 dernières entrées partaient par pages de 500, chacune attendant la précédente,
//  et tout recommençait à chaque minute. Ici :
//   ① la première lecture : le dernier jour, qui dit combien d'entrées fait un jour ; puis des tranches de temps, GLEICHZEITIG à la fois, des plus récentes aux plus vieilles ;
//   ② ensuite, seulement la fin : KURZ_MS à chaque passage. Une entrée porte l'heure du geste, pas celle de son arrivée (une file hors ligne part plus tard) : on relit donc
//      aussi le dernier jour toutes les TAG_ALLE_MS, et les deux dernières semaines toutes les WEIT_ALLE_MS ;
//   ③ seulement depuis `ab` (l'ouverture : deux semaines, nachfrage.js) ; demandé plus loin, ce qui manque est lu derrière, une fois ; `seit` dit jusqu'où la liste est entière ;
//   ④ rien de neuf : LA MÊME liste est rendue, et rien n'est recalculé derrière.
//  La porte est celle de l'app (lib/verlaufTabelle.js#tabelleLesen) : ses droits de lecture, sa masque des montants. En mémoire seulement, pour UN compte, UN profil et SES droits.
// ============================================================
const H = 3600000, TAG = 24 * H
export const MAX = 20000, GLEICHZEITIG = 6, KURZ_MS = 2 * H, TAG_ALLE_MS = 600000, WEIT_ALLE_MS = 1800000, WEIT_MS = 14 * TAG
/** Une tranche vise un peu plus d'une page de 500 ; les vieilles tranches s'élargissent, la dernière n'a pas de début. */
const JE_STUECK = 700, STUECKE = 24, JE_KURZ = 400   // mit Grenze (die Öffnung) passt ein Stück in EINE Seite: keine wartet auf die vorige
const iso = (ms) => new Date(ms).toISOString(), zeit = (e) => Date.parse(e.ts)

/** Les tranches [von, bis), des plus récentes aux plus vieilles, à partir de `bis` ; `ab` : pas plus loin. */
export function stuecke({ bis, jeTag, ab = null }) {
  const w = Math.min(14 * TAG, Math.max(2 * H, ((ab === null ? JE_STUECK : JE_KURZ) / Math.max(1, jeTag)) * TAG)), l = []; let b = bis
  for (let i = 0; i < STUECKE && (ab === null || b > ab); i++) { let von = Math.floor(b - w * (i < 8 ? 1 : 2 ** Math.floor((i - 4) / 4))); if (ab !== null && von < ab) von = ab; l.push([von, b]); b = von }
  if (ab === null) l.push([null, b]); else if (b > ab) l.push([ab, b]); return l
}
/** Toutes les entrées depuis `ab` (null : toutes), la plus récente d'abord, au plus `max`. Une tranche tombée fait tomber la lecture : jamais un trou en silence. */
export async function allesLesen(lesen, { jetzt, ab = null, max = MAX }) {
  const erst = await lesen({ von: iso(jetzt - TAG), bis: null, max }); if (erst.abgeschnitten || erst.eintraege.length >= max) return { eintraege: erst.eintraege.slice(0, max), abgeschnitten: true }
  return reihe(lesen, { S: stuecke({ bis: jetzt - TAG, jeTag: erst.eintraege.length, ab }), vorn: erst.eintraege, max })
}
/** Des tranches lues GLEICHZEITIG à la fois, derrière `vorn`. */
async function reihe(lesen, { S, vorn, max }) {
  const R = [vorn]; let dran = 0, ab_ = false
  const genug = () => { let n = 0; for (let i = 0; i < R.length && R[i]; i++) n += R[i].length; return n >= max }
  await Promise.all(Array.from({ length: GLEICHZEITIG }, async () => { while (dran < S.length && !genug()) { const i = dran++, [von, bis] = S[i], r = await lesen({ von: von === null ? null : iso(von), bis: iso(bis), max }); R[i + 1] = r.eintraege; if (r.abgeschnitten) ab_ = true } }))
  const alle = []; for (let i = 0; i < R.length && R[i]; i++) for (const e of R[i]) alle.push(e)
  return { eintraege: alle.slice(0, max), abgeschnitten: ab_ || alle.length > max || (dran < S.length && alle.length >= max) }
}
/** La fin de la liste relue depuis `ab` : la même liste si rien n'a changé. */
export function anhaengen(alt, neu, ab) {
  let i = 0; while (i < alt.length && zeit(alt[i]) >= ab) i++
  if (neu.length === i && neu.every((e, k) => e.id === alt[k].id && e.ts === alt[k].ts)) return alt
  return [...neu, ...alt.slice(i)]
}

/** Ce qui est plus vieux que `liste`, de `ab` à `bis`. Rien dans toute la tranche : on regarde une fois s'il y a encore quelque chose avant ; sinon la liste est entière (`seit` : null). */
async function davor(lesen, s, { ab, max }) {
  const n = s.liste.length, tage = n ? Math.max(1, (zeit(s.liste[0]) - s.seit) / TAG) : 1
  let r = await reihe(lesen, { S: stuecke({ bis: s.seit, jeTag: n / tage, ab }), vorn: s.liste, max }), seit = ab
  if (ab !== null && !r.abgeschnitten && r.eintraege.length === n) { const a = await lesen({ von: null, bis: iso(ab), max: 1 }); if (!a.eintraege.length) seit = null }
  return { liste: r.eintraege.length === n ? s.liste : r.eintraege, abgeschnitten: r.abgeschnitten, seit }
}

export function verlaufSpeicherNeu() {
  let S = null, laeuft = null
  const holen = async ({ lesen, wer, jetzt, max, ab: will = null }) => {
    if (wer === null || !S || S.wer !== wer || S.max !== max || jetzt < S.weitAm) {
      const r = await allesLesen(lesen, { jetzt, max, ab: will }), neu = { wer, max, liste: r.eintraege, abgeschnitten: r.abgeschnitten, seit: r.abgeschnitten ? null : will, tagAm: jetzt, weitAm: jetzt }; if (wer !== null) S = neu; return neu
    }
    if (S.seit !== null && !S.abgeschnitten && (will === null || will < S.seit)) { const vor = S, d = await davor(lesen, vor, { ab: will, max }), neu = { ...vor, ...d, seit: d.abgeschnitten ? null : d.seit }; if (S === vor) S = neu; return neu }
    const s = S, weit = jetzt - s.weitAm >= WEIT_ALLE_MS, tag = weit || jetzt - s.tagAm >= TAG_ALLE_MS, ab = jetzt - (weit ? WEIT_MS : tag ? TAG + 2 * H : KURZ_MS)
    const r = weit ? await allesLesen(lesen, { jetzt, ab, max }) : await lesen({ von: iso(ab), bis: null, max }); if (r.abgeschnitten) { S = null; return holen({ lesen, wer, jetzt, max, ab: will }) }
    const l = anhaengen(s.liste, r.eintraege, ab), neu = { ...s, liste: l.length > max ? l.slice(0, max) : l, abgeschnitten: s.abgeschnitten || l.length > max, ...(tag ? { tagAm: jetzt } : {}), ...(weit ? { weitAm: jetzt } : {}) }
    if (S === s) S = neu; return neu
  }
  return {
    /** `wer` : compte, profil et droits ; null : rien n'est gardé ; `ab` : pas plus loin (ms), null : tout. → { liste (la plus récente d'abord, à ne pas modifier), abgeschnitten, seit (ms ; null : jusqu'au début) } */
    lesen(o) { const vor = laeuft, p = laeuft = (async () => { if (vor) await vor.catch(() => null); return holen({ max: MAX, ...o }) })(); const weg = () => { if (laeuft === p) laeuft = null }; p.then(weg, weg); return p },
    vergessen() { S = null },
  }
}
