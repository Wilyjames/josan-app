// ============================================================
//  28.08 · DÉFAUT n°370 — LA SERRURE DE LA PAIE NOMMAIT HUIT CLÉS,
//  ET LE TAUX HORAIRE VIVAIT DANS UNE NEUVIÈME.
//
//  MESURÉ EN PRODUCTION LE 28.08, par les deux portes, avec le compte
//  `p-rolle-verwaltung` (rôle `verwaltung`, donc SANS `lohn.select`) :
//
//      GET /rest/v1/app_state?key=eq.app:stammdaten
//        → 1 ligne, 13 921 signes, dont `loehne` (12 taux horaires),
//          `zuschlaege` (2 clés) et `funktionsZusaetze`.
//
//  La serrure du 13.08 (migration 20260813120000) nomme `state:lohn%` plus
//  cinq clés ; `app:stammdaten` n'en fait pas partie.
//
//  CE QUI A FAIT RECULER LE 27.08, et pourquoi ce n'était pas la bonne
//  mesure : le constat comptait 109 usages de `sd.loehne` dans `src/` et
//  en concluait « chantier de modèle de données ». Or ces 109 usages
//  lisent un objet DÉJÀ CONSTRUIT — ils n'ont pas à changer. Ce qui
//  change, ce sont les POINTS DE PASSAGE vers le magasin : cinq lectures
//  et trois écritures, et elles vivent ici.
//
//  LA RÈGLE, en une phrase : les trois champs de paie vivent dans
//  `state:lohnsaetze` ; les lectures les re-fusionnent AVANT `normSd`,
//  les écritures les en re-séparent. Le reste du code ne voit rien.
//
//  ⚠ CE QUE CE MODULE NE SUFFIT PAS À FAIRE, mesuré le 28.08 (défaut
//  n°388) : ranger la paie du bon côté de la serrure ne sert à rien tant
//  que la serrure ne tient pas. Une policy fantôme `authenticated_all`
//  (`for all to authenticated using (true)`), absente de toute migration
//  du dépôt, était PERMISSIVE sur `app_state` : Postgres unit les policies
//  permissives par un OU, et celle-ci disait oui à tout. Le rangement
//  n'a de valeur qu'une fois n°388 clos — c'est écrit ici pour que
//  personne ne relise ce fichier en croyant que la clé neuve protégeait
//  quoi que ce soit par elle-même.
//
//  LES QUATRE GARDE-FOUS, chacun payé par un piège mesuré :
//
//  ① QUI ÉCRIT LA CLÉ DE PAIE. Le rôle `lohn` RÈGLE les taux (écran
//     Stundenlöhne) sans avoir l'écran Stammdaten ; le rôle `verwaltung`
//     a l'inverse — il édite les Stammdaten et n'a AUCUN droit sur la
//     paie. Si `verwaltung` écrivait la clé neuve, la base refuserait
//     (même policy en écriture) et TOUTE sa sauvegarde échouerait :
//     une panne à la place d'une faille. La permission se lit donc à la
//     source, `DISPO_ALLOW[drole]` — la même liste que l'écran — et
//     quand elle manque, la clé n'est PAS TOUCHÉE. On ne peut pas abîmer
//     ce qu'on n'écrit pas.
//
//  ② ON NE DÉPOSE JAMAIS LE BLOB AVANT D'AVOIR POSÉ LES TAUX. Si
//     l'écriture de `state:lohnsaetze` casse, l'erreur remonte et
//     `app:stammdaten` n'est pas écrit du tout. Sans cet ordre, une
//     écriture à moitié réussie retirerait les taux du blob sans les
//     avoir posés ailleurs : la disparition silencieuse d'un salaire.
//
//  ③ LE REPLI, tant que la migration de données n'a pas couru : la clé
//     neuve fait foi quand elle existe, le blob sert de repli quand elle
//     est absente. Un déploiement en avance sur la migration ne fait donc
//     PERDRE aucun taux à personne.
//
//  ④ `baustelleCascade` réécrit le blob ENTIER à partir d'une lecture.
//     S'il lisait un objet FUSIONNÉ et le réécrivait tel quel, il
//     REMETTRAIT les taux dans `app:stammdaten` et rouvrirait la faille
//     en silence. C'est pourquoi `ohneLohnTeil` est exporté et appliqué
//     là-bas aussi : la porte du blob ne laisse plus passer ces champs,
//     quel que soit l'appelant.
// ============================================================
import { sGet, schreibAbsichtMerken, DEMO, dualSchreiben, zeilenZuerst, KOLLISION_MELDUNG } from "./storage.js"; import { andereProfile } from "./lohnKontoProfile.js";
import { logEreignis, verlaufAkteur, akteurWirdErwartet, aufAkteur } from "./verlauf.js";
import { ansichtenVon, istProfil, darfDokumentRegel, darfSchreiben, schreibRechteAktuell, fichenServerLesbar } from "./roles.js";   // J-LOHN-BLOCK : le droit d'ÉCRIRE la paie (voir en fin de fichier)
// 28.09.2026 (F3) — LE CABLAGE VERS LES TABLES, DERRIERE LE DRAPEAU.
// Ce fichier est le point de passage UNIQUE des deux clés (son en-tête le dit
// depuis le n°370) : c'est donc ici, et nulle part ailleurs, que la lecture
// choisit sa source et que l'écriture pose son miroir. `backendFuer` pour
// lire, `dualSchreiben` pour écrire — le même couple que chat, kraftstoff,
// ln et notifications.
import { backendFuer, schalterAn } from "../data/backendFlag.js"; import { normSd } from "./lohn.js"; import { hatRecht } from "./rechte.js"; import { DATEV_PNR_RECHT, LOHN_WRITE_SERVER } from "./datevPersonalnr.js"; import { liveRollen, ROLLE_ZU_DROLE, rechtOderStandard } from "./rechteSpeicher.js"; import { abgleichBeimLesen } from "../data/quellenRegister.js"; import { abgleichZaehlen, abgleichListeZaehlen, lohnAbweichungsArt, abgleichBilanz } from "../data/abgleichBilanz.js";   // 26.10.2026 · S01/S02
import { stammdatenTeilen, lohnsaetzeTeilen,
  stammdatenSatzSchreiben, ficheGleich, fichenZeilenLesen, fichenSchreiben, bueroZeilenNachziehen,
  lohnZeilenLesen, lohnSchreiben, satzGerundet, lohnsatzQuelle, funktionszusatzQuelle }
  from "../data/repositories/stammdatenTabellen.js";
// 01.10.2026 (F3, update 14) — l'écriture ligne par ligne et la désignation
// de la ligne que le refus nommera. Module pur côté diff, injectable côté
// réseau : ce fichier reste le seul à décider du chemin.
import { stammdatenUnterschied, maZeileNennen, zeilenZuerstSchreiben }
  from "./stammdatenZeilen.js";
// 14.10.2026 — LA MÉMOIRE DES REFUS DE DROIT APPARTIENT À LA SESSION, pas à
// ce module. Les deux drapeaux vivaient ici ; sur un appareil partagé, celui
// du salarié survivait à son départ et fermait les lignes `mitarbeiter` à la
// Verwaltung qui entrait ensuite, jusqu'au prochain rechargement. Le souvenir
// est donc tenu là où `AuthGate.jsx` peut le vider au changement de compte —
// un module sans aucun import, que l'écran de connexion joint pour rien.
import { rechtVerweigertMerken, rechtWiederFragen, nichtJetzt, rueckschlagMerken as rueckschlagRoh, erfolgMerken, rechteGeaendert, istNetzAusfall } from "./recht-gedaechtnis.js"; import { rechteAbonnieren, rechteTabelle } from "./rechteSpeicher.js";   // FAUTE-A2-droits-05 (13.11.2026) : (a) une panne réseau ne compte plus vers le 7e refus (le serveur n'a rien refusé) ; (b) un refus de DROIT tombe quand la table des droits CHANGE pour de vrai (rechte_setzen en direct) — une relecture à l'identique n'oublie rien. Banc : src/__tests__/m2-a2-droits/a2-droits-05-panne-und-rechtewechsel.test.js. Lignes remplacées en place (registre des liens).
import { RECHT_FICHEN, RECHT_LOHN } from "./recht-gedaechtnis.js"; const rueckschlagMerken = (bereich, e) => rueckschlagRoh(bereich, Date.now(), { netz: istNetzAusfall((e && e.cause) || e) || istNetzAusfall(e) }); const rechteSignatur = () => { const t = rechteTabelle(); return t ? [...t].map(([p, s]) => p + ":" + [...s].sort().join(",")).sort().join("|") : null; }; let letzteRechteSignatur = rechteSignatur(); rechteAbonnieren(() => { const s = rechteSignatur(); if (s === null) { letzteRechteSignatur = null; return; } if (letzteRechteSignatur !== null && s !== letzteRechteSignatur) rechteGeaendert(); letzteRechteSignatur = s; });

export const STAMMDATEN_KEY = "app:stammdaten";
/** `state:lohn…` : la serrure du 13.08 la couvre par son LIKE, dès sa naissance. */
export const LOHNSAETZE_KEY = "state:lohnsaetze";

/** Les champs de `app:stammdaten` qui sont de la PAIE. `dispoPin` et
 *  `chefTel` vivent dans le même blob et posent une question voisine mais
 *  DISTINCTE (ce ne sont pas des salaires) : ils restent où ils sont, et
 *  sont nommés ici pour ne pas être oubliés.
 *
 *  05.09.2026 · BEFUND LNS-005 — `vma` ENTRE ICI, avec les règles de Zuschlag.
 *  Le régime du Verpflegungsmehraufwand (`{modus, satz, schwelle, gueltigAb}`)
 *  décide si 14,00 € par jour se VERSENT ou s'impriment seulement : c'est un
 *  réglage de PAIE, au même titre qu'un pourcentage de Zuschlag, et il vit
 *  donc derrière la MÊME serrure — `state:lohnsaetze`, permission
 *  `lohnsatz.select`, écriture réservée aux profils qui règlent les taux
 *  (garde-fou ①, `darfLohnsaetze`). Le laisser dans le blob `app:stammdaten`
 *  aurait donné au rôle `verwaltung` — qui édite les Stammdaten et n'a AUCUN
 *  droit sur la paie — le pouvoir d'ouvrir un versement. */
export const LOHN_FELDER = ["loehne", "zuschlaege", "funktionsZusaetze", "vma"];

/** La part PAIE d'un objet Stammdaten — seulement les champs présents. */
export function lohnTeil(sd) {
  const out = {};
  for (const f of LOHN_FELDER) if (sd && sd[f] != null) out[f] = sd[f];
  return out;
}

/** Le même objet, sans sa part paie. La porte du blob. */
export function ohneLohnTeil(sd) {
  if (sd == null) return sd;
  const out = { ...sd };
  for (const f of LOHN_FELDER) delete out[f];
  return out;
}

/** Fusion pour la LECTURE : la clé de paie fait foi ; le blob est le repli
 *  tant que la migration de données n'a pas couru (garde-fou ③).
 *
 *  03.09.2026 (Q15) — ELLE NE CONNAÎT PAS LE PROFIL, ET C'EST TENU. La
 *  question « la fusion doit-elle refuser les taux à qui n'y a pas droit ? »
 *  est tranchée NON : `20260903091000_q15_lohnsatz_select.sql` a donné à
 *  `state:lohnsaetze` sa permission à elle (`lohnsatz.select`, aux trois
 *  métiers de la paie), donc la RLS rend zéro ligne à qui n'y a pas droit et
 *  `ls` arrive à `null` — il n'y a rien à recopier. Un garde posé ICI
 *  couperait au contraire pour TOUT LE MONDE : `stammdatenLesen` part d'un
 *  `useEffect` fermé sur `[]` (App.jsx l.623) quand `session` vaut encore
 *  `null` (l.375), et la première sauvegarde du Lohnmanager déposerait alors
 *  `lohnTeil({}) === {}` sur la clé — la disparition silencieuse d'un salaire
 *  que le garde-fou ② existe pour empêcher. Mesuré au banc
 *  `src/__tests__/agenten-rollen-lohnsaetze-am-netz.test.js` (③). */
export function verschmelzen(sd, ls) {
  if (sd == null && ls == null) return null;
  const out = { ...(sd || {}) };
  for (const f of LOHN_FELDER) if (ls && ls[f] != null) out[f] = ls[f];
  return out;
}

/** Ce rôle peut-il LIRE les taux ? QCM R1 (Inhaber 30.10.2026) : « lecture et saisie par des droits propres, donnés à ceux qui les ont
 *  aujourd'hui sauf QM (⚠ retrait) ». Plus le menu « loehne » : le droit `lohn.saetze_lesen`, celui que la RLS de state:lohnsaetze juge déjà (20261027040600). */
export function darfLohnsaetze(drole) {
  // R06 (02.09.2026, agents) : seul un VRAI profil répond (`DISPO_ALLOW["constructor"]` levait dans la serrure de la paie).
  if (!istProfil(drole)) return false; if (andereProfile(drole).some((d) => darfLohnsaetze(d))) return true;   // HOTFIX 24.11 : tous les profils du compte
  return rechtOderStandard("lohn.saetze_lesen", drole, ["master", "chefin", "lohn"]);   // repli sans table lue : les porteurs d'aujourd'hui, sans QM
}
/** QCM R1 : SAISIR les taux = le droit propre `lohn.saetze_pflegen` (20261031137000), en plus de les lire. */ export const darfLohnsaetzePflegen = (drole) => darfLohnsaetze(drole) && hatRecht("lohn.saetze_pflegen", drole);

// Ce que CETTE page a lu en dernier pour la clé de paie. Sert à re-fusionner
// quand c'est `app:stammdaten` qui bouge (temps réel) sans que les taux aient
// changé : sinon un écho du blob ferait « disparaître » les taux à l'écran.
let letzteLohnsaetze = null;
export const gemerkteLohnsaetze = () => letzteLohnsaetze;
export function lohnsaetzeMerken(ls) { letzteLohnsaetze = ls; return ls; }

// Ce que CETTE page croit être DANS le magasin pour le blob — le blob BRUT,
// tel qu'il a été lu ou tel qu'elle vient de l'écrire, jamais une version
// retouchée. Sert à ne pas redéposer un blob que personne n'a changé (n°429).
// Pourquoi le blob BRUT et pas `ohneLohnTeil` de lui : tant que la migration
// de données n'a pas couru, le blob porte ENCORE des taux (garde-fou ③) ; en
// comparant au brut, la première sauvegarde le trouve différent, l'écrit
// nettoyé, et ce n'est qu'ENSUITE que les écritures s'élident. La serrure du
// n°370 se referme donc toujours d'elle-même, avant toute économie.
let letzterBlob = null;
export const gemerkterBlob = () => letzterBlob;
/** Uniquement pour les bancs : repartir d'une page neuve — donc sans AUCUNE
 *  des deux mémoires, sinon la page « neuve » se souviendrait du blob. */
export function lohnsaetzeVergessen() { letzteLohnsaetze = null; letzterBlob = null; }

/** Lecture de la clé de paie seule (et mémorisation). */
export async function lohnsaetzeLesen() {
  return lohnsaetzeMerken(saetzeLesbar() ? await sGet(LOHNSAETZE_KEY, null) : null);   // EXT-02b STAT-L : sans `lohn.saetze_lesen`, pas de demande (le serveur refusait)
}

// ============================================================
//  28.09.2026 · F3 — LES DEUX LEVIERS DE LECTURE.
//
//  `app:stammdaten` relève du domaine `verwaltung`, `state:lohnsaetze` du
//  domaine `lohn` : ce sont les deux noms que les migrations du 12.09 posent
//  elles-mêmes à `kv` dans `app_config.read_from`
//  (`20260912170000` pour `lohn`, `20260912210000` pour `verwaltung`). On
//  reprend ces noms-là, sans en inventer un troisième.
//
//  DEFAUT PAR DEFAUT : `kv`. `backendFuer` rend `kv` dès que la carte
//  d'équipe est absente, illisible ou muette (backendFlag.js l.96), et la
//  démo ne sort jamais de la mémoire.
// ============================================================
export function stammdatenBackend() {
  if (DEMO) return "kv";
  return backendFuer("verwaltung");
}
export function lohnBackend() {
  if (DEMO) return "kv";
  return backendFuer("lohn");
}

/** LA LECTURE des Stammdaten complètes — blob + paie, fusionnés.
 *  Rend `null` comme avant quand il n'y a rien : les appelants s'appuient
 *  dessus (`normSd(null)`, `sdRoh || {mitarbeiter:[]}`).
 *
 *  28.09.2026 (F3) — EN MODE `tables`, LES LIGNES PASSENT PAR-DESSUS LE BLOB,
 *  elles ne le remplacent pas encore. Le blob est lu de toute façon : il est
 *  le seul à porter `personalnr`, `vertrag`, `steuerklasse` et `sprache`, que
 *  la table `mitarbeiter` n'a pas de colonne pour recevoir, et le seul à dire
 *  quels champs le magasin portait VRAIMENT (une colonne `not null` ne sait
 *  pas dire « absent »). Un échec de la lecture des lignes ne prive donc
 *  personne de ses Stammdaten : il est journalisé et le blob fait foi — le
 *  contraire d'un écran vide, qui est ce que la purge du 24.07 a coûté. */
export async function stammdatenLesen() {
  const [sd, ls] = await Promise.all([sGet(STAMMDATEN_KEY, null), lohnsaetzeLesen()]);
  letzterBlob = sd;                    // n°429 : ce que le magasin porte, brut
  const sdTab = stammdatenBackend() === "tables";
  const lsTab = lohnBackend() === "tables";
  if (!sdTab && !lsTab) return verschmelzen(sd, ls);
  // 10.10.2026 · Wortlaut 532, domaine 3 : en mode `tables`, la fiche s'écrit
  // dans sa ligne D'ABORD et le bloc suit en copie, dans le même geste. Un
  // bloc qui diffère de ses lignes a donc été écrit HORS de ce chemin (un
  // outil, une page d'avant la bascule, une restauration) : il gagne, et
  // retourne aux lignes (`fichenAbgleichen`). L'écran lit donc le bloc, qui
  // est alors aussi ce que portent les lignes. (Même règle que le planning,
  // `tabellenAbgleichen` : sans horloge, l'heure du bloc est celle d'un
  // navigateur.) L'ancienne surcouche (29.09) montrait une ligne en retard
  // par-dessus un bloc à jour. Les fiches se lisent par leur propre fonction
  // serveur, indépendamment des taux : `stammdatenSatzLesen` lit des colonnes
  // que les droits de colonne de `mitarbeiter` ne donnent pas.
  if (sdTab && sd) await fichenAbgleichen(sd, abgleichBeimLesen("verwaltung"));   // 26.10.2026 · S02 : rapprochement NOMMÉ, coupable par domaine au registre (quellenRegister.js)
  // 10.10.2026 · Wortlaut 532 — les Stundenlöhne : même règle que les fiches.
  // Le taux s'écrit dans sa ligne d'abord, le bloc suit dans le même geste ;
  // un bloc qui diffère de ses lignes gagne et y retourne (`lohnAbgleichen`).
  // L'ancienne surcouche (« la ligne fait foi », `tabellenNieBefuellt` pour ne
  // pas vider l'écran sur une table jamais remplie) n'a plus d'objet : le bloc
  // est ce que l'écran lit.
  if (lsTab && ls) await lohnAbgleichen(ls, abgleichBeimLesen("lohn"));
  return verschmelzen(sd, ls);
}

/** 01.10.2026 · F3, MESURE DU 01.10 SUR LE STAGING — UNE TABLE VIDE N'EST PAS
 *  UNE PAIE A ZERO.
 *
 *  LE FAIT, mesuré : `lohn_stundensaetze` et `lohn_funktionszusaetze` portent
 *  ZERO ligne sur le staging, et AUCUNE fonction `uebernahme_lohnsaetze()`
 *  n'existe dans le dépôt — les vingt-huit `uebernahme_*` ne couvrent pas la
 *  paie. Or `lohnsaetzeTeilen(ls).rest` RETIRE du blob tout ce qu'une ligne
 *  devrait porter : recoller ce reste avec un jeu de lignes vide ne rend pas
 *  « les taux d'avant », il rend `loehne: {}`. Poser
 *  `read_from.lohn = tables` aujourd'hui effacerait donc TOUS les taux de
 *  l'écran — sans une erreur, sans une ligne de journal, et le Lohn-Manager
 *  les réécrirait à partir du vide.
 *
 *  C'EST LE MEME DEFAUT QUE `null` CONTRE `[]`, vu depuis la base : « jamais
 *  déversé » et « déversé, et il n'y a rien » sont deux faits distincts, et
 *  une table vide ne sait pas dire lequel. Tant que le déversement de la paie
 *  n'existe pas, on tranche du côté qui ne détruit rien : le blob fait foi,
 *  et le manque se DIT, comme l'échec de lecture juste au-dessus le dit déjà.
 *
 *  La règle ne se déclenche QUE sur la contradiction — tables vides pendant
 *  que le blob porte quelque chose. Une maison qui n'a vraiment aucun taux
 *  passe par ici sans rien changer. */
export function tabellenNieBefuellt(satz, ls) {
  const keineZeilen = !(satz && ((satz.loehne && satz.loehne.length)
    || (satz.funktionsZusaetze && satz.funktionsZusaetze.length)));
  if (!keineZeilen) return false;
  const imBlob = (ls && ls.loehne && Object.keys(ls.loehne).length)
    || (ls && ls.funktionsZusaetze && Object.keys(ls.funktionsZusaetze).length);
  if (!imBlob) return false;
  console.warn("[lohnsaetze] die Lohntabellen sind LEER, das KV nicht — "
    + "keine Übernahme ist je gelaufen; das KV gilt, die Sätze bleiben sichtbar.");
  return true;
}

// ============================================================
//  10.10.2026 · WORTLAUT 532 — LES STUNDENLÖHNE D'ABORD, LE BLOC ENSUITE.
// ============================================================

/** Pour le banc : oublie ce refus. Au changement de COMPTE, c'est la porte
 *  `kontoMelden` de `recht-gedaechtnis.js` qui l'oublie, pour les deux
 *  domaines à la fois. */
export function lohnRechtVergessen() { rechtWiederFragen(RECHT_LOHN); }

/** Les taux et Funktionszusätze d'un bloc `state:lohnsaetze`, par clé de ligne. */
function lohnKarte(ls) {
  const { satz } = lohnsaetzeTeilen(ls || {});
  const saetze = new Map(satz.loehne.map((z) => [lohnsatzQuelle(z.ref, z.art, z.funktion), z]));
  const zusaetze = new Map(satz.funktionsZusaetze.map((z) => [funktionszusatzQuelle(z.funktion), z]));
  return { saetze, zusaetze };
}

/** Ce qu'il faut envoyer pour que `ist` devienne `soll` ; chaque élément porte
 *  la valeur actuelle (`alt`, null = aucune). */
function lohnAenderungen(soll, ist) {
  const liste = [];
  for (const [k, z] of soll.saetze) {
    const r = ist.saetze.get(k);
    if (r && satzGerundet(r.satz) === satzGerundet(z.satz)) continue;
    liste.push({ ref: z.ref, art: z.art, funktion: z.funktion || null, satz: z.satz, alt: r ? r.satz : null });
  }
  for (const [k, r] of ist.saetze) if (!soll.saetze.has(k))
    liste.push({ ref: r.ref, art: r.art, funktion: r.funktion || null, satz: null, alt: r.satz });
  for (const [k, z] of soll.zusaetze) {
    const r = ist.zusaetze.get(k);
    if (r && satzGerundet(r.zusatz) === satzGerundet(z.zusatz)) continue;
    liste.push({ zusatz_funktion: z.funktion, zusatz: z.zusatz, alt: r ? r.zusatz : null });
  }
  for (const [k, r] of ist.zusaetze) if (!soll.zusaetze.has(k))
    liste.push({ zusatz_funktion: r.funktion, zusatz: null, alt: r.zusatz });
  return liste;
}

/** LE RATTRAPAGE DE LECTURE des taux : le bloc gagne. Un profil sans droit sur
 *  les barèmes voit des tables vides (RLS) : le serveur refuse l'écriture une
 *  fois, on ne redemande pas. */
async function lohnAbgleichen(ls, schreiben = true) {   // 26.10.2026 · S02 : `schreiben` vient du registre ; chaque cas est compté (abgleichBilanz.js), sans valeur ni nom
  if (nichtJetzt(RECHT_LOHN)) return;
  let ist;
  try { ist = await lohnZeilenLesen(); }
  catch (e) { rueckschlagMerken(RECHT_LOHN, e); abgleichZaehlen("lohn", "lesen_fehlgeschlagen"); console.warn("[lohnsaetze] Tabellen nicht gelesen:", e && e.message); return; }
  const liste = lohnAenderungen(lohnKarte(ls), ist);
  if (!liste.length) { abgleichZaehlen("lohn", "gleich"); return; } abgleichListeZaehlen("lohn", liste, lohnAbweichungsArt); if (!schreiben) { abgleichZaehlen("lohn", "abweichend_ungeschrieben"); return; }
  try {
    await lohnSchreiben(liste); erfolgMerken(RECHT_LOHN); abgleichZaehlen("lohn", "nachgezogen");
    try {
      await logEreignis({ domaene: "lohn", aktion: "lohn_tabellen_nachgezogen", ref: "state:lohnsaetze",
        details: { anzahl: liste.length, grund: "Stundenlöhne ausserhalb der Tabellen geschrieben" } });
    } catch { /* journal best-effort */ }
  } catch (e) { rueckschlagMerken(RECHT_LOHN, e); abgleichZaehlen("lohn", e && e.code === "kein_recht" ? "kein_recht" : "fehlgeschlagen");
    if (e && e.code === "kein_recht") { rechtVerweigertMerken(RECHT_LOHN); return; }
    console.warn("[lohnsaetze] Sätze nicht in die Tabellen nachgezogen — das KV gilt:", e && e.message);
  }
}

/** LES TAUX D'ABORD. Ce que le geste change par rapport à ce que la page a lu
 *  part à la fonction serveur, chaque taux avec la valeur LUE (`alt`) : le
 *  serveur refuse si la ligne dit autre chose (changée entre-temps). */
async function lohnZuerst(altLs, neuLs) {
  const liste = lohnAenderungen(lohnKarte(neuLs), lohnKarte(altLs));
  if (!liste.length) return;
  try { await lohnSchreiben(liste); }
  catch (e) {
    if (e && e.code === "satz_geaendert") { if (await tabelleNachziehen(altLs, neuLs)) return;   // K3-STUNDENLOHN (Nr. 12) : une table EN RETARD sur le KV n'est pas une collision (voir en fin de fichier)
      const k = new Error(KOLLISION_MELDUNG);
      k.kollision = true; k.satz = e.ref || null; k.cause = e;
      throw k;
    }
    throw e;
  }
}

// ============================================================
//  10.10.2026 · WORTLAUT 532, DOMAINE 3 — LES FICHES D'ABORD, LE BLOC ENSUITE.
// ============================================================

/** Un profil sans `mitarbeiter.write` (un salarié, un rôle sans fiches) ne
 *  rattrape rien : le serveur le lui refuse une fois, on ne redemande pas —
 *  et ce souvenir dure ce que dure SA session (`recht-gedaechtnis.js`).
 *
 *  Pour le banc : oublie ce refus. Au changement de COMPTE, c'est la porte
 *  `kontoMelden` qui l'oublie, pour les deux domaines à la fois. */
export function fichenRechtVergessen() { rechtWiederFragen(RECHT_FICHEN); }

/** LE RATTRAPAGE DE LECTURE. Chaque fiche du bloc qui n'a pas sa ligne, ou
 *  dont la ligne dit autre chose, repart à sa ligne sur la version qu'on vient
 *  de lire. Un échec ne prive personne de ses Stammdaten : le bloc est lu de
 *  toute façon, et le manque se dit au journal de la console. */ /* W3f · 27.10 : la session est annoncée mais son profil n'est pas encore là (lecture du démarrage) — on n'interroge pas le serveur sous « aucun rôle » ; le rapprochement attend le profil, sur le dernier bloc lu, puis passe par la même porte. */ let fichenWartend = null; function fichenNachDemProfil(sd, schreiben) { const erst = !fichenWartend; fichenWartend = { sd, schreiben }; if (!erst) return; const ab = aufAkteur(() => { const w = fichenWartend; fichenWartend = null; ab(); if (w) fichenAbgleichen(letzterBlob || w.sd, w.schreiben).catch((e) => console.warn("[stammdaten] Fichen-Abgleich nach Login", e && e.message)); }); }
async function fichenAbgleichen(sd, schreiben = true) {   // 26.10.2026 · S02 : même régime que `lohnAbgleichen`
  if (nichtJetzt(RECHT_FICHEN) || !sd || !Array.isArray(sd.mitarbeiter)) return; if (!(verlaufAkteur() || {}).drole && akteurWirdErwartet()) { fichenNachDemProfil(sd, schreiben); return; } if (!fichenServerLesbar((verlaufAkteur() || {}).drole, (verlaufAkteur() || {}).droles)) { abgleichZaehlen("verwaltung", "kein_recht"); return; }   // W3 · 27.10 : un profil que `mitarbeiter.write` ne nomme pas ne DEMANDE plus — le 403 par session (lohn, einsatzleiter, fuhrpark, salarié) n'était que du bruit
  let fichen;
  try { fichen = await fichenZeilenLesen(null); }
  catch (e) { rueckschlagMerken(RECHT_FICHEN, e); abgleichZaehlen("verwaltung", e && e.code === "kein_recht" ? "kein_recht" : "lesen_fehlgeschlagen");
    if (e && e.code === "kein_recht") { rechtVerweigertMerken(RECHT_FICHEN); return; }
    console.warn("[stammdaten] Fichen nicht gelesen — das KV gilt:", e && e.message);
    return;
  }
  const liste = [];
  for (const m of sd.mitarbeiter) {
    if (!m || typeof m !== "object" || m.id == null || typeof m.name !== "string" || !m.name.trim()) continue;
    const z = fichen.get(String(m.id));
    if (z && ficheGleich(z.fiche, m)) continue;
    liste.push({ fiche: m, version: z ? z.version : null });
  }
  if (!liste.length) { abgleichZaehlen("verwaltung", "gleich"); return; } abgleichListeZaehlen("verwaltung", liste, (x) => (x.version == null ? "fiche_ohne_zeile" : "fiche_abweichend")); if (!schreiben) { abgleichZaehlen("verwaltung", "abweichend_ungeschrieben"); return; }
  try {
    await fichenSchreiben(liste); erfolgMerken(RECHT_FICHEN); abgleichZaehlen("verwaltung", "nachgezogen");
    try {
      await logEreignis({ domaene: "verwaltung", aktion: "stammdaten_tabellen_nachgezogen", ref: "app:stammdaten",
        details: { anzahl: liste.length, refs: liste.slice(0, 20).map((x) => String(x.fiche.id)),
          grund: "Stammdaten ausserhalb der Tabellen geschrieben" } });
    } catch { /* journal best-effort */ }
  } catch (e) { rueckschlagMerken(RECHT_FICHEN, e); abgleichZaehlen("verwaltung", e && e.code === "kein_recht" ? "kein_recht" : "fehlgeschlagen");
    if (e && e.code === "kein_recht") { rechtVerweigertMerken(RECHT_FICHEN); return; }
    console.warn("[stammdaten] Fichen nicht in die Tabellen nachgezogen — das KV gilt:", e && e.message);
  }
}

const kollisionWegen = (m, ursache) => {
  const e = new Error(KOLLISION_MELDUNG);
  e.kollision = true;
  e.fiche = m ? { id: m.id, name: m.name || null } : null;
  if (ursache) e.cause = ursache;
  return e;
};

/** LES FICHES D'ABORD. Ce que le geste change, par rapport à ce que la page a
 *  lu (`basis`), part à la fonction serveur. Avant, chaque ligne touchée est
 *  relue : si elle ne dit plus ce que la page avait lu, quelqu'un l'a changée
 *  entre-temps, et le geste est refusé comme une collision du bloc (la page
 *  se relit, la mutation se rejoue sur le frais). La version relue part avec
 *  la fiche : le serveur ferme la petite fenêtre qui reste.
 *
 *  13.10.2026 · UN REFUS DE DROIT N'EMPORTE PAS LA SAISIE — mesuré en
 *  PRODUCTION le 13.10 à 19:45, sur le compte d'un salarié : huit fois
 *  « stammdaten_fichen_lesen: Keine Berechtigung — Mitarbeiter-Stammdaten ».
 *
 *  LE FAIT : `mitarbeiter.write` est à QUATRE rôles (Administrator, GF,
 *  Verwaltung, Teamleiter — 20260718990000 et 20261010130000 ②). NI
 *  l'Einsatzleiter NI le salarié ne l'ont, et le banc PGlite le dit déjà
 *  (⑨ : `einsatzleiter` est refusé). Or le salarié écrit `app:stammdaten`
 *  à chacun de ses gestes (premier login, Startpunkt, Telefon, PSA,
 *  Verfügbarkeit) et la Disposition y écrit la fiche minimale du planning.
 *  Depuis la bascule de lecture, chacun de ces gestes passait par ici et
 *  JETAIT : le salarié restait à l'accueil, la semaine de la Disposition ne
 *  partait pas, et personne ne recevait ses Schichten.
 *
 *  LE TROU ÉTAIT D'UN CÔTÉ SEULEMENT. Le chemin de LECTURE porte la règle
 *  depuis le premier jour (`fichenAbgleichen`, plus haut dans ce fichier) ;
 *  le chemin d'ÉCRITURE ne l'avait pas, et aucun essai ne la lui demandait —
 *  le banc client ne jouait le refus de droit que sur la lecture. C'est par
 *  là que c'est passé.
 *
 *  14.10.2026 · ET CE SOUVENIR DURE UNE SESSION, PAS UNE PAGE. Les deux
 *  chemins lisent maintenant `recht-gedaechtnis.js`, que `AuthGate.jsx` vide
 *  quand un AUTRE compte se connecte dans le même onglet : sans cela, le
 *  refus essuyé par un salarié fermait encore les lignes à la Verwaltung qui
 *  lui succédait sur l'appareil partagé.
 *
 *  LA RÈGLE EST CELLE DE LA LECTURE, à LA LETTRE : le serveur refuse une
 *  fois, on ne redemande pas, et LE GESTE CONTINUE. Rien n'est perdu — le
 *  bloc part juste après, il est ce que les écrans LISENT, et le prochain
 *  passage d'un profil qui a le droit remet ces fiches dans leurs lignes par
 *  `fichenAbgleichen`. C'est la réconciliation déjà prévue (« le bloc gagne
 *  et retourne aux lignes »), pas une seconde règle.
 *
 *  SEUL LE REFUS DE DROIT EST ABSORBÉ. Tout autre échec JETTE encore, et
 *  sans le bloc : un refus de droit ne réussira JAMAIS pour ce profil (le
 *  chemin des lignes n'est pas le sien), là où une panne, elle, doit garder
 *  la saisie dans la file (doctrine B, garde-fou ⑧).
 *
 *  CE QU'ON NE FAIT PAS : élargir `mitarbeiter.write`. La migration
 *  20261010140000 dit pourquoi — la PIN et la paie deviendraient lisibles
 *  par tous les profils qui lisent `mitarbeiter`. Une panne ne se troque pas
 *  contre une fuite. */
async function fichenZuerst(basis, neuSd) {
  if (nichtJetzt(RECHT_FICHEN)) return; { const akt = verlaufAkteur() || {}; if (!fichenServerLesbar(akt.drole, akt.droles)) return; }   // refusé, ou recul pas écoulé : on ne redemande pas maintenant ; R353 · 28.10 (Staging 3.5.1, lohn : 2× 403 beim Anlegen/Bearbeiten einer Büro-Fiche) : die Garde des Lesewegs (W3) auch hier, gleiche Rollen (Akteur, ohne Profil urteilt der Server) — ohne `mitarbeiter.write` keine Frage an die Lignes, der Geste geht weiter (der Block gewinnt, `fichenAbgleichen` zieht nach)
  const d = stammdatenUnterschied(basis, neuSd);
  const geaendert = d.geaendert.map((z) => String(z.ref));
  const register = neuSd && neuSd.austritte && typeof neuSd.austritte === "object" ? neuSd.austritte : {};
  const weg = d.entfernt.map(String).filter((ref) => register[ref]);
  if (!geaendert.length && !weg.length) return;
  const altFiche = new Map(((basis && basis.mitarbeiter) || []).filter((m) => m && m.id != null).map((m) => [String(m.id), m]));
  const neuFiche = new Map(((neuSd && neuSd.mitarbeiter) || []).filter((m) => m && m.id != null).map((m) => [String(m.id), m]));
  let ist; const sansPinCachee = (f) => (f && f.pin == null && Object.prototype.hasOwnProperty.call(f, "pin") ? Object.fromEntries(Object.entries(f).filter(([k]) => k !== "pin")) : f);   // HOTFIX 24.11 : une PIN que le serveur cache (null hors config.write) n'est pas une différence ; le serveur garde la PIN (20261124150000)
  try { ist = await fichenZeilenLesen([...geaendert, ...weg]); for (const z of ist.values()) if (z) z.fiche = sansPinCachee(z.fiche); }
  catch (e) { rueckschlagMerken(RECHT_FICHEN, e);
    if (e && e.code === "kein_recht") { rechtVerweigertMerken(RECHT_FICHEN); return; }
    throw e;
  }
  const liste = [];
  for (const ref of geaendert) {
    const neu = neuFiche.get(ref); const alt = altFiche.get(ref); const z = ist.get(ref);
    if (!neu || typeof neu.name !== "string" || !neu.name.trim()) continue; // sans nom : pas de ligne (reprise du 29.09)
    if (z && ficheGleich(z.fiche, neu)) continue;                           // déjà dans sa ligne
    if (z && alt && !ficheGleich(z.fiche, alt)) throw kollisionWegen(neu);   // STAMM-NEUE-FICHE-ZEILE-DA : une fiche que CETTE PAGE n'a jamais lue n'a pas d'« avant » a proteger — elle s'ecrit sur la version relue, comme `fichenAbgleichen`. Sans `alt`, le refus etait DEFINITIF (voir en fin de fichier)
    liste.push({ fiche: neu, version: z ? z.version : null });
  }
  for (const ref of weg) {
    const z = ist.get(ref);   // STAMM-AUSTRITT-ZEILE-ANDERS : un DEPART n'ecrit aucune valeur de fiche — il ETEINT la ligne. Une ligne qui dit autre chose que le bloc n'est donc pas un conflit avec ce geste-ci, et le refus etait DEFINITIF (voir en fin de fichier). La version relue part toujours : le serveur garde la fenetre.
    liste.push({ ref, austritt: register[ref], version: z ? z.version : null });
  }
  if (!liste.length) return;
  try { await fichenSchreiben(liste); erfolgMerken(RECHT_FICHEN); }
  catch (e) { rueckschlagMerken(RECHT_FICHEN, e);
    if (e && e.code === "fiche_geaendert") throw kollisionWegen(neuFiche.get(String(e.ref)) || altFiche.get(String(e.ref)), e);
    if (e && e.code === "kein_recht") { rechtVerweigertMerken(RECHT_FICHEN); return; }
    throw e;
  }
}

/** L'ÉCRITURE des Stammdaten complètes — la paie d'abord (garde-fou ②),
 *  le blob ensuite et sans elle.
 *
 *  `schreiben` est le point d'écriture de l'appelant, et les deux qui
 *  existent ne disent PAS l'échec de la même façon : `sSet` JETTE,
 *  `spiegelSchreiben` attrape et rend `false` (n°119 — « rend le VERDICT
 *  de l'écriture »). Les deux formes sont donc lues ici ; ne lire que le
 *  jet laisserait le blob partir alors que les taux n'ont pas tenu, ce
 *  qui est exactement la disparition silencieuse qu'on veut empêcher. */
/*  ⑤ ON NE REDÉPOSE PAS UN BLOB QUE PERSONNE N'A CHANGÉ — défaut n°429,
 *  mesuré en production le 29.08 (K-0361, trois mesures indépendantes).
 *  Le blob partait INCONDITIONNELLEMENT, hors du `if` ci-dessous : régler
 *  UN taux depuis l'écran Stundenlöhne réécrivait aussi, à chaque fois,
 *  les 69 salariés à l'octet près. Deux dégâts, l'un visible et l'autre
 *  pas : le bandeau hors ligne compte des CLÉS en attente et annonçait
 *  « 2 Änderungen warten » à qui n'avait touché qu'une case ; et chaque
 *  geste du rôle `lohn` doublait le trafic d'écriture sur la clé même que
 *  le rôle `verwaltung` édite en parallèle — donc la fenêtre de collision
 *  du n°428. L'ORDRE du garde-fou ② n'a pas bougé : la question n'a jamais
 *  été l'ordre des deux écritures, mais leur NOMBRE. Et l'élision ne
 *  s'appuie JAMAIS sur une mémoire absente — sans lecture préalable, on
 *  écrit comme avant.  Banc : `__tests__/n429-ein-feld-geaendert-…`. */
export async function stammdatenSchreiben(sd, { schreiben, drole }) {
  //  ⑤ LA GARDE ANTI-ÉCHO SUIT LA SAISIE, PAS LE TOUR D'ÉCRITURE (n°431, le
  //     résidu — mesuré en production le 02.09). Le garde-fou ② impose
  //     d'attendre `state:lohnsaetze` avant de déposer le blob ; `sSet`
  //     n'horodate donc `app:stammdaten` qu'un aller-retour réseau APRÈS la
  //     saisie. Pendant cet intervalle, une lecture partie AVANT la saisie
  //     revenait, la garde du n°283 la jugeait fraîche, et l'état d'AVANT
  //     était reposé à L'ÉCRAN pendant que le magasin, lui, gardait la
  //     nouvelle valeur : la classe d'imposition remise à 1 réapparaissait à 5
  //     — enregistrée, et invisible. Pire que l'affichage : la saisie SUIVANTE
  //     repart de l'écran, donc du 5 périmé, et le réécrit pour de bon.
  //
  //     La première clé n'a jamais eu ce trou (elle part la première, `sSet`
  //     l'horodate à l'instant de la saisie) : seule la SECONDE dérivait. On
  //     ne réordonne rien — ② protège un salaire — on avance l'horodatage.
  //  ⑥ LA GARDE DE RÔLE SUR LE BLOB — S35, le résidu (05.09.2026).
  //
  //  CE QUI ÉTAIT LAISSÉ OUVERT, mot pour mot (35.fix.json, `offen` ②) :
  //  « `stammdatenSchreiben` n'a aucune garde de rôle sur le blob : c'est la
  //  même frontière que la RLS, vue de l'autre côté ». `dokumentRegelSetzen`
  //  (verwaltung/repository.js) garde le geste de L'ÉCRAN — droit, cloches aux
  //  nouveaux bloqués, ligne de Verlauf. Mais `app:stammdaten` PORTE
  //  `dokumentRegel`, et cette porte-ci déposait le blob ENTIER sans regarder
  //  qui écrivait : passer le régime à `auch_fehlend` par un dépôt de blob
  //  bloquait la planification et la paie des 66 sans droit, sans cloche et
  //  sans trace. C'est n°403 : « la porte écran n'est pas la porte réseau ».
  //
  //  ON GARDE LE DOMAINE DU CHAMP ÉCRIT, PAS LE BLOB ENTIER. Fermer tout
  //  `app:stammdaten` à qui n'a pas ce droit casserait des circuits réels
  //  (baustelleCascade, la restauration d'un backup, la première sauvegarde
  //  nettoyante du rôle `lohn` — garde-fou ①, « une panne à la place d'une
  //  faille »). Seul CE champ est gardé, et seulement quand il CHANGE : régler
  //  un taux, renommer un chantier ou éditer un salarié ne passe pas ici.
  //
  //  ET ON REFUSE, ON N'ÉLIDE PAS. Retirer le champ en silence rendrait `true`
  //  à un appelant dont le geste n'a pas eu lieu — le pire des deux. Le refus
  //  porte le MÊME texte que la porte de l'écran : une seule phrase pour un
  //  seul droit. La comparaison part de ce que cette page a lu (`letzterBlob`,
  //  n°429) ; sans lecture préalable, on relit le magasin UNE fois, et
  //  seulement dans cette branche — un rôle autorisé ne paie rien.
  if (!darfDokumentRegel(drole)) {
    const neuRegel = sd == null ? undefined : sd.dokumentRegel;
    const alt = letzterBlob !== null ? letzterBlob : await sGet(STAMMDATEN_KEY, null);
    const altRegel = alt == null ? undefined : alt.dokumentRegel;
    if ((neuRegel || null) !== (altRegel || null))
      throw new Error("Keine Berechtigung — die Verwaltung entscheidet über die Sperrregel");
  }
  const lohnWeg = lohnSchluesselWeg(sd, drole); schreibAbsichtMerken(STAMMDATEN_KEY);   // J-LOHN-BLOCK : qui VOIT la paie sans l'ÉCRIRE ne la dépose plus — et un taux changé par lui est REFUSÉ, nommé (voir en fin de fichier)
  //  ⑦ 01.10.2026 · F3 (update 14) — QUELLE LIGNE CE GESTE TOUCHE.
  //
  //  Calculé TOUJOURS, parce qu'il est pur et qu'il sert deux fois : pour
  //  NOMMER la ligne dans le refus (`kollisionsMeldung`, le livrable de
  //  l'update 14) et, quand le chemin des lignes est ouvert, pour n'écrire
  //  QUE les lignes qui changent. `letzterBlob === null` veut dire « cette
  //  page n'a pas lu » : `stammdatenUnterschied` le rend par `alleZeilen`,
  //  et surtout pas par une liste vide.
  const altBlob = letzterBlob;
  const altLohn = letzteLohnsaetze;
  const unterschied = stammdatenUnterschied(altBlob, sd);
  const ersteFiche = unterschied.geaendert.length ? maZeileNennen(unterschied.geaendert[0]) : null;
  if (lohnWeg) {
    const neu = lohnTeil(sd);
    // Wortlaut 532 : la bascule des taux ouvre leur chemin de lignes. Sans
    // lecture préalable de cette page, la base est relue d'abord.
    if (lohnBackend() === "tables") {
      if (letzteLohnsaetze === null) await lohnsaetzeLesen();
      await lohnZuerstOderMitZeile(letzteLohnsaetze, neu);   // K1-UMZUG-U3 Befund 1 : AUS = lohnZuerst wie heute ; EIN = die Sätze gehen mit der Zeile in EINER Transaktion (Dateiende)
    }
    // K3-KOLL-LOHN (30.10.2026, #20 6521834160 Punkt 3) : nur bei echter Änderung.
    // Bisher ging der GANZE Lohnteil bei jeder Fiche-Speicherung mit (135
    // `ausstand_automatisch_zusammengefuehrt` an einem Tag) ; ungelesen geht er wie bisher.
    const gleich = lohnTeilWieGelesen(sd);
    const ok = gleich ? true : await schreiben(LOHNSAETZE_KEY, neu);
    if (ok === false) {
      // STAMM-REFUS-MUET-BEREITS-GEMELDET-01 — 23.10.2026, O4 (périmètre
      // étendu par écrit, CONSIGNES §0 bis 8aff7d93a).
      //
      // ICI VIVAIT `e.bereitsGemeldet = true`, sur la foi d'une phrase :
      // « `spiegelSchreiben` a déjà montré la vraie collision ». LA PRÉMISSE
      // EST FAUSSE HORS COLLISION — `spiegelSchreiben` (App.jsx:1928) fait,
      // en toutes lettres, `if(!istKollision(e)){console.warn(...);return
      // false;}` : un refus de DROIT, une contrainte violée, une charge trop
      // grosse rendent `false` après un simple `console.warn`, SANS AUCUN
      // TOAST. Et App.jsx:2441 se taisait sur cette affirmation
      // (`if(!e?.bereitsGemeldet)`). Un refus DÉFINITIF de la clef de paie ne
      // montrait donc RIEN.
      //
      // LA CAUSE PROFONDE : `false` NE PORTE AUCUNE RAISON. On ne peut pas
      // savoir ici POURQUOI l'écriture a échoué, donc on ne peut pas affirmer
      // qu'elle a été montrée. C'était une SUPPOSITION écrite comme un fait.
      // On cesse de l'affirmer : l'appelant parle, et un refus ne se tait
      // jamais (X05).
      //
      // CE QUE ÇA COÛTE, ET JE LE DIS : sur une VRAIE collision, App.jsx
      // ajoutera sa phrase générique après la phrase nommée de
      // `spiegelSchreiben` — deux messages pour un refus. Un désagrément
      // contre une perte de paie muette : le change est bon.
      //
      // LA CURE COMPLÈTE EST CHEZ O1, À App.jsx:1928 : que `spiegelSchreiben`
      // rende la RAISON au lieu d'un `false` nu, et l'appelant saura s'il doit
      // parler. Je nomme la ligne, je n'y écris pas — ce fichier est à O1.
      throw new Error("Lohnsätze nicht gespeichert — Stammdaten unverändert gelassen.");
    }
    if (!gleich) lohnsaetzeMerken(neu);
  }
  // ⑧ LES LIGNES D'ABORD, ET LEUR ÉCHEC SE DIT (F3, 01.10.2026).
  //
  //  Le concept nomme le défaut en une phrase : « une écriture au KV suivie
  //  d'un miroir en échec montrerait la valeur d'avant ». Tant que le miroir
  //  partait APRÈS le bloc et avalait ses erreurs, l'écran qui lirait les
  //  lignes montrerait l'état d'avant la saisie — et la personne croirait
  //  avoir enregistré. Quand le chemin des lignes est ouvert (le drapeau
  //  d'écriture `v2:write_to = tables`, qui vaut `false` partout par défaut),
  //  l'ordre s'inverse : les lignes d'abord, et un échec JETTE en nommant la
  //  ligne — le bloc n'est alors pas déposé, et la file garde la saisie
  //  (doctrine B). Le bloc reste écrit ensuite : il est encore ce que les
  //  écrans LISENT tant que `read_from.verwaltung` vaut `kv`.
  //
  //  DEUX CHEMINS QUI NE SE MÉLANGENT PAS. `v2:write_to = "tables"` garde
  //  EXACTEMENT le miroir du 24.07, avec ses trois gardes mesurées (après le
  //  KV et jamais avant ; un KV refusé n'est pas miroité ; une ligne refusée
  //  n'emporte pas la saisie). `v2:write_to = "zeilen"` est l'autre monde,
  //  celui de F3. Aucun poste ne change : l'absence du drapeau vaut `kv`.
  // Wortlaut 532, domaine 3 : la bascule de lecture ouvre aussi le chemin des
  // fiches. Sans lecture préalable de cette page, la base est relue d'abord
  // (comme le bloc s'écrivait « comme avant » dans ce cas, n°429).
  const fichenWeg = stammdatenBackend() === "tables";
  if (fichenWeg) {
    if (letzterBlob === null) await stammdatenLesen();
    await fichenZuerst(letzterBlob, sd);
  }
  const zeilenWeg = zeilenZuerst() || fichenWeg;
  if (zeilenZuerst()) {
    const namen = new Map();
    for (const m of (sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : []))
      if (m && m.id != null) namen.set(String(m.id), m.name);
    await zeilenZuerstSchreiben({
      altSd: altBlob, neuSd: sd, altLs: altLohn, neuLs: lohnTeil(sd),
      darfLohn: lohnSchreibrecht(drole), nameVon: (ref) => namen.get(String(ref)) || null,
    });
  }
  const blob = blobLohnBewahren(ohneLohnTeil(sd), lohnWeg); schreiben = ohneKonfigSchreiben(schreiben, drole);   // R355 (Ende-zu-Ende lohn) : rollen/dispoPin nur mit config.write — beim Schreiben selbst (siehe Dateiende)   // VW-15 : sous l'interrupteur, un profil sans droit sur la paie ne PURGE pas le blob (le serveur lui refuse ce retrait) — voir fin de fichier
  // Rien a deposer : le magasin porte DEJA exactement cela (n°429).
  // F3 (28.09.2026) : le miroir part quand meme. Ce chemin-ci est celui du
  // role `lohn` qui regle UN taux sans toucher aux fiches — la part paie a
  // change, et un miroir qui ne partirait pas ferait vieillir
  // `lohn_stundensaetze` en silence, precisement sur le geste le plus frequent.
  if (letzterBlob !== null && JSON.stringify(blob) === JSON.stringify(letzterBlob)) {
    if (!zeilenWeg) await tabellenSpiegel(sd, drole);
    return true;
  }
  const ok = await schreiben(STAMMDATEN_KEY, blob, { zeile: ersteFiche });
  // Un refus (`false`, n°119) ne devient jamais une memoire d'ecriture : le
  // geste refait doit repartir. Un jet, lui, n'arrive pas jusqu'ici.
  if (ok !== false) { await bueroZeilenFolgen(fichenWeg ? letzterBlob : null, sd); await verworfeneFelderMelden(letzterBlob, blob); letzterBlob = blob; }   // R354 (a') : lohn ohne mitarbeiter.write — die Zeilen seiner Büro-Fiches folgen dem KV (siehe Dateiende)
  if (ok !== false && !zeilenWeg) await tabellenSpiegel(sd, drole);
  return ok;
}

// ============================================================
//  28.09.2026 · F3 — LE MIROIR VERS LES TABLES, UNE LIGNE PAR PERSONNE.
//
//  Il ne part QUE derrière le drapeau existant `v2:write_to = "tables"`
//  (`dualSchreiben`, storage.js l.1442), qui rend `false` par défaut : rien
//  ne change pour personne tant que ce drapeau n'est pas posé. Ce module ne
//  le lit pas lui-même ailleurs, et n'en invente aucun autre.
//
//  IL NE PART QU'APRES UN KV TENU. Le garde-fou ② de ce fichier dit l'ordre :
//  la paie d'abord, le blob ensuite. Le miroir vient en TROISIEME, après le
//  verdict du blob, et seulement s'il n'est pas un refus. Un miroir posé
//  avant le KV écrirait dans les tables une saisie que la collision vient de
//  rejeter — exactement l'inverse de ce que la bascule cherche.
//
//  IL N'EMPORTE JAMAIS LA SAISIE. Une ligne qui échoue est journalisée et
//  nommée ; la saisie, elle, est déjà posée dans le KV, qui reste la source
//  de vérité. C'est le même contrat que `tUpsert` chez verwaltung et que le
//  miroir de kraftstoff : « best-effort, jamais bloquant ».
//
//  IL SUIT LE DROIT DEJA MESURE. La part paie ne part que si le profil peut
//  régler les taux (garde-fou ①, `darfLohnsaetze`) — sinon la clé n'a pas été
//  écrite non plus, et poser dans `lohn_stundensaetze` ce que le magasin n'a
//  pas reçu ferait diverger les deux mondes dans le sens le plus coûteux.
// ============================================================
async function tabellenSpiegel(sd, drole) {
  if (!dualSchreiben()) return null;
  try {
    const satz = stammdatenTeilen(sd).satz;
    const lohnSatz = lohnSchreibrecht(drole) ? lohnsaetzeTeilen(lohnTeil(sd)).satz : null;
    const bericht = await stammdatenSatzSchreiben(satz, lohnSatz);
    if (bericht && bericht.fehler.length)
      console.warn("[stammdaten] Tabellen-Spiegel unvollständig:", bericht.fehler);
    return bericht;
  } catch (e) {
    console.warn("[stammdaten] Tabellen-Spiegel", e && e.message);
    return null;
  }
}

// ============================================================
//  J-LOHN-BLOCK — 23.10.2026 · SIM5, HOTFIX DE PRODUCTION (Proprietaire).
//  QUI VOIT LA PAIE SANS L'ÉCRIRE NE LA DÉPOSE PLUS, ET N'EST PLUS BLOQUÉ
//  PAR ELLE.
//
//  Pourquoi la règle vit ici et son explication en fin de fichier : ce module
//  est cité par numéro de ligne (`lohnsaetze.js:153` dans KonditionenGueltigAb
//  et le banc X05, « l.128 » ailleurs). Les cinq lignes touchées plus haut
//  sont donc REMPLACÉES une pour une ; ce qui suit s'ajoute après la dernière.
//
//  LE SIGNALEMENT. Des profils sans droit sur le Lohn voyaient « Daten wurden
//  zwischenzeitlich geändert. Bitte prüfen Sie die neue Version. »
//  (KOLLISION_MELDUNG) et restaient BLOQUÉS ; la capture montrait le tableau
//  Stundenlöhne éditable.
//
//  LA CAUSE, mesurée pièce par pièce (banc
//  `__tests__/sim5-j-lohn-block-3-porte-ohne-lohnrecht.test.js`, qui joue le
//  magasin comme la production) :
//   · le garde-fou ① lisait `darfLohnsaetze(drole)` — le droit de VOIR
//     (`ansichtenVon(drole).includes("loehne")`). Depuis QM1 (01.10), `qm`
//     voit « loehne » EN LECTURE (roles.js : « Ouvrir une vue n ouvre aucun
//     droit d ecriture ») et n'a pas `lohn.write`. Il passait donc la garde,
//     et CHAQUE écriture des Stammdaten de ce profil — une ligne PSA comprise —
//     redéposait `state:lohnsaetze`, même inchangée (cette clef ne s'élide
//     pas, seul le blob le fait, n°429) ;
//   · le serveur juge `state:lohnsaetze` par `app_state_ist_lohn` →
//     `lohn.write` (20261016090000), et la policy `app_state_aendern` le fait
//     en USING : l'UPDATE conditionnel ne voit pas la ligne, touche ZÉRO
//     ligne, SANS erreur. `supabase.js#set` (l.331) lit « zéro ligne » comme
//     une collision. Le refus de droit arrivait donc DÉGUISÉ en « quelqu'un a
//     écrit avant toi », la porte jetait, et — garde-fou ② — le blob ne
//     partait jamais : le geste entier était perdu, à chaque fois ;
//   · la file retenait ensuite la saisie sous `kollision` (garde du n°428),
//     et « Prüfen & senden » la renvoyait vers le même refus.
//
//  LA RÈGLE, en une phrase : la clef de paie ne se dépose que si le profil
//  peut la VOIR et ÉCRIRE le domaine « lohn » (la matrice vivante, surcharge
//  comprise — LA MÊME question que `torWache("lohn")` à la porte du Lohn et
//  que l'écran des Stundenlöhne depuis le volet ① de ce hotfix). Pour un
//  profil qui voit sans écrire :
//   · sa part de paie est INCHANGÉE par rapport à ce que la page a lu → elle
//     n'est pas déposée, et le geste continue (le blob part) : il n'y a rien
//     à perdre, et rien n'est perdu ;
//   · elle a CHANGÉ → la porte REFUSE avant tout envoi, avec une phrase
//     nommée (`LOHN_NUR_LESEN_TEXT`, cinq langues, `code: "kein_recht"`, et
//     la forme « Keine Berechtigung … » que App.jsx reconnaît comme un refus
//     de droit). Ni la paie ni le blob ne partent, rien n'est garé dans la
//     file : un geste qui ne peut que mourir n'entre pas dans la file pour y
//     bloquer la suite. C'est le choix de ⑥ (la Sperrregel), mot pour mot :
//     « ON REFUSE, ON N'ÉLIDE PAS » — retirer la paie en silence rendrait
//     `true` à un appelant dont le geste n'a pas eu lieu.
//
//  LA DÉCISION DU 13.10 (« un refus de droit n'emporte pas la saisie »,
//  `fichenZuerst`) EST CONFRONTÉE, ET ELLE TIENT. Là-bas le refus de DROIT
//  est ABSORBÉ parce que le BLOC porte la même donnée et que le prochain
//  profil qui a le droit la remet dans ses lignes (`fichenAbgleichen`) : rien
//  n'est perdu. Ici la clef de paie est le SEUL porteur des taux : absorber un
//  taux changé serait une perte silencieuse. La règle est donc la même dans
//  son esprit — le refus d'un droit qu'on n'a pas n'emporte pas le reste du
//  geste (le blob part quand la paie n'a pas bougé) — et diffère où la donnée
//  diffère : ce qui changerait la paie se refuse au lieu de s'absorber.
//  `fichenZuerst` n'est pas touché.
//
//  CE QUI NE CHANGE PAS. `darfLohnsaetze` garde son sens (VOIR) : la lecture,
//  KonditionenGueltigAb, BueroTab et le repository du Lohn le lisent ainsi.
//  Le rôle `lohn`, la Geschäftsführung et l'Administrator écrivent comme
//  avant (garde-fou ② : la paie d'abord). La Verwaltung (qui ne voit pas la
//  paie) et la session absente au montage ne touchent pas la clef, comme
//  avant. Aucune sémantique de collision ne bouge : CAS, n°428, idempotence
//  sont intouchés — on cesse seulement d'envoyer une écriture que le serveur
//  refuserait.
//
//  CE QUI RESTE, ET JE LE NOMME SANS L'ÉCRIRE : `supabase.js#set` appelle
//  encore « collision » une mise à jour que la RLS a filtrée. Une relecture
//  qui rend la MÊME version que celle attendue prouverait un refus et non une
//  collision ; trancher cela touche le CAS de toute la maison, et c'est une
//  décision, pas un hotfix.
// ============================================================
/** Ce profil peut-il ÉCRIRE la clef de paie ? Voir la paie (garde-fou ①) ET
 *  écrire le domaine « lohn » de la matrice vivante. */
export function lohnSchreibrecht(drole) {
  return darfLohnsaetzePflegen(drole) && darfSchreiben("lohn", drole, schreibRechteAktuell());   // QCM R1 : le droit propre ; la porte serveur (schreibmatrix state:lohnsaetze → lohn) reste en plus
}

/** La phrase du refus — une seule, pour la porte comme pour le toast. */
export const LOHN_NUR_LESEN_TEXT = "Keine Berechtigung — dein Profil darf die Stundensätze nur lesen. Die Änderung wurde nicht gespeichert.";

/** La part de paie de `sd` diffère-t-elle de ce que cette page a LU ?
 *  Sans aucune lecture, on ne sait rien : on ne refuse pas sur un doute. */
function lohnTeilGeaendert(sd) {
  if (letzterBlob === null && letzteLohnsaetze === null) return false;
  const ungleich = (x, y) => LOHN_FELDER.some((f) => stabil(x[f] ?? null) !== stabil(y[f] ?? null)); const gelesen = verschmelzen(letzterBlob, letzteLohnsaetze) || {}; const roh = lohnTeil(sd || {}); if (!ungleich(roh, lohnTeil(gelesen))) return false;
  const jetzt = lohnTeil(normSd(sd || {})); if (ungleich(jetzt, roh)) return true;   // P079-02 / P073-F6b (11.11.2026) : l'écran porte le sd NORMALISÉ (règles de Zuschläge par défaut…), le magasin la forme brute — comparer brut disait « paie changée » pour tout geste d'un profil qui voit sans écrire (QM : PSA, adresse d'une Baustelle) et le refus nommait les Stundensätze. Comme `lohnTeilWieGelesen` : normalisé contre normalisé, et SEULEMENT si le geste est déjà sous cette forme (sinon `normSd` pourrait effacer un vrai changement : le jugement brut reste)
  return ungleich(jetzt, lohnTeil(normSd(gelesen)));
}

/** K3-KOLL-LOHN : `true` quand le Lohnteil du geste dit la MÊME chose que ce que cette
 *  page a lu de `state:lohnsaetze` — alors rien ne part. Sans lecture : `false`.
 *  Les deux côtés passent par `normSd` avec le MÊME blob : l'écran porte toujours la
 *  forme normalisée (règles de Zuschläge par défaut, `normFnSchluessel`), le magasin
 *  peut porter la forme brute — comparer brut ne serait jamais égal. */
function lohnTeilWieGelesen(sd) {
  if (letzteLohnsaetze === null || typeof letzteLohnsaetze !== "object") return false;
  const gleich = (x, y) => LOHN_FELDER.every((f) => stabil(x[f] ?? null) === stabil(y[f] ?? null));
  const roh = lohnTeil(sd || {});
  if (gleich(roh, letzteLohnsaetze)) return true;
  // Tabellenmodus (K4-PRÜFER-KL, #43 6523117215) : `lohnZuerst` hat schon den Unterschied
  // roh ↔ Schirm an die Tabelle geschickt ; der KV muss nachziehen, sonst trägt die nächste
  // Speicherung ein veraltetes `alt` und der Server antwortet `satz_geaendert`. Nur roh gleich.
  if (lohnBackend() === "tables") return false;
  // `normSd` perd de l'information (un nombre nu dans `loehne`, `ab`…) : on ne compare
  // normalisé QUE si le geste est déjà sous cette forme — sinon un vrai changement
  // pourrait s'éluder. Dans le doute, la clé part (comme avant).
  const jetzt = lohnTeil(normSd(sd || {}));
  if (!gleich(jetzt, roh)) return false;
  return gleich(jetzt, lohnTeil(normSd(verschmelzen(ohneLohnTeil(sd || {}), letzteLohnsaetze))));
}
function stabil(v) {
  if (Array.isArray(v)) return "[" + v.map(stabil).join(",") + "]";
  if (v && typeof v === "object") return "{" + Object.keys(v).sort().map((k) => JSON.stringify(k) + ":" + stabil(v[k])).join(",") + "}";
  return JSON.stringify(v === undefined ? null : v);
}

/** `true` : la clef de paie part (garde-fou ②). `false` : elle n'est pas
 *  touchée. Jette un refus NOMMÉ quand un profil qui voit sans écrire a
 *  changé la paie. */
function lohnSchluesselWeg(sd, drole) {
  // Garde-fou ① — inchangé, et la MÊME question que l'encart Stundenlöhne des
  // Stammdaten (S08) : qui ne voit pas la paie ne la touche pas.
  if (darfLohnsaetze(drole) || ansichtenVon(drole).includes("loehne")) {   // QCM R1 : qui VOIT le menu sans lire les taux (QM) reçoit toujours le refus nommé
    if (lohnSchreibrecht(drole)) return true;
    if (lohnTeilGeaendert(sd)) {
      const e = new Error(LOHN_NUR_LESEN_TEXT);
      e.code = "kein_recht"; e.lohnNurLesen = true;
      throw e;
    }
  }
  return false;
}

// ============================================================
//  STAMM-NEUE-FICHE-ZEILE-DA — 25.10.2026 · HOTFIX DE PRODUCTION (Proprietaire,
//  « le Stammdaten ne fonctionne pas … on ne peut pas ajouter de nouveaux
//  Mitarbeiter, et quand on ajoute et on recharge ça donne le mauvais »).
//
//  UNE LIGNE REMPLACEE 1:1 dans `fichenZuerst` (ce module est cité par numéro
//  de ligne — `lohnsaetze.js:153`, « l.128 » ailleurs) ; l'explication vit
//  ici, comme celle de J-LOHN-BLOCK.
//
//  LE SIGNALEMENT. « + Mitarbeiter » pose bien une fiche à l'écran ; dès
//  qu'on la nomme, la saisie meurt sur « Daten wurden zwischenzeitlich
//  geändert. Bitte prüfen Sie die neue Version. » (KOLLISION_MELDUNG), et
//  après un rechargement la personne n'est pas là — ou une AUTRE l'est.
//
//  LA CAUSE, mesurée (banc
//  `__tests__/sim5-stamm-neue-fiche-zeile-da.test.js`, qui joue le magasin
//  comme la production) :
//   · `fichenZuerst` refusait le geste ENTIER quand une ligne existe pour une
//     fiche dont la page n'a PAS d'« avant » : `if (z && (!alt || …)) throw
//     kollisionWegen(neu)`. `alt` vient de `basis`, c'est-à-dire du BLOC que
//     cette page a lu. Une fiche NEUVE n'y est jamais — par construction ;
//   · cet état arrive tout seul, et il est le résultat NORMAL d'un geste à
//     moitié posé : l'ordre du garde-fou ⑧ écrit la LIGNE d'abord, le BLOC
//     ensuite. Si le bloc échoue (une vraie collision, un refus déguisé — la
//     famille entière de J-LOHN-BLOCK), la ligne, elle, est déjà là. La
//     personne existe en table et pas au bloc ;
//   · à partir de cet instant le refus est DEFINITIF, et c'est le cœur du
//     défaut : `mitWiederholung` rejoue le rappel dix fois (storage.js,
//     KOLLISION_VERSUCHE) ; chaque reprise relit le MÊME bloc, qui ne porte
//     toujours pas la fiche, donc `alt` manque toujours et la même exception
//     retombe. Dix fois, puis le toast. Rien ne peut plus débloquer cette
//     fiche — ni recharger, ni retaper : le refus se reproduit à l'identique
//     parce que RIEN dans l'état ne change entre deux essais. Et comme la
//     porte jette AVANT d'écrire, le geste entier (le bloc compris) est
//     perdu à chaque fois : ce n'est pas la seule fiche neuve qui tombe,
//     c'est tout ce que la Disposition saisissait dans le même geste.
//
//  LA RÈGLE, et elle n'est pas neuve — c'est CELLE DE LA MAISON, écrite
//  trente lignes plus haut dans ce fichier : `fichenAbgleichen` (le chemin de
//  LECTURE) pose chaque fiche du bloc « sur la version qu'on vient de lire »,
//  sans comparer à un « avant », parce que « le bloc gagne et retourne aux
//  lignes ». L'écriture dit maintenant la même chose : SANS `alt`, on écrit
//  sur la version relue ; AVEC `alt` qui ne correspond plus à la ligne,
//  c'est une vraie collision et elle refuse comme avant.
//
//  CE QUI N'EST PAS AFFAIBLI, et je le nomme plutôt que de l'affirmer :
//   · la protection réelle — « quelqu'un a changé CETTE personne depuis que
//     j'ai lu » — demande un « avant » pour avoir un sens. Elle est intacte :
//     la branche `z && alt && !ficheGleich(z.fiche, alt)` est le cas mesuré
//     par la clause ③ du banc PGlite et par « la ligne a bougé depuis la
//     lecture de la page » du banc client. Les deux restent verts ;
//   · la boucle des DEPARTS (`weg`, juste en dessous) portait DÉJÀ la forme
//     `z && alt && !ficheGleich(…)`. L'asymétrie entre les deux boucles était
//     un oubli, pas une décision : elles disent de nouveau la même chose ;
//   · rien n'est écrit « à l'aveugle » : la version part TOUJOURS
//     (`version: z ? z.version : null`), et le serveur refuse encore une
//     ligne existante annoncée sans version (clause ④ du banc PGlite,
//     `stammdaten_fiche_schreiben`). La fenêtre que ferme le serveur reste
//     fermée ;
//   · deux appareils ne peuvent pas inventer la même `source_key` : c'est un
//     `uid()` tiré au hasard. Une ligne sous une référence que la page ne
//     connaît pas est donc, en pratique, le geste à moitié posé de cette
//     maison — pas le travail d'un tiers qu'on écraserait.
//
//  CE QUI RESTE OUVERT, ET QUI N'EST PAS A MOI : `supabase.js#set` appelle
//  encore « collision » une mise à jour que la RLS a filtrée (J-LOHN-BLOCK le
//  nomme déjà). C'est l'une des façons dont le bloc échoue pendant que la
//  ligne tient. Ce hotfix rend l'état REPARABLE au lieu de définitif ; il ne
//  prétend pas supprimer la cause des échecs du bloc.
// ============================================================

// ============================================================
//  STAMM-AUSTRITT-ZEILE-ANDERS — 25.10.2026 · HOTFIX DE PRODUCTION
//  (Proprietaire : « ON NE PEUT PAS LÖSCHEN UN MITARBEITER »).
//
//  LE MEME DEFAUT QUE STAMM-NEUE-FICHE-ZEILE-DA, SUR L'AUTRE BOUCLE.
//  Celle des DEPARTS refusait le geste entier des que la ligne ne disait plus
//  ce que le bloc de la page portait : `if (z && alt && !ficheGleich(z.fiche,
//  alt)) throw kollisionWegen(alt)`. Et comme `mitWiederholung` rejoue le
//  rappel dix fois sur une relecture qui ne change RIEN, les dix essais
//  retombaient a l'identique : le retrait etait IMPOSSIBLE, pour toujours,
//  pour toute personne dont la ligne avait derive du bloc.
//
//  CETTE DERIVE EST L'ETAT NORMAL, ET ELLE EST MESUREE — pas supposee.
//  L'en-tete de la migration 20261010130000 la chiffre au staging le jour de
//  la bascule : « 120 fiches au bloc, 89 lignes mitarbeiter, 104 fiches SANS
//  ligne, et 15 noms DIFFERENTS sur les 16 qui se retrouvent ». Le garde ne
//  mordait donc pas sur un cas rare : il mordait sur le cas courant.
//
//  POURQUOI CE GARDE N'AVAIT PAS DE SENS SUR CETTE BOUCLE-CI, et c'est la
//  difference avec la boucle des fiches changees : UN DEPART N'ECRIT AUCUNE
//  VALEUR DE FICHE. `sd_austritt_ablegen` eteint la ligne — `aktiv = false`,
//  `planbar = false`, la date du registre — et ne touche ni le telephone, ni
//  l'adresse, ni rien de ce que la comparaison regardait. Refuser « parce que
//  la ligne porte un autre numero de telephone » bloquait un geste qui
//  n'allait pas ecrire ce numero. Le fait compare n'etait pas le fait ecrit.
//
//  CE QUI PROTEGE ENCORE, et ce n'est pas rien : la version relue part
//  TOUJOURS (`version: z ? z.version : null`), et `stammdaten_fiche_schreiben`
//  refuse une ligne existante dont la version a bouge depuis (clause ④ du banc
//  PGlite `wortlaut-532-stammdaten-fiche-pglite`). La fenetre reelle — entre la
//  lecture de la version et l'ecriture, quelques millisecondes dans le MEME
//  geste — reste fermee par le serveur. Ce que l'on cesse d'exiger, c'est que
//  la ligne n'ait pas bouge depuis que la PAGE a ete chargee, ce qui peut
//  faire des minutes, et ce qui n'a aucun rapport avec ce qu'un depart ecrit.
//
//  CE QUE CA COUTE, ET JE LE NOMME PLUTOT QUE DE LE TAIRE : si quelqu'un
//  RALLUME une fiche pendant que je la retire, mon retrait gagne au lieu
//  d'etre refuse. Trois raisons de preferer cela a l'impossibilite :
//   · le geste est confirme a la main, le mot « LÖSCHEN » tape en entier ;
//   · il est REVERSIBLE par construction — la ligne n'est pas supprimee, elle
//     est eteinte, et `sd_fiche_ablegen` dit en toutes lettres qu'« une ligne
//     eteinte (corbeille) qui retrouve sa fiche se rallume » ;
//   · en face, l'autre branche n'etait pas « un refus », c'etait « plus jamais ».
//
//  CE QUI N'EST PAS TOUCHE : la boucle des fiches CHANGEES garde son garde
//  (`z && alt && !ficheGleich`) — la, le fait compare EST le fait ecrit, et
//  ecraser l'edition d'un autre serait une perte. Banc :
//  `__tests__/sim5-stamm-austritt-zeile-anders.test.js`.
// ============================================================

// ============================================================
//  EXT-02b · STAT-L · 28.10.2026 — QUI LIT LES TAUX. Depuis W4
//  (20261027040600) `state:lohnsaetze` et `state:lohnkonditionen` exigent le
//  droit nommé `lohn.saetze_lesen`. Sans lui le serveur refusait, et la page
//  démarrait quand même les deux lectures (connexion du Statistiker, test
//  d'écran 3.4). Le catalogue décide (`role_permissions`) ; tant qu'il n'est
//  pas lu, la Saat du serveur. Hors session : comme avant. Aucun droit ne change.
// ============================================================
const SAETZE_LESEN_SAAT = ["administrator", "geschaeftsfuehrung", "lohn", "einsatzleiter", "qualitaetsmanagement"]
  .map((r) => ROLLE_ZU_DROLE[r]).filter(Boolean);
export function saetzeLesbar(drole = (verlaufAkteur() || {}).drole) {
  if (!drole) return true;
  return (liveRollen("lohn.saetze_lesen") || SAETZE_LESEN_SAAT).includes(String(drole));   // droit serveur : pas de standard au catalogue du code (rechteKatalog.js l.12)
}

// ============================================================
//  R354 (a') · 28.10.2026 — DIE ZEILEN DER BÜRO-FICHES FOLGEN AUCH DER
//  LOHNBUCHHALTUNG (Koordinator #25 6472911533). Seit R353 fragt ein Profil
//  ohne `mitarbeiter.write` die Zeilen nicht mehr (0× 42501) ; ohne dies
//  stand eine von lohn angelegte / geänderte Büro-Fiche nur im KV, bis ein
//  Profil mit mitarbeiter.write sie abglich (Parität KV ↔ Tabelle).
//
//  NACH einem gehaltenen KV (die Feldprojektion hat die Fiche geprüft) ruft
//  ein Profil mit `lohn.write` — und OHNE mitarbeiter.write, sonst lief der
//  volle Weg `fichenZuerst` schon — die enge Server-Tür
//  `stammdaten_buero_zeilen_nachziehen` (20261030310000) für seine geänderten
//  BÜRO-Fiches. Der Server liest den Inhalt selbst aus dem KV : der Client
//  schickt nur die refs. Baustellen-Fiches nie. Ein Fehler nimmt die Geste
//  nicht mit (der KV gilt) ; er wird genannt, und der Abgleich bleibt der Rückweg.
// ============================================================
const bueroZeilenRecht = (drole, droles = null) => [drole, ...(Array.isArray(droles) ? droles : [])].filter(Boolean).map(String)
  .some((r) => r !== "mitarbeiter" && hatRecht(DATEV_PNR_RECHT, r, LOHN_WRITE_SERVER));
async function bueroZeilenFolgen(basis, neuSd) {
  if (!basis || !neuSd || !Array.isArray(neuSd.mitarbeiter)) return;
  const akt = verlaufAkteur() || {};
  if (!akt.drole || fichenServerLesbar(akt.drole, akt.droles) || !bueroZeilenRecht(akt.drole, akt.droles)) return;
  const neu = new Map(neuSd.mitarbeiter.filter((m) => m && m.id != null).map((m) => [String(m.id), m]));
  const alt = new Map(((basis && basis.mitarbeiter) || []).filter((m) => m && m.id != null).map((m) => [String(m.id), m])); const hatName = (m) => m && typeof m.name === "string" && m.name.trim(); const geaendert = stammdatenUnterschied(basis, neuSd).geaendert.map((z) => String(z.ref));
  const refs = geaendert.filter((ref) => { const m = neu.get(ref); return hatName(m) && m.einsatzbereich === "buero"; }); const zurBaustelle = geaendert.filter((ref) => { const m = neu.get(ref), a = alt.get(ref); return hatName(m) && m.einsatzbereich !== "buero" && a && a.einsatzbereich === "buero"; });   // R355 (Inhaber #20 6474324135) : auch Büro → Baustelle — in einem EIGENEN Aufruf, sein 42501 (nicht rein) verwirft nie die Büro-refs ; was nachgezogen wird, entscheidet der Server
  for (const liste of [refs, zurBaustelle].filter((l) => l.length)) {
  try { await bueroZeilenNachziehen(liste); abgleichZaehlen("verwaltung", "buero_nachgezogen"); }
  catch (e) { abgleichZaehlen("verwaltung", e && e.code === "kein_recht" ? "kein_recht" : "fehlgeschlagen");
    console.warn("[stammdaten] Büro-Zeilen nicht nachgezogen — das KV gilt, der Abgleich zieht nach:", e && e.message); } }
}

// ============================================================
//  R355 · 28.10.2026 — NIE STILL VERWORFEN (Randbefund 700a7f7f1 ;
//  Koordinator #25 6478065667). Die Feldprojektion (trg_17) lässt ein Profil
//  ohne `mitarbeiter.write` (lohn) an einer Baustellen-Fiche nur den
//  Einsatzbereich schreiben und VERWIRFT den Rest still — die Geste meldete
//  Erfolg. Für genau diese Profile liest die Tür den KV nach der Schreibung
//  EINMAL nach und meldet je Fiche die Felder, die sie geändert hat und die
//  der Server nicht übernahm. Profile mit `mitarbeiter.write` : kein Lesen.
// ============================================================
const _verworfenHoerer = new Set(); const VERWORFEN_FELDER = Object.freeze(["name", "tel", "email", "start", "bueroFunktion", "geburtstag", "eintritt", "austritt", "datevPersonalnr", "urlaubTage", "nichtAbrechnen", "einsatzbereich", "einsatzbereichAb", "geloescht", "kontoId"]);
/** Abonniert die Meldung `[{ ref, name, felder }]` ; gibt das Abbestellen zurück. */
export function aufFelderVerworfen(fn) { if (typeof fn === "function") _verworfenHoerer.add(fn); return () => _verworfenHoerer.delete(fn); }

async function verworfeneFelderMelden(basis, geschrieben) {
  const akt = verlaufAkteur() || {};
  if (!basis || !geschrieben || !Array.isArray(geschrieben.mitarbeiter) || !akt.drole || fichenServerLesbar(akt.drole, akt.droles)) return null;
  const vorher = new Map(((basis && basis.mitarbeiter) || []).filter((m) => m && m.id != null).map((m) => [String(m.id), m]));
  const refs = stammdatenUnterschied(basis, geschrieben).geaendert.map((z) => String(z.ref)).filter((ref) => vorher.has(ref));
  if (!refs.length) return null;
  let ist;
  try { ist = await sGet(STAMMDATEN_KEY, null); } catch { return null; }
  const jetzt = new Map(((ist && ist.mitarbeiter) || []).filter((m) => m && m.id != null).map((m) => [String(m.id), m]));
  const gleich = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
  const funde = [];
  for (const ref of refs) {
    const soll = geschrieben.mitarbeiter.find((m) => m && String(m.id) === ref); const alt = vorher.get(ref); const da = jetzt.get(ref);
    if (!soll || !da) continue;
    const felder = [...new Set([...Object.keys(soll), ...Object.keys(alt)])].filter((k) => VERWORFEN_FELDER.includes(k) && !gleich(soll[k], alt[k]) && !gleich(soll[k], da[k])).sort();   // R355 (Ende-zu-Ende) : nur Felder, die ein Schirm von lohn bearbeitet — die Normalisierung (funktionen …) ist keine Geste
    if (felder.length) funde.push({ ref, name: soll.name || alt.name || "", felder });
  }
  if (!funde.length) return null;
  console.warn("[stammdaten] vom Server nicht übernommen (nur Verwaltung/Administrator):", funde);
  for (const fn of _verworfenHoerer) { try { fn(funde); } catch { /* ein Hörer hält die Tür nie auf */ } }
  return funde;
}

/** 28.10.2026 · EXT-33 · S02 — LE RAPPROCHEMENT DEVIENT UN PAS EXPLICITE.
 *  `stammdatenLesen` n'écrit plus (quellenRegister.js : abgleichBeimLesen
 *  aktiv:false pour verwaltung et lohn). Ce pas-ci fait, sur demande, ce que
 *  la lecture faisait en silence : en mode `tables`, le bloc gagne et retourne
 *  aux lignes (fiches, puis taux). Mêmes gardes (droits, rappel des refus),
 *  même comptage. Rend le bilan des deux domaines — des cas, jamais un nom ni
 *  une valeur. Appelé par la Diagnose (bloc « Lesequelle »). */
export async function stammdatenAbgleichen() {
  const [sd, ls] = await Promise.all([sGet(STAMMDATEN_KEY, null), lohnsaetzeLesen()]);
  if (stammdatenBackend() === "tables" && sd) await fichenAbgleichen(sd, true);
  if (lohnBackend() === "tables" && ls) await lohnAbgleichen(ls, true);
  const d = abgleichBilanz().domaenen || {};
  return { verwaltung: { ...(d.verwaltung || {}) }, lohn: { ...(d.lohn || {}) } };
}

// ============================================================
//  R355 · 28.10.2026 — Ende-zu-Ende lohn (Koordinator #25 6479394856),
//  Schritt ① rot : « Keine Berechtigung — rollen ändert nur, wer das Recht
//  dazu hat ». `normSd` legt IMMER `rollen` (ROLLEN_DEF + Haus) in die
//  Stammdaten ; der Server hält `rollen` und `dispoPin` « streng » unter
//  config.write (20261028020700). Ein Profil OHNE config.write schreibt sie
//  daher gar nicht mit : fehlt das Feld, behält der Server seinen Stand
//  (app_state_pfad_ohne). Mit config.write : wie bisher. Kein Recht gelockert.
//  Nur beim Schreiben selbst : der Vergleich mit `letzterBlob` (n°429) bleibt.
// ============================================================
const ohneKonfigSchreiben = (schreiben, drole) => (k, v, ...rest) => schreiben(k, k === STAMMDATEN_KEY ? ohneKonfigTeil(v, drole) : v, ...rest);
export const KONFIG_FELDER_STRENG = Object.freeze(["rollen", "dispoPin"]);
const CONFIG_WRITE_SERVER = ["master", "chefin"];   // config.write : Administrator, GF (rolle_aus_drole)
function ohneKonfigTeil(blob, drole) {
  if (!blob || typeof blob !== "object" || DEMO) return blob;   // ohne Server (Demo) behält niemand das Feld : dort bleibt der Blob ganz
  const akt = verlaufAkteur() || {};
  const rollen = [drole, akt.drole, ...(Array.isArray(akt.droles) ? akt.droles : [])].filter(Boolean).map(String);
  if (!rollen.length || rollen.some((r) => hatRecht("config.write", r, CONFIG_WRITE_SERVER))) return blob;
  if (!KONFIG_FELDER_STRENG.some((k) => Object.prototype.hasOwnProperty.call(blob, k))) return blob;
  const out = { ...blob };
  for (const k of KONFIG_FELDER_STRENG) delete out[k];
  return out;
}

// ============================================================
//  K3-STUNDENLOHN · 30.10.2026 — MELDUNG DES INHABERS NR. 12 (#20 6521827583) :
//  « Man kann den individuellen Stundenlohn nicht eintragen. »
//
//  `lohnZuerst` envoie chaque taux avec la valeur LUE DANS LE KV (`alt`) ;
//  `lohnsatz_schreiben` la compare à la TABLE (20261010150000:179). Quand la
//  table traîne derrière le KV — un état du KV que l'ancien miroir n'a pas
//  repris (le constat `lese_abw lohnsaetze`, K4 #43 6522290457) — chaque saisie
//  de ce taux tombait en `satz_geaendert` : message de collision, KV intact,
//  le champ revenait à l'ancien chiffre, et le rechargement n'y changeait rien
//  (le rapprochement à la lecture est éteint, quellenRegister.js `aktiv:false`).
//
//  ICI : avant de dire « collision », on relit le KV. S'il porte encore ce que
//  la page a lu, personne n'est passé entre-temps : c'est la table qui est en
//  retard. Elle est alors amenée au nouvel état (le KV gagne, comme
//  `lohnsaetze_uebernehmen`), chaque ligne avec ce qu'ELLE porte comme `alt` —
//  la même porte, le même droit, la même transaction. Si le KV a bougé, c'est
//  une vraie collision : `false`, et l'appelant la dit comme avant. Un second
//  refus de la porte reste lui aussi une collision. Banc :
//  `__tests__/stundenlohn/k3-stundenlohn-individuell-pglite.test.js`.
// ============================================================
async function tabelleNachziehen(altLs, neuLs) {
  let kv, ist;
  try { kv = await sGet(LOHNSAETZE_KEY, null); ist = await lohnZeilenLesen(); }
  catch { return false; }
  // K4-PRÜFER-SL 6523498889 : `sGet` vient de reposer la version CAS de la clé — l'écriture qui suit ne verra donc
  // plus un changement d'autrui. On exige le KV ENTIER tel que la page l'a lu (taux, zuschlaege, vma, tout champ),
  // clés triées (jsonb réordonne). Le moindre écart : collision, comme avant.
  if (!gleicherWert(kv, altLs)) return false;
  const liste = lohnAenderungen(lohnKarte(neuLs), ist);
  try { if (liste.length) await lohnSchreiben(liste); }
  catch (e) { if (e && e.code === "satz_geaendert") return false; throw e; }
  abgleichZaehlen("lohn", "nachgezogen");
  // Une écriture groupée dans les barèmes laisse sa trace, comme `lohnAbgleichen` (K3-PRÜFER-G 6522868275, ①).
  if (liste.length) {
    try {
      await logEreignis({ domaene: "lohn", aktion: "lohn_tabellen_nachgezogen", ref: "state:lohnsaetze",
        details: { anzahl: liste.length, grund: "Tabelle hinkte dem KV nach (beim Speichern nachgezogen)" } });
    } catch { /* journal best-effort */ }
  }
  return true;
}

/** Égalité de valeur JSON, indépendante de l'ordre des clés (jsonb les réordonne). */
function gleicherWert(a, b) {
  const norm = (v) => (Array.isArray(v) ? v.map(norm)
    : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, norm(v[k])])) : v);
  return JSON.stringify(norm(a ?? null)) === JSON.stringify(norm(b ?? null));
}

// ============================================================
//  K1-UMZUG-U3 (31.10.2026, Koordinator #43 6541726201) — DOMÄNE lohnsaetze
//  AM KERN (K1-UMZUG-U1, lib/schreibZeile.js, #43 6542012254). Bei
//  read_from["schreib_zeile.lohnsaetze"] = "ein" (Standard AUS) schreibt
//  JEDES sSet(state:lohnsaetze) — Fiche (oben), VMA (modules/lohn/repository.js),
//  Kaskade, Backup — nur die geänderten Zeilen (eine je Person, je ein Wert-Teil)
//  an kv_zeilen_setzen, nicht mehr den Blob ; der Server zieht die KV-Kopie nach.
//  Spezifikation = lib/kvEintraege.js SPEC (= Migration 20261031163310).
//  Ajouté EN FIN DE FICHIER (les liens citent lohnsaetze.js par numéro de ligne).
// ============================================================
import { u3ZeilenAnmelden, saetzeVormerken, alsTeilGelesen as lohnTeilGelesen } from "./umzugU3Zeilen.js";
import { eintragSpec } from "./kvEintraege.js";
import { zeileSchreibenAn as lohnZeileAn } from "./schreibZeile.js";
try { u3ZeilenAnmelden({ domaene: "lohnsaetze", re: /^state:lohnsaetze$/, teile: eintragSpec(LOHNSAETZE_KEY).teile, saetze: true }); }
catch (e) { console.warn("[umzug-u3] lohnsaetze nicht an der Zeilen-Tür angemeldet — der heutige Weg gilt", e); }   // Bänke mit gestelltem storage.js : ohne Tür = heutiger Weg

// K1-UMZUG-U3 · Deploy-Urteil U3 @ 7a9136ea3, BEFUND 1 — unter read_from.lohn = tables liefen Tabelle
// (lohnsatz_schreiben, je Satz) und KV (Zeile je Person) auseinander, wenn zwei Geräte zwei Felder
// derselben Person zugleich änderten. AUS (Standard) : lohnZuerst, byte-gleich wie heute. EIN
// (schreib_zeile.lohnsaetze) : die Sätze dieser Geste werden NUR vorgemerkt ; die Tür der Zeile
// (lib/umzugU3Zeilen.js) schickt sie mit der Zeile in EINER Transaktion (lohnsaetze_zeile_setzen,
// Migration 20261031173310) — ist die Zeile ein Konflikt, ist auch kein Satz geschrieben. Schreibt die
// Tür nicht (Teilsicht, nicht als Zeile ausdrückbar, Server AUS, Tür fehlt), läuft lohnZuerst wie heute
// VOR dem Blob. Die Berechnung (lohnKarte / lohnAenderungen, Rundung) bleibt dieselbe.
async function lohnZuerstOderMitZeile(altLs, neuLs) {
  const an = (() => { try { return lohnZeileAn("lohnsaetze") && !lohnTeilGelesen(LOHNSAETZE_KEY); } catch { return false; } })();
  if (!an) return lohnZuerst(altLs, neuLs);
  saetzeVormerken(LOHNSAETZE_KEY, neuLs, lohnAenderungen(lohnKarte(neuLs), lohnKarte(altLs)), () => lohnZuerst(altLs, neuLs));
}
/** Bank : der Schritt « Sätze » von stammdatenSchreiben (unter read_from.lohn = tables), so wie die Fiche ihn geht. */
export const _lohnZuerstOderMitZeileFuerBank = (altLs, neuLs) => lohnZuerstOderMitZeile(altLs, neuLs);
// ============================================================
//  VW-15 (TRAIN-42 l.110) — LA VERWALTUNG NE PURGE PLUS CE QUE LE SERVEUR LUI
//  REFUSE DE PURGER. Interrupteur `verwaltung:loehne_nicht_purgen`, AUS.
//
//  LE SIGNALEMENT (ORDRES-LOT-19, simulation KW46) : « les taux Std. sont
//  effacés après une modification des fiches par la Verwaltung ».
//
//  LA MESURE, pièce par pièce, sans toucher à la production :
//   · le client dépose TOUJOURS le blob par `ohneLohnTeil` (l.661) : c'est la
//     faille n°370, geste 4 — le blob hérité se nettoie à la première
//     sauvegarde de n'importe qui, et deux bancs l'exigent
//     (`n370-die-loehne-hinter-dem-schloss`, `agenten-rollen-lohnsaetze-am-netz`) ;
//   · le serveur, lui, REFUSE ce retrait à qui n'a pas `config.write` :
//     projection `"loehne":{"g":"-"}` (20261028020400), mesurée sous un vrai
//     Postgres par `p059-1-lohn-darf-blob-ein-pglite` ③ — la Verwaltung reçoit
//     `42501`, pendant que la Geschäftsführung (④) et le Lohnbüro (①, sous son
//     propre interrupteur) passent.
//  Les deux décisions sont justes chacune de son côté et se heurtent sur UN
//  profil : tant que le blob de production porte encore `loehne`, CHAQUE
//  enregistrement de Stammdaten par la Verwaltung part avec un retrait que le
//  serveur refuse.
//
//  LA RÈGLE, en une phrase : un profil qui n'écrit pas la clef de paie
//  (`lohnWeg` faux) ne RETIRE pas non plus du blob ce qu'il y a lu — il le
//  repose tel quel. Il n'AJOUTE rien et ne CHANGE rien : la valeur reposée
//  vient de `letzterBlob`, c'est-à-dire de ce que le magasin portait déjà, et
//  jamais de `sd` (qui, pour un profil qui voit la paie, pourrait porter la
//  valeur de la clef — ce serait rouvrir n°370). Sans lecture préalable
//  (`letzterBlob === null`), on écrit comme avant : on ne devine pas.
//
//  LE NETTOYAGE DU BLOB N'EST PAS ABANDONNÉ : il reste le geste de ceux à qui
//  le serveur l'accorde — `chefin`, `master`, et `lohn` sous
//  `stammdaten.loehne_entfernen_lohn`. On cesse seulement de l'envoyer de la
//  part de qui ne peut que se le faire refuser.
//
//  CE QUE CET INTERRUPTEUR CONTREDIT, ET QUE JE NOMME : allumé, il contredit
//  une phrase écrite d'un banc existant — « un blob hérité se nettoie à la
//  première sauvegarde de N'IMPORTE QUI — ici la Verwaltung »
//  (`agenten-rollen-lohnsaetze-am-netz`). ÉTEINT (défaut), ce banc reste vert
//  et l'app est l'app d'aujourd'hui à l'identique. Allumer est donc une
//  décision, pas un correctif : elle appartient au propriétaire.
//  Fiche : docs/schalter/verwaltung-loehne-nicht-purgen.md.
// ============================================================
export const VW15_SCHALTER = "verwaltung:loehne_nicht_purgen";
/** L'interrupteur est-il allumé ? Toute erreur de lecture vaut ÉTEINT. */
export function loehneNichtPurgenAn() {
  try { return schalterAn(VW15_SCHALTER) === true; } catch { return false; }
}
/** Le blob à déposer. Sous l'interrupteur, et seulement pour un profil qui
 *  n'écrit pas la clef de paie, les champs de paie que CE BLOB portait déjà
 *  (`letzterBlob`) y restent : on ne purge pas ce que le serveur refuse de
 *  nous laisser purger. Pur à l'exception de la lecture de `letzterBlob`. */
function blobLohnBewahren(blob, lohnWeg) {
  if (lohnWeg || blob == null || letzterBlob == null || !loehneNichtPurgenAn()) return blob;
  const out = { ...blob };
  let bewahrt = 0;
  for (const f of LOHN_FELDER)
    if (letzterBlob[f] != null && out[f] === undefined) { out[f] = letzterBlob[f]; bewahrt += 1; }
  return bewahrt ? out : blob;
}
