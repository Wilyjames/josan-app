// ============================================================
//  V2 · ANSCHLUSS · baustelleSicht1220.js (compte 3, lot 18, 20.12.2026) — §16.5 « droits par chantier ».
//  Clé concept:v2_sicht_baustelle_1220 (AUS par défaut ; AUS = le lecteur d'hier, MÊME objet, aucune lecture, aucun calcul).
//  Décision du Chef (20.12, 21:22Z, §10.2 / §16.5) : un salarié qui travaille sur un chantier que l'utilisateur n'a pas le
//  droit de voir apparaît SEULEMENT comme « nicht verfügbar » — sans nom de chantier, sans personne, sans motif, sans horaire.
//  Ce fichier LIT le droit, le pose sur le lecteur V2 (sicht.js#aktuellerLeser, porte baustellenPorteSetzen) — `L.baustellen` =
//  Map (nom du chantier en minuscules → true) des chantiers VISIBLES — et PORTE le filtre que sicht.js appelle par ses crochets
//  (sicht.js reste une feuille de 201 lignes : seules des lignes complétées). Sans index sur le lecteur (AUS) : aucun calcul.
//  Source : public.v2_sichtbare_baustellen_1220() — BESOIN COORD2 (docs/plan-1217/compte3/besoins/concept-v2-sicht-baustelle-1220.sql,
//  RIEN dans supabase/). Lue par kern/appTor (aucun import de supabase, aucune paie), une fois par compte, relue toutes les 10 min.
//   · fonction absente (migration pas posée) → la règle d'hier (aucune restriction) : le code marche sans la migration ;
//   · `eingeschraenkt: false` → aucune restriction ; `eingeschraenkt: true` → seuls les chantiers listés ;
//   · toute autre erreur, ou lecture en cours → FERMÉ (Map vide : tout chantier nommé est caché), jamais deviné ouvert ;
//   · aucun client déposé dans kern/appTor (aucun serveur : bancs, hors ligne avant connexion) → la règle d'aujourd'hui.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";
import { appSupabase } from "../kern/appTor.js"; import { baustellenPorteSetzen } from "./sicht.js"; import { baustelleRechteAn, rechtMerken, rechtErinnern, antwortGilt } from "./baustelleRechte1222.js";   // chargé par echt.js (comme namenSicht.js) : la porte se pose, rien n'est lu tant que la clé est AUS

export const V2_SICHT_BAUSTELLE = "concept:v2_sicht_baustelle_1220";
export const BAUSTELLE_RPC = "v2_sichtbare_baustellen_1220";
export const NEU_LESEN_MS = 10 * 60 * 1000;
export const v2SichtBaustelleAn = () => { try { return schalterAn(V2_SICHT_BAUSTELLE) === true; } catch { return false; } };

const OFFEN = Object.freeze({ offen: true });
const FEHLT = new Set(["42883", "PGRST202"]);   // fonction inconnue : la migration n'est pas posée

/** Les chantiers visibles → l'index (Map, nom en minuscules → true). */
export function baustellenIndex(liste) {
  const m = new Map();
  for (const b of Array.isArray(liste) ? liste : []) { const k = (b == null ? "" : String(b)).trim().toLowerCase(); if (k) m.set(k, true); }
  return m;
}

/** La réponse du serveur → OFFEN (aucune restriction) ou une Map (restriction ; vide = fermé). */
export function antwortLesen(r) {
  if (!r || r.error) return r && r.error && FEHLT.has(String(r.error.code || "")) ? OFFEN : new Map();
  const d = r.data;
  if (d && typeof d === "object" && d.eingeschraenkt === false) return OFFEN;
  if (d && typeof d === "object" && d.eingeschraenkt === true) return baustellenIndex(d.baustellen);
  return new Map();
}

const HOERER = new Set();
const wecken = () => { if (baustelleRechteAn()) HOERER.forEach((h) => { try { h(); } catch { /* rien */ } }); };
/** Prévenu quand le droit vient d'être lu (concept:v2_baustelle_rechte_1222 ; AUS : jamais appelé). */
export function baustellenAbonnieren(h) { HOERER.add(h); return () => HOERER.delete(h); }
export const baustellenVersion = () => (baustelleRechteAn() ? VERSION : 0);

let ZUSTAND = null; let FUER = null; let GELESEN_UM = 0; let LAEUFT = null; let VERSION = 0;
const wer = () => { const a = verlaufAkteur() || {}; return `${a.name || ""}|${a.drole || ""}`; };

/** Lit le droit du compte courant. Sans client déposé : rien (relu au prochain appel). */
export async function baustellenLesen1220(client = appSupabase(), jetztMs = Date.now()) {
  if (!client || typeof client.rpc !== "function") return ZUSTAND;
  const k = wer();
  let z;
  let r;
  try { r = await client.rpc(BAUSTELLE_RPC); z = antwortLesen(r); } catch { r = null; z = new Map(); }
  if (baustelleRechteAn()) {   // concept:v2_baustelle_rechte_1222 (AUS : fermé en cas de panne, comme hier)
    if (wer() !== k) return ZUSTAND;   // le compte a changé pendant la lecture : cette réponse n'est pas pour lui
    if (antwortGilt(r)) rechtMerken(k, z); else z = FUER === k && ZUSTAND ? ZUSTAND : rechtErinnern(k, OFFEN);
  }
  ZUSTAND = z; FUER = k; GELESEN_UM = jetztMs; VERSION += 1;
  wecken();
  return ZUSTAND;
}

function frisch(jetztMs) {
  const c = appSupabase(); if (!c || typeof c.rpc !== "function") return OFFEN;   // aucun client déposé (pas de serveur, bancs) : la règle d'aujourd'hui ; requête en cours ou erreur : fermé
  const k = wer();
  if (FUER !== k && ZUSTAND !== null) { ZUSTAND = null; VERSION += 1; }   // autre compte : rien de l'ancien
  if ((FUER !== k || jetztMs - GELESEN_UM >= NEU_LESEN_MS) && !LAEUFT) {
    LAEUFT = baustellenLesen1220(appSupabase(), jetztMs).catch(() => ZUSTAND).finally(() => { LAEUFT = null; });
  }
  return FUER === k ? ZUSTAND : (baustelleRechteAn() ? rechtErinnern(k, OFFEN) : null);   // 1222 AN : pas encore lu → le dernier droit lu, jamais « tout caché »
}

/** Clé de mémo du lecteur : 0 si AUS (aucune lecture) ; sinon la version du droit lu. */
export function baustellenStand1220(jetztMs = Date.now()) {
  if (!v2SichtBaustelleAn()) return 0;
  frisch(jetztMs);
  return `|b:${VERSION}`;
}

/**
 * Le lecteur avec le droit par chantier. AUS, sans profil, droits non lus, ou aucune restriction → L lui-même.
 * @param zustand  (bancs) OFFEN, une Map, ou null (pas encore lu → fermé)
 */
export function mitBaustellen1220(L, zustand = undefined, jetztMs = Date.now()) {
  if (!v2SichtBaustelleAn() || !L || !L.profil || !L.gelesen) return L;
  const z = zustand === undefined ? frisch(jetztMs) : zustand;
  if (z && z.offen === true) return L;
  return Object.freeze({ ...L, baustellen: z instanceof Map ? z : new Map() });
}

// --- le filtre (appelé par les crochets de sicht.js, seulement si le lecteur porte l'index) -------------------------------------
export const NICHT_VERFUEGBAR = "nicht verfügbar";
const txt = (v) => (v == null ? "" : String(v)).trim();
export const aktiv = (L) => !!(L && L.baustellen instanceof Map);
const schluessel = (b) => { const k = txt(b).toLowerCase(); return k === "—" ? "" : k; };
export const baustelleVerborgen = (b, L) => { if (!aktiv(L)) return false; const k = schluessel(b); return !!k && !L.baustellen.has(k); };
const BAUSTELLE_IM_TEXT = /Baustelle ([^·(),]+?) ·/gu;   // la forme écrite par dossierOhneId1220.js
const WORTZEICHEN = /[\p{L}\p{N}]/u;
/** `n` figure dans `k` comme mot entier (pas « Ost » dans « Kostas ») ; sans lookbehind. */
export function nenntWort(k, n) {
  for (let i = k.indexOf(n); i >= 0; i = k.indexOf(n, i + 1)) {
    const vor = i > 0 ? k[i - 1] : ""; const nach = k[i + n.length] || "";
    if (!(vor && WORTZEICHEN.test(vor)) && !(nach && WORTZEICHEN.test(nach))) return true;
  }
  return false;
}
/** Le texte nomme-t-il un chantier caché (« Baustelle X · », ou un nom / id caché rencontré dans la forme : `L.verborgen`) ? */
export function verbirgt(t, L) {
  if (!aktiv(L) || t == null) return false;
  const s = String(t);
  for (const m of s.matchAll(BAUSTELLE_IM_TEXT)) if (baustelleVerborgen(m[1], L)) return true;
  if (L.verborgen instanceof Set) { const k = s.toLowerCase(); for (const n of L.verborgen) if (nenntWort(k, n)) return true; }
  return false;
}
/** Le lecteur complété des chantiers cachés (noms, ids d'engagement) rencontrés dans `liste`. */
export function mitVerborgenen(L, liste) {
  if (!aktiv(L)) return L;
  const v = new Set(L.verborgen instanceof Set ? L.verborgen : []);
  for (const x of Array.isArray(liste) ? liste : []) {
    const o = x && typeof x === "object"; const b = o ? x.baustelle : x;
    if (!baustelleVerborgen(b, L)) continue;
    v.add(schluessel(b));
    if (o) for (const id of [x.engagementId, x.id]) if (txt(id)) v.add(txt(id).toLowerCase());   // l'id d'un engagement caché, écrit en clair dans un motif, ne sort pas
  }
  return Object.freeze({ ...L, verborgen: v });
}
const kurzHash = (s) => { let h = 5381; for (const c of String(s == null ? "" : s)) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
/** La seule forme d'un verdict d'un chantier caché : aucun champ du chantier (ni nom, ni Schicht, ni équipe, ni motif, ni source). */
export const nichtVerfuegbar = (v) => Object.freeze({ id: `nv-${kurzHash(v && v.id)}`, kurz: "", zustand: "zu_bestaetigen", baustelle: "", engagementId: "", segment: null,
  gruende: [], fehlend: [], quellen: {}, tag: "", team: "", zeile: NICHT_VERFUEGBAR, gefiltert: true, verborgen: true });
/** Toute chaîne qui nomme un chantier caché → « nicht verfügbar », à toute profondeur (objets simples ; les clés restent). */
export function ohneVerborgeneTief(x, L) {
  if (!aktiv(L)) return x;
  const geh = (w) => {
    if (typeof w === "string") return verbirgt(w, L) ? NICHT_VERFUEGBAR : w;
    if (Array.isArray(w)) return w.map(geh);
    if (w && typeof w === "object" && [Object.prototype, null].includes(Object.getPrototypeOf(w))) return Object.fromEntries(Object.entries(w).map(([k, v]) => [k, geh(v)]));
    return w;
  };
  return geh(x);
}
/** Une liste de verdicts : les chantiers cachés n'y figurent pas ; les autres par `einzeln` (verdiktFuerLeser) avec les noms cachés. */
export function liste(l, L, einzeln) {
  if (!Array.isArray(l)) return [];
  const L2 = mitVerborgenen(L, l);
  return l.filter((v) => !baustelleVerborgen(v && v.baustelle, L2)).map((v) => einzeln(v, L2)).filter(Boolean);
}
const ZUSTAND_RANG = { bereit: 0, zu_bestaetigen: 1, nicht_moeglich: 2 };   // = lage.js ZUSTAND_RANG (recopie)
/** La somme de la Lage recomptée sur les seuls verdicts visibles. */
function summeSichtbar(verdikte, alt) {
  if (!alt || typeof alt !== "object" || !Array.isArray(verdikte)) return alt;
  const z = (x) => verdikte.filter((v) => v.zustand === x).length;
  return { ...alt, schichten: verdikte.length, bereit: z("bereit"), zuBestaetigen: z("zu_bestaetigen"), nichtMoeglich: z("nicht_moeglich"),
    schlimmster: verdikte.reduce((s0, v) => (ZUSTAND_RANG[v.zustand] > ZUSTAND_RANG[s0] ? v.zustand : s0), verdikte.length ? "bereit" : "zu_bestaetigen") };
}
/** Premier passage d'une forme d'écran (index présent, droit plan, pas encore de noms cachés) ? */
export const erster = (L, x) => aktiv(L) && !(L.verborgen instanceof Set) && !!x && !!(L.darf && L.darf.plan);
const verdikteIn = (l) => (Array.isArray(l) ? l.flatMap((x) => (x && Array.isArray(x.verdikte) ? x.verdikte : [])) : []);
export function planSicht(d, L, roh) { const L2 = mitVerborgenen(L, d.zeilen); return ohneVerborgeneTief(roh({ ...d, zeilen: (d.zeilen || []).filter((z) => !baustelleVerborgen(z && z.baustelle, L2)) }, L2), L2); }
/** Doppelbelegung : la personne reste sur le chantier visible ; l'autre côté = « nicht verfügbar », sans heure ni phrase. */
export function doppeltSicht(d, L, roh) {
  const L2 = mitVerborgenen(L, (d.faelle || []).flatMap((f) => [...(f && Array.isArray(f.baustellen) ? f.baustellen : []), ...(f && Array.isArray(f.verdikte) ? f.verdikte : [])]));
  const fall = (f) => (f && Array.isArray(f.baustellen) && f.baustellen.some((b) => baustelleVerborgen(b, L2))
    ? { ...f, baustellen: f.baustellen.map((b) => (baustelleVerborgen(b, L2) ? NICHT_VERFUEGBAR : b)), zeit: "", satz: NICHT_VERFUEGBAR } : f);
  return ohneVerborgeneTief(roh({ ...d, faelle: (d.faelle || []).map(fall) }, L2), L2);
}
export function vergleichSicht(r, L, roh) { const L2 = mitVerborgenen(L, verdikteIn(r.varianten)); return ohneVerborgeneTief(roh(r, L2), L2); }
export function kriseSicht(k, L, roh) { const L2 = mitVerborgenen(L, verdikteIn(Object.values(k.plaene || {}))); return ohneVerborgeneTief(roh(k, L2), L2); }
/** Lage : verdicts cachés hors liste, somme recomptée, textes nettoyés. */
export function lageSicht(lage, L, roh) {
  const L2 = mitVerborgenen(L, [...(Array.isArray(lage.verdikte) ? lage.verdikte : []), ...(lage.buero && Array.isArray(lage.buero.verdikte) ? lage.buero.verdikte : [])]);
  const out = roh(lage, L2);
  return ohneVerborgeneTief({ ...out, summe: summeSichtbar(out.verdikte, out.summe) }, L2);
}

export function _baustellenLeeren1220() { ZUSTAND = null; FUER = null; GELESEN_UM = 0; LAEUFT = null; VERSION = 0; }
export const BAUSTELLE_OFFEN = OFFEN;
export const PORTE = Object.freeze({ mit: (L) => mitBaustellen1220(L), stand: baustellenStand1220, aktiv, verbirgt, verborgen: baustelleVerborgen, nichtVerfuegbar, liste, erster,
  planSicht, doppeltSicht, vergleichSicht, kriseSicht, lageSicht, NICHT_VERFUEGBAR });
baustellenPorteSetzen(PORTE);
