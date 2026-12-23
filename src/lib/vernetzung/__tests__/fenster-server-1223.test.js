// C2-PLAFONDS lot 4 (23.12.2026) — l'app après un Ja : elle demande au serveur, ne marque jamais « fait » sur un refus, et ne lance rien d'elle-même (plafond 1).
import { it, expect, afterEach, beforeAll, vi } from "vitest";
vi.mock("../../../modules/zwillingZustand/n3Emittenten1213.js", async (o) => ({ ...(await o()), n3Emittieren: vi.fn() }));
import { _bancPorteSetzen } from "../fensterServer1223.js";
import { n3Emittieren } from "../../../modules/zwillingZustand/n3Emittenten1213.js";
import { gesteVon, gesteDeckel, _bancGestenLeeren } from "../gesten.js";
import { wirkungKarteSetzen, ausloeserAlle } from "../lauf.js";
import { DOMAENE } from "../wirkung/index.js";
const BAU = "st.baustelleArchiv", FADEN = "km.mitteilungen.fadenArchivieren.fadenArchivieren";
beforeAll(() => { wirkungKarteSetzen(() => true); _bancGestenLeeren(); for (const d of Object.values(DOMAENE)) d.registrieren(); });
afterEach(() => { _bancPorteSetzen(null); vi.clearAllMocks(); });
it("les deux gestes : plafond 1 et aucun déclencheur dans l'app, mais une porte et un retour", () => {
  for (const id of [BAU, FADEN]) { const g = gesteVon(id); expect(gesteDeckel(g)).toBe(1); expect(typeof g.ausfuehren).toBe("function"); expect(typeof g.rueckgaengig).toBe("function"); expect(ausloeserAlle().filter((x) => x.geste === id)).toEqual([]); }
});
it("Ja : le brouillon exact part ; chaque Baustelle archivée annonce sa fin, sans son nom", async () => {
  const rufe = []; _bancPorteSetzen(async (n, a) => { rufe.push([n, a]); return { data: { anzahl: 2, baustellen: ["Alt Eins", "Alt Zwei"], auftrag: "x" } }; });
  const e = { baustellen: ["Alt Eins", "Alt Zwei"], anzahl: 2 };
  expect((await gesteVon(BAU).ausfuehren(e)).anzahl).toBe(2); expect(rufe).toEqual([["zwilling_fenster_schritt", { p_geste: BAU, p_entwurf: e }]]);
  expect(n3Emittieren).toHaveBeenCalledTimes(2); expect(JSON.stringify(n3Emittieren.mock.calls)).not.toMatch(/Alt/);
  await gesteVon(BAU).rueckgaengig(e, {}, { auftrag: "x" }); expect(rufe[1]).toEqual(["zwilling_fenster_zurueck", { p_auftrag: "x" }]);
});
it("refus, réponse vide : une erreur, aucune annonce", async () => {
  _bancPorteSetzen(async () => ({ error: { message: "Dein Profil darf keine Baustelle archivieren" } })); await expect(gesteVon(BAU).ausfuehren({})).rejects.toThrow(/darf keine/);
  _bancPorteSetzen(async () => ({ data: null })); await expect(gesteVon(FADEN).ausfuehren({})).rejects.toThrow(/Keine Antwort/); expect(n3Emittieren).not.toHaveBeenCalled();
});
