// ============================================================
//  08.10.2026 · Wortlaut 507 ② et 452 — LES DOCUMENTS NAISSENT DU PLAN, SANS
//  GESTE, EN PRODUCTION.
//
//  « le system de signature de leistungsnachweis n est pas deployer..les cran
//  n existe pas..pour les templates » puis « il ya pas les ecrans neccessaire
//  pour la signature...ca existe seulement dans la demo..mais pas en
//  production » (Proprietaire, CEO, 08.10.2026, 12 h 55 et 13 h 05).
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
//  la demo.. » puis « montre moicomment on signe » (Proprietaire, CEO, 17 h 25).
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
//  décision de Proprietaire du 02.10 : une Pflichtangabe ouverte ne refuse pas ;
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
import { checklisteGrappen, postfachDerGruppe, checklisteEntwurf, gruppenKaesten } from "../checkliste.js";
// 26.10.2026 · W2 — le LN du plan se compose dans `lnwPlanEingaben.js`, LA
// routine que l'écran (LnwTab) appelle aussi : une seule fassung, plus deux
// chemins qui se remplaçaient l'un l'autre à chaque passage. Les helpers qui
// vivaient ici y ont déménagé ; ils restent exportés d'ici, à l'identique.
import { bueroErzwingtVorbereitung, lnProjektBueroAn } from "../../modules/ln/projektBuero.js"; import { lnNummerNachzugNoetig } from "./lnNummerNachzug.js"; import { lnAuditFixAn } from "../../modules/ln/auditFix1208.js"; import { lnNummerFuerGeburt, lnNummerJahr, lnNummerNachGeburt } from "../../modules/ln/lnNummerBruecke.js"; /* OF-1 (03.12, ln:projekt_buero_1203, AUS) */ import { lnwPlanFassungSchritte, kundeFuerPlan, einsaetzeIso, PLANFOLGER_OFFEN, PLANFOLGER_STANDARD_TYP } from "../lnwPlanEingaben.js";
export { kundeFuerPlan, einsaetzeIso, PLANFOLGER_OFFEN, PLANFOLGER_STANDARD_TYP };
import { planStaendeDerGruppe } from "./nachfuehrung.js";
import { letzterStand } from "../lnwStand.js";
import { einmalJeTab } from "./einmalJeTab.js";
import { isoDay } from "../dates.js"; import { kurzAtmen } from "../leerlauf.js"; import { durchziehen } from "../inSchritten1223.js";
import { sKopf, sGetViele, DEMO, istTeamModus } from "../storage.js";
import { lnwAbwesenheitQuelleSetzen } from "../lnwPlanEingaben.js";
import { hatRecht, rechteGeladen, rechteAbonnieren } from "../rechte.js";
import { rechtOderStandard } from "../rechteSpeicher.js";
import { SCHREIB_BEREICHE } from "../roles.js";
import { koepfeFuerPlanFolger, KOEPFE_AUSGEFALLEN } from "./koepfe.js";
import { pushFehler } from "../../modules/diagnose/errorLog.js";
import { nachfuehrenLetzte, dokumenteInvalidierungBuendeln } from "./ablage.js";
import { normDokument } from "./objekt.js";
import { lnZeitraumPerioden, lnZeitraumTeilt, SCHALTER_AUF_KOMMANDO } from "../lnZeitraum.js"; // HOTFIX LN-ZEITRAUM 11.11
import { zeitraumWaehlen } from "./zeitraumKette.js"; import { vorlaeufigerVordruck } from "./vorlaeufigerVordruck1224.js"; import { nachfuehrenAufKommandoAn, veraltetMerken, veraltetVergessen, gruppenSchluessel } from "./nachfuehrenAufKommando.js";   // 17.11 · « tout sur commande »







/** Les motifs écrits au Verlauf par la porte. */
export const PLANFOLGER_GRUND_LN = "Leistungsnachweis aus dem aktuellen Wochenplan abgeleitet (Echtzeit, 452)";
export const PLANFOLGER_GRUND_CKL = "Checkliste aus dem aktuellen Wochenplan abgeleitet (Echtzeit, 452)";

/** R3.4 · l'auteur d'un document né du plan quand le plan ne nomme personne. */
export const PLANFOLGER_VON_PLAN = "Wochenplan";

/** R3.4 · la période d'un brouillon en jours ISO, comme `day.stand` est daté
 *  (`planStaendeDesKastens`). La Checkliste porte un instant UTC
 *  (« 2026-10-29T23:00:00.000Z » pour le 30.10) : comparé tel quel, son
 *  dernier jour tombait hors de la période. */
export function planPeriode(zeitraum) {
  if (!zeitraum || typeof zeitraum !== "object") return null;
  const tag = (v) => { const t = String(v == null ? "" : v).trim(); return t.includes("T") ? (isoDay(new Date(t)) || t) : t; };
  return { von: tag(zeitraum.von), bis: tag(zeitraum.bis) };
}

/** La pause après le dernier changement du plan avant de dériver, en ms. */
export const PLANFOLGER_PAUSE_MS = 2000;


/** Ce que le plan DÉRIVE pour une grappe, sans rien écrire : les brouillons
 *  du Leistungsnachweis (un par période) et de la Checkliste, ou la raison
 *  pour laquelle il n'y en a pas. Pur : un banc le mesure sans magasin. */
export function planAbleiten(data, gruppe, opt) { return durchziehen(planAbleitenSchritte(data, gruppe, opt)); }
/** Dieselbe Ableitung in Schritten (24.12.) : eine große Baustelle hielt den Bildschirm beim Start bis 0,8 s an (langsames Telefon). */
export function* planAbleitenSchritte(data, gruppe, { akte = null } = {}) {   // HF14 : l'Akte de la grappe, quand le passage la connaît (défaut : null, comme avant)
  const weeks = data && Array.isArray(data.weeks) ? data.weeks : [];
  const out = { ln: [], checkliste: null, checklisten: [], uebersprungen: [], offen: [], vorgabe: null };
  if (!gruppe) return out;
  const bund = postfachDerGruppe(weeks, gruppe);
  const kaesten = gruppenKaesten(weeks, gruppe);
  const schluessel = kaesten.map((x) => x && x.kasten && x.kasten.key).filter(Boolean);
  out.baustellen = schluessel;
  if (!bund || !schluessel.length) { out.uebersprungen.push("kein_kasten"); return out; }
  // ---- le Leistungsnachweis (516) : le Kunde tel qu'il est, le gabarit par
  //      défaut quand rien ne le règle, et ce qui manque écrit DANS la pièce.
  //      26.10.2026 · W2 — LA MÊME FASSUNG QUE L'ÉCRAN (`lnwPlanFassung`) :
  //      matériel du Kasten, Sakra du jour, quantités déclarées, numéros du
  //      Kasten, Personalnummern, en-tête (S055-5 compris). Avant, ce chemin
  //      rangeait un LN sans eux, et les deux fassungen se remplaçaient.
  yield; const fassung = yield* lnwPlanFassungSchritte(data, gruppe); yield;
  const g = fassung.grundlage;
  out.vorgabe = g ? g.kp.vorgabe : null;
  out.offen = g ? g.offen.map((o) => o.feld) : [];
  for (const u of fassung.uebersprungen) if (u !== "kein_kasten") out.uebersprungen.push(u);
  if (bueroErzwingtVorbereitung(fassung.buero)) { out.buero = true; out.bueroProjekt = fassung.buero.projekt; for (const v of fassung.vorbereitungen) out.ln.push(v); } else /* OF-1 (ln:projekt_buero_1203, AUS : jamais) : un LN Büro naît du plan, LN-Art forcée « Vorbereitet » */ if (lnPapierGilt(weeks, gruppe, data && data.lnArtKarte)) out.uebersprungen.push("ln_papier"); else for (const v of fassung.vorbereitungen) out.ln.push(v);   // HOTFIX LN-PAPIER 12.11 (propriétaire, sous AN de ln:vorbereitet_nur_auf_wunsch) : sans « LN vorbereitet » commandé au Kasten, le papier fait foi — aucun LN préparé ni rangé ; la Checkliste reste (fin de fichier)
  const anrs = Array.isArray(bund.anrs) ? bund.anrs : [];
  // ---- HOTFIX LN-ZEITRAUM 11.11 : un LN-Zeitraum réglé sur la Baustelle
  //      (jour, semaine, 2 semaines, mois, 2 mois, libre) fait UNE Checkliste
  //      par période, toutes A-Nummern de la période comprises, sur sa propre
  //      chaîne (Zeitraum « gewaehlt »). Sans réglage : la règle d'avant.
  const lnz = g ? g.lnZeitraum : null;
  if (lnz && lnZeitraumTeilt(lnz)) {
    const tage = (Array.isArray(g.einsaetze) ? g.einsaetze : []).map((e) => e && e.datum);
    for (const p of lnZeitraumPerioden({ tage, einstellung: lnz }) || []) {
      const teil = postfachDerGruppe(weeks, { ...gruppe, zeitraum: zeitraumWaehlen(p.von, p.bis) });
      const e = teil && teil.kaesten && teil.kaesten.length ? checklisteEntwurf(teil, { akte, sammelAnr: true }) : null;
      if (e) out.checklisten.push(e); yield;
    }
    out.checkliste = out.checklisten[0] || null;
    return out;
  }
  // ---- la Checkliste : UNE A-Nummer par fiche (Wortlaut 246). Sans
  //      A-Nummer elle naît avec son manque écrit ; à plusieurs, une par
  //      A-Nummer (516).
  if (anrs.length <= 1) {
    out.checkliste = checklisteEntwurf(bund, { akte });
    out.checklisten = out.checkliste ? [out.checkliste] : [];
  } else {
    for (const anr of anrs) {
      const teil = postfachDerGruppe(weeks, { ...gruppe, nurAnr: anr });
      const e = teil && teil.kaesten && teil.kaesten.length ? checklisteEntwurf(teil, { akte }) : null;
      if (e) out.checklisten.push(e); yield;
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
/** R3.5.5 · EXT-27 : un passage = UNE invalidation de ["dokumente"] (ablage.js, `dokumenteInvalidierungBuendeln`). */
export function planFolgen(data, opts = {}) { return dokumenteInvalidierungBuendeln(() => planFolgenDurchgang(data, opts)); }
/** K4 · DOK-BOOT Auflage (a), Koordinator #43 6516030244 : ein „plan“-Anlass, dessen Lauf nichts gemessen hat
 *  (Rechte ausgeblieben, Gerät übersprungen, ohne Recht), bleibt für den nächsten Lauf liegen. */
export function planAnlassBleibt(anlass, bilanz) {
  return anlass === "plan" && !!bilanz && !!(bilanz.nichtGemessen || bilanz.geraetUebersprungen || bilanz.ohneRecht || (bilanz.ln && bilanz.ln.refus && bilanz.ln.refus.length) || (bilanz.checkliste && bilanz.checkliste.refus && bilanz.checkliste.refus.length)); // AUDIT 12-5 : ein gescheitertes Schreiben (refus) ist auch nichts Geschriebenes
}
/** Une lecture d'app_config est partie et app_config n'a jamais répondu, même après l'attente bornée (4 s) de la première lecture. Hors équipe, démo, bancs sans lecture : faux. */
async function schalterKarteFehlt() {
  try { const { karteFehlt, konfigWarten } = await import("../../data/backendFlag.js"); if (!karteFehlt()) return false; await konfigWarten(); return karteFehlt(); }
  catch { return false; }
}
/** HOTFIX LN-ZEITRAUM 11.11 — L'INTERRUPTEUR « SUR COMMANDE » (app_config
 *  read_from["ln:auf_kommando"] = "an"). AUS par défaut : le Wochenplan fait
 *  naître ses pièces comme avant. EIN : le Wochenplan ne fait plus NAÎTRE
 *  aucun LN ni aucune Checkliste ; la naissance est le bouton de la personne
 *  (« Vorbereitung anlegen », « Entwurf in das Baustellen-Postfach legen »).
 *  Une pièce déjà née sur commande continue de suivre le plan. */
export async function planFolgerAufKommando({ schalter = null } = {}) {
  if (typeof schalter === "boolean") return schalter;
  try { const { schalterAn } = await import("../../data/backendFlag.js"); return !!schalterAn(SCHALTER_AUF_KOMMANDO) || await schalterKarteFehlt(); }
  catch { return false; }
}
/** planAbleiten, die Hand zwischendurch frei : das gleiche Ergebnis wie an einem Stück. */
async function ableiten(...a) { const g = planAbleitenSchritte(...a); for (;;) { const r = g.next(); if (r.done) return r.value; await kurzAtmen(); } }
async function planFolgenDurchgang(data, { ablage, von = "Disposition", anlass = null, aufKommando = null, akteMitCheckliste = null, akten = null, freigabe = null, nurGruppe = null, nachKommando = null, bueroProjekte = undefined } = {}) {
  const bilanz = { grappen: 0, ln: { angelegt: [], neue_version: [], unveraendert: 0, refus: [] },
    checkliste: { angelegt: [], neue_version: [], unveraendert: 0, refus: [] }, uebersprungen: [],
    // 516 : ce qui est né avec une Pflichtangabe ouverte, et sur quel gabarit.
    offen: [], vorgabe: { standard: [], name: [] },
    // R3.4 : ce que la dérivation voyait autrement, sans changement du plan depuis (rien d'écrit).
    gehalten: 0, ohneKommando: 0, akte: { angelegt: [], uebernommen: 0, offen: [] } };
  if (!ablage || typeof ablage.nachfuehren !== "function") return { ...bilanz, nichtGemessen: true };
  const nurAufKommando = await planFolgerAufKommando({ schalter: aufKommando }); const geste = freigabe instanceof Set && freigabe.size > 0; const haltNachKommando = !geste && (typeof nachKommando === "boolean" ? nachKommando : nachfuehrenAufKommandoAn()); let gruppeJetzt = "";   // 17.11 · dokument:nachfuehren_auf_kommando : AN, une pièce existante n'est plus réécrite par le passage, elle attend le clic (geste = la liste des chaînes libérées par ce clic)
  const weeks = data && Array.isArray(data.weeks) ? data.weeks : null;
  if (!weeks || !weeks.length) return { ...bilanz, nichtGemessen: true }; const lnArtKarte = await lnArtKarteLesen(); const bp = bueroProjekte !== undefined ? bueroProjekte : await bueroProjekteLesen(); if (Array.isArray(bp) && bp.length) data = { ...data, bueroProjekte: bp };   // OF-1 : AUS = rien lu, `data` inchangé   // HOTFIX LN-PAPIER (AN) : une lecture par passage
  const zaehle = (ziel, r, was) => {
    if (!r || r.refus) { ziel.refus.push({ was, code: r && r.refus ? r.refus.code || "refus" : "keine_antwort" }); return; }
    if (r.art === "unveraendert") { ziel.unveraendert += 1; if (r.gehalten) bilanz.gehalten += 1; }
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
  // W4 · 27.10.2026 : la porte refuserait (lecteur) → refus compté, sans
  // frapper la porte ni inscrire un « zugriff_verweigert » par brouillon.
  const still = typeof ablage[PLANFOLGER_STILL] === "function" && ablage[PLANFOLGER_STILL]();
  // R3.4 · 27.10.2026 (décision de coordination, ECRAN-TEST KW45) — AU
  // CHARGEMENT, N'ÉCRIRE QUE CE QUE LE PLAN A CHANGÉ. Mesuré : chaque ouverture
  // de la Disposition reliait une version dès que la DÉRIVATION différait du
  // document rangé, même quand seul le code avait changé (nouvelle fassung,
  // quittance…) ; l'auteur et l'heure étaient ceux de la personne qui
  // regardait. Désormais, quand la porte offre son cliché (`letzte`) :
  //   · document rangé, contenu différent : une version neuve SEULEMENT si le
  //     plan a changé APRÈS lui (`letzterStand(...).veraltet === true`), au nom
  //     et à l'heure de ce changement ; dérivation seule, ou plan sans date :
  //     rien n'est écrit (`gehalten`) ;
  //   · aucun document : il naît (Wortlaut 516), sous une id DÉTERMINISTE (deux
  //     sessions n'en posent pas deux), au nom de qui a planifié, et UNE fois
  //     par onglet, même si l'écriture échoue.
  // Sans cliché (doublure, lecture tombée), la porte seule, comme avant.
  const fuehreNach = async (auftrag, planStaende = []) => { let geburtId = null;   // L-REFUS-6 · F-PLAN-06 : l'id d'une naissance tentée par ce passage
    if (still) return { refus: { code: "keine_berechtigung", still: true } };
    // K4-PLANFOLGER-TIEFE (PRÜFER-25 Auflage (b)) : „laden“ reist als `nurGeburt` bis in die Ablage — ohne
    // Vergleich (Doublure, Köpfe gefallen) oder mit blinden Köpfen wird eine bestehende Kette dort gehalten.
    if (anlass === "laden") auftrag = { ...auftrag, nurGeburt: true };
    const bestellt = auftrag.bestellt === true; if (bestellt) { auftrag = { ...auftrag }; delete auftrag.bestellt; }   /* HF18 : un LN COMMANDÉ au Kasten peut naître (ln:bestellung_gebiert) */ if (nurAufKommando && !bestellt) auftrag = { ...auftrag, keineGeburt: true };   // HOTFIX LN-ZEITRAUM : interrupteur EIN — aucune naissance sans commande
    const p = await holePruefer(); if (p && typeof auftrag.lnNummerHolen === "function" && typeof p.letzte === "function") { const l0 = p.letzte(auftrag); if (l0 && lnNummerNachzugNoetig(l0)) { const r0 = await ablage.nachfuehren({ ...auftrag, nurGeburt: true, keineGeburt: true, ohneGeste: !geste }, { gebuendelt: true }); if (r0 && r0.lnNummerNachgezogen) { pruefer = undefined; return r0; } } }   // M3 AUDIT C1 (08.12) : une chaîne Büro SANS numéro n'est pas « inchangée » — le passage la fait tirer (sur place, jamais une version ni une naissance), même quand le plan n'a pas bougé
    const schon = p ? p.pruefe(auftrag) : null;
    if (schon) return schon;
    if (p && typeof p.letzte === "function") {
      const letzte = p.letzte(auftrag);
      const stand0 = letzterStand({ planStaende, periode: planPeriode(auftrag.zeitraum), dokument: letzte }), stand = vorlaeufigerVordruck(letzte, auftrag.vorlage) ? { ...stand0, veraltet: true } : stand0;   // 24.12 : le bon Vordruck est connu, le LN provisoire est à reprendre
      if (letzte) {
        // K4 · DOK-BOOT 30.10.2026 (#43 6515725237) : ein Lade-Durchgang (`anlass: "laden"`, keine Geste)
        // legt nie eine NEUE VERSION an — der Wächter deckt nur die Geburt (`planfolger_geburt`, leseAufrufe.js).
        // Die neue Version entsteht beim Plan-Schreiben DIESER Sitzung (planGeschriebenAbonnieren) oder per Geste.
        const kette = letzte.wurzel || letzte.id; if (haltNachKommando && stand.veraltet === true) { veraltetMerken(letzte, { gruppe: gruppeJetzt, am: stand.am || null, von: stand.von || null }); (bilanz.wartet = bilanz.wartet || []).push(kette); return { art: "unveraendert", gehalten: true, veraltet: true, dokument: letzte }; } if (stand.veraltet !== true) veraltetVergessen(kette); if (geste && !freigabe.has(kette)) return { art: "unveraendert", gehalten: true, dokument: letzte }; if (stand.veraltet !== true || (anlass === "laden" && !geste)) return { art: "unveraendert", gehalten: true, dokument: letzte };   // 17.11 · AN : marquée, pas écrite ; au clic, SEULE la chaîne libérée s'écrit
        auftrag = { ...auftrag, von: geste ? von : (stand.von || PLANFOLGER_VON_PLAN), am: geste ? new Date().toISOString() : stand.am, id: "dok-" + empreinte(JSON.stringify([letzte.id, geste ? "geste" : stand.am])) }; if (geste) veraltetVergessen(kette);
      } else if (geste) { return { art: "unveraendert", gehalten: true, dokument: null }; } else if (nurAufKommando && !bestellt) {
        bilanz.ohneKommando += 1;
        return { art: "unveraendert", gehalten: true, keineGeburt: true, dokument: null };
      } else {
        const id = "dok-" + empreinte(JSON.stringify([auftrag.vorlage, auftrag.akte || null, auftrag.anr || null,
          [auftrag.baustelle, ...(auftrag.baustellen || [])].filter(Boolean).map(String).sort(), (auftrag.zeitraum && auftrag.zeitraum.von) || null]));
        if (!einmalJeTab("planfolger-geburt|" + id)) { if (GEBURT_NACH_REFUS.has(id)) geburtOffen.n++; return { art: "unveraendert", gehalten: true, dokument: null }; } geburtId = id;   // L-REFUS-6 · F-PLAN-06 : une naissance REFUSÉE dans cet onglet, retenue par la marque, n'est pas « propre »
        auftrag = { ...auftrag, von: stand.von || PLANFOLGER_VON_PLAN, am: stand.am || null, id };
      }
    }
    if (geste && !(p && typeof p.letzte === "function")) return { art: "unveraendert", gehalten: true, dokument: null }; const r = await ablage.nachfuehren({ ...auftrag, ohneGeste: !geste, ...(haltNachKommando ? { nurGeburt: true } : {}) }, { gebuendelt: true }); if (geburtId) { if (r && r.refus) GEBURT_NACH_REFUS.add(geburtId); else GEBURT_NACH_REFUS.delete(geburtId); }   // R3.5.5 (EXT-25 Nachtrag2, Koordinator #34 18:50Z) : naissance sans geste — refusée, jamais rejouée seule ; R3.5.5 (EXT-27) : une invalidation par passage (planFolgen)
    if (r && r.keineGeburt) bilanz.ohneKommando += 1;   // R3.5.5 (EXT-25 Nachtrag2, Koordinator #34 18:50Z) : naissance sans geste — refusée, jamais rejouée seule ; R3.5.5 (EXT-27) : une invalidation par passage (planFolgen)
    if (p && r && !r.refus) {
      if (r.art === "unveraendert" || !r.dokument) pruefer = undefined;
      else p.gesehen(r.dokument);
    }
    return r;
  };
  const akteAn = typeof akteMitCheckliste === "boolean" ? akteMitCheckliste : await akteMitChecklisteAn(); let aktenTuer = null, aktenRegister, registerGelesen = false;   /* HF14 (17.11.2026) · dokument:akte_mit_checkliste — UNE lecture du registre par passage ; une Akte qui manque est ouverte par la porte existante (même numérotation, même droit, même trace) ; sous « auf Kommando » rien n'est ouvert ; ambiguë, refusée ou illisible : la Checkliste naît comme avant et le bilan le dit. */ const akteDerGrappe = async (gruppe) => { const was = gruppe.baustelle || "?"; try { if (!aktenTuer) aktenTuer = akten || await aktenStandard(); if (!registerGelesen) { try { aktenRegister = await aktenTuer.lesen(); registerGelesen = true; } catch (e) { bilanz.akte.offen.push(`${was}: Register nicht lesbar (${String((e && e.message) || e)})`); return null; } } const da = aktenTuer.finden(aktenRegister, gruppe); if (da && da.nummer) { bilanz.akte.uebernommen += 1; return da.nummer; } if (nurAufKommando) return null; const k = gruppenKaesten(weeks, gruppe)[0]; const r = await aktenTuer.konsolidieren({ gruppe, kunde: String((k && k.kasten && k.kasten.kunde) || "").trim(), grund: AKTE_MIT_CHECKLISTE_GRUND }); if (r && r.mehrdeutig && r.mehrdeutig.length) { bilanz.akte.offen.push(`${was}: mehrdeutig (${r.mehrdeutig.join(", ")})`); return null; } if (!r || !r.eintrag || !r.eintrag.nummer) { bilanz.akte.offen.push(`${was}: keine Akte möglich (weder Name noch A-Nr. noch Projekt-Nr.)`); return null; } if (r.neu) bilanz.akte.angelegt.push(r.eintrag.nummer); else bilanz.akte.uebernommen += 1; registerGelesen = false; return r.eintrag.nummer; } catch (e) { bilanz.akte.offen.push(`${was}: ${String((e && e.message) || e)}`); return null; } };
  let dokListeC25 = null; const bueroWahlDerGrappe = async (keys) => { const ids = new Set((Array.isArray(data && data.bueroProjekte) ? data.bueroProjekte : []).filter((p) => p && !p.archiviert && String(p.ln_modus || "").trim() === "infrago_buero").map((p) => String(p.id || "").trim()).filter(Boolean)); const k = new Set((keys || []).map((x) => String(x || "").trim()).filter(Boolean)); if (!ids.size || !k.size || typeof ablage.liste !== "function") return null; if (dokListeC25 === null) { try { const l = await ablage.liste(); dokListeC25 = Array.isArray(l) ? l : []; } catch { dokListeC25 = []; } } const gefunden = new Set(dokListeC25.filter((d) => d && String(d.vorlage || "").startsWith("LNW-") && d.zustand !== "archiviert" && d.zustand !== "abgelehnt" && (k.has(String(d.baustelle || "").trim()) || (Array.isArray(d.baustellen) && d.baustellen.some((b) => k.has(String(b || "").trim()))))).map((d) => String(d.lnProjekt || "").trim()).filter((id) => ids.has(id))); return gefunden.size === 1 ? [...gefunden][0] : null; }; for (const gruppe of checklisteGrappen({ weeks })) { await kurzAtmen();   // M3 AUDIT C25 : une lecture au plus par passage, et seulement devant une ambiguïté   // PERF 03.11 : entre deux grappes, la main revient à l'écran (une macro-tâche dès qu'un morceau dépasse 12 ms)
    if (nurGruppe && gruppenSchluessel(gruppe) !== nurGruppe) continue; gruppeJetzt = gruppenSchluessel(gruppe); bilanz.grappen += 1;   // 17.11 : le clic ne rejoue que SA grappe
    let ab = await ableiten(lnArtKarte ? { ...data, lnArtKarte } : data, gruppe); if (akteAn && !haltNachKommando && ab.checklisten.some((e) => !e.akte)) { const nr = await akteDerGrappe(gruppe); if (nr) ab = await ableiten(lnArtKarte ? { ...data, lnArtKarte } : data, gruppe, { akte: nr }); } if (lnAuditFixAn() && ab.uebersprungen.includes("lnw_mehrere_buero_projekte")) { const wahl = await bueroWahlDerGrappe(ab.baustellen); if (wahl) { const akteJetzt = (ab.checklisten.find((e) => e && e.akte) || {}).akte || null; ab = await ableiten({ ...(lnArtKarte ? { ...data, lnArtKarte } : data), bueroProjektId: wahl }, gruppe, { akte: akteJetzt }); } }   // HOTFIX LN-PAPIER (AN) : le choix du LN-Manager par Schicht ; HF14 : la Checkliste naît avec l'Akte de sa grappe ; 17.11 : sous dokument:nachfuehren_auf_kommando, l'Akte n'est reprise qu'au clic   // M3 AUDIT C25 : plusieurs projets Büro que la règle (projektBuero.js#bueroProjektEindeutig) ne départage pas — le choix du LN-Manager, posé sur un LN de la grappe (lnProjekt), est repris ; sinon rien ne naît et le bilan le dit
    const planStaende = planStaendeDerGruppe(weeks, gruppe);
    for (const u of ab.uebersprungen) bilanz.uebersprungen.push(`${gruppe.baustelle || "?"}: ${u}`);
    if (ab.ln.length && ab.offen && ab.offen.length) bilanz.offen.push(`${gruppe.baustelle || "?"}: ${ab.offen.join(", ")}`);
    if (ab.ln.length && (ab.vorgabe === "standard" || ab.vorgabe === "name")) bilanz.vorgabe[ab.vorgabe].push(gruppe.baustelle || "?");
    for (const v of ab.ln) {
      let r;
      try { r = await fuehreNach({ ...v.entwurf, baustellen: ab.baustellen, von, grund: PLANFOLGER_GRUND_LN, ...((lnVorbereitetNurAufWunsch() && lnBestellungGebiert()) || ab.buero ? { bestellt: true } : {}), ...(ab.buero ? { lnNummerHolen: (dok) => lnNummerFuerGeburt({ projekt: ((dok && dok.lnProjekt && Array.isArray(data.bueroProjekte)) ? data.bueroProjekte.find((x) => x && String(x.id) === String(dok.lnProjekt)) : null) || ab.bueroProjekt, jahr: lnNummerJahr(v.entwurf) }), lnNummerZuordnen: lnNummerNachGeburt } : {}) }, planStaende); }   /* OF-1 : un LN Büro est « commandé » d'office (naît même sous ln:auf_kommando) */   // HF18 : sous ln:vorbereitet_nur_auf_wunsch, un ordre LN n'existe QUE pour une grappe commandée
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
        }, planStaende);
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
const PLANFOLGER_STILL = Symbol.for("josan.dokumentAblage.nachfuehrenStill");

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

/** K3-LN-MITTEL (Audit 12-4 ; Nachtrag ③, K3-PRÜFER-B 6527176968) — LE TOAST DU PASSAGE, chaque partie
 *  sous son mot : ce qui est NÉ (« Aus dem Wochenplan abgeleitet »), les Baustellen SAUTÉES pour le LN
 *  (`<Baustelle>: lnw_…`), les écritures REFUSÉES. Avant, « abgeleitet » précédait aussi ce qui n'était
 *  pas né. `null` quand il n'y a rien à dire, ou quand le passage n'a rien mesuré. */
export function planFolgerMeldung(bilanz, { abgeleitet = "Aus dem Wochenplan abgeleitet" } = {}) {
  if (!bilanz || bilanz.nichtGemessen) return null;
  const geboren = planFolgerSatz(bilanz);
  const ohneLn = new Set((bilanz.uebersprungen || []).filter((u) => /: lnw_/.test(String(u))).map((u) => String(u).split(": lnw_")[0])).size;
  const refus = ((bilanz.ln && bilanz.ln.refus) || []).length + ((bilanz.checkliste && bilanz.checkliste.refus) || []).length;
  const teile = [];
  if (geboren) teile.push(`${abgeleitet}: ${geboren}`);
  if (ohneLn) teile.push(`Ohne Leistungsnachweis: ${ohneLn} Baustelle(n)`);
  if (refus) teile.push(`Nicht gespeichert: ${refus}`);
  return teile.length ? teile.join(" — ") : null;
}

// ============================================================
//  R3.4 · 28.10.2026 (perf boot) — LE PASSAGE DU CHARGEMENT EST RETENU PAR
//  L'APPAREIL.
//  Boot-bank (RTT 250 ms, fenêtre de repos 15 s) : chaque session de la
//  Disposition qui écrit les documents (master, lnb, kraftstoff…) relisait
//  `state:dokumente` en entier (8 245 Ko, ≈ 4,4 → 9 s) pour le comparatif du
//  planFolger, à CHAQUE ouverture — la mémoire de la page (`planFolgerSigRef`)
//  naît vide à chaque chargement.
//  LA RÈGLE. Mêmes entrées, même sortie : quand ni le plan ni les Stammdaten
//  (contenu), ni le profil, ni la VERSION du catalogue au serveur (`sKopf`,
//  quelques octets) n'ont bougé depuis le dernier passage PROPRE de cet
//  appareil, le passage n'a rien à faire — il est sauté, sans lire le
//  catalogue. Un passage n'est retenu que s'il était propre (mesuré, sans
//  refus), n'a RIEN écrit, et que la version du catalogue n'a pas bougé
//  pendant lui : sinon le chargement suivant repasse (une fois). Version
//  inconnue (démo, poste seul, porte absente) : on passe, comme avant.
// ============================================================
const PLANFOLGER_GERAET_KEY = "josan:planfolger:geraet:";
/** Change quand la règle de dérivation change : un code neuf repasse une fois. */
export const PLANFOLGER_REGEL = "r34-2026-10-28";

const geraetLager = () => { try { return typeof localStorage !== "undefined" ? localStorage : null; } catch { return null; } };
const kopfMarke = (k) => (k && typeof k === "object" && (k.v != null || k.am) ? `${k.v}|${k.am || ""}|${k.da ? 1 : 0}` : null);

/** `planFolgen`, sauté quand cet appareil a déjà passé les mêmes entrées. */
/** R3.5 · 28.10.2026 (coordination) — qui ne peut pas écrire le plan (`plan.write`, table
 *  role_permissions) ne dérive pas : ni passage, ni lecture du catalogue. Bank : qm, verwaltung,
 *  lohn relisaient 8 Mo à chaque démarrage pour un passage refusé. Droits pas encore lus, ou profil
 *  inconnu : comme avant. Le profil vient de `wer` (« drole|compte », App.jsx) — JAMAIS du profil par
 *  défaut de rechte.js, que l'application ne pose pas (hatRecht sans profil = refus pour tous). */
export const darfPlanFolgen = (drole) => {
  const d = String(drole || "").trim();
  if (!rechteGeladen() || !d) return true;
  // K4-LESEN-DOKU · 29.10.2026 : der Durchgang schreibt unter « dateien » (wache.still("nachfuehren")) ;
  // ohne dieses Recht ist er ein reiner Leser und startet gar nicht (Prod-Abzug 85caef48e : materialwirtschaft).
  return hatRecht("plan.write", d) && rechtOderStandard("schreiben.dateien", d, SCHREIB_BEREICHE.dateien.standard);
};

// K4-LESEN-DOKU · 29.10.2026 — LESEN SCHREIBT NIE, AUCH NICHT IM STARTFENSTER.
// Gemessen (src/__tests__/k4-lesen-schreibt-nie-dokumente.test.js) : App.jsx startet
// den Durchgang, sobald der Plan da ist, ohne Pause ; war `role_permissions` dann
// noch nicht gelesen, ließ `darfPlanFolgen` jedes Profil durch und `wache.still`
// urteilte nach dem Code-Standard von « dateien » — verwaltung und lohn (laut
// Prod-Tabelle ohne plan.write) schrieben die Geburten nach state:dokumente, der
// Server antwortete 403. Im Team-Modus wartet der Durchgang deshalb auf die
// Tabelle und urteilt erst dann. Kommt sie nicht (Lesefehler, abgemeldet, Frist
// abgelaufen), wird NICHTS geschrieben : Bilanz `ohneRecht` + `nichtGemessen`
// (keine Signatur, der nächste Anstoß versucht es neu). Demo und lokaler Modus
// (nie eine Tabelle, kein Server) wie bisher.
export const PLANFOLGER_RECHTE_FRIST_MS = 20000;
const rechteDa = (frist) => new Promise((fertig) => {
  if (rechteGeladen()) { fertig(true); return; }
  let weg = () => {};
  const uhr = setTimeout(() => { weg(); fertig(rechteGeladen()); }, Math.max(0, Number(frist) || 0));
  weg = rechteAbonnieren(() => { if (rechteGeladen()) { clearTimeout(uhr); weg(); fertig(true); } });
});

// K3-LN-MITTEL · 30.10.2026 (Audit 12-10) — UN PASSAGE QUI NE MESURE RIEN LE DIT AU DIAGNOSTIC.
// Les droits (`role_permissions`) qui n'arrivent pas dans la fenêtre, ou les têtes tombées (12-8) :
// rien n'est écrit, et c'est voulu (lire n'écrit jamais) ; mais personne ne le voyait. Une ligne
// « warnung » au journal du diagnostic (diag:errors), une fois par onglet et par motif.
export const PLANFOLGER_DIAG = Object.freeze({
  ohneRechte: "planFolger: Rechte nicht rechtzeitig geladen — Leistungsnachweise und Checklisten aus dem Plan wurden in diesem Durchgang nicht abgeleitet; der nächste Durchgang versucht es erneut.",
  schalterNichtGelesen: "planFolger: Schalterkarte (app_config) nicht lesbar — Durchgang ausgelassen, damit nichts von selbst entsteht, was ein Schalter zurückhält; der nächste Durchgang versucht es erneut.",
  koepfeAusgefallen: "planFolger: Dokument-Köpfe nicht lesbar (Netz oder Server) — Durchgang ausgelassen statt den ganzen Katalog zu laden; der nächste Durchgang versucht es erneut.",
});
function planFolgerDiag(art) {
  try { if (einmalJeTab("diag-planfolger|" + art)) pushFehler({ typ: "warnung", kategorie: "planfolger", message: PLANFOLGER_DIAG[art], quelle: "lib/dokument/planFolger.js" }); }
  catch { /* un journal muet ne change rien au passage */ }
}
export async function planFolgenAufGeraet(data, { ablage, von = "Disposition", wer = "", anlass = null, kopf = () => sKopf("state:dokumente"), lager = geraetLager(), darf = darfPlanFolgen, rechteFrist = PLANFOLGER_RECHTE_FRIST_MS, freigabe = null, nurGruppe = null, nachKommando = null } = {}) {
  if (!DEMO && istTeamModus() && !(await rechteDa(rechteFrist))) { planFolgerDiag("ohneRechte"); return { ...leereBilanz(), ohneRecht: true, nichtGemessen: true }; }
  if (!darf(String(wer || "").split("|")[0])) return { ...leereBilanz(), ohneRecht: true };
  // 23.12.2026 : la carte des interrupteurs n'a pas pu être lue (app_config en 5xx, réseau) : tous vaudraient AUS, et « ln:auf_kommando » allumé ne retiendrait plus
  // rien : des pièces naissaient seules. Non lu n'est pas éteint : ce passage ne mesure rien, le suivant réessaie. Le clic d'une personne (freigabe) passe comme avant.
  if (!DEMO && istTeamModus() && !(freigabe instanceof Set && freigabe.size > 0) && await schalterKarteFehlt()) { planFolgerDiag("schalterNichtGelesen"); return { ...leereBilanz(), nichtGemessen: true, schalterNichtGelesen: true }; }
  // 04.11.2026 · AUD-D08-406 — l'hôte (App.jsx) ne passe que le plan et les Stammdaten : les absences
  // (Präsenz « abwesend », Urlaub/Krank genehmigt) se lisent ici, pour que la dérivation ne mette pas une
  // personne absente sur le Nachweis. Lecture tombée = non mesuré (rien n'est retiré, lnwPlanEingaben.js).
  if (data && data.anwesen === undefined && data.antraege === undefined) {
    const m = await ruhigAsync(() => sGetViele(["state:anwesen", "state:antraege"], null));
    if (m && (m["state:anwesen"] != null || Array.isArray(m["state:antraege"]))) {
      data = { ...data, anwesen: m["state:anwesen"] != null ? m["state:anwesen"] : null, antraege: Array.isArray(m["state:antraege"]) ? m["state:antraege"] : null };
      lnwAbwesenheitQuelleSetzen({ anwesen: data.anwesen, antraege: data.antraege });
    }
  }
  const weeks = data && Array.isArray(data.weeks) ? data.weeks : null;
  const inhalt = weeks ? ruhig(() => empreinte(JSON.stringify([weeks, (data && data.stammdaten) || null, (data && data.anwesen) || null, (data && data.antraege) || null]))) : null;
  const schluessel = PLANFOLGER_GERAET_KEY + String(wer || "");
  const vorher = kopfMarke(await ruhigAsync(kopf));
  const sig = inhalt && vorher ? [PLANFOLGER_REGEL, String(anlass || ""), inhalt, vorher].join("|") : null;   // L-REFUS-6 · F-PLAN-07 : la signature porte `anlass` — un passage « laden » ne fait pas sauter le « plan » du même contenu
  if (sig && lager && ruhig(() => lager.getItem(schluessel)) === sig) return { ...leereBilanz(), geraetUebersprungen: true };
  const aufKoepfen = koepfeAbgleich(ablage);   // reprend une lecture fraîche des têtes (menu), sinon la lance (koepfe.js)
  // K3-LN-MITTEL (Audit 12-8) : les têtes tombées (réseau, 5xx) → ce passage ne mesure rien, et ne retombe
  // pas sur le catalogue entier (≈ 8 Mo) ; l'anlass « plan » reste pour le suivant (`planAnlassBleibt`).
  if (aufKoepfen && !(typeof ablage[PLANFOLGER_STILL] === "function" && ablage[PLANFOLGER_STILL]())) {   // muet (lecteur) : pas de lecture des têtes, comme koepfeAbgleich
    try { await koepfeFuerPlanFolger(); }
    catch (e) { if (e && e.code === KOEPFE_AUSGEFALLEN) { planFolgerDiag("koepfeAusgefallen"); return { ...leereBilanz(), nichtGemessen: true, koepfeAusgefallen: true }; } }
  }
  const offenVorher = geburtOffen.n; const bilanz = await planFolgen(data, { ablage: aufKoepfen || ablage, von, anlass, freigabe, nurGruppe, nachKommando });
  const sauber = !bilanz.nichtGemessen && !bilanz.ln.refus.length && !bilanz.checkliste.refus.length && geburtOffen.n === offenVorher;   // L-REFUS-6 · F-PLAN-06 : une naissance refusée puis retenue par la marque d'onglet ne range pas la signature (le rechargement la retente)
  const geschrieben = bilanz.ln.angelegt.length + bilanz.ln.neue_version.length + bilanz.checkliste.angelegt.length + bilanz.checkliste.neue_version.length;
  // Retenu seulement si propre, sans écriture, et le catalogue n'a pas bougé pendant le passage.
  const behalten = sig && lager && sauber && !geschrieben && !(bilanz.wartet && bilanz.wartet.length) && kopfMarke(await ruhigAsync(kopf)) === vorher;   // 17.11 : une pièce qui attend un clic garde le passage ouvert (la marque se recalcule à chaque ouverture)
  if (lager) ruhig(() => (behalten ? lager.setItem(schluessel, sig) : lager.removeItem(schluessel)));   // stockage plein ou refusé : on repassera
  return bilanz;
}

// R3.5 · 28.10.2026 (perf, coordination (1)) — LE COMPARATIF SUR LES TÊTES.
// Ce que le comparatif lit d'une fiche (`nachfuehrenLetzte` : vorlage, akte,
// baustelle, anr, version, erstelltAm ; `letzterStand` : erstelltAm,
// erstelltVon) est dans la tête ; seul le raccourci « contenu identique »
// (`pruefe`) lit `felder`/`tabellen` — il est coupé ici (`null`), et la règle
// R3.4 décide : chaîne présente, plan pas changé après elle → rien n'est écrit
// (`gehalten`) ; plan changé → la porte `nachfuehren` (relecture, CAS) comme
// avant. Une porte doublée (pas de comparatif) passe telle quelle.
function koepfeAbgleich(ablage) {
  if (!ablage || typeof ablage[PLANFOLGER_ABGLEICH] !== "function") return null;
  const still = typeof ablage[PLANFOLGER_STILL] === "function" && ablage[PLANFOLGER_STILL]();
  let erste = still ? null : koepfeFuerPlanFolger();
  const abgleich = async () => {
    if (typeof ablage[PLANFOLGER_STILL] === "function" && ablage[PLANFOLGER_STILL]()) return null;
    const p = erste || koepfeFuerPlanFolger(); erste = null;   // relu à chaque nouveau comparatif
    let liste = await p;
    return {
      pruefe: () => null,
      letzte: (auftrag) => nachfuehrenLetzte(liste, auftrag),
      gesehen: (dok) => {
        const d = dok && dok.id ? normDokument(JSON.parse(JSON.stringify(dok))) : null;
        if (d) liste = [...liste.filter((x) => x.id !== d.id), d];
      },
    };
  };
  const kopie = {};
  for (const k of Reflect.ownKeys(ablage)) { const v = ablage[k]; kopie[k] = typeof v === "function" ? v.bind(ablage) : v; }
  kopie[PLANFOLGER_ABGLEICH] = abgleich;
  return kopie;
}

function ruhig(f) { try { return f(); } catch { return null; } }
async function ruhigAsync(f) { try { return await f(); } catch { return null; } }

function leereBilanz() {
  return { grappen: 0, ln: { angelegt: [], neue_version: [], unveraendert: 0, refus: [] }, checkliste: { angelegt: [], neue_version: [], unveraendert: 0, refus: [] }, uebersprungen: [],
    offen: [], vorgabe: { standard: [], name: [] }, gehalten: 0, akte: { angelegt: [], uebernommen: 0, offen: [] } };
}

// ============================================================
//  L-REFUS-6 · F-PLAN-06 (11.11.2026) — UNE NAISSANCE REFUSÉE N'EST PAS UNE NAISSANCE FAITE.
//  `einmalJeTab("planfolger-geburt|…")` (l. 251) est consommé AVANT l'écriture : refusée (réseau), la
//  naissance était ensuite « gehalten » sans appel, le passage se disait propre et rangeait la signature
//  appareil — même après rechargement, LN et Checkliste ne naissaient plus tant que le plan ne bougeait pas.
//  Ici : l'id d'une naissance refusée est noté ; un passage qui la retient par la marque d'onglet compte
//  `geburtOffen`, n'est pas « sauber », et ne range pas la signature. Le même onglet ne bat pas (la marque
//  tient, comme R3.4 le veut) ; le rechargement la retente. Réussie, l'id sort de la liste.
//  Ajouté en fin de module : les lignes du haut sont citées par numéro (lauf4/liens ⑦).
// ============================================================
const GEBURT_NACH_REFUS = new Set();
const geburtOffen = { n: 0 };

// ============================================================
//  HOTFIX LN-PAPIER (12.11.2026, propriétaire, via M2) — LE LN « VORBEREITET »
//  SEULEMENT SUR COMMANDE.
//  « Les LN vorbereitet par l'application, c'est uniquement sur commande :
//  seulement si cela a été commandé dès le départ. Sinon c'est le papier qui
//  gilt. Le système ne produit le LN vorbereitet que si on le lui demande (on
//  optimise le Speicher). »
//  La commande vit AU KASTEN, avec Kunde, Vorlage et numéros du donneur
//  d'ordre : `block.nachweis.vorbereitet === true` (lib/nachweis.js), posée à
//  la mise au plan (KastenAuftrag, Schicht-Detail). Une grappe dont AUCUN
//  Kasten ne la porte ne reçoit ni ne range de LN préparé (bilan :
//  « ln_papier ») ; la Checkliste n'est pas touchée.
//  Interrupteur `ln:vorbereitet_nur_auf_wunsch` (read_from, "an" = allumé ;
//  absent, autre valeur, carte illisible : AUS = la naissance d'aujourd'hui pour
//  chaque grappe). Rien de déjà rangé n'est effacé ni archivé.
//  docs/schalter/ln-vorbereitet-nur-auf-wunsch.md.
// ============================================================
import { lnVorbereitetNurAufWunsch, lnVorbereitetNurAufWunschSetzen, LN_VORBEREITET_SCHALTER, lnArtWirksam, lnArtKarteAus, LN_ART, lnBestellungGebiert } from "../lnPapier.js"; import { sGet as lnArtSGet } from "../storage.js";
export { lnVorbereitetNurAufWunsch, lnVorbereitetNurAufWunschSetzen, LN_VORBEREITET_SCHALTER };
/** VRAI : sous AN, aucun Kasten de la grappe n'a commandé le LN vorbereitet — le papier fait foi. */
/** OF-1 (03.12) · les projets du passage, lus UNE fois et seulement sous ln:projekt_buero_1203 (AUS : null, rien lu). */ async function bueroProjekteLesen() { if (!lnProjektBueroAn()) return null; try { const { projekteRepository } = await import("../../modules/projekte/repository.js"); const l = await projekteRepository.liste(); return Array.isArray(l) ? l : null; } catch { return null; } } export function lnPapierGilt(weeks, gruppe, karte = null) {
  if (!lnVorbereitetNurAufWunsch()) return false;
  for (const { kasten, week: w } of gruppenKaesten(weeks || [], gruppe)) {
    const b = w && Array.isArray(w.blocks) ? w.blocks[Number(kasten.bi)] : null;
    if (b && lnArtWirksam({ karte, tag: w.tag, bi: Number(kasten.bi), nachweis: b.nachweis }) === LN_ART.VORBEREITET) return false;
  }
  return true;
}
/** Une fois par passage : la carte des choix du LN-Manager (state:ln, `…|lnart`). Sous AUS : null, rien n'est lu. */
async function lnArtKarteLesen() {
  if (!lnVorbereitetNurAufWunsch()) return null;
  try { return lnArtKarteAus(await lnArtSGet("state:ln", {})); } catch { return {}; }
} /** HF14 (17.11.2026) · `dokument:akte_mit_checkliste` = "an" (clé neuve, AUS) : l'Akte de la grappe naît avec la Checkliste préparée par le plan. Fiche : docs/schalter/dokument-akte-mit-checkliste.md. */ export const AKTE_MIT_CHECKLISTE_SCHALTER = "dokument:akte_mit_checkliste"; export const AKTE_MIT_CHECKLISTE_GRUND = "Akte mit der Checkliste aus dem Wochenplan angelegt"; async function akteMitChecklisteAn() { try { const { schalterAn } = await import("../../data/backendFlag.js"); return !!schalterAn(AKTE_MIT_CHECKLISTE_SCHALTER); } catch { return false; } } async function aktenStandard() { const [{ aktenRepository }, { akteFuerGruppe }] = await Promise.all([import("../../modules/projekte/repository.js"), import("../akte.js")]); return { lesen: () => aktenRepository.lesen(), finden: akteFuerGruppe, konsolidieren: ({ gruppe, kunde, grund }) => aktenRepository.konsolidieren({ gruppe, kunde }, { grund }) }; } /** 17.11.2026 · « Nach Plan aktualisieren » — LE GESTE de la personne sur UNE pièce marquée (dokument:nachfuehren_auf_kommando) : le même passage, pour SA grappe et SA chaîne seulement, écrit par la même porte (`nachfuehren`, droit de la personne), trace à son nom ; pas de naissance, l'Akte reprise ici (HF14). */ export async function nachPlanAktualisieren(data, { ablage, von = "Disposition", wer = "", kette = "", gruppe = "", darf = undefined, rechteFrist = undefined } = {}) { const k = String(kette || "").trim(); if (!k || !ablage) return { refus: { code: "keine_kette" }, geschrieben: 0 }; const b = await planFolgenAufGeraet(data, { ablage, von, wer, anlass: "geste", lager: null, freigabe: new Set([k]), nurGruppe: String(gruppe || "") || null, ...(darf ? { darf } : {}), ...(rechteFrist != null ? { rechteFrist } : {}) }); const neu = [...((b.ln && b.ln.neue_version) || []), ...((b.checkliste && b.checkliste.neue_version) || [])]; const refus = [...((b.ln && b.ln.refus) || []), ...((b.checkliste && b.checkliste.refus) || [])]; return { bilanz: b, geschrieben: neu.length, refus, ohneRecht: !!b.ohneRecht }; }
