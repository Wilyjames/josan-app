// ============================================================
//  N3 · reste Q2 (13.12.2026), point 1 — LES GLOCKEN DU MÊME SUJET, LE MÊME
//  JOUR, NE SONT PLUS QU'UNE (concept, ligne 6.K1 : « une par événement et
//  par profil, regroupée, triée »).
//
//  Clé `n3:q2_reste_1213` (carte read_from, lue par `readFromKarte()` de
//  lib/schalterKarte.js ; seul « an » allume). AUS : rien de ce module n'est
//  appelé — la cloche, son panneau et sa pastille restent ceux d'hier.
//
//  CE MODULE EST PUR : aucune lecture, aucune écriture, aucun réseau. Il
//  reçoit une liste de glocken et rend des LIGNES : une glocke seule reste
//  elle-même (le même objet, pas une copie), un paquet devient un « Bündel »
//  qui porte ses membres intacts — chaque membre garde son id, ses gestes,
//  sa lesemarke. Rien n'est fusionné dans le magasin : le paquet n'existe
//  qu'à l'écran.
//
//  LES DÉCISIONS (documentées ici, prouvées au banc 1-glocken-buendel) :
//
//  ① LE SUJET = `typ` + `titel`, tous deux normalisés (casse, espaces).
//     Le `typ` seul ne suffit pas : des typs génériques (`info`, `hinweis`,
//     `system`, ou pas de typ du tout) portent des sujets différents, et la
//     maison met le sujet dans le TITRE (« Tankbeleg fehlt », « Schicht
//     unbesetzt »…). C'est la règle que `meldungenGruppieren` suit déjà
//     (lib/aktionen.js, revue P027-7 : « un paquet n× Titel ne compte que les
//     avis de CE titre ») : deux règles de paquet qui divergeraient feraient
//     deux cloches différentes pour la même liste. Un titre qui nomme une
//     personne ou un lieu reste donc à part — on préfère ne pas regrouper
//     que regrouper deux choses différentes.
//  ② LE JOUR = le jour CALENDAIRE DE BERLIN de `created_at` (ou `ts`), par
//     `berlinTag` (lib/dates.js : Intl, jamais un décalage écrit à la main).
//     Sans date lisible : jamais regroupée (même prudence que
//     `filterePeriode` : « sans date : jamais masquée »).
//  ③ KRITISCH N'ENTRE JAMAIS DANS UN PAQUET. Une glocke kritisch attend une
//     quittung personnelle (§5, `istOffen`) et remonte seule après sept jours
//     (alter.js, E3 ②) : la cacher derrière « 5× heute » serait cacher
//     l'alarme. Elle reste une ligne à elle, visible, et compte pour un à la
//     pastille. Un paquet est donc au plus `wichtig`.
//  ④ UN PAQUET : N membres (N ≥ 2), la priorité la plus haute du paquet,
//     les membres du plus récent au plus ancien, « offen » dès qu'un membre
//     l'est, la date du plus récent, la Frist la plus proche des membres
//     ouverts. Un paquet d'un seul membre n'existe pas : la glocke reste
//     telle quelle.
//  ⑤ LE TRI (liste libre) : priorité, puis récence. Dans le panneau, on
//     regroupe SECTION PAR SECTION (« Zu erledigen », « Infos ») et le paquet
//     prend la place de son meilleur membre dans l'ordre que la cloche donne
//     déjà (`gruppiereMitArchiv` : hochgeholte, Frist, priorité, date) —
//     cette autorité n'est pas réécrite ici. L'Archiv (infos lues de plus de
//     trente jours, replié) n'est pas regroupé : c'est l'histoire.
//  ⑥ LA PASTILLE compte les LIGNES du panneau qui comptent (mêmes sections,
//     mêmes paquets) : un paquet compte pour un dès qu'un de ses membres
//     compte selon `zaehleUngelesen` (l'unique autorité de « ce que la cloche
//     promet ») ; une ligne seule compte comme avant. Le panneau et la pastille ne peuvent donc pas se contredire
//     (règle Q32) : chaque ligne comptée est une ligne visible.
// ============================================================
import { readFromKarte } from "../../lib/schalterKarte.js";
import { dokumentSperrt } from "./dokumentSperrt1223.js"; import { berlinTag, berlinTagPlus } from "../../lib/dates.js";
import { PRIO_RANG, prioNorm, istOffen, zaehleUngelesen, gruppiere } from "./logic.js";

export const BUENDEL_SCHALTER = "n3:q2_reste_1213";

/** Vrai seulement si la carte dit « an » (tout autre mot, ou rien : AUS). */
export function buendelAn() { return readFromKarte()[BUENDEL_SCHALTER] === "an"; }

const norm = (s) => String(s == null ? "" : s).trim().replace(/\s+/g, " ").toLowerCase();
const zeitVon = (n) => (n && (n.created_at || n.ts)) || null;
const zeitText = (n) => String(zeitVon(n) || "");
const rang = (n) => PRIO_RANG[prioNorm(n && n.prioritaet)] ?? 9;

/** ① Le sujet d'une glocke, ou `null` si elle n'en dit aucun. */
export function betreffSchluessel(n) {
  if (!n) return null;
  const typ = norm(n.typ), titel = norm(n.titel);
  if (!typ && !titel) return null;
  return typ + "\u0000" + titel;
}

/** ②③ La clé de paquet (sujet + jour de Berlin), ou `null` : jamais regroupée. */
export function buendelSchluessel(n) {
  if (!n || prioNorm(n.prioritaet) === "kritisch") return null;
  const betreff = n.signalGruppe ? "signal\u0000" + norm(n.signalGruppe) : betreffSchluessel(n);   // A4 (23.12) : le canal « einmal am Tag gesammelt » (signale1216/anbindung.js) réunit un signal, même sous des titres différents
  if (!betreff) return null;
  const z = zeitVon(n);
  const tag = z ? berlinTag(z) : "";
  if (!tag) return null;
  return betreff + "\u0000" + tag;
}

/** Vrai pour une ligne-paquet (jamais pour une glocke). */
export function istBuendel(x) { return !!x && x.__buendel === true; }

/** Une glocke compte-t-elle à la pastille ? Demandé à `zaehleUngelesen`, pas recopié. */
const zaehlt = (n) => zaehleUngelesen([n]) === 1;

const neuesteZuerst = (a, b) => zeitText(b).localeCompare(zeitText(a));

function buendelBauen(schluessel, mitglieder) {
  const m = mitglieder.slice().sort(neuesteZuerst);
  const vorn = (x) => rang(x) - (dokumentSperrt(x) ? 0.5 : 0);   // 23.12 : à priorité égale, le document qui empêche de travailler passe devant
  const spitze = m.reduce((a, b) => (vorn(b) < vorn(a) ? b : a), m[0]), sperrend = m.filter(dokumentSperrt);
  const fristen = m.filter((x) => istOffen(x) && x.deadline).map((x) => String(x.deadline)).sort();
  const z = zeitVon(m[0]);
  return {
    __buendel: true,
    id: "buendel:" + schluessel,
    schluessel,
    tag: berlinTag(z),
    typ: m[0].typ || null,
    titel: spitze.titel || "",   // A4 (23.12) : la ligne montre la plus URGENTE (à égalité, la plus récente)
    text: spitze.text || "",
    gemischt: m.some((x) => norm(x.titel) !== norm(spitze.titel)),   // titres différents : « 3× TÜV abgelaufen » serait faux
    anzahl: m.length,
    prioritaet: prioNorm(spitze.prioritaet),
    offen: m.some(istOffen),
    ungelesen: m.filter((x) => !x.gelesen_am).length,
    zaehlt: m.some(zaehlt),
    created_at: z,
    deadline: fristen[0] || null,
    sperrend,
    mitglieder: sperrend.length ? [...sperrend, ...m.filter((x) => !dokumentSperrt(x))] : m,
  };
}

/** Regroupe sans trier : rend les lignes dans l'ordre de la PREMIÈRE apparition. */
function buendelnRoh(list) {
  const L = Array.isArray(list) ? list.filter(Boolean) : [];
  const gruppen = new Map();
  for (const n of L) {
    const k = buendelSchluessel(n);
    if (!k) continue;
    if (!gruppen.has(k)) gruppen.set(k, []);
    gruppen.get(k).push(n);
  }
  const fertig = new Map();
  for (const [k, m] of gruppen) if (m.length > 1) fertig.set(k, buendelBauen(k, m));
  const aus = [], gesetzt = new Set();
  for (const n of L) {
    const k = buendelSchluessel(n);
    const b = k && fertig.get(k);
    if (!b) { aus.push(n); continue; }
    if (!gesetzt.has(k)) { gesetzt.add(k); aus.push(b); }
  }
  return aus;
}

/** ⑤ Priorité (kritisch d'abord), puis le plus récent. */
export function vergleicheZeilen(a, b) {
  const d = rang(a) - rang(b);
  return d || neuesteZuerst(a, b);
}

/** ④⑤ La liste en lignes : paquets d'un même sujet et d'un même jour, triés. */
export function tagesBuendeln(list) {
  return buendelnRoh(list).sort(vergleicheZeilen);
}

/**
 * Le panneau : `{ zuErledigen, infos }` (déjà triés par la cloche) en lignes,
 * SECTION PAR SECTION. Un paquet prend la place de son meilleur membre dans
 * l'ordre que la cloche a déjà donné (hochgeholte, Frist, priorité, date ;
 * « Infos » : le plus récent). Un sujet ne passe pas d'une section à l'autre :
 * ce qui reste à faire reste sous « Zu erledigen », ce qui est réglé reste
 * sous « Infos » — un paquet de « Zu erledigen » est donc toujours « offen ».
 */
export function buendelnAbschnitte({ zuErledigen = [], infos = [] } = {}) {
  return { zuErledigen: buendelnRoh(zuErledigen || []), infos: buendelnRoh(infos || []) };
}

/** ⑥ La pastille : une par sujet, par jour et par section du panneau (les
 *  lignes mêmes que le panneau montre), kritisch une par glocke. */
export function zaehleBuendel(list) {
  const { zuErledigen, infos } = buendelnAbschnitte(gruppiere(list));
  return [...zuErledigen, ...infos].filter((z) => (istBuendel(z) ? z.zaehlt : zaehlt(z))).length;
}

/** « heute » / « gestern » / « am 07.12. » — le jour du paquet dit au lecteur (Berlin). */
export function buendelTagWort(tag, now = new Date()) {
  const t = String(tag || "");
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t);
  if (!m) return "";
  const heute = berlinTag(now);
  if (t === heute) return "heute";
  if (t === berlinTagPlus(heute, -1)) return "gestern";
  return `am ${m[3]}.${m[2]}.`;
}

/** Le libellé du paquet : « Titel · 5× heute » (`t` : le traducteur de l'écran). */
export function buendelLabel(b, now = new Date(), t = (s) => s) {
  if (b.gemischt) return `${t(b.titel || b.typ || "")} · ${weitereWort(b, t)} · ${t(buendelTagWort(b.tag, now))}`.trim();
  return `${t(b.titel || b.typ || "")} · ${b.anzahl}× ${t(buendelTagWort(b.tag, now))}`.trim();
}

/** « und 2 weitere » : ce que la ligne repliée ne montre pas. */
export function weitereWort(b, t = (s) => s) { return `${t("und")} ${b.anzahl - 1} ${t("weitere")}`; }
