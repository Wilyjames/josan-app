// ============================================================
//  V2 · ANSCHLUSS · vertragEcht.js (fenêtre V2, lot G5 de l'AUDIT-16, ordre COORD 18.12 22:03) — LES CONTRATS 16.3 SUR
//  LEURS VRAIS APPELANTS. Clé concept:v2_vertraege_echt_1218, livrée AUS (AUS : v2Lage et le Vergleich rendent exactement
//  ce qu'ils rendaient ; ce module n'est pas appelé).
//  AN :
//   · v2Lage (le calcul commun que lisent tous les écrans) porte `vertrag` : chaque engagement RÉEL de la semaine passe
//     par le contrat « Engagement », chaque source LUE par le contrat « Fait » (16.3 complet : audit16.js vertragPruefen).
//     Rendu : par ensemble, combien sont contrôlés, combien sont complets, et pour chaque champ combien le manquent.
//     Aucun nom, aucun identifiant de personne, aucun montant. Rien n'est inventé : un champ que l'app ne porte pas
//     manque, et c'est le constat (ex. « frist » : l'échéance n'existe pas dans le Wochenplan).
//   · le Vergleich (ansicht/vergleich.js) porte `abgleich` par variante : la règle d'intégrité du Résultat (16.3 l. 1236,
//     « la synthèse se réconcilie avec le détail ») appliquée aux COÛTS. Le total est recalculé depuis les postes et
//     comparé. Le résultat est un MOT, jamais un montant : il est le même pour tous les profils (les montants restent
//     filtrés par sicht.js, fix:v2_geld_sicht_1218, hors profils Geld). Un prix manquant → « nicht gemessen ».
//  C3 n°70 (20.12, concept 16.2 l. 1217 + 16.3 l. 1233) : clé concept:v2_vertrag_felder_1220, livrée AUS. AN : chaque
//  engagement réel porte aussi ce que l'app sait DÉJÀ de son besoin — identité stable (la clé du Kasten du Wochenplan),
//  volume ferme (la somme des postes, en personnes), période (le segment), validité (la Fassung du Wochenplan lue) et
//  nature de la source (Sollbesetzung ou « aus dem Plan »). Priorité, état commercial et échéance : l'app ne les porte
//  pas → « nicht erfasst ». Projekte n'est JAMAIS lu (manuel, décision du Chef). AUS : les mêmes objets qu'avant.
//  PUR (lecture de la carte des clés seulement).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { vertragPruefen, vertragAlleAn, vertragMarke, MARKE } from "./audit16.js";   // LOT 10 : concept:v2_vertrag_alle_1220, AUS
import { betragLesen } from "../resilienz/kosten.js";   // F49 (G5) : la même lecture des montants que summe

export const V2_VERTRAEGE_ECHT = "concept:v2_vertraege_echt_1218";
export const vertraegeEchtAn = () => { try { return schalterAn(V2_VERTRAEGE_ECHT) === true; } catch { return false; } };
export const V2_VERTRAG_FELDER = "concept:v2_vertrag_felder_1220";
export const vertragFelderAn = () => { try { return schalterAn(V2_VERTRAG_FELDER) === true; } catch { return false; } };
/** Les champs du contrat « Engagement » que l'app ne porte pas (jamais Projekte : manuel, décision du Chef). */
export const NICHT_ERFASST = Object.freeze(["prioritaet", "kommerziell", "frist"]);

const VOLL = () => true;   // le contrat 16.3 complet (champs d'origine + champs du concept)
const txt = (v) => (v == null ? "" : String(v)).trim();
const r2 = (n) => Math.round(n * 100) / 100;

/**
 * Un engagement réel (anschluss/lesen.js `welt.engagements`) → la forme du contrat. Seuls les champs portés par l'app.
 * `k` (clé concept:v2_vertrag_felder_1220 AN seulement) : { ausPlan: Set|null, fassung: string|null } lus dans `lauf`.
 */
export function engagementAlsVertrag(e, k = null) {
  const posten = Array.isArray(e && e.posten) ? e.posten.map((p) => txt(p && (p.funktion || p.id))).filter(Boolean) : [];
  const b = txt(e && e.baustelle);
  const v = {
    id: txt(e && e.engagementId) || null,
    baustelle: b && b !== "—" ? b : null,
    segment: e && e.segment ? e.segment : null,
    posten: posten.length ? posten : null,
  };
  return k ? { ...v, ...bedarfFelder(e, v, k) } : v;
}

/** Les champs 16.2/16.3 du besoin, tels que l'app les porte. Un champ absent reste absent (le contrôle dit « fehlt »). */
function bedarfFelder(e, v, k) {
  const anz = Array.isArray(e && e.posten) ? e.posten.map((p) => Number(p && p.anzahl)) : [];
  const fest = anz.length && anz.every((n) => Number.isInteger(n) && n >= 0) ? anz.reduce((s, n) => s + n, 0) : null;
  return {
    ...(v.id ? { nachfrage: v.id } : {}),
    ...(fest != null && fest > 0 ? { einheit: "Personen", volumenFest: fest } : {}),
    ...(v.id && k.ausPlan ? { quelleArt: k.ausPlan.has(v.id) ? "aus dem Plan" : "Sollbesetzung" } : {}),
    ...(k.fassung ? { gueltig: k.fassung } : {}),
  };
}

/** Le contexte lu une fois : les besoins déduits du plan (hinweis BEDARF_AUS_PLAN) et la Fassung du Wochenplan. */
function bedarfKontext(a) {
  const h = a && a.eingabe && Array.isArray(a.eingabe.hinweise) ? a.eingabe.hinweise : null;
  const w = (Array.isArray(a && a.stand) ? a.stand : []).find((s) => s && s.quelle === "Wochenplan" && s.stand === "gelesen");
  return {
    ausPlan: h ? new Set(h.filter((x) => x && x.code === "BEDARF_AUS_PLAN").map((x) => x.engagementId)) : null,
    fassung: w && w.version != null ? String(w.version) : null,
  };
}

/** Le résumé des champs du besoin (aucun nom, aucun id, aucun montant). */
function bedarfZusammenfassen(eng, k) {
  const n = eng.length;
  const mit = (f) => eng.filter((v) => v[f] != null).length;
  const volumen = eng.reduce((s, v) => s + (v.volumenFest || 0), 0);
  const soll = eng.filter((v) => v.quelleArt === "Sollbesetzung").length, ausPlan = eng.filter((v) => v.quelleArt === "aus dem Plan").length;
  const teile = [
    `${n} ${n === 1 ? "Einsatz" : "Einsätze"}`,
    `Bedarf mit fester Kennung: ${mit("nachfrage")} von ${n}`,
    mit("volumenFest") ? `fester Umfang: ${volumen} ${volumen === 1 ? "Person" : "Personen"} (${mit("volumenFest")} von ${n})` : "fester Umfang: nicht gelesen",
    `Zeitraum: ${eng.filter((v) => istSegmentLike(v.segment)).length} von ${n}`,
    k.ausPlan ? `Herkunft: ${soll} Sollbesetzung · ${ausPlan} aus dem Plan` : "Herkunft: nicht gelesen",
    k.fassung ? "Gültig für die gelesene Fassung des Wochenplans" : "Gültigkeit: nicht gelesen",
    "Priorität, kaufmännischer Stand, Frist: nicht erfasst",
  ];
  return { bedarfe: n, mitKennung: mit("nachfrage"), volumenFest: mit("volumenFest") ? volumen : null, mitVolumen: mit("volumenFest"),
    sollbesetzung: k.ausPlan ? soll : null, ausPlan: k.ausPlan ? ausPlan : null, fassungGelesen: !!k.fassung, nichtErfasst: [...NICHT_ERFASST],
    text: `Bedarfe 16.3: ${teile.join(" · ")}` };
}
const istSegmentLike = (s) => !!s && Number.isFinite(s.von) && Number.isFinite(s.bis) && s.bis > s.von;

/** Une source lue (anschluss/lesen.js `stand`) → la forme du contrat « Fait ». */
export function quelleAlsFakt(s) {
  return {
    id: txt(s && s.quelle) || null, quelle: txt(s && s.herkunft) || null, objekt: txt(s && s.quelle) || null,
    zustand: txt(s && s.stand) || null, version: s && s.version != null ? String(s.version) : null, qualitaet: txt(s && s.stand) || null,
  };
}

const FELD = /^[A-Za-zÄÖÜäöüß]+: ([A-Za-z]+) (fehlt|muss|ungültig)/;
/** Les erreurs d'un ensemble → { geprueft, vollstaendig, fehlt: { champ: n } } (champs triés). */
function zusammenfassen(art, objekte) {
  const fehlt = {};
  let ok = 0;
  for (const o of objekte) {
    const r = vertragPruefen(art, o, { an: VOLL });
    if (r.ok) { ok += 1; continue; }
    const felder = new Set(r.fehler.map((t) => { const m = FELD.exec(t); return m ? m[1].toLowerCase() : /Volumen/.test(t) ? "volumen" : "sonstiges"; }));
    for (const f of felder) fehlt[f] = (fehlt[f] || 0) + 1;   // garde:null-ok compteur de manques réels
  }
  return { geprueft: objekte.length, vollstaendig: ok, fehlt: Object.fromEntries(Object.entries(fehlt).sort(([a], [b]) => (a < b ? -1 : 1))) };
}

/**
 * Le contrôle des contrats sur le calcul commun (`lauf` de echt.js) : les engagements de la semaine montrée et les
 * sources lues. → { engagement, fakt, text } ; rien de lu → « nicht gelesen ».
 * LOT 10 (concept:v2_vertrag_alle_1220 AN) : + `alle` (lageVertragAlle) ; `objekte` = { szenarien, operationen, messungen }
 * déjà en mémoire chez l'appelant (absents → « nicht gelesen »). AUS : `objekte` est ignoré.
 */
export function lageVertrag(l, objekte = {}) {
  const a = l && l.a;
  const felderAn = vertragFelderAn();
  if (!a || !a.welt || !Array.isArray(a.welt.engagements)) return felderAn ? { engagement: null, fakt: null, text: "Verträge 16.3: nicht gelesen", bedarf: null } : { engagement: null, fakt: null, text: "Verträge 16.3: nicht gelesen" };
  const woche = l.woche instanceof Set ? l.woche : null;
  const k = felderAn ? bedarfKontext(a) : null;
  const eng = a.welt.engagements.filter((e) => !woche || woche.has(e.engagementId)).map((e) => engagementAlsVertrag(e, k));
  const fakt = (Array.isArray(a.stand) ? a.stand : []).filter((s) => s && s.stand === "gelesen").map(quelleAlsFakt);
  const E = zusammenfassen("engagement", eng), F = zusammenfassen("fakt", fakt);
  const r = { engagement: E, fakt: F, text: `Verträge 16.3: ${E.vollstaendig} von ${E.geprueft} Einsätzen vollständig · ${F.vollstaendig} von ${F.geprueft} Quellen vollständig`,
    ...(vertragAlleAn() ? { alle: lageVertragAlle(l, objekte, { eng, fakt }) } : {}) };   // LOT 10 : AUS → l'objet d'hier, octet pour octet (fusion COORD2 avec le train 7)
  return felderAn ? { ...r, bedarf: bedarfZusammenfassen(eng, k) } : r;
}

export const ABGLEICH_TEXT = Object.freeze({
  stimmt: "Summe stimmt mit den Einzelposten überein.",
  weicht: "Summe weicht von den Einzelposten ab.",
  offen: "Abgleich nicht gemessen: nicht alle Preise sind bekannt.",
});

/**
 * La règle d'intégrité du Résultat sur les coûts : le total (`resilienz/kosten.js summe`) contre les postes.
 * @param s       le résultat de `summe(posten)` : { bekannt, vollstaendig }
 * @param posten  les postes bruts [{ betrag }] (ceux passés à `summe`)
 * → { stimmt: true|false|null, text } — jamais un montant.
 */
export function kostenAbgleich(s, posten = []) {
  if (!s || s.vollstaendig !== true || !Number.isFinite(s.bekannt)) return { stimmt: null, text: ABGLEICH_TEXT.offen };
  // F49 (relecture compte 2, G5 ; fenêtre DOSSIER) : chaque montant lu comme summe le lit (resilienz/kosten.js betragLesen,
  // Number(p.betrag) avec sa source) — « 70 » compte 70 des deux côtés : plus de fausse alerte « weicht ab » sur une somme juste.
  const detail = (Array.isArray(posten) ? posten : []).reduce((acc, p) => { const b = betragLesen(p); return acc + (b ? b.betrag : 0); }, 0);
  const stimmt = r2(detail) === r2(s.bekannt);
  return { stimmt, text: stimmt ? ABGLEICH_TEXT.stimmt : ABGLEICH_TEXT.weicht };
}

// ------------------------------------------------------------
//  LOT 10 (compte 3, 20.12.2026) — concept:v2_vertrag_alle_1220, AUS. §16.3 pour TOUS les objets que la Lage tient en
//  mémoire, pas seulement engagements et sources : relation (affectation du Wochenplan), créneau (article de matériel et
//  ses réservations), scénario, décision/opération, mesure. Chaque objet sans un champ indispensable est marqué
//  « unvollständig », avec les champs qui manquent. Jamais un nom, un identifiant de personne ni un montant : un objet est
//  désigné par son ensemble et son rang. Rien n'est inventé : un champ que l'app ne porte pas manque (constat).
// ------------------------------------------------------------
const ALLE_MAX = 50;   // les marques détaillées : les 50 premières, le reste compté (`mehr`)

/** Une affectation du Wochenplan (`eingabe.zuteilungen`) → la forme du contrat « Relation ». */
export function zuteilungAlsRelation(z, { version = null } = {}) {
  const seg = z && z.segment;
  return {
    von: txt(z && z.ressourceId) || null, nach: txt(z && z.engagementId) || null, art: null, quelle: "Wochenplan",
    version: version != null ? String(version) : null,
    beginn: seg && Number.isInteger(seg.von) ? seg.von : null, ende: seg && Number.isInteger(seg.bis) ? seg.bis : null,
  };
}

/** Un article de matériel (`welt.material.artikel`) et ses réservations → la forme du contrat « Créneau » (Slot). */
export function artikelAlsSlot(a, reservierungen = []) {
  const eig = (Array.isArray(reservierungen) ? reservierungen : []).filter((r) => r && r.artikelId === (a && a.id) && r.segment
    && Number.isFinite(r.segment.von) && Number.isFinite(r.segment.bis));
  return {
    id: txt(a && a.id) || null,
    kapazitaet: a && Number.isFinite(a.bestand) ? a.bestand : null,
    ort: null,
    reservierung: eig.length ? "reserviert" : "frei",
    segment: eig.length ? { von: Math.min(...eig.map((r) => r.segment.von)), bis: Math.max(...eig.map((r) => r.segment.bis)) } : null,
  };
}

function ensemble(art, objekte) {
  if (!Array.isArray(objekte)) return null;
  const fehlt = {};
  const unvollstaendig = [];
  let ok = 0;
  objekte.forEach((o, i) => {
    const m = vertragMarke(art, o, { an: () => true });
    if (m.status === MARKE.voll) { ok += 1; return; }
    for (const f of m.fehlt) fehlt[f] = (fehlt[f] || 0) + 1;   // garde:null-ok compteur de manques réels
    unvollstaendig.push({ nr: i + 1, status: m.status, fehlt: m.fehlt });
  });
  return {
    geprueft: objekte.length, vollstaendig: ok,
    fehlt: Object.fromEntries(Object.entries(fehlt).sort(([a], [b]) => (a < b ? -1 : 1))),
    unvollstaendig: unvollstaendig.slice(0, ALLE_MAX), mehr: Math.max(0, unvollstaendig.length - ALLE_MAX),
  };
}

const NAMEN = Object.freeze([
  ["engagement", "Einsätze"], ["fakt", "Quellen"], ["relation", "Zuordnungen"], ["slot", "Material-Slots"],
  ["szenario", "Szenarien"], ["operation", "Entscheidungen"], ["messung", "Messungen"],
]);

/**
 * Tous les ensembles 16.3 du calcul commun. → { engagement, fakt, relation, slot, szenario, operation, messung, text } ;
 * un ensemble non lu = null (« nicht gelesen »), jamais 0.
 */
export function lageVertragAlle(l, objekte = {}, { eng = null, fakt = null } = {}) {
  const a = l && l.a;
  const woche = l && l.woche instanceof Set ? l.woche : null;
  const zut = a && a.eingabe && Array.isArray(a.eingabe.zuteilungen) ? a.eingabe.zuteilungen : null;
  const wpVersion = a && a.basis && a.basis.versionen ? a.basis.versionen.Wochenplan : null;
  const mat = a && a.welt && a.welt.material;
  const o = objekte || {};
  const e = {
    engagement: ensemble("engagement", eng),
    fakt: ensemble("fakt", fakt),
    relation: ensemble("relation", zut ? zut.filter((z) => !woche || woche.has(z.engagementId)).map((z) => zuteilungAlsRelation(z, { version: wpVersion })) : null),
    slot: ensemble("slot", mat && Array.isArray(mat.artikel) ? mat.artikel.map((x) => artikelAlsSlot(x, mat.reservierungen)) : null),
    szenario: ensemble("szenario", o.szenarien),
    operation: ensemble("operation", o.operationen),
    messung: ensemble("messung", o.messungen),
  };
  const text = "Verträge 16.3 (alle): " + NAMEN.map(([k, n]) => (e[k] ? `${n} ${e[k].vollstaendig} von ${e[k].geprueft} vollständig` : `${n} nicht gelesen`)).join(" · ");
  return { ...e, text };
}
