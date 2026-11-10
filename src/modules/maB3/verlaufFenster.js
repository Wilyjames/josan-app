// B3 · das Fenster von « Mein Verlauf » (material.png) : nur die letzten 7 Tage. Reine Ansicht ; meinMaterial bleibt ungefiltert.
// Berliner Kalendertag « JJJJ-MM-TT » ; das Fenster des Verlaufs : die letzten 7 Tage (heute − 7 eingeschlossen).
const berlinTag = (d) => d.toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
export const VERLAUF_TAGE = 7;
export const verlaufImFenster = (iso, jetzt = new Date()) => { const d = iso ? new Date(iso) : null; if (!d || isNaN(d.getTime())) return true;
  return berlinTag(d) >= new Date(Date.parse(berlinTag(jetzt) + "T12:00:00Z") - VERLAUF_TAGE * 864e5).toISOString().slice(0, 10); };   // Kalendertage, nicht 7 × 24 h (Zeitumstellung)

// Une Rückgabe acceptée a deux lignes : « Rückgabe akzeptiert » (la décision) et l'écriture « zurückgebracht » que l'acceptation pose
// (quelle « rueckgabe_pruefung », rueckgabeId). Seule CETTE écriture double la décision ; un autre retour du même article sur le même
// chantier (comptoir, scan) reste une ligne. Écriture ancienne sans rueckgabeId : l'ancienne règle (même article, même chantier).
export function rueckgabeDoppelt(x, liste) {
  if (!x || x.typ !== "rueckgabe" || x.quelle !== "rueckgabe_pruefung") return false;
  const akz = (liste || []).filter((y) => y && y.typ === "pruefung" && y.status === "akzeptiert");
  if (x.rueckgabeId != null) return akz.some((y) => y.id === "pruefung:" + x.rueckgabeId);
  return akz.some((y) => y.artikelId === x.artikelId && y.baustelle === x.baustelle);
}
