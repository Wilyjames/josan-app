// ============================================================
//  LE CATALOGUE DE CE QU'ON PEUT DEMANDER À JOSAN — SMART, lot C partie 1.
//
//  07.10.2026, clauses 380 et 381 : « on doit savoir tout ce qu'on peut lui
//  demander et tout ce qu'il faut faire ». Le concept V2 §4.1 et §4.2 écrit ce
//  catalogue domaine par domaine ; ce fichier le POSE dans le code, pour qu'un
//  écran puisse le montrer sans qu'une main le recopie et le laisse vieillir.
//
//  IL EST PUR. Pas d'import d'écran, pas d'état, pas de fetch : une table et
//  deux fonctions. L'écran (`modules/smart/components/KatalogSchirm.jsx`) le
//  lit, l'hôte lui donne de quoi cliquer.
//
//  TROIS RÈGLES QU'IL TIENT, ET QU'UN BANC MESURE.
//
//  ① AUCUN NOMBRE DANS UNE PHRASE. Le concept écrit ses exemples avec des
//    dates, des noms et des quantités (« Wer arbeitet am 2.10. ? », « die 22
//    unbekannten Namen »). Une phrase qui porte un nombre n'est pas une clé :
//    elle ne se traduit pas sans mentir et elle vieillit le jour même. Toutes
//    les phrases sont donc écrites en forme GÉNÉRIQUE, et ce qui variait est
//    dit par un mot (« an einem Tag », « in einer Kalenderwoche »).
//
//  ② RIEN N'EST ANNONCÉ LISIBLE SANS PREUVE. `stand` vaut « lesbar » seulement
//    quand la famille de questions existe VRAIMENT dans le Faktenraum
//    (`lib/assistent/faktenraum.js`, `FRAGE`) : wer_kann, ln_vorbereiten,
//    was_fehlt, tageslage, abweichungen. Toute autre phrase est « geplant »,
//    et l'écran le dit. Un catalogue qui promet ce que le code ne sait pas
//    faire serait un verdict qui parle au nom de l'app.
//
//  ③ LE DROIT SE DEMANDE À `roles.js`, JAMAIS À UNE LISTE D'ICI. `katalogFuer`
//    juge chaque phrase par `ansichtenVon(profil)` ; une phrase hors droit
//    n'est pas cachée, elle est rendue avec LES PROFILS QUI LA PEUVENT, parce
//    que « on doit savoir tout ce qu'on peut demander » vaut aussi pour ce que
//    quelqu'un d'autre peut demander à sa place.
//
//  LE MITARBEITER EST À PART. Il n'est pas dans `DISPO_ALLOW` (il n'a pas de
//  vues du menu de bureau mais ses onglets), donc son domaine est jugé par son
//  NOM et par lui seul : le domaine « mitarbeiter » est à lui, et les quinze
//  autres lui sont fermés.
// ============================================================
import { ansichtenVon, istProfil, profileMitAnsicht } from "../roles.js";

/** Le profil du Mitarbeiter, qui n'a pas de ligne dans `DISPO_ALLOW`. */
export const MA_PROFIL = "mitarbeiter";

/** Les deux natures d'une phrase. « frage » : Josan LIT et répond.
 *  « auftrag » : Josan PRÉPARE un acte, et la porte ne s'ouvre que sur un oui
 *  (concept §7.2, règle « rien ne s'écrit sans un oui »). */
export const ART = Object.freeze({ FRAGE: "frage", AUFTRAG: "auftrag" });

/** Les deux états d'une phrase. « lesbar » : le Faktenraum sait déjà la lire.
 *  « geplant » : elle est au catalogue, elle n'est pas encore branchée. */
export const STAND = Object.freeze({ LESBAR: "lesbar", GEPLANT: "geplant" });

/**
 *  Les domaines, dans l'ordre du menu (concept §4.2). `ansichten` sert à
 *  l'écran pour dire d'où vient un domaine ; le DROIT, lui, se juge phrase par
 *  phrase sur `ansicht`.
 */
export const SMART_DOMAENEN = Object.freeze([
  { id: "planung", titel: "Planung" },
  { id: "personen", titel: "Personen & Verwaltung" },
  { id: "ln", titel: "Leistungsnachweise" },
  { id: "lohn", titel: "Lohn" },
  { id: "material", titel: "Material" },
  { id: "fuhrpark", titel: "Fuhrpark" },
  { id: "kraftstoff", titel: "Kraftstoff" },
  { id: "unterkunft", titel: "Unterkunft" },
  { id: "fahrgemeinschaft", titel: "Fahrgemeinschaft" },
  { id: "wirtschaft", titel: "Wirtschaft & Statistik" },
  { id: "projekte", titel: "Projekte & Aufträge" },
  { id: "qualitaet", titel: "Qualität & Audit" },
  { id: "koordination", titel: "Koordination & Aufgaben" },
  { id: "kommunikation", titel: "Kommunikation" },
  { id: "dokumente", titel: "Dokumente & Datencenter" },
  { id: "system", titel: "System" },
  { id: "mitarbeiter", titel: "Mitarbeiter" },
]);

// ------------------------------------------------------------
//  La table. Une ligne par phrase, écrite une seule fois.
// ------------------------------------------------------------
//  `satz` est la clé allemande, celle que `tt` traduira ; `ansicht` est la vue
//  du menu qui porte la porte (null pour le Mitarbeiter, qui a ses onglets) ;
//  `familie` nomme la famille du Faktenraum quand elle existe, sinon null.
//  07.10.2026 — `auftrag` nomme, pour un ORDRE, l'entrée du catalogue des
//  ordres (`lib/assistent/auftragKatalog.js`, `AUFTRAG_IDS`) qui le porte : un
//  ordre ne se LIT pas, il se prépare, et c'est cette entrée qui le prouve. Le
//  banc vérifie qu'elle existe, comme il le fait pour une famille.
const E = (id, domaene, art, satz, ansicht, familie = null, auftrag = null, zeigt = null) => ({
  id, domaene, art, satz, ansicht, familie, auftrag,
  stand: familie || auftrag ? STAND.LESBAR : STAND.GEPLANT,
  // Wortlaut 455, lot C — une phrase qu'un ÉCRAN répond : `zeigt` nomme son
  // ancre (le catalogue l'ouvre) et, quand l'écran n'est pas celui de tous
  // les porteurs de la vue, les profils qui le voient (`nur`).
  ...(zeigt ? { zeigt: { anker: zeigt.anker || null, nur: zeigt.nur || null } } : {}),
});

export const SMART_KATALOG = Object.freeze([
  // --- Planung ------------------------------------------------
  E("plan-f1", "planung", ART.FRAGE, "Wer arbeitet an einem bestimmten Tag?", "plan", "tageslage"),
  E("plan-f2", "planung", ART.FRAGE, "Wer ist an einem bestimmten Tag frei?", "plan", "tageslage"),
  E("plan-f3", "planung", ART.FRAGE, "Wer kann eine Funktion auf einer Baustelle übernehmen?", "plan", "wer_kann"),
  E("plan-f4", "planung", ART.FRAGE, "Wer hat seine Schicht noch nicht bestätigt?", "unbest"),
  E("plan-f5", "planung", ART.FRAGE, "Wer hat in dieser Woche zu wenig Ruhezeit?", "plan"),
  E("plan-f6", "planung", ART.FRAGE, "Welche Posten sind in einer Kalenderwoche offen?", "plan"),
  E("plan-f7", "planung", ART.FRAGE, "Welche Schichten sind unvollständig?", "plan"),
  E("plan-f8", "planung", ART.FRAGE, "Wer ist in der nächsten Woche abwesend?", "abwesenheiten"),
  E("plan-f9", "planung", ART.FRAGE, "Wie viele Nächte hat eine Person in diesem Monat?", "plan"),
  E("plan-f10", "planung", ART.FRAGE, "Was hat sich seit gestern im Plan geändert?", "plan"),
  E("plan-a1", "planung", ART.AUFTRAG, "Plane eine Baustelle für mehrere Tage mit ihrer Besetzung.", "plan"),
  E("plan-a2", "planung", ART.AUFTRAG, "Dupliziere einen Tag auf einen anderen.", "plan"),
  E("plan-a3", "planung", ART.AUFTRAG, "Lege eine Nachtschicht auf dieselbe Zeile.", "plan"),
  E("plan-a4", "planung", ART.AUFTRAG, "Fülle die offenen Posten einer Kalenderwoche.", "plan"),
  E("plan-a5", "planung", ART.AUFTRAG, "Tausche zwei Personen an einem Tag.", "plan"),
  E("plan-a6", "planung", ART.AUFTRAG, "Such einen Ersatz für eine ausgefallene Person.", "plan"),
  E("plan-a7", "planung", ART.AUFTRAG, "Frag eine Person nach ihrer Verfügbarkeit.", "plan"),
  E("plan-a8", "planung", ART.AUFTRAG, "Erinnere alle, die noch nicht bestätigt haben.", "unbest"),
  E("plan-a9", "planung", ART.AUFTRAG, "Trag eine Krankmeldung ein.", "abwesenheiten"),
  E("plan-a10", "planung", ART.AUFTRAG, "Kopiere eine Woche auf die folgende.", "plan"),
  E("plan-a11", "planung", ART.AUFTRAG, "Nimm den letzten Vorschlag zurück.", "plan"),

  // --- Personen & Verwaltung ----------------------------------
  E("pers-f1", "personen", ART.FRAGE, "Welche Nachweise laufen demnächst ab?", "dokumente"),
  E("pers-f2", "personen", ART.FRAGE, "Wer ist nicht planbar, und warum?", "dokumente"),
  E("pers-f3", "personen", ART.FRAGE, "Was fehlt einer Person, um planbar zu sein?", "dokumente", "was_fehlt"),
  E("pers-f4", "personen", ART.FRAGE, "Welche Unterweisungen fehlen für eine Baustelle?", "schulungen"),
  E("pers-f5", "personen", ART.FRAGE, "Wer hat noch Resturlaub?", "urlaubverw"),
  E("pers-f6", "personen", ART.FRAGE, "Welche Anträge sind offen?", "antr"),
  E("pers-f7", "personen", ART.FRAGE, "Was kostet uns die Schutzausrüstung in diesem Jahr?", "psakleidung"),
  E("pers-f8", "personen", ART.FRAGE, "Welche Schulung endet wann?", "schulungen"),
  E("pers-a1", "personen", ART.AUFTRAG, "Fordere ein fehlendes Dokument an.", "dokumente"),
  E("pers-a2", "personen", ART.AUFTRAG, "Bereite die Aufnahme einer neuen Person vor.", "stamm"),
  E("pers-a3", "personen", ART.AUFTRAG, "Weise einer Person die Pflichtunterweisungen zu.", "schulungen"),
  E("pers-a4", "personen", ART.AUFTRAG, "Bereite die Genehmigung eines Urlaubs vor.", "urlaubverw"),
  E("pers-a5", "personen", ART.AUFTRAG, "Lege eine Schulung für eine Person an.", "schulungen"),
  E("pers-a6", "personen", ART.AUFTRAG, "Erinnere alle, deren Nachweis bald abläuft.", "dokumente"),

  // --- Leistungsnachweise -------------------------------------
  E("ln-f1", "ln", ART.FRAGE, "Welche Leistungsnachweise fehlen für eine Woche?", "ln"),
  E("ln-f2", "ln", ART.FRAGE, "Welche Leistungsnachweise sind abgelehnt, und warum?", "ln"),
  E("ln-f3", "ln", ART.FRAGE, "Welche Scans sind keiner Baustelle zugeordnet?", "postfach"),
  E("ln-f4", "ln", ART.FRAGE, "Wo steht der Leistungsnachweis einer Baustelle?", "ln"),
  E("ln-f5", "ln", ART.FRAGE, "Was fehlt einem Entwurf, damit er hinausgeht?", "ln"),
  E("ln-f6", "ln", ART.FRAGE, "Welche Kunden lehnen am häufigsten ab?", "ln"),
  E("ln-a1", "ln", ART.AUFTRAG, "Bereite die Leistungsnachweise einer Woche für einen Kunden vor.", "ln", "ln_vorbereiten"),
  E("ln-a2", "ln", ART.AUFTRAG, "Ordne einen Scan seiner Baustelle zu.", "postfach"),
  E("ln-a3", "ln", ART.AUFTRAG, "Fordere die Unterschrift des Kunden an.", "ln"),
  E("ln-a4", "ln", ART.AUFTRAG, "Mahne die fehlenden Leistungsnachweise an.", "ln"),
  E("ln-a5", "ln", ART.AUFTRAG, "Sag mir Bescheid, wenn ein Leistungsnachweis eintrifft.", "ln"),
  E("ln-a6", "ln", ART.AUFTRAG, "Erstelle das Nachweis-Paket für einen Auftrag.", "datencenter"),

  // --- Lohn ---------------------------------------------------
  E("lohn-f1", "lohn", ART.FRAGE, "Prüfe einen Monat und sag mir, was auffällt.", "lohnmonat"),
  E("lohn-f2", "lohn", ART.FRAGE, "Was blockiert den Abschluss des Monats?", "lohnmonat"),
  E("lohn-f3", "lohn", ART.FRAGE, "Was blockiert die Abrechnung einer Person?", "lohn"),
  E("lohn-f4", "lohn", ART.FRAGE, "Welche Ist-Zeiten fehlen noch?", "lohnauto"),
  E("lohn-f5", "lohn", ART.FRAGE, "Erklär mir die Zuschläge einer Person.", "lohn"),
  E("lohn-f6", "lohn", ART.FRAGE, "Wer hat Ist unter Plan ohne genannten Grund?", "lohnauto"),
  E("lohn-f7", "lohn", ART.FRAGE, "Welche Belege fehlen für die Abrechnung?", "lohn"),
  E("lohn-f8", "lohn", ART.FRAGE, "Wie viele Überstunden hat ein Team?", "lohnmonat"),
  E("lohn-f9", "lohn", ART.FRAGE, "Was unterscheidet die Büro-Abrechnung von der Baustelle?", "lohnmonat"),
  E("lohn-a1", "lohn", ART.AUFTRAG, "Fordere die fehlenden Ist-Zeiten an.", "lohnauto"),
  E("lohn-a2", "lohn", ART.AUFTRAG, "Fordere die fehlenden Tankbelege an.", "lohn"),
  E("lohn-a3", "lohn", ART.AUFTRAG, "Simuliere den Abschluss ohne die offenen Punkte.", "lohnmonat"),
  E("lohn-a4", "lohn", ART.AUFTRAG, "Bereite die Nachweise des Monats vor.", "lohnmonat"),
  E("lohn-a5", "lohn", ART.AUFTRAG, "Trag die fehlenden Stundensätze ein.", "loehne"),
  E("lohn-a6", "lohn", ART.AUFTRAG, "Bereite den Abschluss des Monats vor.", "lohnmonat"),

  // --- Material -----------------------------------------------
  E("mat-f1", "material", ART.FRAGE, "Was geht heute hinaus?", "material"),
  E("mat-f2", "material", ART.FRAGE, "Was ist überfällig zurück?", "matverfolgung"),
  E("mat-f3", "material", ART.FRAGE, "Was fehlt einer Schicht an Material?", "material"),
  E("mat-f4", "material", ART.FRAGE, "Wer hat ein bestimmtes Gerät?", "matverfolgung"),
  E("mat-f5", "material", ART.FRAGE, "Was wurde als nicht erhalten gemeldet?", "material"),
  E("mat-f6", "material", ART.FRAGE, "Was brauchte der letzte vergleichbare Auftrag?", "material"),
  E("mat-a1", "material", ART.AUFTRAG, "Bereite die Ausgabe für eine Schicht vor.", "material"),
  E("mat-a2", "material", ART.AUFTRAG, "Mahne eine überfällige Rückgabe an.", "matverfolgung"),
  E("mat-a3", "material", ART.AUFTRAG, "Bearbeite eine Meldung über nicht erhaltenes Material.", "material"),
  E("mat-a4", "material", ART.AUFTRAG, "Lege den Bedarf für einen Auftrag an.", "material"),

  // --- Fuhrpark -----------------------------------------------
  E("fz-f1", "fuhrpark", ART.FRAGE, "Welche Fahrzeuge sind an einem Tag frei?", "fzzuord"),
  E("fz-f2", "fuhrpark", ART.FRAGE, "Welche Übergabe-Protokolle fehlen?", "fzprotokoll"),
  E("fz-f3", "fuhrpark", ART.FRAGE, "Welcher TÜV läuft demnächst ab?", "fzwartung"),
  E("fz-f4", "fuhrpark", ART.FRAGE, "Wessen Führerschein läuft demnächst ab?", "fzfuehrerschein"),
  E("fz-f5", "fuhrpark", ART.FRAGE, "Was kostet ein Fahrzeug im Monat?", "fzkosten"),
  E("fz-f6", "fuhrpark", ART.FRAGE, "Wer fährt in dieser Woche welches Fahrzeug?", "fzzuord"),
  E("fz-f7", "fuhrpark", ART.FRAGE, "Welche Ereignisse sind offen?", "fzereignis"),
  E("fz-a1", "fuhrpark", ART.AUFTRAG, "Weise einer Person für eine Woche ein Fahrzeug zu.", "fzzuord"),
  E("fz-a2", "fuhrpark", ART.AUFTRAG, "Fordere ein fehlendes Protokoll an.", "fzprotokoll"),
  E("fz-a3", "fuhrpark", ART.AUFTRAG, "Lege einen Werkstatt-Termin an.", "fzwartung"),
  E("fz-a4", "fuhrpark", ART.AUFTRAG, "Bereite die Fahrten der Woche vor.", "fzfahrten"),
  E("fz-a5", "fuhrpark", ART.AUFTRAG, "Bereite die Meldung eines Ereignisses an die Versicherung vor.", "fzversicherung"),

  // --- Kraftstoff ---------------------------------------------
  E("fuel-f1", "kraftstoff", ART.FRAGE, "Welche Tankanfragen sind offen?", "fuel"),
  E("fuel-f2", "kraftstoff", ART.FRAGE, "Welche Tankbelege fehlen?", "fuel"),
  E("fuel-f3", "kraftstoff", ART.FRAGE, "Wer schuldet noch einen Beleg oder einen Betrag?", "fuel"),
  E("fuel-f4", "kraftstoff", ART.FRAGE, "Wie viel hat der Kraftstoff einer Baustelle gekostet?", "fuel"),
  E("fuel-f5", "kraftstoff", ART.FRAGE, "Was ist beim Kraftstoff auffällig?", "fuel"),
  E("fuel-a1", "kraftstoff", ART.AUFTRAG, "Bereite die Entscheidung über eine Tankanfrage vor.", "fuel"),
  E("fuel-a2", "kraftstoff", ART.AUFTRAG, "Ordne einen Beleg seiner Fahrt zu.", "fuel"),
  E("fuel-a3", "kraftstoff", ART.AUFTRAG, "Schlag eine Einbehaltung vor.", "fuel"),
  E("fuel-a4", "kraftstoff", ART.AUFTRAG, "Fordere die fehlenden Belege an.", "fuel"),

  // --- Unterkunft ---------------------------------------------
  E("unt-f1", "unterkunft", ART.FRAGE, "Wer braucht in der nächsten Woche ein Bett?", "unterkunft"),
  E("unt-f2", "unterkunft", ART.FRAGE, "Welche Häuser sind frei?", "unterkunft"),
  E("unt-f3", "unterkunft", ART.FRAGE, "Wo wohnt eine Person gerade?", "unterkunft"),
  E("unt-f4", "unterkunft", ART.FRAGE, "Was kostet eine Baustelle mit Unterkunft gegen Fahrt?", "unterkunft"),
  E("unt-f5", "unterkunft", ART.FRAGE, "Welche Entscheidungen hat die Prüfung vorbereitet?", "unterkunft"),
  E("unt-f6", "unterkunft", ART.FRAGE, "Was war beim letzten Aufenthalt zu beachten?", "unterkunft"),
  E("unt-a1", "unterkunft", ART.AUFTRAG, "Buche eine Unterkunft für mehrere Personen und Nächte.", "unterkunft"),
  E("unt-a2", "unterkunft", ART.AUFTRAG, "Beende die Unterkunft einer Person.", "unterkunft"),
  E("unt-a3", "unterkunft", ART.AUFTRAG, "Vergleiche Fahrt gegen Unterkunft für einen Auftrag.", "unterkunft"),
  E("unt-a4", "unterkunft", ART.AUFTRAG, "Prüfe die Fälle, die nicht beurteilbar sind.", "unterkunft"),

  // --- Fahrgemeinschaft ---------------------------------------
  E("fg-f1", "fahrgemeinschaft", ART.FRAGE, "Wer fährt morgen von wo?", "fahrgemeinschaft"),
  E("fg-f2", "fahrgemeinschaft", ART.FRAGE, "Wer hat keinen Platz im Auto?", "fahrgemeinschaft"),
  E("fg-f3", "fahrgemeinschaft", ART.FRAGE, "Welche Fahrt ist nach einer Planänderung zu prüfen?", "fahrgemeinschaft"),
  E("fg-f4", "fahrgemeinschaft", ART.FRAGE, "Wie viele Kilometer spart die Woche?", "fahrgemeinschaft"),
  E("fg-a1", "fahrgemeinschaft", ART.AUFTRAG, "Stell die Autos für eine Schicht zusammen.", "fahrgemeinschaft"),
  E("fg-a2", "fahrgemeinschaft", ART.AUFTRAG, "Informiere die Besatzung eines Autos.", "fahrgemeinschaft"),
  E("fg-a3", "fahrgemeinschaft", ART.AUFTRAG, "Bestätige eine Fahrt.", "fahrgemeinschaft"),
  E("fg-a4", "fahrgemeinschaft", ART.AUFTRAG, "Prüfe die Fahrten nach einem Ersatz.", "fahrgemeinschaft"),

  // --- Wirtschaft & Statistik ---------------------------------
  E("wi-f1", "wirtschaft", ART.FRAGE, "Wie ist die Marge eines Auftrags?", "rentab"),
  E("wi-f2", "wirtschaft", ART.FRAGE, "Woher kommt eine schlechte Marge?", "rentab"),
  E("wi-f3", "wirtschaft", ART.FRAGE, "Vergleiche zwei Monate bei einer Kostenart.", "statkosten"),
  E("wi-f4", "wirtschaft", ART.FRAGE, "Welche Kosten sind keiner Baustelle zugeordnet?", "statzuord"),
  E("wi-f5", "wirtschaft", ART.FRAGE, "Welche Kosten sind auffällig?", "statkosten"),
  E("wi-f6", "wirtschaft", ART.FRAGE, "Wie viele Stunden hat ein Kunde bekommen?", "monat"),
  // Wortlaut 455, lot C : la réponse est l'écran « Was hat Josan verhindert ? »,
  // dans la Lage des quatre profils qui le lisent (modules/smart/bilanzRepository.js).
  E("wi-f7", "wirtschaft", ART.FRAGE, "Was hat Josan in dieser Woche verhindert?", "lage", null, null,
    { anker: "bilanz.tor", nur: ["chefin", "master", "qm", "teamleiter"] }),
  E("wi-a1", "wirtschaft", ART.AUFTRAG, "Erstell den Wochenbericht.", "berichte"),
  E("wi-a2", "wirtschaft", ART.AUFTRAG, "Ordne die offenen Kosten zu.", "statzuord"),
  E("wi-a3", "wirtschaft", ART.AUFTRAG, "Simuliere einen Auftrag mit Unterkunft statt Fahrt.", "rentab"),
  E("wi-a4", "wirtschaft", ART.AUFTRAG, "Bereite den Monatsbericht für die Geschäftsführung vor.", "berichte"),
  E("wi-a5", "wirtschaft", ART.AUFTRAG, "Speichere diese Variante.", "rentab"),

  // --- Projekte & Aufträge ------------------------------------
  E("pro-f1", "projekte", ART.FRAGE, "Können wir einen Auftrag annehmen?", "projekte"),
  E("pro-f2", "projekte", ART.FRAGE, "Was fehlt uns für diesen Auftrag?", "projekte"),
  E("pro-f3", "projekte", ART.FRAGE, "Wie steht Soll gegen Ist auf einer Baustelle?", "projekte"),
  E("pro-f4", "projekte", ART.FRAGE, "Welche Nachträge sind fällig?", "projekte"),
  E("pro-f5", "projekte", ART.FRAGE, "Welche Ketten laufen auf einer Baustelle?", "projekte"),
  E("pro-a1", "projekte", ART.AUFTRAG, "Prüfe die Machbarkeit eines Auftrags.", "projekte"),
  E("pro-a2", "projekte", ART.AUFTRAG, "Lege die Baustelle aus dem Auftrag an.", "projekte"),
  E("pro-a3", "projekte", ART.AUFTRAG, "Schließ eine Baustelle ab.", "projekte"),
  E("pro-a4", "projekte", ART.AUFTRAG, "Bereite den Kundentermin vor.", "projekte"),
  E("pro-a5", "projekte", ART.AUFTRAG, "Erstell einen Nachtrag.", "projekte"),

  // --- Qualität & Audit ---------------------------------------
  E("qm-f1", "qualitaet", ART.FRAGE, "Welche Abweichungen sind offen?", "abweichungen", "abweichungen"),
  E("qm-f2", "qualitaet", ART.FRAGE, "Welche Maßnahmen sind überfällig?", "abweichungen", "abweichungen"),
  E("qm-f3", "qualitaet", ART.FRAGE, "Welche Abweichungen gibt es auf einer Baustelle?", "abweichungen", "abweichungen"),
  E("qm-f4", "qualitaet", ART.FRAGE, "Wessen Wirksamkeit ist noch zu prüfen?", "abweichungen"),
  E("qm-f5", "qualitaet", ART.FRAGE, "Was würde ein Prüfer auf einer Baustelle finden?", "qmcockpit"),
  E("qm-f6", "qualitaet", ART.FRAGE, "Was wiederholt sich auf vergleichbaren Baustellen?", "qmcockpit"),
  E("qm-a1", "qualitaet", ART.AUFTRAG, "Erfass eine Abweichung zu einer Baustelle.", "abweichungen"),
  E("qm-a2", "qualitaet", ART.AUFTRAG, "Lege eine Maßnahme an.", "abweichungen"),
  E("qm-a3", "qualitaet", ART.AUFTRAG, "Starte die Audit-Probe für einen Auftrag.", "qmcockpit"),
  E("qm-a4", "qualitaet", ART.AUFTRAG, "Bereite das Nachweis-Paket vor.", "datencenter"),
  E("qm-a5", "qualitaet", ART.AUFTRAG, "Schreib eine Lektion für eine Baustelle.", "qmcockpit"),
  E("qm-a6", "qualitaet", ART.AUFTRAG, "Bereite die Meldung an den Auftraggeber vor.", "notation"),

  // --- Koordination & Aufgaben --------------------------------
  E("koo-f1", "koordination", ART.FRAGE, "Was ist heute meins?", "todos"),
  E("koo-f2", "koordination", ART.FRAGE, "Was wartet auf eine andere Abteilung?", "todosall"),
  E("koo-f3", "koordination", ART.FRAGE, "Was ist überfällig?", "todosall"),
  E("koo-f4", "koordination", ART.FRAGE, "Welche Entscheidung wartet auf die Geschäftsführung?", "entscheidungen"),
  E("koo-f5", "koordination", ART.FRAGE, "Wer hat zu viele Aufgaben?", "ueberwachung"),
  E("koo-f6", "koordination", ART.FRAGE, "Wie stehen die Wochenziele?", "ziele"),
  E("koo-a1", "koordination", ART.AUFTRAG, "Weise eine Aufgabe einer Abteilung zu.", "todosall"),
  E("koo-a2", "koordination", ART.AUFTRAG, "Verschieb eine Aufgabe auf einen anderen Tag.", "todos"),
  E("koo-a3", "koordination", ART.AUFTRAG, "Lehn eine Aufgabe mit Begründung ab.", "todos"),
  E("koo-a4", "koordination", ART.AUFTRAG, "Frag eine andere Abteilung für mich.", "koord"),
  E("koo-a5", "koordination", ART.AUFTRAG, "Setz das Wochenziel.", "ziele"),

  // --- Kommunikation ------------------------------------------
  E("kom-f1", "kommunikation", ART.FRAGE, "Was ist seit gestern im Chat einer Baustelle passiert?", "msgs"),
  E("kom-f2", "kommunikation", ART.FRAGE, "Welche Frage ist seit Stunden unbeantwortet?", "msgs"),
  E("kom-f3", "kommunikation", ART.FRAGE, "Wer hat eine Planänderung noch nicht gelesen?", "msgs"),
  E("kom-a1", "kommunikation", ART.AUFTRAG, "Schick einem Team eine Nachricht in seiner Sprache.", "msgs"),
  E("kom-a2", "kommunikation", ART.AUFTRAG, "Bereite die Nachricht mit dem Plan vor.", "wa"),
  E("kom-a3", "kommunikation", ART.AUFTRAG, "Übersetz das für eine Person.", "msgs"),
  E("kom-a4", "kommunikation", ART.AUFTRAG, "Erinnere eine Person an ihre Bestätigung.", "unbest"),

  // --- Dokumente & Datencenter --------------------------------
  E("dok-f1", "dokumente", ART.FRAGE, "Welche Dokumente fehlen für eine Baustelle?", "datencenter"),
  E("dok-f2", "dokumente", ART.FRAGE, "Wo liegt ein bestimmtes Dokument?", "datencenter"),
  E("dok-f3", "dokumente", ART.FRAGE, "Was wurde gestern geändert, und von wem?", "verlauf"),
  E("dok-f4", "dokumente", ART.FRAGE, "Was beweist ein Dokument?", "datencenter"),
  E("dok-f5", "dokumente", ART.FRAGE, "Welche Dokumentation hat eine Abteilung?", "dokumentation"),
  E("dok-a1", "dokumente", ART.AUFTRAG, "Leg einen Scan zu seiner Baustelle ab.", "datencenter"),
  E("dok-a2", "dokumente", ART.AUFTRAG, "Erstell die Dokumentation einer Abteilung für einen Monat.", "dokumentation"),
  E("dok-a3", "dokumente", ART.AUFTRAG, "Zeig mir den Verlauf einer Person in dieser Woche.", "verlauf"),

  // --- System -------------------------------------------------
  E("sys-f1", "system", ART.FRAGE, "Wie geht es dem System?", "diagnose"),
  E("sys-f2", "system", ART.FRAGE, "Was hat sich seit gestern geändert?", "diagnose"),
  E("sys-f3", "system", ART.FRAGE, "Welche Rechte hat eine Rolle?", "stamm"),
  E("sys-f4", "system", ART.FRAGE, "Wer war heute angemeldet?", "diagnose"),
  E("sys-f5", "system", ART.FRAGE, "Welche Daten sind doppelt oder widersprüchlich?", "diagnose"),
  E("sys-a1", "system", ART.AUFTRAG, "Lade eine Person zur App ein.", "stamm"),
  E("sys-a2", "system", ART.AUFTRAG, "Setz ein Recht für eine Rolle.", "stamm"),
  E("sys-a3", "system", ART.AUFTRAG, "Spiel eine Sicherung ein.", "speicher"),
  E("sys-a4", "system", ART.AUFTRAG, "Bereinige die unbekannten Namen eines Imports.", "stamm"),

  // --- Mitarbeiter --------------------------------------------
  //  Ses onglets ne sont pas des vues du menu de bureau : `ansicht` est null,
  //  et le droit se juge par le domaine (voir `katalogFuer`).
  E("ma-f1", "mitarbeiter", ART.FRAGE, "Was ist heute meine Schicht?", null),
  E("ma-f2", "mitarbeiter", ART.FRAGE, "Wo ist der Treffpunkt?", null),
  E("ma-f3", "mitarbeiter", ART.FRAGE, "Was fehlt mir noch für morgen?", null),
  E("ma-f4", "mitarbeiter", ART.FRAGE, "Was muss ich unterschreiben?", null),
  E("ma-f5", "mitarbeiter", ART.FRAGE, "Wie viele Stunden habe ich in diesem Monat?", null),
  E("ma-f6", "mitarbeiter", ART.FRAGE, "Wie viel Urlaub habe ich noch?", null),
  E("ma-f7", "mitarbeiter", ART.FRAGE, "Wo wohne ich auf dieser Baustelle?", null),
  E("ma-f8", "mitarbeiter", ART.FRAGE, "Wer fährt mit mir?", null),
  E("ma-f9", "mitarbeiter", ART.FRAGE, "Was bedeutet ein Fachbegriff aus meiner Unterweisung?", null),
  E("ma-a1", "mitarbeiter", ART.AUFTRAG, "Bestätige meine Schicht.", null),
  E("ma-a2", "mitarbeiter", ART.AUFTRAG, "Melde meine Ist-Zeiten für heute.", null),
  E("ma-a3", "mitarbeiter", ART.AUFTRAG, "Lade meinen Tankbeleg hoch.", null, null, "tankbeleg-hochladen"),
  E("ma-a4", "mitarbeiter", ART.AUFTRAG, "Beantrage Urlaub für mehrere Tage.", null, null, "urlaub-beantragen"),
  E("ma-a5", "mitarbeiter", ART.AUFTRAG, "Melde Material als nicht erhalten.", null),
  E("ma-a6", "mitarbeiter", ART.AUFTRAG, "Melde eine Abweichung.", null),
  E("ma-a7", "mitarbeiter", ART.AUFTRAG, "Sag der Dispo, dass ich krank bin.", null),
  E("ma-a8", "mitarbeiter", ART.AUFTRAG, "Lies mir meine Schicht vor.", null),
]);

// ------------------------------------------------------------
//  Le droit, phrase par phrase
// ------------------------------------------------------------
/** Le domaine du Mitarbeiter, à lui seul. */
const MA_DOMAENE = "mitarbeiter";

/** Les profils qui peuvent une phrase. Pour une phrase du Mitarbeiter, c'est
 *  lui ; sinon, ce sont les profils qui portent la vue (`profileMitAnsicht`).
 *  Rendu TRIÉ, pour qu'un écran et un banc lisent la même phrase deux fois. */
export function profileFuerSatz(eintrag) {
  if (!eintrag) return [];
  if (eintrag.domaene === MA_DOMAENE) return [MA_PROFIL];
  if (!eintrag.ansicht) return [];
  const nur = eintrag.zeigt && Array.isArray(eintrag.zeigt.nur) ? eintrag.zeigt.nur : null;
  return [...profileMitAnsicht(eintrag.ansicht)].filter((p) => !nur || nur.includes(p)).sort();
}

/**
 *  Le catalogue d'un profil : `{ erlaubt, gesperrt }`.
 *
 *  `erlaubt` : les phrases que ce profil peut poser aujourd'hui. `gesperrt` :
 *  les autres, CHACUNE avec `profile`, les profils qui la peuvent, parce que
 *  le concept §4.1 veut qu'une phrase hors droit soit grisée AVEC son porteur,
 *  et non cachée.
 *
 *  Le Mitarbeiter ne reçoit que son domaine. Un profil inconnu ne reçoit rien
 *  d'autorisé : c'est un refus, pas un écran vide sans raison.
 */
export function katalogFuer(profil, dazu = []) {   // S1-FRAGEN : `dazu` = les questions neuves sous leur clé (katalogNeu1223.js) ; sans lui, la table d'hier
  const p = String(profil || "");
  const ma = p === MA_PROFIL;
  const vues = ma ? [] : (istProfil(p) ? ansichtenVon(p) : []);
  const erlaubt = [], gesperrt = [];
  for (const e of dazu.length ? [...SMART_KATALOG, ...dazu] : SMART_KATALOG) {
    const nur = e.zeigt && Array.isArray(e.zeigt.nur) ? e.zeigt.nur : null;
    const darf = ma
      ? e.domaene === MA_DOMAENE
      : (e.domaene !== MA_DOMAENE && !!e.ansicht && vues.includes(e.ansicht) && (!nur || nur.includes(p)));
    if (darf) erlaubt.push(e);
    else gesperrt.push({ ...e, profile: profileFuerSatz(e) });
  }
  return { erlaubt, gesperrt };
}

/** Les phrases d'un domaine, dans l'ordre de la table. */
export const saetzeVonDomaene = (domaene) =>
  SMART_KATALOG.filter((e) => e.domaene === String(domaene || ""));

/** Le compte par état, pour l'écran et pour le banc : combien de phrases le
 *  code sait lire aujourd'hui, combien attendent leur branchement. */
export function katalogStand() {
  const lesbar = SMART_KATALOG.filter((e) => e.stand === STAND.LESBAR).length;
  return { gesamt: SMART_KATALOG.length, lesbar, geplant: SMART_KATALOG.length - lesbar };
}
