// C2-PS-INNEN-W2 · 22.12.2026 — l'accroche dans l'hôte : AUS = la sortie d'hier à l'octet ; AN = la même sortie, plus le bâtiment du lieu.
import { describe, it, expect } from "vitest";
import { innenLesen, INNEN_SCHALTER } from "../innen.js";
import { innenW2Modell1222, W2_MODELLE, mitSchichtende } from "../innenW2Modell1222.js";
import { neuVon, signalVon } from "../../../signale1216/signalPlan.js";
import { INNEN_MODELL_SCHALTER } from "../../../../lib/planspielInnenModell1222.js";

const quellen = { mitarbeiter: [{ id: "m1", name: "Anna Muster" }], baustellen: [{ id: "bs1", name: "BS Nord" }], schichten: [],
  fahrzeuge: [], leitstand: { anfragen: [{ id: "a1", maId: "m1", status: "eingereicht", createdAt: "2026-12-21T08:00:00Z" }], rueckzahlungen: [], belegverluste: [], tankbelegPapierkorb: [] },
  unterkuenfte: [{ id: "u1", name: "Haus Eins", plaetze: 2, belegungen: [] }], fahrgemeinschaften: [], vorschlaege: [], probleme: [] };
const mit = (an, jeLaden = async (_d, b) => b) => ({ profil: "chefin", heute: "2026-12-22", quellen, jeLaden, an: (k) => (k === INNEN_MODELL_SCHALTER ? an : Object.values(INNEN_SCHALTER).includes(k) || k === "planspiel:innen_motor_1218") });

describe("innenW2Modell1222", () => {
  for (const d of Object.keys(W2_MODELLE)) it(`${d} : AUS sans champ de plus ; AN la même sortie et ses pièces`, async () => {
    const aus = await innenLesen({ domaene: d }, mit(false)), an = await innenLesen({ domaene: d }, mit(true));
    expect(aus.art).toBe("innen"); expect(aus.modell).not.toHaveProperty("modell1222");
    const { modell1222, ...rest } = an.modell; expect(JSON.stringify({ ...an, modell: rest })).toBe(JSON.stringify(aus));
    expect(modell1222).toMatchObject({ domaene: d, achse: { art: "fluss" } }); const da = (art) => new Set(modell1222.inhalte.filter((x) => x.art === art).map((x) => x.name)), alt = aus.modell;   // tout ce qui y était y est encore ; les contenus d'aujourd'hui (heute.js) s'y ajoutent
    expect(alt.ablaeufe.map((x) => x.name || x.titel).filter((n) => !da("ablauf").has(n))).toEqual([]); expect(alt.gesten.map((x) => x.name || x.titel).filter((n) => !da("geste").has(n))).toEqual([]);
    const heute = (x) => (signalVon(x.code) || neuVon(`regel:${x.code}`) || neuVon(`glocke:${x.code}`) || {}).name;
    expect(alt.signale.filter((x) => !da("signal").has(x.name || x.titel) && !da("signal").has(heute(x))).map((x) => x.code)).toEqual([]);
  });
  it("la fin et les heures viennent de « 06:00–14:30 », la nuit passe minuit, sans la pause ; sans fin écrite rien n'est inventé", () => {
    const weeks = [{ monday: "2026-12-21", blocks: [{ titles: [], days: [{ uhrzeit: "06:00–14:30" }, { uhrzeit: "22:00-06:00" }, { uhrzeit: "07:00" }] }] }], schichten = [0, 1, 2].map((i) => ({ ma: "m1", datum: `2026-12-2${1 + i}`, von: "x", bis: null, kasten: 0 }));
    expect(mitSchichtende({ weeks, schichten }).schichten.map((s) => [s.bis, s.stunden])).toEqual([["14:30", 8], ["06:00", 7.5], [null, undefined]]);
    const q = { schichten }; expect(mitSchichtende(q)).toBe(q); expect(schichten[0].bis).toBe(null);
  });
  it("AUS, autre lieu, refus, sources qui jettent : le modèle reçu lui-même", async () => {
    const m = { a: 1 }, o = { an: () => true, rechte: ["fuel"], profil: "chefin", heute: "2026-12-22" };
    expect(await innenW2Modell1222({ domaene: "kraftstoff" }, m, {}, { ...o, an: () => false })).toBe(m); expect(await innenW2Modell1222({ domaene: "qm" }, m, {}, o)).toBe(m);
    const nein = { verweigert: true }; expect(await innenW2Modell1222({ domaene: "kraftstoff" }, nein, {}, o)).toBe(nein);
    expect(await innenW2Modell1222({ domaene: "kraftstoff" }, m, {}, { ...o, rechte: [] })).toBe(m);
    expect(await innenW2Modell1222({ domaene: "kraftstoff" }, m, { get leitstand() { throw new Error("x"); } }, o)).toBe(m);
  });
});
