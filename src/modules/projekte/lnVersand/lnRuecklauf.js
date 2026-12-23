// P5-MAIL-LN (23.12.2026) — reprendre un retour signé dans son LN. Un refus de `rueckgabe` ({ refus }) passait pour un succès :
// le retour était marqué « bestätigt » alors que rien n'était rangé. Ici : rangé d'abord, marqué ensuite, sinon l'erreur est levée.
/** La version renvoyée signée : celle de l'envoi auquel on a répondu ; sans envoi connu, la dernière partie. */
export function versionDesRuecklaufs(eingang, dokId, versandLn) {
  const meine = (Array.isArray(versandLn) ? versandLn : []).filter((l) => l && l.dok_id === dokId);
  const treffer = meine.find((l) => eingang.versand_id != null && l.versand_id === eingang.versand_id) || meine[0];
  return treffer ? treffer.version : null;
}
export async function ruecklaufUebernehmen({ eingang, dokId, versandLn, von = null, datei, rueckgabe, erledigen }) {
  const data = await datei(eingang.id);
  if (!data) throw new Error("datei");
  const r = await rueckgabe(dokId, { datei: { name: eingang.anhang_name, data }, version: versionDesRuecklaufs(eingang, dokId, versandLn), von });
  if (!r || r.refus || r.ok === false || !r.dokument) throw Object.assign(new Error("rueckgabe"), { refus: (r && r.refus) || null });
  await erledigen(eingang.id, "bestaetigt", dokId);
  return r;
}
