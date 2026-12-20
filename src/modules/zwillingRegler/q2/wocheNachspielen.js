// ============================================================
//  Z1 · Q2 ligne 80 (13.12.2026, clé zwilling:q2_konzept_1213) — Q2 5.10 « Rejouer et prouver » : le Leitstand ne
//  rejouait que la Vorwoche. Ici, N'IMPORTE QUELLE semaine passée que le plan chargé contient se rejoue, avec les MÊMES
//  calculs (zeitraumFenster → ketteVoll : la semaine entière, du lundi au dimanche, aucune prévision), et se compare à ce
//  qui avait été GESICHERT à sa clôture (zwilling_kette_woche, écrite une fois, jamais réécrite) : ce qui était connu
//  alors, contre ce que l'on sait aujourd'hui. Aucune lecture nouvelle, aucune migration ; pas de paie, pas de santé
//  (les heures de la chaîne seulement).
//  Le curseur garde ses trois positions ; « Frühere Woche » / « Spätere Woche » passent à `woche:<lundi>` — jamais de
//  <select>, jamais de champ date. Une semaine hors du plan chargé n'est pas proposée (rien n'est inventé).
//  AUS : `woche:…` n'est pas reconnu (zeitraumFenster d'hier), le composant ne rend rien.
// ============================================================
import { q2An } from "./schalter.js";

const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const montagVon = (iso) => { const d = new Date(`${String(iso).slice(0, 10)}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const FREI = /^woche:(\d{4}-\d{2}-\d{2})$/;

/** `woche:<lundi>` → le lundi (normalisé), seulement sous la clé et pour une semaine close ; sinon null. */
export function freieWoche(key, heute) {
  if (!q2An()) return null;
  const m = FREI.exec(String(key || ""));
  if (!m || !heute) return null;
  const mo = montagVon(m[1]);
  return mo < montagVon(heute) ? mo : null;
}
/** La fenêtre d'une semaine rejouée : entière, sans prévision. */
export const freiesFenster = (mo) => ({ montag: mo, bis: plus(mo, 6), vorschau: false, frei: true });

/** Le numéro ISO de la semaine d'un lundi. */
export function kwVon(montag) {
  const d = new Date(`${montag}T12:00:00Z`);
  const do_ = new Date(d); do_.setUTCDate(d.getUTCDate() + 3);
  const jan4 = new Date(Date.UTC(do_.getUTCFullYear(), 0, 4, 12));
  return 1 + Math.round(((do_ - jan4) / 86400000 - 3 + ((jan4.getUTCDay() + 6) % 7)) / 7);
}
const kurz = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;

/** Le zeitraum courant → son lundi (les trois positions d'hier, ou une semaine libre). */
export function montagDesZeitraums(zeitraum, heute) {
  const f = freieWoche(zeitraum, heute);
  if (f) return f;
  const mo = montagVon(heute);
  return zeitraum === "vorwoche" ? plus(mo, -7) : zeitraum === "naechste" ? plus(mo, 7) : mo;
}

/** Les lundis passés que le plan chargé contient (du plus ancien au plus récent), avant la semaine en cours. */
export function verfuegbareWochen(montage, heute) {
  const jetzt = montagVon(heute);
  return [...new Set((Array.isArray(montage) ? montage : []).filter((m) => /^\d{4}-\d{2}-\d{2}$/.test(String(m))).map(montagVon))]
    .filter((m) => m < jetzt).sort();
}

/** Le curseur : où mènent « Frühere » et « Spätere Woche » (null = pas de semaine chargée de ce côté). */
export function wocheSchritte(zeitraum, heute, verfuegbar) {
  const mo = montagDesZeitraums(zeitraum, heute);
  const jetzt = montagVon(heute);
  const vor = plus(jetzt, -7);
  const v = Array.isArray(verfuegbar) ? verfuegbar : [];
  const frueher = [...v].reverse().find((m) => m < mo) || null;
  const spaeterM = v.find((m) => m > mo) || null;
  const zu = (m) => (m === vor ? "vorwoche" : `woche:${m}`);
  const spaeter = mo >= jetzt ? null : spaeterM ? zu(spaeterM) : "woche";
  return { frueher: frueher ? zu(frueher) : null, spaeter };
}

/** L'en-tête d'une semaine rejouée (remplace la phrase du curseur). */
export function freiZeitraum(zeitraum, heute) {
  const mo = freieWoche(zeitraum, heute);
  if (!mo) return null;
  return { key: zeitraum, label: `KW ${kwVon(mo)}`, satz: `KW ${kwVon(mo)} (${kurz(mo)}–${kurz(plus(mo, 6))}), nachgespielt mit dem heutigen Stand.` };
}

/** Ce qui avait été gesichert à la clôture de cette semaine, contre la chaîne rejouée aujourd'hui.
 *  → { gesichert: bool, zeilen: [{ nr, damals, heute }] } ; `damals` null = nicht gemessen, absent = rien gesichert. */
export function damalsUndHeute(historie, montag, kette) {
  const z = (historie && Array.isArray(historie.zeilen) ? historie.zeilen : []).filter((x) => x && x.montag === montag);
  const heuteVon = (nr) => { const g = kette && Array.isArray(kette.glieder) ? kette.glieder.find((x) => x.nr === nr) : null; return g && g.gemessen ? g.wirksam : null; };
  const zeilen = [1, 2, 3, 4, 5, 6, 7].map((nr) => {
    const d = z.find((x) => Number(x.glied) === nr);
    return { nr, damals: d ? (d.stunden == null ? null : Number(d.stunden)) : undefined, heute: heuteVon(nr) };
  });
  return { gesichert: z.length > 0, zeilen, wer: werUndWann(z) };
}

/** « Par qui, quand » (20261213730200) : l'instant d'écriture, le PROFIL principal de l'auteur (jamais un nom) et ses
 *  Vertretungen ce jour-là. → { am, profil, vertretung: [] } ; null si le serveur ne les rend pas (lecture d'avant). */
export function werUndWann(zeilen) {
  const z = (Array.isArray(zeilen) ? zeilen : []).find((x) => x && x.geschrieben_am);
  if (!z) return null;
  return { am: String(z.geschrieben_am), profil: z.durch_profil || null, vertretung: Array.isArray(z.in_vertretung) ? z.in_vertretung.filter(Boolean) : [] };
}

/** La phrase : « Gesichert am 07.12.2026, 08:14 · von: Einsatzleitung (in Vertretung für: Geschäftsführung) ». */
export function werUndWannText(w, label = (p) => p) {
  if (!w) return null;
  let wann = "";
  try { wann = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(w.am)); } catch { wann = ""; }
  const von = w.profil ? `von: ${label(w.profil)}` : "von: einem Büroprofil";
  const vertr = w.vertretung.length ? ` (in Vertretung für: ${w.vertretung.map(label).join(", ")})` : "";
  return `Gesichert${wann ? ` am ${wann}` : ""} · ${von}${vertr}`;
}
