// ============================================================
//  03.11.2026 · LES BEREICHE DU MODULE LEISTUNGSNACHWEISE.
//
//  Inhaber : « optimise et réorganise tout le module … que le
//  Leistungsnachweis-Manager se retrouve facilement … n'oublie aucune
//  fonctionnalité ». Le bandeau portait QUATORZE onglets à plat. Ils sont
//  rangés en cinq Bereiche par métier ; AUCUN onglet n'est retiré, renommé
//  ni fondu (n°60) : chaque `seg` existant appartient à exactement un
//  Bereich, et le choix d'un Bereich montre ses onglets, les mêmes boutons.
//  Pur : la table et la règle ; l'écran ne fait que les lire.
// ============================================================

export const LN_BEREICHE = Object.freeze([
  { id: "eingang", icon: "inbox", ic: "📥", titel: "Eingang & Prüfung",
    unter: "Was zurückkommt: öffnen, prüfen, annehmen, ablehnen.",
    segs: ["ar", "postfach", "offen"] },
  { id: "zuordnung", icon: "link", ic: "🔗", titel: "Zuordnung",
    unter: "Den LN seinem Leistungszeitraum und seiner Baustelle zuordnen.",
    segs: ["zeitraum", "dossier", "klassisch"] },
  { id: "vorbereitung", icon: "send", ic: "✍", titel: "Vorbereitung & Versand",
    unter: "LN vorbereiten, an Sakra und Mitarbeiter schicken.",
    segs: ["lnw", "kanal"] },
  { id: "abrechnung", icon: "euro", ic: "💶", titel: "Abrechnung & Belege",
    unter: "Rechnungen, Tankbelege und Präsenz der Woche.",
    segs: ["rechnung", "tankbelege", "praesenz"] },
  { id: "archiv", icon: "verlauf", ic: "📊", titel: "Qualität & Archiv",
    unter: "Sakra-Qualität, alle Dateien, der Verlauf.",
    segs: ["qualitaet", "dateien", "verlauf"] },
]);

/** Die Worte der Reiter — dieselben wie im Reiterband. */
export const LN_REITER_LABEL = Object.freeze({
  ar: "Ausgabe · Rückgabe", postfach: "Postfach", offen: "Nach Tag",
  zeitraum: "Ohne LN (Zeitraum)", dossier: "LN-Dossier", klassisch: "Klassisch",
  lnw: "LNW-Vorbereitung", kanal: "Sakra-Kanal",
  rechnung: "Rechnungen", tankbelege: "Tankbelege", praesenz: "Präsenz",
  qualitaet: "Sakra-Qualität", dateien: "Dateien", verlauf: "Verlauf",
});

/** Der Bereich eines Reiters ; ein unbekannter fällt auf « zuordnung » (der Standard-Reiter). */
export function bereichVon(seg) {
  const b = LN_BEREICHE.find((x) => x.segs.includes(seg));
  return b ? b.id : "zuordnung";
}

/** Der erste VERFÜGBARE Reiter eines Bereichs (`da(seg)` sagt, ob er sich zeigt). */
export function ersterReiter(bereichId, da = () => true) {
  const b = LN_BEREICHE.find((x) => x.id === bereichId);
  if (!b) return "zeitraum";
  return b.segs.find((s) => da(s)) || b.segs[0];
}

/** Die offene Arbeit je Bereich, aus den Zahlen, die der Schirm schon hat. */
export function bereichZahlen({ zuPruefen = 0, ohneLn = 0, rechnungen = 0, tankbelege = 0 } = {}) {
  return { eingang: zuPruefen, zuordnung: ohneLn, vorbereitung: 0, abrechnung: rechnungen + tankbelege, archiv: 0 };
}

// ============================================================
//  REV-LN 1111 · P032-3 — L'ONGLET QUI PORTE CHAQUE TÂCHE.
//
//  Parcours 032 : sur l'écran LN, « Erledigen » de la bande « Josan denkt
//  mit » ne bougeait rien — la tâche vise l'écran déjà ouvert, et rien ne
//  disait dans QUEL onglet elle se traite. La table vit ici, avec les
//  onglets ; la coque la lit pour viser (`lnZiel = { key: "", unteransicht, t }`).
//  Chaque règle `ln_*` du registre des décisions qui vise l'écran « ln » y
//  figure (banc p032-3) ; chaque valeur est un `seg` de LN_BEREICHE.
// ============================================================
export const LN_REGEL_REITER = Object.freeze({
  ln_ruecklauf_zu_pruefen: "postfach", ln_scan_ohne_zuordnung: "postfach",
  ln_freigabe_ohne_empfaenger: "postfach", ln_unterschrift_fehlt: "postfach",
  ln_zuordnung_abweichung: "postfach", ln_korrektur_angefordert: "postfach",
  ln_abgelehnt: "offen", ln_fehlt: "zeitraum",
});

/** Les onglets qu'un `lnZiel` peut viser, hors du défaut « Nach Tag ». */
const ZIEL_REITER = Object.freeze(["dossier", "klassisch", "postfach", "zeitraum"]);

/** L'onglet qu'ouvre un `lnZiel` : celui qu'il vise s'il EXISTE à l'écran
 *  (`da[seg] !== false`), sinon « Nach Tag » — le comportement d'hier. */
export function lnZielReiter(lnZiel, da = {}) {
  const u = lnZiel && lnZiel.unteransicht;
  return ZIEL_REITER.includes(u) && da[u] ? u : "offen";
}
