// Z5 (23.12.2026, ketten:ersatz_plan_senden_1223) — le remplaçant reçoit son plan depuis la Ersatzkette. DONNÉES INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { ersatzAntwort, ersatzEinsaetze, ersatzPlanSenden, ersatzPlanSendenAn, ersatzSendeLage, ERSATZ_PLAN_SENDEN } from "../ersatzPlanSenden1223.js";
import ErsatzPlanSenden from "../components/ErsatzPlanSenden1223.jsx";
import ErsatzVorbereiten from "../components/ErsatzVorbereiten.jsx";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { wKey } from "../../bestaetigung/logic.js";

const TAG = "21.12-27.12.26", HEUTE = "2026-12-24";
const zelle = (gemeldet, maId) => ({ gemeldet, maId, funktion: "100 SI" });
const woche = (dazu = {}) => ({ tag: TAG, monday: "2026-12-21", blocks: [{ titles: ["", "", "", "Musterstadt"], days: [{}, {}, {}, { sid: "s1", zeit: "07:00-15:00" }],
  pers: [{ perDay: [null, null, null, zelle("Ida Muster", "ma-ida")] }, { perDay: [null, null, null, zelle("Bernd Beispiel", "ma-bernd")] }] }], ...dazu });
const kette = (staende = {}, dazu = {}) => ({ id: "k1", kontext: { weekTag: TAG, block: 0, tag: 3, pi: 0, ersatz: "Ida Muster" },
  schritte: [{ code: "plan_ersetzen", stand: staende.plan || "erledigt" }, { code: "bestaetigung_anfordern", stand: staende.frage || "zu_genehmigen" }], ...dazu });
const lage = (x = {}) => ersatzSendeLage({ kette: kette(), woche: woche(), waState: {}, heute: HEUTE, ...x });
const STAMM = { mitarbeiter: [{ id: "ma-ida", name: "Ida Muster" }, { id: "ma-bernd", name: "Bernd Beispiel" }] };
afterEach(() => _readFromFuerBank(null));

describe("quand la chaîne propose d'envoyer le plan", () => {
  it("inscrit au plan, pas encore envoyé : oui, avec son nom", () => { expect(lage()).toEqual({ name: "Ida Muster", zweiGleiche: false }); });
  it("déjà envoyé, pas encore inscrit, déjà demandé, chaîne arrêtée, autre semaine : rien", () => {
    expect(lage({ waState: { [wKey(TAG, "Ida Muster")]: "2026-12-23T10:00:00.000Z" } })).toBe(null);
    expect(lage({ kette: kette({ plan: "zu_genehmigen" }) })).toBe(null);
    expect(lage({ kette: kette({ frage: "erledigt" }) })).toBe(null);
    expect(lage({ kette: kette({}, { abgebrochen: { am: "x" } }) })).toBe(null);
    expect(lage({ woche: woche({ tag: "28.12-03.01.27" }) })).toBe(null);
    expect(lage({ waState: null })).toBe(null);
  });
  it("une étape qui a échoué ou attend encore reste concernée", () => { expect(lage({ kette: kette({ frage: "blockiert" }) })).not.toBe(null); });
  it("deux personnes du même nom : aucun envoi d'ici", async () => {
    const w = woche(); w.blocks[0].pers[1].perDay[3] = zelle("Ida Muster", "ma-ida-2");
    expect(ersatzEinsaetze(w, "Ida Muster")).toBe(null); expect(lage({ woche: w }).zweiGleiche).toBe(true);
    let n = 0; expect(await ersatzPlanSenden({ name: "Ida Muster", week: w, senden: () => { n += 1; return true; } })).toBe(false); expect(n).toBe(0);
    expect(renderToStaticMarkup(createElement(ErsatzPlanSenden, { lage: { name: "Ida Muster", zweiGleiche: true }, senden: {} }))).not.toContain("<button");
  });
});

describe("l'envoi : celui de la maison, pour elle seule", () => {
  const envoi = async (bestaetigen) => {
    const raus = { fragen: [], msgs: [], wa: {}, glocken: [], kopie: [] };
    const r = await ersatzPlanSenden({ name: "Ida Muster", week: woche(), wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [woche()], waState: {}, toast: () => {},
      antraege: [], freigaben: {}, statusMap: new Map(), bestaetigen: (f) => { raus.fragen.push(f.details); return bestaetigen; },
      setMsgs: (f) => { raus.msgs = f([]); return true; }, setWaState: (f) => { raus.wa = f({}); return true; }, setWaOhne: async (f) => { f({}); return true; },
      meldeAlle: async (l) => { raus.glocken.push(...l); }, kopieSchreiben: async (tag, namen) => { raus.kopie.push(...namen); } });
    return { r, ...raus };
  };
  it("la boîte la nomme ; Mitteilung, cloche et copie vont à elle, à personne d'autre", async () => {
    const x = await envoi(true);
    expect(x.r).toBe(true); expect(x.fragen).toEqual(["Ida Muster"]);
    expect(x.msgs.map((m) => m.maId)).toEqual(["ma-ida"]); expect(x.kopie).toEqual(["Ida Muster"]);
    expect(x.glocken.map((g) => g.an)).toEqual(["ma:ma-ida"]);
    expect(Object.keys(x.wa).some((k) => k.includes("bernd"))).toBe(false); expect(x.wa[wKey(TAG, "Ida Muster")]).toBeTruthy();
  });
  it("« Abbrechen » : rien ne part", async () => { const x = await envoi(false); expect([x.r, x.msgs, x.glocken, x.wa]).toEqual([false, [], [], {}]); });
});

describe("l'écran", () => {
  it("clé éteinte, autre valeur : AUS ; « an » : AN", () => {
    for (const v of [undefined, "aus", "ja"]) { _readFromFuerBank({ [ERSATZ_PLAN_SENDEN]: v }); expect(ersatzPlanSendenAn()).toBe(false); }
    _readFromFuerBank({ [ERSATZ_PLAN_SENDEN]: "an" }); expect(ersatzPlanSendenAn()).toBe(true);
  });
  it("prend la place de « Als Nächstes » d'A1 ; sans lui, l'écran d'hier", () => {
    const p = { kontext: { ersatz: "Ida Muster" }, vorschau: { schritte: [] }, kandidaten: null, onStart() {} };
    const mit = renderToStaticMarkup(createElement(ErsatzVorbereiten, { ...p, weiter: createElement(ErsatzPlanSenden, { lage: lage(), senden: {} }) }));
    expect(mit).toContain("kette.ersatz-plan-senden"); expect(mit).toContain("Plan senden an Ida Muster"); expect(mit).not.toContain("kette.weiter");
    expect(renderToStaticMarkup(createElement(ErsatzVorbereiten, { ...p, weiter: null }))).toBe(renderToStaticMarkup(createElement(ErsatzVorbereiten, p)));
  });
  it("la réponse de la personne se lit dans l'état du plan", () => {
    expect(ersatzAntwort(kette(), new Map([[`${TAG}_0_3_0`, { st: "bestaetigt" }]]))).toBe("bestaetigt");
    expect(ersatzAntwort(kette(), new Map())).toBe(""); expect(ersatzAntwort(kette(), null)).toBe("");
  });
  it("App.jsx ne donne l'envoi qu'à qui écrit le plan", () => {
    expect(readFileSync("src/legacy/App.jsx", "utf8")).toContain("senden={nurLesen?null:{wi,hinweise,");
  });
});
