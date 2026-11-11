// B3 · das Fenster von « Mein Verlauf » (material.png) : nur die letzten 7 Tage. Reine Ansicht ; meinMaterial bleibt ungefiltert.
// Berliner Kalendertag « JJJJ-MM-TT » ; das Fenster des Verlaufs : die letzten 7 Tage (heute − 7 eingeschlossen).
const berlinTag = (d) => d.toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
export const VERLAUF_TAGE = 7;
export const verlaufImFenster = (iso, jetzt = new Date()) => { const d = iso ? new Date(iso) : null; if (!d || isNaN(d.getTime())) return true;
  const g = new Date(berlinTag(jetzt) + "T12:00:00Z"); g.setUTCDate(g.getUTCDate() - VERLAUF_TAGE); return berlinTag(d) >= g.toISOString().slice(0, 10); };   // rev-mab3 : Kalendertage, nicht 7×24 h (Zeitumstellung)
