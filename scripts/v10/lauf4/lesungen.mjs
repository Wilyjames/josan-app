// ============================================================
//  LAUF 4 · LA MESURE DES PORTES DE LECTURE (05.11.2026, lot S1 du Gate Sweep).
//
//  LE TROU. Le registre (src/diagnose/gate-sweep.json) range ~170 portes en
//  « L » (« Nur Lesen: dieses Tor schreibt nichts in den Speicher ») : leurs
//  onze contrôles sont « ohne L » à la colonne CODE. Aucune fiche de faits
//  (kontrollen.mjs ne parle que des portes d'ÉCRITURE), aucun geste : 1 705
//  cellules de la colonne BANC restaient « nicht gespielt ». La phrase « L »
//  n'était qu'une lecture du code, jamais vérifiée sur l'app.
//
//  CE QUE CE MODULE ENGENDRE. Un geste de la famille `lesung` par porte de
//  lecture du registre, dérivé du registre lui-même (une porte « L » neuve
//  reçoit son geste sans que personne y pense), placé le soir du LESE_TAG sur
//  le monde que la journée a bâti. Le geste porte `lesung: true`, la porte
//  dans `tor`, ses arguments dans `eingabe.lesung` (la table REZEPTE
//  ci-dessous, position par position ; sans recette : aucun argument), et ne
//  nomme AUCUN contrôle : c'est le juge qui les nommera s'il trouve un défaut.
//
//  CE QUE LE BANC EN FAIT (banc/spieler.mjs `lesungSpielen`, banc/pruefer.mjs
//  `lesungPruefen`) : il APPELLE la porte, mesure l'écart du monde (magasin,
//  avis, journal) et la valeur rendue, puis rend le monde d'avant.
//    · rien d'écrit, une valeur : PASS, aucun contrôle nommé → le registre
//      range les onze cases « ohne Objekt » en citant la ligne (règle 4 de
//      register-spalten.mjs) : mesuré, et sans objet ;
//    · un écart : FAIL, les onze contrôles NOMMÉS FAIL avec les clefs écrites
//      → rouge nommé (« L » est faux) ;
//    · aucune valeur (exception, refus) : les onze NOMMÉS NICHT_SPIELBAR avec
//      le motif → BLOCKED nommé, jamais un « ohne Objekt » emprunté.
//
//  L'acteur est le Master (Administrator) : une lecture n'a pas de garde à
//  juger (« ohne L »), et le Master atteint chaque vue. Une porte de lecture
//  qui refuserait le Master le DIT par son refus, nommé.
// ============================================================
/** Le 02.12 : la veille de la clôture de novembre, le monde porte deux semaines d'histoire. */
export const LESE_TAG = "2026-12-02";
/** Le soir du jour : le monde porte tout ce que la journée a écrit. */
export const LESE_UHR = `${LESE_TAG}T23:50`;
export const LESE_FAMILIE = "lesung";
export const LESE_AKTEUR = Object.freeze({ profil: "master", konto: "p-rolle-master" });

const WHO = { art: "dispo", drole: "master" };
const erste = ($aus, feld, wo = undefined, args = undefined, pfad = undefined) =>
  ({ $aus, ...(args ? { args } : {}), ...(pfad ? { pfad } : {}), ...(wo ? { wo } : {}), ...(feld ? { feld } : {}) });

/** Une recette qui VISE un acte : `wirkung` le nomme, `profil` change l'acteur
 *  quand la porte garde l'acte pour un rôle (le Master n'y est pas). */
const wirkt = (wirkung, lesung, profil = null) => ({ wirkung, lesung, ...(profil ? { profil } : {}) });
/** L'abonnement push de la démo vit HORS du magasin (une Map du module) : son
 *  témoin est la lecture `hatPushSubscription`, relue avant et après l'appel ;
 *  l'amont le pose, le ménage le retire (le magasin, lui, est rendu par le banc). */
const PUSH = "https://push.lauf4.invalid/lesung";
/** Un LN que `akzeptieren` reçoit (ablage.js:1559-1572) : papier rendu, chantier et période posés. */
const LN_PRUEFBAR = Object.freeze({ $aus: "dokumentAblage.liste", wo: { "rueckgabe.dateiId": "*", baustelle: "*", "zeitraum.von": "*" }, feld: "id" });
/** Une remise au dépôt, pas encore répondue : l'objet de la correction d'Annahme. */
const UEBERGABE = Object.freeze({ $aus: "materialRepository.uebersicht", pfad: "bewegungen", wo: { typ: "ausgabe", uebergabeArt: "depot", annahme: null }, feld: "id" });
/** Les Schichten du chat ne se lisent par AUCUNE porte : l'écran les dérive
 *  de `data` (chat/logic.js `maBaustellen`, ids `s_<semaine>_b<bloc>_t<jour>`).
 *  Un id inventé ferait passer l'identité du backend KV (chat/repository.js:596)
 *  pour une lecture mesurée : la recette le dit, et la lecture est MONDE. */
const CHAT_SCHICHT = Object.freeze({ $monde: "aucune porte de lecture ne liste les Schichten du chat (l'écran les dérive de data par chat/logic.js maBaustellen) : pas d'id de Schicht au monde, on n'en invente pas" });
const PUSH_ZEUGE = Object.freeze({ zeugen: [{ $aus: "notificationsRepository.hatPushSubscription", args: [PUSH] }] });
const PUSH_ABO = Object.freeze({ tor: "notificationsRepository.savePushSubscription", lesung: [{ endpoint: PUSH, keys: {} }, "LAUF 4"] });
const PUSH_WEG = Object.freeze({ tor: "notificationsRepository.deletePushSubscription", lesung: [PUSH] });

/**
 * Les arguments de chaque porte de lecture, position par position. Une porte
 * absente se joue SANS argument. Chaque recette dit ce que l'écran passe ;
 * une valeur du monde se LIT par `erste(porte, champ)` (voir aufrufer.mjs,
 * `lesungArgumente`), jamais ne se devine.
 */
export const REZEPTE = Object.freeze({
  "abschlussRepository.fuerMonat": ["{{monat}}"],
  "abschlussRepository.istGeschlossen": ["{{monat}}"],
  // « Diese Tuer schreibt nie allein » (abwesenheit/repository.js:69) : la
  //  décision se calcule ici, l'écran écrit par le crayon qu'il passe. Le banc
  //  passe un crayon qui n'écrit rien (`$schreiber`) et une VRAIE décision.
  "abwesenheitTor.entscheiden": [{ id: erste("abwesenheitTor.liste", "id", { status: "!abgelehnt" }), status: "abgelehnt", grund: "LAUF 4 · mesure de la lecture", schreibe: { $schreiber: true } }],
  "nachfassenRepository.letzterRegard": ["antrag", erste("nachfassenRepository.liste", "refId", { art: "antrag" })],
  "nachfassenRepository.regardJe": ["antrag"],
  "bestaetigungRepository.list": ["{{tag}}"],
  "rueckRepository.uebersicht": ["{{tag}}"],
  "chatRepository.bilanz": [erste("chatRepository.meineAbteilungsFaeden", "id", undefined, [{ name: "{{akteur.name}}" }]), "{{akteur.name}}"],
  "chatRepository.direktOeffnen": [{ schichtId: CHAT_SCHICHT, michName: "{{akteur.name}}", partnerName: "{{ma:m03.name}}" }],
  "chatRepository.meineAbteilungsFaeden": [{ name: "{{akteur.name}}" }],
  "chatRepository.nachrichten": [erste("chatRepository.meineAbteilungsFaeden", "id", undefined, [{ name: "{{akteur.name}}" }])],
  "chatRepository.schichtKonvId": [{ id: CHAT_SCHICHT }],
  "planungRepository.offeneKonflikte": ["{{woche}}"],
  "planungRepository.praesenzLesen": ["{{woche}}"],
  "planungRepository.readWeek": ["{{woche}}"],
  "dateienRepository.fotoPapierkorb": [null],
  "datencenterRepository.quellen": [{}],
  "dokumentkatalogRepository.am": ["{{uhr}}"],
  "dokumentregisterRepository.fuerWurzel": [erste("dokumentAblage.liste", "wurzel")],
  "dokumentregisterZeigerRepository.zeiger": [null],
  "dokumentationRepository.zusammenstellen": [{ abteilungId: "lohn", art: "tag", datum: "{{tag}}", drole: "master", akteur: "{{akteur.name}}" }],
  "kontrolleRepository.liste": ["{{tag}}"],
  "koordinationRepository.uebersicht": [{ drole: "master", akteur: "{{akteur.name}}" }],
  "kraftstoffRepository.lohnabzuege": ["{{monat}}"],
  "kraftstoffRepository.uebersicht": ["{{ma:m03.id}}"],
  "dokumentAblage.aktuell": [erste("dokumentAblage.liste", "wurzel")],
  "dokumentAblage.fuerAkte": [erste("dokumentAblage.liste", "akte", { akte: "*" })],
  "dokumentAblage.fuerBaustelle": ["{{baustelle:B01}}"],
  "dokumentAblage.kette": [erste("dokumentAblage.liste", "wurzel")],
  "dokumentationRepository.fuerEmpfaenger": [{ $aus: "dokumentationRepository.zusammenstellen", args: [{ abteilungId: "lohn", art: "tag", datum: "{{tag}}", drole: "master", akteur: "{{akteur.name}}" }], ganz: true }, "teamleiter"],
  "kettenRepository.dossierStand": [{ ketteId: erste("kettenRepository.liste", "id") }],
  "kettenRepository.holen": [erste("kettenRepository.liste", "id")],
  "kettenRepository.vorschau": [{ drole: "master" }],
  "lehrenRepository.holen": [erste("lehrenRepository.liste", "id")],
  "lnAnfrageRepository.fuerMitarbeiter": ["{{ma:m03.id}}", "{{ma:m03.name}}"],
  "lnPostfachRepository.fuerKw": ["{{kw}}"],
  "lohnRepository.dokumentSperre": [{ mitarbeiterId: "{{ma:m03.id}}" }],
  "lohnRepository.freigabeSperre": [{ monat: "{{monat}}", mitarbeiterId: "{{ma:m03.id}}" }],
  "lohnRepository.klaerungSperre": [{ monat: "{{monat}}", name: "{{ma:m03.name}}" }],
  "lohnRepository.ohneSatzSperre": [{ mitarbeiterId: "{{ma:m03.id}}", name: "{{ma:m03.name}}" }],
  "lohnSammelRepository.sammelPruefen": [{ monat: "{{monat}}" }],
  "notationRepository.meineStellungnahmen": ["{{ma:m03.id}}"],
  "notationRepository.regelnVerlauf": [10],
  "notificationsRepository.hatPushSubscription": [PUSH],
  "notificationsRepository.list": [WHO],
  "notificationsRepository.meldungenVomTyp": [null],
  "todoRepository.uebersicht": [{ drole: "master", akteur: "{{akteur.name}}" }],
  "funktionenRepository.fiche": ["{{ma:m03.id}}"],

  // ---- LES PORTES À NOM D'ÉCRITURE ----
  //  Le registre les range « L », leur nom dit un acte. Leur recette vise CET
  //  acte (`wirkung`) : si elle écrit, « L » est faux et la ligne est rouge ;
  //  si elle n'écrit rien, rien n'est prouvé (BLOCKED nommé, jamais un
  //  « ohne Objekt »).
  "sonstigeAntraegeRepository.mitarbeiterEntfernt": wirkt("retire les demandes d'un Mitarbeiter parti", [erste("sonstigeAntraegeRepository.uebersicht", "mitarbeiterId", { status: "beantragt" }, undefined, "antraege"), "{{akteur.name}}"]),
  "sonstigeAntraegeRepository.schichtenAbgleichen": wirkt("aligne les demandes sur les Schichten du plan", [{ akteur: "{{akteur.name}}" }]),
  "sonstigeAntraegeRepository.schichtStorniert": wirkt("fait tomber les demandes d'une Schicht annulée", [{ tag: "{{tag}}", schichtRef: erste("sonstigeAntraegeRepository.uebersicht", "schichtRef", { schichtRef: "*" }, undefined, "antraege") }]),
  "dateienRepository.wiederherstellen": wirkt("rend un fichier archivé", [erste("dateienRepository.statusList", "_key", { status: "archiviert" }), "{{akteur.name}}", "master"]),
  "datencenterRepository.bearbStatusSetzen": wirkt("pose le statut de traitement d'un document", [erste("datencenterRepository.bearbStatusList", "_key"), "erledigt", "{{akteur.name}}", "master", "LAUF 4 · mesure de la lecture"]),
  "datencenterRepository.dokumentSetzen": wirkt("change la fiche d'un document du Datencenter", [erste("dokumentAblage.liste", "id"), { kategorie: "sonstiges" }, "{{akteur.name}}", "master"]),
  "fahrgemeinschaftenRepository.fahrerWechseln": wirkt("change le conducteur d'une Fahrgemeinschaft", [erste("fahrgemeinschaftenRepository.liste", "id", { "mitfahrer.1.maId": "*" }), { fahrerId: erste("fahrgemeinschaftenRepository.liste", "mitfahrer.0.maId", { "mitfahrer.1.maId": "*" }), fahrerName: erste("fahrgemeinschaftenRepository.liste", "mitfahrer.0.name", { "mitfahrer.1.maId": "*" }) }, "LAUF 4 · mesure de la lecture", "{{akteur.name}}"]),
  // Aucune Fassung n'est acceptée au monde du 02.12 : l'amont l'accepte
  //  (`akzeptieren`, la porte que l'écran appelle avant), puis on mesure le retrait.
  "dokumentAblage.akzeptanzZuruecknehmen": { ...wirkt("retire l'acceptation d'un document", [LN_PRUEFBAR, { von: "{{akteur.name}}", grund: "LAUF 4 · mesure de la lecture" }]),
    vorlauf: [{ tor: "dokumentAblage.akzeptieren", lesung: [LN_PRUEFBAR, { von: "{{akteur.name}}", grund: "LAUF 4 · amont de la mesure" }] }] },
  "lohnSammelRepository.sammelZuruecknehmen": wirkt("retire une validation de paie groupée", [{ monat: "{{monat}}", kandidaten: [], grund: "LAUF 4 · mesure de la lecture", akteur: "{{akteur.name}}", drole: "master" }]),
  // Aucune Übergabe n'est encore répondue au 02.12 : l'amont la confirme
  //  (`uebergabeBestaetigen`, le geste du salarié), puis on mesure la correction.
  "materialRepository.annahmeKorrigieren": { ...wirkt("corrige une réception de matériel", [UEBERGABE, { annahme: "teilweise", mengeErhalten: 1, grund: "LAUF 4 · mesure de la lecture" }, "{{akteur.name}}", { rolle: "material" }], "material"),
    vorlauf: [{ tor: "materialRepository.uebergabeBestaetigen", lesung: [UEBERGABE, "{{akteur.name}}", { annahme: "voll" }] }] },
  "notificationsRepository.ablehnen": wirkt("refuse un avis", [WHO, erste("notificationsRepository.list", "id", undefined, [WHO]), "LAUF 4 · mesure de la lecture"]),
  "notificationsRepository.bestaetigen": wirkt("confirme un avis", [WHO, erste("notificationsRepository.list", "id", undefined, [WHO])]),
  "notificationsRepository.deletePushSubscription": { ...wirkt("retire un abonnement push", [PUSH]), ...PUSH_ZEUGE, vorlauf: [PUSH_ABO] },
  "notificationsRepository.markGelesen": wirkt("marque un avis lu", [WHO, erste("notificationsRepository.list", "id", { gelesen_am: null }, [WHO])]),
  "notificationsRepository.markUngelesen": wirkt("marque un avis non lu", [WHO, erste("notificationsRepository.list", "id", { gelesen_am: "*" }, [WHO]), { grund: "LAUF 4 · mesure de la lecture" }]),
  "notificationsRepository.mitarbeiterEntfernt": wirkt("retire les avis d'un Mitarbeiter parti", ["{{ma:m03.id}}"]),
  "notificationsRepository.pushGeraetAbgleichen": { ...wirkt("aligne l'appareil push (avec le consentement, comme l'écran l'appelle)", [{ endpoint: PUSH, keys: {} }, "LAUF 4", { einwilligung: true }]), ...PUSH_ZEUGE, nachher: [PUSH_WEG] },
  "notificationsRepository.pushProbeAnfordern": { ...wirkt("demande un push d'essai au serveur", [PUSH, "LAUF 4", "mesure de la lecture"]), ...PUSH_ZEUGE, vorlauf: [PUSH_ABO], nachher: [PUSH_WEG] },
  // Aucun avis n'est quittancé au 02.12 : l'amont le quittance (`bestaetigen`).
  "notificationsRepository.quittungZuruecknehmen": { ...wirkt("retire une quittance d'avis", [WHO, erste("notificationsRepository.list", "id", undefined, [WHO]), { grund: "LAUF 4 · mesure de la lecture" }]),
    vorlauf: [{ tor: "notificationsRepository.bestaetigen", lesung: [WHO, erste("notificationsRepository.list", "id", undefined, [WHO])] }] },
  "notificationsRepository.raeumeAuf": wirkt("retire les avis d'un préfixe qui ne sont plus voulus", [{ praefix: "fz-zuordnung:", typen: [], sollIds: [] }]),
  "notificationsRepository.savePushSubscription": { ...wirkt("enregistre un abonnement push", [{ endpoint: PUSH, keys: {} }, "LAUF 4"]), ...PUSH_ZEUGE, nachher: [PUSH_WEG] },
  "todoRepository.todoLoeschen": wirkt("supprime une tâche", [erste("todoRepository.uebersicht", "id", undefined, undefined, "todos"), "LAUF 4 · mesure de la lecture"]),
  "todoRepository.todoNachricht": wirkt("écrit un message sur une tâche", [{ id: erste("todoRepository.uebersicht", "id", undefined, undefined, "todos"), text: "LAUF 4 · mesure de la lecture", wer: "{{akteur.name}}", rolle: "master" }]),
  "todoRepository.todoOrganisation": wirkt("propose l'organisation d'une tâche", [{ id: erste("todoRepository.uebersicht", "id", { status: "!erledigt" }, undefined, "todos"), organisationDeadline: "{{tag}}", wer: "{{akteur.name}}", rolle: "master" }]),
  "todoRepository.todoSpeichern": wirkt("enregistre une tâche", [{ titel: "LAUF 4 · mesure de la lecture", besitzerRolle: "lohn", akteur: "{{akteur.name}}", wer: "{{akteur.name}}", rolle: "master" }]),
  "todoRepository.todoStatus": wirkt("change le statut d'une tâche", [{ id: erste("todoRepository.uebersicht", "id", { status: "!in_arbeit" }, undefined, "todos"), status: "in_arbeit", wer: "{{akteur.name}}", rolle: "master" }]),
  "todoRepository.vorschlagUebernehmen": wirkt("reprend une proposition en tâche", [{ titel: "LAUF 4 · mesure de la lecture", besitzerRolle: "lohn", akteur: "{{akteur.name}}", wer: "{{akteur.name}}", rolle: "master" }]),
});

/** La recette d'une porte : { lesung, wirkung?, profil? } ; sans recette, aucun argument. */
export function rezeptVon(porte) {
  const r = REZEPTE[porte];
  if (!r) return { lesung: [] };
  return Array.isArray(r) ? { lesung: r } : r;
}

/** Les gestes de lecture, un par porte « L » du registre, tous au LESE_TAG. */
export function lesungGesten(sweep, { tag = LESE_TAG, uhr = LESE_UHR } = {}) {
  const tore = sweep.tore.filter((t) => !t.schreibend).slice().sort((a, b) => a.porte.localeCompare(b.porte));
  return tore.map((t) => ({
    id: `${tag}|${rezeptVon(t.porte).profil || LESE_AKTEUR.profil}|${LESE_FAMILIE}|${t.porte}#kontrolle`,
    tag, uhr,
    akteur: rezeptVon(t.porte).profil ? { profil: rezeptVon(t.porte).profil, konto: `p-rolle-${rezeptVon(t.porte).profil}` } : { ...LESE_AKTEUR },
    quelle: "kontrolle",
    herkunft: `scripts/v10/lauf4/lesungen.mjs (porte « L » de src/diagnose/gate-sweep.json#${t.porte}, ${t.datei}:${t.zeile})`,
    tor: t.porte,
    torOrt: `${t.datei}:${t.zeile}`,
    lesung: true,
    eingabe: JSON.parse(JSON.stringify((({ profil, ...r }) => r)(rezeptVon(t.porte)))),
    erwartet: { ergebnis: "ok" },
    lesen: [],
    kontrollen: [],
    pruefungen: [],
    deckt: [`tor:${t.porte}`],
    banc: { spielbar: true },
    ecran: { spielbar: false, motif: "porte de lecture : la mesure (rien d'écrit, une valeur rendue) se prend au banc sur le magasin entier ; l'écran ne voit ni le magasin ni le journal" },
    text: `Le Master appelle la porte de lecture « ${t.porte} » sur le monde du soir : elle doit rendre une valeur sans rien écrire`,
  }));
}
