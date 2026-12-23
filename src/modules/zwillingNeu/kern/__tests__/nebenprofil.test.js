// Compte à plusieurs profils : le serveur ne sert que le principal ; dans un autre profil du compte, la mesure de l'app fait la liste (jamais un « nicht gelesen » faux).
import { expect, test } from "vitest";
import { standFuer } from "../teile.js";
const stand = { ich: ["master"], gelesenAm: "2026-12-23T17:00:00Z", fakten: [{ id: "kompass:a", regel: "x" }] };
const messung = { gemessen: ["x", "y"], fakten: [{ id: "r1", regel: "x", inhaber: ["chefin"], titel: "T", daten: {} }, { id: "r2", regel: "y", inhaber: ["lohn"], titel: "U", daten: {} }] };
const akteur = { drole: "chefin", droles: ["master", "chefin"] };
test("le profil principal garde la file du serveur", () => expect(standFuer("master", stand, { messung, akteur })).toBe(stand));
test("un autre profil du compte : seulement ses faits à lui", () => { const x = standFuer("chefin", stand, { messung, akteur }); expect(x.ich).toEqual(["chefin"]); expect(x.fakten.map((f) => f.id)).toEqual(["kompass:r1"]); });
test("un profil que le compte n'a pas, ou rien de mesuré : inchangé", () => {
  expect(standFuer("lohn", stand, { messung, akteur })).toBe(stand);
  expect(standFuer("chefin", stand, { messung, akteur: { drole: "chefin", droles: [] } })).toBe(stand);
  expect(standFuer("chefin", stand, { messung: null, akteur })).toBe(stand); expect(standFuer("chefin", null, { messung, akteur })).toBe(null);
});
