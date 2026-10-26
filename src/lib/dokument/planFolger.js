// ============================================================
//  08.10.2026 · Wortlaut 507 ② et 452 — LES DOCUMENTS NAISSENT DU PLAN, SANS
//  GESTE, EN PRODUCTION.
//
//  « le system de signature de leistungsnachweis n est pas deployer..les cran
//  n existe pas..pour les templates » puis « il ya pas les ecrans neccessaire
//  pour la signature...ca existe seulement dans la demo..mais pas en
//  production » (Wilfrid, CEO, 08.10.2026, 12 h 55 et 13 h 05).
//
//  LA CAUSE, LUE DANS LE CODE. L'écran de signature (DokumentAnsicht, le
//  lecteur 475, le pad) existe et il est hébergé : la Mappe de la Sakra
//  (« Zur Unterschrift »), le Postfach, la Disposition. Mais il ne s'ouvre
//  que sur un DOCUMENT de la Dokumentenablage. En démonstration, un semis
//  (lib/demo/dokumente.demodata.js) pose un Leistungsnachweis libéré et des
//  Checklisten ; en production, seul un geste manuel de la Disposition
//  (« Vorbereitung anlegen » dans l'onglet Leistungsnachweis, ou l'ouverture
//  de l'écran de la Checkliste) les posait. Personne ne l'avait fait : aucun
//  document, donc aucune ligne « Zur Unterschrift », donc « les écrans
//  n'existent pas ». Le piège connu de la maison : une démo semée cache le
//  geste manquant.
//
//  CE QUE FAIT CE FICHIER. Il dérive du Wochenplan, pour chaque grappe de
//  chantier, le Leistungsnachweis (par `lnwVorbereiten`, le même qui sert
//  l'écran de la Disposition) et la Checkliste (par `checklisteEntwurf`), et
//  les range par la porte idempotente `dokumentAblage.nachfuehren` : rien
//  n'est écrit quand rien n'a changé (`unveraendert`), une version neuve se
//  relie quand le plan a bougé (`neue_version`), et un document signé reste
//  tel quel. L'hôte (App.jsx, profil Disposition) l'appelle à chaque
//  changement du plan, après une courte pause : c'est le « temps réel » de
//  la clause 452, par la porte qui juge le droit et trace au Verlauf.
//
//  CE QU'IL NE FAIT PAS, ET POURQUOI (décision 456, motif écrit). La
//  Baustellenkontrolle n'est pas dérivée ici : une Kontrolle est un contrôle
//  qu'une personne décide de faire un jour donné, sur une étendue qu'elle
//  choisit (`kontrolleVorbereiten` : tage, umfang, vorbereitetVon) ; en
//  poser une par Schicht noierait le Postfach de contrôles que personne n'a
//  décidés. Son écran de préparation reste le geste de la Disposition
//  (KontrolleVorbereiten), et sa signature passe par le même écran de
//  document. Il ne libère (`freigeben`) rien non plus : la libération est la
//  décision du LN-Managers (02.10.2026) ; un brouillon complet se signe sans
//  elle, un brouillon incomplet dit à la Sakra ce qui manque.
//
//  08.10.2026 · WORTLAUT 516 — EN PRODUCTION, SUR LES VRAIES DONNÉES, IL N'Y
//  AVAIT TOUJOURS PAS D'ÉCRAN POUR SIGNER. « ouvre le server...tume montre
//  comment unterschreiben..il ya pasl ecran....ce que u vois n est que pour
//  la demo.. » puis « montre moicomment on signe » (Wilfrid, CEO, 17 h 25).
//
//  LA CAUSE, MESURÉE SUR LA COPIE DE LA KW 42 DE LA PRODUCTION (sauvegarde
//  377, docs/AUTOPILOT/LN-516/MESSUNG.md) : dix grappes ; huit dérivaient
//  déjà ; deux étaient PASSÉES avec « kunde_nicht_geregelt » et
//  « checkliste_anr_0 » : un Kasten sans Kunde dans le plan, un Kasten dont
//  le Kunde (une Arge) n'a pas de LNW-Typ réglé, et aucune A-Nummer. Un
//  Kasten neuf avec un Kunde quelconque tombait pareil. Passer la grappe,
//  c'était refuser la naissance du document : personne ne pouvait signer.
//
//  CE QUI CHANGE (décision 456, motif écrit) : UNE PRÉCONDITION QUI MANQUE
//  NE REFUSE PLUS LE DOCUMENT, ELLE S'ÉCRIT DEDANS (« Noch zu ergänzen »,
//  décision de Wilfrid du 02.10 : une Pflichtangabe ouverte ne refuse pas ;
//  514 : avertir, ne pas bloquer).
//   · Kunde sans LNW-Typ réglé : le gabarit se choisit d'après le nom
//     (InfraGO, FWD, FSG, Fahrwegdienste ; `lnwTypAusName`), sinon le
//     gabarit FWD par DÉFAUT, parce qu'il est le seul dont l'Auftraggeber
//     est un champ libre (le gabarit InfraGO imprime « DB InfraGO » en dur,
//     et un gabarit inconnu n'existe pas, clause 449). Le document naît avec
//     la Pflichtangabe ouverte « LNW-Typ des Kunden bestätigen », et le
//     bilan le compte (`vorgabe`). Un Kunde SANS NOM dans le plan : pareil,
//     plus « Auftraggeber » ouvert.
//   · Grappe sans Sakra : le document naît quand même, pour toute l'équipe
//     (`dokumentEmpfaenger` la nomme), avec « Sakra » ouvert.
//   · Checkliste sans A-Nummer : elle naît avec son manque (que
//     `checklisteEntwurf` écrit déjà) ; à plusieurs A-Nummern, UNE fiche par
//     A-Nummer (Wortlaut 246), par `nurAnr`.
//  Ce qui reste refusé : une grappe sans Kasten ou sans un seul jour daté,
//  parce qu'un document sans date n'a pas une seule ligne (keine_tage).
//  Idempotence inchangée : la porte `nachfuehren` ne réécrit pas un contenu
//  égal, et rejouer ne double rien.
// ============================================================
import { kundeEntscheidung, lnwTypAusName, LNW_FWD, normKunde } from "../kunden.js";
import { lnwVorbereiten } from "../lnw.js";
import { checklisteGrappen, postfachDerGruppe, checklisteEntwurf, gruppenKaesten } from "../checkliste.js";
import { dokumentEmpfaenger, EMPFANG_GRUND } from "./teilen.js";
import { zuErgaenzenEintrag } from "./objekt.js";
import { isoDay } from "../dates.js";
import { sidFuer } from "../schichtId.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Le `sid` d'un Einsatz : celui qu'il porte, sinon celui de sa cellule
 *  (`week.blocks[block].days[tag].sid`), sinon le dérivé stable, comme
 *  `unpackWeek` le dérive. Le `sid` ne voyage pas avec `weekEinsaetze` (F1). */
function schichtSid(e) {
  if (!e) return null;
  if (txt(e.sid)) return txt(e.sid);
  const w = e.week && typeof e.week === "object" ? e.week : null;
  const tag = txt(e.weekTag) || txt(w && w.tag);
  const D = w && Array.isArray(w.blocks) && w.blocks[e.block] && w.blocks[e.block].days ? w.blocks[e.block].days[e.tag] : null;
  return sidFuer(D && D.sid, tag, e.block, e.tag);
}

/** Les motifs, en allemand, des Pflichtangaben que la dérivation ouvre dans
 *  le document au lieu de le refuser (516). L'écran les passe à `tt()`. */
export const PLANFOLGER_OFFEN = Object.freeze({
  lnwTyp: "LNW-Typ des Kunden bestätigen",
  lnwTypGrund: "Für diesen Kunden ist in den Stammdaten kein LNW-Typ geregelt. Der Nachweis wurde auf dem Standard-Vordruck angelegt; der Typ ist beim Kunden zu bestätigen.",
  kunde: "Auftraggeber",
  kundeGrund: "Im Wochenplan trägt diese Baustelle keinen Kunden.",
  sakra: "Sakra",
  sakraGrund: "Auf keiner Schicht dieser Baustelle ist eine Sakra geplant. Der Nachweis geht an das ganze Team, bis eine Sakra eingetragen ist.",
});

/** Le gabarit par défaut quand ni les Stammdaten ni le nom ne le disent. */
export const PLANFOLGER_STANDARD_TYP = LNW_FWD;

/** La marque que le registre pose à une grappe dont le plan n'a pas de Kunde. */
const OHNE_KUNDE = "— ohne Kunde —";

/**
 *  Le Kunde avec lequel le Leistungsnachweis se dérive, et ce qui reste
 *  ouvert : `{ kunde, offen[], vorgabe }`. `vorgabe` vaut `"stammdaten"`
 *  (réglé), `"name"` (déduit du nom), `"standard"` (défaut FWD). Pur.
 */
export function kundeFuerPlan(sd, name) {
  const n = txt(name) === OHNE_KUNDE ? "" : txt(name);
  const k = kundeEntscheidung(sd, n);
  if (k && k.geregelt && k.kunde) return { kunde: k.kunde, offen: [], vorgabe: k.quelle || "stammdaten" };
  const offen = [];
  const ausName = lnwTypAusName(n);
  const basis = (k && k.kunde) || normKunde({ name: n || "" });
  const kunde = { ...basis, name: txt(basis && basis.name) || n, lnwTyp: ausName || PLANFOLGER_STANDARD_TYP };
  if (!n) offen.push(zuErgaenzenEintrag({ feld: "auftraggeber", label: PLANFOLGER_OFFEN.kunde, pflicht: true, grund: PLANFOLGER_OFFEN.kundeGrund }));
  offen.push(zuErgaenzenEintrag({ feld: "lnwTyp", label: PLANFOLGER_OFFEN.lnwTyp, pflicht: true, grund: PLANFOLGER_OFFEN.lnwTypGrund }));
  return { kunde, offen, vorgabe: ausName ? "name" : "standard" };
}

/** Les motifs écrits au Verlauf par la porte. */
export const PLANFOLGER_GRUND_LN = "Leistungsnachweis aus dem aktuellen Wochenplan abgeleitet (Echtzeit, 452)";
export const PLANFOLGER_GRUND_CKL = "Checkliste aus dem aktuellen Wochenplan abgeleitet (Echtzeit, 452)";

/** La pause après le dernier changement du plan avant de dériver, en ms. */
export const PLANFOLGER_PAUSE_MS = 2000;

/** Les Einsätze d'un bund, la date en ISO (comme l'écran de la Disposition). */
export function einsaetzeIso(bund) {
  // 516 : le `sid` voyage ici ; c'est par lui que l'écran Leistungsnachweises
  // retrouve la pièce (`lnwEntwurf` pose `sids`).
  return (bund && Array.isArray(bund.einsaetze) ? bund.einsaetze : []).map((e) => ({
    ...e, sid: schichtSid(e), datum: e && e.datum instanceof Date ? isoDay(e.datum) : txt(e && e.datum),
  }));
}

/** Ce que le plan DÉRIVE pour une grappe, sans rien écrire : les brouillons
 *  du Leistungsnachweis (un par période) et de la Checkliste, ou la raison
 *  pour laquelle il n'y en a pas. Pur : un banc le mesure sans magasin. */
export function planAbleiten(data, gruppe) {
  const weeks = data && Array.isArray(data.weeks) ? data.weeks : [];
  const sd = data && data.stammdaten ? data.stammdaten : null;
  const out = { ln: [], checkliste: null, checklisten: [], uebersprungen: [], offen: [], vorgabe: null };
  if (!gruppe) return out;
  const bund = postfachDerGruppe(weeks, gruppe);
  const kaesten = gruppenKaesten(weeks, gruppe);
  const schluessel = kaesten.map((x) => x && x.kasten && x.kasten.key).filter(Boolean);
  out.baustellen = schluessel;
  if (!bund || !schluessel.length) { out.uebersprungen.push("kein_kasten"); return out; }
  // ---- le Leistungsnachweis (516) : le Kunde tel qu'il est, le gabarit par
  //      défaut quand rien ne le règle, et ce qui manque écrit DANS la pièce.
  const kundeName = txt(gruppe.kunde) === OHNE_KUNDE ? "" : txt(gruppe.kunde);
  const kp = kundeFuerPlan(sd, kundeName);
  out.vorgabe = kp.vorgabe;
  const offen = kp.offen.slice();
  const einsaetze = einsaetzeIso(bund);
  const empfaenger = dokumentEmpfaenger(einsaetze, sd);
  if (!empfaenger.some((p) => p.grund === EMPFANG_GRUND.SAKRA)) {
    offen.push(zuErgaenzenEintrag({ feld: "sakra", label: PLANFOLGER_OFFEN.sakra, pflicht: true, grund: PLANFOLGER_OFFEN.sakraGrund }));
  }
  out.offen = offen.map((o) => o.feld);
  const anrs = Array.isArray(bund.anrs) ? bund.anrs : [];
  const r = lnwVorbereiten({
    kunde: kp.kunde, einsaetze, baustelleKey: schluessel[0],
    //  BUGS-947/S055-5 — L'EN-TÊTE PORTAIT LE NOM ÉCRIT DANS LE PLAN, PAS
    //  CELUI DE LA FICHE. `kundeName` est la cellule du Wochenplan, saisie à la
    //  main ; `kp.kunde.name` est l'orthographe des Stammdaten, celle que le
    //  client lit sur ses autres papiers. Deux orthographes du même client sur
    //  deux documents du même chantier se remarquent. La fiche décide quand
    //  elle a été retrouvée ; sinon le nom du plan reste, faute de mieux.
    kopf: { auftraggeber: txt(kp && kp.kunde && kp.kunde.name) || kundeName,
      baustelle: gruppe.baustelle || "", anr: anrs.length === 1 ? anrs[0] : "" },
  });
  if (r && r.refus) out.uebersprungen.push("lnw_" + (r.refus.code || "refus"));
  for (const v of (r && Array.isArray(r.vorbereitungen) ? r.vorbereitungen : [])) {
    if (!v || !v.entwurf) continue;
    const e = v.entwurf;
    const schon = new Set((e.zuErgaenzen || []).map((z) => txt(z && z.feld)));
    const dazu = offen.filter((o) => !schon.has(o.feld));
    out.ln.push({ periode: v.periode || null, entwurf: dazu.length ? { ...e, zuErgaenzen: [...(e.zuErgaenzen || []), ...dazu] } : e });
  }
  // ---- la Checkliste : UNE A-Nummer par fiche (Wortlaut 246). Sans
  //      A-Nummer elle naît avec son manque écrit ; à plusieurs, une par
  //      A-Nummer (516).
  if (anrs.length <= 1) {
    out.checkliste = checklisteEntwurf(bund, { akte: null });
    out.checklisten = out.checkliste ? [out.checkliste] : [];
  } else {
    for (const anr of anrs) {
      const teil = postfachDerGruppe(weeks, { ...gruppe, nurAnr: anr });
      const e = teil && teil.kaesten && teil.kaesten.length ? checklisteEntwurf(teil, { akte: null }) : null;
      if (e) out.checklisten.push(e);
    }
    if (!out.checklisten.length) out.uebersprungen.push("checkliste_anr_" + anrs.length);
  }
  return out;
}

/**
 *  Dérive et RANGE, par la porte. Rend le compte de ce qui s'est passé.
 *    data    { weeks, stammdaten }
 *    ablage  la porte (dokumentAblage ou une doublure) : `nachfuehren`
 *    von     l'acteur écrit au Verlauf
 */
export async function planFolgen(data, { ablage, von = "Disposition" } = {}) {
  const bilanz = { grappen: 0, ln: { angelegt: [], neue_version: [], unveraendert: 0, refus: [] },
    checkliste: { angelegt: [], neue_version: [], unveraendert: 0, refus: [] }, uebersprungen: [],
    // 516 : ce qui est né avec une Pflichtangabe ouverte, et sur quel gabarit.
    offen: [], vorgabe: { standard: [], name: [] } };
  if (!ablage || typeof ablage.nachfuehren !== "function") return { ...bilanz, nichtGemessen: true };
  const weeks = data && Array.isArray(data.weeks) ? data.weeks : null;
  if (!weeks || !weeks.length) return { ...bilanz, nichtGemessen: true };
  const zaehle = (ziel, r, was) => {
    if (!r || r.refus) { ziel.refus.push({ was, code: r && r.refus ? r.refus.code || "refus" : "keine_antwort" }); return; }
    if (r.art === "unveraendert") ziel.unveraendert += 1;
    else if (r.art === "neue_version") ziel.neue_version.push(r.dokument ? r.dokument.id : was);
    else ziel.angelegt.push(r.dokument ? r.dokument.id : was);
  };
  // 26.10.2026 · perf WP2 — UN CLICHÉ DU CATALOGUE PAR PASSAGE, pas un par
  // brouillon (mesuré : 100 lectures de `state:dokumente` en 4 min de
  // Disposition inactive). La porte, quand elle l'offre, compare sur une seule
  // lecture ; seul ce qui CHANGE repasse par `nachfuehren` (relecture, CAS,
  // version, trace) ; la fiche qu'elle écrit entre au cliché, et quand elle
  // répond « unveraendert » là où le cliché voyait un écart (quelqu'un est
  // passé entre-temps), le cliché est relu. Sans
  // comparatif (une doublure, un refus du droit, une lecture tombée), chaque
  // brouillon passe par la porte comme avant : même bilan.
  let pruefer;   // undefined : pas encore lu · null : la porte seule
  const holePruefer = async () => {
    if (pruefer !== undefined) return pruefer;
    const f = ablage[PLANFOLGER_ABGLEICH];
    try { pruefer = typeof f === "function" ? (await f.call(ablage)) || null : null; }
    catch { pruefer = null; }
    return pruefer;
  };
  const fuehreNach = async (auftrag) => {
    const p = await holePruefer();
    const schon = p ? p.pruefe(auftrag) : null;
    if (schon) return schon;
    const r = await ablage.nachfuehren(auftrag);
    if (p && r && !r.refus) {
      if (r.art === "unveraendert" || !r.dokument) pruefer = undefined;
      else p.gesehen(r.dokument);
    }
    return r;
  };
  for (const gruppe of checklisteGrappen({ weeks })) {
    bilanz.grappen += 1;
    const ab = planAbleiten(data, gruppe);
    for (const u of ab.uebersprungen) bilanz.uebersprungen.push(`${gruppe.baustelle || "?"}: ${u}`);
    if (ab.ln.length && ab.offen && ab.offen.length) bilanz.offen.push(`${gruppe.baustelle || "?"}: ${ab.offen.join(", ")}`);
    if (ab.ln.length && (ab.vorgabe === "standard" || ab.vorgabe === "name")) bilanz.vorgabe[ab.vorgabe].push(gruppe.baustelle || "?");
    for (const v of ab.ln) {
      let r;
      try { r = await fuehreNach({ ...v.entwurf, baustellen: ab.baustellen, von, grund: PLANFOLGER_GRUND_LN }); }
      catch (e) { r = { refus: { code: "fehler", text: String(e && e.message || e) } }; }
      zaehle(bilanz.ln, r, gruppe.baustelle || "?");
    }
    for (const e of (Array.isArray(ab.checklisten) ? ab.checklisten : [])) {
      let r;
      try {
        r = await fuehreNach({
          vorlage: e.vorlage, vorlageVersion: e.vorlageVersion, akte: e.akte || null, anr: e.anr || null,
          baustelle: e.baustelle || null, zeitraum: e.zeitraum || null, felder: e.felder || null,
          tabellen: e.tabellen || null, zuErgaenzen: e.zuErgaenzen || null,
          baustellen: ab.baustellen, von, grund: PLANFOLGER_GRUND_CKL,
        });
      } catch (err) { r = { refus: { code: "fehler", text: String(err && err.message || err) } }; }
      zaehle(bilanz.checkliste, r, gruppe.baustelle || "?");
    }
  }
  return bilanz;
}

/** 26.10.2026 · perf WP2 — les clés que `dokumentAblage` porte hors de ses
 *  portes énumérées (ablage.js, `Symbol.for` : aucun import ici). */
const PLANFOLGER_ABGLEICH = Symbol.for("josan.dokumentAblage.nachfuehrenAbgleich");
const PLANFOLGER_KATALOG_STAND = Symbol.for("josan.dokumentAblage.katalogStand");

/** Empreinte 53 bits (cyrb53) d'une chaîne : comparer deux passages sans
 *  garder le plan entier en mémoire. */
function empreinte(text) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

/**
 *  26.10.2026 · perf WP2 — LA SIGNATURE D'UN PASSAGE. `refresh` rebâtit
 *  `data.weeks` à CONTENU égal, l'effet de l'hôte repartait donc sans que rien
 *  n'ait bougé. La signature tient ce dont la dérivation dépend : le CONTENU
 *  du plan et des Stammdaten (droits compris), le profil (`wer`) et la
 *  révision du catalogue que la page a lue (`KATALOG_STAND` de la porte) —
 *  un catalogue changé ailleurs et relu ici refait un passage.
 *  `null` = « ne pas sauter » : plan illisible, ou `bilanz` qui porte un
 *  refus ou n'a rien mesuré (le passage suivant doit retenter).
 */
export function planFolgerSignatur(data, { ablage = null, wer = "", bilanz = null } = {}) {
  if (bilanz && (bilanz.nichtGemessen || (bilanz.ln && bilanz.ln.refus.length) || (bilanz.checkliste && bilanz.checkliste.refus.length))) return null;
  const weeks = data && Array.isArray(data.weeks) ? data.weeks : null;
  if (!weeks || !weeks.length) return null;
  let stand;
  try { const f = ablage && ablage[PLANFOLGER_KATALOG_STAND]; stand = typeof f === "function" ? f() : null; } catch { stand = null; }
  try { return empreinte(JSON.stringify([weeks, (data && data.stammdaten) || null])) + "|" + String(wer || "") + "|" + JSON.stringify(stand); }
  catch { return null; }
}

/** Une phrase pour le toast quand quelque chose est NÉ (pas pour une
 *  version qui se relie en silence) ; `null` quand rien n'est né. */
export function planFolgerSatz(bilanz) {
  if (!bilanz || bilanz.nichtGemessen) return null;
  const ln = bilanz.ln.angelegt.length, ckl = bilanz.checkliste.angelegt.length;
  if (!ln && !ckl) return null;
  const teile = [];
  if (ln) teile.push(`${ln} Leistungsnachweis(e)`);
  if (ckl) teile.push(`${ckl} Checkliste(n)`);
  return teile.join(" · ");
}
