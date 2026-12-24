// ============================================================
//  S4-VERBUNDEN · 23.12.2026 — D'OÙ VIENNENT LES NOMBRES QUI N'AVAIENT PAS DE « WARUM? » (V5 §9). PUR.
//  Chaque fonction LIT ce que l'écran affiche déjà (mêmes objets, mêmes nombres) et le range ; elle ne recalcule rien. Une source
//  que ce profil n'a pas se dit « nicht gelesen » : le nombre devient « teilweise », jamais faux en silence. Paie : seulement le
//  TOTAL que ce même écran montre déjà à ce même profil, jamais une personne.
// ============================================================
import { herkunftEins } from "./herkunftEins.js";

const z = (v) => (v === null || v === undefined || !Number.isFinite(Number(v)) ? null : Number(v));
const euro = (text, v) => ({ text, zahl: z(v), euro: true });

/** La marge de la Rentabilité : la ligne « Summe » du tableau. */
export function herkunftRentab(s, { ohneLohn = false, ohne = null } = {}) { const fehlt = (k) => !!ohne && ohne.includes(k);
  if (!s) return null;
  return herkunftEins({ regel: "Gewinn geteilt durch Erlös. Gewinn ist der Erlös minus alle Kosten der Baustellen.", wert: z(s.marge), einheit: "%",
    quellen: [{ name: "Erlöse", gelesen: z(s.erloes) !== null }, { name: "Lohn", gelesen: !ohneLohn && !s.lohnkostenFehlen }, { name: "Kraftstoff", gelesen: z(s.kraftstoff) !== null && !fehlt("kraftstoff") }, { name: "Material, Unterkunft und Sonstiges", gelesen: !["material", "unterkunft", "sonstige"].some(fehlt) }],
    rechnung: [euro("Erlös", s.erloes), ...(ohneLohn ? [] : [euro("Lohn", s.lohn)]), ...[["kraftstoff", "Kraftstoff"], ["material", "Material"], ["unterkunft", "Unterkunft"], ["sonstige", "Sonstige"]].filter(([k]) => !fehlt(k) || s[k]).map(([k, name]) => euro(name, s[k] || 0)), euro("Pauschal-Umlage", s.pauschalUmlage), euro("Kosten", s.kosten), euro("Gewinn", s.gewinn)] });
}

/** Le Gewinn du Zahlen-Cockpit : ses postes, tels qu'affichés dessous. */
export function herkunftGewinn(k, { geldStumm = false, ohneLohn = false } = {}) {
  if (!k) return null;
  return herkunftEins({ regel: "Gewinn = Erlöse minus alle Kosten.", wert: z(k.gewinn), einheit: "€",
    quellen: [{ name: "Erlöse", gelesen: !geldStumm }, { name: "Lohn", gelesen: !geldStumm && !ohneLohn && !k.lohnkostenFehlen }, { name: "Weitere Kosten", gelesen: !geldStumm }],
    rechnung: [euro("Erlöse", k.erloese), ...(ohneLohn ? [] : (k.posten || []).map((p) => euro(p.label, p.betrag))), ...(ohneLohn ? [] : [euro("Gewinn", k.gewinn)])] });
}

/** Le score du Radar (Lage) et de l'écran « Audit-Probe » : `radarZusammenfassung`. */
export function herkunftRadar(r) {
  if (!r) return null;
  return herkunftEins({ regel: "Der Anteil der gedeckten Prüfpunkte an allen Prüfpunkten der geprüften Baustellen. Ein nicht bewerteter Punkt zählt als Lücke.", wert: r.score ?? null, einheit: "%",
    quellen: [{ name: "Audit-Proben der Baustellen", gelesen: !!r.gelesen, zahl: r.gelesen ? r.baustellen || 0 : null }],
    rechnung: r.gemessen ? [{ text: "Gedeckte Punkte", zahl: r.gedeckt }, { text: "Alle Punkte", zahl: r.gesamt }, { text: "Lücken", zahl: r.luecken }] : [] });
}

/** Le compte du bandeau « Unterkunft-Fälle » du Wochenplan : des Schichten dont des personnes n'ont pas de lit. */
export function herkunftUnterkunftFaelle({ offen = 0, ueberfaellig = 0, unklar = 0 } = {}) {
  return herkunftEins({ regel: "Schichten dieser Woche, für die Personen eine Unterkunft brauchen und noch keine haben.", wert: offen,
    quellen: [{ name: "Wochenplan", gelesen: true }, { name: "Unterkünfte", gelesen: true }, { name: "Entfernung zur Baustelle", gelesen: !unklar }],
    rechnung: [{ text: "Offene Fälle", zahl: offen }, { text: "davon überfällig", zahl: ueberfaellig }, { text: "nicht beurteilbar", zahl: unklar }] });
}

/** « n zu klären » dans le volet « Verbunden » : les lignes rouges, groupe par groupe. */
export function herkunftVerbunden(r) {
  const g = (r && r.gruppen) || [];
  const rot = g.map((x) => ({ text: x.titel, zahl: x.eintraege.filter((e) => e.ton === "rot").length })).filter((x) => x.zahl);
  return herkunftEins({ regel: "Was bei diesem Objekt fehlt, abgelaufen ist oder nicht passt.", wert: rot.reduce((s, x) => s + x.zahl, 0),
    quellen: g.map((x) => ({ name: x.titel, gelesen: x.stand === "gesperrt" ? null : x.stand === "voll" || x.stand === "leer" })), rechnung: rot });
}
