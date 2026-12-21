// ============================================================
//  UPDATE 4 · 29.09.2026 — « BAUSTELLENKONTROLLE VORBEREITEN ».
//  (Concept de professionnalisation du 28.09, clause 219 du Wortlaut ; la
//   décision de version est la clause 223, règle 30.)
//
//  CE FICHIER EST PUR. Aucune I/O, aucun React, aucun `new Date()` caché : il
//  dit CE QU'EST une Interne Baustellenkontrolle préparée, et rien de ce qui
//  l'écrit. La porte qui range est `lib/dokument/ablage.js` (F4), le moteur qui
//  imprime est `lib/dokument/pdf.js`, l'écran est
//  `modules/projekte/components/KontrolleVorbereiten.jsx`. Même partage que
//  `dokument/objekt.js` et sa porte.
//
//  ============================================================
//  CE QUE LA PIÈCE D5 DIT, ET CE QUE CE FICHIER EN FAIT.
//
//  Le gabarit officiel (`JOS-QM-FB-IBK-001`) est HORS DÉPÔT : il porte des
//  coordonnées réelles. Ce qui entre ici vient du RELEVÉ
//  `docs/UPDATES-13/D5-baustellenkontrolle-releve.md`, lu le 28.09 par
//  `pdfjs-dist` avec la position de chaque fragment : neuf sections, dix-neuf
//  champs nommés, deux pages, AUCUNE case à cocher — des lignes soulignées.
//
//  LES TITRES DES NEUF SECTIONS SONT RECOPIÉS MOT POUR MOT, faute comprise
//  (`AUSRÜTUNG` à la section 5, `PERSOENLICHE` sans tréma) : un formulaire
//  qu'on corrige en silence n'est plus le formulaire. Ils ne passent pas par
//  `tt()` non plus — traduire le titre d'un formulaire allemand qui part chez
//  un tiers allemand en ferait un autre document.
//
//  ============================================================
//  LA COUPURE QUI GOUVERNE TOUT : PRÉPARER N'EST PAS CONSTATER.
//
//  Update 4, mot pour mot : « seuls identité, lieu et période, responsables et
//  contacts connus, mesures et installations planifiées ou confirmées en les
//  distinguant, personnel et qualifications disponibles, référence SiPla et
//  Einweisungen connues sont remplis. Constatations, conformité PSA, défauts,
//  mesures correctives, jugements, dates de vérification réelle et signatures
//  restent à l'inspecteur. »
//
//  Les sections 3 à 8 n'ont QU'UN champ `Bemerkung:` chacune, et ce champ
//  reste vide : il n'existe aucune source dans la maison pour un constat de
//  terrain, et un « vorhanden » ou un « in Ordnung » posé d'office serait
//  exactement le quinzième faux vert (« un PASS qui commente le désastre »).
//
//  CE QUE LA MAISON SAIT SANS CONSTATER — le personnel planifié, le matériel,
//  les contacts, la SiPla, l'état d'Einweisung — ne peut donc pas entrer dans
//  les neuf sections. Il entre dans des ANNEXES, nommées « nicht Teil der
//  Vorlage » sur la feuille elle-même : un rappel pour l'inspecteur, jamais un
//  constat de plus dans le formulaire.
//
//  ============================================================
//  LE CONFLIT DE VERSION EST MESURÉ, ET AFFICHÉ — PAS TRANCHÉ.
//
//  Le nom du fichier dit `V3.1`. L'en-tête ET le pied disent `Version: 2.0`,
//  `Stand: 01.06.2026`, à l'identique sur les deux pages. Clause 223, règle
//  30 : « la Kontrolle affiche sa version interne 2.0, export officiel après
//  confirmation QM ». Ce fichier fait donc trois choses et pas une de plus :
//  il PORTE la mesure (`KONTROLLE_VERSIONSKONFLIKT`), il l'IMPRIME sur la
//  feuille (un `hinweis` en tête du gabarit), et il pose un manque
//  OBLIGATOIRE tant que la QM n'a pas confirmé. Ce manque n'empêche ni le
//  brouillon, ni l'aperçu, ni le tirage, ni l'impression : il empêche le
//  passage à `gesendet`, c'est à dire la sortie OFFICIELLE
//  (`uebergangPruefen` refuse `pflichtfelder_offen`). Le brouillon se prépare
//  donc sans falsifier la version.
//
//  ============================================================
//  AUCUNE VALEUR INVENTÉE, ET `null` N'EST PAS `[]`.
//
//  · Un champ dont la maison n'a pas la source n'entre pas dans `felder` : il
//    entre dans `zuErgaenzen` AVEC SON MOTIF, et le PDF imprime « zu ergänzen ».
//  · `Ausführende Firma` ne vaut JAMAIS « Josan » par défaut (relevé D5, §3) :
//    seule une mesure dont la propriété est connue « josan » la remplit.
//  · `Bauüberwacher` reste vide : le relevé D5 §4 dit que personne n'a encore
//    dit si l'Ansprechpartner du jour est le Bauüberwacher. L'Ansprechpartner
//    connu est montré dans l'annexe des contacts, sous son propre nom — nommer
//    n'est pas affirmer.
//  · Une ligne de matériel dont le statut n'est ni clairement « planifié » ni
//    clairement « confirmé » sort avec une couche INCONNUE, et son statut brut
//    reste dans sa colonne : rien n'est caché, rien n'est décidé.
//  · Les tableaux d'annexe sont `[]` quand on a regardé et qu'il n'y avait
//    rien, jamais `null` — et l'inverse n'arrive pas, puisqu'on regarde
//    toujours. `[]` s'imprime « — », `null` s'imprimerait « zu ergänzen ».
// ============================================================
import { clean } from "./format.js";
import { dayDate, isoDay, berlinDatum } from "./dates.js";
import { weekEinsaetze, sakraOf, zusatzNormalisieren } from "./woche.js";
import { sidFuer } from "./schichtId.js";
import { zuErgaenzenEintrag } from "./dokument/objekt.js";
import { ALLE_PROFILE, DROLE_LABEL } from "./roles.js";

// ------------------------------------------------------------
//  ① LA PIÈCE, TELLE QU'ELLE A ÉTÉ MESURÉE LE 28.09.
// ------------------------------------------------------------
export const KONTROLLE_VORLAGE_ID = "JOS-QM-FB-IBK-001";

/** Le nom du fichier source, HORS DÉPÔT. Il vit dans sa propre constante et
 *  non directement dans l'objet : un nom de fichier n'est pas un mot d'écran,
 *  et le garde `i18n.logik` — qui lit toute paire `clé: "phrase"` d'un fichier
 *  de logique — réclamerait sinon cinq traductions d'un nom de fichier. */
const IBK_QUELLDATEI = "JOS-QM-FB-IBK-001_V3.1_Interne-Baustellenkontrolle_aktuel.pdf";

/** Ce que le relevé D5 a LU dans le gabarit, et rien d'autre. Aucune de ces
 *  valeurs n'est déduite : elles viennent de la lecture par `pdfjs-dist`. */
export const KONTROLLE_VERSIONSKONFLIKT = Object.freeze({
  vorlage: KONTROLLE_VORLAGE_ID,
  dateiname: IBK_QUELLDATEI,
  dateinameVersion: "V3.1",
  kopfVersion: "2.0",
  kopfStand: "01.06.2026",
  fussVersion: "2.0",
  fussStand: "01.06.2026",
  seiten: 2,
  aufBeidenSeitenGleich: true,
  gemessenAm: "28.09.2026",
  quelle: "docs/UPDATES-13/D5-baustellenkontrolle-releve.md",
});

/** La version que la maison SUIT en interne, décidée par la clause 223 n°30. */
export const KONTROLLE_INTERNE_VERSION = "2.0";

/** Ce qui s'imprime dans le sous-titre du PDF et dans la fiche du document.
 *  Il dit la version suivie ET son état : une version non confirmée ne se
 *  présente pas comme une version approuvée. */
export const KONTROLLE_VERSION_OHNE_FREIGABE = "2.0 (intern, QM-Freigabe offen)";

// ------------------------------------------------------------
//  ② LES REFUS. Un refus dit son motif (règle du 09.08), et son code est
//     lisible par un banc là où sa phrase est lisible par un humain.
// ------------------------------------------------------------
export const KONTROLLE_REFUS = {
  unbekannter_umfang: "Unbekannter Umfang der Kontrolle",
  kein_kasten: "Diese Baustelle gibt es in dieser Woche nicht",
  kein_tag: "Ohne Tag wird keine Kontrolle vorbereitet",
  schicht_ist_ein_tag: "Eine Schicht ist genau ein Tag — mehrere Tage sind ein Besuch",
  keine_qm_freigabe: "Ohne QM-Freigabe der Vorlage ist kein offizieller Versand möglich",
  falsche_freigabe: "Die Freigabe gilt einer anderen Vorlagenversion",
};

// ------------------------------------------------------------
//  LES TROIS PHRASES QUI S'IMPRIMENT SUR LA FEUILLE.
//
//  Elles vivent ici, en clair, sur une ligne chacune, et NON dans un ternaire
//  au milieu du gabarit : le garde `i18n.logik` ne lit que `clé: "phrase"` —
//  une phrase cachée dans une expression lui échappe, et sortirait en allemand
//  au milieu d'un écran français (c'est le défaut mesuré qui a fait naître ce
//  garde). Ici elles sont visibles, donc traduites dans les cinq langues.
// ------------------------------------------------------------
export const KONTROLLE_HINWEISE = {
  konflikt_offen: "Entwurf. Die Vorlage widerspricht sich: der Dateiname sagt V3.1, Kopf und Fuß sagen auf beiden Seiten Version 2.0, Stand 01.06.2026. Intern gilt 2.0. Ein offizieller Versand ist erst nach Freigabe durch das QM möglich.",
  konflikt_freigegeben: "Die Vorlage ist vom QM freigegeben. Der Dateiname der Quelle sagt V3.1, Kopf und Fuß sagen auf beiden Seiten Version 2.0, Stand 01.06.2026 — maßgeblich ist die freigegebene Fassung.",
  anlagen: "Die folgenden Anlagen gehören nicht zur Vorlage. Sie erinnern an das, was geplant oder bestätigt ist — sie sind kein Befund. Feststellungen, PSA-Konformität, Mängel, Maßnahmen, Bewertungen, tatsächliche Prüfdaten und Unterschriften bleiben dem Kontrolleur vorbehalten.",
};

/** Un refus NOMMÉ. `null` n'est jamais un refus : c'est l'autorisation. */
export const kontrolleRefus = (code, extra) => ({
  code,
  text: KONTROLLE_REFUS[code] || String(code),
  ...(extra && typeof extra === "object" ? extra : {}),
});

// ------------------------------------------------------------
//  ③ LA PORTÉE — une Schicht, ou une visite couvrant plusieurs.
//     Elle est CHOISIE par l'inspecteur et IMPRIMÉE sur la feuille : le
//     gabarit n'a qu'un `Datum:`, et une visite de trois jours qui n'imprime
//     pas sa portée ferait croire à un contrôle d'un jour.
// ------------------------------------------------------------
export const UMFANG_SCHICHT = "schicht";
export const UMFANG_BESUCH = "besuch";
export const KONTROLLE_UMFANG = Object.freeze([UMFANG_SCHICHT, UMFANG_BESUCH]);

/** Le mot d'écran de la portée. Allemand : l'écran le passe par `tt()`. */
export const UMFANG_WORT = {
  schicht: "Eine Schicht",
  besuch: "Besuch über mehrere Schichten",
};

// ------------------------------------------------------------
//  ④ LES COUCHES DE MATÉRIEL, ET CE QU'ON REFUSE DE DÉCIDER.
//
//  F2 : « une croix au plan n'est pas un LN accepté », et une sortie de stock
//  n'est pas une présence sur le chantier. Deux listes NOMMÉES, et rien
//  entre les deux : un statut qui n'y est pas (« teilweise erhalten »,
//  « nicht geliefert », « defekt », vide…) sort avec une couche INCONNUE.
//  Son statut brut reste dans sa colonne — l'inspecteur voit le fait, la
//  maison ne le classe pas à sa place.
// ------------------------------------------------------------
export const MATERIAL_BESTAETIGT = Object.freeze([
  "auf Baustelle", "auf Baustelle angekommen", "bei Mitarbeiter", "vollständig angenommen",
]);
export const MATERIAL_GEPLANT = Object.freeze([
  "Ausgabe geplant", "Ausgabe in Prüfung", "reserviert", "zugewiesen", "unterwegs", "ausstehend",
]);

/** La couche d'une ligne de matériel, ou `null` quand elle ne se décide pas. */
export function materialEbene(status) {
  const s = clean(status);
  if (MATERIAL_BESTAETIGT.includes(s)) return "bestätigt";
  if (MATERIAL_GEPLANT.includes(s)) return "geplant";
  return null;
}

/** La couche d'une personne sur une Schicht. Trois mots, trois faits :
 *  constatée (Durchführung), promise (Bestätigung), seulement planifiée. */
export function personEbene(e) {
  if (!e || typeof e !== "object") return null;
  if (e.durchgefuehrt === true) return "durchgeführt";
  if (e.zusagePflicht === true) return e.unbestaetigt === true ? "geplant" : "bestätigt";
  return "geplant";
}

// ------------------------------------------------------------
//  ⑤ LA VERSION, ET CE QU'ELLE AUTORISE.
// ------------------------------------------------------------
/**
 *  Le conflit, avec l'état de la confirmation QM. `freigabe` vient de
 *  l'appelant (`{ version, am, von }`) — ce fichier ne lit aucun magasin.
 *  `freigegeben: false` n'est pas une supposition : c'est ce que dit une
 *  absence de pièce, et `freigabe` reste `null` tant que personne n'a rien dit.
 */
export function versionsKonflikt(freigabe = null) {
  const f = freigabe && typeof freigabe === "object" ? freigabe : null;
  const version = f ? clean(f.version) : "";
  const passt = !!version && version === KONTROLLE_INTERNE_VERSION;
  return {
    ...KONTROLLE_VERSIONSKONFLIKT,
    interneVersion: KONTROLLE_INTERNE_VERSION,
    freigabe: f,
    freigegeben: passt,
    anzeige: passt ? KONTROLLE_INTERNE_VERSION : KONTROLLE_VERSION_OHNE_FREIGABE,
  };
}

/** La libération en une ligne, telle que la feuille l'imprime :
 *  « Version 2.0 · 30.09.2026 · Name ». Sans nom, le profil ; sans jour, rien
 *  n'est inventé à sa place. */
export function freigabeText(freigabe) {
  const f = freigabe && typeof freigabe === "object" ? freigabe : null;
  if (!f || !clean(f.version)) return "";
  const wer = clean(f.von) || DROLE_LABEL[clean(f.rolle)] || "";
  return [`Version ${clean(f.version)}`, f.am ? berlinDatum(f.am) : "", wer].filter(Boolean).join(" · ");
}

/** L'export OFFICIEL est-il permis ? `null` = oui, sinon un refus nommé. Le
 *  brouillon, l'aperçu, le tirage et l'impression ne passent PAS par ici : ils
 *  restent permis, c'est le sens de « le brouillon se prépare sans falsifier
 *  la version ». */
export function offiziellerExportPruefen(freigabe = null) {
  const k = versionsKonflikt(freigabe);
  if (!k.freigabe) return kontrolleRefus("keine_qm_freigabe", { vorlage: KONTROLLE_VORLAGE_ID });
  if (!k.freigegeben) {
    return kontrolleRefus("falsche_freigabe", {
      erwartet: KONTROLLE_INTERNE_VERSION, erhalten: clean(k.freigabe.version) || null,
    });
  }
  return null;
}

// ------------------------------------------------------------
//  ⑥ LE GABARIT — une DONNÉE, pas du code (F4). Les neuf sections aux titres
//     exacts, les annexes de la maison nommées comme telles, et les deux zones
//     de signature qui sortent VIDES.
// ------------------------------------------------------------
/** Les neuf titres, mot pour mot. Ils commencent par leur numéro : c'est ainsi
 *  qu'ils sont imprimés, et c'est aussi ce qui les tient hors de `tt()`. */
export const KONTROLLE_ABSCHNITT_TITEL = Object.freeze([
  "1. IDENTIFIKATION DER BAUSTELLE UND DER KONTROLLE",
  "2. KONTROLLIERTE ANLAGE",
  "3. UMSETZUNG DER SICHERUNGSPLANUNG VOR ORT",
  "4. KONTROLLIERTE SICHERUNGSKRÄFTE UND QUALIFIKATIONEN",
  "5. PERSOENLICHE SCHUTZAUSRÜSTUNG (PSA) UND ERFORDERLICHE AUSRÜTUNG",
  "6. SICHERUNGSMAßNAHMEN DURCHGEFÜHRT",
  "7. BELEHRUNG / UNTERWEISUNG IM RAHMEN DER KONTROLLE",
  "8. ALLGEMEIN BEMERKUNGEN",
  "9. ABSCHLUSS UND UNTERSCHRIFTEN",
]);

/** Les sections qui ne portent qu'un `Bemerkung:`, réservé à l'inspecteur. */
export const KONTROLLE_NUR_BEMERKUNG = Object.freeze([3, 4, 5, 6, 7, 8]);

/** Le nom de champ du `Bemerkung:` d'une section. Sept sections portent le
 *  MÊME libellé imprimé ; leurs champs doivent malgré tout être distincts,
 *  sinon une remarque écrite en section 3 réapparaîtrait en section 8. */
export const bemerkungFeld = (nr) => "bemerkung_" + nr;

/** Les champs que l'inspecteur remplit seul, par leur nom interne. Cette liste
 *  est la garde du banc : aucun d'eux ne doit jamais sortir de `felder`. */
export const KONTROLLEUR_FELDER = Object.freeze([
  "kontrolleur", "ort_datum",
  ...KONTROLLE_NUR_BEMERKUNG.map(bemerkungFeld), "bemerkung_2",
]);

export function kontrolleGabarit(freigabe = null) {
  const k = versionsKonflikt(freigabe);
  const bemerkungAbschnitt = (nr) => ({
    art: "felder", titel: KONTROLLE_ABSCHNITT_TITEL[nr - 1],
    felder: [{ feld: bemerkungFeld(nr), label: "Bemerkung:" }],
  });
  return {
    id: KONTROLLE_VORLAGE_ID,
    version: k.anzeige,
    titel: "INTERNE BAUSTELLENKONTROLLE",
    untertitel: "Entwurf zur Vorbereitung",
    quelle: KONTROLLE_VERSIONSKONFLIKT.quelle,
    // L'en-tête de la maison : ce que JOSAN ajoute au formulaire, et qui n'y
    // était pas. Il est en TÊTE parce que la portée doit se lire avant le
    // reste — une visite de trois jours sur un gabarit à un seul `Datum:`.
    kopf: [
      { feld: "akte", label: "Aktenzeichen" },
      { feld: "umfang", label: "Umfang der Kontrolle" },
      { feld: "kontrollzeitraum", label: "Abgedeckter Zeitraum" },
      { feld: "kalenderwoche", label: "Kalenderwoche" },
      { feld: "vorbereitet_von", label: "Vorbereitet von" },
      { feld: "vorlagenstand", label: "Vorlagenstand" },
      // 30.09.2026 · Wortlaut 270 ④ — QUI A LIBÉRÉ LA VERSION, ET QUAND.
      // Tant que personne ne l'a fait, la ligne porte le manque obligatoire
      // du même nom (`qm_freigabe`, plus bas) ; ensuite, elle porte la
      // libération telle que la préparation l'a trouvée.
      { feld: "qm_freigabe", label: "QM-Freigabe" },
    ],
    abschnitte: [
      // Le conflit, sur la feuille, avant tout le reste.
      { art: "hinweis", text: k.freigegeben ? KONTROLLE_HINWEISE.konflikt_freigegeben : KONTROLLE_HINWEISE.konflikt_offen },
      {
        art: "felder", titel: KONTROLLE_ABSCHNITT_TITEL[0],
        felder: [
          { feld: "baustelle", label: "Baustelle:" },
          { feld: "datum", label: "Datum:" },
          { feld: "strecke_von", label: "Strecke von:" },
          { feld: "strecke_nach", label: "nach:" },
          { feld: "ausfuehrende_firma", label: "Ausführende Firma:" },
          { feld: "bauueberwacher", label: "Bauüberwacher:" },
          { feld: "sicherungsaufsicht", label: "Sicherungsaufsicht (SA):" },
          { feld: "kontrolleur", label: "Kontrolleur:" },
        ],
      },
      {
        art: "felder", titel: KONTROLLE_ABSCHNITT_TITEL[1],
        felder: [
          { feld: "art_der_arbeiten", label: "Art der Arbeiten:" },
          { feld: "besonderheiten", label: "Besonderheiten der Baustelle:" },
          { feld: "bemerkung_2", label: "Bemerkung:" },
        ],
      },
      ...KONTROLLE_NUR_BEMERKUNG.map(bemerkungAbschnitt),
      {
        art: "felder", titel: KONTROLLE_ABSCHNITT_TITEL[8],
        felder: [{ feld: "ort_datum", label: "Ort / Datum:" }],
      },
      // ---- les annexes de la maison, nommées comme telles sur la feuille ----
      { art: "hinweis", text: KONTROLLE_HINWEISE.anlagen },
      {
        art: "tabelle", titel: "Anlage A — Personal und Qualifikationen (nicht Teil der Vorlage)",
        tabelle: "personal",
        spalten: [
          { feld: "name", label: "Name", gewicht: 2.2 },
          { feld: "funktion", label: "Funktion", gewicht: 1.4 },
          { feld: "zweitfunktion", label: "Zweitfunktion", gewicht: 1.4 },
          { feld: "datum", label: "Datum", gewicht: 1.1 },
          { feld: "uhrzeit", label: "Uhrzeit", gewicht: 1.2 },
          { feld: "ebene", label: "Ebene", gewicht: 1.1 },
          { feld: "qualifikationen", label: "Qualifikationen", gewicht: 2.2 },
        ],
      },
      {
        art: "tabelle", titel: "Anlage B — Maßnahmen und Einrichtungen (nicht Teil der Vorlage)",
        tabelle: "massnahmen",
        spalten: [
          { feld: "gegenstand", label: "Gegenstand", gewicht: 2.6 },
          { feld: "menge", label: "Menge", ausrichtung: "right", gewicht: 0.9 },
          { feld: "einheit", label: "Einheit", gewicht: 0.9 },
          { feld: "datum", label: "Datum", gewicht: 1.1 },
          { feld: "status", label: "Status", gewicht: 1.8 },
          { feld: "ebene", label: "Ebene", gewicht: 1.1 },
          { feld: "standort", label: "Standort", gewicht: 1.6 },
        ],
      },
      {
        art: "tabelle", titel: "Anlage C — Bekannte Kontakte (nicht Teil der Vorlage)",
        tabelle: "kontakte",
        spalten: [
          { feld: "art", label: "Art", gewicht: 1.6 },
          { feld: "name", label: "Name", gewicht: 2.2 },
          { feld: "tel", label: "Telefon", gewicht: 1.6 },
          { feld: "ort", label: "Ort", gewicht: 2 },
          { feld: "zeit", label: "Zeit", gewicht: 1 },
          { feld: "datum", label: "Datum", gewicht: 1.1 },
        ],
      },
      {
        art: "felder", titel: "Anlage D — Bekannte Vorgaben (nicht Teil der Vorlage)",
        felder: [
          { feld: "sipla", label: "SiPla-Referenz:" },
          { feld: "einweisung_stand", label: "Einweisung (Stand):" },
          { feld: "massnahme_eigentum", label: "Maßnahme ist von:" },
        ],
      },
    ],
    // Les deux signatures du gabarit. Elles sortent VIDES, toujours : le trait
    // et le libellé, rien au-dessus (`pdf.js#zeichneUnterschriften`).
    // Wortlaut 260 (30.09) : le Kontrolleur est la personne connectée qui a fait le
    // contrôle, quel que soit son profil (le bouton est ouvert à tout le monde,
    // clause 250 (5)) ; la Sicherungsaufsicht est la SA planifiée sur les Schichten
    // du chantier (150, 175). Chacun ne signe que sa zone ; le papier reste possible.
    unterschriften: [
      { id: "kontrolleur", label: "Unterschrift Kontrolleur", recht: { art: "profil", drolen: ALLE_PROFILE.slice() } },
      { id: "sa", label: "Unterschrift Sicherungsaufsicht", recht: { art: "funktion", codes: ["150", "175"] } },
    ],
  };
}

// ------------------------------------------------------------
//  ⑦ LES MOTIFS DES MANQUES. Un manque sans motif ne se corrige pas : il se
//     contemple. Chacun dit POURQUOI la maison ne sait pas, pas seulement
//     qu'elle ne sait pas.
// ------------------------------------------------------------
export const KONTROLLE_GRUENDE = {
  baustelle: "Kein Name an den gewählten Tagen — ohne Namen gehört der Bogen keiner Baustelle",
  datum_besuch: "Der Bogen hat nur ein Datumsfeld; bei einem Besuch trägt es der Kontrolleur ein",
  strecke: "Strecke und Kilometer stehen nirgends strukturiert in der Anwendung",
  firma_fremd: "Die Maßnahme ist nicht von JOSAN; die ausführende Firma ist nicht hinterlegt",
  firma_unbekannt: "Wem die Maßnahme gehört, ist nicht hinterlegt — JOSAN wird nicht unterstellt",
  bauueberwacher: "Ob der Ansprechpartner des Tages der Bauüberwacher ist, ist nicht entschieden",
  sakra_mehrere: "Mehrere Sicherungsaufsichten an den gewählten Tagen — welche gilt, sagt der Kontrolleur",
  sakra_keine: "Für die gewählten Tage ist keine Sicherungsaufsicht eingeteilt",
  kontrolleur: "Der Kontrolleur trägt sich selbst ein; die Anwendung unterschreibt nicht",
  art_der_arbeiten: "Die Art der Arbeiten ist an der Schicht nicht hinterlegt",
  besonderheiten: "Zur Schicht sind keine Besonderheiten hinterlegt",
  sipla: "Keine SiPla-Referenz an der Schicht hinterlegt",
  einweisung: "Zur Einweisung ist kein Stand hinterlegt",
  ort_datum: "Ort und Datum der Kontrolle trägt der Kontrolleur vor Ort ein",
  qm_freigabe: "Die Vorlage widerspricht sich (Dateiname V3.1, Kopf und Fuß 2.0) und ist vom QM nicht freigegeben",
  kein_personal: "Für die gewählten Tage ist niemand eingeteilt",
};

/** Les libellés des manques. Ils ne portent PAS les deux-points du gabarit :
 *  une liste de choses à compléter se lit comme une liste, pas comme un
 *  formulaire à moitié rempli. */
export const KONTROLLE_MANGEL_LABEL = {
  baustelle: "Baustelle (Abschnitt 1)",
  datum: "Datum (Abschnitt 1)",
  strecke_von: "Strecke von (Abschnitt 1)",
  strecke_nach: "Strecke nach (Abschnitt 1)",
  ausfuehrende_firma: "Ausführende Firma (Abschnitt 1)",
  bauueberwacher: "Bauüberwacher (Abschnitt 1)",
  sicherungsaufsicht: "Sicherungsaufsicht SA (Abschnitt 1)",
  kontrolleur: "Kontrolleur (Abschnitt 1)",
  art_der_arbeiten: "Art der Arbeiten (Abschnitt 2)",
  besonderheiten: "Besonderheiten der Baustelle (Abschnitt 2)",
  sipla: "SiPla-Referenz (Anlage D)",
  einweisung_stand: "Einweisung Stand (Anlage D)",
  ort_datum: "Ort und Datum (Abschnitt 9)",
  qm_freigabe: "QM-Freigabe der Vorlage",
  personal: "Personal (Anlage A)",
};

// ------------------------------------------------------------
//  OUTILS INTERNES — purs, sans horloge et sans magasin.
// ------------------------------------------------------------
/** La date allemande complète. Le gabarit lui-même écrit « 01.06.2026 » :
 *  un document qui part chez un tiers porte l'année entière, là où le format
 *  court de la maison (`dd.MM.yy`) sert les écrans. */
const datDE = (d) => (d instanceof Date && !isNaN(d)
  ? `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`
  : "");

/** Les valeurs distinctes d'une liste, dans l'ordre de première apparition,
 *  vides écartées. Une énumération de faits n'invente rien ; une fusion en
 *  inventerait un. */
const eindeutig = (liste) => {
  const out = [];
  for (const v of liste) { const s = clean(v); if (s && !out.includes(s)) out.push(s); }
  return out;
};

/** Le Zusatz d'un jour, normalisé — ou `null`. Jamais `|| {}` : un repli sur
 *  l'objet vide rendrait les six familles muettes sans que rien ne tombe
 *  (« le garde-fou qui cache le manque », 24.09). */
const zusatzVon = (block, d) => {
  const tage = block && Array.isArray(block.days) ? block.days : null;
  const tag = tage ? tage[d] : null;
  return tag ? zusatzNormalisieren(tag.z) : null;
};

const feldWert = (wert, schicht, herkunft) => ({ wert, schicht, herkunft });

// ------------------------------------------------------------
//  ⑧ LA PRÉPARATION.
//
//  Elle rend un BROUILLON prêt pour `dokumentAblage.entwurfAnlegen` — jamais
//  un contrôle « effectué ». Update 4 : « Aucun contrôle effectué n'est créé
//  automatiquement parce qu'une Schicht est terminée. » Rien dans ce fichier
//  ne regarde si une Schicht est finie, et rien ne s'y déclenche tout seul :
//  c'est un geste, et il part d'un bouton.
// ------------------------------------------------------------
/**
 *  @param week          la semaine (`{ tag, monday, blocks }`)
 *  @param bi            l'index du Kasten
 *  @param tage          les jours couverts (0..6)
 *  @param umfang        `schicht` (un jour) ou `besuch` (un ou plusieurs)
 *  @param sd            les Stammdaten, pour le téléphone de la Sicherungsaufsicht
 *  @param akte          le numéro de dossier, ou `null` s'il n'y en a pas encore
 *  @param vorbereitetVon  qui prépare — imprimé comme tel, JAMAIS comme Kontrolleur
 *  @param qualifikationen  `{ <nom>: [libellés] }` du registre de la Verwaltung,
 *                          ou `null` quand l'appelant ne l'a pas lu : chaque
 *                          ligne sort alors « zu ergänzen », pas « keine ».
 *  @param freigabe      la confirmation QM (`{ version, am, von }`) ou `null`
 */
export function kontrolleVorbereiten({
  week = null, bi = null, tage = null, umfang = UMFANG_SCHICHT,
  sd = null, akte = null, vorbereitetVon = "", qualifikationen = null, freigabe = null,
} = {}) {
  if (!KONTROLLE_UMFANG.includes(umfang)) {
    return { refus: kontrolleRefus("unbekannter_umfang", { umfang: umfang == null ? null : String(umfang) }) };
  }
  const bloecke = week && Array.isArray(week.blocks) ? week.blocks : null;
  const b = bloecke ? bloecke[Number(bi)] : null;
  if (!b) return { refus: kontrolleRefus("kein_kasten", { bi: bi == null ? null : String(bi) }) };

  const tg = (Array.isArray(tage) ? tage : [])
    .map(Number).filter((n) => Number.isInteger(n) && n >= 0 && n < 7)
    .filter((n, i, a) => a.indexOf(n) === i).sort((x, y) => x - y);
  if (!tg.length) return { refus: kontrolleRefus("kein_tag") };
  if (umfang === UMFANG_SCHICHT && tg.length !== 1) {
    return { refus: kontrolleRefus("schicht_ist_ein_tag", { tage: tg.length }) };
  }

  const k = versionsKonflikt(freigabe);
  const titel = Array.isArray(b.titles) ? b.titles : [];
  const tageDesBlocks = Array.isArray(b.days) ? b.days : [];
  const alleEins = weekEinsaetze(week);
  const eins = alleEins.filter((e) => e.block === Number(bi) && tg.includes(e.tag));

  const felder = {};
  const mangel = [];
  const fehlt = (feld, grundSchluessel, pflicht = false) => {
    mangel.push(zuErgaenzenEintrag({
      feld,
      label: KONTROLLE_MANGEL_LABEL[feld] || feld,
      pflicht,
      grund: KONTROLLE_GRUENDE[grundSchluessel] || "",
    }));
  };

  // ---- l'en-tête de la maison ----
  const akteNr = clean(akte && typeof akte === "object" ? akte.nummer : akte);   // AUD-D15-010 (04.11.2026) : un objet de l'Aktenregister ne devient plus « [object Object] »
  if (akteNr) felder.akte = feldWert(akteNr, "plan", "Aktenregister");
  felder.umfang = feldWert(
    umfang === UMFANG_SCHICHT ? UMFANG_WORT.schicht : `${UMFANG_WORT.besuch} (${tg.length})`,
    "plan", "Auswahl des Kontrolleurs");

  const datumVon = dayDate(week.monday, tg[0]);
  const datumBis = dayDate(week.monday, tg[tg.length - 1]);
  const vonText = datDE(datumVon);
  const bisText = datDE(datumBis);
  if (vonText) {
    felder.kontrollzeitraum = feldWert(
      vonText === bisText ? vonText : `${vonText} – ${bisText}`, "plan", "Wochenplan");
  }
  if (clean(week.tag)) felder.kalenderwoche = feldWert(clean(week.tag), "plan", "Wochenplan");
  if (clean(vorbereitetVon)) {
    // CE N'EST PAS LE KONTROLLEUR. C'est qui a PRÉPARÉ la feuille — un fait
    // sur l'application, pas une affirmation sur qui ira sur la voie.
    felder.vorbereitet_von = feldWert(clean(vorbereitetVon), "plan", "Angemeldete Person");
  }
  felder.vorlagenstand = feldWert(
    `${KONTROLLE_INTERNE_VERSION} · Stand ${KONTROLLE_VERSIONSKONFLIKT.kopfStand}`,
    "plan", KONTROLLE_VERSIONSKONFLIKT.quelle);

  // ---- section 1 : identité, lieu, responsables ----
  // DEFAUTS S069-1, S069-2 et S069-3 — LE NOM DE LA BAUSTELLE VIENT DES JOURS
  // CHOISIS, ET D AUCUN AUTRE. Le repli `...titel` versait les titres de TOUS
  // les jours du Kasten apres ceux des jours retenus : quand les jours de la
  // visite n avaient pas de nom, celui d un autre jour remplissait
  // « Baustelle » au lieu que le manque soit signale.
  const namen = eindeutig(tg.map((d) => titel[d])).filter((n) => n !== "—");
  if (namen.length) felder.baustelle = feldWert(namen[0], "plan", "Wochenplan");
  else fehlt("baustelle", "baustelle", true);

  if (umfang === UMFANG_SCHICHT && vonText) {
    felder.datum = feldWert(vonText, "plan", "Wochenplan");
  } else {
    // Le gabarit n'a qu'un `Datum:` et personne n'a encore dit lequel porte
    // une visite (relevé D5, §4, question 3). La période est imprimée en tête ;
    // ce champ-ci reste à l'inspecteur.
    fehlt("datum", "datum_besuch");
  }

  fehlt("strecke_von", "strecke");
  fehlt("strecke_nach", "strecke");

  // La propriété de la mesure décide de la firme, et JAMAIS un défaut.
  const fremdFirmen = eindeutig(tg.map((d) => {
    const z = zusatzVon(b, d);
    return z && z.eigentum ? z.eigentum.firma : "";
  }));
  // DEFAUT S069-4 — `eindeutig` JETTE LES VIDES, DONC LES JOURS SANS MESURE.
  // Un seul jour marque « josan » parmi des jours sans Zusatz laissait
  // `eigentuemer` a `["josan"]`, et toute la visite passait JOSAN. C est
  // exactement le « JAMAIS un defaut » que la ligne au-dessus promet : la
  // marque ne vaut pour la visite que si CHAQUE jour retenu la porte.
  const alleTageJosan = tg.length > 0 && tg.every((d) => {
    const z = zusatzVon(b, d);
    return !!(z && z.eigentum && clean(z.eigentum.massnahme) === "josan");
  });
  // ------------------------------------------------------------
  //  l-revue-b (11.11.2026) — UN JOUR MUET N'EST PAS UN JOUR « fremd » NON PLUS.
  //
  //  S069-4 a été réparé pour `josan` (`alleTageJosan`, qui exige bien chaque
  //  jour) et la branche d'à côté est restée sur « au moins un jour »
  //  (`eigentuemer.includes("fremd")`). Un seul jour marqué « fremd » parmi des
  //  jours SANS Zusatz imprimait donc « Fremdfirma » ET LE NOM DE LA FIRME dans
  //  la section 1 d'un formulaire QM qui part chez un tiers, alors que la
  //  propriété des autres jours est INCONNUE. MESURÉ : jour 0 « fremd » +
  //  jour 1 sans Zusatz → `ausfuehrende_firma` et `massnahme_eigentum` remplis
  //  à l'identique du cas unanime. C'est la même faute dans l'autre sens : la
  //  maison ne s'impute pas une mesure (« JOSAN wird nicht unterstellt »), et
  //  elle n'en impute pas davantage une à autrui.
  //
  //  CE QUI N'EST PAS LA MÊME CHOSE, et le banc S069-4 l'épingle comme une
  //  DÉCISION : « un jour fremd parmi des jours josan reste Fremdfirma ». Là,
  //  aucun jour n'est muet — ils se CONTREDISENT, et la maison a tranché pour
  //  le plus prudent : ne pas s'attribuer la mesure. Cette décision ne bouge
  //  pas. Le discriminant n'est donc pas « tous fremd », c'est « aucun jour
  //  muet » : un silence est un inconnu, un désaccord est un fait.
  // ------------------------------------------------------------
  const jederTagSagtEigentum = tg.length > 0 && tg.every((d) => {
    const z = zusatzVon(b, d);
    return !!(z && z.eigentum && clean(z.eigentum.massnahme));
  });
  const einTagSagtFremd = tg.some((d) => {
    const z = zusatzVon(b, d);
    return !!(z && z.eigentum && clean(z.eigentum.massnahme) === "fremd");
  });
  if (alleTageJosan) {
    felder.ausfuehrende_firma = feldWert("Josan GmbH", "plan", "Zusatz der Schicht");
    felder.massnahme_eigentum = feldWert("JOSAN", "plan", "Zusatz der Schicht");
  } else if (jederTagSagtEigentum && einTagSagtFremd) {
    felder.massnahme_eigentum = feldWert("Fremdfirma", "plan", "Zusatz der Schicht");
    if (fremdFirmen.length === 1) {
      felder.ausfuehrende_firma = feldWert(fremdFirmen[0], "plan", "Zusatz der Schicht");
    } else fehlt("ausfuehrende_firma", "firma_fremd");
  } else {
    fehlt("ausfuehrende_firma", "firma_unbekannt");
  }

  // Le Bauüberwacher reste vide : la question est ouverte (relevé D5, §4).
  fehlt("bauueberwacher", "bauueberwacher");

  const sakras = [];
  for (const d of tg) {
    const s = sakraOf(week, Number(bi), d, sd, alleEins);
    if (s && clean(s.name)) sakras.push(s);
  }
  const sakraNamen = eindeutig(sakras.map((s) => s.name));
  if (sakraNamen.length === 1) {
    // « proposé, jamais affirmé » (relevé D5, §3) : couche `plan`, et la
    // source est nommée — l'inspecteur voit d'où vient le nom.
    felder.sicherungsaufsicht = feldWert(sakraNamen[0], "plan", "Einteilung im Wochenplan");
  } else if (sakraNamen.length > 1) {
    fehlt("sicherungsaufsicht", "sakra_mehrere");
  } else {
    fehlt("sicherungsaufsicht", "sakra_keine");
  }

  fehlt("kontrolleur", "kontrolleur");

  // ---- section 2 : l'installation contrôlée ----
  const arten = eindeutig(tg.map((d) => {
    const z = zusatzVon(b, d);
    return z ? z.artDerArbeit : "";
  }));
  if (arten.length) felder.art_der_arbeiten = feldWert(arten.join(" · "), "plan", "Zusatz der Schicht");
  else fehlt("art_der_arbeiten", "art_der_arbeiten");

  const besonderes = [];
  for (const d of tg) {
    const z = zusatzVon(b, d);
    const hinweise = z && Array.isArray(z.hinweise) ? z.hinweise : [];
    for (const h of hinweise) if (clean(h.text)) besonderes.push(h.text);
    const tagD = tageDesBlocks[d];
    if (tagD && clean(tagD.kritisch)) besonderes.push(clean(tagD.kritisch));
  }
  const besondersListe = eindeutig(besonderes);
  if (besondersListe.length) {
    felder.besonderheiten = feldWert(besondersListe.join(" · "), "plan", "Hinweise der Schicht");
  } else fehlt("besonderheiten", "besonderheiten");

  // ---- sections 3 à 8, et 9 : rien. Les motifs, eux, sont écrits. ----
  fehlt("ort_datum", "ort_datum");

  // ---- annexe D : SiPla et Einweisung ----
  const siplas = eindeutig(tg.map((d) => {
    const z = zusatzVon(b, d);
    return z ? z.sipla : "";
  }));
  if (siplas.length) felder.sipla = feldWert(siplas.join(" · "), "plan", "Zusatz der Schicht");
  else fehlt("sipla", "sipla");

  const einweisungen = eindeutig(tg.map((d) => {
    const z = zusatzVon(b, d);
    return z && z.einweisung ? z.einweisung.status : "";
  }));
  if (einweisungen.length) {
    felder.einweisung_stand = feldWert(einweisungen.join(" · "), "plan", "Zusatz der Schicht");
  } else fehlt("einweisung_stand", "einweisung");

  // ---- le conflit de version, comme manque OBLIGATOIRE tant qu'il dure ----
  if (!k.freigegeben) fehlt("qm_freigabe", "qm_freigabe", true);
  // 30.09.2026 · Wortlaut 270 ④ — LA LIBÉRATION ENTRE DANS LA FEUILLE. Elle
  // est un FAIT de la préparation : la version, le jour et la main, lus dans
  // `state:qm_freigaben` par l'appelant. Un bogen préparé avant elle garde
  // son manque ; celui qu'on prépare après porte ceci, et `gabaritFuerDokument`
  // le relit pour imprimer la feuille telle qu'elle a été préparée.
  else felder.qm_freigabe = feldWert(freigabeText(k.freigabe), "beleg", "QM-Freigabe der Vorlage");

  // ------------------------------------------------------------
  //  LES ANNEXES. Toujours regardées, donc toujours des listes — `[]` quand
  //  il n'y a rien, jamais `null`.
  // ------------------------------------------------------------
  const qmap = qualifikationen && typeof qualifikationen === "object" && !Array.isArray(qualifikationen)
    ? qualifikationen : null;
  const qualiVon = (name) => {
    if (!qmap) return null;               // personne n'a lu le registre : inconnu
    const v = qmap[name];
    if (v == null) return null;
    return Array.isArray(v) ? (v.length ? v.join(", ") : "—") : clean(v) || null;
  };

  const personal = eins
    .slice()
    .sort((x, y) => (x.tag - y.tag) || String(x.name).localeCompare(String(y.name)))
    .map((e) => ({
      name: clean(e.name) || null,
      funktion: clean(e.funktion) || null,
      zweitfunktion: clean(e.zweitfunktion) || null,
      datum: datDE(dayDate(week.monday, e.tag)) || null,
      uhrzeit: clean(e.uhrzeit) || null,
      ebene: personEbene(e),
      qualifikationen: qualiVon(clean(e.name)),
    }));
  if (!personal.length) fehlt("personal", "kein_personal");

  const matZeilen = Array.isArray(b.mat) ? b.mat : [];
  // DEFAUT S069-5 — `Number("")` ET `Number(null)` VALENT ZERO, DONC LUNDI.
  // Une ligne de materiel sans jour se rangeait donc au premier jour de la
  // semaine, et apparaissait dans une visite qui ne la concernait pas. Un
  // jour absent n est pas lundi : la ligne sort.
  const massnahmen = matZeilen
    .filter((m) => m && m.tag !== "" && m.tag != null && tg.includes(Number(m.tag)))
    .map((m) => ({
      gegenstand: clean(m.name) || null,
      menge: clean(m.menge) || null,
      einheit: clean(m.einheit) || null,
      datum: datDE(dayDate(week.monday, Number(m.tag))) || null,
      status: clean(m.status) || null,
      ebene: materialEbene(m.status),
      standort: clean(m.standort) || null,
    }));

  const kontakte = [];
  for (const d of tg) {
    const datum = datDE(dayDate(week.monday, d)) || null;
    const z = zusatzVon(b, d);
    const liste = z && Array.isArray(z.kontakte) ? z.kontakte : [];
    for (const c of liste) {
      kontakte.push({
        art: clean(c.art) || null, name: clean(c.name) || null, tel: clean(c.tel) || null,
        ort: clean(c.ort) || null, zeit: clean(c.zeit) || null, datum,
      });
    }
    const tagD = tageDesBlocks[d];
    // L'Ansprechpartner et le Treffpunkt de la cellule : NOMMÉS, jamais
    // promus. C'est ici que l'Ansprechpartner apparaît, et pas dans
    // `Bauüberwacher:` — tant que personne n'a dit que c'est la même personne.
    if (tagD && clean(tagD.ap)) {
      kontakte.push({ art: "Ansprechpartner", name: clean(tagD.ap), tel: null, ort: null, zeit: null, datum });
    }
    if (tagD && clean(tagD.tp)) {
      kontakte.push({ art: "Treffpunkt", name: null, tel: null, ort: clean(tagD.tp), zeit: null, datum });
    }
  }
  // Le téléphone de la Sicherungsaufsicht, quand les Stammdaten le portent.
  // DEFAUT S069-6 — `sakras` porte UNE ENTREE PAR JOUR retenu : sur une
  // visite de cinq jours tenue par la meme Sakra, la liste des contacts
  // portait cinq fois le meme nom et le meme numero. Le meme couple
  // nom+telephone ne s inscrit qu une fois.
  const sakraGesehen = new Set();
  for (const s of sakras) {
    if (!clean(s.tel)) continue;
    const schluessel = `${clean(s.name)}|${clean(s.tel)}`;
    if (sakraGesehen.has(schluessel)) continue;
    sakraGesehen.add(schluessel);
    kontakte.push({
      art: "Sicherungsaufsicht", name: clean(s.name), tel: clean(s.tel),
      ort: null, zeit: null, datum: null,
    });
  }

  const sids = tg.map((d) => {
    const tagD = tageDesBlocks[d];
    return sidFuer(tagD ? tagD.sid : "", week.tag, Number(bi), d);
  });

  return {
    entwurf: {
      vorlage: KONTROLLE_VORLAGE_ID,
      vorlageVersion: k.anzeige,
      akte: akteNr || null,
      baustelle: `${clean(week.tag)}|${Number(bi)}`,
      sids,
      zeitraum: {
        von: isoDay(datumVon) || null, bis: isoDay(datumBis) || null,
        woche: clean(week.tag) || null, tage: tg, umfang,
      },
      felder,
      tabellen: { personal, massnahmen, kontakte },
      zuErgaenzen: mangel,
    },
    gabarit: kontrolleGabarit(freigabe),
    umfang: { art: umfang, tage: tg, von: vonText || null, bis: bisText || null },
    konflikt: k,
    offiziell: offiziellerExportPruefen(freigabe),
  };
}

// ------------------------------------------------------------
//  ⑨ CE QUE L'ÉCRAN PROPOSE — les jours d'un Kasten qui portent une Schicht.
//     Pure lecture : elle ne crée rien, et surtout pas un contrôle.
// ------------------------------------------------------------
export function kontrollierbareTage(week, bi) {
  const bloecke = week && Array.isArray(week.blocks) ? week.blocks : null;
  const b = bloecke ? bloecke[Number(bi)] : null;
  if (!b) return [];
  const titel = Array.isArray(b.titles) ? b.titles : [];
  const tage = Array.isArray(b.days) ? b.days : [];
  const out = [];
  for (let d = 0; d < 7; d += 1) {
    const T = tage[d];
    const hat = !!(T && (clean(T.uhrzeit) || clean(T.kunde) || clean(T.anr))) || !!clean(titel[d]);
    if (!hat) continue;
    const dt = dayDate(week.monday, d);
    out.push({
      tag: d,
      // DEFAUT S069-7 — « — » EST VRAI. `titel.find(Boolean)` rendait le
      // tiret d un autre jour comme nom de Baustelle ; un tiret n est pas un
      // nom, et le repli doit l enjamber.
      name: clean(titel[d]) || titel.map(clean).find((t) => t && t !== "—") || "",
      datum: datDE(dt) || "",
      iso: isoDay(dt) || "",
      uhrzeit: T ? clean(T.uhrzeit) : "",
      sid: sidFuer(T ? T.sid : "", week ? week.tag : "", Number(bi), d),
    });
  }
  return out;
}

/** Un contrôle NEUF est un acte neuf : jamais la réécriture d'un précédent.
 *  Cette porte dit seulement s'il en existe déjà un sur la même portée, pour
 *  que l'écran le montre AVANT le clic — elle n'empêche rien (update 4 :
 *  « nouveau contrôle = nouvel acte »). */
export function schonVorbereitet(dokumente, { baustelle, tage } = {}) {
  if (!Array.isArray(dokumente)) return [];
  const bk = clean(baustelle);
  // DEFAUT S069-8 — LA MEME PORTEE NE DEPEND PAS DE L ORDRE DE SAISIE.
  // Les jours se comparaient position par position, sans tri ni dedoublement :
  // un appelant qui passait [3, 1] ne retrouvait pas le controle enregistre
  // sur [1, 3], et l ecran annoncait « aucun controle deja prepare ».
  // `kontrolleVorbereiten` range deja ses jours (trie, dedoublonne) avant de
  // les enregistrer : on les range ici de la meme facon, des deux cotes.
  const ordnen = (liste) => [...new Set(liste.map(Number))].sort((x, y) => x - y);
  const tg = Array.isArray(tage) ? ordnen(tage) : [];
  return dokumente.filter((d) => {
    if (!d || d.vorlage !== KONTROLLE_VORLAGE_ID) return false;
    if (bk && clean(d.baustelle) !== bk) return false;
    if (!tg.length) return true;
    const dt = d.zeitraum && Array.isArray(d.zeitraum.tage) ? ordnen(d.zeitraum.tage) : null;
    return !!dt && dt.length === tg.length && dt.every((x, i) => x === tg[i]);
  });
}

// ============================================================
//  30.10.2026 · QCM D8 (Inhaber, docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md) —
//  « Contrôle QM par visite ou par chantier ? » → a) « Par visite ».
//  Audit 14-M3 / LUECKEN-STAND E17 : « Je Besuch (Kette nach Besuchsdatum,
//  wie die Checkliste nach Zeitraum) ».
//
//  Bis heute bekam der Bogen den Einsatzzeitraum der ganzen Gruppe
//  (`art: "einsatzzeitraum"`) und blieb EINE Kette je Baustelle : ein zweiter
//  Besuch wurde eine neue Version desselben Bogens und übernahm Mängel und
//  Bewertungen des ersten. Jetzt schlüsselt der BESUCH die Kette : die Tage
//  des Besuchs (`entwurf.zeitraum.von/bis`) als gewählter Zeitraum
//  (zeitraumKette.js, `art: "gewaehlt"`), wie die Checkliste nach Zeitraum.
//  Der Einsatzzeitraum der Baustelle (Klausel 236) reist daneben mit
//  (`einsatzVon`, `einsatzBis`, `monate`). REIN.
// ============================================================
export const KONTROLLE_JE_BESUCH = "gewaehlt";
export const KONTROLLE_JE_BESUCH_SCHALTER = "qm:kontrolle_je_besuch";   // P84 (T41) : l'écran ne s'en sert que sous ce Schalter EIN (docs/schalter/qm-kontrolle-je-besuch.md)
export function kontrolleBesuchZeitraum(entwurfZeitraum, einsatz = null) {
  const z = entwurfZeitraum && typeof entwurfZeitraum === "object" ? entwurfZeitraum : null;
  const von = clean(z && z.von), bis = clean(z && z.bis) || von;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(von) || !/^\d{4}-\d{2}-\d{2}$/.test(bis) || von > bis) return z;
  return {
    ...z, von, bis, art: KONTROLLE_JE_BESUCH, label: von === bis ? `Besuch ${berlinDatum(von) || von}` : `Besuch ${berlinDatum(von) || von} – ${berlinDatum(bis) || bis}`,
    ...(einsatz && einsatz.von && einsatz.bis ? { einsatzVon: einsatz.von, einsatzBis: einsatz.bis, monate: einsatz.monate || null } : {}),
  };
}
