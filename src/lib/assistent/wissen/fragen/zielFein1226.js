// S2 26.12.2026 (COORD) — WOHIN « ZUR QUELLE » FÜHRT : derselbe Schirm wie bisher, aber mit dem Reiter und dem Zeitraum der Antwort. Sonst sagt Wily November und der Schirm zeigt das ganze Jahr. PUR, nichts wird gerechnet.
import { berlinTagPlus } from "../../../dates.js";
const CONTROLLING = new Set(["rentab", "statkosten", "statzuord", "monat"]), QUARTAL = { 1: "02", 2: "05", 3: "08", 4: "11" };
/** Der Reiter, auf dem der Betrag steht (gemessen in der App mit scripts/josan-handeln-1223/geld-schirm.mjs). */
const REITER = { "unt-f10": ["unterkunft", "vertraege"], "unt-f4": ["unterkunft", "vertraege"], "unt-f17": ["unterkunft", "vertraege"], "unt-f20": ["unterkunft", "vertraege"] };
/** Ein anderer Schirm zeigt den Betrag : die Kosten je Position stehen in der Zuordnung, die Rechnungen im Leistungsnachweis unter « Rechnung ». Nur, wenn das Profil ihn hat. */
const SCHIRM = { "wi-f33": { view: "statzuord" }, "wi-f10": { view: "ln", unteransicht: "rechnung" }, "wi-f14": { view: "ln", unteransicht: "rechnung" }, "wi-f30": { view: "ln", unteransicht: "rechnung" }, "pers-f34": { view: "abwesenheiten" }, "mat-f22": { view: "material", matSeg: "bestand" } };
/** Schirme, die einen Monat zeigen (S2 26.12, die Wahrheit der Zahlen) : sagt Wily November, stand dort Dezember. */
const MONATSSCHIRM = new Set(["lohn", "lohnmonat", "lohnauto"]);
const tage = (von, bis) => Math.round((Date.parse(`${bis}T12:00:00Z`) - Date.parse(`${von}T12:00:00Z`)) / 86400000) + 1;
/** Der Zeitraum der Frage in den Worten des Schirms : {periode, anker}. `null` : die Frage nennt keinen, den der Schirm zeigen kann. */
export function zeitFein(z, kopf = "") {
  if (!z) return null; const heute = z.heute, jahr = (/\b(20\d\d)\b/u.exec(String(kopf)) || [])[1] || String(heute).slice(0, 4), q = /\b([1-4])\. Quartal/u.exec(String(kopf));
  if (q) return { periode: "quartal", anker: `${jahr}-${QUARTAL[q[1]]}-15` };
  if (z.jahrSpanne && z.jahrSpanne.von) return tage(z.jahrSpanne.von, z.jahrSpanne.bis || z.jahrSpanne.von) > 300 || /-01-01$/u.test(z.jahrSpanne.von) ? { periode: "jahr", anker: z.jahrSpanne.von.slice(0, 4) === String(heute).slice(0, 4) ? heute : `${z.jahrSpanne.von.slice(0, 4)}-06-15` } : null;
  if (z.genannt === "monat") return liste(z.monate).length > 1 ? null : { periode: "monat", anker: `${z.monat}-15` };
  if (z.genannt === "woche" && z.woche) return { periode: "woche", anker: berlinTagPlus(z.woche.montag, 3) };
  if (z.genannt === "tag" && z.tag) return { periode: "tag", anker: z.tag };
  if (z.genannt === "spanne" && z.spanne) { const { von, bis } = z.spanne, n = tage(von, bis); return n > 300 ? { periode: "jahr", anker: berlinTagPlus(von, 30) } : von.slice(0, 7) === String(bis).slice(0, 7) && n > 8 ? { periode: "monat", anker: `${von.slice(0, 7)}-15` } : n > 85 && n < 95 ? { periode: "quartal", anker: berlinTagPlus(von, 40) } : null; }
  return z.genannt ? null : { periode: "jahr", anker: heute };
}
const liste = (l) => (Array.isArray(l) ? l : []);
/** Dieselbe Antwort, ihre Ziele genauer. Ein Ziel, das schon eine Person, ein Projekt oder einen Reiter nennt, bleibt. */
export function zieleFein(id, a, f, menu = []) {
  if (!a || a.rueckfrage) return a; const r = REITER[id];
  const S = SCHIRM[id], fein = (z0) => { let z = z0; if (!z || !z.view || z.tab || z.reiter || z.zeit || z.zahl) return z; if (S && menu.includes(S.view) && Object.keys(z).length === 1) z = S; if (z.view === "abwesenheiten" && !z.monat && f && f.zeit && f.zeit.genannt === "monat" && liste(f.zeit.monate).length < 2) return { ...z, monat: f.zeit.monat, ...(f.person ? { name: f.person } : {}) }; const reiter = r && r[0] === z.view ? r[1] : null, zeit = CONTROLLING.has(z.view) ? zeitFein(f && f.zeit, a.kopf) : (reiter || MONATSSCHIRM.has(z.view)) && f && f.zeit && f.zeit.genannt === "monat" ? { periode: "monat", anker: `${f.zeit.monat}-15` } : null; return reiter || zeit ? { ...z, ...(reiter ? { reiter } : {}), ...(zeit ? { zeit } : {}) } : z; };
  return { ...a, ...(a.ziel ? { ziel: fein(a.ziel) } : {}), ...(Array.isArray(a.zeilen) ? { zeilen: a.zeilen.map((l) => (l && l.ziel ? { ...l, ziel: fein(l.ziel) } : l)) } : {}) };
}
