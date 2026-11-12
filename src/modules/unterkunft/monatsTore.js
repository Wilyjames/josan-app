// ============================================================
//  SIM5 · O6 — LES MOIS QUE LA COLONNE DU PLAN FAIT CHANGER.
//
//  POURQUOI UN FICHIER, ET PAS TROIS LIGNES DANS LA PORTE.
//  `src/modules/unterkunft/repository.js` est cité PAR NUMÉRO DE LIGNE par
//  les artefacts du LAUF 4 — 373 lignes distinctes, 1 751 citations : on y
//  REMPLACE, on n'y insère jamais. Le calcul vit donc ici, la porte ne
//  gagne pas une ligne, et le banc peut l'éprouver seul. Même partage que
//  `planFreigabe.js` / `entscheidung.js`.
//
//  CE QUE CE FICHIER NE FAIT PAS. Il ne lit aucun Abschluss, n'interroge
//  aucun magasin, ne refuse rien. Il répond à UNE question : quels mois
//  voient leur contenu changer si l'on pose (ou retire) ce jour-là ce
//  logement pour cet homme. Le refus reste où il a toujours été, dans
//  `monatSperrePruefen`, seule autorité du verrou.
//
//  ─── 23.10.2026 · LES BORNES SONT DEVENUES DES ÉTENDUES ───
//
//  Ce fichier portait, depuis sa naissance, la règle des BORNES : « pour
//  chaque séjour que le geste déplace, le mois de ses anciennes bornes et
//  celui des nouvelles », empruntée mot pour mot à `belegungPatchen`
//  (repository.js l.445, train 4). Et il portait sa propre limite, écrite
//  plutôt que cachée : un séjour 25.09 → 10.12 raccourci au 27.09 fait aussi
//  changer octobre et novembre, que les bornes ne regardent pas. J'avais
//  ROUTÉ la question au lieu de la trancher seul
//  (MONATSSPERRE-BORNES-OU-ETENDUES-01).
//
//  ELLE EST TRANCHÉE — consignes §0 bis, 23.10.2026 à 02 h 37 (coordinateur
//  cloud, par délégation) : **tout mois dont une NUIT, un LOYER ou un MONTANT
//  change se demande au verrou**, pas seulement les mois de l'ancienne et de
//  la nouvelle borne. Ce fichier dit donc maintenant l'étendue.
//
//  CE QUE LA MESURE A APPRIS, ET QUI N'ÉTAIT PAS DEVINABLE. La porte a DEUX
//  branches, et une seule déplace une étendue :
//    • `von !== datum` — elle BORNE LE SÉJOUR À LA VEILLE
//      (`{ ...b, bis: tagVorher(datum) }`) : toutes les nuits du jour cliqué
//      jusqu'à l'ANCIEN `bis` s'en vont. C'est une étendue, et c'est ici que
//      les bornes mentaient.
//    • `von === datum` — elle fait REPARTIR LE SÉJOUR AU LENDEMAIN
//      (`{ ...b, von: morgen }`, après le garde de BUGS-947 · JOSAN-V2-L10,
//      « retirer le premier jour d'un séjour ouvert effaçait tout le
//      séjour »). UNE SEULE nuit s'en va ; les mois suivants gardent les
//      leurs. La question des étendues ne s'y pose pas, et la supposer
//      aurait fait refuser des gestes licites.
//
//  LA FIN OUVERTE, ET POURQUOI UNE HORLOGE ENTRE ICI. `bis` vide veut dire
//  « le séjour court toujours ». La troncature le FERME : les nuits perdues
//  vont du jour cliqué jusqu'à maintenant, et une étendue ne peut pas
//  s'arrêter à une borne qui n'existe pas. Elle s'arrête donc au mois
//  COURANT — le dernier mois qu'un verrou puisse encore fermer (la maison
//  refuse de clore un mois à venir, `abschluss/repository.js:93`). Le mois
//  courant est emprunté à `heuteMonat()` (lib/dates.js:268), jamais recalculé
//  ici, et `jetzt` permet au banc de le fixer : c'est l'usage de la maison
//  (`antwortLage(eintrag, { jetzt })`).
//
//  AUCUN ANCIEN APPEL NE SE PERD. Les mois que la règle des bornes nommait
//  sont toujours nommés ; l'étendue s'AJOUTE. Un verrou qui refuse trop rend
//  la colonne inutilisable, et le banc garde ce bord-là aussi.
//
//  Toutes les autorités sont empruntées : `deckt` et `tagVorher`
//  (./logic.js), `gleicherName` (lib/format.js), `berlinTagPlus` et
//  `heuteMonat` (lib/dates.js) — aucune seconde autorité de mot.
//  Banc : src/modules/unterkunft/__tests__/
//         sim5-monatssperre-etendues-un-mois-du-milieu-se-vide-aussi.test.js
// ============================================================
import { clean, gleicherName } from "../../lib/format.js";
import { berlinTagPlus, heuteMonat } from "../../lib/dates.js";
import { deckt, tagVorher, sollKostenMonat, monateVon } from "./logic.js";
import { tt } from "../../i18n.js";

const TAG_RE = /^\d{4}-\d{2}-\d{2}$/;
const MONAT_RE = /^\d{4}-\d{2}$/;

/** Le mois d'une date, ou rien. Une date absente n'est pas un mois : une
 *  borne ouverte (`bis` vide) n'a rien à demander au verrou. */
const monatVon = (x) => {
  const t = clean(x).slice(0, 10);
  return TAG_RE.test(t) ? t.slice(0, 7) : null;
};

const setze = (menge, ...daten) => {
  for (const d of daten) { const m = monatVon(d); if (m) menge.add(m); }
};

/** Le mois suivant. Arithmétique de calendrier seule (année et mois), donc
 *  aucun piège de fuseau : `Date.UTC` ne sert qu'à passer décembre. */
const monatPlus = (m) => {
  const [j, mo] = m.split("-").map(Number);
  const d = new Date(Date.UTC(j, mo, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
};

/** TOUS les mois de `vonDatum` à `bisDatum` inclus — l'étendue, pas les deux
 *  bornes. Une fin manquante ou antérieure au début ne rend que le premier
 *  mois : on n'invente pas une étendue qu'on ne connaît pas. Le plafond de
 *  tours (600 mois, cinquante ans) n'est pas une limite métier, c'est la
 *  promesse qu'une donnée aberrante ne fait pas tourner la porte sans fin. */
const setzeSpanne = (menge, vonDatum, bisDatum) => {
  const a = monatVon(vonDatum);
  if (!a) return;
  const b = monatVon(bisDatum);
  if (!b || b < a) { menge.add(a); return; }
  let m = a;
  for (let i = 0; i < 600 && m <= b; i++) { menge.add(m); m = monatPlus(m); }
};

/** L'étendue ENTRE deux positions d'une même borne, dans n'importe quel ordre.
 *  Une borne ABSENTE est le présent, pas rien : `bis` vide veut dire « le
 *  séjour court toujours », donc fermer ou ouvrir cette fin déplace les nuits
 *  jusqu'à maintenant. C'est la même lecture qu'au-dessus, et le mois courant
 *  vient de la même autorité. */
const setzeSpanneZwischen = (menge, a, b, bisOffen) => {
  const x = monatVon(a) || monatVon(bisOffen);
  const y = monatVon(b) || monatVon(bisOffen);
  if (!x || !y) return;
  setzeSpanne(menge, x <= y ? `${x}-01` : `${y}-01`, x <= y ? `${y}-01` : `${x}-01`);
};

/** Les mois qu'un ✎ de dates fait changer sur une Belegung : pour CHAQUE borne
 *  qui bouge, toute l'étendue entre son ancienne et sa nouvelle position.
 *
 *  POURQUOI L'ÉTENDUE DES DEUX CÔTÉS. Raccourcir un séjour en retire des
 *  nuits ; l'allonger en fait NAÎTRE. Un loyer qui apparaît dans un mois
 *  arrêté le fausse autant qu'un loyer qui en part — la porte ① le disait
 *  déjà de la maison cible, et c'est le même fait ici.
 *
 *  UN PATCH QUI NE TOUCHE AUCUNE DATE NE DEMANDE RIEN, et c'est le mot du
 *  train 4 lui-même (repository.js l.449) : « un patch qui ne touche pas aux
 *  dates (un lit, un nom) passe comme hier : il ne déplace aucun euro ». La
 *  condition est donc `patch.<borne> !== undefined` ET la valeur a changé,
 *  exactement comme le bloc qu'il remplace.
 *
 *  @param {object} p
 *  @param {object} p.alt    la Belegung telle qu'elle est
 *  @param {object} p.neu    la Belegung telle qu'elle deviendrait
 *  @param {object} p.patch  le patch demandé (ses clefs décident, pas les valeurs)
 *  @param {string} p.jetzt  le mois tenu pour courant ; vide = `heuteMonat()`
 */
export function belegungPatchMonate({ alt = null, neu = null, patch = null, jetzt = "" } = {}) {
  if (!alt || !neu || !patch) return [];
  const j = clean(jetzt).slice(0, 7);
  const bisOffen = MONAT_RE.test(j) ? `${j}-01` : `${heuteMonat()}-01`;
  const monate = new Set();
  for (const borne of ["von", "bis"]) {
    if (patch[borne] === undefined) continue;
    if (String(neu[borne] || "") === String(alt[borne] || "")) continue;
    // Les deux bornes restent nommées — aucun ancien appel ne se perd.
    setze(monate, alt[borne], neu[borne]);
    setzeSpanneZwischen(monate, alt[borne], neu[borne], bisOffen);
  }
  return [...monate].sort();
}

/** Les mois dont le contenu change quand le crayon du BAIL écrit
 *  (`vertragAendern`). La liste des mois, triée. Rien n'est lu d'un magasin et
 *  rien n'est refusé : le refus reste dans `monatSperrePruefen`.
 *
 *  DEUX FAITS DIFFÉRENTS VIVENT DANS CETTE PORTE, et un seul des deux est une
 *  histoire de dates.
 *
 *  ① LES DATES. Une borne qui bouge déplace des mois entiers : c'est le geste
 *     des neuf portes d'avant, et le calcul est EMPRUNTÉ à `belegungPatchMonate`
 *     — même geste, même autorité de mot.
 *
 *  ② LE MONTANT, ET IL NE DÉPLACE AUCUNE DATE. Mesuré à la source : le coût
 *     d'un mois est `betrag + nebenkosten` DU CONTRAT ACTIF
 *     (`monatsKostenAm`, logic.js — « le TERME vient de la même autorité que le
 *     montant », n°253). Changer l'un des deux change donc le coût de CHAQUE
 *     MOIS QUE LE CONTRAT RECOUVRE, y compris un mois arrêté dont l'Abrechnung
 *     a déjà été lue et payée. La décision du 23.10 (§0 bis, 02 h 37,
 *     coordinateur cloud par délégation) ne dit pas « toute nuit » : elle dit
 *     « toute nuit, tout loyer OU TOUT MONTANT ». C'est ici que le troisième
 *     mot compte, et il n'a de conséquence dans aucune autre porte du lot.
 *
 *  ET `kaution` N'EN FAIT PAS PARTIE, mesuré aussi : `monatsKostenAm` ne la lit
 *  pas. Une caution n'est pas un loyer mensuel. La demander au verrou serait un
 *  SUR-APPEL — un mois demandé en trop rend le geste impossible alors que rien
 *  n'y change, et c'est une faute à part entière (leçon de la porte ⑤).
 *
 *  LES DEUX ÉTENDUES DU MONTANT : l'ancienne et la nouvelle. Si le patch change
 *  AUSSI une borne, le loyer change sur l'union des deux périodes — celle qu'on
 *  quitte comme celle où l'on entre. */
export function vertragPatchMonate({ alt = null, neu = null, patch = null, jetzt = "" } = {}) {
  if (!alt || !neu || !patch) return [];
  const monate = new Set(belegungPatchMonate({ alt, neu, patch, jetzt }));
  const j = clean(jetzt).slice(0, 7);
  const bisOffen = MONAT_RE.test(j) ? `${j}-01` : `${heuteMonat()}-01`;
  // LES CHAMPS QUI DÉCIDENT LE COÛT D'UN MOIS, et eux seuls — relevés dans
  // `monatsKostenAm`, jamais devinés. LOT C ⑨⑩ (cfcdf67e1, train 5) : la
  // comparaison LIT la virgule — `Number("900,00")` valait NaN, et
  // NaN !== NaN faisait d'un montant IDENTIQUE un changement : tout crayon
  // devenait impossible dès qu'un mois recouvert était clos.
  const GELD = ["betrag", "nebenkosten"];
  const geldGeaendert = GELD.some((f) => patch[f] !== undefined && !geldGleich(neu[f], alt[f]));
  // LOT C ⑨⑩, l'autre trouvaille : le `status` décide AUSSI le coût, en
  // AMONT des deux champs — `vertragAktivAm` (logic.js:1324) filtre
  // « Beendet », donc traverser cette frontière éteint (ou rallume) le loyer
  // de CHAQUE mois recouvert : 900 € → 0 € au 15.08, zéro mois demandé.
  // Un status qui ne la traverse pas ne demande rien (pas de sur-appel,
  // leçon de la porte ⑤). Les jumelles `beenden`/`wiederOeffnen` demandent
  // déjà leurs mois ; le crayon demande désormais les siens.
  const beendet = (p) => ["Beendet", "Storniert"].includes(clean(p && p.status)); // AUDIT-KOSTEN K17 : « Storniert » éteint aussi le loyer (vertragAktivAm)
  const statusGeaendert = patch.status !== undefined && beendet(neu) !== beendet(alt);
  if (geldGeaendert || statusGeaendert) {
    for (const p of [alt, neu])
      setzeSpanne(monate, p.von, monatVon(p.bis) ? p.bis : bisOffen);
  }
  return [...monate].sort();
}

/** LOT C ⑨⑩ (train 5) : l'argent se LIT avec la virgule tolérée, comme les
 *  écrans le lisent déjà (`String(a.text).replace(",", ".")`,
 *  UnterkunftVertraege.jsx). Vide → 0 (le sens de `+x || 0` chez `anlegen`).
 *  Illisible → NaN, jamais un nombre inventé. */
export function geldZahl(x) {
  const s = String(x == null ? "" : x).trim().replace(",", ".");
  return s === "" ? 0 : Number(s);
}

/** Deux montants sont ÉGAUX quand leurs nombres le sont ; deux illisibles se
 *  comparent par leur texte — l'identique ne demande rien, le différent
 *  demande toujours : la garde ne se relâche pas. */
function geldGleich(a, b) {
  const za = geldZahl(a), zb = geldZahl(b);
  if (Number.isFinite(za) && Number.isFinite(zb)) return za === zb;
  return String(a == null ? "" : a).trim() === String(b == null ? "" : b).trim();
}

/** LOT C ⑨⑩ : le crayon RANGE l'argent comme `anlegen` le range
 *  (repository.js, `+daten.betrag || 0`) — en NOMBRE, virgule lue. Sans cela,
 *  une virgule acceptée aurait rangé une CHAÎNE dans le magasin d'argent.
 *  Illisible → 0, exactement comme chez `anlegen` ; le verrou a déjà demandé
 *  ses mois si le montant changeait vraiment. */
export function vertragGeldNorm(v) {
  const zahl = (x) => { const n = geldZahl(x); return Number.isFinite(n) ? n : 0; };
  return { ...v, betrag: zahl(v.betrag), nebenkosten: zahl(v.nebenkosten), kaution: zahl(v.kaution) };
}

/** Les mois dont les nuits changent quand une porte de RETOUR rend un séjour,
 *  une affectation ou un contrat à la vie. La liste des mois, triée. Rien n'est
 *  lu d'un magasin et rien n'est refusé : le refus reste dans
 *  `monatSperrePruefen`.
 *
 *  CE QU'UN RETOUR FAIT VRAIMENT, ET C'EST L'INVERSE D'UNE CORRECTION DE DATE.
 *  L'en-tête de `belegungWiederOeffnen` le dit mieux que moi : « ce n'est pas
 *  corriger une date, c'est décider que les nuits comptent, donc que l'argent
 *  se répartit autrement ». Effacer un `bis` ne rend donc pas UNE nuit : il en
 *  rend TOUTES, de la fin effacée jusqu'à maintenant. Les trois portes de
 *  retour ne demandaient qu'un mois, celui de la fin effacée — le bon mois,
 *  mais pas le seul. §0 bis du 23.10.2026 à 02 h 37 (coordinateur cloud par
 *  délégation) : tout mois dont une nuit change se demande.
 *
 *  DEUX FORMES DE RETOUR, UN SEUL CALCUL. `belegungWiederOeffnen` (l.731)
 *  VIDE la fin : les nuits reviennent jusqu'à maintenant, et `neuBis` reste
 *  vide. `zuordnungWiederOeffnen` (l.1306) et `vertragWiederOeffnen` (l.1412)
 *  REPOSENT la fin d'avant la clôture (`beendetVorherBis`) : l'étendue
 *  s'arrête à ELLE. Demander au-delà serait un sur-appel, et un sur-appel
 *  rendrait le geste impossible dans tout mois clos ultérieur — aussi faux,
 *  dans l'autre sens, qu'un mois manquant.
 *
 *  Le mois courant est EMPRUNTÉ à `heuteMonat()` (lib/dates.js:268), jamais
 *  recalculé ici, et `jetzt` permet au banc de le fixer. */
export function wiederOeffnenMonate({ bis = "", neuBis = "", jetzt = "" } = {}) {
  if (!monatVon(bis)) return [];
  const j = clean(jetzt).slice(0, 7);
  const bisOffen = MONAT_RE.test(j) ? `${j}-01` : `${heuteMonat()}-01`;
  const monate = new Set();
  // LA FIN EFFACÉE RESTE NOMMÉE — aucun ancien appel ne se perd (§9).
  setze(monate, bis, neuBis);
  setzeSpanneZwischen(monate, bis, neuBis, bisOffen);
  return [...monate].sort();
}

/** Les mois dont les nuits changent quand l'Auszug (`freigeben`) écrit une
 *  nouvelle fin de séjour. La liste des mois, triée. Rien n'est lu d'un
 *  magasin et rien n'est refusé : le refus reste dans `monatSperrePruefen`.
 *
 *  LA RÈGLE D'AVANT ÉTAIT CELLE DES DEUX BORNES, et elle est dépassée. Le
 *  commentaire du train 4 (repository.js:681-684, 18.10.2026) demandait « la
 *  fin qu'on écrit, et la fin qu'elle remplace » : les deux bornes, et c'était
 *  déjà plus que chez la plupart de ses voisines. Mais entre elles il peut y
 *  avoir des mois ENTIERS dont toutes les nuits changent, et aucune borne ne
 *  les nomme. §0 bis du 23.10.2026 à 02 h 37 (coordinateur cloud par
 *  délégation) : tout mois dont une nuit change se demande au verrou.
 *
 *  ALLONGER COMPTE AUTANT QUE RACCOURCIR : une fin repoussée fait NAÎTRE des
 *  nuits dans les mois traversés, et un loyer qui naît dans un mois arrêté le
 *  fausse autant qu'un loyer qui en part. Un seul calcul sert les deux sens —
 *  `setzeSpanneZwischen` prend les deux bornes dans l'ordre où elles viennent.
 *
 *  ET LA FIN OUVERTE ENTRE ICI AUSSI. `bis` vide veut dire « le séjour court
 *  toujours » : la sortie lui donne une fin, et toutes les nuits du jour écrit
 *  jusqu'à MAINTENANT s'en vont. L'étendue ne peut pas s'arrêter à une borne
 *  qui n'existe pas : elle s'arrête au mois courant, le dernier qu'un verrou
 *  puisse encore fermer. Le mois courant est EMPRUNTÉ à `heuteMonat()`
 *  (lib/dates.js:268), jamais recalculé — une seule autorité de mot pour un
 *  seul fait — et `jetzt` permet au banc de le fixer, comme la maison le fait
 *  déjà ailleurs (`antwortLage(eintrag, { jetzt })`). */
export function auszugMonate({ alt = null, ende = "", jetzt = "" } = {}) {
  const neuEnde = monatVon(ende);
  if (!alt || !neuEnde) return [];
  const j = clean(jetzt).slice(0, 7);
  const bisOffen = MONAT_RE.test(j) ? `${j}-01` : `${heuteMonat()}-01`;
  const monate = new Set();
  // LES DEUX BORNES RESTENT NOMMÉES — aucun ancien appel ne se perd, et c'est
  // l'interdit du §9 pris au mot (« aucun ancien vert ne se perd »).
  setze(monate, ende, alt.bis);
  setzeSpanneZwischen(monate, ende, alt.bis, bisOffen);
  return [...monate].sort();
}

/** Les mois dont le contenu change si `tagSetzen` pose (ou vide) ce jour-là.
 *  La liste des mois, triée. Rien n'est lu d'un magasin et rien n'est refusé.
 *
 *  @param {object} p
 *  @param {Array}  p.liste         les logements, tels que `liste()` les rend
 *  @param {string} p.maId          l'identifiant de l'homme, s'il en a un
 *  @param {string} p.name          son nom, sinon (même autorité que la porte)
 *  @param {string} p.datum         le jour touché
 *  @param {string|null} p.unterkunftId  le logement choisi ; vide = auszug
 *  @param {string} p.jetzt         le jour (ou le mois) tenu pour aujourd'hui ;
 *                                  vide = `heuteMonat()`. Ne sert qu'aux
 *                                  séjours à fin ouverte.
 */
export function tagSetzenMonate({ liste = [], maId = null, name = "",
  datum = "", unterkunftId = null, jetzt = "" } = {}) {
  const tag = clean(datum).slice(0, 10);
  if (!TAG_RE.test(tag)) return [];
  const j = clean(jetzt).slice(0, 7);
  const bisOffen = MONAT_RE.test(j) ? `${j}-01` : `${heuteMonat()}-01`;
  // La MÊME reconnaissance de la tête que `tagSetzen` et `belegen` (n°319) :
  // `maId` quand les deux l'ont, sinon le nom normalisé.
  const wer = (b) => !!b && ((maId && b.maId === maId) || (!!clean(name) && gleicherName(b.name, name)));
  const monate = new Set();
  for (const u of Array.isArray(liste) ? liste : []) {
    if (!u) continue;
    const belegungen = Array.isArray(u.belegungen) ? u.belegungen : [];
    if (u.id !== unterkunftId) {
      // Les AUTRES maisons : la journée s'en va. Le séjour d'un seul jour
      // disparaît (ses deux bornes changent) ; celui qui commençait ce
      // jour-là repart au lendemain ; les autres sont bornés à la veille —
      // et perdent alors TOUTES leurs nuits jusqu'à l'ancienne fin.
      for (const b of belegungen) {
        if (!wer(b) || !deckt(b, tag)) continue;
        setze(monate, b.von, b.bis);
        if (clean(b.von).slice(0, 10) === tag) {
          if (clean(b.bis).slice(0, 10) === tag) continue;
          setze(monate, berlinTagPlus(tag, 1));
        } else {
          setze(monate, tagVorher(tag));
          // L'ÉTENDUE : du jour cliqué à l'ancienne fin — ou à maintenant,
          // quand le séjour n'en avait pas.
          setzeSpanne(monate, tag, monatVon(b.bis) ? b.bis : bisOffen);
        }
      }
    } else if (!belegungen.some((b) => wer(b) && deckt(b, tag))) {
      // La maison CIBLE : une journée NAÎT. Un loyer qui apparaît dans un
      // mois arrêté le fausse autant qu'un loyer qui en part.
      setze(monate, tag);
    }
  }
  return [...monate].sort();
}

/** TRAIN 5 · PORTE ⑪ — les mois qu'une période NEUVE remplit, quand
 *  `belegen`, `zuordnung.anlegen` ou `vertrag.anlegen` la pose. La liste des
 *  mois, DU PLUS RÉCENT AU PLUS ANCIEN. Rien n'est lu d'un magasin et rien
 *  n'est refusé : le refus reste dans `monatSperrePruefen`.
 *
 *  LA DÉCISION DÉLÉGUÉE (fix/MONATSSPERRE-ETENDUES.md, « LE GEL ») : un mois
 *  clos l'est pour TOUTES les portes. Une période qui touche un mois clos est
 *  refusée, avec un motif qui nomme le mois et dit quoi faire — rien n'est
 *  coupé en silence. Et une période qui NAÎT remplit chacun de ses mois : la
 *  règle des bornes n'a rien à en dire, c'est l'étendue entière.
 *
 *  POURQUOI À REBOURS. Le premier mois clos rencontré porte le refus ; à
 *  rebours, c'est le PLUS RÉCENT de la période, et le conseil qui le suit
 *  (`sperrRat`) est donc juste du premier coup : une période saisie depuis ce
 *  jour-là ne touche plus aucun mois clos.
 *
 *  LA FIN OUVERTE suit la règle des portes ① et ③ : jusqu'au mois courant, le
 *  dernier qu'un verrou puisse encore fermer (emprunté à `heuteMonat()`,
 *  fixable par `jetzt`). Un début à venir ne rend que son propre mois. */
export function anlegenMonate({ von = "", bis = "", jetzt = "" } = {}) {
  if (!monatVon(von)) return [];
  const j = clean(jetzt).slice(0, 7);
  const bisOffen = MONAT_RE.test(j) ? `${j}-01` : `${heuteMonat()}-01`;
  const monate = new Set();
  setzeSpanne(monate, von, monatVon(bis) ? bis : bisOffen);
  return [...monate].sort().reverse();
}

/** Le conseil des portes qui POSENT une période : un libellé neuf, cinq
 *  langues (i18n.js, fin de `nachtraege()`). Le marqueur `{tag}` reste dans la
 *  clef : la date se pose APRÈS la traduction, comme `{monat}` chez lohn. */
export const ZEITRAUM_RAT = "Oder: Zeitraum ab {tag} anlegen.";

/** Le CONSEIL qu'un refus du verrou porte, dit dans la langue active. Ce n'est
 *  pas un second verrou : `monatSperrePruefen` a déjà décidé de refuser, ceci
 *  ne fait que dire quoi faire.
 *
 *  `{tag}` vaut le 1er JOUR OUVERT après le mois refusé : on avance d'un mois
 *  tant que le mois suivant est clos aussi (août ET septembre clos → le 01.10).
 *  `istZu` vient de l'appelant — ce fichier n'interroge aucun magasin — et un
 *  magasin illisible vaut OUVERT, comme chez `monatSperrePruefen` : l'absence
 *  de donnée n'est pas une preuve. Le plafond de 600 tours n'est pas une limite
 *  métier ; un mois à venir n'est jamais clos, la marche s'arrête toujours. */
export async function sperrRat(monat, rat, istZu = async () => false) {
  const m = clean(monat).slice(0, 7);
  if (!MONAT_RE.test(m) || !clean(rat)) return "";
  let n = monatPlus(m);
  if (String(rat).includes("{tag}")) {
    for (let i = 0; i < 600; i++) {
      let zu;
      try { zu = !!(await istZu(n)); } catch { zu = false; }
      if (!zu) break;
      n = monatPlus(n);
    }
  }
  return tt(rat).replace("{tag}", `${n}-01`);
}

/** TRAIN 5 · porte ⑭ — les mois dont le SOLL change si la fiche d'une maison
 *  devient `neu` (`unterkunft.aendern`). La liste, du plus récent au plus
 *  ancien. Rien n'est lu d'un magasin et rien n'est refusé.
 *
 *  POURQUOI LE SOLL, ET PAS LE CHAMP. Mesuré à la source (logic.js,
 *  `monatsKostenAm`) : le contrat ACTIF fait le coût du mois ; `kostenMonat`
 *  n'est qu'un REPLI, lu seulement quand AUCUN contrat ne couvre, et seulement
 *  dans la vie de la maison (`aktivAb` … `vertragsEndeAm`) — hors de sa vie,
 *  0. `sollKostenMonat` sonde le 15, puis le premier et le dernier jour. Un
 *  patch de `kostenMonat` ne touche donc un mois clos QUE si ce mois relit le
 *  repli : on le demande à la seule autorité du loyer, mois par mois, avant et
 *  après — sans recopier sa règle. Un mois qu'un contrat couvre ne bouge pas,
 *  et rien n'y est demandé (l'autre bord).
 *
 *  `monate` vient de l'appelant (les mois que le magasin du Monatsabschluss
 *  connaît) : ce fichier n'interroge aucun magasin. */
export function kostenPatchMonate({ alt = null, neu = null, vertraege = [], monate = [] } = {}) {
  if (!alt || !neu) return [];
  const kandidaten = new Set((monate || []).map((m) => clean(m).slice(0, 7)).filter((m) => MONAT_RE.test(m)));
  return [...kandidaten]
    .filter((m) => sollKostenMonat(alt, vertraege || [], m) !== sollKostenMonat(neu, vertraege || [], m))
    .sort().reverse();
}

/** TRAIN 5 · porte ⑮ — les mois que les SÉJOURS d'une maison touchent, pour
 *  `unterkunft.loeschen`. La liste, du plus récent au plus ancien. Rien n'est
 *  lu d'un magasin et rien n'est refusé.
 *
 *  La maison partie, ses séjours partent avec elle : chacune de leurs nuits
 *  sort des mois qu'ils recouvrent — la vacance, les têtes, les euros répartis
 *  d'un mois arrêté bougent. C'est l'étendue ENTIÈRE de chaque séjour, fin
 *  ouverte jusqu'au mois courant : le calcul de la porte ⑪ (`anlegenMonate`),
 *  emprunté tel quel, pour chaque séjour — aucune seconde autorité. */
export function loeschenMonate({ belegungen = [], jetzt = "", haus = null, vertraege = [],
  zahlungen = [], monate: bekannt = [] } = {}) {
  const monate = new Set();
  for (const b of belegungen || [])
    if (b) for (const m of anlegenMonate({ von: b.von, bis: b.bis, jetzt })) monate.add(m);
  for (const m of loeschenSollMonate({ haus, vertraege, zahlungen, monate: bekannt })) monate.add(m);
  return [...monate].sort().reverse();
}

/** T6-U · porte ⑮ ÉTENDUE AU REPLI — DÉCISION DE LE PROPRIÉTAIRE, 23.10.2026 (« décide
 *  selon ton vorschlag », tranchée par la coordination) : si la suppression
 *  change ce qu'un mois clos RELIRAIT, elle demande ses mois, séjour ou pas.
 *  L'esprit de la porte : le Soll d'un mois clos ne bouge pas en silence. La
 *  liste, du plus récent au plus ancien ; rien n'est lu d'un magasin, rien
 *  n'est refusé (`monatSperrePruefen` reste seul juge).
 *
 *  AVANT / APRÈS, PAR LA SEULE AUTORITÉ DU LOYER. Avant : la fiche. Après : ce
 *  que la Statistik relit d'une maison partie — un MANDATAIRE qui ne porte que
 *  l'id (statistik/sammler.js l.588) : ses contrats restent (n°125 (c)), son
 *  repli `kostenMonat` et sa vie legacy s'en vont. `kostenPatchMonate` (porte
 *  ⑭) compare les deux Soll, mois par mois : un mois qu'un contrat couvre ne
 *  bouge pas et n'est pas demandé.
 *
 *  DANS LES SEULS MOIS QU'UN LECTEUR LIT. `sollKostenMonat` rend le repli même
 *  pour une maison SANS VIE (`aktivAb` nul : ni début, ni séjour, ni paiement)
 *  — mais aucun lecteur ne lit alors ce mois : `zahlungsStand` (logic.js
 *  l.899-900) et la Statistik (sammler.js l.536-553) ne lisent que les mois de
 *  vie (`monateVon`) et ceux d'une échéance de la maison. Demander au-delà
 *  ferait refuser la suppression d'une fiche jamais habitée, pour un Soll que
 *  personne ne relit ; on emprunte donc leur périmètre, sans le recopier. */
export function loeschenSollMonate({ haus = null, vertraege = [], zahlungen = [], monate = [] } = {}) {
  if (!haus || !haus.id) return [];
  const vv = vertraege || [];
  const faellig = new Set((zahlungen || []).filter((z) => z && z.unterkunftId === haus.id && z.monat)
    .map((z) => String(z.monat).slice(0, 7)));
  const gelesen = (m) => faellig.has(m) || monateVon(haus, m, vv).includes(m);
  const mandataire = { id: haus.id, belegungen: [], zahlungen: [] };   // sammler.js l.588
  return kostenPatchMonate({ alt: haus, neu: mandataire, vertraege: vv, monate })
    .filter(gelesen);
}
