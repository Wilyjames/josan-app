// ============================================================
//  VERNETZUNG V2 (17.12.2026, B5) — LES QUATRE LECTEURS PASSENT PAR LE LECTEUR UNIQUE (stufe.js).
//  Clé : vernetzung:leser_1217, AVEC la maîtresse concept:vernetzung_1217. Les deux « an » → leserAn() vrai. Toute autre
//  valeur, carte absente, lecteur en panne → faux : chaque lecteur garde son chemin d'aujourd'hui, octet pour octet.
//  Branchés ici (clé AN) :
//    - autopilotStufe(domaene)   (src/lib/autopilot/autopilot.js)          → domaeneStufe() = stufeFuer({ domaene }).wirksam ;
//    - niveauMax(schritt)        (src/lib/zwilling/katalog.js)             → katalogNiveauMax() ;
//    - stufenGrenze(schutz).max  (src/modules/tagesbericht/netzSteuerung.js) → netzGrenzeMax() ;
//    - serveur : zwilling_autonomie_darf / autopilot_darf → vernetzung_stufe (migration 20261217120100_vernetzung_leser.sql).
//  CHOIX B5 (noté) : V3 (les Schutz en Regler) n'est pas posé. Les plafonds viennent donc de stufe.js (netzDeckel),
//  ramenés à l'échelle 0–3 — ce sont exactement les constantes d'aujourd'hui (paie 0 · Schutz 1 · sinon 3 ; katalog.js :
//  Schutz 1, sinon 3, la paie du catalogue reste à 1 jusqu'aux décisions de paie de V11). V3 changera la source, pas l'appel.
//  V3 (17.12, clé vernetzung:schutz_regler_1217) : les plafonds deviennent les valeurs de zwilling_schutz_regler (voir plus bas).
//  Fichier PUR sauf la lecture de la carte des clés (schalterKarte.js, lui-même pur) et la RPC de lecture V3 (import dynamique).
// ============================================================
import { schalterAn } from "../schalterKarte.js";
import { istNurVorschlag, nurVorschlagAn } from "./nurVorschlag1225.js";
import { VERNETZUNG_SCHALTER, QUELLE_TEXT, STUFE_MAX, stufeFuer, netzDeckel } from "./stufe.js";   // LOT 56 : le pont n'est plus importé ici (garde H4 ④) — posé par leserRpc.js via vernetzungKarteHoererSetzen

export const LESER_SCHALTER = "vernetzung:leser_1217";
export const SCHUTZ_SCHALTER = "vernetzung:schutz_regler_1217";   // V3
export const KETTE_SCHALTER = "vernetzung:kette_1217";   // V4
export const AUSFUEHRER_SCHALTER = "vernetzung:ausfuehrer_1217";   // V5
export const EREIGNIS_SCHALTER = "vernetzung:ereignis_1217";   // V7
// C2-PS-EING paquet 2 (21.12, ordre du Chef « automatique jusqu'au niveau 4 ») : clé AN → tout Ablauf jamais réglé a le
//  niveau standard 4 (au lieu de 1), plafonds V3 et protections compris. AUS : à l'octet.
export const REAL_STANDARD_SCHALTER = "planspiel:eingestellt_real_1221";
export const REAL_STANDARD_STUFE = 4;
/** V8 (une clé par domaine) : les trous comblés par des données (suites ajoutées, fins de chaîne confirmées). */
export const lueckenSchalter = (domaene) => `vernetzung:luecken_${domaene}_1217`;

let karte = (k) => schalterAn(k); let rpcStandard = null; let karteHoerer = null;   // C21 (17.12) : l'appel serveur par défaut, posé par leserRpc.js (couche d'I/O de l'app) ; ce fichier n'importe plus src/supabase.js
/** Bancs seulement : remplace le lecteur de la carte (null = le vrai). */
export function vernetzungLeserKarteSetzen(f) { karte = typeof f === "function" ? f : (k) => schalterAn(k); } export function vernetzungRpcSetzen(f) { rpcStandard = typeof f === "function" ? f : null; } export function vernetzungKarteHoererSetzen(f) { karteHoerer = typeof f === "function" ? f : null; }   // C21 · H4 ④ (18.12) : l'oreille du pont, posée par la couche d'I/O
function an(k) { try { return karte(k) === true; } catch { return false; } }

/** V5 : vrai si la maîtresse ET la clé des exécuteurs communs sont « an » (src/lib/vernetzung/ausfuehren.js). */
export function ausfuehrerAn() { return an(VERNETZUNG_SCHALTER) && an(AUSFUEHRER_SCHALTER); }
/** V7 : vrai si les exécuteurs (V5) ET la clé de l'événement de fin sont « an » (src/lib/vernetzung/ereignis.js). */
export function ereignisAn() { return ausfuehrerAn() && an(EREIGNIS_SCHALTER); }
/** V8 : vrai si V7 est AN et la clé des trous du domaine aussi. */
export function lueckenAn(domaene) { return !!domaene && ereignisAn() && an(lueckenSchalter(domaene)); }
/** Vrai si la maîtresse ET la clé du lot V2 sont « an ». */
export function leserAn() { return an(VERNETZUNG_SCHALTER) && an(LESER_SCHALTER); }

// ------------------------------------------------------------
//  V3 (17.12) — LES SCHUTZ DEVENUS REGLER. Valeurs lues au serveur (zwilling_schutz_regler_lesen) quand la maîtresse ET
//  vernetzung:schutz_regler_1217 sont « an » ; clé AUS, non lues, illisibles → null : les constantes d'aujourd'hui.
//  Les lecteurs client ne les utilisent que sous V2 (leserAn) : niveauMax et stufenGrenze passent par ce fichier.
// ------------------------------------------------------------
let schutzWerte = null;
/** Vrai si la maîtresse ET la clé V3 sont « an ». */
export function schutzReglerAn() { return an(VERNETZUNG_SCHALTER) && an(SCHUTZ_SCHALTER); }
/** Bancs et lecture : pose les valeurs { id: 0–5 } des plafonds (null = non lues). */
export function schutzReglerSetzen(w) {
  if (!w || typeof w !== "object" || Array.isArray(w)) { schutzWerte = null; return; }
  const out = {};
  for (const [k, v] of Object.entries(w)) { const n = typeof v === "string" && /^[0-5]$/.test(v) ? Number(v) : v; if (Number.isInteger(n) && n >= 0 && n <= 5) out[k] = n; }
  schutzWerte = out;
}
/** Les valeurs en vigueur pour les lecteurs : null sous clé AUS ou non lues. */
export function schutzRegler() { return schutzReglerAn() ? schutzWerte : null; }
/** Lit les plafonds au serveur (lignes « stufe »). Échec → null (constantes d'aujourd'hui). */
export async function schutzReglerLaden(rpc = null) {
  try {
    const call = rpc || rpcStandard;   // C21 : sans appel posé (hors app) → erreur → null, comme un échec de lecture
    const d = await call("zwilling_schutz_regler_lesen", {});
    const zeilen = d && Array.isArray(d.zeilen) ? d.zeilen : [];
    schutzReglerSetzen(Object.fromEntries(zeilen.filter((z) => z && z.art === "stufe").map((z) => [z.id, z.wert])));
  } catch { schutzReglerSetzen(null); }
  return schutzWerte;
}
// ------------------------------------------------------------
//  V4 (17.12) — LES NIVEAUX PROPRES DES ABLÄUFE ET DES CHAÎNES (zwilling_ablauf_stufe). Lus quand la maîtresse ET
//  vernetzung:kette_1217 sont « an » ; clé AUS : ni ligne propre, ni héritage (vernetzungQuellen().kette === false).
// ------------------------------------------------------------
let ablaufWerte = null;
/** Vrai si la maîtresse ET la clé V4 sont « an ». */
export function ketteAn() { return an(VERNETZUNG_SCHALTER) && an(KETTE_SCHALTER); }
/** Bancs et lecture : pose les niveaux { ablauf: { stufe, quelle } } (null = non lus). */
export function ablaufStufenSetzen(w) {
  if (!w || typeof w !== "object" || Array.isArray(w)) { ablaufWerte = null; return; }
  const out = {};
  for (const [k, v] of Object.entries(w)) if (v && Number.isInteger(v.stufe) && v.stufe >= 0 && v.stufe <= 5) out[k] = { stufe: v.stufe, quelle: v.quelle === "eigen" ? "eigen" : "kette" };
  ablaufWerte = out;
}
/** Les niveaux en vigueur : null sous clé AUS ou non lus. */
export function ablaufStufen() { return ketteAn() ? ablaufWerte : null; }
/** Lit les niveaux au serveur. Échec → null. */
export async function ablaufStufenLaden(rpc = null) {
  try {
    const call = rpc || rpcStandard;   // C21 : sans appel posé (hors app) → erreur → null, comme un échec de lecture
    const d = await call("zwilling_ablauf_stufen_lesen", {});
    ablaufStufenSetzen(d && d.stufen && typeof d.stufen === "object" ? d.stufen : null);
  } catch { ablaufStufenSetzen(null); }
  return ablaufWerte;
}
let karteKette = false;
/** Comme vernetzungKarteGekommen, pour V4 : une lecture au passage à AN, relue à chaque carte si V2 est AN ; AUS : oubliés. */
export function ketteKarteGekommen(karte, laden = ablaufStufenLaden) {
  const jetzt = !!karte && typeof karte === "object" && karte[VERNETZUNG_SCHALTER] === "an" && karte[KETTE_SCHALTER] === "an";
  if (!jetzt) { if (karteKette) ablaufStufenSetzen(null); karteKette = false; return null; }
  const erstes = !karteKette;
  karteKette = true;
  if (!erstes && karte[LESER_SCHALTER] !== "an") return null;
  if (typeof window === "undefined" && laden === ablaufStufenLaden) return null;
  return laden();
}
/** Les sources du lecteur unique telles que l'app les connaît maintenant (V3 plafonds, V4 niveaux propres et héritage). */
export function vernetzungQuellen(extra = {}) {
  const st = ablaufStufen();
  const std = (() => { try { return karte(REAL_STANDARD_SCHALTER) === true; } catch { return false; } })() ? { standard: REAL_STANDARD_STUFE } : {};   // paquet 2 (AUS : rien)
  return { ...std, ...extra, ...(nurVorschlagAn(karte) ? { nurVorschlag: istNurVorschlag } : {}), schutzRegler: schutzRegler(), kette: ketteAn(), ...(st ? { ablauf: Object.fromEntries(Object.entries(st).map(([k, v]) => [k, v.stufe])) } : {}) };
}

let karteSchutz = false;
/** Appelé à chaque carte des clés (backendFlag.konfigSetzen). Clé V3 AUS : rien lu, valeurs oubliées. Passage à AN : une
 *  lecture ; ensuite relue à chaque carte seulement si V2 (vernetzung:leser_1217) est AN aussi. Hors navigateur : rien. */
export function vernetzungKarteGekommen(karte, laden = schutzReglerLaden) {
  ketteKarteGekommen(karte); if (karteHoerer) karteHoerer(karte);   // LOT 56 : le pont (vernetzung:pont_1218) · V4 : ses propres règles (hors navigateur : rien)
  const jetzt = !!karte && typeof karte === "object" && karte[VERNETZUNG_SCHALTER] === "an" && karte[SCHUTZ_SCHALTER] === "an";
  if (!jetzt) { if (karteSchutz) schutzReglerSetzen(null); karteSchutz = false; return null; }
  const erstes = !karteSchutz;
  karteSchutz = true;
  if (!erstes && karte[LESER_SCHALTER] !== "an") return null;
  if (typeof window === "undefined" && laden === schutzReglerLaden) return null;
  return laden();
}

/** Niveau 0–5 → échelle Netz 0–3 (inverse de NETZ_ZU_STUFE, arrondi vers le bas : 0 → 0, 1–3 → 1 ou 2, 4–5 → 3). */
export function stufeZuNetz(stufe) {
  if (!Number.isInteger(stufe) || stufe <= 0) return 0;
  if (stufe <= 2) return 1;
  if (stufe === 3) return 2;
  return 3;
}

/** Plafond 0–3 d'un élément de la Netz-Steuerung (stufenGrenze) : paie 0, autre Schutz 1, sinon 3. */
export function netzGrenzeMax(schutz) { return stufeZuNetz(netzDeckel(schutz || null, schutzRegler())); }

/** Plafond du catalogue des modèles (niveauMax) : un garde-fou → 1, sinon 3. La paie du catalogue suit le garde-fou commun. */
export function katalogNiveauMax(schritt) {
  const schutz = schritt && Array.isArray(schritt.schutz) && schritt.schutz.length ? "schutz" : null;
  const r = schutzRegler();
  if (schutz && r && Number.isInteger(r["V3.katalog.schutz"])) return stufeZuNetz(r["V3.katalog.schutz"]);   // V3 : le plafond réglé
  return stufeZuNetz(netzDeckel(schutz));
}

/** Le niveau 1–5 d'un domaine de l'autopilote, par le lecteur unique ; null si le domaine n'a pas de niveau lu. */
export function domaeneStufe(domaene, stufen) {
  if (!domaene || !stufen || typeof stufen !== "object") return null;
  const r = stufeFuer({ domaene }, { domaenen: stufen, schutzRegler: schutzRegler() });
  return r.quelle === "domaene" ? r.wirksam : null;
}

/** La phrase du Regler (allemand) pour une ligne du catalogue d'autonomie { id, m, stufe, grenze, gesetzt }. */
export function zeileWirksamText(z) {
  if (!z || !Number.isInteger(z.stufe)) return "";
  const katalog = { [z.id]: { stufe: z.gesetzt ? z.stufe : null, deckel: Number.isInteger(z.grenze) ? z.grenze : null } };
  const r = stufeFuer({ katalogId: z.id, domaene: z.m === "lohn" ? "lohn" : null }, { katalog, standard: z.stufe });
  const basis = `Wirksam: Stufe ${r.wirksam} (${QUELLE_TEXT[r.quelle]})`;
  if (r.deckel >= STUFE_MAX) return basis;
  const wo = z.m === "lohn" ? "Schutz: Lohn" : "Grenze der Katalogzeile";
  return `${basis}, gedeckelt auf ${r.deckel} (${wo})`;
}
