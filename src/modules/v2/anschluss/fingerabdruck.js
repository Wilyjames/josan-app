// ============================================================
//  V2 · ANSCHLUSS · fingerabdruck.js — la VERSION lue d'une source (concept 16.4, 16.8).
//  Une source qui porte sa version (updated_at, gelesen_am, tampon du serveur) la garde ; sinon la version est
//  l'empreinte de son contenu : JSON aux clés triées, FNV-1a 64 bits (kern). Même contenu → même version, quel que
//  soit l'ordre des clés ; « nicht gelesen » → version null (jamais l'empreinte d'un vide).
//  PUR : importe seulement le kern.
// ============================================================
import { fnv64 } from "../kern/verdikt.js";

export function stabilesJson(x) {
  if (x === undefined) return "null";
  if (x === null || typeof x !== "object") return JSON.stringify(x) ?? "null";
  if (Array.isArray(x)) return `[${x.map(stabilesJson).join(",")}]`;
  return `{${Object.keys(x).filter((k) => x[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${stabilesJson(x[k])}`).join(",")}}`;
}

/** Empreinte « fp-<16 hex> » ; null/undefined → null. */
export const fingerabdruck = (daten) => (daten == null ? null : `fp-${fnv64(stabilesJson(daten))}`);
