// ============================================================
//  Z2, 25.12.2026 (Chef : « jede Zahl öffnet, was sie zusammensetzt ») — Verwaltung, « Kosten » und « Schulungen » : die Teile jeder Summe. Schalter statistik:zahl_oeffnet_1224.
//  Dieselben Positionen wie die Summen (verwaltung/logic.js) ; ein Klick auf eine Zeile führt zu ihrer Zeile in der Tabelle darunter.
// ============================================================
import { clean } from "../../lib/format.js"; import { SUMME, mitRest } from "../statistik/zahlTeile1224.js"; import { kostenNachKategorie, kostenKategorieLabel, kostenSumme, kostenLabel, schulungenKosten, ALLGEMEIN } from "./logic.js";

const L = (x) => (Array.isArray(x) ? x.filter(Boolean) : []), ct = (x) => Math.round((+x || 0) * 100), neueste = (a, b) => String(b.tag || "").localeCompare(String(a.tag || ""));
const zeile = (art, id) => `[data-such-key="${art}:${String(id).replace(/["\\]/g, "\\$&")}"]`;
const katWort = (k) => (k.startsWith("frei:") ? k.slice(5) || "Freie Kategorie" : kostenKategorieLabel(k)), katVon = (p) => (p.kategorie === "frei" ? `frei:${p.kategorieFrei || ""}` : String(p.kategorie));
const position = (darf) => (p) => ({ wort: clean(p.bezeichnung) || kostenLabel(p), name: !!clean(p.bezeichnung), tag: clean(p.datum).slice(0, 10) || null, neben: clean(p.baustelle) || null, betrag: +p.betrag || 0, ziel: darf("kosten") ? { view: "kosten", feld: zeile("kosten", p.id) } : null });

/** `auf.k` : SUMME, « kat:<Kategorie> » oder « vpf:<Baustelle> ». */
export function kostenTabTeile(auf, darf, positionen) {
  const k = auf && auf.k, l = L(positionen); if (!k) return null;
  if (k === SUMME) { const wert = kostenSumme(l); return { titel: ["Gesamt", "Kosten"], wert, teile: mitRest(Object.entries(kostenNachKategorie(l)).filter(([, b]) => ct(b)).map(([x, b]) => ({ wort: katWort(x), betrag: b, sprung: { k: `kat:${x}`, s: auf.s } })).sort((a, b) => b.betrag - a.betrag), wert, "Nicht einzeln belegt") }; }
  const vpf = k.startsWith("vpf:"), wo = k.slice(4), teil = l.filter((p) => (vpf ? p.kategorie === "verpflegung" && p.baustelle === wo : katVon(p) === wo)); if (!teil.length) return null;
  return { titel: vpf ? [wo, "Verpflegung"] : [null, katWort(wo)], wert: teil.reduce((a, p) => a + ct(p.betrag), 0) / 100, teile: teil.filter((p) => ct(p.betrag)).map(position(darf)).sort(neueste) };
}
const SCHULUNG = Object.freeze({ gesamt: ["Kosten gesamt", () => true], allgemein: ["davon allgemein", (x) => !clean(x.baustelle)], baustellen: ["davon Baustellen", (x) => !!clean(x.baustelle)] });
/** `auf.k` : « gesamt », « allgemein », « baustellen ». Der Name der Person steht nur, wo die Zeile ihn schon zeigt (`maName`). */
export function schulungTeile(auf, darf, liste) {
  const s = SCHULUNG[auf && auf.k]; if (!s) return null; const l = L(liste), ganz = schulungenKosten(l), allg = schulungenKosten(l, ALLGEMEIN), wert = { gesamt: ganz, allgemein: allg, baustellen: ganz - allg }[auf.k];
  return { titel: ["Schulungen", s[0]], wert, teile: mitRest(l.filter((x) => s[1](x) && ct(x.kosten)).map((x) => ({ wort: clean(x.thema) || "Schulung", name: !!clean(x.thema), tag: clean(x.von || x.datum).slice(0, 10) || null, neben: [clean(x.maName) || "alle", clean(x.baustelle) || "allgemein"], betrag: +x.kosten, ziel: darf("schulungen") ? { view: "schulungen", feld: zeile("schulung", x.id) } : null })).sort(neueste), wert, "Nicht einzeln belegt") };
}
