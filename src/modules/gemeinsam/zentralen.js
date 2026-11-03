// ============================================================
//  03.11.2026 · LES ZENTRALEN — regrouper les modules qui vont ensemble.
//
//  Inhaber : « crée une Kraftstoff-Zentrale, une Unterkunft-Zentrale, une
//  Lohn-Zentrale, une Statistik-Zentrale, une Fuhrpark-Zentrale, une
//  Kommunikation-Zentrale, une Qualitätsmanagement-Zentrale, une
//  Koordination-Zentrale … le but c'est
//  de regrouper les modules séparés en une centrale, les modules qui vont
//  ensemble » — et il a montré les groupes du menu comme contenu (STATISTIK,
//  KOORDINATION, Lohn, QUALITÄT). Les écrans existaient, éparpillés dans plusieurs groupes du
//  menu (PLANUNG, VERWALTUNG, STEUERUNG …). Une Zentrale les réunit : en
//  tête de chacun de ses écrans, la même bande montre TOUS ses modules en
//  cartes, un clic passe de l'un à l'autre. AUCUN écran n'est retiré,
//  renommé ni déplacé (n°60) ; le menu reste tel quel. Les droits restent
//  ceux du menu : une carte n'apparaît que si le profil voit l'écran.
//  Chaque écran appartient à AU PLUS une Zentrale, et le profil PROPRIÉTAIRE
//  (`eigner`) de la Zentrale voit TOUS ses écrans — une Zentrale ne mélange
//  jamais les domaines de deux profils (banc zentralen, lu dans DISPO_ALLOW).
//  Pur : la table et les règles ; la bande ne fait que les lire.
// ============================================================

export const ZENTRALEN = Object.freeze([
  // Inhaber 03.11 : « tu ne peux pas mettre Fahrzeug et Kfz-Kosten dans
  // Kraftstoff, ce sont deux profils différents ». Le profil Kraftstoff ne
  // travaille que dans `fuel` : sa Zentrale est À L'INTÉRIEUR du module
  // (KraftstoffLeitstand : Kopf + Bereiche de ses onglets) ; la bande ne
  // s'affiche donc pas (un seul module). Fahrten et Kfz-Kosten restent au Fuhrpark.
  { id: "kraftstoff", ic: "⛽", titel: "Kraftstoff-Zentrale", eigner: "kraftstoff",
    satz: "Tankanfragen, Belege, Rückzahlungen, Verbrauch.",
    glieder: [
      { view: "fuel", unter: "Anfragen, Belege & Konten, Zuordnung, Rückzahlungen, Verbrauch, Bericht." },
    ] },
  { id: "fuhrpark", ic: "🚐", titel: "Fuhrpark-Zentrale", eigner: "fuhrpark",
    satz: "Fahrzeuge, Fahrer, Übergaben, Fristen und Versicherung an einem Ort.",
    glieder: [
      { view: "fzliste", unter: "Alle Fahrzeuge, Status und Stammdaten." },
      { view: "fzzuord", unter: "Wer fährt welches Auto — und seit wann." },
      { view: "fzprotokoll", unter: "Übergabe- und Rückgabeprotokolle mit Fotos." },
      { view: "fzpostfach", unter: "Eingänge rund um die Fahrzeuge." },
      { view: "fzfuehrerschein", unter: "Führerscheine und ihre Kontrolle." },
      { view: "fzadac", unter: "ADAC-Mitgliedschaften und Pannenhilfe." },
      { view: "fzwartung", unter: "TÜV, Inspektion, Wartung — die Fristen." },
      { view: "fzereignis", unter: "Schäden, Unfälle, Bußgelder." },
      { view: "fzfahrten", unter: "Gefahrene Strecken je Fahrzeug." },
      { view: "fzversicherung", unter: "Policen und Schadensfälle." },
      { view: "fzkosten", unter: "Tank-, Werkstatt- und sonstige Kosten je Fahrzeug." },
    ] },
  { id: "unterkunft", ic: "🏠", titel: "Unterkunft-Zentrale", eigner: "unterkunft",
    satz: "Unterkünfte, Bedarf, Verträge und die Fahrgemeinschaften zur Baustelle.",
    glieder: [
      { view: "unterkunft", unter: "Entscheidung, Unterkünfte, Baustellen, Verträge & Zahlungen, Bedarf." },
      { view: "fahrgemeinschaft", unter: "Wer fährt mit wem zur Baustelle." },
    ] },
  { id: "lohn", ic: "💶", titel: "Lohn-Zentrale", eigner: "lohn",
    satz: "Der Lohn von der automatischen Berechnung bis zur Abrechnung.",
    glieder: [
      { view: "lohnauto", unter: "Lohn-Monat, Nachweis, Büro, Abzüge, Klärung, Konditionen." },
      { view: "lohnmonat", unter: "Der Monat je Mitarbeiter." },
      { view: "lohn", unter: "Die Lohnabrechnungen." },
      { view: "loehne", unter: "Stundenlöhne und Sätze." },
    ] },
  { id: "statistik", ic: "📊", titel: "Statistik-Zentrale", eigner: "statistiker",
    satz: "Rentabilität, Kosten-Zuordnung, Kostenmodell und Wirtschaft — alle Zahlen beisammen.",
    glieder: [
      { view: "rentab", unter: "Erlös, Kosten und Gewinn je Baustelle." },
      { view: "statzuord", unter: "Kosten den Baustellen zuordnen." },
      { view: "statkosten", unter: "Das Kostenmodell." },
      { view: "defizit", unter: "Wirtschaft und Erlöse." },
    ] },
  { id: "koordination", ic: "🧭", titel: "Koordination-Zentrale", eigner: "teamleiter",
    satz: "Koordination, alle Aufgaben, Ziele und Überwachung an einem Ort.",
    glieder: [
      { view: "koord", unter: "Die Koordination der Woche." },
      { view: "todosall", unter: "Alle Aufgaben des Teams." },
      { view: "ziele", unter: "Ziele und ihr Stand." },
      { view: "ueberwachung", unter: "Was überwacht wird." },
    ] },
  { id: "kommunikation", ic: "💬", titel: "Kommunikation-Zentrale", eigner: "einsatzleiter",
    satz: "Mitteilungen, Bestätigungen, Anträge und Abwesenheiten — alles, was mit dem Team gesprochen wird.",
    glieder: [
      { view: "msgs", unter: "Chat, Posteingang, Schwarzes Brett." },
      { view: "wa", unter: "Der Wochenplan für WhatsApp." },
      { view: "unbest", unter: "Wer seinen Einsatz noch nicht bestätigt hat." },
      { view: "durchfuehrung", unter: "Durchführungs-Board und Zeiterfassung." },
      { view: "antr", unter: "Anträge der Mitarbeiter." },
      { view: "abwesenheiten", unter: "Urlaub, Krankheit, Abwesenheiten." },
    ] },
  { id: "qualitaet", ic: "✅", titel: "Qualitätsmanagement-Zentrale", eigner: "qm",
    satz: "QM-Übersicht, Abweichungen und Maßnahmen, Audit-Mappe.",
    glieder: [
      { view: "qmcockpit", unter: "Die QM-Übersicht." },
      { view: "abweichungen", unter: "Abweichungen erfassen, Maßnahmen verfolgen." },
      { view: "auditmappe", unter: "Die Mappe für das Audit." },
    ] },
  { id: "personal", ic: "👷", titel: "Personal-Zentrale", eigner: "verwaltung",
    satz: "Dokumente, Schulungen, Urlaub, PSA und medizinische Unterlagen der Mitarbeiter.",
    glieder: [
      { view: "dokumente", unter: "Dokumente und Befähigungen." },
      { view: "schulungen", unter: "Schulungen und Unterweisungen." },
      { view: "urlaubverw", unter: "Urlaub verwalten." },
      { view: "bestaetigungen", unter: "Bestätigungen der Mitarbeiter." },
      { view: "kosten", unter: "Personalkosten." },
      { view: "psakleidung", unter: "PSA und Arbeitskleidung." },
      { view: "medizinisch", unter: "Medizinische Unterlagen." },
    ] },
]);

/** Die Zentrale eines Schirms, oder null. */
export function zentraleVon(view) {
  return ZENTRALEN.find((z) => z.glieder.some((g) => g.view === view)) || null;
}

/** Die Wörter des Menüs ({view: label}) aus NAV ([[grp, [[key, label, icon]…]]…]). */
export function menueWorte(nav) {
  const w = {};
  for (const [, items] of Array.isArray(nav) ? nav : []) for (const it of items || []) if (it && it[0]) w[it[0]] = it[1];
  return w;
}

/** Was die Bande zeigt : die Glieder, die der Profil sieht (im Menü steht).
 *  Unter zwei sichtbaren Gliedern gibt es nichts zu verbinden → null. */
export function zentraleSicht(view, nav) {
  const z = zentraleVon(view);
  if (!z) return null;
  const worte = menueWorte(nav);
  const glieder = z.glieder.filter((g) => worte[g.view]).map((g) => ({ ...g, label: worte[g.view], an: g.view === view }));
  if (glieder.length < 2) return null;
  return { id: z.id, ic: z.ic, titel: z.titel, satz: z.satz, glieder };
}
