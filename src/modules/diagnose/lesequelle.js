// ============================================================
//  M1.ba-08 · 11.11.2026 — LE LESE-UMSCHALTER DIT CE QUI VAUT (Audit K4 G29 = 30 #1, #2, #11).
//
//  #2 : l'écran lisait `(rfMap[d] || "kv") !== "tables"` : une valeur absente
//  ou « dual » s'affichait « ✓ KV ». Or la planung lit « tables » quand rien
//  n'est posé (planung.js, TEAM_STANDARD) et « dual » est un mode à part.
//  Ici, la MÊME règle que les lecteurs : planung → sa valeur si connue, sinon
//  « tables » ; les autres domaines → « tables » seulement si posé (backendFuer).
//  #1 : « Zurück auf KV = sofortiger Rollback » est faux quand `<domaine>:kv`
//  vaut « aus » : la copie KV n'est plus écrite depuis l'arrêt — revenir sur
//  KV montrerait à toute l'équipe un état PÉRIMÉ. Le retour se dit et se
//  confirme.
// ============================================================
export const PLANUNG_STANDARD = "tables";   // = TEAM_STANDARD de src/data/repositories/planung.js

export function wirksameLesequelle(rfMap, domain) {
  const w = rfMap ? rfMap[domain] : undefined;
  if (domain === "planung") return w === "kv" || w === "dual" || w === "tables" ? w : PLANUNG_STANDARD;
  return w === "tables" ? "tables" : "kv";
}

/** La copie KV du domaine n'est plus écrite (`<domaine>:kv = aus`) : le KV est périmé. */
export function kvKopieAus(rfMap, domain) {
  return !!rfMap && rfMap[domain + ":kv"] === "aus";
}

/** Ce que dit la ligne : la valeur posée, ou « Standard » quand rien n'est posé. */
export function lesequelleHinweis(rfMap, domain) {
  const gesetzt = rfMap && Object.prototype.hasOwnProperty.call(rfMap, domain) && rfMap[domain] != null && rfMap[domain] !== "";
  const w = wirksameLesequelle(rfMap, domain);
  const teile = [gesetzt ? `wirksam: ${w}` : `nicht gesetzt — wirksam: ${w} (Standard)`];
  if (kvKopieAus(rfMap, domain)) teile.push("KV-Kopie aus — KV wäre veraltet");
  return teile.join(" · ");
}
