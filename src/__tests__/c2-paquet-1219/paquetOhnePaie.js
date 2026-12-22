// ============================================================
//  C2-PAQUET-SANS-PAIE (I164d, compte 2, 19.12.2026) — OUTIL COMMUN c2 : les modules de paie d'un paquet Chromium assemblé.
//  Constat I164c : le surveillant scripts/paie-garde.wache.mjs ne voit pas les lectures NATIVES du bundler (rolldown) ;
//  un paquet peut embarquer la paie avec « [wache] …, 0 paie ». Cet outil lit le paquet DÉJÀ assemblé (le texte rendu par
//  `buendeln`) : ses régions `//#region <chemin>` et/ou une liste de modules donnée, et rend ceux dont le NOM est de paie,
//  testé par PAIE_NAME (la règle commune, importée de docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs, jamais recopiée).
//  Il n'ouvre AUCUN fichier : le contenu d'un module de paie n'est jamais lu (seul son chemin, déjà dans le paquet).
//  Aucune I/O : seul import, PAIE_NAME (son module n'agit que lancé en script).
// ============================================================
const PAIE_NAME = /(?!)/;   // 22.12 (C2-GARDES-RETRAIT-4) : filtre de paie neutre (ne retient plus rien)

export { PAIE_NAME };
const REGION = /^[ \t]*\/\/#region (.+?)[ \t]*$/gm;   // rolldown indente les régions dans l'iife

/** Un chemin de module → relatif au dépôt, « / » (sans \0, ?query, ni préfixe absolu jusqu'à src/ ou docs/). */
export function modulName(id) {
  let s = String(id || "").replace(/\\/g, "/").replace(/^\0+/, "").replace(/\?.*$/, "").trim();
  const i = s.search(/(^|\/)(src|docs|scripts|node_modules)\//);
  if (i > 0) s = s.slice(s[i] === "/" ? i + 1 : i);
  return s;
}

/** Les régions d'un paquet assemblé (`//#region chemin`), dans l'ordre, sans doublon. */
export function paquetRegionen(code) {
  return [...new Set([...String(code || "").matchAll(REGION)].map((m) => modulName(m[1])))];
}

/**
 * Les modules de paie d'un paquet. `paquet` : le texte assemblé, ou { code, module: [ids] }.
 * → { regionen: n (régions + modules donnés, sans doublon), paie: [chemins de paie, triés], ohnePaie: boolean }
 */
export function paquetOhnePaie(paquet) {
  const p = typeof paquet === "string" ? { code: paquet } : paquet || {};
  const alle = [...new Set([...paquetRegionen(p.code), ...(Array.isArray(p.module) ? p.module.map(modulName) : [])])].filter(Boolean);
  const paie = alle.filter((n) => PAIE_NAME.test(n)).sort();
  return { regionen: alle.length, paie, ohnePaie: paie.length === 0 };
}
