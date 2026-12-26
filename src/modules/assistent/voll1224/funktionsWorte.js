// S2, 25.12.2026 (gefunden von FONCTIONS-2) — DIE FUNKTIONEN, WIE MAN SIE SAGT. « als Sicherungsposten », « als Bahnerder », « als ATWS-Bediener », « als Schaltantragsteller » : jede Funktion des Katalogs, auch eine eigene des Hauses,
// wird am Namen, am Kürzel und an den gängigen Worten erkannt und nie für den Namen einer Person gehalten. Eine Quelle für alle Leser des Plans. PUR.
import { ersetzeAlle } from "../../../lib/assistent/anfang1226.js"; import { FUNKTIONS_KATALOG, FRUEHERE_KUERZEL, FRUEHERE_NAMEN } from "../../../lib/funktionen.js";

const AUCH = { 100: ["Sicherungsposten", "Sicherungsposte", "Sipo"], 150: ["Sicherungsaufsicht", "Sakra", "Sakrafachkraft"], 175: ["Sakra Weiche", "Weichensakra"], 225: ["Arbeiter Weiche", "Weichenarbeiter"], 250: ["Bahnerder", "Erder"], 275: ["Monteur/Lokführer", "Lokführer", "Triebfahrzeugführer", "Monteur"],
  300: ["Schaltantragsteller"], 325: ["Bahnübergangsposten", "BÜ-Posten"], 350: ["Hilfs-Bahnübergangsposten", "Hilfsbahnübergangsposten"], 375: ["Hilfsbediener"], 400: ["ATWS-Bediener", "ATWS Bediener", "ATWS"], 425: ["Weichenschließer", "Weichenschliesser", "Weichenwärter", "HFE"] };
const muster = (w) => w.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&").replace(/\s*[/-]\s*|\s+/gu, "[\\s/-]*");
const ENDE = "(?:s|n|en|es|e|in|innen)?";
/** Je Wort eine Regel, einmal gebaut (Z2 26.12 : 100 neue bei jedem Satz). */
const REGEL = new Map(), regel = (w) => { let r = REGEL.get(w); if (!r) { if (REGEL.size > 1000) REGEL.clear(); REGEL.set(w, r = new RegExp(`(?<v>^|[^\\p{L}\\p{N}])${muster(w)}${ENDE}(?=$|[^\\p{L}\\p{N}])`, "giu")); } return r; };
/** Alle Worte, die längsten zuerst ; jedes Mal neu, denn das Haus kann eigene Funktionen haben. */
const worte = () => FUNKTIONS_KATALOG.flatMap((f) => [...new Set([f.name, ...(AUCH[f.code] || []), ...(FRUEHERE_NAMEN[f.code] || [])].map((x) => String(x || "").trim()).filter((x) => x.length > 2))].map((w) => ({ code: String(f.code), kuerzel: f.kuerzel, w, re: regel(w) }))).sort((a, b) => b.w.length - a.w.length);
/** « als Schaltantragsteller » → « als SAS » : das Kürzel, das der Plan kennt. */
export const mitKuerzel = (satz) => ersetzeAlle(worte().map((x) => [x.re, (_, v) => `${v}${x.kuerzel}`]), String(satz || ""));
/** Der Satz ohne seine Funktionen : was dann noch groß geschrieben ist, kann ein Name sein. */
export const ohneFunktionen = (satz) => { const kz = FUNKTIONS_KATALOG.flatMap((f) => [f.kuerzel, ...(FRUEHERE_KUERZEL[f.code] || [])]).filter(Boolean).sort((a, b) => b.length - a.length).map(muster).join("|"); return ersetzeAlle(worte().map((x) => [x.re, "$1 "]), String(satz || "")).replace(new RegExp(`(^|[^\\p{L}\\p{N}])(?:\\d{3}\\s+)?(?:${kz})(?=$|[^\\p{L}\\p{N}])`, "gu"), "$1 "); };
/** « als Sakra », « als Sicherungsposten » : das Kürzel ; « als » ein Wort, das keine Funktion ist : { fremd } ; nichts gesagt : null. */
export function alsFunktion(satz) {
  const s = mitKuerzel(String(satz || "").replace(/\b(?:statt|anstatt|nicht)\b.*$/iu, "")).replace(/(^|\s)posten(?=$|[\s,.!])/iu, "$1SI").replace(/(^|\s)aufsicht(?=$|[\s,.!])/iu, "$1SA"), a = /\bals\s+(?:eine[rnms]?\s+)?(.+)$/iu.exec(s); if (!a) return null;
  const f = FUNKTIONS_KATALOG.flatMap((x) => [x.kuerzel, ...(FRUEHERE_KUERZEL[x.code] || [])].map((k) => ({ k: x.kuerzel, i: a[1].search(new RegExp(`(?:^|[^\\p{L}\\p{N}])${muster(k)}(?=$|[^\\p{L}\\p{N}])`, "iu")), n: k.length }))).filter((x) => x.i >= 0).sort((x, y) => x.i - y.i || y.n - x.n)[0];
  if (f) return { funktion: f.k }; const w = /^(\p{Lu}[\p{L}-]{3,})/u.exec(a[1]); return w && !/^(?:ist|soll|plan)(?:-|zeit|$)/iu.test(w[1]) ? { fremd: w[1] } : null;   // « als Ist-Zeit » : eine Zeit, keine Funktion
}
export const FUNKTIONS_LISTE = () => FUNKTIONS_KATALOG.map((f) => `${f.name} (${f.kuerzel})`);
