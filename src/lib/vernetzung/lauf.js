// ============================================================
//  VERNETZUNG V6 (17.12.2026, B5) — LE LANCEUR COMMUN DES BRANCHEMENTS PAR DOMAINE.
//  Un « Auslöser » (déclencheur) réutilise la fonction de reconnaissance DÉJÀ écrite par le module (celle que la dissection
//  cite : nkOffeneSchritte, nkStatus, …) et rend les faits à traiter : [{ schluessel, ctx }]. Le lanceur passe chaque fait à
//  stufeHandeln (V5), qui agit selon le niveau réglé. Aucun effet de bord dans les fonctions de lecture des modules.
//  Clé par domaine : vernetzung:wirkung_<domaine>_1217, avec la maîtresse ET la clé des exécuteurs (V5). Clé AUS : le
//  fichier du domaine n'est même pas chargé (import dynamique), rien n'est lu.
//  Le lanceur passe à l'ouverture de « Mein Zwilling » (ZwillingAuftraege), avant l'exécution des ordres échus.
// ============================================================
import { lesungenGefallenSeitLaden } from "../lesungGefallen.js";
import { schalterAn } from "../schalterKarte.js";
import { VERNETZUNG_SCHALTER } from "./stufe.js";
import { ausfuehrerAn, vernetzungQuellen, REAL_STANDARD_SCHALTER, ketteAn, ablaufStufen, ablaufStufenLaden } from "./leser.js";
import { stufeHandeln, AUFTRAG_PORTEN } from "./ausfuehren.js";
import { stufeFuer } from "./stufe.js";
import { ABLAUF_DOMAENE } from "./domaenen.gen.js";
import { autopilotStufe, autopilotGewollt, AUTOPILOT_DOMAENEN } from "../autopilot/autopilot.js";
import { DOMAENE as WIRKUNG_DOMAENE } from "./wirkung/index.js"; import { gesehenMelden } from "./pflege1223.js"; import { ausloeserLeserSetzen, HEBUNGEN, wartendeHeben } from "./plafonds1223.js";   // C2-BLOCKADEN, C2-PLAFONDS 23.12. (AUS : rien)

export const WIRKUNG_DOMAENEN = Object.freeze(["verw", "plan", "terrain", "ln", "projekte", "res", "komm", "netz", "geld", "notation", "lohn"]);   // LOT 54 (18.12) : + lohn, sous sa propre clé (AUS : comme avant)
export const wirkungSchalter = (domaene) => `vernetzung:wirkung_${domaene}_1217`;
let karte = (k) => schalterAn(k);
/** Bancs seulement : remplace le lecteur de la carte (null = le vrai). */
export const wirkungKarteLesen = (k) => !!karte(k);   // V9a : les clés fines d'un domaine (ex. vernetzung:admin_tuer_1217), lues par la même carte
export function wirkungKarteSetzen(f) { karte = typeof f === "function" ? f : (k) => schalterAn(k); }
const an = (k) => { try { return karte(k) === true; } catch { return false; } };
/** Vrai si la maîtresse, les exécuteurs (V5) ET la clé du domaine sont « an ». La paie : sa clé vernetzung:wirkung_lohn_1217 (LOT 54). */
export function wirkungAn(domaene) {
  return WIRKUNG_DOMAENEN.includes(domaene) && an(VERNETZUNG_SCHALTER) && ausfuehrerAn() && an(wirkungSchalter(domaene));
}

/** Les sources du passage : celles de l'app (V3 plafonds, V4 lignes et héritage), plus le domaine de chaque Ablauf et le
 *  niveau des domaines de l'autopilote tel que le client le connaît (null tant que l'autopilote est AUS : défaut). Le serveur
 *  revérifie avec ses propres lectures (zwilling_auftrag_anlegen, migration 20261217120500). */
export function laufQuellen() {
  const domaenen = {};
  for (const d of AUTOPILOT_DOMAENEN) { const n = autopilotStufe(d); if (n != null) domaenen[d] = n; }
  return vernetzungQuellen({ ablaufDomaene: ABLAUF_DOMAENE, domaenen, gewollt: ["plan", "res"].filter((d) => autopilotGewollt(d)) /* 25.12. : le Bereich réglé exprès (20261224020700) */, ...(wirkungAn("lohn") ? { lohnWirkung: true } : {}) });   // LOT 54 : paie reliée → plus de plafond 0 « Schutz: Lohn » (clé AUS : la source d'hier)
}

/**
 * 24.12.2026 (K7 : « Stufe zu hoch für diesen Schritt » à chaque ouverture) — LES SOURCES D'UNE DEMANDE D'ORDRE. projekte, notation et lohn n'ont pas de
 * niveau de Bereich au serveur (autopilot_bereich) : sans réglage propre de l'Ablauf, vernetzung_stufe y compte 1. L'app comptait le standard 4 et demandait
 * un ordre toujours refusé. Même compte ici : niveau 1 = la cloche d'aujourd'hui, aucune demande. Les autres domaines, et l'affichage (laufQuellen) : inchangés.
 */
export const OHNE_BEREICH = Object.freeze(WIRKUNG_DOMAENEN.filter((d) => !AUTOPILOT_DOMAENEN.includes(d)));
export const anfrageQuellen = () => ({ ...laufQuellen(), nurEigen: OHNE_BEREICH });
/** Un ordre refusé pour son niveau (22023) : pas redemandé à chaque passage de cette session, pour aucun fait du même geste. Le réglage peut changer sur un autre poste : une demande par heure le verra. */
export const ABGELEHNT_MS = 60 * 60 * 1000;
const abgelehnt = new Map();

/** Les fichiers de branchement, chargés seulement sous leur clé. */
const domaeneLaden = (d) => () => Promise.resolve(WIRKUNG_DOMAENE[d]);   // pose 1217 : import statique (modules sans effet de bord) — le morceau à part faisait 141 assets > 140 ; rien n'est APPELÉ sans la clé
const LADER = Object.freeze({
  verw: domaeneLaden("verw"),
  plan: domaeneLaden("plan"),   // V6.plan
  terrain: domaeneLaden("terrain"),   // V6.terrain
  res: domaeneLaden("res"),   // V6.res
  komm: domaeneLaden("komm"),   // V6.komm
  netz: domaeneLaden("netz"),   // V6.netz
  geld: domaeneLaden("geld"),   // V6.geld
  ln: domaeneLaden("ln"),   // V6.ln
  projekte: domaeneLaden("projekte"),   // V6.projekte
  notation: domaeneLaden("notation"),   // V6.notation
  lohn: domaeneLaden("lohn"),   // V6.lohn (LOT 54)
});
const geladen = new Set();
/** Charge les fichiers des domaines allumés (une fois chacun). → la liste des domaines chargés. */
export async function wirkungLaden(lader = LADER) {
  for (const [d, laden] of Object.entries(lader)) {
    if (!wirkungAn(d) || geladen.has(d)) continue;
    try { const m = await laden(); if (m && typeof m.registrieren === "function") m.registrieren(); geladen.add(d); } catch { /* domaine illisible : rien */ }
  }
  return [...geladen];
}

const ausloeser = new Map();
const txt = (v) => (v == null ? "" : String(v).trim());
/** Enregistre un déclencheur { id, domaene, ablauf, schritt?, geste, finden(cache) → Promise<[{ schluessel, ctx }]> }. */
export function ausloeserRegistrieren(a) {
  if (!a || !txt(a.id) || !WIRKUNG_DOMAENEN.includes(a.domaene) || !txt(a.geste) || typeof a.finden !== "function") return null;
  const f = Object.freeze({ id: txt(a.id), domaene: a.domaene, ablauf: txt(a.ablauf) || null, schritt: txt(a.schritt) || null, geste: txt(a.geste), finden: a.finden });
  ausloeser.set(f.id, f);
  return f;
}
export const ausloeserAlle = () => [...ausloeser.values()]; ausloeserLeserSetzen(ausloeserAlle);

let laeuft = null; let fertigAm = 0;
/** L'heure de fin du dernier passage de cette session (0 : aucun). « Mein Zwilling » n'en refait pas un juste après. */
export const vernetzungLaufAm = () => fertigAm;
/**
 * 23.12.2026 (Chef : « l'application est devenue très lente ») — UN ORDRE QUI EXISTE DÉJÀ N'EST PLUS REDEMANDÉ. Avant : un appel
 * zwilling_auftrag_anlegen par fait, à chaque passage et dans chaque session du bureau (en production 218 d'affilée, toutes les
 * 5 min, pour des ordres déjà là). Maintenant : UNE lecture des clés du passage (zwilling_auftraege_schluessel_lesen), puis
 * l'appel seulement pour ce qui manque. Lecture impossible : comme avant, le serveur juge chaque fait.
 */
async function bekannteOrdres(faelle, porten) {
  const keys = [...new Set(faelle.map((f) => txt(f.schluessel)))];
  if (!keys.length || typeof porten.bekannt !== "function") return new Map();
  const teile = []; for (let i = 0; i < keys.length; i += 1000) teile.push(keys.slice(i, i + 1000));
  const da = new Map();
  for (const p_schluessel of teile) { const l = await porten.bekannt({ p_schluessel }); if (Array.isArray(l)) for (const z of l) if (z && z.schluessel) da.set(z.schluessel, z); }
  return da;
}
/** 24.12.2026 (production : 101 demandes tombées d'affilée, une par ordre restant) — après autant d'échecs de RÉSEAU de suite, le passage s'arrête ; le reste
 *  part au passage suivant, qui relit d'abord ce qui existe déjà. Un refus du serveur (il a un code) n'arrête rien. */
export const NETZ_WEG_MAX = 3;
/** 24.12.2026 — UNE LECTURE TOMBÉE N'EST PAS UN FAIT. Mesuré : la lecture de la Verwaltung tombe, `sGet` rend son repli, et le passage demandait 24 ordres
 *  « Funktion fehlt » pour des gens dont la fonction est connue. Ce qu'un déclencheur trouve pendant qu'une lecture tombe ne part pas ; le passage suivant
 *  relit. Les autres déclencheurs continuent, au plus tant que les lectures tombées n'ont pas pris ce temps. */
export const BLIND_MAX_MS = 20000;
const lesungGefallenSeit = () => { const vor = lesungenGefallenSeitLaden(); return () => lesungenGefallenSeitLaden() !== vor; };
/**
 * Un passage : pour chaque déclencheur d'un domaine allumé, ses faits → stufeHandeln. Jamais d'exception ; un seul passage
 * à la fois (un second appel pendant le premier rend le même résultat).
 * → { gelesen, faelle, ergebnisse: { [effekt]: n }, fehler, neu?, netzWeg? }   neu : les ordres vraiment demandés au serveur (absent : aucun) ; netzWeg : réseau tombé, faits laissés au passage suivant
 */
export function vernetzungLauf(porten = AUFTRAG_PORTEN) {
  if (laeuft) return laeuft;
  laeuft = (async () => {
    const out = { gelesen: 0, faelle: 0, ergebnisse: {}, fehler: 0 };
    if (!ausfuehrerAn()) return out;
    const cache = new Map();
    if (ketteAn() && !ablaufStufen()) await ablaufStufenLaden();   // réglages pas encore lus (ou lecture tombée au démarrage) : lus ici, sinon un Ablauf réglé passerait pour non réglé
    const quellen = anfrageQuellen();
    const alle = []; let blind = 0;
    for (const a of ausloeser.values()) {
      if (!wirkungAn(a.domaene)) continue;
      let faelle; const da0 = new Set(cache.keys()), ab = Date.now(), merk = lesungGefallenSeit();
      try { faelle = await a.finden(cache); } catch { out.fehler += 1; continue; }
      if (merk()) { out.ungelesen = (out.ungelesen || 0) + 1; for (const k of [...cache.keys()]) if (!da0.has(k)) cache.delete(k); blind += Date.now() - ab; if (blind >= BLIND_MAX_MS) break; continue; }   // rien n'est demandé sur une lecture tombée ; le déclencheur suivant relit lui-même
      out.gelesen += 1;
      for (const f of Array.isArray(faelle) ? faelle : []) if (f && txt(f.schluessel)) alle.push({ a, f, schluessel: f.schluessel });
    }
    const da = await bekannteOrdres(alle, porten); let weg = 0;   // weg : échecs de réseau de suite
    const tueren = { ...porten, anlegen: (x) => { const z = da.get(txt(x && x.p_schluessel)); if (z) return Promise.resolve({ ...z, neu: false }); out.neu = (out.neu || 0) + 1; return Promise.resolve(porten.anlegen(x)).then((z) => { weg = !z || (z.fehler && !z.code) ? weg + 1 : 0; return z; }); } };
    const heben = [];
    for (const { a, f } of alle) {
      if (weg >= NETZ_WEG_MAX) { out.netzWeg = alle.length - out.faelle; return out; }
      out.faelle += 1;
      const tuer = { ...tueren, anlegen: (x) => { const k = `${x.p_geste}|${x.p_stufe}`; if (!da.has(txt(x.p_schluessel)) && Date.now() - (abgelehnt.get(k) ?? -Infinity) < ABGELEHNT_MS) return Promise.resolve({ fehler: true, code: "22023" });
        return tueren.anlegen(x).then((z) => { if (z && z.fehler && z.code === "22023") abgelehnt.set(k, Date.now()); else if (z && !z.fehler) abgelehnt.delete(k); return z; }); } };
      const r = await stufeHandeln({ geste: a.geste, ablauf: a.ablauf, schritt: a.schritt, schluessel: f.schluessel, ctx: f.ctx || {} }, quellen, tuer);
      if (r.stufe === 4 && r.auftrag && r.auftrag.status === "wartet_ja" && Object.hasOwn(HEBUNGEN, a.geste)) heben.push(f.schluessel);
      const k = r.lief ? r.effekt : `nicht:${r.grund}`;
      out.ergebnisse[k] = (out.ergebnisse[k] || 0) + 1;
    }
    await gesehenMelden(alle.map((x) => x.schluessel), porten, out.ungelesen ? { ganz: false } : {}); if (heben.length) await wartendeHeben(heben, porten);
    return out;
  })();
  return laeuft.finally(() => { laeuft = null; fertigAm = Date.now(); });
}
/**
 * V6.verw.2 — LE NIVEAU D'UN AUTOMATISME QUI EXISTE DÉJÀ (une inscription, une proposition qui part sans lire de niveau).
 * `null` = faire comme aujourd'hui : clé du domaine AUS, Ablauf hors domaine, OU niveau jamais réglé (source « Standard ») —
 * un Regler que personne n'a touché ne change rien à un automatisme existant. Sinon le niveau réglé (plafonds V3 compris),
 * borné à 4 : l'automatisme ne part seul qu'à 4, et l'appelant dit ce qu'il fait en dessous.
 */
export function automatikStufe({ ablauf, schritt = null } = {}) {
  const d = ABLAUF_DOMAENE[txt(ablauf)];
  if (!d || !wirkungAn(d)) return null;
  const q = laufQuellen();
  const r = stufeFuer({ ablauf: txt(ablauf), schritt: txt(schritt) || null }, q);
  if (!r) return null;
  if (r.quelle === "standard" && !an(REAL_STANDARD_SCHALTER)) return null;   // paquet 2 (planspiel:eingestellt_real_1221 AN) : le standard 4 agit aussi
  return Math.max(0, Math.min(4, Number(r.wirksam) || 0));
}
/** Bancs seulement. */
export function _bancLaufLeeren() { ausloeser.clear(); geladen.clear(); abgelehnt.clear(); laeuft = null; fertigAm = 0; }
