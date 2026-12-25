// 25.12.2026 · ZWILLING-SMART-2 — ZwillingHier.jsx : was nach dem Druck stehen bleibt. PUR. `war` : die Dinge des letzten Drucks (null : keiner) ; `da` : was der Schirm jetzt noch zeigt.
/** → { alle : dieselbe Reihenfolge wie beim Druck, Neues dahinter ; weg : keine der gedrückten Sachen steht noch im Schirm } */
export function hierBleibt(war, da) {
  const jetzt = (Array.isArray(da) ? da : []).filter((d) => d && d.id), vorher = war || [], je = new Set(jetzt.map((d) => d.id)), schon = new Set(vorher.map((d) => d.id));
  return { alle: [...vorher, ...jetzt.filter((d) => !schon.has(d.id))], weg: vorher.length > 0 && !vorher.some((d) => je.has(d.id)) };
}
/** Nach einem Druck : zurückgenommen → nichts mehr halten ; etwas getan → alles von diesem Druck ; nichts getan → wie vorher. */
export const hierNach = (war, alle, e) => (e && e.zurueckgenommen ? null : e && Array.isArray(e.getan) && e.getan.length ? alle : war);
