// ============================================================
//  DER KOMPASS DES ZAHLEN-COCKPITS NACH SORTEN (Z0, 24.12.2026, COORD4) — hier seul ; die gemeinsame Regel der Zeilen (entscheidungZeilen.js) bleibt, wie sie ist.
//  Am 22.12. trug jede Sorte eine Zeile mit ihrer Zahl (« LN fehlt ×13 ») ; einzeln aufgezählt schob die Liste die Gesamtlage 4 300 px nach unten.
//  PUR : ni lecture, ni écriture. AUCUN CAS NE SE PERD : la ligne d'une sorte porte tous ses cas (`faelle`), chacun avec son numéro et ses gestes.
//  L'ordre : « Schicht ohne Besetzung » d'abord, un jour par ligne ; puis les quatre sortes du 22.12., dans leur ordre d'alors ; puis les autres, la plus urgente en premier.
// ============================================================
import { regelVon } from "./entscheidungen.js";
import { faelleZahl } from "./entscheidungZeilen.js";

export const JE_TAG = "ausfall";
export const VORN = [JE_TAG, "abwesenheit_offen", "beleg_fehlt", "kraftstoff_offen", "ln_fehlt"];
const RANG = { rot: 0, orange: 1, info: 2 };
const rang = (z) => RANG[z.schwere] ?? 3;
const ohneFrist = (x) => String(x || "").replace(/^Frist [^:]{1,24}: /, "").trim();
const vorStrich = (x) => ohneFrist(x).split(" — ")[0].trim();

/** Le nom de la sorte : la phrase de ses cas si c'est la même (sans « Frist heute: », puis sans le détail après le tiret), sinon celle de la règle, sinon la première. */
function nameVon(zeilen) {
  for (const f of [ohneFrist, vorStrich]) { const s = new Set(zeilen.map((z) => f(z.text))); if (s.size === 1) return [...s][0]; }
  return (regelVon(zeilen[0].regel) || {}).text || vorStrich(zeilen[0].text);
}

/** Combien de sortes dans ces lignes. */
export const sortenZahl = (zeilen) => new Set(zeilen.map((z) => z.regel || z.id)).size;

/** @param zeilen la sortie de zeilenVon() : des cas, et des lignes qui en réunissent plusieurs
 *  @returns { zeilen, sorten } : les lignes à montrer dans l'ordre, et combien de sortes elles font (« Schicht ohne Besetzung », un jour par ligne, est une seule sorte) */
export function sortenVon(zeilen) {
  const g = new Map();
  for (const z of Array.isArray(zeilen) ? zeilen : []) { const k = z.regel || `ohne:${z.id}`; if (!g.has(k)) g.set(k, []); g.get(k).push(z); }
  const aus = [];
  for (const [regel, l] of g) {
    if (regel === JE_TAG || l.length === 1) { aus.push(...l); continue; }
    const faelle = l.flatMap((z) => (z.gruppe ? z.faelle : [z])), text = nameVon(l), erste = [...l].sort((a, b) => rang(a) - rang(b))[0], wer = new Set(l.map((z) => z.verantwortlichLabel || ""));
    aus.push({
      ...l[0], gruppe: true, sorte: true, id: `sorte:${regel}`, text, anzahl: faelleZahl(faelle), faelle,
      dringend: erste.text !== text && !erste.gruppe ? erste.text : null,   // « ist abgelaufen », « Frist heute » : le nom de la sorte ne l'adoucit pas
      zeilen: l.some((z) => z.monat) ? l : null,   // les mois du Lohn gardent leurs heures, un mois par ligne, dedans
      verantwortlichLabel: wer.size === 1 ? l[0].verantwortlichLabel : [...wer].filter(Boolean).join(", "),
      schwere: l.reduce((a, z) => (rang(z) < rang({ schwere: a }) ? z.schwere : a), l[0].schwere),
      verantwortlichFehlt: l.some((z) => z.verantwortlichFehlt), fristFehlt: l.some((z) => z.fristFehlt),
      // ce qui n'appartient qu'à un seul cas ne parle pas pour les autres
      monat: null, stunden: null, baustelle: null, sid: null, tag: null, wochentag: null, beginn: null, frist: null, person: null, objekte: [], betroffen: null, stand: null, grund: null, aufschub: null, beleg: null,
    });
  }
  const platz = (z) => { const i = VORN.indexOf(z.regel); return i < 0 ? VORN.length + rang(z) : i; };
  return { zeilen: aus.map((z, i) => [platz(z), i, z]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]), sorten: g.size };
}

/** Die Zeilen in zwei Teilen (24.12.) : `vorn`, was am 22.12. schon da stand ; `weitere`, die Regeln, die seitdem dazukamen (18 Sorten, 2 200 px) : eine Zeile mit ihren Zahlen, ein Tippen öffnet sie ganz.
 *  Steht vorn nichts, bleiben die weiteren offen. Kein Fall geht verloren : `faelle` und `dringend` zählen alles, was in der Zeile steckt. */
export function teileVon(zeilen) {
  const vorn = zeilen.filter((z) => VORN.includes(z.regel)), weitere = zeilen.filter((z) => !VORN.includes(z.regel));
  if (!vorn.length || weitere.length < 2) return { vorn: zeilen, weitere: [], sorten: 0, faelle: 0, dringend: 0 };
  const einzeln = weitere.flatMap((z) => (z.gruppe ? z.faelle : [z]));
  return { vorn, weitere, sorten: sortenZahl(weitere), faelle: faelleZahl(einzeln), dringend: faelleZahl(einzeln.filter((a) => a.schwere === "rot")) };
}
