// JOSAN · « Welche Kosten fehlen? », « Welche Artikel haben keinen Preis? » (A4, 24.12.2026 ; COORD : en production, aucun article n'a de prix). PUR.
// Die Rechnung steht in modules/statistik/kostenFehlen1224.js, dieselbe wie die Zeile der Statistik. Hier : die Sätze, und je Zeile ein Tipp, der weiterführt (`tun`).
import { satz, liste, txt, zahl } from "../werkzeug.js";
import { ansichtenVon } from "../../../../roles.js";

const GELD = ["statkosten", "rentab", "finanzen"], MODUL_VIEW = { material: "material", fuhrpark: "fzkosten", unterkunft: "unterkunft", schulungen: "schulungen", psa: "psakleidung" };
const menue = (d) => { try { return ansichtenVon(d) || []; } catch { return []; } };
/** Wer die Kosten aller Bereiche sieht, sieht alle Bereiche ; sonst nur den eigenen. */
export const fehltSicht = (drole) => { const m = menue(drole), alle = GELD.some((v) => m.includes(v)); return Object.keys(MODUL_VIEW).filter((k) => alle || m.includes(MODUL_VIEW[k])); };
const WORT = { material: /artikel|material|preis|lager/iu, fuhrpark: /fahrzeug|auto|wagen|bus|fuhrpark|versicherung|reparatur/iu, unterkunft: /unterkunft|unterkünft|wohnung|zimmer|miete/iu, schulungen: /schulung/iu, psa: /psa|schutzausrüstung|schutzkleidung/iu };
const LISTE_FRAGE = { material: "Welche Artikel haben keinen Preis?", fuhrpark: "Welche Fahrzeuge haben keine Kosten?", unterkunft: "Welche Unterkünfte haben keine Kosten?", schulungen: "Welche Schulungen haben keine Kosten?", psa: "Welche PSA-Bestellungen haben keine Kosten?" };
const auf = (ziel, m) => (m.includes(ziel.view) ? { text: "Öffnen", ziel } : null);

function eintrag(e, m) {
  const am = e.tag ? ` vom ${e.tag}` : "";
  switch (e.art) {
    case "preis": return { text: `${e.name}: kein Preis${e.raus > 0 ? `, ${zahl(e.raus, Number.isInteger(e.raus) ? 0 : 1)} ${e.einheit} schon ausgegeben` : ""}`, tun: { text: "Preis eintragen", frage: `Setz den Preis von ${e.name}` } };
    case "miete": return { text: `${e.name}: gemietet, ohne Preis`, tun: auf({ view: "material" }, m) };
    case "fahrzeug": return { text: `${e.name}: noch keine Kosten`, tun: { text: "Kosten eintragen", frage: `Trag für ${e.kennzeichen} Kosten ein` } };
    case "versicherung": return { text: `${e.name}: Versicherung${e.nummer ? ` ${e.nummer}` : ""} ohne Beitrag`, tun: { text: "Beitrag eintragen", frage: `Trag für ${e.kennzeichen} die Versicherung${e.nummer && /\d/.test(e.nummer) ? ` Nummer ${e.nummer}` : ""} ein` } };
    case "panne": return { text: `${e.name}: ${e.was}${am} erledigt, ohne Betrag`, tun: { text: "Betrag eintragen", frage: `Trag für ${e.kennzeichen} die Reparatur${am} ein` } };
    case "unterkunft": return { text: `${e.name}: keine Miete für diesen Monat`, tun: auf({ view: "unterkunft" }, m) };
    case "schulung": return { text: `${e.name}${am}: ohne Kosten`, tun: auf({ view: "schulungen" }, m) };
    default: return { text: `${e.name}${am}: ohne Betrag`, tun: auf({ view: "psakleidung" }, m) };
  }
}
const einer = (b, m) => {
  const ziel = m.includes(b.view) ? { view: b.view } : null;
  if (b.stand === "ungelesen") return { ...satz(`${b.name} konnte ich gerade nicht lesen.`, [], { ziel }), gemessen: false };
  if (b.stand === "leer") return satz(`${b.name}: ${b.text}.`, [], { ziel });
  if (b.stand === "ok") return satz(b.key === "material" ? `Alle ${b.da} Artikel haben einen Preis.` : `${b.name}: Alles hat einen Betrag.`, [], { ziel });
  return satz(b.key === "material" && !b.eintraege.some((e) => e.art !== "preis") ? `${b.eintraege.length} von ${b.da} Artikeln ${b.eintraege.length === 1 ? "hat" : "haben"} keinen Preis.` : `${b.name}: ${b.text}.`, b.eintraege.map((e) => eintrag(e, m)), { ziel, max: 40, grenze: "Solange der Betrag fehlt, zählt die Statistik hier 0 €." });
};

export const KOSTEN_FEHLEN = {
  "wi-f16": {
    titel: "Kosten, die noch fehlen", quelle: "Material, Fuhrpark, Unterkunft, Schulungen und PSA", ansicht: [...GELD, ...Object.values(MODUL_VIEW)], nenntSelbst: true, braucht: ["kostenFehlen"],
    leser(x) {
      const m = menue(x.drole), sicht = fehltSicht(x.drole), da = liste(x.q.kostenFehlen).filter((b) => sicht.includes(b.key)); if (!da.length) return satz("In deinem Bereich gibt es keine Kosten, die ich prüfen kann.", []);
      const s = txt(x.f.roh || x.f.text), gemeint = da.filter((b) => WORT[b.key].test(s)); if (gemeint.length === 1 || da.length === 1) { const b = gemeint[0] || da[0]; return { ...einer(b, m), titel: b.name }; }
      const fehlt = da.filter((b) => b.stand === "fehlt"), leer = da.filter((b) => b.stand === "leer"), offen = da.filter((b) => b.stand === "ungelesen");
      const kopf = fehlt.length ? `In ${fehlt.length === 1 ? "einem Bereich" : `${fehlt.length} Bereichen`} fehlen noch Beträge: ${fehlt.map((b) => b.name).join(", ").replace(/, ([^,]*)$/u, " und $1")}.` : leer.length ? "Alles, was angelegt ist, hat einen Betrag. In einigen Bereichen steht aber noch nichts." : offen.length ? "In den gelesenen Bereichen fehlt kein Betrag." : "Es fehlen keine Kosten.";
      const reihe = [...fehlt, ...leer, ...da.filter((b) => b.stand === "ok"), ...offen];
      return { titel: "Kosten", ...satz(kopf, reihe.map((b) => ({ text: `${b.name}: ${b.stand === "ungelesen" ? "gerade nicht gelesen" : b.text}`, tun: b.stand === "fehlt" ? { text: "Liste zeigen", frage: LISTE_FRAGE[b.key] } : b.stand === "leer" ? auf({ view: b.view }, m) : null })), { ...(m.includes("statkosten") ? { ziel: { view: "statkosten" } } : {}), ...(fehlt.length || leer.length ? { grenze: "Was hier fehlt, zählt in der Statistik mit 0 €." } : {}) }) };
    },
  },
};
