// ============================================================
//  lnwPlanEingaben — 26.10.2026 · W2 : UNE SEULE ROUTINE POUR LE LN DU PLAN.
//
//  Le Leistungsnachweis d'une grappe se composait par DEUX chemins :
//  l'écran (LnwTab → LnwVorbereitung) avec le matériel, la Sakra du jour, les
//  quantités déclarées et les numéros du Kasten, et le planFolger (dérivation
//  automatique, Wortlaut 452/516) SANS eux. Les deux rangeaient leur fassung
//  par la même porte `nachfuehren` : à chaque passage l'une remplaçait
//  l'autre (mesuré sur Staging : la version du planFolger n'avait ni les
//  mètres de la FA ni leurs Pflichtangaben).
//
//  Tout ce que le plan apporte au LN se lit ICI, une fois, pour les deux :
//  les entrées du plan (`lnwPlanEingaben`), les Personalnummern, l'en-tête,
//  la clé du chantier, les Pflichtangaben que la dérivation ajoute, et le
//  brouillon lui-même (`lnwPlanFassung`). Fonctions pures.
//
//  Les heures sont celles du WOCHENPLAN (Proprietaire, 26.10.2026 : « le
//  Ln-vorbereitung doit suivre les heures mit ds le wochenplan..mais le ln
//  manager peut les changer a sa guise...le istzeiten n a erstmal rien avoir
//  avec »). L'Ist n'entre que par le réglage du Kunde `lnwMitIstzeiten`.
// ============================================================
import { lnZeitraumEinstellung } from "./lnZeitraum.js"; import { lnZeitraumBaustelleAn } from "./lnZeitraumSchalter.js"; // HOTFIX LN-ZEITRAUM 11.11 · P3 P74 (T41) : sous ln:zeitraum_baustelle
import { kundeEntscheidung, lnwTypAusName, LNW_FWD, LNW_INFRAGO, normKunde } from "./kunden.js"; import { lnwBueroWahl } from "../modules/ln/projektBuero.js";
import { lnwVorbereitenSchritte, lnwMitIstzeiten, LNW_REFUS } from "./lnw.js"; import { durchziehen } from "./inSchritten1223.js";
import { postfachDerGruppe, gruppenKaesten, checklisteGrappen } from "./checkliste.js";
import { dokumentEmpfaenger, EMPFANG_GRUND } from "./dokument/teilen.js";
import { zuErgaenzenEintrag } from "./dokument/objekt.js";
import { isoDay, dayDate } from "./dates.js";
import { sidFuer } from "./schichtId.js";
import { schichtInhalt, schichtHatInhalt } from "./planStand.js";
import { materialAusPlan, nachweisMaterial, KOPF_FELDER } from "./nachweis.js";
import { befundKarte } from "../modules/zeitbefund/leser.js";
import { schalterAn } from "./schalterKarte.js";

const txt = (v) => String(v == null ? "" : v).trim();
const clean = txt;

/** Le `sid` d'un Einsatz : celui qu'il porte, sinon celui de sa cellule
 *  (`week.blocks[block].days[tag].sid`), sinon le dérivé stable, comme
 *  `unpackWeek` le dérive. Le `sid` ne voyage pas avec `weekEinsaetze` (F1). */
export function schichtSid(e) {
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
export const OHNE_KUNDE = "— ohne Kunde —";


/**
 *  Le Kunde avec lequel le Leistungsnachweis se dérive, et ce qui reste
 *  ouvert : `{ kunde, offen[], vorgabe }`. `vorgabe` vaut `"stammdaten"`
 *  (réglé), `"name"` (déduit du nom), `"standard"` (défaut FWD), `"projekt"` (mode « Infrago Büro », voir plus bas). Pur.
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
/** 24.12.2026 — UN PROJET « INFRAGO BÜRO » DIT DÉJÀ LE VORDRUCK. Le Kunde sans LNW-Typ prenait le FWD par défaut, contre le mode réglé au projet, et le LN
 *  demandait encore un « LNW-Typ ». Le mode est une décision humaine : il vaut quand ni la fiche ni le nom du Kunde ne disent rien ; eux passent avant lui. */
export function kundeMitBueroProjekt(kp, { kopf = null, einsaetze = null, projekte = null, projektId = null } = {}) {
  if (!kp || kp.vorgabe !== "standard" || !Array.isArray(projekte) || !lnwBueroWahl({ kopf, einsaetze }, projekte, { projektId }).variante) return kp;
  return { ...kp, kunde: { ...kp.kunde, lnwTyp: LNW_INFRAGO }, offen: kp.offen.filter((o) => o.feld !== "lnwTyp"), vorgabe: "projekt" };
}


/** Les Einsätze d'un bund, la date en ISO (comme l'écran de la Disposition). */
export function einsaetzeIso(bund) {
  // 516 : le `sid` voyage ici ; c'est par lui que l'écran Leistungsnachweises
  // retrouve la pièce (`lnwEntwurf` pose `sids`).
  return (bund && Array.isArray(bund.einsaetze) ? bund.einsaetze : []).map((e) => ({
    ...e, sid: schichtSid(e), datum: e && e.datum instanceof Date ? isoDay(e.datum) : txt(e && e.datum),
  }));
}


// ------------------------------------------------------------
//  04.11.2026 · AUD-D08-406 (S1, Business-Audit) — UNE PERSONNE ABSENTE
//  FIGURAIT SUR LE NACHWEIS. Mesuré sur Staging : un LNW à faire signer par
//  le client listait « 07:00–15:30, 30 min » pour un homme en Urlaub
//  genehmigt et enregistré « abwesend » à la Präsenz. La ligne naissait du
//  plan seul : aucune lecture de l'absence dans la dérivation. Or le Nachweis
//  atteste la prestation FOURNIE (KONZEPT-LN-DIGITAL-SIGNATUR §6.1).
//  Désormais la dérivation lit, par l'autorité unique du Zeitbefund
//  (`befundKarte`), le constat de présence (`state:anwesen`, st=abwesend) et
//  l'absence approuvée qui recouvre le jour (`state:antraege`, Urlaub/Krank
//  in Kraft) ; une Schicht ainsi absente n'entre ni dans les lignes, ni dans
//  les Empfänger. Le changement de contenu fait passer la pièce rangée à
//  « veraltet » (même comparatif que la signature) : la Nachführung l'annonce.
//  Les magasins viennent de `data.anwesen` / `data.antraege` quand l'appelant
//  les passe, sinon de la source que l'hôte a enregistrée
//  (`lnwAbwesenheitQuelleSetzen`) ; ni l'un ni l'autre = non mesuré, rien
//  n'est retiré (on n'invente pas une absence).
// ------------------------------------------------------------
let ABWESENHEIT_QUELLE = null;
const ABWESEND_ARTEN = new Set(["urlaub", "krank", "abwesend"]);
/** L'hôte (LN-Management, planFolger) enregistre ce qu'il a lu. */
export function lnwAbwesenheitQuelleSetzen(q) {
  ABWESENHEIT_QUELLE = q && (q.anwesen != null || q.antraege != null)
    ? { anwesen: q.anwesen != null ? q.anwesen : null, antraege: Array.isArray(q.antraege) ? q.antraege : null } : null;
}
function abwesenheitMagazine(data) {
  const hatA = data && data.anwesen != null, hatB = data && Array.isArray(data.antraege);
  if (hatA || hatB) return { anwesen: hatA ? data.anwesen : (ABWESENHEIT_QUELLE && ABWESENHEIT_QUELLE.anwesen), antraege: hatB ? data.antraege : (ABWESENHEIT_QUELLE && ABWESENHEIT_QUELLE.antraege) };
  return ABWESENHEIT_QUELLE;
}
/** Sépare les Einsätze présents des absents : `{ einsaetze, abwesende }`.
 *  `abwesende` : `[{ name, datum, grund }]` (grund : « Urlaub », « Krank »,
 *  « abwesend »). Sans magasin lu, tout reste (non mesuré). Pur. */
export function lnwOhneAbwesende(einsaetze, magazine) {
  const liste = Array.isArray(einsaetze) ? einsaetze : [];
  if (!magazine || (magazine.anwesen == null && magazine.antraege == null)) return { einsaetze: liste, abwesende: [] };
  const karte = befundKarte({ anwesen: magazine.anwesen || null, antraege: magazine.antraege || null });
  const drin = [], abwesende = [];
  for (const e of liste) {
    let grund = null;
    try {
      const p = e && e.name ? karte.praesenzFuer(e) : null;
      const a = e && e.name ? karte.abwesenheitFuer(e) : null;
      // Comme `buildAbsences` (woche.js) : seuls Urlaub, Krank et « abwesend » (la part d'un collègue) retirent la journée.
      if (a && ABWESEND_ARTEN.has(txt(a.art).toLowerCase())) grund = txt(a.art);
      else if (p && p.status === "abwesend") grund = txt(p.grund) || "abwesend";
    } catch { grund = null; }
    if (grund) abwesende.push({ name: e.name, datum: e.datum, grund });
    else drin.push(e);
  }
  return { einsaetze: drin, abwesende };
}

const LEER = Object.freeze({ material: null, sakraProTag: null, gemeldetProTag: null, bemerkungProTag: null, kopfKasten: null, planStaende: null });

/**
 *  CE QUE LE PLAN APPORTE AU LN, au-delà des Einsätze — repris tel quel de
 *  LnwTab (30.09.2026 · P5, clause 237 ; 01.10.2026 ; Wortlaut 410 ① ;
 *  BUGS-947 S157-1).  au Kasten,  au jour, la date de chaque case. RIEN NE S'INVENTE :
 *  un Kasten sans  n'ajoute aucune ligne ; un jour sans 
 *  n'écrit aucune clé.  partout quand la grappe n'est pas lue.
 */
export function lnwPlanEingaben(weeks, gruppe) {
  if (!gruppe) return { ...LEER };
  // 01.10.2026 · Proprietaire : le matériel se planifie UNE fois, au Kasten. Les
  // jours de la grappe donnent la commande (`materialAusPlan`), puis chaque
  // Kasten ajoute ce qui avait été saisi au Schicht-Detail avant ce jour et
  // que le plan ne porte pas (`nachweisMaterial`), avec son statut posé.
  const planTage = [];
  const proKasten = [];
  const sakraProTag = {};
  const gemeldetProTag = {};
  const bemerkungProTag = {};
  // Wortlaut 410 ① : la date du dernier changement de CHAQUE case de la
  // grappe, même vide (vider une Schicht est un changement du plan). Elle
  // est lue, jamais calculée ici : `lnwStand.js` tranche.
  const planStaende = [];
  for (const { kasten, week: w } of gruppenKaesten(weeks, gruppe)) {
    const b = w && Array.isArray(w.blocks) ? w.blocks[Number(kasten.bi)] : null;
    if (!b) continue;
    proKasten.push(b.nachweis || null);
    const tage = Array.isArray(b.days) ? b.days : [];
    for (let d = 0; d < tage.length; d += 1) {
      const iso = isoDay(dayDate(w.monday, d));
      if (iso) planTage.push({ datum: iso, mat: (Array.isArray(b.mat) ? b.mat : []).filter((m) => Number(m && m.tag != null ? m.tag : 0) === d) });
      if (iso && tage[d]) {
        planStaende.push({
          sid: tage[d].sid || null, datum: iso, stand: tage[d].stand || null,
          inhalt: schichtHatInhalt(schichtInhalt(b, d)),
        });
      }
    }
    for (let d = 0; d < tage.length; d += 1) {
      const lnw = tage[d] && tage[d].z && tage[d].z.lnw ? tage[d].z.lnw : null;
      if (!lnw) continue;
      const iso = isoDay(dayDate(w.monday, d));
      if (!iso) continue;
      if (clean(lnw.sakra)) sakraProTag[iso] = clean(lnw.sakra);
      if (lnw.gemeldet && typeof lnw.gemeldet === "object") gemeldetProTag[iso] = lnw.gemeldet;
      if (clean(lnw.bemerkung)) bemerkungProTag[iso] = clean(lnw.bemerkung);
    }
  }
  const plan = materialAusPlan(planTage);
  const material = [];
  for (const [kIdx, nw] of (proKasten.length ? proKasten : [null]).entries()) {
    for (const z of nachweisMaterial(nw, plan)) {
      // Une ligne du plan vaut pour toute la grappe : elle ne s'écrit qu'une
      // fois, même si plusieurs Kästen la portent ; son statut posé, lui,
      // vient du Kasten qui l'a posé.
      // ------------------------------------------------------------
      //  16.10.2026 · BUGS-947 S157-1 — LA FUSION DÉBORDAIT SUR LES LIGNES
      //  « alt ». La clé de dédoublonnage couvrait les deux sources : deux
      //  Kästen portant chacun une ligne saisie à la main avec le même
      //  artikel, les mêmes bornes et la même quantité se repliaient en UNE
      //  seule ligne — une commande de deux chantiers lue comme une. Or le
      //  commentaire ci-dessus ne promet la fusion que des lignes DU PLAN :
      //  celles-là sont la même ligne, vue depuis plusieurs Kästen. Une
      //  ligne « alt » appartient à SON Kasten, et son index entre dans la clé.
      // ------------------------------------------------------------
      const k = (z.quelle === "plan" ? "plan|" : `alt|${kIdx}|`) + JSON.stringify([z.artikel, z.von, z.bis, z.menge]);
      const i = material.findIndex((x) => x.__k === k);
      if (i < 0) material.push({ ...z, __k: k });
      else if (z.statusProTag) material[i] = { ...material[i], statusProTag: { ...(material[i].statusProTag || {}), ...z.statusProTag } };
    }
  }
  for (const z of material) delete z.__k;
  // Les numéros du donneur d'ordre saisis au Kasten (`block.nachweis.kopf`) :
  // jusqu'ici l'écran ne les lisait PAS, et un numéro tapé n'arrivait jamais
  // sur le Nachweis. Le premier Kasten qui porte un champ le donne.
  const kopfKasten = {};
  for (const nw of proKasten) {
    const k = nw && nw.kopf ? nw.kopf : null;
    if (!k) continue;
    for (const f of KOPF_FELDER) if (f !== "anr" && !kopfKasten[f] && clean(k[f])) kopfKasten[f] = clean(k[f]);
  }
  return { material, sakraProTag, gemeldetProTag, bemerkungProTag, kopfKasten, planStaende };
}

/** La table des Personalnummern, par NOM, depuis les Stammdaten. 
 *  quand les Stammdaten ne sont pas lues (une table vide dirait « aucun n'a
 *  de numéro », un fait non mesuré). */
export function lnwPersonalnummern(sd) {
  const liste = sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : null;
  if (!liste) return null;
  const t = {};
  for (const m of liste) if (m && clean(m.name) && clean(m.personalnr)) t[clean(m.name)] = clean(m.personalnr);
  return t;
}

/**
 *  L'EN-TÊTE DU LN. Les numéros saisis au Kasten d'abord ; ce que le plan
 *  porte (A-Nummer, titre, adresse) les complète. Le Kasten qui parle est le
 *  PREMIER de la grappe — celui dont la clé nomme la pièce (`baustelleKey`).
 *  BUGS-947/S055-5 : l'Auftraggeber s'écrit comme la fiche des Stammdaten
 *  quand elle est retrouvée, sinon comme le plan.
 */
export function lnwPlanKopf({ kasten = null, kopfKasten = null, kunde = null, kundeName = "", baustelle = "", anrs = null } = {}) {
  const k = kasten || {};
  const kk = kopfKasten || {};
  return {
    ...kk,
    ...(kk.ort ? {} : { ort: clean(k.addr) }),
    auftraggeber: clean(kunde && kunde.name) || clean(kundeName),
    baustelle: clean(baustelle) || clean(k.title),
    // Une grappe à PLUSIEURS A-Nummern n'en imprime aucune au hasard : la case
    // reste « zu ergänzen » (règle du planFolger, reprise par l'écran).
    anr: Array.isArray(anrs) ? (anrs.length === 1 ? anrs[0] : "") : ((k.anrs || [])[0] || ""),
    pnr: (k.pnrs || [])[0] || "",
    sap: (k.saps || [])[0] || "",
    shareId: (k.shareIds || [])[0] || "",
  };
}

/** A6 (23.12.2026), clé ln:kopf_alle_baustellen_1223, AUS par défaut : un LN réunit les Baustellen d'un même numéro de
 *  projet, sa tête n'en nommait qu'une. AN : toutes, une fois chacune, d'abord celle d'hier. */
export const KOPF_ALLE_BAUSTELLEN_SCHALTER = "ln:kopf_alle_baustellen_1223";
export function kopfBaustellen(gruppe, paare) {
  const eine = gruppe && gruppe.baustelle;
  if (!schalterAn(KOPF_ALLE_BAUSTELLEN_SCHALTER)) return eine;
  const namen = new Map();
  for (const n of [eine, ...(paare || []).map((x) => x && x.kasten && x.kasten.title)]) { const w = txt(n).replace(/\s+/g, " "), k = w.toLocaleLowerCase("de"); if (w && !namen.has(k)) namen.set(k, w); }
  return [...namen.values()].join(" / ") || eine;
}

/**
 *  TOUT CE QUI FAIT LE LN D'UNE GRAPPE, sauf le Kunde réglé ou non (que
 *  l'écran demande et que le planFolger remplace par le gabarit par défaut).
 *    data   { weeks, stammdaten }
 *  Rend `null` quand la grappe n'a aucun Kasten.
 */
export function lnwPlanGrundlage(data, gruppe) {
  const weeks = data && Array.isArray(data.weeks) ? data.weeks : [];
  const sd = data && data.stammdaten ? data.stammdaten : null;
  if (!gruppe) return null;
  const bund = postfachDerGruppe(weeks, gruppe);
  const paare = gruppenKaesten(weeks, gruppe);
  const baustellen = paare.map((x) => x && x.kasten && x.kasten.key).filter(Boolean);
  if (!bund || !baustellen.length) return null;
  // La grappe du registre (`checklisteGrappen`, planFolger) porte son Kunde ;
  // celle que l'écran retrouve par la clé du Kasten (`gruppeAusBaustelleKey`)
  // ne le porte pas : il se lit alors sur le bund, la même lecture du plan.
  const roh = Object.prototype.hasOwnProperty.call(gruppe, "kunde") ? gruppe.kunde : bund.kunde;
  const kundeName = txt(roh) === OHNE_KUNDE ? "" : txt(roh);
  const kp0 = kundeFuerPlan(sd, kundeName);
  const { einsaetze, abwesende } = lnwOhneAbwesende(einsaetzeIso(bund), abwesenheitMagazine(data));   // AUD-D08-406 (04.11.2026)
  const eingaben = lnwPlanEingaben(weeks, gruppe);
  const kopf = lnwPlanKopf({ kasten: paare[0].kasten, kopfKasten: eingaben.kopfKasten, kunde: kp0.kunde, kundeName, baustelle: kopfBaustellen(gruppe, paare), anrs: Array.isArray(bund.anrs) ? bund.anrs : [] });
  const kp = kundeMitBueroProjekt(kp0, { kopf, einsaetze, projekte: data && data.bueroProjekte, projektId: data && data.bueroProjektId });
  const offen = kp.offen.slice();
  const empfaenger = dokumentEmpfaenger(einsaetze, sd);
  if (!empfaenger.some((p) => p.grund === EMPFANG_GRUND.SAKRA)) {
    offen.push(zuErgaenzenEintrag({ feld: "sakra", label: PLANFOLGER_OFFEN.sakra, pflicht: true, grund: PLANFOLGER_OFFEN.sakraGrund }));
  }
  return {
    bund, baustellen, baustelleKey: baustellen[0], kundeName, kp, einsaetze, abwesende, eingaben, lnZeitraum: lnZeitraumBaustelleAn() ? lnZeitraumEinstellung(sd, txt(gruppe.baustelle) || kopf.baustelle) : null, // HOTFIX LN-ZEITRAUM 11.11 : le réglage de la Baustelle, le même pour l'écran et le planFolger
    personalnummern: lnwPersonalnummern(sd), kopf, offen, sd, // LN-ZUSCHLAG : les règles de Zuschlag de l'App, jusqu'à la ligne
  };
}

/** Les Pflichtangaben de la dérivation, ajoutées au brouillon sans doublon. */
export function lnwPlanErgaenzt(entwurf, offen) {
  if (!entwurf) return entwurf;
  const schon = new Set((entwurf.zuErgaenzen || []).map((z) => txt(z && z.feld)));
  const dazu = (Array.isArray(offen) ? offen : []).filter((o) => o && !schon.has(o.feld));
  return dazu.length ? { ...entwurf, zuErgaenzen: [...(entwurf.zuErgaenzen || []), ...dazu] } : entwurf;
}

/** Les entrées de , LES MÊMES pour l'écran et le planFolger. */
export function lnwPlanVorbereitenArgs(g, kunde) {
  return {
    kunde, einsaetze: g.einsaetze, personalnummern: g.personalnummern,
    material: g.eingaben.material, sakraProTag: g.eingaben.sakraProTag,
    gemeldetProTag: g.eingaben.gemeldetProTag, bemerkungProTag: g.eingaben.bemerkungProTag,
    baustelleKey: g.baustelleKey, kopf: g.kopf, sd: g.sd || null,
    lnZeitraum: g.lnZeitraum || null, // HOTFIX LN-ZEITRAUM 11.11
  };
}

/**
 *  LA FASSUNG DU PLAN, telle que le planFolger la range. Le Kunde est celui
 *  de `kundeFuerPlan` (réglé, déduit du nom, ou FWD par défaut). Un Kunde qui
 *  relie son LN aux Istzeiten (`lnwMitIstzeiten`) n'est PAS dérivé ici : le
 *  planFolger ne lit pas l'Ist, et sa fassung contredirait celle de l'écran.
 */
export function lnwPlanFassung(data, gruppe) { return durchziehen(lnwPlanFassungSchritte(data, gruppe)); }
/** Dieselbe Fassung in Schritten : der Bildschirm atmet dazwischen (planFolger.js). */
export function* lnwPlanFassungSchritte(data, gruppe) {
  const g = lnwPlanGrundlage(data, gruppe); yield;
  if (!g) return { grundlage: null, vorbereitungen: [], uebersprungen: ["kein_kasten"] };
  if (lnwMitIstzeiten(g.kp.kunde)) return { grundlage: g, vorbereitungen: [], uebersprungen: ["lnw_mit_istzeiten"] };
  const bp = data && Array.isArray(data.bueroProjekte) ? data.bueroProjekte : null;   // OF-1 (ln:projekt_buero_1203) : posée par le planFolger sous AN seulement
  const bpId = bp && String((data && data.bueroProjektId) || "").trim();   // M3 AUDIT C25 : le choix du LN-Manager (le projet posé sur un LN de la grappe), transmis par le planFolger ; absent = la règle déterministe
  const r = yield* lnwVorbereitenSchritte(bp ? { ...lnwPlanVorbereitenArgs(g, g.kp.kunde), projekte: bp, ...(bpId ? { bueroProjektId: bpId } : {}) } : lnwPlanVorbereitenArgs(g, g.kp.kunde));
  const uebersprungen = r && r.refus ? ["lnw_" + (r.refus.code || "refus")] : [];
  const vorbereitungen = (r && Array.isArray(r.vorbereitungen) ? r.vorbereitungen : [])
    .filter((v) => v && v.entwurf)
    .map((v) => ({ periode: v.periode || null, entwurf: lnwPlanErgaenzt(v.entwurf, g.offen), zeilen: Array.isArray(v.zeilen) ? v.zeilen : [] })); // R35 : les zeilen, pour le comparatif de la signature (fassungStand.js)
  return r && r.buero ? { grundlage: g, vorbereitungen, uebersprungen, buero: r.buero } : { grundlage: g, vorbereitungen, uebersprungen };
}

// ------------------------------------------------------------
//  K3-LN-MITTEL · 30.10.2026 (Audit 12-4, 12-7) — CE QUE LE PLAN NE FAIT PAS
//  NAÎTRE. Le planFolger saute une Baustelle (Kunde « LN mit Istzeiten »,
//  préparation refusée) et ne le disait qu'à la console de la Disposition.
//  `planUnvolln` relit le plan avec LA MÊME fassung (`lnwPlanFassung`), sans
//  rien écrire, pour l'écran du LN-Manager. `null` = plan non lu (jamais
//  « aucun manque ») ; une grappe sans Kasten n'attend aucun LN.
// ------------------------------------------------------------
export const PLAN_LUECKE_IST = "lnw_mit_istzeiten";
export function planUnvolln(data) {
  const weeks = data && Array.isArray(data.weeks) ? data.weeks : null;
  if (!weeks) return null;
  const out = [];
  for (const gruppe of checklisteGrappen({ weeks })) {
    const f = lnwPlanFassung(data, gruppe);
    if (f.vorbereitungen.length) continue;
    const grund = f.uebersprungen.find((u) => u && u !== "kein_kasten");
    if (grund) out.push({ baustelle: txt(gruppe.baustelle) || "?", kunde: txt(gruppe.kunde) || null, grund });
  }
  return out;
}
/** Le motif en mots : jamais un code nu à l'écran. */
export function planUnvollText(grund) {
  const g = txt(grund);
  if (g === PLAN_LUECKE_IST) return "wartet auf Ist-Zeiten";
  const code = g.startsWith("lnw_") ? g.slice(4) : g;
  return Object.prototype.hasOwnProperty.call(LNW_REFUS, code) ? LNW_REFUS[code] : "Kein Nachweis abgeleitet";
}
