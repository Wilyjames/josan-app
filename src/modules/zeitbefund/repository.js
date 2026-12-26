// ============================================================
//  LE REPOSITORY DU ZEITBEFUND — SEPT COMMANDES, UNE SEULE PORTE DE DROITS.
//  29.09.2026 · update 17, clause 226 du Wortlaut ; phase C bis du concept
//  (Wortlaut 219). Fondations F2 (trois couches, provenance par valeur) et F3
//  (le magasin par ligne).
//
//  CE QUE CETTE PORTE CHANGE, ET CE QU'ELLE NE CHANGE PAS.
//
//  Elle ne remplace AUCUN magasin aujourd'hui. Les quatre clés d'hier
//  (`state:anwesen`, `state:ist`, `state:durchfuehrung`, `state:antraege`)
//  restent la vérité tant qu'un lecteur les lit — ils sont NOMMÉS plus bas,
//  fichier par fichier, pour que le jour de la bascule (n°461) se décide sur
//  une liste et pas sur une impression. Chaque commande écrit donc DEUX fois :
//  la case d'hier par le miroir, et la provenance dans le sidecar du jour.
//
//  CE QU'ELLE APPORTE, ET QUI N'EXISTAIT NULLE PART :
//   · UNE entrée de droits pour toute la saisie des heures (`zeitbefund`),
//     là où cinq écrans jugeaient chacun le leur ;
//   · la PROVENANCE de chaque valeur — qui, quand, par quel canal — que les
//     quatre clés ne savent pas porter ;
//   · les CORRECTIONS avec leur catégorie, leur texte et leur « gesehen » ;
//   · la garde du MOIS CLOS sur TOUTES les portes, pas seulement celle de la
//     Durchführung (§5.2 : après la clôture, corriger n'est plus corriger).
//
//  CE QU'ELLE NE FAIT PAS, ET POURQUOI C'EST VOULU.
//
//  `durchfuehrungSetzen` ne réécrit pas le constat : elle APPELLE
//  `durchfuehrungRepository.setzen`. Ce constat traîne avec lui la cloche
//  `kritisch` du Mitarbeiter, la note de fiabilité (−5, déduplication par
//  Schicht), le conducteur de la Fahrgemeinschaft et la garde du mois clos —
//  quatre retombées écrites, mesurées, et payées par S63 et le SCÉNARIO 1B.
//  Les recopier ici en ferait une seconde version qui divergerait au premier
//  correctif (doctrine S-072, la loi de `durchfuehrung/repository.js`).
//
//  CONSÉQUENCE ASSUMÉE, ET DITE : la porte interne garde SON domaine
//  (`durchfuehrung`). Un profil `lnb` — que la clause 226 met dans
//  `zeitbefund` — n'y écrit donc pas, et reçoit le refus NOMMÉ de cette porte.
//  C'est juste : le LN-Management lit la journée, il ne décide pas si un homme
//  a fait sa Schicht. Un garde existant ne s'affaiblit jamais
//  ([[rouge-se-corrige-sans-demander]]).
//
//  DOCTRINE B (écriture échouée) : toutes les écritures passent par
//  `seriellesRepository` / `sSeriell`, donc par la file qui réessaie. Une
//  saisie hors ligne attend, elle ne se perd pas et ne ment pas.
// ============================================================
import { sGet, sSet, sSeriell, seriellesRepository } from "../../lib/storage.js"; import { istUngelesen } from "../../lib/monatUngelesen1224.js"; import { auditFix1208An } from "../lohn/auditFix1208.js"; import { mindestGrundPruefen } from "../lohn/mindestGrund.js";   // 09.11.2026 · LN-OPTIMIERUNG ⑨
import { torWache } from "../../lib/torwache.js";
import { queryClient } from "../../data/queryClient.js";
import { clean, namensSchluessel } from "../../lib/format.js"; import { ABWESENHEIT_TYPEN, abwesenheitUeberschneidung, abwesenheitDatumFehler, ueberschneidungZeitraum, ueberschneidungWort, DATUM_UNGUELTIG_TEXT } from "../abwesenheit/logic.js";
import { darfSchreiben, schreibRechteAktuell } from "../../lib/roles.js"; import { logEreignis, akteurPerson, verlaufAkteur, zugriffVerweigert } from "../../lib/verlauf.js"; import { unpackWeek } from "../../lib/woche.js"; import { istZellenMaId, istZelle, istMaIdWahl } from "./istMaId.js"; import { zbMaIdFuellen } from "./zbMaId.js"; import { istMaRolle, istGeprueft, maZeitFehler, pruefStempel } from "./maRecht.js";   // EXT-20 (même ligne : les lignes de ce fichier sont citées par LAUF-4)
import { abschlussRepository } from "../abschluss/repository.js"; import { monatSicherGelesen, alsGeschlossenUnlesbar, MONAT_UNLESBAR } from "../abschluss/monatUnlesbar.js";   // H3 (06.11.2026)
import { korrekturPruefen } from "../durchfuehrung/abschluss.js"; import { normierteIstZeit, dwKey } from "../durchfuehrung/logic.js";
import { durchfuehrungRepository } from "../durchfuehrung/repository.js";
// 29.09 (Gate Sweep) : une Meldung d'absence est une décision qui attend sa
// qualification — la cloche part vers l'Einsatzleitung, best-effort.
import { notificationsRepository } from "../notifications/repository.js"; import { schalterAn } from "../../data/backendFlag.js"; import { montagVonWeekTag } from "../../lib/dates.js";   // M2 12.11
import { tt } from "../../i18n.js";
import { zurueckInAlteSchluessel, praesenzBrancheVon, eKey, homonymAn, istGehoertZu, anwesenGehoertZu } from "./adapter.js"; import { tagIsoAus, tagDeutsch } from "./zeitTag.js";   // audit 11.11
import { ZEITBEFUND_KEY, ZEITBEFUND_QK, zeitbefundId,
  quelleVon, quelleFehler, praesenzStatusFehler, praesenzGrundFehler, sakraFehler,
  korrekturFehler, korrekturKategorieLabel, korrekturKategorieAus, gesehenFehler, nachPlanFehler, IST_DAUER_NULL, IST_IN_DER_ZUKUNFT, BEFUND_IN_DER_ZUKUNFT, tagInDerZukunft, IST_PLAUSIBEL_MAX_MINUTEN, IST_UNPLAUSIBEL_LANG, istBruttoMinuten, gleicheUhrzeit, SAKRA_HEBT_QUALIFIZIERUNG_NICHT_AUF } from "./logic.js"; import { heuteIso, berlinTagPlus } from "../../lib/dates.js";
// 30.09.2026 · update 16 (clauses 222 et 223) — les règles du décompte du
// Lohn-Manager vivent en logique pure, à côté, et se prouvent sans magasin.
import { ABRECHNUNG_ART, BLICK_ZIELE, abrechnungFehler, abrechnungRolleFehler,
  abrechnungsEintraege, abweichungVon, artVon, blickStand,
  minutenZahl,
  // 01.10.2026 · décisions 40 et 41 : la porte du Nachtrag et la pièce par
  // le dépôt existant — règles pures, prouvées sans magasin.
  nachtragRolleFehler, NACHTRAG_OHNE_GRUND, NACHTRAG_MONAT_OFFEN,
  belegNorm, letzteAbrechnung } from "./abrechnung.js";
import { istSchritteNachholen } from "./istSchritte.js"; import { schichtFahrtNachtragAn } from "./schichtFahrtNachtrag.js";   // T41 P1 P19
import { zf06An, zf06Nachpruefen, spiegelKeyTeile } from "./zf06Spiegel.js";   // T44 P1 P56 (ZF-06) : une case sans ligne miroir se voit — cle zeitbefund:zf06_restrisiken, AUS
import { maLohnGlockeSenden, korrekturGlocke, abrechnungGlocke, korrekturGlockeWeg, maLohnGlockeZurueckziehen } from "./maLohnSicht.js"; import { abschlussWecken } from "../abschluss/monatVeraendertSchalter.js"; import { qualifiziertGlockeAus } from "./qualifiziertGlocke.js"; import { istAbweichungGlockeAus } from "./istAbweichungGlocke.js"; import { durchfuehrungErwartetFehler } from "./durchfuehrungErwartet.js";   /* n°237 (a) : `erwartet` obligatoire sous clé AUS */   // T44 · 42 PN-20 : réveiller l'Abschluss, ÉTEINT

// ------------------------------------------------------------
//  LES LECTEURS DES ANCIENNES CLÉS — LA LISTE NOMMÉE.
//
//  Clause 226 : « les écritures […] sont miroitées vers les anciennes clés
//  TANT QU'UN LECTEUR LES LIT ENCORE ». Le jour où une de ces listes devient
//  vide, la clé correspondante peut devenir une projection (n°461) puis
//  cesser. Tant qu'elle ne l'est pas, le miroir reste — et le rapport le dit.
//
//  Cette liste est une MESURE (balayage du dépôt le 29.09.2026), pas une
//  impression. La sauvegarde, la sortie d'usine et la cascade de suppression
//  n'y figurent pas : elles manipulent la clé sans lire la journée.
//
//  29.09.2026 · APRÈS Z3 — ATTENTION, NE VIDEZ PAS CETTE LISTE. Les lecteurs
//  nommés ci-dessous n'indexent plus les anciennes clés à la main : ils
//  passent par la carte (`leser.js`) et par l'adaptateur. Il serait tentant
//  d'en conclure qu'ils « ne lisent plus » et de retirer leur ligne.
//
//  CE SERAIT FAUX, ET CHER. Les FAITS vivent toujours dans les anciennes
//  clés : l'adaptateur les RELIT, il ne les remplace pas. Tant que le
//  déversement n'a pas eu lieu, `state:anwesen`, `state:ist` et
//  `state:durchfuehrung` restent la vérité, et `spiegelNoetig` est ce qui
//  garantit qu'une écriture par les commandes y arrive. Une liste vidée par
//  erreur arrêterait le miroir sans arrêter les lectures : les écrans
//  continueraient d'afficher l'ancien état pendant que les commandes
//  écriraient dans le vide — un faux vert de plus, et le pire de tous.
//
//  Ce que Z3 a changé, c'est le CHEMIN : un seul, nommé, mesurable. Ce que la
//  liste dit reste vrai jusqu'au déversement, et c'est LUI qui la videra.
// ------------------------------------------------------------
export const ALTE_LESER = {
  "state:anwesen": [
    // Z3 : par la carte (`leser.js`) — le fait, lui, est toujours ici.
    "src/modules/ln/klaerung.js#praesenzVergleich (par la carte, depuis Z3)",
    "src/modules/durchfuehrung/components/PraesenzKontrolle.jsx",
    "src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx",
    "src/legacy/App.jsx (Präsenz-Kontrolle, Sakra-Mappe)",
  ],
  "state:ist": [
    "src/modules/lohn/logic.js (la paie : mois, Verlauf, détail — par la carte, depuis Z3)",
    "src/modules/lohn/nachweis.js#nachweisMonat (le Stundenzettel — par la carte, depuis Z3)",
    "src/lib/lnw.js#lnwZeile (la feuille client — par la carte, depuis Z3)",
    "src/modules/durchfuehrung/abschluss.js#abschlussDatenJeSchicht (par la carte, depuis Z3)",
    "src/lib/lohn.js#istEinsatz (l'autorité des heures retenues : lit ce qu'on lui donne)",
    "src/modules/dokumentation/buecher/einsatzleitung.js",
    "src/legacy/App.jsx (Ist-Zeiten, Lohn-Monat)",
  ],
  "state:durchfuehrung": [
    "src/lib/woche.js#durchfuehrungStatus (la source de toutes les listes d'Einsätze)",
    "src/modules/durchfuehrung/*",
    "src/modules/dokumentation/buecher/einsatzleitung.js",
  ],
};

/** Vrai tant qu'au moins un lecteur nommé lit encore la clé. Le miroir se
 *  décide par cette question, jamais par un drapeau posé à la main. */
export const spiegelNoetig = (key) => ((ALTE_LESER[key] || []).length > 0);

const invalidiere = () => {
  try {
    queryClient.invalidateQueries({ queryKey: ZEITBEFUND_QK });
    queryClient.invalidateQueries({ queryKey: ["durchfuehrung"] });
    //  T44 · 42 PN-20 : un Ist validé réveille l'onglet Abschluss resté ouvert,
    //  derrière `abschluss:monat_veraendert_hinweis`. AUS : aucune relecture de plus.
    abschlussWecken(queryClient);
  } catch { /* hors React */ }
};

const jetztIso = () => new Date().toISOString();
const monatVon = (tag) => String(tag || "").slice(0, 7);   const geraetOffline = () => { try { return typeof navigator !== "undefined" && navigator.onLine === false; } catch { return false; } };   // M1.ba-01 : l APPAREIL se dit hors ligne (pas une panne du serveur)

// ------------------------------------------------------------
//  LA GARDE DU MOIS CLOS, POUR TOUTES LES PORTES.
//
//  Elle est calquée sur `korrekturKontext` (durchfuehrung/repository.js) et
//  appelle la MÊME règle pure (`korrekturPruefen`, §5.2). Elle rend `null`
//  quand la question ne se pose pas : mois ouvert, date inconnue, magasin
//  illisible. L'absence de donnée n'est pas une preuve de faute.
// ------------------------------------------------------------
async function abschlussKontext({ tag, rolle, grund, betrifftGeld = true } = {}) {
  const t = String(tag || "").slice(0, 10);
  const monat = monatVon(t);
  if (!/^\d{4}-\d{2}$/.test(monat)) return null; const laufend = heuteIso().slice(0, 7); if (monat > laufend) return null;   // M1.ba-01 (11.11, BLOQUANT TERRAIN « pointer hors ligne ») : un mois FUTUR ne se ferme jamais (abschluss/repository.js Q15 `zukunftFehler`) — rien à lire
  let geschlossen, unlesbar = false, gelesen = false;
  try { geschlossen = await abschlussRepository.istGeschlossen(monat); gelesen = true; if (geschlossen) unlesbar = istUngelesen(monat); }
  catch { unlesbar = true; }   // H3 · 06.11.2026, décision (b) : magasin illisible → la règle du mois CLOS, et le refus le dit (abschluss/monatUnlesbar.js)
  if (!geschlossen && !unlesbar) unlesbar = !monatSicherGelesen() && !(gelesen && monat === laufend && geraetOffline()); if (!geschlossen && !unlesbar) return null;   // M1.ba-01 : le mois EN COURS, appareil HORS LIGNE, dernière valeur connue « pas clos » → la saisie part en file (le Mitarbeiter pointe dans le tunnel) ; mois passé, ou lecture tombée appareil EN LIGNE : H3 inchangé — banc __tests__/ba01-ist-offline-laufender-monat.test.js
  const bis = new Date(Date.UTC(+monat.slice(0, 4), +monat.slice(5, 7), 0))
    .toISOString().slice(0, 10);
  return alsGeschlossenUnlesbar(unlesbar, korrekturPruefen({ rolle: clean(rolle).toLowerCase(), grund: clean(grund),
    schichtDatum: t, monatsabschlussBis: bis, betrifftGeld }), monat);
}

/** Le refus du mois clos, levé — ou rien. Une seule forme pour les sept
 *  portes : un refus qui change de mot selon la porte n'est plus une règle. */
async function abschlussWachePruefen(kontext) {
  if (kontext && !kontext.erlaubt) throw new Error(kontext.fehler.join(" · "));
  return kontext;
}

// ------------------------------------------------------------
//  16.10.2026 · BUGS-947 S206-8 — UNE PÉRIODE TOUCHE PARFOIS DEUX MOIS.
//
//  `abschlussKontext` juge UN jour. Les deux portes qui écrivent sur une
//  PÉRIODE — `abwesenheitEintragen` et `abwesenheitZuruecknehmen` — ne lui
//  passaient que le PREMIER jour : une absence du 28.09 au 03.10 entrait
//  entièrement alors qu'octobre était clos, et une reprise effaçait de la
//  même façon des journées d'un mois arrêté. Le verrou se pose donc sur
//  CHAQUE mois que la période traverse : le premier jour réel pour le mois
//  de départ (c'est lui que `korrekturPruefen` doit voir), puis le 1er de
//  chaque mois suivant. La borne de 120 mois arrête une date aberrante ;
//  elle n'est pas une règle métier.
// ------------------------------------------------------------
function monatsPruefTage(von, bis) {
  const v = String(von || "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return [];
  const out = [v];
  const b = String(bis || von || "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b) || b < v) return out;
  let jahr = +v.slice(0, 4);
  let monat = +v.slice(5, 7);
  for (let i = 0; i < 120; i++) {
    monat += 1;
    if (monat > 12) { monat = 1; jahr += 1; }
    const erste = `${jahr}-${String(monat).padStart(2, "0")}-01`;
    if (erste > b) break;
    out.push(erste);
  }
  return out;
}

/** Le verrou du mois sur TOUTE une période, un mois après l'autre. */
async function abschlussWacheZeitraum({ von, bis, rolle, grund, betrifftGeld = true } = {}) {
  for (const t of monatsPruefTage(von, bis)) {
    await abschlussWachePruefen(await abschlussKontext({ tag: t, rolle, grund, betrifftGeld }));
  }
}

// ------------------------------------------------------------
//  LE SIDECAR — la provenance et les corrections, et RIEN d'autre.
//
//  Il ne porte AUCUN fait que les quatre clés portent déjà : deux vérités pour
//  une journée, c'est exactement ce que l'update 17 supprime. Il porte ce
//  qu'elles ne savent pas dire.
// ------------------------------------------------------------
async function zusatzSchreiben(id, mutation) {
  if (!id) return null;
  const S = await sGet(ZEITBEFUND_KEY, {});
  const alt = S[id] || null;
  const neu = await zbMaIdFuellen(mutation(alt ? { ...alt } : null), { fremd: zbFremd(alt, { id, wer: akteurPerson(verlaufAkteur()), rolle: (verlaufAkteur() || {}).drole }) });   // ticket ma_id (lohn:zb_ma_id_1118, AUS) : le maId de la cellule s'il manque
  if (!neu) return alt;
  neu.ts = jetztIso();
  await sSet(ZEITBEFUND_KEY, { ...S, [id]: neu });
  return neu;
}

/** Le squelette d'une entrée de sidecar — jamais `{}` par défaut : chaque
 *  champ absent vaut `null`, et `null` se lit « pas mesuré ». */
const leeresZusatz = (alt, { sid, tag, person, ort }) => ({
  sid: (alt && alt.sid) || clean(sid) || null,
  tag: (alt && alt.tag) || (String(tag || "").slice(0, 10) || null),
  person: { name: clean(person && person.name) || (alt && alt.person && alt.person.name) || "",
    maId: (person && person.maId) || (alt && alt.person && alt.person.maId) || null },
  ort: ort || (alt && alt.ort) || null,
  quellen: (alt && alt.quellen) || {},
  korrekturen: (alt && Array.isArray(alt.korrekturen)) ? alt.korrekturen : [],
  klaerungRef: (alt && alt.klaerungRef) || null,
}); export const ZB_FREMD_SCHREIBEN_SCHALTER = "lohn:zb_fremd_schreiben_1118"; export const zbFremd = (alt, { id = "", wer = "", rolle = "" } = {}) => !!alt && istMaRolle(rolle) && !!namensSchluessel(wer) && namensSchluessel(wer) !== namensSchluessel((alt.person && clean(alt.person.name)) || String(id).split("|p:")[1] || ""); export const zusatzBasis = (alt, { sid, tag, person, ort }, an = (() => { try { return schalterAn(ZB_FREMD_SCHREIBEN_SCHALTER); } catch { return false; } })(), kontext = {}) => leeresZusatz(alt, an && zbFremd(alt, kontext) ? { sid, tag } : { sid, tag, person, ort });   // 150400 (CTRL 8aah, M3 duez) : AN, l'entrée EXISTANTE d'un AUTRE (session MA, identité comme le serveur : nom replié, sinon la part |p: de la clé) garde SON nom, SON maId, SON ort ; sa propre entrée, le bureau, une entrée nouvelle et AUS = la ligne du plan, comme aujourd'hui

// ------------------------------------------------------------
//  LES MIROIRS. Chaque écriture repose UNE case, jamais l'objet entier :
//  c'est la leçon de `mutiereAnwesen` (App.jsx, campagne BE) — deux plumes sur
//  le même magasin, et la seconde écrase la première au premier retard réseau.
// ------------------------------------------------------------
async function spiegelEintrag(key, schluessel, wert) {
  if (!schluessel || !spiegelNoetig(key)) return null;
  const neu = await sSeriell(key, async () => {
    const frisch = (await sGet(key, {})) || {};
    const n = { ...frisch };
    if (wert == null) delete n[schluessel]; else n[schluessel] = wert;
    await sSet(key, n, wert == null && schluessel in frisch ? { entfernen: [schluessel] } : undefined);   // 3.5.4 (Listen-Wache) : le retrait est annoncé
    return n;
  });
  //  T44 · P1 P56 (ZF-06, verdict M6 yftv) : APRÈS l écriture, une case de
  //  state:ist qui n a pas sa ligne dans ist_zeiten est un ROUGE nommé. On
  //  DÉTECTE et on JOURNALISE ; on ne refuse RIEN — un miroir en retard ne
  //  doit pas coûter ses heures à un homme. Clé AUS : pas même une lecture.
  await zf06Wache(key, schluessel, neu);
  return neu;
}

//  Hors de la file du magasin, après coup, et incapable de faire échouer
//  l écriture : tout y est avalé. Clé éteinte, la fonction rend la main avant
//  d importer quoi que ce soit.
async function zf06Wache(key, schluessel, istWert) {
  if (key !== "state:ist" || !zf06An()) return;
  try {
    const t = spiegelKeyTeile(schluessel);
    if (!t) return;
    const { istSpiegelZeilen, zf06Journal } = await import("./zf06Leser.js");
    await zf06Nachpruefen({ woche: t.woche, istWert, leser: istSpiegelZeilen, journal: zf06Journal });
  } catch { /* le guetteur ne refuse jamais, et ne casse jamais une écriture */ }
}

// ------------------------------------------------------------
//  16.10.2026 · BUGS-947 S207-1 — « SCHON ERFASST » SE DEMANDE AU MAGASIN,
//  PAS A UN INSTANTANE.
//
//  `kastenNachPlan` lisait `state:ist` UNE fois, avant la boucle, puis
//  attendait le verrou du mois pour chaque ligne. Pendant ces attentes, un
//  autre écran peut enregistrer un Ist à la main : la garde « schon erfasst »
//  regardait encore l'état d'avant, et `spiegelEintrag` écrasait des heures
//  que quelqu'un venait de saisir. La question se pose donc DANS la file du
//  magasin, sur la valeur fraîche, et la ligne repart dans `uebersprungen`.
// ------------------------------------------------------------
/** Pose une case SEULEMENT si elle ne porte encore aucune heure. Rend `true`
 *  quand elle a été posée, `false` quand une heure était déjà là. */
async function spiegelEintragWennFrei(key, schluessel, wert, eigene = async (da) => da) {   // `eigene` : la case d'une autre personne compte comme vide
  if (!schluessel) return false;
  // Miroir éteint pour cette clé : il n'y a rien à protéger, et rien à écrire.
  if (!spiegelNoetig(key)) return true;
  return sSeriell(key, async () => {
    const frisch = (await sGet(key, {})) || {};
    const da = await eigene(frisch[schluessel]);
    if (da && (clean(da.von) || clean(da.bis))) return false;
    await sSet(key, { ...frisch, [schluessel]: wert });
    return true;
  });
}

/** Retire une case SEULEMENT si elle porte encore les bornes données — dans
 *  la file du magasin, sur la valeur fraîche (BUGS-947 S206-5). `erwartet`
 *  `null` = aucune borne connue : on retire comme avant. Rend `true` quand la
 *  case a été retirée. */
async function spiegelEintragWennGleich(key, schluessel, erwartet) {
  if (!schluessel) return false;
  if (!spiegelNoetig(key)) return true;
  return sSeriell(key, async () => {
    const frisch = (await sGet(key, {})) || {};
    const da = frisch[schluessel];
    if (erwartet && da && (clean(da.von) !== clean(erwartet.von)
      || clean(da.bis) !== clean(erwartet.bis))) return false;
    const neu = { ...frisch };
    delete neu[schluessel];
    await sSet(key, neu, schluessel in frisch ? { entfernen: [schluessel] } : undefined);   // 3.5.4 (Listen-Wache)
    return true;
  });
}

const rid = () => (typeof crypto !== "undefined" && crypto.randomUUID)
  ? crypto.randomUUID()
  : "zb-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);

/** Les coordonnées d'une case — les trois clés en une fois, par l'adaptateur,
 *  qui est la SEULE autorité sur leur forme. */
const ortSchluessel = (ort) => (ort && ort.weekTag != null && ort.bi != null
  && ort.d != null && ort.pi != null)
  ? eKey(ort.weekTag, ort.bi, ort.d, ort.pi) : "";

const _roh = {
  /** Le sidecar entier — lecture pure, jamais refusée par la matrice (le droit
   *  de REGARDER vit dans les vues, pas dans la matrice d'écriture). */
  async list() { return sGet(ZEITBEFUND_KEY, {}); },

  // ============================================================
  //  ① `melden` — LE SAKRA SIGNALE, IL NE QUALIFIE PAS.
  //
  //  Clause 226 : « le Sakra signale (présent, absent, heures) pour sa propre
  //  équipe et le jour même, sans qualifier ». Les trois bornes sont dans
  //  `sakraFehler` (logique pure) ; cette porte les APPELLE, et c'est la porte
  //  — pas l'écran — qui les tient : le téléphone n'est pas la seule entrée.
  //
  //  La qualification déjà écrite par l'Einsatzleitung n'est JAMAIS effacée
  //  par un pointage (réparé le 05.09, KONF2 ④) : `sakraGrund` est la règle,
  //  elle vit chez la Durchführung, et le miroir la respecte en ne touchant
  //  pas au motif quand l'homme reste absent.
  // ============================================================
  //  `grund` EST DANS LA SIGNATURE, ET IL SERT À REFUSER. Le banc l'a mesuré :
  //  sans lui, un motif passé à cette porte était IGNORÉ EN SILENCE — la
  //  Meldung entrait, l'appelant croyait sa qualification rangée, et elle
  //  n'existait nulle part. C'est le défaut le plus cher de la maison
  //  ([[le-garde-fou-qui-cache-le-manque]]) : une garde qui accepte au lieu de
  //  refuser. Elle refuse, et elle dit qui qualifie.
  async melden({ sid, tag, person, ort, status, grund, melderTeam, schichtTeam,
    heute, melder, rolle, druck = null } = {}) {   // `druck` = { id, nachtrag } (zeitbefundWarten1226) : die Nummer des Drucks steht im Verlauf, `nachtrag` holt nach, was nach dem Setzen noch fehlte
    const stFehler = praesenzStatusFehler(status);
    if (stFehler) throw new Error(stFehler);
    const sf = sakraFehler({ melderTeam, schichtTeam, tag, heute, grund });
    if (sf) throw new Error(sf);
    const id = zeitbefundId({ sid, tag, person });
    if (!id) throw new Error(ZEITBEFUND_OHNE_IDENTITAET);
    await abschlussWachePruefen(await abschlussKontext({ tag, rolle, grund: "" }));

    const st = clean(status);
    const ts = jetztIso();
    const quelle = quelleVon({ wer: melder, wann: ts, kanal: "sakra" });
    const k = ortSchluessel(ort);
    // Le motif SURVIT à la Meldung tant que l'homme reste absent : on relit la
    // case et on reconduit ce qui y est, au lieu de la réécrire à blanc.
    let vorher = null, roh = null;
    if (k) {
      const A = (await sGet("state:anwesen", {})) || {};
      roh = A[k] || null; vorher = await eigeneCase(roh, ort, person, anwesenGehoertZu); if (clean(status) === "offen" && vorher && await vonLeitungQualifiziert(id, vorher)) throw new Error(tt(SAKRA_HEBT_QUALIFIZIERUNG_NICHT_AUF));   // n° 27 · D3
    }
    const vorherGrund = (vorher && typeof vorher === "object" && clean(vorher.st) === "abwesend" && clean(vorher.grund)) || "";   // audit 11.11 : seul le motif d'une ABSENCE se reconduit — celui resté sur une case « anwesend » (écrite avant) ne qualifie pas l'absence suivante
    // Le motif RECONDUIT — jamais celui de l'appelant : `sakraFehler` vient de
    // refuser tout motif venant du téléphone. Ce nom-là est distinct du
    // paramètre `grund` pour que personne ne puisse les confondre en relisant.
    const behaltenerGrund = st === "abwesend" ? vorherGrund : "";
    const wieDruck = !!(druck && druck.nachtrag && vorher && clean(vorher.st) === st);
    if (k && !wieDruck && !(st === "offen" && roh && !vorher)) {   // « offen » n'efface pas le fait d'une autre personne
      await spiegelEintrag("state:anwesen", k, st === "offen" ? null
        : { st, ...(behaltenerGrund ? { grund: behaltenerGrund } : {}), ts,
          name: clean(person && person.name) });
    }
    await zusatzSchreiben(id, (alt) => {
      const z = zusatzBasis(alt, { sid, tag, person, ort }, undefined, { id, wer: melder, rolle });   // 150400 (CTRL 8aah, M3 duez)
      z.quellen = { ...z.quellen, praesenz: quelle };
      return z;
    });
    await logEreignis({ domaene: "zeitbefund", aktion: "zeitbefund_gemeldet", ...(druck ? { id: druck.id } : {}),
      akteur: clean(melder) || null, rolle: rolle || null,
      vorher: wieDruck ? null : (vorher && typeof vorher === "object" ? clean(vorher.st) : clean(vorher)) || "offen",
      nachher: st, grund: behaltenerGrund || null,
      ref: { id, sid: clean(sid) || null, tag: String(tag || "").slice(0, 10) || null,
        name: clean(person && person.name) || null },
      details: { kanal: "sakra", ...ersetztSpur(roh, vorher) } });
    // Une absence signalée attend sa qualification : l'Einsatzleitung reçoit
    // la cloche (id déterministe : une seconde Meldung du même fait remplace
    // la première). Best-effort — une cloche muette n'annule pas la Meldung.
    if (st === "abwesend") {
      try {
        await notificationsRepository.sende({
          an: "dispo:einsatzleiter", typ: "zeitbefund_gemeldet", prioritaet: "wichtig",
          id: "zeitbefund:" + id,
          titel: tt("Anwesenheit gemeldet — bitte qualifizieren"),
          text: `${clean(person && person.name)} · ${tagDeutsch(tag)}`,
        });
      } catch (e) { console.warn("[zeitbefund] notification", e); }
    }
    invalidiere(); if (st !== "abwesend") qualifiziertGlockeAus(notificationsRepository, id, vorher, vorher ? k : "");   // nuit 21.11 : le Sakra corrige — la cloche de l'absence tombe (clé AUS, tâche de fond)
    return { id, status: st, grund: behaltenerGrund || null, quelle };
  },

  // ============================================================
  //  ② `qualifizieren` — L'EINSATZLEITUNG TRANCHE, ET LE MOTIF EST PFLICHT.
  //
  //  L'autre moitié de la DÉCISION 38. `praesenzGrundFehler` (durchfuehrung/
  //  logic.js, S05) est la règle : « une absence sans motif n'est pas un
  //  constat ». Elle est APPELÉE, jamais recopiée — c'est ce motif, et lui
  //  seul, qui distingue l'homme qu'on sanctionne de l'homme qu'on plaint.
  // ============================================================
  async qualifizieren({ sid, tag, person, ort, status, grund, akteur, rolle,
    kanal = "einsatzleiter", erwartet = null, druck = null } = {}) {   // REV-ZB-19 : `erwartet` = le statut de présence que l'écran VOYAIT (absent : pas de contrôle)
    const stFehler = praesenzStatusFehler(status);
    if (stFehler) throw new Error(stFehler); if (clean(status) === "anwesend" && tagInDerZukunft(tag, heuteIso())) throw new Error(tt(BEFUND_IN_DER_ZUKUNFT));   // P022-1 : pas de présence constatée avant le jour de la Schicht
    const gFehler = praesenzGrundFehler(status, grund);
    if (gFehler) throw new Error(gFehler);
    const kFehler = quelleFehler(kanal);
    if (kFehler) throw new Error(kFehler);
    const id = zeitbefundId({ sid, tag, person });
    if (!id) throw new Error(ZEITBEFUND_OHNE_IDENTITAET);
    await abschlussWachePruefen(await abschlussKontext({ tag, rolle, grund }));

    const st = clean(status), g = clean(status) === "abwesend" ? clean(grund) : "";   // audit 11.11 : le motif appartient à l'ABSENCE — « anwesend » gardait « krank » (le champ de l'écran), et la Meldung suivante du Sakra le ressortait comme qualification
    const ts = jetztIso();
    const quelle = quelleVon({ wer: akteur, wann: ts, kanal });
    const k = ortSchluessel(ort);
    let vorher = null, roh = null, wieDruck = false;
    if (k) {
      const A = (await sGet("state:anwesen", {})) || {};
      roh = A[k] || null; vorher = await eigeneCase(roh, ort, person, anwesenGehoertZu);
      // 17.10.2026 (BUGS-947 · train 4, D1) — LE MEME VERDICT REPOSE N'EST
      // PAS UNE DECISION : la case porte deja ce statut et ce motif, le
      // second clic la rend telle quelle — pas de nouveau ts, pas de seconde
      // ligne au Verlauf. Un statut ou un motif DIFFERENT reste une vraie
      // decision et passe.
      const vSt = (vorher && typeof vorher === "object" ? clean(vorher.st) : clean(vorher)) || "offen";
      const vG = (vorher && typeof vorher === "object" && clean(vorher.grund)) || "";
      wieDruck = !!(druck && druck.nachtrag) && vSt === st && vG === g;
      if (vSt === st && vG === g && !wieDruck) { qualifiziertGlockeAus(notificationsRepository, id, vorher, k); return { id, status: st, grund: g || null, schon: true }; } if (!wieDruck && erwartet != null && praesenzBrancheVon(vorher).status !== (clean(erwartet) || "offen")) throw new Error(tt(PRAESENZ_INZWISCHEN));   /* 25.12. : « unterwegs », « vorort », « feierabend » vom Telefon sind keine Präsenz, der Schirm zeigt « offen » ; verglichen wird, was er zeigt */   // REV-ZB-19 : un autre a qualifié depuis l'écran — rien n'est écrit
      if (!wieDruck) await spiegelEintrag("state:anwesen", k, st === "offen" ? null
        : { st, ...(g ? { grund: g } : {}), ts, name: clean(person && person.name) });
    }
    await zusatzSchreiben(id, (alt) => {
      const z = leeresZusatz(alt, { sid, tag, person, ort });
      z.quellen = { ...z.quellen, praesenz: quelle };
      return z;
    });
    await logEreignis({ domaene: "zeitbefund", aktion: "zeitbefund_qualifiziert", ...(druck ? { id: druck.id } : {}),
      akteur: clean(akteur) || null, rolle: rolle || null,
      vorher: wieDruck ? clean(erwartet) || "offen" : (vorher && typeof vorher === "object" ? clean(vorher.st) : clean(vorher)) || "offen",
      nachher: st, grund: clean(grund) || null,
      ref: { id, sid: clean(sid) || null, tag: String(tag || "").slice(0, 10) || null,
        name: clean(person && person.name) || null },
      details: { kanal, ...ersetztSpur(roh, vorher) } });
    invalidiere(); qualifiziertGlockeAus(notificationsRepository, id, vorher, k);   // nuit 21.11 : la cloche « bitte qualifizieren » suit le fait (clé AUS, tâche de fond)
    return { id, status: st, grund: g || null, quelle };
  },

  // ============================================================
  //  ③ `istSetzen` — LE RÉEL, À CÔTÉ DU PRÉVU, JAMAIS PAR-DESSUS.
  //
  //  Wortlaut, entrée 109 : « l'Ist se corrige À LA MAIN, il ne se déduit pas
  //  du plan ». Le plan n'est pas touché d'une ligne ici — il vit dans la
  //  semaine, et `zeitbefundAus` ne fait que le recopier en lecture.
  //
  //  `abgleich` (le `st` du magasin) reste à l'appelant : c'est lui que
  //  `istEinsatz` (lib/lohn.js l. 586) relit pour décider si la paie prend le
  //  réel. Le poser d'office ici déciderait de la paie à la place de
  //  l'Einsatzleitung.
  // ============================================================
  async istSetzen({ sid, tag, person, ort, von, bis, pause = null, abgleich = null,
    planNetto = null, akteur, rolle, kanal = "einsatzleiter", grund = "", langBestaetigt = false, erwartet = null, druck = null } = {}) {   // PR-dispo-c-12 : `erwartet` = les heures que l'écran a VUES (Freigeben)   // P092-2 : `langBestaetigt` = l'écran a fait confirmer une plage > IST_PLAUSIBEL_MAX_MINUTEN
    const kFehler = quelleFehler(kanal);
    if (kFehler) throw new Error(kFehler);
    const id = zeitbefundId({ sid, tag, person });
    if (!id) throw new Error(ZEITBEFUND_OHNE_IDENTITAET);
    const k = ortSchluessel(ort);
    if (!k) throw new Error(IST_OHNE_SCHICHT);
    await abschlussWachePruefen(await abschlussKontext({ tag, rolle, grund: clean(grund) }));   // 27.10.2026 : le motif que l'écran a exigé sur un mois clos arrive enfin ici

    const ts = jetztIso();
    const quelle = quelleVon({ wer: akteur, wann: ts, kanal });
    const I = (await sGet("state:ist", {})) || {};
    const roh = I[k] || null, vorher = await eigeneCase(roh, ort, person, istGehoertZu); const wieDruck = !!(druck && druck.nachtrag && vorher && clean(vorher.von) === istUhrzeit(von) && clean(vorher.bis) === istUhrzeit(bis) && clean(vorher.st) === clean(abgleich) && (vorher.pause ?? null) === (pause ?? null)); if (!wieDruck && erwartet && (clean(vorher && vorher.von) !== istUhrzeit(erwartet.von) || clean(vorher && vorher.bis) !== istUhrzeit(erwartet.bis) || ((vorher && vorher.pause) ?? null) !== (erwartet.pause ?? null))) throw new Error(tt(IST_INZWISCHEN_GEAENDERT)); const ma = maSchreiber(rolle, akteur); if (ma) { const fehler = maZeitFehler({ week: await wocheLesen(ort.weekTag), ort, wer: ma, vorher: roh }); if (fehler) { try { zugriffVerweigert({ domaene: "zeitbefund", porte: "istSetzen", rolle: "mitarbeiter", grund: fehler }); } catch { /* une trace qui échoue ne change pas un refus */ } throw new Error(tt(fehler)); } } const stempel = ma ? null : pruefStempel({ rolle, akteur, am: ts }); const vorherMeldung = vorher && vorher.meldung && typeof vorher.meldung === "object" ? vorher.meldung : null;   // EXT-20, ordre de Proprietaire 28.10.2026 : le Mitarbeiter écrit SA case, le Sakra celles de SA Schicht, personne une case geprüft (maRecht.js, même règle que le serveur « schicht_sakra »/trg_15z) ; qui décompte la paie PRÜFT en écrivant ; la Meldung du Sakra/de l'équipe se range à part (`meldung`) et survit à la correction — le Lohnbuchhalter voit Soll, Ist gemeldet, Ist corrigé
    const v = istUhrzeit(von), b = istUhrzeit(bis); istPlausibelPruefen({ v, b, tag, vorher, ma, langBestaetigt }); const zMaId = await istMaIdFuer(ort, person, new Map(), vorher && vorher.maId, !!(vorher && vorher.zugeordnet === true));   // 27.10.2026 : l'heure se juge à la porte, pour les trois écrans
    const wert = (!v && !b) ? null : {
      ...(v ? { von: v } : {}), ...(b ? { bis: b } : {}),
      ...(abgleich ? { st: clean(abgleich) } : {}), ...(zMaId ? { maId: zMaId, ...(vorher && vorher.zugeordnet === true && clean(vorher.maId) === zMaId ? { zugeordnet: true } : {}) } : {}),
      ts, ...(planNetto == null ? {} : { plan: planNetto }),
      ...(pause == null ? {} : { pause }), ...(stempel ? { geprueft: stempel } : {}), ...(ma ? { meldung: { von: v || null, bis: b || null, wer: clean(akteur) || null, ts } } : (vorherMeldung ? { meldung: vorherMeldung } : {})),
    };
    // 17.10.2026 (BUGS-947 · train 4, D1) — LA MEME HEURE REPOSEE N'EST PAS
    // UNE DECISION (la regle de checkinKorrigieren) : la case porte deja ces
    // heures, cet abgleich, cette pause — le second clic la rend telle
    // quelle, sans nouveau ts, sans seconde quelle, sans seconde ligne au
    // Verlauf. Effacer une case deja vide ne s'ecrit pas non plus.
    const feldGleich = (x, y) => (x == null ? null : x) === (y == null ? null : y);
    if (!wieDruck && ((!wert && !vorher) || (wert && vorher && vorher.von === wert.von && vorher.bis === wert.bis
      && feldGleich(vorher.st, wert.st) && feldGleich(vorher.plan, wert.plan)
      && feldGleich(vorher.pause, wert.pause) && (!stempel || istGeprueft(vorher)))))
      { if (!ma && vorher) istAbweichungGlockeAus(notificationsRepository, k, vorher); return { id, ist: vorher, quelle, schon: true }; }   // n°140 : le même Ist validé reposé retire la cloche restée (clé AUS, tâche de fond)
    if (!wieDruck) await spiegelEintrag("state:ist", k, wert);
    let schonAbgerechnet = false;   // ZF-03 : la case porte-t-elle déjà un décompte du Lohn-Manager ?
    await zusatzSchreiben(id, (alt) => {
      schonAbgerechnet = !!letzteAbrechnung(alt && alt.korrekturen);
      const z = zusatzBasis(alt, { sid, tag, person, ort }, undefined, { id, wer: akteur, rolle });   // 150400 (CTRL 8aah, M3 duez)
      z.quellen = { ...z.quellen, ist: quelle };
      return z;
    });
    await logEreignis({ domaene: "zeitbefund", aktion: "zeitbefund_ist_gesetzt", ...(druck ? { id: druck.id } : {}),
      akteur: clean(akteur) || null, rolle: rolle || null,
      vorher: wieDruck ? (erwartet && (clean(erwartet.von) || clean(erwartet.bis)) ? `${clean(erwartet.von)}–${clean(erwartet.bis)}` : "—") : vorher ? `${clean(vorher.von)}–${clean(vorher.bis)}` : "—",
      nachher: wert ? `${v}–${b}` : "—",
      ref: { id, sid: clean(sid) || null, tag: String(tag || "").slice(0, 10) || null,
        name: clean(person && person.name) || null },
      details: { kanal, pause, grund: clean(grund) || null, ...(stempel ? { geprueft: true } : {}), ...(ma ? { mitarbeiter: true } : {}), ...ersetztSpur(roh, vorher) } });
    // 06.11.2026 · ZF-04 — une Ist-Zeit écrite « offen » (Sakra, Einsatzleitung sans Freigabe) sonne
    // l'Einsatzleitung depuis LA PORTE, plus seulement depuis `saveIst` (App.jsx) : même id que lui
    // (`ist-abweichung:<case>`), une cloche par case. Best-effort.
    if (wert && wert.st === "offen" && !ma) {   // TRANCHÉ (P002-3, délégation de Proprietaire du 10.11) : la cloche du Mitarbeiter part de saveIst seul (tolérance jugée là)
      try {
        await notificationsRepository.sende({
          an: "dispo:einsatzleiter", typ: "ist_abweichung", prioritaet: "wichtig",
          ...istGlockeKopf({ k, tag, name: clean(person && person.name), akteur, I, wert, v, b }),   // M2 12.11 : id/titel/text — rétroactif regroupé derrière ISTGLOCKE_RUECKWIRKEND_SCHALTER (fin du fichier)
          // (deux lignes gardées pour la numérotation citée)
          //
          ziel: { view: "durchfuehrung" },
        });
      } catch (e) { console.warn("[zeitbefund] notification", e); }
    }
    // 06.11.2026 · ZF-03 — UN IST CORRIGÉ APRÈS LE DÉCOMPTE SE TAISAIT. La paie reste au décompte (222),
    // mais le Lohn-Manager doit savoir que la proposition a bougé : une cloche par case (id déterministe,
    // une seconde correction remplace la première). Best-effort — une cloche muette n'annule pas l'Ist.
    if (schonAbgerechnet) {
      try {
        await notificationsRepository.sende({
          an: "dispo:lohn", typ: "ist_nach_abrechnung", prioritaet: "wichtig",
          id: "ist-nach-abrechnung:" + id, ...(auditFix1208An() && /^\d{4}-\d{2}/.test(String(tag || "")) ? { ziel: { view: "lohnauto", tab: "monat", monat: String(tag).slice(0, 7) } } : {}),   // M3 08.12 (audit Lohn n°32, lohn:audit_fix_1208) : la cloche mène au Lohn-Monat du jour corrigé (avant : aucun ziel, le clic ne menait nulle part)
          titel: tt("Ist-Zeit nach der Abrechnung geändert — bitte prüfen"),
          text: `${clean(person && person.name)} · ${tagDeutsch(tag)} · ${vorher ? `${clean(vorher.von)}–${clean(vorher.bis)}` : "—"} → ${wert ? `${v}–${b}` : "—"}`,
        });
      } catch (e) { console.warn("[zeitbefund] notification", e); }
    }
    maLohnGlockeSenden(notificationsRepository, !ma && stempel ? korrekturGlocke({ k, maId: (wert && wert.maId) || zMaId || clean(person && person.maId), tag, vorher, wert, stempel }) : null);   /* 30.11 : la cloche au Mitarbeiter (Zeit korrigiert), clé zeitbefund:ma_lohn_glocke_1130, AUS ; tâche de fond (maLohnSicht.js) */ maLohnGlockeZurueckziehen(notificationsRepository, korrekturGlockeWeg({ k, vorher, wert, stempel }));   /* F4 vague 3 : la marque partie, la cloche part aussi (cloche ⇔ marque) */ let schritte = null; if (wert && !ma) { try { schritte = await istSchritteNachholen({ ort, wert, kanal, akteur, rolle }); } catch (e) { console.warn("[zeitbefund] istSchritte", e); } } invalidiere(); if (!ma) istAbweichungGlockeAus(notificationsRepository, k, wert);   /* n°140 : l'Ist validé ou effacé par le bureau retire « Abweichung Ist/Soll » (clé AUS, tâche de fond) */   // 17.11 : unter lohn:ist_schritte_schreiben_1117 ; AUS = null
    return { id, ist: wert, quelle, ...(schonAbgerechnet ? { nachAbrechnung: true } : {}), ...(schritte ? { schritte } : {}) };
  },

  // ============================================================
  //  ④ `abwesenheitEintragen` — UNE PÉRIODE, PAS UN JOUR ISOLÉ.
  //
  //  Une absence couvre des jours où l'homme n'est PAS planifié : elle n'a
  //  donc ni `sid` ni case dans les trois clés d'hier. Elle vit dans
  //  `state:antraege`, où la Verwaltung et la Lohnbuchhaltung la lisent déjà,
  //  et le Zeitbefund du JOUR la reflète (`zeitbefundAus`, second passage).
  //
  //  CE QUE CETTE PORTE NE FAIT PAS : décider. Elle enregistre une absence
  //  DÉJÀ approuvée ou saisie au téléphone (`quelle: "buero"`, la voie que
  //  `abwesenheitsListe` nomme « telefonisch erfasst »). Le circuit
  //  d'approbation des Anträge reste le sien — il a ses propres règles de
  //  chevauchement (`abwesenheitUeberschneidung`) et sa propre porte.
  // ============================================================
  async abwesenheitEintragen({ person, von, bis, art, grund = "", akteur, rolle,
    kanal = "einsatzleiter", maId = null, clientRequestId = null } = {}) {
    const kFehler = quelleFehler(kanal);
    if (kFehler) throw new Error(kFehler);
    const name = clean(person && typeof person === "object" ? person.name : person);
    if (!name) throw new Error(ZEITBEFUND_OHNE_IDENTITAET);
    const v = tagIsoAus(von);   // audit 11.11 : « 21.09.2026 » est une date — elle se comparait comme un texte ISO
    const b = tagIsoAus(bis || von);
    if (!v || !b) throw new Error(ABWESENHEIT_OHNE_ZEITRAUM);
    if (/^\d{4}-\d{2}-\d{2}$/.test(v) && /^\d{4}-\d{2}-\d{2}$/.test(b) && b < v) throw new Error(ABWESENHEIT_VERDREHT);   // deux dates LISIBLES seulement ; une saisie illisible reçoit « kein gültiges Datum » juste après
    const a = clean(art).toLowerCase();   // 27.10.2026 : le vocabulaire des Anträge — tous les lecteurs comparent « urlaub » / « krank »
    if (!a || !ABWESENHEIT_TYPEN.includes(a)) throw new Error(ABWESENHEIT_OHNE_ART); const dFehler = abwesenheitDatumFehler({ typ: a, von: v, bis: b }); if (dFehler) throw new Error(dFehler.grund === "bis_vor_von" ? tt("Bis-Datum liegt vor Von-Datum.") : `${tt(DATUM_UNGUELTIG_TEXT)}: ${dFehler.wert}`);   // 27.10.2026 : la règle de la porte des Anträge
    // S206-8 : chaque mois que la période traverse, pas seulement le premier.
    await abschlussWacheZeitraum({ von: v, bis: b, rolle, grund });

    // 15.10.2026 (LAUF 4, D-IDEM — forme (a), tranchee par Proprietaire) — UN DOUBLE ENVOI N'EST PAS DEUX ABSENCES.
    // Mesure du banc rouge : deux departs du meme clic posaient 2 absences
    // `status: "genehmigt"` sur la MEME periode pour la meme personne — deux
    // conges accordes pour un seul demande.
    // L'envoi porte donc sa propre clef, frappee par l'EMETTEUR a chaque envoi
    // (`clientRequestId`, l'idiome de la maison) : une clef deja vue rend
    // l'ecriture deja faite, sans erreur rendue a l'appelant et sans second
    // effet. Le premier envoi fait foi, et deux envois DELIBERES restent deux
    // envois : ils portent deux clefs. La clef passe APRES toutes les gardes
    // de la maison (role, mois clos, validateurs) : elle ne transforme jamais
    // un geste refuse en geste accepte.
    const ruf = clean(clientRequestId) || null;
    const ts = jetztIso();
    const quelle = quelleVon({ wer: akteur, wann: ts, kanal });
    const eintrag = { id: rid(), name, maId, typ: a, von: v, bis: b,
      status: urlaubOhneKonto(a, rolle) ? "eingereicht" : "genehmigt", quelle: "buero", herkunft: "zeiterfassung", akteur: clean(akteur) || null, ts, erstellt: ts,   // R3.3 : `erstellt` (« Invalid Date » sans lui) · P015-F4 TRANCHÉ : sans droit `urlaubkonto`, un Urlaub part « eingereicht » · P015-F10/F11b : `herkunft` dit la Zeiterfassung (`quelle` reste « buero » : la Rücknahme et les lecteurs le lisent)
      clientRequestId: ruf, grund: clean(grund) || null };
    // LA CLEF SE RELIT ET S'ECRIT DANS LA MEME FILE que la liste (`sSeriell`) :
    // deux appels simultanes ne peuvent pas lire tous les deux avant d'ecrire.
    const gelegt = await sSeriell("state:antraege", async () => {
      const frisch = await sGet("state:antraege", []);
      const liste = Array.isArray(frisch) ? frisch : [];
      const schon = ruf && liste.find((x) => x && x.clientRequestId === ruf);
      if (schon) return { schon }; const konflikt = abwesenheitUeberschneidung(liste, { typ: a, name, maId, von: v, bis: b }); if (konflikt) return { konflikt };   // 27.10.2026 : un jour ne compte jamais deux fois (S36), ici aussi
      await sSet("state:antraege", [...liste, eintrag]);
      return { eintrag };
    });
    if (gelegt && gelegt.schon) return gelegt.schon; if (gelegt && gelegt.konflikt) throw new Error(`${ueberschneidungZeitraum(gelegt.konflikt)} — ${tt(ueberschneidungWort(gelegt.konflikt))}`);
    // Un Zeitbefund de JOUR par jour couvert : c'est là que la provenance se
    // range, et c'est la seule clé qui sache nommer une journée sans Schicht.
    for (const t of tageZwischen(v, b)) {
      const id = zeitbefundId({ tag: t, person: { name } });
      if (!id) continue;
      // Un jour après l'autre, et c'est voulu : les écritures de ce magasin se
      // sérialisent de toute façon (une file par clé), et les paralléliser
      // perdrait l'ordre des jours sans rien gagner.
      await zusatzSchreiben(id, (alt) => {
        const z = leeresZusatz(alt, { tag: t, person: { name, maId } });
        z.quellen = { ...z.quellen, abwesenheit: quelle };
        return z;
      });
    }
    await logEreignis({ domaene: "zeitbefund", aktion: "zeitbefund_abwesenheit",
      akteur: clean(akteur) || null, rolle: rolle || null,
      vorher: "—", nachher: `${a} ${v}–${b}`, grund: clean(grund) || null,
      ref: { name, von: v, bis: b, antragId: eintrag.id },
      details: { kanal, art: a } });
    invalidiere();
    return eintrag;
  },

  // ============================================================
  //  ⑤ `durchfuehrungSetzen` — LA PORTE QUI EN APPELLE UNE AUTRE.
  //
  //  Voir l'en-tête du fichier : le constat traîne quatre retombées écrites et
  //  mesurées ; ce fichier ne les recopie pas. Ce qu'il AJOUTE, c'est la
  //  provenance — le canal par lequel le constat est arrivé, que
  //  `state:durchfuehrung` ne sait pas porter.
  // ============================================================
  async durchfuehrungSetzen({ sid, tag, person, ort, schichtDatum, status,
    grundId, notiz, akteur, rolle, baustelle, datumLabel, maId,
    kanal = "einsatzleiter", erwartet = null, trotzAbsage = false, druck = null } = {}) {   // REV-ZB-19 : `erwartet` = le statut de Durchführung que l'écran VOYAIT (absent : pas de contrôle)
    const kFehler = quelleFehler(kanal);
    if (kFehler) throw new Error(kFehler); if (status === "durchgefuehrt" && tagInDerZukunft(schichtDatum || tag, heuteIso())) throw new Error(tt(BEFUND_IN_DER_ZUKUNFT));   // P022-1 : « durchgeführt » ouvre la paie — jamais avant le jour de la Schicht
    const id = zeitbefundId({ sid, tag, person });
    if (!id) throw new Error(ZEITBEFUND_OHNE_IDENTITAET);
    if (!ort || ort.weekTag == null || ort.bi == null || ort.d == null || ort.pi == null)
      throw new Error(DURCHFUEHRUNG_OHNE_SCHICHT);
    const name = clean(person && person.name);
    const zurueck = zurueckInAlteSchluessel({
      person: { name }, ort,
      durchfuehrung: { status: "durchgefuehrt" },   // seulement pour la CLÉ
    });
    { const ef = durchfuehrungErwartetFehler(erwartet); if (ef) throw new Error(tt(ef)); }   /* n°237 (a) : sous zeitbefund:durchfuehrung_erwartet_pflicht_1121, pas de constat sans le stand vu */ if (erwartet != null) { const e = (((await durchfuehrungRepository.list())[dwKey(ort.weekTag, name)] || {}).schichten || {})[zurueck.durchfuehrung.schichtSchluessel]; const da = (e && e.st) || "offen"; if (da !== status && da !== (clean(erwartet) || "offen")) throw new Error(tt(DURCHFUEHRUNG_INZWISCHEN)); } const ergebnis = await durchfuehrungRepository.setzen({   // REV-ZB-19 : un autre a constaté depuis l'écran — rien n'est écrit
      tag: ort.weekTag, name, maId: maId || null,
      schichtKey: zurueck.durchfuehrung.schichtSchluessel,
      status, grundId, notiz, akteur, rolle, baustelle, datumLabel,
      schichtDatum: schichtDatum || tag, ...(trotzAbsage ? { trotzAbsage: true } : {}), ...(erwartet != null ? { gesehen: clean(erwartet) || "offen" } : {}),   // P051-F4 : la porte de la Durchführung juge aussi ce que l'écran voyait
    });
    const quelle = quelleVon({ wer: akteur, wann: jetztIso(), kanal });
    // 17.10.2026 (BUGS-947 · train 4, D1) — LE SECOND CLIC QUI N'A RIEN
    // CHANGE NE SE RETRACE PAS : la porte appelee nomme son no-op
    // (`unveraendert`, K1690) ; quand le statut, le motif et la notiz sont
    // deja ceux du magasin, ni la quelle ni la ligne zeitbefund ne doublent.
    if (ergebnis && ergebnis.unveraendert && !(druck && druck.nachtrag))
      return { id, eintrag: ergebnis, quelle, schon: true };
    await zusatzSchreiben(id, (alt) => {
      const z = leeresZusatz(alt, { sid, tag, person, ort });
      z.quellen = { ...z.quellen, durchfuehrung: quelle };
      return z;
    });
    // La porte appelée laisse SA ligne (domaine durchfuehrung) ; celle-ci
    // laisse la sienne : la provenance du constat, que l'autre ne sait pas
    // porter (n°158 : aucune écriture muette, même déléguée).
    await logEreignis({ domaene: "zeitbefund", aktion: "zeitbefund_durchfuehrung", ...(druck ? { id: druck.id } : {}),
      akteur: clean(akteur) || null, rolle: rolle || null,
      vorher: null, nachher: clean(status) || null, grund: clean(notiz) || null,
      ref: { id, sid: clean(sid) || null, tag: String(tag || "").slice(0, 10) || null, name: name || null },
      details: { kanal } });
    invalidiere();
    return { id, eintrag: ergebnis, quelle };
  },

  // ============================================================
  //  ⑥ `korrigieren` — RÈGLE DE L'UPDATE 16.
  //
  //  Catégorie ET texte (`korrekturFehler`), « gesehen » réservé à chefin,
  //  teamleiter et master (`gesehenFehler`), mois clos refusé en NOMMANT ce
  //  qui bloque (`korrekturPruefen`, §5.2). Une correction append-only : elle
  //  s'ajoute à la liste, elle n'écrase jamais la précédente (garde n°158).
  // ============================================================
  async korrigieren({ sid, tag, person, ort, kategorie, text, akteur, rolle,
    feld = null, clientRequestId = null } = {}) {
    const kFehler = korrekturFehler({ kategorie, text });
    if (kFehler) throw new Error(kFehler); kategorie = korrekturKategorieAus(kategorie);   // P062-2/P012-4 : on range l'identifiant, jamais le texte tapé
    const id = zeitbefundId({ sid, tag, person });
    if (!id) throw new Error(ZEITBEFUND_OHNE_IDENTITAET);
    // 15.10.2026 (LAUF 4, D-IDEM — forme (a), tranchee par Proprietaire) — UN DOUBLE ENVOI N'EST PAS DEUX CORRECTIONS.
    // Mesure du banc rouge : deux departs du meme clic posaient 2 corrections identiques
    // sur le meme Zeitbefund, et la chefin voyait deux fois la meme remarque a
    // viser (`korrekturAlsGelesen` en demande une par ligne).
    // L'envoi porte donc sa propre clef, frappee par l'EMETTEUR a chaque envoi
    // (`clientRequestId`, l'idiome de la maison) : une clef deja vue rend
    // l'ecriture deja faite, sans erreur rendue a l'appelant et sans second
    // effet. Le premier envoi fait foi, et deux envois DELIBERES restent deux
    // envois : ils portent deux clefs. La clef passe APRES toutes les gardes
    // de la maison (role, mois clos, validateurs) : elle ne transforme jamais
    // un geste refuse en geste accepte.
    const ruf = clean(clientRequestId) || null;
    if (ruf) {
      const zAlt = (await sGet(ZEITBEFUND_KEY, {}))[id] || null;
      const schon = ((zAlt && zAlt.korrekturen) || []).find((k) => k && k.clientRequestId === ruf);
      if (schon) return schon;
    }
    // Le motif de la correction EST le texte : la garde du mois clos le reçoit,
    // et ne peut donc plus refuser « ohne Grund » sur une correction motivée.
    const kontext = await abschlussKontext({ tag, rolle, grund: text });
    await abschlussWachePruefen(kontext);

    const eintrag = { id: rid(), kategorie: clean(kategorie), text: clean(text),
      feld: clean(feld) || null, akteur: clean(akteur) || null, clientRequestId: ruf,
      rolle: clean(rolle) || null, ts: jetztIso(), gesehen: null };
    await zusatzSchreiben(id, (alt) => {
      const z = leeresZusatz(alt, { sid, tag, person, ort });
      z.korrekturen = [...z.korrekturen, eintrag];
      return z;
    });
    await logEreignis({ domaene: "zeitbefund",
      aktion: kontext ? (kontext.monatUnlesbar ? "zeitbefund_korrigiert_monat_unlesbar" : "zeitbefund_korrigiert_nach_abschluss") : "zeitbefund_korrigiert",
      akteur: clean(akteur) || null, rolle: rolle || null,
      vorher: null, nachher: korrekturKategorieLabel(kategorie),
      grund: clean(text),
      ref: { id, sid: clean(sid) || null, tag: String(tag || "").slice(0, 10) || null,
        name: clean(person && person.name) || null },
      details: kontext
        ? { art: kontext.art, wort: kontext.wort, wirktAuf: kontext.wirktAuf, ...(kontext.monatUnlesbar ? { monatUnlesbar: true } : {}),
          hinweis: kontext.hinweis, kategorie: clean(kategorie) }
        : { kategorie: clean(kategorie) } });
    invalidiere();
    return eintrag;
  },

  /** Le « gesehen » d'une correction — chefin, teamleiter, master, et
   *  personne d'autre (clause 226). Un refus dit POURQUOI. */
  // Le nom dit ce que c'est : une MARQUE DE LECTURE (« als gelesen »), qui
  // date ce qui est arrivé et ne décide rien — elle ne doit donc aucun chemin
  // de retour (Gate Sweep, R5), et c'est au nom que le balayage le lit.
  //
  // 30.09.2026 · UPDATE 16, clause 222 — TROIS REGARDS, PAS UN.
  // « sous l'oeil attentif du geschaftfuhrer , teamleiter et l admin ». Un
  // `gesehen` unique, écrasé par le suivant, faisait passer trois lectures
  // pour une seule : la clôture ne pouvait plus dire lequel des trois manque.
  // La marque part donc AUSSI dans `gesehenVon[rolle]`, avec un commentaire
  // facultatif. `gesehen` reste écrit tel quel — les lecteurs d'hier
  // continuent de lire la dernière marque, et aucun garde ne s'affaiblit.
  async korrekturAlsGelesen({ id, korrekturId, rolle, akteur, kommentar = "" } = {}) {
    const rFehler = gesehenFehler(rolle);
    if (rFehler) throw new Error(rFehler);
    if (!id || !korrekturId) throw new Error(KORREKTUR_UNBEKANNT);
    const r = clean(rolle).toLowerCase();
    // 17.10.2026 (BUGS-947 · train 4, D1) — LE MEME REGARD REPOSE N'EST PAS
    // UN SECOND REGARD : ce role a deja vise cette correction, avec le meme
    // commentaire — le second clic rend la marque telle quelle (pas de
    // nouveau ts, pas de seconde ligne au Verlauf). Un commentaire DIFFERENT
    // reste une vraie parole et passe. La porte est serialisee : la lecture
    // d'ici est celle que l'ecriture d'en dessous relira.
    const Z0 = (await sGet(ZEITBEFUND_KEY, {})) || {};
    const kAlt = (((Z0[id] || {}).korrekturen) || []).find((x) => x && x.id === korrekturId) || null;
    if (kAlt && kAlt.gesehenVon && kAlt.gesehenVon[r]
      && (kAlt.gesehenVon[r].kommentar || null) === (clean(kommentar) || null)) return kAlt;
    let getroffen = null;
    await zusatzSchreiben(id, (alt) => {
      if (!alt) return null;
      const z = { ...alt };
      z.korrekturen = (z.korrekturen || []).map((k) => {
        if (!k || k.id !== korrekturId) return k;
        const marke = { von: clean(akteur) || null, rolle: r, ts: jetztIso(),
          kommentar: clean(kommentar) || null };
        // Les regards des DEUX autres restent : `gesehenVon` s'ajoute, il ne
        // se remplace pas (append-only, garde n°158).
        const bisher = (k.gesehenVon && typeof k.gesehenVon === "object")
          ? k.gesehenVon : {};
        getroffen = { ...k, gesehen: marke, gesehenVon: { ...bisher, [r]: marke } };
        return getroffen;
      });
      return z;
    });
    if (!getroffen) throw new Error(KORREKTUR_UNBEKANNT);
    await logEreignis({ domaene: "zeitbefund", aktion: "zeitbefund_korrektur_gesehen",
      akteur: clean(akteur) || null, rolle: rolle || null,
      vorher: null, nachher: korrekturKategorieLabel(getroffen.kategorie),
      grund: getroffen.text || null,
      ref: { id, korrekturId },
      details: { art: artVon(getroffen), rolle: r,
        kommentar: clean(kommentar) || null,
        offen: blickStand(getroffen).offen } });
    invalidiere();
    return getroffen;
  },

  // ============================================================
  //  ⑧ `abrechnungSetzen` — LE DÉCOMPTE DU LOHN-MANAGER (update 16,
  //     clauses 222 et 223).
  //
  //  CE QU'ELLE POSE, ET CE QU'ELLE NE TOUCHE PAS. Elle ajoute UNE entrée à
  //  la liste des corrections — la couche que la clause 226 a déjà ouverte,
  //  jamais une seconde. La proposition du système (`state:ist`, le plan)
  //  n'est PAS réécrite : elle est copiée dans l'entrée, telle qu'elle était
  //  au moment du décompte, pour que l'écart reste celui que l'auteur a
  //  expliqué même si quelqu'un saisit le relevé plus tard.
  //
  //  TROIS VERROUS, ET AUCUN N'EST NÉGOCIABLE (clause 223, « streng
  //  geregelt ») :
  //   · LE PROFIL. La garde de domaine laisse entrer six profils ; trois
  //     seulement décomptent une paie (`abrechnungRolleFehler`). Ce contrôle
  //     RESSERRE la garde, il ne l'élargit pas.
  //   · LE MOTIF. Catégorie parmi les quatre, texte libre obligatoire qui dit
  //     le fait du terrain, pièce facultative (`abrechnungFehler`).
  //   · LE MOIS CLOS. La même serrure que les sept autres portes.
  //
  //  ET ELLE SE VOIT. Ligne de Verlauf avec l'écart en minutes et en euros,
  //  cloche vers la Geschäftsführung, le Teamleiter et l'Administrator : le
  //  regard des trois ne bloque pas la paie, il la rend visible.
  // ============================================================
  async abrechnungSetzen({ sid, tag, person, ort, minuten, kategorie, text,
    beleg = null, vorschlagMinuten = null, satzCentProStunde = null, mindestGrund = null, funktion = "", andereMinuten = 0,   // ⑨ : der Grund unter dem 8-h-Minimum, die Funktion der Schicht (999 = Büro) · audit 10.11 Lohn m2 : les autres Schichten du jour
    akteur, rolle, clientRequestId = null, glocken = true, erwartetAbrechnung } = {}) {   // REV-ZB-17 : `erwartetAbrechnung` = l'id du décompte que l'écran VOYAIT (null : aucun ; absent : pas de contrôle)
    const rFehler = abrechnungRolleFehler(rolle);
    if (rFehler) throw new Error(rFehler);
    const aFehler = abrechnungFehler({ kategorie, text, minuten, datum: tag });
    if (aFehler) throw new Error(aFehler); await mindestGrundPruefen({ tag, minuten: minutenZahl(minuten, tag), funktion, person, mindestGrund, andereMinuten });   // ⑨ : ohne Grund unter 8 h — Refus, der Boden bleibt
    // Décision 41 : la pièce est une RÉFÉRENCE au dépôt, ou rien.
    const belegRef = belegNorm(beleg);
    const id = zeitbefundId({ sid, tag, person });
    if (!id) throw new Error(ZEITBEFUND_OHNE_IDENTITAET);
    // Le motif du décompte EST le texte : la garde du mois clos le reçoit, et
    // ne peut donc pas refuser « ohne Grund » un décompte motivé. Ce qu'elle
    // refuse, c'est le mois lui-même — et elle le nomme.
    const kontext = await abschlussKontext({ tag, rolle, grund: text });
    await abschlussWachePruefen(kontext);
    // ET LA SERRURE SE FERME PLUS FORT ICI QU'AU §5.2 — C'EST VOULU, ET DIT.
    // `korrekturPruefen` laisse passer une correction MOTIVÉE d'un profil
    // autorisé après la clôture : c'est juste pour une NOTE, qui n'ajoute pas
    // d'euro. Un décompte, lui, commande la paie ; le concept de l'update 16
    // tranche en une phrase, « un mois clos ne se corrige plus ». La garde
    // existante n'est pas affaiblie — elle parle la première et nomme le
    // profil ou le motif manquant ; celle-ci ferme ce qu'elle laissait.
    if (kontext && kontext.nachMonatsabschluss)
      throw new Error(kontext.monatUnlesbar ? `${MONAT_UNLESBAR}: abgerechnete Stunden werden nicht geändert — bitte erneut versuchen, sobald der Monatsabschluss gelesen werden kann` : ABRECHNUNG_NACH_ABSCHLUSS);   // H3 · tour 2 : le message dit la vérité

    // ------------------------------------------------------------
    //  16.10.2026 · BUGS-947 — DEUX CLICS FAISAIENT DEUX LIGNES DE PAIE.
    //
    //  Mesure de L15 au Gate Sweep ⑦ : cette porte empile `korrekturen` avec
    //  un `id: rid()` FRAPPE A L'ECRITURE, et ne compare rien entre sa
    //  relecture et son ecriture. Un envoi rejoue — la file hors-ligne qui
    //  repart a la reconnexion, un second clic qui passe sous `laeuft`, une
    //  recette qui se relance — ecrivait donc une SECONDE ligne de decompte,
    //  avec un identifiant neuf, un `version` incremente, une seconde cloche
    //  aux trois regards, et deux ecarts en euros au lieu d'un. Sur la paie.
    //
    //  ET ELLE ETAIT LA SEULE DE CE MAGASIN SANS CETTE GARDE. Quatre portes
    //  voisines portent deja l'idiome (`melden` l.529, `korrigieren` l.640,
    //  `abrechnungNachtragen` l.933, et le canal l.540) ; l'ecran, lui,
    //  frappait deja la clef pour le Nachtrag (`Zeiterfassung.jsx` l.423,
    //  `neuerRuf()`) et pas pour le decompte. La garde manquait a l'endroit
    //  ou elle valait le plus cher.
    //
    //  MEME FORME QUE SES VOISINES, AU MOT : la clef est frappee par
    //  l'EMETTEUR a chaque geste et voyage dans la charge ; une clef deja vue
    //  rend l'ecriture DEJA FAITE, sans erreur rendue a l'appelant et sans
    //  second effet ; deux decomptes DELIBERES restent deux ecritures, parce
    //  qu'ils portent deux clefs. Et elle passe APRES toutes les gardes
    //  (profil, motif, mois clos) : elle ne transforme jamais un geste refuse
    //  en geste accepte. Sans clef, le comportement est EXACTEMENT celui
    //  d'hier — un appelant qui n'en envoie pas n'est pas puni.
    // ------------------------------------------------------------
    const ruf = clean(clientRequestId) || null;
    if (ruf) {
      const zAlt = (await sGet(ZEITBEFUND_KEY, {}))[id] || null;
      const schon = ((zAlt && zAlt.korrekturen) || [])
        .find((n) => n && n.clientRequestId === ruf);
      if (schon) return schon;
    }

    const abr = minutenZahl(minuten, tag);
    const vor = minutenZahl(vorschlagMinuten, tag);
    const satz = (typeof satzCentProStunde === "number"
      && Number.isFinite(satzCentProStunde) && satzCentProStunde >= 0)
      ? satzCentProStunde : null;
    const abw = abweichungVon({ vorschlagMinuten: vor, abrechnungMinuten: abr,
      satzCentProStunde: satz, datum: tag });

    // La VERSION est un numéro d'ordre (F2), pas un solde : elle compte TOUTES
    // les entrées de décompte de cette journée, reprises comprises.
    const S = await sGet(ZEITBEFUND_KEY, {});
    const vorhanden = S[id] && Array.isArray(S[id].korrekturen) ? S[id].korrekturen : []; if (erwartetAbrechnung !== undefined && ((letzteAbrechnung(vorhanden) || {}).id || null) !== (erwartetAbrechnung || null)) throw new Error(tt(ABRECHNUNG_INZWISCHEN));   // REV-ZB-17 : un autre décompte est arrivé depuis l'écran — rien n'est écrit
    const version = abrechnungsEintraege(vorhanden).length + 1;

    const eintrag = { id: rid(), art: ABRECHNUNG_ART,
      kategorie: clean(kategorie), text: clean(text),
      beleg: belegRef, feld: "abrechnung", ...(await abrechnungMaId(ort, person)),
      minuten: abr, vorschlagMinuten: vor, satzCentProStunde: satz,
      abweichungMinuten: abw ? abw.minuten : null,
      abweichungCent: abw ? abw.euroCent : null,
      version, akteur: clean(akteur) || null, rolle: clean(rolle) || null,
      clientRequestId: ruf, ...(clean(mindestGrund) ? { mindestGrund: clean(mindestGrund) } : {}),
      ts: jetztIso(), gesehen: null, gesehenVon: null, zurueckgenommen: null };
    await zusatzSchreiben(id, (alt) => {
      const z = leeresZusatz(alt, { sid, tag, person, ort });
      z.korrekturen = [...z.korrekturen, eintrag];
      return z;
    });
    await logEreignis({ domaene: "zeitbefund", aktion: "zeitbefund_abgerechnet",
      akteur: clean(akteur) || null, rolle: rolle || null,
      vorher: vor == null ? null : String(vor), nachher: String(abr),
      grund: clean(text) + (clean(mindestGrund) ? ` · 8-h-Minimum : ${clean(mindestGrund)}` : ""),
      ref: { id, sid: clean(sid) || null, tag: String(tag || "").slice(0, 10) || null,
        name: clean(person && person.name) || null, abrechnungId: eintrag.id },
      details: { kategorie: clean(kategorie),
        label: korrekturKategorieLabel(kategorie), version,
        abweichungMinuten: eintrag.abweichungMinuten,
        abweichungCent: eintrag.abweichungCent,
        vorschlagFehlt: abw ? abw.vorschlagFehlt : null,
        beleg: belegRef ? (belegRef.name || belegRef.id) : null, ...(clean(mindestGrund) ? { mindestGrund: clean(mindestGrund) } : {}) } });
    // LA CLOCHE VERS LES TROIS. Best-effort : une cloche qui tombe ne doit pas
    // annuler un décompte déjà écrit (Doctrine B). Le Verlauf, lui, est déjà
    // passé — la trace ne dépend pas du réseau.
    if (glocken) for (const an of BLICK_ZIELE) {
      try {
        await notificationsRepository.sende({
          an, typ: "zeitbefund_abgerechnet", prioritaet: "wichtig",
          // L'IDENTIFIANT PORTE LE DESTINATAIRE, ET C'EST INDISPENSABLE.
          // `sende` remplace une entrée de MÊME identifiant : trois cloches
          // sous un seul id n'en auraient laissé qu'une, et deux des trois
          // regards que la clause 222 nomme n'auraient jamais sonné.
          id: `zeitbefund-abrechnung:${eintrag.id}:${an}`,
          titel: tt("Lohn-Manager hat Stunden abgerechnet — bitte ansehen"),
          text: `${clean(person && person.name)} · ${tagDeutsch(tag)}`,
        });
      } catch (e) { console.warn("[zeitbefund] cloche abrechnung", e); }
    }
    if (glocken) maLohnGlockeSenden(notificationsRepository, async () => { const kk = ortSchluessel(ort); const zelle = kk ? ((await sGet("state:ist", {})) || {})[kk] : null; return abrechnungGlocke({ abrechnungId: eintrag.id, tag, rolle, maId: await istMaIdFuer(ort, person, new Map(), zelle && zelle.maId, !!(zelle && zelle.zugeordnet === true)) }); }); invalidiere();   // `glocken: false` : une cloche pour tout le groupe, chez l'appelant (lohn/stunden1224) · 30.11 : la cloche au Mitarbeiter (Zeit abgerechnet), clé zeitbefund:ma_lohn_glocke_1130, AUS ; tâche de fond (maLohnSicht.js)
    return eintrag;
  },

  /** Reprend un décompte : l'entrée reste (append-only), elle est MARQUÉE
   *  reprise avec son motif, et la proposition du système redevient ce qui
   *  commande la paie. Sans motif, la porte refuse — une reprise muette est
   *  une disparition. Un mois clos refuse aussi : reprendre après la clôture
   *  n'est plus corriger. */
  async abrechnungZuruecknehmen({ id, abrechnungId, akteur, rolle, grund } = {}) {
    if (!clean(grund)) throw new Error(RUECKNAHME_OHNE_GRUND);
    const rFehler = abrechnungRolleFehler(rolle);
    if (rFehler) throw new Error(rFehler);
    if (!id || !abrechnungId) throw new Error(ABRECHNUNG_UNBEKANNT);
    const S = await sGet(ZEITBEFUND_KEY, {});
    const vorhanden = S[id] || null;
    const ziel = vorhanden && Array.isArray(vorhanden.korrekturen)
      ? vorhanden.korrekturen.find((k) => k && k.id === abrechnungId
        && artVon(k) === ABRECHNUNG_ART && !k.zurueckgenommen)
      : null;
    if (!ziel) throw new Error(ABRECHNUNG_UNBEKANNT);
    const kontext = await abschlussKontext({ tag: vorhanden.tag, rolle, grund });
    await abschlussWachePruefen(kontext);
    // La même serrure qu'à l'aller : reprendre un décompte change la paie
    // autant que le poser, et un mois clos ne se corrige plus.
    if (kontext && kontext.nachMonatsabschluss)
      throw new Error(kontext.monatUnlesbar ? `${MONAT_UNLESBAR}: abgerechnete Stunden werden nicht geändert — bitte erneut versuchen, sobald der Monatsabschluss gelesen werden kann` : ABRECHNUNG_NACH_ABSCHLUSS);   // H3 · tour 2 : le message dit la vérité

    let genommen = null;
    await zusatzSchreiben(id, (alt) => {
      if (!alt) return null;
      const z = { ...alt };
      z.korrekturen = (z.korrekturen || []).map((k) => {
        if (!k || k.id !== abrechnungId) return k;
        genommen = { ...k, zurueckgenommen: { von: clean(akteur) || null,
          rolle: clean(rolle).toLowerCase(), ts: jetztIso(), grund: clean(grund) } };
        return genommen;
      });
      return z;
    });
    if (!genommen) throw new Error(ABRECHNUNG_UNBEKANNT);
    await logEreignis({ domaene: "zeitbefund", aktion: "zeitbefund_abrechnung_zurueck",
      akteur: clean(akteur) || null, rolle: rolle || null,
      vorher: String(ziel.minuten), nachher: "—", grund: clean(grund),
      ref: { id, abrechnungId },
      details: { kategorie: clean(ziel.kategorie) || null, version: ziel.version } });
    invalidiere();
    return genommen;
  },

  // ============================================================
  //  ⑧ ter · `abrechnungNachtragen` — LE NACHTRAG APRÈS LA CLÔTURE.
  //  01.10.2026 · DÉCISION 40 (docs/DECISIONS-21-57-TRANCHEES-2026-10-01.md).
  //
  //  « Une erreur découverte le 3 du mois suivant doit pouvoir se corriger,
  //  sinon elle se corrige hors de l'app, sur un tableur, et la trace est
  //  perdue. » La porte du décompte reste fermée sur un mois clos — elle
  //  n'est PAS assouplie (rapport E4, point 7) ; celle-ci est une SECONDE
  //  porte, nommée, avec quatre verrous :
  //   · LE PROFIL — la Geschäftsführung seule (`NACHTRAG_ROLLEN`). La garde
  //     de domaine `zeitbefund` laisse entrer six profils : ce contrôle la
  //     RESSERRE, il ne l'élargit pas.
  //   · LE MOTIF — deux, et aucun ne remplace l'autre : le fait du terrain
  //     (`text` + `kategorie`, les mêmes que le décompte) et le POURQUOI
  //     d'après la clôture (`grund`). Sans l'un ou l'autre, refus nommé.
  //   · LE MOIS — clos, et seulement clos : sur un mois ouvert le Nachtrag
  //     n'a pas lieu d'être, et la porte NOMME la sortie (la normale).
  //   · LE MOIS NE SE ROUVRE PAS — rien n'est écrit dans
  //     `state:monatsabschluss`. Le mois reste `geschlossen`, sa photo reste
  //     celle du jour de la clôture, et l'export dit l'écart à la photo
  //     (`MonatAbweichung`) ET la colonne `Nachtrag` (lohn/logic.js).
  //
  //  SA PROPRE MARQUE : l'entrée porte `nachtrag: { grund, von, ts, monat }`,
  //  le Verlauf un code à lui (`zeitbefund_nachtrag`), la cloche un titre à
  //  elle. Le CHEMIN DE RETOUR est un second Nachtrag : le dernier décompte
  //  en vigueur commande (append-only, garde n°158), et le premier reste lu.
  // ============================================================
  async abrechnungNachtragen({ sid, tag, person, ort, minuten, kategorie, text,
    grund, beleg = null, vorschlagMinuten = null, satzCentProStunde = null, mindestGrund = null, funktion = "", andereMinuten = 0,
    akteur, rolle, clientRequestId = null, glocken = true } = {}) {
    const rFehler = nachtragRolleFehler(rolle);
    if (rFehler) throw new Error(rFehler);
    const aFehler = abrechnungFehler({ kategorie, text, minuten, datum: tag });
    if (aFehler) throw new Error(aFehler);
    if (!clean(grund)) throw new Error(NACHTRAG_OHNE_GRUND); await mindestGrundPruefen({ tag, minuten: minutenZahl(minuten, tag), funktion, person, mindestGrund, andereMinuten });   // ⑨ : nach dem Grund des Nachtrags
    const belegRef = belegNorm(beleg);
    const id = zeitbefundId({ sid, tag, person });
    if (!id) throw new Error(ZEITBEFUND_OHNE_IDENTITAET);
    // La garde du §5.2 parle d'abord, avec le motif du NACHTRAG : c'est lui
    // qui explique l'acte tardif. Puis la question propre à cette porte.
    const kontext = await abschlussKontext({ tag, rolle, grund });
    await abschlussWachePruefen(kontext);
    if (kontext && kontext.monatUnlesbar) throw new Error(`${MONAT_UNLESBAR} — ein Nachtrag gilt nur für einen sicher abgeschlossenen Monat.`); if (!kontext || !kontext.nachMonatsabschluss) throw new Error(NACHTRAG_MONAT_OFFEN);   // H3 · tour 2 : illisible n'ouvre pas la porte du Nachtrag

    // 15.10.2026 (LAUF 4, D-IDEM — forme (a), tranchee par Proprietaire) — UN DOUBLE ENVOI N'EST PAS DEUX NACHTRAEGE. ET CELUI-CI PORTE DE L'ARGENT.
    // Mesure du banc rouge : deux departs du meme clic posaient 2 Nachtraege sur le meme
    // Zeitbefund — donc les MEMES minutes payees deux fois, au tarif
    // `satzCentProStunde`, dans un mois DEJA CLOS que personne ne relira.
    // L'envoi porte donc sa propre clef, frappee par l'EMETTEUR a chaque envoi
    // (`clientRequestId`, l'idiome de la maison) : une clef deja vue rend
    // l'ecriture deja faite, sans erreur rendue a l'appelant et sans second
    // effet. Le premier envoi fait foi, et deux envois DELIBERES restent deux
    // envois : ils portent deux clefs. La clef passe APRES toutes les gardes
    // de la maison (role, mois clos, validateurs) : elle ne transforme jamais
    // un geste refuse en geste accepte.
    const ruf = clean(clientRequestId) || null;
    if (ruf) {
      const zAlt = (await sGet(ZEITBEFUND_KEY, {}))[id] || null;
      // Le Nachtrag se range dans `korrekturen`, avec `art: ABRECHNUNG_ART` —
      // c'est la meme liste que les corrections, et `version` s'y compte.
      const schon = ((zAlt && zAlt.korrekturen) || []).find((n) => n && n.clientRequestId === ruf);
      if (schon) return schon;
    }

    const abr = minutenZahl(minuten, tag);
    const vor = minutenZahl(vorschlagMinuten, tag);
    const satz = (typeof satzCentProStunde === "number"
      && Number.isFinite(satzCentProStunde) && satzCentProStunde >= 0)
      ? satzCentProStunde : null;
    const abw = abweichungVon({ vorschlagMinuten: vor, abrechnungMinuten: abr,
      satzCentProStunde: satz, datum: tag });
    // QUI AGIT A UN NOM : la personne de la session d'abord, le nom passé
    // ensuite — jamais un libellé de profil (n°159, `akteurPerson`).
    const wer = akteurPerson(verlaufAkteur()) || akteurPerson(akteur) || null;
    const S = await sGet(ZEITBEFUND_KEY, {});
    const vorhanden = S[id] && Array.isArray(S[id].korrekturen) ? S[id].korrekturen : [];
    const version = abrechnungsEintraege(vorhanden).length + 1;
    const ts = jetztIso();
    const monat = monatVon(tag);
    const eintrag = { id: rid(), art: ABRECHNUNG_ART,
      kategorie: clean(kategorie), text: clean(text),
      beleg: belegRef, feld: "abrechnung", ...(await abrechnungMaId(ort, person)),
      minuten: abr, vorschlagMinuten: vor, satzCentProStunde: satz,
      abweichungMinuten: abw ? abw.minuten : null,
      abweichungCent: abw ? abw.euroCent : null,
      version, akteur: wer, rolle: clean(rolle) || null, clientRequestId: ruf, ...(clean(mindestGrund) ? { mindestGrund: clean(mindestGrund) } : {}),
      ts, gesehen: null, gesehenVon: null, zurueckgenommen: null,
      nachtrag: { grund: clean(grund), von: wer, ts, monat } };
    // 15.10.2026 · D1 (LAUF 4, domaine Schicht, cellules DOUBLE CLICK et
    //  IDEMPOTENCE du relevé de K12 — `abweichung: ["<meldungen>",
    //  "state:zeitbefunde"]`, DEUX magasins, et TROIS cloches de plus) —
    //  LE MÊME NACHTRAG, REJOUÉ, NE S'ÉCRIT PAS DEUX FOIS.
    //
    //  CE QUE ÇA COÛTAIT : un double clic ou un rejeu de file posait un SECOND
    //  décompte sur le mois clos — même catégorie, même texte, mêmes minutes,
    //  même motif — et renvoyait les TROIS cloches à ceux qui regardent un
    //  mois que le Steuerberater a peut-être déjà reçu. Le dernier décompte
    //  commande : le second, identique, ne changeait RIEN et faisait croire à
    //  un second acte tardif.
    //
    //  POURQUOI LA PORTE NE POUVAIT PAS LE VOIR : elle FABRIQUE l'identité de
    //  son ouvrage — `rid()` à chaque appel — et la `version` se dérive du
    //  COMPTE des entrées. C'est le défaut du paquet 1 (`-E01` → `-E02`) sous
    //  sa troisième forme. Une porte qui fabrique l'identité de son ouvrage ne
    //  peut jamais reconnaître son ouvrage : elle doit le reconnaître à son
    //  CONTENU.
    //
    //  ET CE QUE LA GARDE NE FERME PAS, parce que la maison l'a écrit juste
    //  au-dessus : « LE CHEMIN DE RETOUR est un second Nachtrag : le dernier
    //  décompte en vigueur commande (append-only, garde n°158), et le premier
    //  reste lu ». Un second Nachtrag DÉLIBÉRÉ — d'autres minutes, un autre
    //  motif — s'ajoute comme avant. Et un décompte REPRIS
    //  (`zurueckgenommen`) ne compte plus : le reposer est un acte neuf. Le
    //  banc épingle les trois cas.
    const gleich = (x) => x && x.feld === "abrechnung" && !x.zurueckgenommen
      && clean(x.kategorie) === clean(kategorie) && clean(x.text) === clean(text)
      && x.minuten === abr && x.vorschlagMinuten === vor
      && x.satzCentProStunde === satz
      && JSON.stringify(x.beleg || null) === JSON.stringify(belegRef || null)
      && clean(x.nachtrag && x.nachtrag.grund) === clean(grund)
      && (x.nachtrag && x.nachtrag.monat) === monat;
    const schon = schichtFahrtNachtragAn() ? vorhanden.find(gleich) : null;   // T41 P1 P19 ② (zeit:schicht_fahrt_nachtrag) — AUS : comme aujourd'hui
    if (schon) return { ...schon, unveraendert: true };
    await zusatzSchreiben(id, (alt) => {
      const z = leeresZusatz(alt, { sid, tag, person, ort });
      z.korrekturen = [...z.korrekturen, eintrag];
      return z;
    });
    await logEreignis({ domaene: "zeitbefund", aktion: "zeitbefund_nachtrag",
      akteur: wer, rolle: rolle || null,
      vorher: vor == null ? null : String(vor), nachher: String(abr),
      grund: clean(grund) + (clean(mindestGrund) ? ` · 8-h-Minimum : ${clean(mindestGrund)}` : ""),
      ref: { id, sid: clean(sid) || null, tag: String(tag || "").slice(0, 10) || null,
        name: clean(person && person.name) || null, abrechnungId: eintrag.id, monat },
      details: { nachtrag: true, monat, text: clean(text), kategorie: clean(kategorie),
        label: korrekturKategorieLabel(kategorie), version,
        abweichungMinuten: eintrag.abweichungMinuten,
        abweichungCent: eintrag.abweichungCent,
        vorschlagFehlt: abw ? abw.vorschlagFehlt : null,
        beleg: belegRef ? (belegRef.name || belegRef.id) : null, ...(clean(mindestGrund) ? { mindestGrund: clean(mindestGrund) } : {}) } });
    // La cloche vers les trois regards — un Nachtrag change un mois que le
    // Steuerberater a peut-être déjà reçu : personne ne doit l'apprendre par
    // le fichier. Best-effort (Doctrine B) : la trace est déjà passée.
    if (glocken) for (const an of BLICK_ZIELE) {
      try {
        await notificationsRepository.sende({
          an, typ: "zeitbefund_nachtrag", prioritaet: "wichtig",
          id: `zeitbefund-nachtrag:${eintrag.id}:${an}`,
          titel: tt("Nachtrag nach Monatsabschluss — bitte ansehen"),
          text: `${clean(person && person.name)} · ${tagDeutsch(tag)}`,
        });
      } catch (e) { console.warn("[zeitbefund] cloche nachtrag", e); }
    }
    invalidiere();
    return eintrag;
  },

  // ============================================================
  //  ⑦ `kastenNachPlan` — LE GESTE COMMODE, ET SA DOUBLE BORNE.
  //
  //  Reprendre les heures du plan comme heures réelles fabrique un Befund à
  //  partir d'un Plan : exactement ce que F2 interdit en silence. Il reste
  //  possible — c'est le cas courant du chantier où tout s'est passé comme
  //  prévu — sous DEUX conditions qui ne se contournent pas :
  //   · une confirmation EXPLICITE (`bestaetigt: true`, `nachPlanFehler`) ;
  //   · le canal `nach_plan` inscrit sur CHAQUE valeur, si bien que l'écran
  //     peut dire, ligne par ligne, laquelle vient d'un homme et laquelle
  //     vient du plan. Jamais un défaut muet.
  //
  //  ET IL N'ÉCRASE RIEN. Une Ist déjà saisie par quelqu'un reste : le plan
  //  ne recouvre pas une mesure ([[le-garde-fou-qui-cache-le-manque]]). Ce qui
  //  est sauté est NOMMÉ dans le retour, jamais perdu en silence.
  // ============================================================
  async kastenNachPlan({ bestaetigt = false, eintraege = [], akteur, rolle } = {}) {
    const liste = Array.isArray(eintraege) ? eintraege : []; const grund = clean(arguments[0] && arguments[0].grund);   // audit 11.11 : `grund` — le motif d'un mois clos, comme istSetzen ; lu à côté parce que la ligne de signature est citée mot pour mot par le banc S207-1
    if (!liste.length) return { anzahl: 0, uebersprungen: [], gesetzt: [] };
    // La borne s'évalue sur la PREMIÈRE ligne : elle porte les heures du plan,
    // et un Kasten sans heures n'a rien à reprendre.
    const erste = liste[0] || {};
    const nFehler = nachPlanFehler({ bestaetigt, von: erste.von, bis: erste.bis });
    if (nFehler) throw new Error(nFehler);

    const I = (await sGet("state:ist", {})) || {}; const wochenCache = new Map();
    const uebersprungen = [], gesetzt = [], ersetzt = [];
    for (const z of liste) {
      if (!z || !z.ort) continue;
      const k = ortSchluessel(z.ort);
      const v = clean(z.von), b = clean(z.bis);
      if (!k || !v || !b) { uebersprungen.push({ name: clean(z.person && z.person.name),
        grund: "ohne Planzeit" }); continue; }
      const vorhanden = await eigeneCase(I[k], z.ort, z.person, istGehoertZu);
      if (vorhanden && (clean(vorhanden.von) || clean(vorhanden.bis))) {
        uebersprungen.push({ name: clean(z.person && z.person.name), grund: "schon erfasst" });
        continue;
      }
      if (/^\d{4}-\d{2}-\d{2}$/.test(String(z.tag || "").slice(0, 10)) && String(z.tag).slice(0, 10) > heuteIso()) { uebersprungen.push({ name: clean(z.person && z.person.name), grund: tt(IST_IN_DER_ZUKUNFT) }); continue; } const kontext = await abschlussKontext({ tag: z.tag, rolle, grund: clean(grund) });   // P032-6 : comme istSetzen (P092-1), aucune Ist pour une Schicht à venir
      if (kontext && !kontext.erlaubt) {
        uebersprungen.push({ name: clean(z.person && z.person.name),
          grund: kontext.fehler.join(" · ") });
        continue;
      }
      const ts = jetztIso();
      // S207-1 : la dernière question se pose sur la valeur FRAÎCHE, dans la
      // file du magasin — l'instantané `I` ci-dessus a pu vieillir pendant
      // les attentes du verrou du mois.
      const gelegt = await spiegelEintragWennFrei("state:ist", k, { von: v, bis: b, ts,
        ...(z.abgleich ? { st: clean(z.abgleich) } : {}), ...(await istMaIdFuer(z.ort, z.person, wochenCache, vorhanden && vorhanden.maId).then((m) => (m ? { maId: m } : {}))),
        ...(z.planNetto == null ? {} : { plan: z.planNetto }) }, (da) => eigeneCase(da, z.ort, z.person, istGehoertZu));
      if (!gelegt) {
        uebersprungen.push({ name: clean(z.person && z.person.name), grund: "schon erfasst" });
        continue;
      }
      const id = zeitbefundId({ sid: z.sid, tag: z.tag, person: z.person });
      await zusatzSchreiben(id, (alt) => {
        const zz = leeresZusatz(alt, { sid: z.sid, tag: z.tag, person: z.person, ort: z.ort });
        // 16.10.2026 · BUGS-947 S206-5 — LA PROVENANCE DIT AUSSI CE QU'ELLE A
        // POSÉ. La reprise ne lisait que le CANAL : or l'écran legacy écrit
        // encore `state:ist` en direct (App.jsx, « bleibt beim alten
        // Schreiber ») SANS toucher à `quellen.ist`. Des heures saisies à la
        // main après coup gardaient donc la provenance `nach_plan`, et la
        // reprise les effaçait — exactement ce que son propre commentaire
        // promet de ne jamais faire. On garde les bornes écrites : la reprise
        // ne retire que ce qu'elle reconnaît.
        zz.quellen = { ...zz.quellen,
          ist: { ...quelleVon({ wer: akteur, wann: ts, kanal: "nach_plan" }), von: v, bis: b } };
        return zz;
      });
      if (I[k] && !vorhanden) ersetzt.push(ersetztSpur(I[k], null).ersetzt); gesetzt.push({ id, name: clean(z.person && z.person.name), von: v, bis: b });
    }
    if (gesetzt.length) {
      await logEreignis({ domaene: "zeitbefund", aktion: "zeitbefund_nach_plan",
        akteur: clean(akteur) || null, rolle: rolle || null,
        vorher: "—", nachher: String(gesetzt.length), grund: clean(grund) || null,
        ref: { anzahl: gesetzt.length },
        details: { kanal: "nach_plan", uebersprungen: uebersprungen.length,
          namen: gesetzt.map((g) => g.name), ...(ersetzt.length ? { ersetzt } : {}) } });
    }
    invalidiere();
    return { anzahl: gesetzt.length, gesetzt, uebersprungen };
  },

  // ============================================================
  //  LES CHEMINS DE RETOUR — Gate Sweep, contrôle RÜCKWEG (29.09.2026).
  //  Ce qu'une porte POSE, une porte sœur le REPREND : avec un motif (une
  //  rücknahme sans motif est une disparition), sous la même garde de droits
  //  (`torWache("zeitbefund")`), la même serrure du mois clos, et sa propre
  //  ligne de Verlauf. Rien n'est effacé en silence : ce qui est repris est
  //  nommé dans le retour et au journal.
  // ============================================================
  /** Reprend une qualification : la case redevient « offen », sans motif —
   *  la Meldung suivante repart de zéro, et le journal dit qui a repris. */
  async qualifizierungZuruecknehmen({ sid, tag, person, ort, akteur, rolle, grund } = {}) {
    if (!clean(grund)) throw new Error(RUECKNAHME_OHNE_GRUND);
    const id = zeitbefundId({ sid, tag, person });
    if (!id) throw new Error(ZEITBEFUND_OHNE_IDENTITAET);
    await abschlussWachePruefen(await abschlussKontext({ tag, rolle, grund }));
    const k = ortSchluessel(ort);
    let vorher = null, roh = null;
    if (k) {
      const A = (await sGet("state:anwesen", {})) || {};
      roh = A[k] || null; vorher = await eigeneCase(roh, ort, person, anwesenGehoertZu);
      // 17.10.2026 (BUGS-947 · train 4, D1) — REPRENDRE UNE CASE DEJA OUVERTE
      // NE S'ECRIT PAS : le premier clic a vide la case et retire la source ;
      // le second trouve le monde deja dans l'etat vise et le rend tel quel —
      // pas de ligne « offen -> offen » au Verlauf.
      const Z0 = (await sGet(ZEITBEFUND_KEY, {})) || {};
      if (!vorher && !(Z0[id] && Z0[id].quellen && Z0[id].quellen.praesenz))
        return { id, status: "offen", vorher: null, schon: true };
      if (vorher || !roh) await spiegelEintrag("state:anwesen", k, null);
    }
    await zusatzSchreiben(id, (alt) => {
      if (!alt) return null;
      const z = { ...alt }; const q = { ...(z.quellen || {}) }; delete q.praesenz; z.quellen = q;
      return z;
    });
    await logEreignis({ domaene: "zeitbefund", aktion: "zeitbefund_qualifizierung_zurueck",
      akteur: clean(akteur) || null, rolle: rolle || null,
      vorher: (vorher && typeof vorher === "object" ? clean(vorher.st) : clean(vorher)) || "offen",
      nachher: "offen", grund: clean(grund),
      ref: { id, sid: clean(sid) || null, tag: String(tag || "").slice(0, 10) || null,
        name: clean(person && person.name) || null },
      details: null });
    invalidiere();
    return { id, status: "offen", vorher };
  },

  /** Reprend une absence posée par `abwesenheitEintragen` : l'Antrag du
   *  bureau disparaît de la liste, les journées couvertes perdent leur
   *  provenance. Un Antrag d'une AUTRE source (le circuit d'approbation) n'est
   *  pas à cette porte : elle le refuse en le nommant. */
  async abwesenheitZuruecknehmen({ antragId, akteur, rolle, grund } = {}) {
    if (!clean(grund)) throw new Error(RUECKNAHME_OHNE_GRUND);
    if (!antragId) throw new Error(ANTRAG_UNBEKANNT);
    // 17.10.2026 (BUGS-947 · train 4, D1) — retrait DUR : la garde d'absence
    // EST la garde d'etat (le premier clic a retire la piece, le second ne la
    // trouve plus). La recherche et le retrait se nomment par la MEME liste
    // et la MEME clef, la forme que la garde du retrait dur sait lire.
    const listeVorher = await sGet("state:antraege", []);
    const alle = Array.isArray(listeVorher) ? listeVorher : [];
    const weg = alle.find((a) => a && a.id === antragId && a.quelle === "buero") || null;
    if (!weg) throw new Error(ANTRAG_UNBEKANNT);
    // S206-8 : idem pour la reprise — elle efface sur toute la période.
    await abschlussWacheZeitraum({ von: weg.von, bis: weg.bis || weg.von, rolle, grund });
    await sSeriell("state:antraege", async () => {
      const frisch = await sGet("state:antraege", []);
      const alle = Array.isArray(frisch) ? frisch : [];
      await sSet("state:antraege", alle.filter((a) => !(a && a.id === antragId)), { entfernen: [antragId], grund: grund || null });   // 3.5.4 (Listen-Wache) : le retrait dur est annoncé
      return weg;
    });
    for (const t of tageZwischen(weg.von, weg.bis || weg.von)) {
      const id = zeitbefundId({ tag: t, person: { name: weg.name } });
      if (!id) continue;
      await zusatzSchreiben(id, (alt) => {
        if (!alt) return null;
        const z = { ...alt }; const q = { ...(z.quellen || {}) }; delete q.abwesenheit; z.quellen = q;
        return z;
      });
    }
    await logEreignis({ domaene: "zeitbefund", aktion: "zeitbefund_abwesenheit_zurueck",
      akteur: clean(akteur) || null, rolle: rolle || null,
      vorher: `${weg.typ} ${weg.von}–${weg.bis || weg.von}`, nachher: "—", grund: clean(grund),
      ref: { name: weg.name, von: weg.von, bis: weg.bis || weg.von, antragId },
      details: { art: weg.typ } });
    invalidiere();
    return weg;
  },

  /** Reprend des heures posées « nach Plan » — et SEULEMENT celles-là : une
   *  Ist saisie par quelqu'un n'est jamais retirée par cette porte, elle est
   *  nommée dans `uebersprungen`. */
  async kastenNachPlanZuruecknehmen({ eintraege = [], akteur, rolle, grund } = {}) {
    if (!clean(grund)) throw new Error(RUECKNAHME_OHNE_GRUND);
    const liste = Array.isArray(eintraege) ? eintraege : [];
    if (!liste.length) return { anzahl: 0, zurueck: [], uebersprungen: [] };
    const Z = (await sGet(ZEITBEFUND_KEY, {})) || {};
    const zurueck = [], uebersprungen = [];
    for (const z of liste) {
      if (!z || !z.ort) continue;
      const name = clean(z.person && z.person.name);
      const k = ortSchluessel(z.ort);
      const id = zeitbefundId({ sid: z.sid, tag: z.tag, person: z.person });
      const q = id && Z[id] && Z[id].quellen ? Z[id].quellen.ist : null;
      if (!k || !q || q.kanal !== "nach_plan") {
        uebersprungen.push({ name, grund: "nicht nach Plan gesetzt" });
        continue;
      }
      const kontext = await abschlussKontext({ tag: z.tag, rolle, grund });
      if (kontext && !kontext.erlaubt) {
        uebersprungen.push({ name, grund: kontext.fehler.join(" · ") });
        continue;
      }
      // S206-5 : on ne retire que ce que `nach_plan` a posé. Quand la
      // provenance porte ses bornes (tout ce qui est écrit depuis le
      // 16.10.2026), elles doivent encore être là : sinon quelqu'un a saisi
      // ses propres heures par-dessus, et elles ne sont pas à cette porte.
      // Une provenance SANS bornes est d'avant : elle garde l'ancienne règle,
      // faute de quoi aucune reprise ne marcherait plus sur ces lignes.
      const entfernt = await spiegelEintragWennGleich("state:ist", k,
        clean(q.von) || clean(q.bis) ? { von: clean(q.von), bis: clean(q.bis) } : null);
      if (!entfernt) {
        uebersprungen.push({ name, grund: "von Hand geändert" });
        continue;
      }
      await zusatzSchreiben(id, (alt) => {
        if (!alt) return null;
        const zz = { ...alt }; const qq = { ...(zz.quellen || {}) }; delete qq.ist; zz.quellen = qq;
        return zz;
      });
      zurueck.push({ id, name });
    }
    if (zurueck.length) {
      await logEreignis({ domaene: "zeitbefund", aktion: "zeitbefund_nach_plan_zurueck",
        akteur: clean(akteur) || null, rolle: rolle || null,
        vorher: String(zurueck.length), nachher: "—", grund: clean(grund),
        ref: { anzahl: zurueck.length },
        details: { uebersprungen: uebersprungen.length, namen: zurueck.map((g) => g.name) } });
    }
    invalidiere();
    return { anzahl: zurueck.length, zurueck, uebersprungen };
  },
};

/** Les jours ISO d'une période, bornes comprises. Plafonné à un an : une
 *  période absurde (une faute de frappe sur l'année) ne doit pas fabriquer
 *  cent mille entrées avant que quelqu'un s'en aperçoive. */
function tageZwischen(von, bis) {   // rev M2 : les jours du calendrier (berlinTagPlus), jamais un midi local relu en UTC
  const out = [];
  const a = String(von || "").slice(0, 10), b = String(bis || "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(a) || !/^\d{4}-\d{2}-\d{2}$/.test(b)) return out;
  for (let d = a; d && d <= b && out.length < 366; d = berlinTagPlus(d, 1)) {
    out.push(d);
  }
  return out;
}

export const ZEITBEFUND_OHNE_IDENTITAET =
  "Ohne Person und ohne Schicht oder Tag gibt es keinen Zeitbefund";
export const IST_OHNE_SCHICHT =
  "Ist-Zeiten gehören zu einer Schicht — ohne Schicht gibt es keine Stunden"; export const IST_INZWISCHEN_GEAENDERT = "Die Ist-Zeit wurde inzwischen geändert — bitte neu ansehen."; export const ABRECHNUNG_INZWISCHEN = "Für diesen Tag wurde inzwischen anders abgerechnet — nichts wurde geändert ; bitte neu ansehen."; export const KRANKMELDUNG_NICHT_ANGELEGT = "Krankmeldung nicht angelegt — der Befund ist gespeichert ; bitte die Krankmeldung unter Abwesenheiten nachtragen."; export const DURCHFUEHRUNG_INZWISCHEN = "Die Durchführung wurde inzwischen von jemand anderem gesetzt — nichts wurde geändert ; bitte neu ansehen."; export const PRAESENZ_INZWISCHEN = "Die Präsenz wurde inzwischen von jemand anderem gesetzt — nichts wurde geändert ; bitte neu ansehen.";   // PR-dispo-c-12
export const DURCHFUEHRUNG_OHNE_SCHICHT =
  "Ein Durchführungsbefund gehört zu einer Schicht";
export const ABWESENHEIT_OHNE_ZEITRAUM =
  "Eine Abwesenheit braucht einen Zeitraum — von und bis";
export const ABWESENHEIT_VERDREHT =
  "Das Ende liegt vor dem Anfang — den Zeitraum prüfen";
export const ABWESENHEIT_OHNE_ART =
  "Ohne Art ist die Abwesenheit nicht einzuordnen";
export const KORREKTUR_UNBEKANNT = "Diese Korrektur gibt es nicht";
export const ABRECHNUNG_UNBEKANNT =
  "Diese Abrechnung gibt es nicht oder sie ist bereits zurückgenommen";
// 01.10.2026 · décision 40 : le refus NOMME désormais sa sortie — la porte du
// Nachtrag existe, et un refus qui la tairait enverrait l'erreur sur un tableur.
export const ABRECHNUNG_NACH_ABSCHLUSS =
  "Der Monat ist abgeschlossen — abgerechnete Stunden ändern sich danach nur noch per Nachtrag der Geschäftsführung";
export const RUECKNAHME_OHNE_GRUND = "Eine Rücknahme braucht einen Grund";
export const ANTRAG_UNBEKANNT = "Diesen Abwesenheits-Eintrag des Büros gibt es nicht";

// ------------------------------------------------------------
//  LA PORTE. UNE SEULE entrée de matrice pour les sept commandes
//  (clause 226). `list` est une LECTURE : elle ne se refuse pas — le droit de
//  regarder vit dans les vues (`DISPO_ALLOW`), pas dans la matrice d'écriture,
//  et un refus posé ici viderait des écrans entiers (torwache.js, `mitWache`).
// ------------------------------------------------------------
export const zeitbefundRepository = seriellesRepository(ZEITBEFUND_KEY, _roh, {
  nurLesen: ["list"],
  // Le domaine s'écrit EN CLAIR : le Gate Sweep ne reconnaît la garde que par
  // son littéral (`wachenVon`, scripts/v10/gardes/gate-sweep.mjs) — passé par
  // la constante, huit portes se lisaient « sans contrôle de droit » (29.09).
  wache: torWache("zeitbefund"),
});

// 27.10.2026 · ORDRE DE PROPRIETAIRE — « rien ne doit être redondant ». La saisie
// téléphonique des Anträge (App.jsx, `telErfassen`) pose une absence DÉJÀ
// accordée sans regarder le verrou du mois, que cette porte-ci applique. Le
// même verrou, exposé tel quel : une règle, deux portes qui la demandent.
export const abwesenheitMonatsWache = (args) => abschlussWacheZeitraum(args);

// 27.10.2026 — Proprietaire : « rien ne doit être redondant ». La règle de l'heure
// réelle (S119-4) ne vivait que dans la Präsenz-Kontrolle : la porte écrivait
// « abc » pour tout autre appelant. Une heure vide reste « effacer ».
function istUhrzeit(x) {
  const roh = clean(x);
  if (!roh) return "";
  const n = normierteIstZeit(roh);
  if (n === null) throw new Error("Zeiten im Format HH:MM");
  return n;
}

// ------------------------------------------------------------
//  EXT-20 (28.10.2026) — posées en fin de fichier : les lignes au-dessus sont
//  citées par LAUF-4, aucune ne bouge.
// ------------------------------------------------------------
/** L'écrivain Mitarbeiter ({ name, maId }), ou `null` pour un profil. Le rôle
 *  passé fait foi ; sans rôle, la session (`verlaufAkteur`). */
function maSchreiber(rolle, akteur) {
  const a = verlaufAkteur() || {};
  if (!istMaRolle(rolle) && !(!clean(rolle) && istMaRolle(a.drole))) return null;
  return { name: clean(akteur) || clean(a.name), maId: clean(a.maId) || null };
}

/** La semaine de la case, dépliée (le magasin la garde empaquetée). */
async function wocheLesen(weekTag) {
  const roh = clean(weekTag) ? await sGet("plan:week:" + clean(weekTag), null) : null;
  if (!roh || !Array.isArray(roh.blocks)) return null;
  return roh.blocks.some((b) => b && Array.isArray(b.p)) ? unpackWeek(roh) : roh;
}
/** ist-maid (06.11.2026) — le maId que porte une case de `state:ist`.
 *  Relecture (MAJEUR 1) — LA CELLULE GAGNE :
 *   · la cellule porte un maId (personne effective, istMaId.js) → celui-là ;
 *   · la cellule existe sans maId → le maId que l'appelant NOMME, s'il est
 *     autre que celui d'avant ; JAMAIS un repli sur le maId d'avant ;
 *   · la cellule est introuvable (semaine non chargée) → celui de l'appelant,
 *     sinon celui d'avant (on ne sait pas mieux), sinon "".
 *  `cache` : une lecture par semaine pour une boucle (kastenNachPlan).
 *  La fiche (app:stammdaten) n'est pas relue ici : voir le RENDU (mineur 4). */
async function istMaIdFuer(ort, person, cache, vorherMaId = "", vorherZugeordnet = false) {   // D6 (14.11) : vorherZugeordnet = la case d'avant porte la marque « zugeordnet » (istMaIdWahl)
  const tag = clean(ort && ort.weekTag);
  let week = null;
  if (tag) {
    if (!cache.has(tag)) cache.set(tag, await wocheLesen(tag));
    week = cache.get(tag);
  }
  const genannt = clean(person && person.maId), vorher = clean(vorherMaId);
  if (istZelle(week, ort)) return istMaIdWahl({ zelleDa: true, zellenMaId: istZellenMaId(week, ort), genannt, vorher, vorherZugeordnet });
  return genannt || vorher || "";
}

/** Clé AUS zeitbefund:abrechnung_homonym_1224 : la fiche de la case décomptée, écrite dans le décompte. */ async function abrechnungMaId(ort, person) { const maId = homonymAn() ? await istMaIdFuer(ort, person, new Map()) : ""; return maId ? { maId } : {}; } /** Une case réattribuée porte encore le fait de l'ancienne personne : pour la nouvelle elle est VIDE (la règle des lecteurs, istGehoertZu / anwesenGehoertZu). */ async function eigeneCase(roh, ort, person, gehoert) { return roh && gehoert(roh, { name: clean(person && person.name), maId: await istMaIdFuer(ort, person, new Map()) }) ? roh : null; } const ersetztSpur = (roh, vorher) => (roh && !vorher ? { ersetzt: { name: clean(roh.name) || null, maId: clean(roh.maId) || null, st: clean(roh.st) || null, von: clean(roh.von) || null, bis: clean(roh.bis) || null } } : {}); export { tageZwischen as _tageZwischen };

/** rev-zeitbefund 1111 — les refus d'une Ist-Zeit qui ne peut pas être vraie,
 *  AVANT toute écriture : 0 h (P062-3/P012-2), un jour à venir (P092-1), une
 *  plage invraisemblable non confirmée (P092-2 ; profils du bureau seulement,
 *  seuil provisoire — décision de Proprietaire ; une plage déjà enregistrée telle
 *  quelle n'est pas redemandée). Effacer (deux bornes vides) reste permis. */
function istPlausibelPruefen({ v, b, tag, vorher, ma, langBestaetigt }) {
  if (v && b && v === b) throw new Error(tt(IST_DAUER_NULL));
  const t = String(tag || "").slice(0, 10);
  if ((v || b) && /^\d{4}-\d{2}-\d{2}$/.test(t) && t > heuteIso()) throw new Error(tt(IST_IN_DER_ZUKUNFT));
  const schon = !!vorher && gleicheUhrzeit(vorher.von, v) && gleicheUhrzeit(vorher.bis, b);
  if (!ma && v && b && !schon && langBestaetigt !== true && istBruttoMinuten(v, b) > IST_PLAUSIBEL_MAX_MINUTEN)
    throw new Error(tt(IST_UNPLAUSIBEL_LANG));
}

/** P015-F4 — TRANCHÉ selon l'avenant 8 (délégation de Proprietaire) : un Urlaub
 *  « genehmigt » doit se décompter du compte de congés ; le profil qui n'a
 *  pas le droit `urlaubkonto` (le Teamleiter) ne peut pas le décompter. Son
 *  Urlaub part donc « eingereicht » (une demande que Lohn/Verwaltung
 *  accorde, et que le compte suit alors) — le geste reste à ce profil. */
function urlaubOhneKonto(typ, rolle) {
  if (typ !== "urlaub") return false;
  const r = clean(rolle).toLowerCase() || clean((verlaufAkteur() || {}).drole).toLowerCase();
  if (!r) return false;   // profil inconnu : la garde de la porte (torWache) a déjà jugé, on ne devine pas
  return !darfSchreiben("urlaubkonto", r, schreibRechteAktuell());
}

/** n° 27 · D3 — la case de présence porte-t-elle une qualification d'un autre
 *  canal que le Sakra ? Le motif d'une absence n'est posé que par
 *  l'Einsatzleitung (la Meldung du Sakra n'en a pas) ; sinon la provenance
 *  rangée dans le sidecar le dit. */
async function vonLeitungQualifiziert(id, vorher) {
  if (vorher && typeof vorher === "object" && clean(vorher.grund)) return true;
  const Z = (await sGet(ZEITBEFUND_KEY, {})) || {};
  const q = Z[id] && Z[id].quellen && Z[id].quellen.praesenz;
  const k = q && clean(q.kanal);
  return !!k && k !== "sakra";
}

// ============================================================
//  12.11.2026 · M2 — FAUTE PROD 10:06Z : huit Ist « offen » rétroactives pour UN salarié = huit
//  cloches « Abweichung Ist/Soll » (ZF-04, une par case) et huit push. Schalter ON
//  (read_from["zeitbefund:ist_glocke_rueckwirkend_sammeln"] = "an") : une Schicht de plus de
//  ISTGLOCKE_RUECKWIRKEND_TAGE jours (jour de Berlin) sonne sous UN id par AUTEUR de la saisie
//  et par jour de saisie (décision M2 11:00Z) — glocke_senden met la ligne à jour, le push
//  (tag "josan-"+id) remplace l'affichage. Le texte compte les cases ENCORE « offen » à plus de
//  N jours dans state:ist après l'écriture ; chacune reste à trancher une par une dans
//  Durchführung. Le jour d'une case se lit à sa clé (eKey : weekTag_bi_d_pi → lundi + d) ; une
//  clé illisible n'est pas comptée (compte minimal sûr). OFF : exactement ZF-04.
// ============================================================
export const ISTGLOCKE_RUECKWIRKEND_SCHALTER = "zeitbefund:ist_glocke_rueckwirkend_sammeln";
export const ISTGLOCKE_RUECKWIRKEND_TAGE = 7;
/** La clé de regroupement : l'auteur de la saisie (clean(akteur)), puis le jour de saisie ISO. */
export const ISTGLOCKE_RUECKWIRKEND_ID = "ist-abweichung-rueckwirkend";
export const istGlockeRueckwirkendId = (akteur, heute) => `${ISTGLOCKE_RUECKWIRKEND_ID}:${clean(akteur) || "unbekannt"}:${heute}`;
function istGlockeSammeln() { try { return schalterAn(ISTGLOCKE_RUECKWIRKEND_SCHALTER); } catch { return false; } }
/** Le jour ISO d'une case de state:ist, lu à sa clé — "" si illisible. */
function istCaseTag(key) {
  const [wt, , d] = String(key || "").split("_");
  const mo = montagVonWeekTag(wt), n = Number(d);
  if (!mo || !Number.isInteger(n) || n < 0 || n > 6) return "";
  const z = (x) => String(x).padStart(2, "0");
  return berlinTagPlus(`${mo.getFullYear()}-${z(mo.getMonth() + 1)}-${z(mo.getDate())}`, n);
}
function istGlockeKopf({ k, tag, name, akteur, I, wert, v, b }) {
  const titel = `${tt("Abweichung")} ${tt("Ist")}/${tt("Soll")}`;
  if (istGlockeSammeln()) {
    const t = String(tag || "").slice(0, 10), heute = heuteIso(), grenze = berlinTagPlus(heute, -ISTGLOCKE_RUECKWIRKEND_TAGE);
    if (/^\d{4}-\d{2}-\d{2}$/.test(t) && t < grenze) {
      const nach = { ...(I || {}), [k]: wert };
      const n = Object.entries(nach).filter(([key, e]) => e && e.st === "offen"
        && (key === k || ((x) => x && x < grenze)(istCaseTag(key)))).length;
      return { id: istGlockeRueckwirkendId(akteur, heute), titel: `${titel} (${tt("rückwirkend")})`,
        text: `${n} ${tt("rückwirkende Ist-Zeiten zu prüfen")} · ${tt("zuletzt")} ${name} ${tagDeutsch(tag)} ${v || "—"}–${b || "—"}` };
    }
  }
  return { id: "ist-abweichung:" + k, titel, text: `${name} · ${tagDeutsch(tag)} · ${v || "—"}–${b || "—"}` };
}
