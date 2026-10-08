// ============================================================
//  SMART v2 · LOT A — LES ANCRES DE LA COUCHE VISIBLE (clause 232 : tout
//  écran livré porte des ancres stables ; concept V2 §2).
//
//  À part du composant, comme `modules/schale/anker.js` : une ancre est un
//  NOM, et un nom se partage entre l'écran, le banc et le registre.
// ============================================================
export const SMART_ANKER = Object.freeze({
  BAND: "josan-band",
  BAND_KOPF: "josan-band-kopf",
  SATZ: "josan-satz",
  DIMENSION: "josan-dimension",
  WARUM: "josan-warum",
  WARUM_TEXT: "josan-warum-text",
  ERLEDIGEN: "josan-erledigen",
  SPAETER: "josan-spaeter",
  ANDERSWO: "josan-anderswo",
  NICHT_GELESEN: "josan-nicht-gelesen",
  KNOPF: "josan-knopf",
  KNOPF_ZAHL: "josan-knopf-zahl",
  // LOT B — l'écran « Lage » (clause 384, réponse 1 : l'écran d'arrivée).
  LAGE: "lage.schirm",
  LAGE_KOPF: "lage.kopf",
  LAGE_KOMPASS: "lage.kompass",
  LAGE_HORIZONTE: "lage.horizonte",
  LAGE_HORIZONT: "lage.horizont",
  LAGE_HORIZONT_LEER: "lage.horizont.leer",
  LAGE_NICHT_GELESEN: "lage.nicht-gelesen",
  LAGE_DIMENSIONEN: "lage.dimensionen",
  LAGE_DIMENSION: "lage.dimension",
  LAGE_DIMENSION_ZAHL: "lage.dimension.zahl",
  LAGE_DIMENSION_STUMM: "lage.dimension.stumm",
  LAGE_DIMENSION_OEFFNEN: "lage.dimension.oeffnen",
  LAGE_AUFTRAEGE: "lage.auftraege",
  // Wortlaut 455, lot C (08.10.2026) — « Was hat Josan verhindert ? » dans la
  // Lage, et le tiroir de Josan sur l'écran courant (concept V2 §2.1, §9).
  LAGE_BILANZ: "lage.bilanz",
  LAGE_BILANZ_TOR: "lage.bilanz-tor",
  BILANZ_TOR: "bilanz.tor",
  BILANZ_WOCHEN: "bilanz.wochen",
  BILANZ_WOCHE: "bilanz.woche",
  BILANZ_WOCHEN_LEER: "bilanz.wochen-leer",
  BILANZ_WOCHEN_UNGELESEN: "bilanz.wochen-ungelesen",
  TIROIR_TOR: "josan-tiroir.tor",
  TIROIR: "josan-tiroir",
  TIROIR_ZU: "josan-tiroir-zu",
  TIROIR_KONTEXT: "josan-tiroir-kontext",
  TIROIR_SAETZE: "josan-tiroir-saetze",
  TIROIR_UNGELESEN: "josan-tiroir-ungelesen",
  TIROIR_STILL: "josan-tiroir-still",
  TIROIR_WEITERE: "josan-tiroir-weitere",
  TIROIR_LAGE: "josan-tiroir-lage",
  TIROIR_FRAGE: "josan-tiroir-frage",
  TIROIR_GANZ: "josan-tiroir-ganz",
  // ============================================================
  //  LOT E (§2.4) — LE VOLET « VERBUNDEN ».
  //
  //  POURQUOI ELLES N ONT PAS DE PRÉFIXE D ÉCRAN, et c est le point.
  //  `VerbundenPanel` n est pas un écran : c est un volet que PLUSIEURS écrans
  //  montent (l AKTE le fait déjà, le Kasten et la fiche d une personne
  //  suivent). Un préfixe d écran aurait menti sur deux des trois, et un
  //  préfixe par hôte aurait fait trois noms pour une seule prise. Elles
  //  suivent donc la forme de `josan-*`, la bande, qui vit sous la même
  //  contrainte et pour la même raison.
  //
  //  ET ELLES SONT DÉCLARÉES ICI, PAS CHEZ L HÔTE. Le banc des ancres de la
  //  phase C a trouvé ces huit noms peints dans l AKTE et déclarés nulle part :
  //  le réflexe aurait été de les inscrire au registre de la phase C. C eût été
  //  faux deux fois — la forme de ce registre exige un préfixe d écran, et le
  //  jour où le Kasten monte le même volet, les mêmes noms seraient déclarés
  //  une seconde fois ailleurs. Une prise a UN registre, celui de son
  //  composant ; les hôtes n y ajoutent que LEUR section.
  // ============================================================
  VERBUNDEN: "verbunden-schirm",
  VERBUNDEN_STAND: "verbunden-stand",
  VERBUNDEN_GRUPPE: "verbunden-gruppe",
  VERBUNDEN_GRUPPE_KOPF: "verbunden-gruppe-kopf",
  VERBUNDEN_ZEILE: "verbunden-zeile",
  VERBUNDEN_UNGELESEN: "verbunden-ungelesen",
  VERBUNDEN_GRUND: "verbunden-grund",
  VERBUNDEN_LEER: "verbunden-leer",
  VERBUNDEN_KEIN_OBJEKT: "verbunden-kein-objekt",
  VERBUNDEN_GEHZU: "verbunden-gehzu",
  // LOT F (§8) — la page du dossier d une décision.
  DOSSIER: "dossier.schirm",
  DOSSIER_KOPF: "dossier.kopf",
  DOSSIER_URSPRUNG: "dossier.ursprung",
  DOSSIER_FOLGEN: "dossier.folgen",
  DOSSIER_KETTE: "dossier.kette",
  DOSSIER_KETTE_SCHRITT: "dossier.kette-schritt",
  DOSSIER_BETEILIGTE: "dossier.beteiligte",
  DOSSIER_ABSCHLUSS: "dossier.abschluss",
  DOSSIER_AUFSCHUB: "dossier.aufschub",
  DOSSIER_VERLAUF: "dossier.verlauf",
  DOSSIER_STAND: "dossier.stand",
  DOSSIER_UNGELESEN: "dossier.ungelesen",
  DOSSIER_FOLGE_GRUPPE: "dossier.folge-gruppe",
  DOSSIER_VERTAGT: "dossier.vertagt",
  DOSSIER_VERTAGUNG_FAELLIG: "dossier.vertagung-faellig",
  DOSSIER_ABGELEHNT: "dossier.abgelehnt",
  DOSSIER_NICHT_LESBAR: "dossier.nicht-lesbar",
  DOSSIER_GEHZU: "dossier.gehzu",
  // WORTLAUT 454 — le dossier qui DURE : son état, ses décisions, ses gestes
  // (chacun avec son oui), et la liste des dossiers avec son adresse.
  DOSSIER_ZUSTAND: "dossier.zustand",
  DOSSIER_LOESUNG: "dossier.loesung",
  DOSSIER_ERLEDIGT_VERMERK: "dossier.erledigt-vermerk",
  DOSSIER_AUS_AKTE: "dossier.aus-akte",
  DOSSIER_ENTSCHEIDUNGEN: "dossier.entscheidungen",
  DOSSIER_ENTSCHEIDUNG: "dossier.entscheidung",
  DOSSIER_GESTEN: "dossier.gesten",
  DOSSIER_GESTE: "dossier.geste",
  DOSSIER_BESTAETIGUNG: "dossier.bestaetigung",
  DOSSIER_JA: "dossier.ja",
  DOSSIER_ABBRECHEN: "dossier.abbrechen",
  DOSSIER_QUITTUNG: "dossier.quittung",
  DOSSIER_ZUR_LISTE: "dossier.zur-liste",
  DOSSIERS_TOR: "dossiers.tor",
  DOSSIERS_SCHLIESSEN: "dossiers.schliessen",
  DOSSIERS: "dossiers.schirm",
  DOSSIERS_REITER: "dossiers.reiter",
  DOSSIERS_ZEILE: "dossiers.zeile",
  DOSSIERS_LEER: "dossiers.leer",
  DOSSIERS_NICHT_GELESEN: "dossiers.nicht-gelesen",
  LAGE_DOSSIERS: "lage.dossiers",
  LAGE_DOSSIERS_OEFFNEN: "lage.dossiers.oeffnen",
});

export const SMART_ANKER_LISTE = Object.freeze(Object.values(SMART_ANKER));
