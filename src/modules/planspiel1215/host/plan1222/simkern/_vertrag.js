// ============================================================
//  PLANSPIEL · PLAN 1222 · SIMKERN — LE CONTRAT DU MOTEUR UNIQUE DE SIMULATION (concept Planspiel §6, §8 n° 4, §13.7).
//  Clé commune planspiel:plan_konzept_1222 (AUS : personne ne charge ce dossier). FEUILLE : aucun import.
//  Pour C2-PS-WENN-EINS (l'écran affiche ERGEBNIS), C2-UEBERNEHMEN (la main reçoit option.aktionen), PLAN-BILD (marken).
//
//    import { rechnen } from "../simkern/index.js";
//    const ergebnis = rechnen(eingang, ereignisse, opt);        PUR et SYNCHRONE : ni réseau, ni horloge, ni écriture.
//    import { eingangAusApp } from "../simkern/eingang.js";     la seule lecture : l'état DÉJÀ chargé par l'app, copié.
//
//  EINGANG = { stand, heute, jetzt?, wege?, gruppen?, huellen?, unterkunftBedarf?, ln?, katalog? }
//    stand    l'état de l'app de cette minute (forme anschluss/appStand.js : weeks, sd, verf, antraege, qualis, maDokumente,
//             dokumentTypen, schulungen, fuhrpark, fuehrerscheine, unterkuenfte, material, …). Jamais modifié.
//    heute    « AAAA-MM-JJ » ; jetzt : minute epoch (absent : 00:00 de `heute`). Une Schicht déjà finie n'est pas recalculée.
//    wege     [{ personId, baustelle, minuten, km?, quelle }] lus par l'appelant ; absents = « nicht gelesen », jamais 0.
//    gruppen  Fahrgemeinschaften, huellen = { [baustelle]: { restMinuten, quelle } } : voir optimum/_vertrag.js.
//    ln       [{ id, baustelle, schichtIds: [engagementId], stand }] les Leistungsnachweise lus ; null = nicht gelesen.
//             lnAusApp(lnState) (eingang.js) les rend depuis state:ln. Déposé pour l'équipe d'avant : l'option le dit dans `handarbeit`.
//    Une option emmène aussi le trajet : gruppen[].gemeinschaftId (posé par eingang.js) décide du geste (fahrt.fahrer, ou aussteigen / mitfahren).
//             L'écran montre `handarbeit` AUSSI quand tout est vert (nachOption → vonHand) : la main ne fait pas tout.
//
//    katalog  lesen/ablaeufeKatalog1217.gen.json tel que l'app l'a chargé : les ~700 Abläufe deviennent jouables. Absent : les 53 seulement.
//    HEURES : partout SANS la Pause (lib/pauseRegel.js), comme la chaîne de la semaine : une Schicht de 8 Std. = 7,5 Std. par personne.
//
//  EREIGNISSE = [EREIGNIS…]  UNE LISTE = UNE COMBINAISON : tout est posé ensemble sur la même copie, puis calculé une fois.
//    EREIGNIS = { art, id?, …felder }    `art` : une clé de EREIGNIS (ci-dessous), champs : FELDER[art] (« ? » : facultatif).
//    Dates « AAAA-MM-JJ » inclusives, heures « HH:MM ». personId, fahrzeugId, hausId, schichtId : les ids de l'app
//    (schichtId = engagementId = « weekTag|block|tag »). Un champ obligatoire manque ou l'objet n'existe pas : l'événement est
//    rendu dans `abgelehnt` avec sa raison en mots ; les autres sont calculés.
//    { art: "signal", code, …felder } : un des 46 signaux (signale.js) ou des 117 (signale117.js) ; il est traduit en événement, ou dit « ohne Rechnung ».
//    { art: "ablauf", ablaufId, ablaufName?, …felder } : un Ablauf reste bloqué (ablaeufe.js), même traduction ; + schichtIds : les Schichten qui y pendent.
//    Quoi proposer à l'écran : signalVerzeichnis() et ablaufVerzeichnis(katalog) disent pour chaque ligne les champs à choisir, ou « ohne ».
//    Un réglage (Soll, Frist, Verteilung, Vertretung, Autonomie) est ASYNCHRONE : reglerRechnen (regler.js). Les 16 Szenarien : szenarien.js.
//
//  opt = { anzahl = 3, beweglich = [], umfang = "betroffen", grenzeKnoten? }     (sens : optimum/_vertrag.js)
//
//  ERGEBNIS = {
//    vertrag, schreibt: false, gerechnetFuer { heute, jetzt, von, bis },
//    gelesen        false → grund dit quoi ; aucun chiffre. (Rien n'est inventé.)
//    ereignisse     [{ id, art, titel, satz, wirkt: bool, grund? }]        ce qui a été posé, en mots, sans nom de personne
//    abgelehnt      [{ id, art, grund }]
//    lage           { vorher: LAGE, danach: LAGE }                          danach = si personne ne fait rien
//                   LAGE = { minutenGefordert, minutenGedeckt, minutenOffen, minutenZuBestaetigen (compris dans gedeckt), stunden { gefordert, gedeckt, offen } (textes), schichten, schichtenOffen }
//                   toujours minutenGefordert === minutenGedeckt + minutenOffen
//    kette[7]       { nr, key, label, profil, minuten, stunden (nombre), text }    heures PERDUES à ce maillon par l'événement, SIGNÉ : + = mauvais
//                   Σ kette.minuten === summe.minuten (à la minute) ; une heure n'est comptée qu'à son premier maillon coupé
//    bedingungen[8] { key, label, profil, vorher, danach, neuRot: bool, minuten, faelle, saetze[] }   vorher/danach : "gut"|"achtung"|"rot"|null (nicht gelesen)
//    profile[]      { key, label, rolle: "verursacht"|"betroffen", grund, minuten|null, ziel }  la propagation, la ligne la plus lourde d'abord ; seulement les profils touchés
//    schichten[]    { schichtId, baustelle, segment { von, bis }, wann (texte), minuten, vorher, danach ("gedeckt"|"zu_bestaetigen"|"offen"|"faellt_weg"),
//                     glied (1..7 | null), gruende: [{ code, text, bedingung|null, }], personen: [personId], verloren: [personId] }      les Schichten changées
//    woche[]        TOUTES les Schichten de la fenêtre après l'événement { schichtId, baustelle, segment, minuten, minutenOffen, zustand, gruende } ; option.woche : après l'option
//    optionen[]     au plus `anzahl`, la meilleure d'abord :
//                   { id, rang, titel, satz, minutenGerettet, minutenSicher, minutenOffen, stunden { gerettet, sicher, offen } (textes),
//                     lage: LAGE (REJOUÉE dans gesamtPruefen), effekte: [{ art, text, minuten|null, profil }],
//                     schritte: [{ schichtId, text, personId?, fahrzeugId?, hausId?, zuBestaetigen: [texte] }],
//                     aktionen: [AKTION], handarbeit: [{ text, profil }], warum: [texte], mengen: { bettNaechte, bis } }
//                   AKTION = exactement celle de hand/_vertrag.js { id, art, objekt, werte, basis } : ce qui est joué EST ce qui s'exécute.
//                   handarbeit : ce que l'app ne sait pas exécuter ; dit, jamais caché. Une Schicht confirmée ne bouge jamais, sauf opt.beweglich.
//    ohneOption     { text, gruende: [texte] } | null                       quand rien ne sauve, et pourquoi
//    alarm          null | { text, profil: "chefin" }                       Arbeitsunfall : le canal direct (ch. 12), avant tout le reste
//    marken         [{ an, zustand, text }]                                 pour la carte : an = ids du socle (« g3 », « bed.fahrzeug », « prof.lnb »)
//    summe          { minuten, stunden (nombre), text }                     l'écart total de l'événement
//    nichtGelesen   [texte]                                                 sources non lues qui limitent CE calcul
//    suche          { vollstaendig, knoten }                                false = « Suche unterbrochen », jamais « unmöglich »
//  }
//  Personnes : AUCUN nom dans un texte ; `personId` seulement, l'écran applique sa règle des noms. (Les aktionen portent le nom que la main exige.)
//  PRIX (kosten.js) : optionKosten(option, { bettJeNacht?, weitere?: [{ text, betrag }], grenze? }) → { posten, summeCt, vollstaendig, offen, ueberGrenzeCt, satz } ; mehrkosten(a, b), neuEntscheiden.
//             L'écran demande les prix à la personne (« Bett je Nacht », lignes libres, « Meine Grenze ») et dit « deine Annahme ». Absent = « mindestens », jamais 0.
//  Lohn : visible comme profil touché, jamais un calcul ni un montant.
//  DROITS : ce moteur calcule sur tout ce que `stand` contient et ne filtre RIEN. L'écran applique le filtre de la V2 (anschluss/sicht.js :
//  sans droit « plan » rien n'est calculé, une Baustelle ou une source cachée n'est pas montrée), comme Lage et Wochenplan.
//
//  L'entreprise entière : firmaRechnen(eingang) (firma.js). Une crise réelle : kriseRechnen(eingang, ereignisse), kriseVerfolgen (krise.js).
//  Comparer deux scénarios : rechnen(…) deux fois, puis vergleichen([ergebnisA, ergebnisB]) → [{ index, minutenOffen, minutenGerettet, … }].
//  Prognose gegen Ist : prognoseMerken(ergebnis) → objet à garder ; prognosePruefen(prognose, standSpaeter, { jetzt?, ist? }) (prognose.js) → { zeilen, treffer, abweichungMinuten }.
// ============================================================
export const SIMKERN_VERTRAG = 1;

/** Ce qu'on peut jouer. Les 8 perturbations du concept §6 d'abord (aufnahme … unfall), puis les ressources, les signaux, les réglages. */
export const EREIGNIS = Object.freeze({
  krank: "krank", planAenderung: "plan_aenderung", auftragNeu: "auftrag_neu", baustelleEnde: "baustelle_ende", aufnahme: "aufnahme",
  nachweisAb: "nachweis_ab", tuevAb: "tuev_ab", fuehrerscheinAb: "fuehrerschein_ab", lnAbgelehnt: "ln_abgelehnt", unfall: "unfall",
  panne: "panne", unterkunftWeg: "unterkunft_weg", materialFehlt: "material_fehlt", ausfall: "ausfall", stundenOffen: "stunden_offen", signal: "signal", ablauf: "ablauf", regler: "regler",
});

/** Les champs par événement (« ? » : facultatif). */
export const FELDER = Object.freeze({
  krank: "personId von bis?",                                   // bis absent : jusqu'à la fin de la semaine lue (dit dans `satz`)
  plan_aenderung: "schichtId datum? von? bis? posten? faelltAus?",   // posten : [{ funktion, anzahl }] ; faelltAus: true = la Schicht est annulée
  auftrag_neu: "baustelle tage von bis posten fahrzeug? naechte? material?",   // tage : [« AAAA-MM-JJ »]
  baustelle_ende: "baustelle ab",
  aufnahme: "funktionen ab personId?",                          // une personne de plus, fictive tant que rien n'est signé
  nachweis_ab: "personId ab funktion?",                         // funktion absente : tous ses titres
  tuev_ab: "fahrzeugId ab",
  fuehrerschein_ab: "personId ab",
  ln_abgelehnt: "baustelle schichtIds? grund?",
  unfall: "personId schichtId? bis?",
  panne: "fahrzeugId von? bis?",
  unterkunft_weg: "hausId",
  material_fehlt: "name baustelle?",
  ausfall: "personId von bis?",                                 // nicht einsetzbar, aus einem anderen Grund als Krankheit
  stunden_offen: "glied schichtIds? baustelle? bedingung?",     // diese Schichten hängen an Glied 3, 4, 5 oder 7 (unbestätigt, ohne Einweisung, ohne LN …)
  signal: "code",
  ablauf: "ablaufId ablaufName?",                                     // cet Ablauf reste bloqué (ablaeufe.js) ; + les champs de l'événement qu'il devient
  regler: "reglerId wert",
});
export const pflichtFelder = (art) => String(FELDER[art] || "").split(" ").filter((x) => x && !x.endsWith("?"));

/** À quel maillon une heure est coupée, selon ce qui la coupe (règle unique ; le premier maillon coupé compte, les suivants suivent). */
export const GLIED_VON = Object.freeze({
  auftrag: 1,        // la commande elle-même disparaît (Baustellenende, Schicht annulée)
  posten: 2,         // un poste sans personne : jamais planifié
  person: 3,         // planifiée, mais la personne ne peut plus être confirmée
  ressource: 4,      // confirmée, mais sans véhicule, lit ou matériel elle ne se fait pas
  nachweis: 5,       // faite, mais le Leistungsnachweis est refusé
});
