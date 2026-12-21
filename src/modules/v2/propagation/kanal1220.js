// ============================================================
//  V2 · PROPAGATION · kanal1220.js (compte 3, lot 19, 20.12.2026) — §10.2, §16.5 : LE MÊME PÉRIMÈTRE PARTOUT.
//  Clé concept:v2_sicht_kanal_1220 (AUS par défaut ; AUS = le MÊME objet, rien n'est calculé). À allumer AVEC
//  concept:v2_sicht_baustelle_1220 (lot 18), qui pose l'index des chantiers visibles sur le lecteur (`leser.baustellen`, Map).
//  Décision du Chef (20.12, 21:22Z) : un chantier que l'utilisateur n'a pas le droit de voir → seulement « nicht verfügbar », sans
//  nom de chantier, sans personne, sans motif ni horaire — écrans, exports, historique, assistant. Les écrans passent déjà par
//  anschluss/sicht.js (lot 18) ; ici la règle des AUTRES canaux : export, historique (« verlauf »), assistant. Une seule fonction.
//  PUR : aucune lecture, aucune écriture ; une feuille de lib (schalterKarte).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
// --- concept:v2_sicht_kanal_1220 (§10.2, §16.5 ; décision du Chef 20.12, 21:22Z) ---------------------------------------------------
// Le MÊME périmètre par chantier PARTOUT : vue, export, historique (« verlauf »), assistant. Le lecteur porte `baustellen` (Map des
// chantiers visibles, posée par anschluss/baustelleSicht1220.js sous concept:v2_sicht_baustelle_1220). Clé AUS, ou lecteur sans index :
// le MÊME objet, rien n'est calculé. AN : une ligne (objet) d'un chantier caché ne sort pas ; tout texte qui le nomme → « nicht verfügbar ».
export const V2_SICHT_KANAL = "concept:v2_sicht_kanal_1220";
export const v2SichtKanalAn = () => { try { return schalterAn(V2_SICHT_KANAL) === true; } catch { return false; } };
export const KANAELE = Object.freeze(["ansicht", "export", "assistent"]);
/** Les canaux de fuerKanal : AUS, les trois d'hier ; AN, + « verlauf » (l'historique) sous la MÊME règle. */
export const kanalErlaubt = (kanal) => KANAELE.includes(kanal) || (kanal === "verlauf" && v2SichtKanalAn());
export const NICHT_VERFUEGBAR = "nicht verfügbar";
const WORT = /[\p{L}\p{N}]/u;
const BAUSTELLE_IM_TEXT = /Baustelle ([^·(),]+?) ·/gu;   // la forme écrite par anschluss/dossierOhneId1220.js
const ORT_FELDER = ["objekt", "ort", "titel"];
function nenntWort(k, n) {
  for (let i = k.indexOf(n); i >= 0; i = k.indexOf(n, i + 1)) {
    const vor = i > 0 ? k[i - 1] : ""; const nach = k[i + n.length] || "";
    if (!(vor && WORT.test(vor)) && !(nach && WORT.test(nach))) return true;
  }
  return false;
}
/** Une charge (ligne d'export, entrée d'historique, réponse de l'assistant) telle que ce lecteur peut la recevoir par `kanal`. */
export function kanalSicht(x, leser, kanal = "export") {
  if (!(leser && leser.baustellen instanceof Map) || !v2SichtKanalAn()) return x;
  if (![...KANAELE, "verlauf"].includes(kanal)) return null;
  const bm = leser.baustellen;
  const versteckt = (b) => { const k = txt(b).toLowerCase(); return !!k && k !== "—" && !bm.has(k); };
  const namen = new Set();
  const sammle = (w) => {   // les chantiers cachés NOMMÉS dans la charge (champ `baustelle`, liste `baustellen`)
    if (Array.isArray(w)) { for (const e of w) sammle(e); return; }
    if (!w || typeof w !== "object") return;
    for (const b of [w.baustelle, ...(Array.isArray(w.baustellen) ? w.baustellen : [])]) if (typeof b === "string" && versteckt(b)) namen.add(txt(b).toLowerCase());
    for (const v of Object.values(w)) if (v && typeof v === "object") sammle(v);
  };
  sammle(x);
  const textVersteckt = (s) => {
    for (const m of s.matchAll(BAUSTELLE_IM_TEXT)) if (versteckt(m[1])) return true;
    const k = s.toLowerCase(); for (const n of namen) if (nenntWort(k, n)) return true;
    return false;
  };
  const zeileVersteckt = (e) => !!e && typeof e === "object" && !Array.isArray(e)
    && (versteckt(e.baustelle) || ORT_FELDER.some((f) => typeof e[f] === "string" && textVersteckt(e[f])));
  const geh = (w) => {
    if (typeof w === "string") return textVersteckt(w) ? NICHT_VERFUEGBAR : w;
    if (Array.isArray(w)) return w.filter((e) => !zeileVersteckt(e)).map(geh);
    if (w && typeof w === "object" && [Object.prototype, null].includes(Object.getPrototypeOf(w))) {
      if (versteckt(w.baustelle)) return { baustelle: "", text: NICHT_VERFUEGBAR, verborgen: true };   // une ligne seule d'un chantier caché
      return Object.fromEntries(Object.entries(w).map(([k, v]) => [k, geh(v)]));
    }
    return w;
  };
  return geh(x);
}
