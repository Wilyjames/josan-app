// ============================================================
//  VERNETZUNG V6 (17.12.2026, B5) — LE LANCEUR COMMUN DES BRANCHEMENTS PAR DOMAINE.
//  Un « Auslöser » (déclencheur) réutilise la fonction de reconnaissance DÉJÀ écrite par le module (celle que la dissection
//  cite : nkOffeneSchritte, nkStatus, …) et rend les faits à traiter : [{ schluessel, ctx }]. Le lanceur passe chaque fait à
//  stufeHandeln (V5), qui agit selon le niveau réglé. Aucun effet de bord dans les fonctions de lecture des modules.
//  Clé par domaine : vernetzung:wirkung_<domaine>_1217, avec la maîtresse ET la clé des exécuteurs (V5). Clé AUS : le
//  fichier du domaine n'est même pas chargé (import dynamique), rien n'est lu.
//  Le lanceur passe à l'ouverture de « Mein Zwilling » (ZwillingAuftraege), avant l'exécution des ordres échus.
// ============================================================
import { schalterAn } from "../schalterKarte.js";
import { VERNETZUNG_SCHALTER } from "./stufe.js";
import { ausfuehrerAn, vernetzungQuellen, REAL_STANDARD_SCHALTER } from "./leser.js";
import { stufeHandeln, AUFTRAG_PORTEN } from "./ausfuehren.js";
import { stufeFuer } from "./stufe.js";
import { ABLAUF_DOMAENE } from "./domaenen.gen.js";
import { autopilotStufe, AUTOPILOT_DOMAENEN } from "../autopilot/autopilot.js";
import { DOMAENE as WIRKUNG_DOMAENE } from "./wirkung/index.js";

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
  return vernetzungQuellen({ ablaufDomaene: ABLAUF_DOMAENE, domaenen, ...(wirkungAn("lohn") ? { lohnWirkung: true } : {}) });   // LOT 54 : paie reliée → plus de plafond 0 « Schutz: Lohn » (clé AUS : la source d'hier)
}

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
export const ausloeserAlle = () => [...ausloeser.values()];

let laeuft = null;
/**
 * Un passage : pour chaque déclencheur d'un domaine allumé, ses faits → stufeHandeln. Jamais d'exception ; un seul passage
 * à la fois (un second appel pendant le premier rend le même résultat).
 * → { gelesen, faelle, ergebnisse: { [effekt]: n }, fehler }
 */
export function vernetzungLauf(porten = AUFTRAG_PORTEN) {
  if (laeuft) return laeuft;
  laeuft = (async () => {
    const out = { gelesen: 0, faelle: 0, ergebnisse: {}, fehler: 0 };
    if (!ausfuehrerAn()) return out;
    const cache = new Map();
    const quellen = laufQuellen();
    for (const a of ausloeser.values()) {
      if (!wirkungAn(a.domaene)) continue;
      let faelle;
      try { faelle = await a.finden(cache); } catch { out.fehler += 1; continue; }
      out.gelesen += 1;
      for (const f of Array.isArray(faelle) ? faelle : []) {
        if (!f || !txt(f.schluessel)) continue;
        out.faelle += 1;
        const r = await stufeHandeln({ geste: a.geste, ablauf: a.ablauf, schritt: a.schritt, schluessel: f.schluessel, ctx: f.ctx || {} }, quellen, porten);
        const k = r.lief ? r.effekt : `nicht:${r.grund}`;
        out.ergebnisse[k] = (out.ergebnisse[k] || 0) + 1;
      }
    }
    return out;
  })();
  return laeuft.finally(() => { laeuft = null; });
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
export function _bancLaufLeeren() { ausloeser.clear(); geladen.clear(); laeuft = null; }
