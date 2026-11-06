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

/** L'abonnement push de la démo vit HORS du magasin (une Map du module) :
 *  la lecture `hatPushSubscription` le cherche par cet endpoint. */
const PUSH = "https://push.lauf4.invalid/lesung";
/** Les Schichten du chat ne se lisent par AUCUNE porte : l'écran les dérive
 *  de `data` (chat/logic.js `maBaustellen`, ids `s_<semaine>_b<bloc>_t<jour>`).
 *  Un id inventé ferait passer l'identité du backend KV (chat/repository.js:596)
 *  pour une lecture mesurée : la recette le dit, et la lecture est MONDE. */
const CHAT_SCHICHT = Object.freeze({ $monde: "aucune porte de lecture ne liste les Schichten du chat (l'écran les dérive de data par chat/logic.js maBaustellen) : pas d'id de Schicht au monde, on n'en invente pas" });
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
  //  05.11.2026 (croisement S1 × L1) : les vingt-six portes que le registre
  //  rangeait « L » sous un nom d'acte (sonstigeAntraege*, dateien.wiederherstellen,
  //  datencenter.*Setzen, fahrerWechseln, akzeptanzZuruecknehmen,
  //  annahmeKorrigieren, notifications.*, todo.*) et chatRepository.direktOeffnen
  //  sont MESURÉES écrivantes par la coque d'écriture du Gate Sweep (lot L1) et
  //  portent leur fiche FAKTEN (kontrollen.mjs) : une porte écrivante se joue par
  //  sa fiche, pas par une recette de lecture. Le registre ne les range plus « L »,
  //  elles n'ont donc plus de geste `lesung`. Le juge des noms d'écriture
  //  (`wirkung`, `vorlauf`, `nachher`, `zeugen`) reste en place pour une porte
  //  « L » neuve qui porterait un nom d'acte.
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
