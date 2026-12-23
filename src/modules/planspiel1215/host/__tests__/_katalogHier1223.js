// 23.12.2026 — LE CATALOGUE DU JOUR DES RÉFÉRENCES : les empreintes AUS des intérieurs (_innenReal1220Ref.json, _signale1220Ref.json) datent du 20.12. ;
// le code a depuis gagné des gestes, que les intérieurs comptent et listent. Chacun est NOMMÉ ici et retiré du catalogue pour la comparaison ;
// un geste de plus qui n'est pas nommé laisse le banc rouge, un nom qui n'est plus au catalogue lève.
//   vi.mock("../../lesen/ablaeufeV2_1216.gen.json", async (orig) => (await import("./_katalogHier1223.js")).katalogHier(await orig()));
export const GESTEN_SEITHER = Object.freeze(["projekte.vertragsdatenSpeichern"]);   // le pas 7 de « Projekt aufsetzen »
export function katalogHier(modul) {
  const kat = modul.default || modul, da = new Set();
  const ablaeufe = kat.ablaeufe.map((a) => ({ ...a, schritte: a.schritte.filter((s) => { const neu = GESTEN_SEITHER.includes(s.gesteId); if (neu) da.add(s.gesteId); return !neu; }) }));
  const fehlt = GESTEN_SEITHER.filter((g) => !da.has(g)); if (fehlt.length) throw new Error(`_katalogHier1223 : ${fehlt.join(", ")} absent du catalogue`);
  return { ...modul, default: { ...kat, ablaeufe } };
}
