// Carte des interrupteurs non lue (app_config en 503) : « ln:auf_kommando » allumé ne retenait plus rien, des Leistungsnachweise et Checklisten
// naissaient seuls à l'ouverture. Non lu n'est pas éteint : le passage automatique n'écrit rien et se rejoue ; le clic d'une personne passe.
// Monde inventé, porte doublée : rien ne sort du banc.
import { describe, it, expect, beforeEach, vi } from "vitest";
const F = vi.hoisted(() => ({ karte: null, laeuft: true, nachWarten: null }));
vi.mock("../../../data/backendFlag.js", async (echt) => ({ ...(await echt()),
  schalterAn: (k) => !!F.karte && F.karte[k] === "an", readFromKarte: () => F.karte || {},
  karteFehlt: () => F.laeuft && !F.karte, konfigWarten: async () => { if (F.nachWarten) F.karte = F.nachWarten; } }));
vi.mock("../../storage.js", async (echt) => ({ ...(await echt()), DEMO: false, istTeamModus: () => true, sGetViele: async () => ({}), sKopf: async () => null }));
vi.mock("../../rechte.js", async (echt) => ({ ...(await echt()), rechteGeladen: () => true }));
const { planFolgenAufGeraet, planFolgerAufKommando, planAnlassBleibt } = await import("../planFolger.js");
const { nachfuehrenAufKommandoAn } = await import("../nachfuehrenAufKommando.js");
const { demoData } = await import("../../demoData.js");
const data = { ...demoData(), anwesen: null, antraege: null };
const gang = async (mehr = {}) => { const rufe = []; const r = await planFolgenAufGeraet(data, { wer: "master|x", kopf: async () => null, lager: null, darf: () => true, rechteFrist: 0,
  ablage: { nachfuehren: async (a) => { rufe.push(a); return { art: "unveraendert", dokument: null }; } }, ...mehr }); return { r, rufe }; };
beforeEach(() => { F.karte = null; F.laeuft = true; F.nachWarten = null; });

describe("carte des interrupteurs non lue", () => {
  it("le passage automatique ne touche pas la porte, et l'anlass « plan » reste pour le suivant", async () => {
    const { r, rufe } = await gang({ anlass: "plan" });
    expect(rufe).toEqual([]); expect(r.schalterNichtGelesen).toBe(true); expect(planAnlassBleibt("plan", r)).toBe(true);
  });
  it("« auf Kommando » vaut tant qu'on ne sait pas : ni naissance ni nouvelle version seule", async () => {
    expect(await planFolgerAufKommando()).toBe(true); expect(nachfuehrenAufKommandoAn()).toBe(true);
  });
  it("la carte arrive pendant l'attente : le passage se fait, avec ses vraies clés", async () => {
    F.nachWarten = { "ln:auf_kommando": "an" };
    const { r, rufe } = await gang(); expect(r.schalterNichtGelesen).toBeUndefined(); expect(rufe.length).toBeGreaterThan(0); expect(rufe.every((a) => a.keineGeburt === true)).toBe(true);
  });
  it("carte lue, clé éteinte : comme avant, la porte peut faire naître", async () => {
    F.karte = {}; const { rufe } = await gang();
    expect(await planFolgerAufKommando()).toBe(false); expect(nachfuehrenAufKommandoAn()).toBe(false); expect(rufe.some((a) => !a.keineGeburt)).toBe(true);
  });
  it("app_config a répondu sans carte (aucune ligne read_from) : tout vaut AUS, la porte peut faire naître", async () => { F.laeuft = false; const { r } = await gang(); expect(r.schalterNichtGelesen).toBeUndefined(); });
  it("aucune lecture lancée (démo, banc) : comme avant", async () => { F.laeuft = false; expect(await planFolgerAufKommando()).toBe(false); });
  it("le clic d'une personne n'est pas retenu", async () => { const { r } = await gang({ freigabe: new Set(["k1"]) }); expect(r.schalterNichtGelesen).toBeUndefined(); });
});
