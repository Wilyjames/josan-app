// ============================================================
//  NUIT 1121 (M8.lnw) — LA DEMANDE EST SERVIE QUAND LE NACHWEIS EST LÀ.
//
//  `erledigen` n'a que des appelants du côté Disposition (ln/hooks.js) : le
//  dépôt du MITARBEITER (`lnRepository.einreichen`) ne refermait rien, et sa
//  carte « Leistungsnachweis angefordert · offen » restait dans ses Anträge
//  après qu'il avait livré. Il ne peut pas écrire ce magasin (il n'en lit que
//  SA part, et la porte est `ln_anforderung`) : c'est donc sa LECTURE qui
//  sait qu'il a livré. Rien n'est écrit, le statut du magasin ne bouge pas.
//
//  Servie = un Nachweis de CETTE box (`<key>|<jour>` dans state:ln), avec une
//  pièce ou une saisie digitale, non refusé, déposé APRÈS la demande — ou
//  après sa dernière relance : une pièce d'avant est celle que la Disposition
//  avait sous les yeux en réclamant, et un refus rouvre la carte.
//
//  PUR, sans import : le LN-Buch de la Dokumentation (buecher/ln.js) lit la même règle.
// ============================================================
export function lnAnfrageErfuellt(anfrage, lnState) {
  const a = anfrage, ln = lnState;
  if (!a || !a.key || !ln || typeof ln !== "object") return false;
  const seit = Date.parse(a.letzteMahnung || a.createdAt || "");
  if (!Number.isFinite(seit)) return false;
  const prefix = a.key + "|";
  return Object.keys(ln).some((k) => {
    if (!k.startsWith(prefix) || !/^\d+$/.test(k.slice(prefix.length))) return false;
    const r = ln[k];
    if (!r || typeof r !== "object" || r.st === "abgelehnt") return false;
    if (!(r.fileId || (Array.isArray(r.dateien) && r.dateien.length) || r.st === "digital")) return false;
    return Date.parse(r.ts || "") > seit;
  });
}
