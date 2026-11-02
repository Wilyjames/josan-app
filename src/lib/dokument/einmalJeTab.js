// ============================================================
//  R3.4 (27.10.2026) — UNE TENTATIVE PAR ONGLET.
//  Staging (compte Sakra) : chaque ouverture du LN de ECRAN-TEST KW45
//  rejouait `dokument_setzen` (« geöffnet », MaDokument.jsx), qui tombait en
//  statement timeout — et l'effet, dont une dépendance (`person`) change
//  d'identité à chaque rendu, le rejouait à chaque rendu. Un constat ne se
//  tente qu'UNE fois par onglet : réussi, il est idempotent côté porte ;
//  refusé, il ne bat pas.
// ============================================================
const versucht = new Set();

/** `true` la première fois que `schluessel` est vu dans cet onglet, puis `false`. */
export function einmalJeTab(schluessel) {
  const k = String(schluessel || "");
  if (!k || versucht.has(k)) return false;
  versucht.add(k);
  return true;
}

/** Pour les bancs. */
export function _einmalJeTabVergessen() { versucht.clear(); }
