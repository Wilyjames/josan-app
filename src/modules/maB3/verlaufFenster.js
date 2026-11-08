// B3 · das Fenster von « Mein Verlauf » (material.png) : nur die letzten 7 Tage. Reine Ansicht ; meinMaterial bleibt ungefiltert.
// Berliner Kalendertag « JJJJ-MM-TT » ; das Fenster des Verlaufs : die letzten 7 Tage (heute − 7 eingeschlossen).
const berlinTag = (d) => d.toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
export const VERLAUF_TAGE = 7;
export const verlaufImFenster = (iso, jetzt = new Date()) => { const d = iso ? new Date(iso) : null; if (!d || isNaN(d.getTime())) return true;
  return berlinTag(d) >= berlinTag(new Date(jetzt.getTime() - VERLAUF_TAGE * 864e5)); };
