// ============================================================
//  PLANSPIEL 1222 · K10 — LE DEGRÉ DE CERTITUDE (concept V2 7.5) : cinq réponses, jamais une de plus.
//  Un échec de recherche ne prouve rien (7.6) : « unvereinbar » exige une recherche complète, un poste sans aucune personne
//  possible, ou un groupe de postes simultanés avec trop peu de personnes distinctes. PUR.
// ============================================================
export const STUFEN = Object.freeze({
  bereit: { wort: "Geprüft und bereit", zeichen: "✓", farbe: "ok" },
  bedingt: { wort: "Möglich unter Bedingung", zeichen: "!", farbe: "offen" },
  unvereinbar: { wort: "Nachgewiesen nicht möglich", zeichen: "✕", farbe: "rot" },
  abgebrochen: { wort: "Suche nicht zu Ende", zeichen: "…", farbe: "offen" },
  quellen: { wort: "Angaben fehlen", zeichen: "?", farbe: "ruhig" },
});
const liste = (x) => (Array.isArray(x) ? x : []);

/**
 * @param o.zustand    bereit | zu_bestaetigen | nicht_moeglich (tous domaines)
 * @param o.codes      codes des motifs du verdict Personal
 * @param o.ungelesen  sources obligatoires non lues
 * @param o.vollstaendig  la recherche commune est allée au bout
 * @param o.belegt     un manque est prouvé sans la recherche (aucune personne possible, ou trop peu de personnes distinctes)
 * @param o.andere     le blocage vient d'un autre domaine que le Personal (véhicule, lit, matériel : verdict du moteur)
 */
export function stufeVon({ zustand, codes = [], ungelesen = [], vollstaendig = true, belegt = false, andere = false } = {}) {
  if (zustand === "bereit" && !liste(ungelesen).length) return "bereit";
  if (zustand === "nicht_moeglich") return vollstaendig || belegt || andere ? "unvereinbar" : "abgebrochen";
  if (liste(codes).includes("SUCHE_ABGEBROCHEN")) return belegt ? "unvereinbar" : "abgebrochen";
  return liste(ungelesen).length ? "quellen" : "bedingt";
}

export function gewissheit(stufe, { wann = "", gelesen = "", bedingungen = [], ungelesen = [], mangel = "" } = {}) {
  const s = STUFEN[stufe] ? stufe : "quellen", bis = wann ? ` Nächste Prüfung: vor Dienstbeginn, ${wann}.` : "";
  const satz = {
    bereit: `Eine gemeinsame Lösung für die ganze Woche ist geprüft, alle nötigen Zusagen liegen vor.${gelesen ? ` Stand der Daten: ${gelesen}.` : ""}${bis}`,
    bedingt: `Möglich, wenn vor Dienstbeginn geklärt ist: ${liste(bedingungen).join("; ") || "die offene Bestätigung"}. Diese Annahme bucht nichts.`,
    unvereinbar: `${mangel || "Eine Pflichtbedingung ist nicht erfüllt."} Mit dem gelesenen Plan geht es nicht.`,
    abgebrochen: "Das ist die beste Lösung, die in der erlaubten Zeit gefunden wurde. Es kann noch eine andere geben.",
    quellen: `Nicht gelesen: ${liste(ungelesen).join(", ") || "eine nötige Quelle"}. Deshalb gibt es kein vollständiges Urteil.`,
  }[s];
  return { stufe: s, ...STUFEN[s], satz };
}
