// ============================================================
//  SMART v2 · LOT F, SUITE · 07.10.2026 — LES MOTS DE LA MAISON POUR CE QUE LA
//  FILE NOMME EN CLÉS : les SOURCES (`quellen`), la COUCHE d'une règle
//  (`schicht` : plan, befund, beleg) et sa PROVENANCE (`herkunft`).
//
//  VU AU NAVIGATEUR LE 07.10 À 17 H, sur la tête déployée : la section
//  « Ursprung » de la page du dossier montrait « befund »,
//  « lücke+wortlaut-268 » et « nichtErhaltenGemeldet · materialNichtBereit »
//  comme des faits. Ce sont des clés de machine ; un lecteur ne doit jamais
//  les voir (règle « un nom de document n'est pas un texte d'écran »).
//
//  CE FICHIER NE SAIT RIEN DES RÈGLES : il traduit une clé en mot allemand
//  (que `tt()` traduit ensuite dans les cinq langues). Une clé qu'il ne
//  connaît pas est RENDUE TELLE QUELLE, et le banc exige que chaque source
//  déclarée par les règles ait son mot : une clé neuve sans mot rougit.
//
//  AUCUN NOMBRE DANS UNE CLÉ (règle de la maison) : « Wortlaut 268 » n'est pas
//  une clé de traduction, c'est le mot « Wortlaut » et le nombre à côté.
//  `herkunftTeile` rend donc des morceaux { wort, zahl }, et l'écran les pose.
// ============================================================

const txt = (v) => String(v == null ? "" : v).trim();

/** Les sources de la file, une par clé de `quellen` dans entscheidungen.js. */
export const QUELLE_WORT = Object.freeze({
  abwesenheitOffen: "Offene Abwesenheitsanträge",
  belegeFehlen: "Fehlende Tankbelege",
  berichtKritisch: "Kritische Berichte",
  bestaetigungOffen: "Offene Schichtbestätigungen",
  dokumentAuffaelligkeiten: "Auffälligkeiten an Dokumenten",
  einweisungFehlt: "Fehlende Einweisungen",
  fahrtNachPlanaenderung: "Fahrten nach Planänderung",
  fahrzeugTuevLaeuftAb: "TÜV-Termine",
  fuehrerscheinLaeuftAb: "Ablaufende Führerscheine",
  kontrolleOffen: "Offene Kontrollen",
  kraftstoffOffen: "Offene Kraftstoff-Anfragen",
  lnAbgelehnt2x: "Zweimal abgelehnte Leistungsnachweise",
  lnFehlt: "Fehlende Leistungsnachweise",
  lnFreigabeOhneEmpfaenger: "Freigaben ohne Empfänger",
  lnKorrekturAngefordert: "Angeforderte Korrekturen am Leistungsnachweis",
  lnLeistungOhneNachweis: "Leistungen ohne Nachweis",
  lnRuecklaufZuPruefen: "Rückläufe zur Prüfung",
  lnScanOhneZuordnung: "Scans ohne Zuordnung",
  lnUnterschriftFehlt: "Fehlende Unterschriften",
  lnZuordnungAbweichung: "Abweichungen in der Zuordnung",
  lohnAbrechnungUngesehen: "Ungesehene Lohnabweichungen",
  lohnIstAbweichung: "Abweichung der Ist-Stunden",
  maNichtPlanbar: "Nicht planbare Mitarbeiter",
  materialNichtBereit: "Nicht bereitgestelltes Material",
  materialRueckgabeUeberfaellig: "Überfällige Materialrückgaben",
  monatNichtAbschliessbar: "Nicht abschließbarer Monat",
  nachweisLaeuftAb: "Ablaufende Nachweise",
  nichtErhaltenGemeldet: "Als nicht erhalten gemeldet",
  nkFristUeberschritten: "Überschrittene Fristen von Abweichungen", nkBewertungOffen: "Unbewertete neue Abweichungen", nkMassnahmeFehlt: "Abweichungen ohne Maßnahme",   // QCM E4
  nkWirksamkeitOffen: "Offene Wirksamkeitsprüfungen",
  pflichtVorEinsatz: "Pflichten vor dem Einsatz",
  problemSchichten: "Schichten auf Problem-Status",
  schichtUnbestaetigt: "Unbestätigte Schichten",
  todosBlockiert: "Blockierte Aufgaben",
  todosUeberfaellig: "Überfällige Aufgaben",
  unterkunftFehlt: "Fehlende Unterkünfte",
  // 23.12 : les règles ajoutées depuis (C2, N3, Q2) ; sans mot, le dossier montrait la clé (« fahrzeugBedarf »)
  ketteSchritteWartend: "Wartende Schritte in Abläufen",
  anforderungUeberfaelligBestaetigung: "Überfällige Bestätigungen",
  anforderungUeberfaelligLn: "Überfällige Leistungsnachweise",
  anforderungUeberfaelligKraftstoff: "Überfällige Tankbelege",
  anforderungUeberfaelligVerfuegbarkeit: "Überfällige Verfügbarkeiten",
  anforderungUeberfaelligAnschlaege: "Überfällige Lesebestätigungen",
  anforderungUeberfaelligCheckliste: "Überfällige Checklisten",
  tauschOffen: "Offene Schichttausche",
  lvAlarm: "Stundenverbrauch der Projekte",
  bestandNiedrig: "Bestand im Lager",
  fahrzeugBedarf: "Fahrzeugbedarf im Wochenplan",
  rechnungFehlt: "Fehlende Rechnungen",
  rechnungUeberfaellig: "Überfällige Rechnungen",
  bgAnzeigeFrist: "Frist der Unfallanzeige",
  stundenOhneLv: "Stunden ohne Leistungsverzeichnis",
  nachtragWartet: "Nachträge beim Kunden",
  traegerOhneRecht: "Personen ohne nötiges Recht",
  problemGemeldet: "Gemeldete Probleme",
});

/** La couche d'une règle (lib/herkunft.js, HERKUNFT_SCHICHTEN). */
export const SCHICHT_WORT = Object.freeze({
  plan: "Plan",
  befund: "Befund",
  beleg: "Beleg",
});

/** Les provenances d'une règle, sans leur nombre : le nombre voyage à côté. */
export const HERKUNFT_WORT = Object.freeze({
  "eskalationen": "Eskalationen des Cockpits",
  "lücke": "Lücke der Abbildung",
  "wortlaut": "Wortlaut",
  "update": "Update",
  "konzept-smart-v2-j": "Konzept SMART, Lot J",
  "konzept-db-r13": "Konzept Datencenter",
  "datencenter-k3": "Datencenter",
  "ln-digital-v1": "Konzept Leistungsnachweis digital",
});

/** Ce qui suit le mot et porte un chiffre (version, registre) : à côté du mot,
 *  jamais dans la clé. */
export const HERKUNFT_ZUSATZ = Object.freeze({
  "konzept-smart-v2-j": "v2",
  "konzept-db-r13": "R13",
  "datencenter-k3": "K3",
  "ln-digital-v1": "v1",
});

/** Le mot d'une source ; la clé elle-même quand il n'y en a pas. */
export function quelleWort(key) {
  const k = txt(key);
  return Object.prototype.hasOwnProperty.call(QUELLE_WORT, k) ? QUELLE_WORT[k] : k;
}

/** Qui a mis la chose dans la file. L'état commun écrit « zustand:kompass » ; tout ce que l'app calcule elle-même vient de Josan. */
const MELDER = Object.freeze({ "zustand:netz": "ein laufender Ablauf", "zustand:ereignis": "eine Meldung aus der App" });
export const melderWort = (key) => MELDER[txt(key)] || "Josan";

/** Le mot d'une couche ; la clé elle-même quand il n'y en a pas. */
export function schichtWort(key) {
  const k = txt(key);
  return Object.prototype.hasOwnProperty.call(SCHICHT_WORT, k) ? SCHICHT_WORT[k] : k;
}

/**
 *  LES MORCEAUX D'UNE PROVENANCE : « lücke+wortlaut-268 » devient
 *  [{ wort: "Lücke der Abbildung" }, { wort: "Wortlaut", zahl: "268" }] ;
 *  « ln-digital-v1 §3.2 und §3.5 » garde son renvoi dans `zusatz`.
 *  Un morceau inconnu est rendu tel quel, jamais inventé.
 */
export function herkunftTeile(tag) {
  const t = txt(tag);
  if (!t) return [];
  return t.split("+").map((roh) => {
    const s = txt(roh);
    const m = /^([a-zäöü-]+?)-(\d+)$/i.exec(s);
    if (m && Object.prototype.hasOwnProperty.call(HERKUNFT_WORT, m[1].toLowerCase())) {
      return { wort: HERKUNFT_WORT[m[1].toLowerCase()], zahl: m[2] };
    }
    const mitZusatz = /^(\S+)\s+(.+)$/.exec(s);
    const schluessel = (mitZusatz ? mitZusatz[1] : s).toLowerCase();
    if (Object.prototype.hasOwnProperty.call(HERKUNFT_WORT, schluessel)) {
      const zusatz = [HERKUNFT_ZUSATZ[schluessel], mitZusatz ? mitZusatz[2] : ""].filter(Boolean).join(" ");
      return zusatz ? { wort: HERKUNFT_WORT[schluessel], zusatz } : { wort: HERKUNFT_WORT[schluessel] };
    }
    return { wort: s };
  });
}
