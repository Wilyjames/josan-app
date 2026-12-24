// ============================================================
//  REPRISE 17.12.2026 (C8) — ADAPT-JUMEAU-2, constat « 8 ids du catalogue tiré du code dépassent 40 caractères » : la
//  limite du moteur serveur est ^[a-z0-9_]{2,40}$ (32 fonctions, 23 contraintes, en prod). Plutôt qu'élargir le moteur,
//  chaque id de plus de 40 caractères reçoit un id MOTEUR court, déterministe, aux deux seules portes où le catalogue entre :
//  src/lib/zwilling/katalogTor.js (client) et scripts/adapt-jumeau-1216/katalog-sql.mjs (serveur, jumeau_katalog_1216).
//  Clé : celle du jumeau (concept:jumeau_ablaeufe_1216) — AUS, le catalogue tiré du code n'est lu par personne.
//  id ≤ 40 : lui-même (les 327 autres ne changent pas). id > 40 : ses 31 premiers caractères (sans « _ » final) + « _ » +
//  l'empreinte FNV-1a 32 bits de l'id entier (8 hexa) → ≤ 40 caractères, ^[a-z0-9_]{2,40}$, stable d'une machine à l'autre.
//  Pur, sans import, ne lève jamais.
// ============================================================
export const MOTOR_ID_MAX = 40;

function fnv1a(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, "0");
}

/** L'id moteur d'un Ablauf (≤ 40 caractères). */
export function motorId(id) {
  const s = id == null ? "" : String(id).trim();
  if (s.length <= MOTOR_ID_MAX) return s;
  return `${s.slice(0, 31).replace(/_+$/, "")}_${fnv1a(s)}`;
}

/** L'id d'un Ablauf du catalogue comme id de MODÈLE d'un dossier (^[a-z0-9_]{2,40}$) : c'est lui que porte un Ablauf démarré à la main (« + Neu »). */
export function modellId(id) {
  return motorId(String(id == null ? "" : id).trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, ""));
}

/** « ablauf#nr » (ou « ablauf ») → la même chose avec l'id moteur. */
export function motorSchritt(v) {
  if (typeof v !== "string") return v;
  const i = v.indexOf("#");
  return i < 0 ? motorId(v) : `${motorId(v.slice(0, i))}${v.slice(i)}`;
}

/** Le catalogue (ablaeufeV2_1216.gen.json) avec les ids moteur : chaque chaîne égale à un id long, ou « id long#… », est
 *  remplacée ; chaque Ablauf renommé garde `code_id` (l'id du code). Aucun id long → le MÊME objet. */
export function motorKatalog(kat) {
  try {
    const lang = new Set((kat && Array.isArray(kat.ablaeufe) ? kat.ablaeufe : []).map((a) => String(a && a.id || "")).filter((x) => x.length > MOTOR_ID_MAX));
    if (!lang.size) return kat;
    const map = (v) => {
      if (typeof v === "string") { const i = v.indexOf("#"); const k = i < 0 ? v : v.slice(0, i); return lang.has(k) ? motorSchritt(v) : v; }
      if (Array.isArray(v)) return v.map(map);
      if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, map(x)]));
      return v;
    };
    const out = map(kat);
    out.ablaeufe = out.ablaeufe.map((a, i) => (lang.has(String(kat.ablaeufe[i].id)) ? { ...a, code_id: kat.ablaeufe[i].id } : a));
    return out;
  } catch { return kat; }
}
