// ============================================================
//  F4 · 29.09.2026 — L'OBJET DOKUMENT, POUR TOUT CE QUI SORT DE LA MAISON.
//  (Concept de professionnalisation du 28.09, clause 219 du Wortlaut, F4.)
//
//  LE FAIT MESURÉ, phrase cinq du diagnostic : « Les documents qui sortent de
//  la maison n'ont pas d'objet dans l'application. La Baustellen-Checkliste
//  porte 98 champs dont 67 sans source ; sur 38 fiches réelles, 0 case OK
//  cochée sur 1 102, 0 signature, 0 valeur IST, section B jamais remplie. Le
//  numéro AKTE n'existe nulle part. Les LNW n'ont ni objet, ni numéro, ni
//  version, ni retour signé. »
//
//  CE FICHIER EST PUR. Aucune I/O, aucun import de module métier : il décrit
//  ce QU'EST un document sortant, et rien de ce qui l'écrit. `ablage.js` est
//  la porte qui lit et écrit, `pdf.js` le moteur qui l'imprime — même partage
//  que `akte.js` / son repository, et que `schichtId.js` / `woche.js`.
//
//  CE QU'IL RATTACHE, ET À QUOI (F1). Le document porte trois amarres, et
//  aucune n'est positionnelle :
//   · `akte` — le numéro de dossier du chantier, celui que `lib/akte.js`
//     émet (`AKTE-<année>-<0001>`, rattaché par nom / A-Nummer / Projekt-Nr,
//     jamais par le Kunde). C'est la VALEUR qui entre ici, pas le module : un
//     fichier pur qui importerait le registre des AKTE deviendrait un second
//     émetteur de numéros, et deux compteurs redistribueraient un numéro déjà
//     parti sur une Checkliste (clauses 209 et 217).
//   · `sids` — les Schichten couvertes, par les identifiants persistants de
//     `lib/schichtId.js` (`s1-…` posés à la création, `s0-…` dérivés tant
//     qu'une semaine ancienne n'a pas été réécrite) et JAMAIS par
//     `semaine|index du bloc|jour` : une duplication de Kasten décalerait
//     alors le document d'un cran, comme elle décalait les LN et les photos.
//   · `baustelle` — la clé `<wtag>|<bi>` du Kasten, celle que le Postfach,
//     LN-Management et Kraftstoff emploient DÉJÀ. Elle sert à retrouver le
//     document dans le dossier du chantier, pas à l'identifier : son identité,
//     ce sont `id` et `wurzel`.
//
//  LES QUATRE RÈGLES QUE CE MODÈLE REND IMPOSSIBLES À OUBLIER.
//
//  ① UN CHAMP INCONNU RESTE INCONNU. Il n'entre pas dans `felder` avec une
//     valeur d'exemple, un zéro, un « OK » ni une date déduite : il entre dans
//     `zuErgaenzen`, et le PDF imprime « zu ergänzen » à sa place (F2 : « un
//     champ inconnu reste à renseigner, jamais OK, 0, fait, signé ou utilisé
//     par déduction »). `dokumentFeld` rend donc TOUJOURS `{ bekannt, wert,
//     schicht, herkunft }` : le lecteur ne peut pas confondre « vide » et
//     « absent ». Et `null` n'est pas `[]` : `felder` absent (le document n'a
//     jamais été alimenté) ne se lit pas comme `felder` vide (il l'a été, et
//     rien n'est venu) — `normDokument` garde la différence.
//
//  ② TOUTE VALEUR PORTE SA COUCHE (F2 : plan, befund, beleg). Le plan prépare
//     un document, il ne prouve pas la réalisation. Une valeur sans couche
//     n'est pas acceptée comme certitude : `feldSetzen` refuse une couche
//     inconnue, et `pdf.js` imprime la couche à côté de la valeur quand le
//     gabarit le demande.
//
//  ③ L'APPLICATION NE FABRIQUE JAMAIS UNE SIGNATURE. Par le geste manuel,
//     l'état « unterschrieben » n'est atteignable QUE si une pièce de retour
//     est déposée (`rueckgabe`) : le refus `keine_unterschrift_ohne_rueckgabe`
//     existe pour ça, et il dit son motif.
//     30.09.2026 · Wortlaut 260 — « Oui, tous », puis « mais on doit aussi
//     pouvoir signer sur la version papier ». Une SECONDE route mène à
//     « unterschrieben » : chaque zone du gabarit signée DANS L'APP par SA
//     personne, d'un trait tracé par elle, à l'heure de son geste
//     (`unterschriften[]`, `lib/dokument/unterschrift.js`). La règle ne
//     faiblit pas : l'app ne signe toujours à la place de personne. Une zone
//     que personne n'a signée sort VIDE du PDF ; le papier reste un chemin
//     entier (imprimer, signer, déposer la pièce de retour).
//
//  ④ APRÈS SIGNATURE OU ACCEPTATION, ON NE RÉÉCRIT PAS — ON RELIE. Un document
//     figé (`istEingefroren`) refuse toute écriture ; la régénération passe par
//     `neueVersion`, qui pose `vorgaenger` et garde `wurzel`. Une version déjà
//     signée reste identique, mot pour mot (update 3 : « la version déjà signée
//     reste identique »).
//
//  UN REFUS DIT SON MOTIF (règle de la maison du 09.08). Aucune fonction de ce
//  fichier ne rend `false` nu : elle rend `null` quand c'est permis, et sinon
//  un objet `{ code, text, ...détails }` dont le `code` est nommé dans
//  `DOKUMENT_REFUS` et le `text` est de l'allemand d'écran.
// ============================================================

/** Version du MODÈLE (pas du gabarit) : elle change quand la forme de l'objet
 *  change, pour qu'un document écrit par une version ancienne se reconnaisse. */
export const DOKUMENT_MODELL_VERSION = 1;

/** Ce que le PDF imprime là où la maison ne sait pas. Jamais un exemple. */
export const ZU_ERGAENZEN_TEXT = "zu ergänzen";

// ------------------------------------------------------------
//  LES SEPT ÉTATS, DANS L'ORDRE EXACT DU CONCEPT (F4).
// ------------------------------------------------------------
export const Z_ENTWURF = "Entwurf";
export const Z_ZU_ERGAENZEN = "zu ergänzen";
export const Z_GESENDET = "gesendet";
export const Z_ZURUECK = "zurück erhalten";
export const Z_UNTERSCHRIEBEN = "unterschrieben";
export const Z_ABGELEHNT = "abgelehnt";
export const Z_ARCHIVIERT = "archiviert";

export const DOKUMENT_ZUSTAENDE = [
  Z_ENTWURF, Z_ZU_ERGAENZEN, Z_GESENDET, Z_ZURUECK,
  Z_UNTERSCHRIEBEN, Z_ABGELEHNT, Z_ARCHIVIERT,
];

/** Les états où plus RIEN ne se réécrit : la régénération crée une version. */
export const EINGEFRORENE_ZUSTAENDE = [Z_UNTERSCHRIEBEN, Z_ARCHIVIERT];

/** Les états d'où l'objet ne bouge plus du tout. */
export const ENDZUSTAENDE = [Z_ARCHIVIERT];

/**
 *  LES TRANSITIONS AUTORISÉES, et elles seules.
 *
 *  Pourquoi « abgelehnt » ne revient pas à « Entwurf » : un document refusé a
 *  déjà quitté la maison. Le corriger, c'est produire une version NEUVE reliée
 *  (`neueVersion`), pas rajeunir celle qui est partie — sinon deux papiers
 *  différents portent le même numéro et la même version chez deux lecteurs.
 */
export const DOKUMENT_UEBERGAENGE = {
  [Z_ENTWURF]:        [Z_ZU_ERGAENZEN, Z_GESENDET, Z_ARCHIVIERT],
  [Z_ZU_ERGAENZEN]:   [Z_ENTWURF, Z_GESENDET, Z_ARCHIVIERT],
  [Z_GESENDET]:       [Z_ZURUECK, Z_ABGELEHNT, Z_ARCHIVIERT],
  [Z_ZURUECK]:        [Z_UNTERSCHRIEBEN, Z_ABGELEHNT, Z_ARCHIVIERT],
  [Z_UNTERSCHRIEBEN]: [Z_ARCHIVIERT],
  [Z_ABGELEHNT]:      [Z_ARCHIVIERT],
  [Z_ARCHIVIERT]:     [],
};

/** Les couches de vérité de F2. Une valeur sans couche n'est pas une preuve. */
export const F2_SCHICHTEN = ["plan", "befund", "beleg"];

// ------------------------------------------------------------
//  LES MOTIFS DE REFUS. Chacun a son code et sa phrase allemande : un écran
//  qui refuse montre la phrase, un banc qui mesure lit le code.
// ------------------------------------------------------------
export const DOKUMENT_REFUS = {
  unbekannter_zustand:   "Unbekannter Zustand",
  gleicher_zustand:      "Der Zustand ist bereits gesetzt",
  endzustand:            "Das Dokument ist abgeschlossen und ändert sich nicht mehr",
  kein_uebergang:        "Dieser Übergang ist nicht vorgesehen",
  pflichtfelder_offen:   "Pflichtangaben fehlen — das Dokument kann so nicht hinausgehen",
  keine_unterschrift_ohne_rueckgabe:
    "Ohne hinterlegte Rückgabe wird keine Unterschrift angenommen",
  eingefroren:           "Unterschriebene und archivierte Dokumente werden nicht überschrieben",
  unbekannte_schicht:    "Unbekannte Wahrheitsschicht",
  kein_feldname:         "Ohne Feldnamen",
  // Le refus de DROIT a son propre code : le confondre avec « eingefroren »
  // dirait à un profil sans droit que le document est clos, ce qui est faux et
  // l'enverrait chercher une version neuve au lieu d'une autorisation. Le
  // message exact de la matrice (`torwache.js`, qui nomme le rôle et le
  // domaine) voyage à côté, dans `grund` : il est fabriqué à l'exécution et ne
  // peut donc pas être traduit d'avance, alors que cette phrase-ci l'est.
  keine_berechtigung:    "Keine Berechtigung für dieses Dokument",
  // Le document demandé n'est pas dans le magasin : ce n'est ni un droit ni un
  // état, c'est une référence qui ne pointe sur rien.
  unbekanntes_dokument:  "Dieses Dokument gibt es nicht",
  // Wortlaut 248 : un envoi dans l'app sans personne qui ait accès à l'app
  // n'est pas un envoi — il se refuse, et il le dit.
  keine_empfaenger:      "Keine Person mit Zugang zur App ausgewählt.",
  // Wortlaut 260 : la signature dans l'app. Chaque refus nomme ce qui manque
  // — une zone, un trait, une personne, son droit sur CE document.
  zone_unbekannt:        "Diese Unterschriftszone gibt es auf diesem Dokument nicht.",
  zone_nur_papier:       "Diese Zone wird auf dem Papier unterschrieben.",
  zone_schon_unterschrieben: "Diese Zone ist bereits unterschrieben.",
  ohne_person:           "Ohne angemeldete Person wird nicht unterschrieben.",
  ohne_strich:           "Ohne gezeichnete Unterschrift wird nichts gespeichert.",
  nicht_zustaendig:      "Diese Zone unterschreibt nur die Person, die sie auf diesem Dokument betrifft.",
  kunde_ohne_name:       "Für die Unterschrift des Kunden fehlt sein Name.",
  pflicht_vor_unterschrift: "Solange Pflichtangaben fehlen, wird nicht unterschrieben.",
  nicht_mehr_unterschreibbar: "Dieses Dokument wird nicht mehr unterschrieben: es ist abgeschlossen, abgelehnt oder schon vollständig unterschrieben.",
  inhalt_unterschrieben: "Eine unterschriebene Fassung wird nicht überschrieben — eine Änderung entsteht als neue, verkettete Version.",
  // 30.09.2026 · Wortlaut 263 ② — LA CORRECTION À LA MAIN PAR LE
  // LEISTUNGSNACHWEIS-MANAGER. Chaque refus nomme ce qu'il n'a pas trouvé :
  // une table, une ligne, une ligne du vordruck qui reste vide.
  unbekannte_tabelle:    "Diese Tabelle gibt es auf diesem Dokument nicht.",
  unbekannte_zeile:      "Diese Zeile gibt es in dieser Tabelle nicht.",
  leerzeile_bleibt_leer: "Die Leerzeile nach einem Tag gehört zum Vordruck und bleibt leer.",
  unbekanntes_feld:      "Dieses Feld gibt es auf diesem Vordruck nicht.",
  unbekannte_spalte:     "Diese Spalte gibt es auf diesem Vordruck nicht.",
  spalte_nicht_korrigierbar:
    "Diese Spalte füllt das Büro des Auftraggebers aus oder unterschreibt der Mitarbeiter selbst — sie bleibt leer.",
  keine_aenderung:       "Nichts geändert — es wird nichts geschrieben.",
  unbekannte_aenderung:  "Diese Art von Änderung kennt das Dokument nicht.",
  kein_leistungsnachweis:
    "Diese Vorlage ist kein Leistungsnachweis — sie wird hier nicht bearbeitet.",
  // 30.09.2026 · Wortlaut 263 ⑥ — le retour au Leistungsnachweis-Manager.
  ohne_unterschrift_kein_rueckweg:
    "Ohne Unterschrift geht nichts an den Leistungsnachweis-Manager zurück.",
  keine_manager_empfaenger:
    "Kein Profil trägt die Ansicht „Leistungsnachweise“ — es gibt niemanden, an den zurückgemeldet werden kann.",
  // 30.09.2026 · Wortlaut 266 (L3) — LE LEISTUNGSNACHWEIS-POSTFACH. La
  // Zuordnung unique, le Papier-LN, le contrôle du manager et la clôture
  // documentaire d'une semaine. Chaque refus nomme ce qui manque.
  keine_zuordnung:
    "Ohne Baustelle und ohne Leistungszeitraum wird nichts zugeordnet.",
  zeitraum_unschluessig:
    "Der Leistungszeitraum ist nicht schlüssig: das Ende liegt vor dem Anfang.",
  // La collision de révision. Le concept l'écrit en toutes lettres : « une
  // collision demande une nouvelle lecture, et un nouvel essai identique
  // reprend le résultat du même geste ». Le refus PORTE la révision trouvée,
  // pour que l'écran puisse relire sans deviner.
  revision_kollision:
    "Der Stand hat sich inzwischen geändert — bitte neu lesen und noch einmal bestätigen.",
  keine_datei:
    "Ohne hinterlegte Datei entsteht kein Papier-Leistungsnachweis.",
  schon_angenommen:
    "Diese Fassung ist bereits angenommen — eine erneute Annahme schreibt nichts.",
  nichts_zu_pruefen:
    "Zu dieser Fassung liegt noch nichts vor, was geprüft werden könnte.",
  ohne_genannten_mangel:
    "Ohne genannten Mangel wird keine Korrektur angefordert.",
  keine_kalenderwoche:
    "Ohne Kalenderwoche wird nichts abgeschlossen.",
  deckung_offen:
    "Diese Woche lässt sich nicht abschließen: es bleiben Erwartungen offen, die keine genannte Ausnahme deckt.",
  deckung_nicht_gemessen:
    "Die Deckung dieser Woche ist nicht gemessen — ohne Messung wird nichts abgeschlossen.",
  ausnahme_ohne_grund:
    "Eine Ausnahme ohne genannten Grund ist keine Ausnahme.",
  woche_nicht_abgeschlossen:
    "Diese Woche ist nicht abgeschlossen — es gibt nichts wieder zu öffnen.",
  woche_schon_abgeschlossen:
    "Diese Woche ist bereits abgeschlossen — der Abschluss wird nicht zweimal geschrieben.",
};

// ------------------------------------------------------------
//  30.09.2026 · Wortlaut 266 — LES DÉCISIONS POSÉES SUR UNE VERSION.
//
//  Le concept refuse un état de stockage neuf pour « Bereit zur
//  Unterschrift » : « elle ne crée pas discrètement un nouvel état de
//  stockage ». Et il exige pourtant que le contrôle du manager soit une
//  « décision explicite avec auteur et date ». Les deux tiennent ensemble
//  d'une seule façon : une décision est un FAIT inscrit SUR la version, à
//  côté de son état, jamais un huitième mot dans `DOKUMENT_ZUSTAENDE`.
//
//  Quatre sortes, et pas une de plus :
//   · `zuordnung`  — le rangement a changé (avant/après, motif, écran) ;
//   · `freigabe`   — « Bereit zur Unterschrift », la libération du manager ;
//   · `angenommen` — l'acceptation, qui NOMME la version et les preuves
//     examinées (« l'acceptation identifie la version et les preuves
//     examinées ») ;
//   · `korrektur_angefordert` — le manque précis demandé.
//
//  Une décision ne s'efface pas : une acceptation à réexaminer reste
//  inscrite, et le réexamen se LIT de ce qui s'est passé après elle. C'est
//  la règle du concept : « une acceptation affectée est à réexaminer », pas
//  « une acceptation affectée disparaît ».
// ------------------------------------------------------------
export const D_ZUORDNUNG = "zuordnung";
export const D_FREIGABE = "freigabe";
export const D_ANGENOMMEN = "angenommen";
export const D_KORREKTUR = "korrektur_angefordert";
export const DOKUMENT_ENTSCHEIDUNG_ARTEN = Object.freeze([
  D_ZUORDNUNG, D_FREIGABE, D_ANGENOMMEN, D_KORREKTUR,
]);

/** Une décision NORMALISÉE. Sans sorte connue, sans auteur ou sans heure,
 *  ce n'est pas une décision : elle ne se garde pas. Le motif reste
 *  facultatif ici (la porte, elle, l'exige là où le concept l'exige) ;
 *  `beweise` est la liste des preuves examinées, et `null` n'y est PAS `[]`
 *  — « aucune preuve examinée » et « on n'a pas dit lesquelles » ne se
 *  confondent pas. */
export function entscheidungEintrag(e) {
  if (!e || typeof e !== "object") return null;
  const art = txt(e.art);
  if (!DOKUMENT_ENTSCHEIDUNG_ARTEN.includes(art)) return null;
  const am = txt(e.am);
  const von = txt(e.von);
  if (!am || !von) return null;
  return {
    art, am, von,
    version: Number(e.version) > 0 ? Number(e.version) : null,
    grund: txt(e.grund) || null,
    beweise: Array.isArray(e.beweise) ? e.beweise.map(txt).filter(Boolean) : null,
    vorher: e.vorher && typeof e.vorher === "object" ? { ...e.vorher } : null,
    nachher: e.nachher && typeof e.nachher === "object" ? { ...e.nachher } : null,
    schirm: txt(e.schirm) || null,
  };
}

/** Un refus NOMMÉ. `null` n'est jamais un refus : c'est l'autorisation. */
export const refus = (code, extra) => ({
  code,
  text: DOKUMENT_REFUS[code] || String(code),
  ...(extra && typeof extra === "object" ? extra : {}),
});

const txt = (v) => String(v == null ? "" : v).trim();
const istZustand = (z) => DOKUMENT_ZUSTAENDE.includes(z);

// ------------------------------------------------------------
//  LA FORME NORMALE D'UN DOKUMENT.
//
//  `normDokument` ne REMPLIT rien : elle range. Un champ absent reste absent
//  (`null`), une liste absente reste `null`, une liste vide reste `[]` — la
//  différence entre « on n'a jamais regardé » et « on a regardé, il n'y a
//  rien » est le cœur de F2, et un repli `|| {}` l'effacerait (garde-fou qui
//  cache le manque, mesuré le 24.09).
// ------------------------------------------------------------
const listeOderNull = (v) => (Array.isArray(v) ? v.filter((x) => x != null) : null);
const objektOderNull = (v) => (v && typeof v === "object" && !Array.isArray(v) ? { ...v } : null);

/**
 *  30.09.2026 · Wortlaut 260 — UNE SIGNATURE DONNÉE DANS L'APP.
 *    { zone, name, maId, zeit, bild, geraet, von }
 *  `bild` est le trait lui-même (PNG en data URL, tel que SignaturPad le rend) ;
 *  `zeit` l'heure du geste ; `name` celui du compte connecté, ou le nom TAPÉ du
 *  client quand il signe sur l'appareil de la Sakra — `geraet` le dit alors, et
 *  `von` nomme le compte qui tenait l'appareil. Une entrée sans zone, sans nom,
 *  sans heure ou sans trait n'est pas une signature : elle ne se garde pas.
 */
export function unterschriftEintrag(u) {
  if (!u || typeof u !== "object") return null;
  const bild = txt(u.bild);
  const e = {
    zone: txt(u.zone), name: txt(u.name), maId: txt(u.maId) || null,
    zeit: txt(u.zeit), bild: bild.startsWith("data:image/") ? bild : "",
    geraet: txt(u.geraet) || null, von: txt(u.von) || null,
  };
  return e.zone && e.name && e.zeit && e.bild ? e : null;
}

export function normDokument(d) {
  if (!d || typeof d !== "object") return null;
  return {
    id: txt(d.id),
    wurzel: txt(d.wurzel) || txt(d.id),
    vorgaenger: txt(d.vorgaenger) || null,
    version: Number(d.version) > 0 ? Number(d.version) : 1,
    modellVersion: Number(d.modellVersion) > 0 ? Number(d.modellVersion) : DOKUMENT_MODELL_VERSION,
    vorlage: txt(d.vorlage),
    vorlageVersion: txt(d.vorlageVersion),
    akte: txt(d.akte) || null,
    // 29.09.2026 · Wortlaut 246 — L'A-NUMMER D'UNE CHECKLISTE. Une Checkliste
    // appartient à UNE A-Nummer, et deux A-Nummern d'une même AKTE font deux
    // chaînes. Le champ est NOMMÉ ici : un champ que cette fonction ne nomme
    // pas disparaît à la première transition (voir `ausgabe` plus bas).
    anr: txt(d.anr) || null,
    baustelle: txt(d.baustelle) || null,
    // 30.09.2026 · Wortlaut 266 (§5) — LE CLIENT DU RANGEMENT. « Le Kunde
    // provient de la relation chantier/client confirmée ; une divergence est
    // montrée et traitée explicitement. » Il est NOMMÉ ici, sinon il
    // disparaîtrait à la première transition, comme `ausgabe` l'a fait.
    kunde: txt(d.kunde) || null,
    sids: listeOderNull(d.sids),
    zeitraum: objektOderNull(d.zeitraum),
    felder: objektOderNull(d.felder),
    tabellen: objektOderNull(d.tabellen),
    zuErgaenzen: listeOderNull(d.zuErgaenzen),
    zustand: istZustand(d.zustand) ? d.zustand : Z_ENTWURF,
    erstelltAm: txt(d.erstelltAm) || null,
    erstelltVon: txt(d.erstelltVon) || null,
    geaendertAm: txt(d.geaendertAm) || null,
    rueckgabe: objektOderNull(d.rueckgabe),
    // LE DERNIER TIRAGE : { dateiId, name, am, von, seiten, ueberlaeufe }.
    // Il est dans le MODÈLE et non à côté, et c'est une correction payée par le
    // banc : `normDokument` reconstruit l'objet champ par champ, et un champ
    // qu'elle ne nomme pas DISPARAÎT à la première transition. Le PDF tiré
    // survivait donc à l'export et mourait à l'envoi — la pièce restait dans
    // le magasin d'octets, plus rien ne pointait dessus, et le Datencenter
    // montrait un document parti sans papier.
    ausgabe: objektOderNull(d.ausgabe),
    // Wortlaut 260 — les signatures données dans l'app. NOMMÉES ici, sinon
    // elles disparaîtraient à la première transition, comme `ausgabe` l'a fait.
    unterschriften: (Array.isArray(d.unterschriften) ? d.unterschriften : [])
      .map(unterschriftEintrag).filter(Boolean),
    // Wortlaut 266 — L'ARRIVÉE D'UN PAPIER-LN : d'où la pièce vient, quand
    // elle a été reçue, par qui. `null` tant que rien n'est dit : un document
    // né de la préparation n'a pas d'« arrivée », et lui en fabriquer une
    // ferait passer une naissance pour une réception.
    eingang: objektOderNull(d.eingang),
    // Wortlaut 266 — les décisions posées sur CETTE version. Nommées ici
    // pour la même raison que `ausgabe` et `unterschriften` : un champ que
    // cette fonction ne nomme pas disparaît à la première transition.
    entscheidungen: (Array.isArray(d.entscheidungen) ? d.entscheidungen : [])
      .map(entscheidungEintrag).filter(Boolean),
    verlauf: listeOderNull(d.verlauf) || [],
  };
}

/** Le contenu est-il attesté ? Dès qu'une zone est signée, la fiche ne se
 *  réécrit plus : une signature porte sur CE contenu-là (Wortlaut 260). Les
 *  zones encore ouvertes, elles, se signent toujours. */
export const inhaltGesperrt = (dok) => {
  const d = normDokument(dok);
  return !!d && (EINGEFRORENE_ZUSTAENDE.includes(d.zustand) || d.unterschriften.length > 0);
};

/**
 *  UN DOCUMENT NEUF. Rien n'est déduit : `jetzt` et `erstelltVon` viennent de
 *  l'appelant (la porte), jamais d'un `new Date()` caché ici — un fichier pur
 *  qui lit l'horloge rendrait ses bancs dépendants du jour (« bancs figés par
 *  la date », 16.09).
 */
export function neuesDokument({
  id, vorlage, vorlageVersion, akte = null, anr = null, baustelle = null, sids = null,
  zeitraum = null, felder = null, tabellen = null, zuErgaenzen = null,
  jetzt = null, erstelltVon = null,
} = {}) {
  const d = normDokument({
    id, wurzel: id, vorgaenger: null, version: 1,
    modellVersion: DOKUMENT_MODELL_VERSION,
    vorlage, vorlageVersion, akte, anr, baustelle, sids, zeitraum,
    felder, tabellen, zuErgaenzen,
    zustand: Z_ENTWURF,
    erstelltAm: jetzt, erstelltVon, geaendertAm: jetzt,
    rueckgabe: null, verlauf: [],
  });
  // L'état de départ SE LIT de la liste « à compléter », il ne se décrète pas :
  // un brouillon dont il manque une pièce obligatoire s'annonce « zu ergänzen »
  // dès sa naissance, avant que quiconque l'ouvre.
  return { ...d, zustand: offenePflicht(d).length ? Z_ZU_ERGAENZEN : Z_ENTWURF };
}

// ------------------------------------------------------------
//  LES CHAMPS, ET LEUR COUCHE.
// ------------------------------------------------------------
/**
 *  Ce que la maison sait d'un champ. TOUJOURS la même forme, et `bekannt` dit
 *  la vérité : un lecteur ne peut pas prendre un vide pour une valeur.
 */
export function dokumentFeld(dok, name) {
  const inconnu = { bekannt: false, wert: null, schicht: null, herkunft: null };
  const n = txt(name);
  if (!n || !dok || typeof dok !== "object") return inconnu;
  const F = dok.felder;
  if (!F || typeof F !== "object") return inconnu;
  const f = F[n];
  if (f == null) return inconnu;
  // Une valeur nue (le module a écrit `felder.akte = "AKTE-2026-0001"`) est
  // acceptée, mais SANS couche : elle ne vaut pas preuve, et `schicht` le dit.
  if (typeof f !== "object") {
    const v = typeof f === "string" ? f.trim() : f;
    return v === "" || v == null ? inconnu : { bekannt: true, wert: v, schicht: null, herkunft: null };
  }
  const v = typeof f.wert === "string" ? f.wert.trim() : f.wert;
  if (v == null || v === "") return inconnu;
  return {
    bekannt: true, wert: v,
    schicht: F2_SCHICHTEN.includes(f.schicht) ? f.schicht : null,
    herkunft: f.herkunft == null ? null : f.herkunft,
  };
}

/** Le texte à IMPRIMER pour un champ : sa valeur, ou « zu ergänzen ». */
export function feldText(dok, name) {
  const f = dokumentFeld(dok, name);
  return f.bekannt ? String(f.wert) : ZU_ERGAENZEN_TEXT;
}

/**
 *  Poser une valeur AVEC sa couche. Refus nommés : sans nom de champ, sans
 *  couche connue, ou sur un document figé.
 */
export function feldSetzen(dok, name, wert, schicht, herkunft = null) {
  const n = txt(name);
  if (!n) return { refus: refus("kein_feldname") };
  if (!F2_SCHICHTEN.includes(schicht)) {
    return { refus: refus("unbekannte_schicht", { schicht: schicht == null ? null : String(schicht) }) };
  }
  const d = normDokument(dok);
  if (!d) return { refus: refus("kein_feldname") };
  if (istEingefroren(d)) return { refus: refus("eingefroren", { zustand: d.zustand }) };
  // Wortlaut 260 : une zone signée atteste CE contenu — il ne bouge plus.
  if (inhaltGesperrt(d)) return { refus: refus("inhalt_unterschrieben", { unterschriften: d.unterschriften.length }) };
  const felder = { ...(d.felder || {}), [n]: { wert, schicht, herkunft } };
  // Le champ renseigné sort de la liste « à compléter » : deux vérités sur la
  // même page (« il manque X » en tête, X imprimé plus bas) est exactement le
  // défaut du damier du Nachweis (09.08).
  const reste = (d.zuErgaenzen || []).filter((z) => txt(z && z.feld) !== n);
  return { dokument: { ...d, felder, zuErgaenzen: reste } };
}

// ------------------------------------------------------------
//  LES CELLULES D'UN TABLEAU — 30.09.2026 · Wortlaut 263 ②.
//
//  « une fois que le leistungsnachweis a ete vorbereitet par l app..le
//  leistungsnachweis manager peut modifier manuellement toutes les infos »
//  (Wilfrid, 30.09, vers 17h40). TOUTES : les champs de tête, mais aussi
//  chaque cellule de chaque feuille — heure, pause, lettre de fonction,
//  remarque, colonnes de matériel — et la table du matériel.
//
//  POURQUOI LA COUCHE NE VIT PAS DANS LA CELLULE. Une case de `tabellen` est
//  lue TELLE QUELLE par le moteur PDF (`r[c.feld]`) et par l'aperçu : y ranger
//  `{ wert, schicht, herkunft }` comme le fait `felder` imprimerait
//  « [object Object] » sur une feuille qui part chez le donneur d'ordre. La
//  valeur reste donc nue, et la PROVENANCE de chaque case corrigée vit à côté,
//  sur la ligne, sous `quellen` : `{ <feld>: { schicht, herkunft } }`. Une
//  ligne sans `quellen` n'a jamais été corrigée à la main — ce n'est pas la
//  même chose qu'une ligne corrigée puis remise à l'état du plan.
//
//  TROIS GESTES, ET ILS NE DISENT PAS LA MÊME CHOSE.
//   · une VALEUR : la case porte ce que le manager a écrit, avec sa couche
//     (« befund » : constaté sur le terrain) et son origine ;
//   · `null` : la case RETOURNE À L'INCONNU — elle reprend « zu ergänzen »,
//     et sa provenance disparaît avec elle. C'est l'annulation d'une
//     correction, pas une affirmation ;
//   · la chaîne VIDE : le manager déclare qu'il n'y a RIEN à écrire là. La
//     case entre alors dans `frei` de sa ligne, donc elle s'imprime BLANCHE
//     et non « zu ergänzen » — la troisième case du moteur PDF, celle de la
//     règle et non du manque. Le geste est humain, daté au Verlauf par la
//     porte, et sa provenance reste inscrite : ce n'est pas un inconnu
//     déguisé en fait.
//
//  CE QUE CE FICHIER NE SAIT PAS. Quelle colonne appartient au bureau du
//  donneur d'ordre (SVS, NK, ÜZ …), quelle colonne chaque salarié signe de sa
//  main : cela se lit sur le GABARIT, et ce fichier n'en connaît aucun.
//  `lib/dokument/korrektur.js` le juge, et la porte l'appelle avant celle-ci.
//  Ce qui est tenu ICI, c'est la ligne vide du vordruck (règle 4 des trois
//  manuels, clause 230) : elle se reconnaît sur la LIGNE (`leer`), pas sur le
//  gabarit, et elle ne se remplit jamais.
// ------------------------------------------------------------

/** Ce que la maison sait d'une CELLULE. Même promesse que `dokumentFeld` :
 *  `bekannt` dit la vérité, et `frei` distingue « rien à écrire ici, par
 *  règle » de « on ne sait pas ». */
export function dokumentZelle(dok, tabelle, zeile, feld) {
  const inconnu = { bekannt: false, wert: null, schicht: null, herkunft: null, frei: false, leer: false };
  const t = txt(tabelle);
  const f = txt(feld);
  if (!t || !f || !dok || typeof dok !== "object") return inconnu;
  const T = dok.tabellen;
  const roh = T && typeof T === "object" ? T[t] : undefined;
  if (!Array.isArray(roh)) return inconnu;
  const i = Number(zeile);
  if (!Number.isInteger(i) || i < 0 || i >= roh.length) return inconnu;
  const r = roh[i];
  if (!r || typeof r !== "object") return inconnu;
  const leer = r.leer === true;
  const frei = Array.isArray(r.frei) ? r.frei.map(txt).includes(f) : false;
  const q = r.quellen && typeof r.quellen === "object" && !Array.isArray(r.quellen) ? r.quellen[f] : null;
  const herkunft = q && typeof q === "object" ? (q.herkunft == null ? null : q.herkunft) : null;
  const schicht = q && typeof q === "object" && F2_SCHICHTEN.includes(q.schicht) ? q.schicht : null;
  const v = typeof r[f] === "string" ? r[f].trim() : r[f];
  if (v == null || v === "") return { ...inconnu, frei, leer, schicht, herkunft };
  return { bekannt: true, wert: v, schicht, herkunft, frei, leer };
}

/**
 *  Poser une CELLULE à la main, avec sa couche et son origine. Refus nommés :
 *  sans nom de table ou de colonne, sans couche connue, sur un document figé,
 *  sur un contenu déjà attesté par une signature (la correction passe alors
 *  par `neueVersion`), sur une table ou une ligne qui n'existe pas, et sur la
 *  ligne vide qui suit chaque jour.
 */
export function zelleSetzen(dok, tabelle, zeile, feld, wert, schicht, herkunft = null) {
  const t = txt(tabelle);
  const f = txt(feld);
  if (!t || !f) return { refus: refus("kein_feldname") };
  if (!F2_SCHICHTEN.includes(schicht)) {
    return { refus: refus("unbekannte_schicht", { schicht: schicht == null ? null : String(schicht) }) };
  }
  const d = normDokument(dok);
  if (!d) return { refus: refus("kein_feldname") };
  if (istEingefroren(d)) return { refus: refus("eingefroren", { zustand: d.zustand }) };
  // Wortlaut 260 : une zone signée atteste CE contenu — il ne bouge plus.
  if (inhaltGesperrt(d)) return { refus: refus("inhalt_unterschrieben", { unterschriften: d.unterschriften.length }) };
  const T = d.tabellen;
  const roh = T && Object.prototype.hasOwnProperty.call(T, t) ? T[t] : undefined;
  // `null` n'est pas `[]` : une table jamais alimentée et une table vide ne se
  // corrigent ni l'une ni l'autre, mais le refus dit laquelle des deux.
  if (!Array.isArray(roh)) {
    return { refus: refus("unbekannte_tabelle", { tabelle: t, gelesen: roh === undefined ? null : "keine Liste" }) };
  }
  const i = Number(zeile);
  if (!Number.isInteger(i) || i < 0 || i >= roh.length) {
    return { refus: refus("unbekannte_zeile", { tabelle: t, zeile: zeile == null ? null : String(zeile), zeilen: roh.length }) };
  }
  const alt = roh[i] && typeof roh[i] === "object" ? roh[i] : null;
  if (!alt) return { refus: refus("unbekannte_zeile", { tabelle: t, zeile: String(i), zeilen: roh.length }) };
  if (alt.leer === true) return { refus: refus("leerzeile_bleibt_leer", { tabelle: t, zeile: i }) };

  const freiAlt = Array.isArray(alt.frei) ? alt.frei.map(txt) : null;
  const ohne = (liste) => (liste || []).filter((x) => x !== f);
  const quellen = alt.quellen && typeof alt.quellen === "object" && !Array.isArray(alt.quellen)
    ? { ...alt.quellen } : {};
  const zeileNeu = { ...alt };

  if (wert === null) {
    delete zeileNeu[f];
    delete quellen[f];
    if (freiAlt) zeileNeu.frei = ohne(freiAlt);
  } else {
    const v = typeof wert === "string" ? wert.trim() : wert;
    const nichts = v === "" || v == null;
    zeileNeu[f] = nichts ? "" : v;
    quellen[f] = { schicht, herkunft: herkunft == null ? null : herkunft };
    const basis = ohne(freiAlt || []);
    zeileNeu.frei = nichts ? [...basis, f] : basis;
    if (!freiAlt && !zeileNeu.frei.length) delete zeileNeu.frei;
  }
  if (Object.keys(quellen).length) zeileNeu.quellen = quellen;
  else delete zeileNeu.quellen;

  const liste = roh.slice();
  liste[i] = zeileNeu;
  return { dokument: { ...d, tabellen: { ...(d.tabellen || {}), [t]: liste } } };
}

// ------------------------------------------------------------
//  « ZU ERGÄNZEN » — la liste de ce que la maison NE SAIT PAS.
// ------------------------------------------------------------
/** Une entrée de la liste : le champ, son libellé, s'il est obligatoire, et
 *  POURQUOI il manque. Un manque sans motif ne se corrige pas. */
export const zuErgaenzenEintrag = ({ feld, label, pflicht = false, grund = "" }) => ({
  feld: txt(feld), label: txt(label) || txt(feld), pflicht: !!pflicht, grund: txt(grund),
});

/** Les manques encore ouverts, obligatoires d'abord. */
export function offeneErgaenzungen(dok) {
  const d = normDokument(dok);
  if (!d || !d.zuErgaenzen) return [];
  return d.zuErgaenzen
    .map((z) => zuErgaenzenEintrag(z || {}))
    .filter((z) => z.feld || z.label)
    .sort((a, b) => (b.pflicht - a.pflicht) || a.label.localeCompare(b.label));
}

/** Ceux qui BLOQUENT la sortie. */
export const offenePflicht = (dok) => offeneErgaenzungen(dok).filter((z) => z.pflicht);

// ------------------------------------------------------------
//  LES TRANSITIONS.
// ------------------------------------------------------------
export const istEingefroren = (dok) =>
  !!dok && EINGEFRORENE_ZUSTAENDE.includes(normDokument(dok) ? normDokument(dok).zustand : null);

/**
 *  Peut-on passer de `von` à `nach` ? `null` = oui. Sinon un refus NOMMÉ.
 *  `dok` est facultatif : sans lui on ne juge que la grammaire des états ;
 *  avec lui on juge aussi les pièces (pflicht ouverts, rückgabe déposée).
 */
export function uebergangPruefen(von, nach, dok = null) {
  if (!istZustand(von)) return refus("unbekannter_zustand", { zustand: von == null ? null : String(von) });
  if (!istZustand(nach)) return refus("unbekannter_zustand", { zustand: nach == null ? null : String(nach) });
  if (von === nach) return refus("gleicher_zustand", { zustand: von });
  if (ENDZUSTAENDE.includes(von)) return refus("endzustand", { zustand: von });
  if (!DOKUMENT_UEBERGAENGE[von].includes(nach)) return refus("kein_uebergang", { von, nach });

  if (nach === Z_GESENDET) {
    const offen = offenePflicht(dok);
    if (offen.length) {
      return refus("pflichtfelder_offen", { felder: offen.map((o) => o.label) });
    }
  }
  // ③ : l'application ne fabrique jamais une signature.
  if (nach === Z_UNTERSCHRIEBEN) {
    const d = normDokument(dok);
    const r = d && d.rueckgabe;
    if (!r || !txt(r.dateiId)) return refus("keine_unterschrift_ohne_rueckgabe");
  }
  return null;
}

/** Applique la transition, ou rend le refus. Jamais les deux, jamais ni l'un
 *  ni l'autre. L'horodatage et l'auteur viennent de l'appelant. */
export function zustandSetzen(dok, nach, { jetzt = null, von = null, grund = "" } = {}) {
  const d = normDokument(dok);
  if (!d) return { refus: refus("unbekannter_zustand", { zustand: null }) };
  const nein = uebergangPruefen(d.zustand, nach, d);
  if (nein) return { refus: nein };
  const schritt = {
    von: d.zustand, nach, am: jetzt || null,
    wer: txt(von) || null, grund: txt(grund) || null,
  };
  return { dokument: { ...d, zustand: nach, geaendertAm: jetzt || d.geaendertAm, verlauf: [...d.verlauf, schritt] } };
}

// ------------------------------------------------------------
//  LE RETOUR SIGNÉ — une PIÈCE DÉPOSÉE, rapprochée.
//
//  F4 : « le retour signé est une pièce déposée, rapprochée au bon document, à
//  la bonne semaine, à la bonne version ». Le triplet est donc obligatoire, et
//  `rapprochungPasst` le vérifie AVANT que l'état bouge : une photo déposée sur
//  la version 1 pendant que la version 2 circule ne signe pas la version 2.
// ------------------------------------------------------------
export const rueckgabeEintrag = ({ dateiId, name = "", woche = "", version = null, am = null, von = null }) => ({
  dateiId: txt(dateiId), name: txt(name), woche: txt(woche),
  version: Number(version) > 0 ? Number(version) : null,
  am: txt(am) || null, von: txt(von) || null,
});

/** Le rapprochement colle-t-il ? `null` = oui, sinon un refus nommé. */
export function rapprochungPasst(dok, eintrag) {
  const d = normDokument(dok);
  const e = rueckgabeEintrag(eintrag || {});
  if (!d) return refus("unbekannter_zustand", { zustand: null });
  if (!e.dateiId) return refus("keine_unterschrift_ohne_rueckgabe");
  // La VERSION doit être dite et être celle du document : sans elle, la pièce
  // se rapprocherait de n'importe quelle version de la chaîne.
  if (e.version == null || e.version !== d.version) {
    return refus("kein_uebergang", { von: `Version ${d.version}`, nach: `Version ${e.version == null ? ZU_ERGAENZEN_TEXT : e.version}` });
  }
  return null;
}

/** Dépose la pièce de retour. N'AVANCE PAS l'état : c'est un geste humain qui
 *  décide ensuite « unterschrieben » ou « abgelehnt ». */
export function rueckgabeHinterlegen(dok, eintrag, { jetzt = null } = {}) {
  const nein = rapprochungPasst(dok, eintrag);
  if (nein) return { refus: nein };
  const d = normDokument(dok);
  return { dokument: { ...d, rueckgabe: rueckgabeEintrag({ ...eintrag, am: eintrag.am || jetzt }), geaendertAm: jetzt || d.geaendertAm } };
}

// ------------------------------------------------------------
//  LES VERSIONS CHAÎNÉES.
// ------------------------------------------------------------
/**
 *  Une version NEUVE reliée à celle-ci. `wurzel` ne bouge jamais : c'est par
 *  elle que la chaîne se retrouve, même si la version 1 est archivée.
 *  La version de départ n'est PAS modifiée (F4 : « toute régénération crée une
 *  version neuve reliée, jamais une réécriture »).
 */
export function neueVersion(dok, { id, jetzt = null, von = null, grund = "", felder = null, tabellen = null, zuErgaenzen = null } = {}) {
  const d = normDokument(dok);
  if (!d) return { refus: refus("unbekannter_zustand", { zustand: null }) };
  if (!txt(id)) return { refus: refus("kein_feldname") };
  const neu = normDokument({
    ...d,
    id: txt(id),
    wurzel: d.wurzel || d.id,
    vorgaenger: d.id,
    version: d.version + 1,
    modellVersion: DOKUMENT_MODELL_VERSION,
    felder: felder === null ? d.felder : felder,
    tabellen: tabellen === null ? d.tabellen : tabellen,
    zuErgaenzen: zuErgaenzen === null ? d.zuErgaenzen : zuErgaenzen,
    zustand: Z_ENTWURF,
    erstelltAm: jetzt, erstelltVon: txt(von) || null, geaendertAm: jetzt,
    // Une version neuve n'hérite NI de la pièce signée de la précédente NI de
    // son tirage : c'est un autre papier, il n'a été ni imprimé ni signé. Lui
    // laisser le PDF de la version d'avant ferait circuler l'ancien document
    // sous le nouveau numéro de version.
    rueckgabe: null,
    ausgabe: null,
    // …ni de ses signatures (Wortlaut 260) : elles portaient sur l'autre contenu.
    unterschriften: [],
    // …ni de ses DÉCISIONS (Wortlaut 266) : une libération, une acceptation
    // ou une correction demandée portaient sur la version précédente. Les
    // reprendre ferait passer un contenu que personne n'a relu pour un
    // contenu accepté. L'ORIGINE, elle, suit la chaîne : `eingang` dit d'où
    // le dossier vient, pas ce qu'on a décidé de lui (`...d` le garde).
    entscheidungen: [],
    verlauf: [{ von: null, nach: Z_ENTWURF, am: jetzt || null, wer: txt(von) || null, grund: txt(grund) || null }],
  });
  return { dokument: { ...neu, zustand: offenePflicht(neu).length ? Z_ZU_ERGAENZEN : Z_ENTWURF } };
}

/** La chaîne complète d'une racine, de la version 1 à la dernière. */
export function versionsKette(liste, wurzel) {
  const w = txt(wurzel);
  if (!w || !Array.isArray(liste)) return [];
  return liste
    .map(normDokument).filter(Boolean)
    .filter((d) => (d.wurzel || d.id) === w)
    .sort((a, b) => a.version - b.version);
}

/** La version qui FAIT FOI aujourd'hui : la plus récente qui n'est ni
 *  archivée ni refusée ; à défaut, la plus récente tout court (une chaîne
 *  entièrement close a quand même un dernier mot). */
export function aktuelleVersion(liste, wurzel) {
  const kette = versionsKette(liste, wurzel);
  if (!kette.length) return null;
  const lebend = kette.filter((d) => d.zustand !== Z_ARCHIVIERT && d.zustand !== Z_ABGELEHNT);
  return (lebend.length ? lebend : kette)[(lebend.length ? lebend : kette).length - 1];
}
