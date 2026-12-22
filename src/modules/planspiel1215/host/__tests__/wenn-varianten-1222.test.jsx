// ============================================================
//  PLANSPIEL · WENN-EINS P10 (AU-6.15, audit §8 ; clé planspiel:plan_konzept_1222) — référence « ohne Eingriff », variantes vraiment différentes, pourquoi
//  une variante manque, contraintes, « keine geprüfte Lösung ». Valeurs À LA MAIN sur _wennEinsWelt.js (Nord 16 Std. = SI-1 + SA-1 ; Süd SI-2 + SA-2 ;
//  Ost 8 Std. = SI-3 ; SA-3 est libre cette nuit ; aucun SI n'est libre).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import * as M from "../wennEinsModell1222.js";
import * as V from "../wennEinsVarianten1222.js";
import * as T from "../WennEinsVarianten1222.jsx";
import { WennEinsOptionen } from "../WennEinsOptionen1222.jsx";
import { gesamtPruefen } from "../../../v2/szenario/gesamt.js";
import { weltStand, H, P, LESER } from "./_wennEinsWelt.js";

beforeEach(() => schalterLeserSetzen(() => ({ "plan.sperre_serveur": "ein" }))); afterEach(() => schalterLeserSetzen(null));
const rechnen = async (w) => gesamtPruefen(w), lies = () => M.basisLesen(weltStand(), { heute: H, profil: "chefin", leser: LESER });
const spiel = async (wer, grenzen = null, mehr = {}) => { const b = lies(), E = [M.ereignis("person", P[wer], { tag: H })], r = M.durchspielen(b, E); return { b, E, r, x: await V.variantenRechnen(b, E, r, { rechnen, grenzen, ...mehr }) }; };
const eine = (x, id) => x.optionen.find((o) => o.id === id), grund = (x, name) => (x.weg.find((w) => w.name === name) || {}).grund;

describe("la référence et les variantes", () => {
  it("SA-1 absent : ohne Eingriff tombe Nord (16 Std.) ; trois chemins différents, rien n'est sûr avant les réponses", async () => {
    const { x } = await spiel("SA1"); expect(x.referenz).toMatchObject({ minuten: 960, schichten: 1 });
    expect(x.optionen.map((o) => o.id)).toEqual(["ersatz", "tausch", "verstaerkung"]); expect(x.optionen.map((o) => [o.u.gewinn, o.u.sicher])).toEqual([[960, 0], [960, 0], [960, 0]]);
    expect(eine(x, "ersatz")).toMatchObject({ empfohlen: true, wer: "Carla SA-3" }); expect(eine(x, "tausch").satz).toBe("Britta SA-2 geht von Süd nach Nord. In Süd springt ein: Carla SA-3."); expect(eine(x, "ersatz").u.bedingung).toEqual(["Carla SA-3 sagt zu"]);
    expect(grund(x, "Absagen")).toContain("Nicht nötig");
  });
  it("SI-1 absent : personne de libre, compté par motif sans nom ; le Tausch ouvre Ost et le dit", async () => {
    const { x } = await spiel("SI1"); expect(eine(x, "ersatz")).toBeUndefined(); expect(grund(x, "Ersatz")).toBe("Niemand ist frei. 3 × laut Akte nicht einsetzbar, 2 × schon eingeteilt."); expect(grund(x, "Ersatz")).not.toMatch(/Cem|Detlef|Anna/);
    const t = eine(x, "tausch"); expect(t.u.gewinn).toBe(480); expect(t.u.oeffnet).toHaveLength(1); expect(t.u.oeffnet[0]).toMatchObject({ minuten: 480 }); expect(t.u.oeffnet[0].text).toMatch(/^Ost Di 15\.12\.2026/);
  });
  it("un échange au gain net nul est écarté, avec le chantier découvert (exemple B de l'audit)", async () => {
    const { x } = await spiel("SA1", { ohne: [P.SA3] }), t = eine(x, "tausch"); expect(t.u.gewinn).toBe(0); expect(t.empfohlen).toBe(false); expect(t.abgeraten).toMatch(/^Öffnet Süd Di 15\.12\.2026.*: 16 Std\. fehlen dann dort\.$/); expect(eine(x, "verstaerkung").empfohlen).toBe(true);
  });
});
describe("les contraintes", () => {
  it("ohne SA-3 : exclu et compté ; ni échange ni extérieur : keine geprüfte Lösung, l'annulation n'est pas recommandée", async () => {
    const { x } = await spiel("SA1", { ohne: [P.SA3], keinTausch: true, keinExtern: true }); expect(x.keine).toBe(true); expect(x.optionen.map((o) => o.id)).toEqual(["absagen"]); expect(x.optionen[0].empfohlen).toBe(false);
    expect(grund(x, "Ersatz")).toContain("1 × von dir ausgeschlossen"); expect(grund(x, "Tausch")).toContain("Von dir ausgeschlossen"); expect(grund(x, "Verstärkung")).toContain("Von dir ausgeschlossen");
  });
  it("mit SA-3 : cette personne ; mit quelqu'un qui ne peut pas : dit, jamais remplacé en silence", async () => {
    expect(eine((await spiel("SA1", { mit: P.SA3 })).x, "ersatz").wer).toBe("Carla SA-3"); const y = (await spiel("SA1", { mit: P.SI2 })).x; expect(eine(y, "ersatz")).toBeUndefined(); expect(grund(y, "Ersatz")).toBe("Cem SI-2 kann hier nicht einspringen.");
  });
  it("la clé change avec les contraintes, pas avec leur ordre", () => { expect(V.grenzenKey({ ohne: ["a", "b"] })).toBe(V.grenzenKey({ ohne: ["b", "a"] })); expect(V.grenzenKey({ ohne: ["a"] })).not.toBe(V.grenzenKey(V.OHNE_GRENZEN)); });
  it("arrêté tout de suite : dit interrompu, aucune fausse impossibilité", async () => { const { x } = await spiel("SA1", null, { weiter: () => false }); expect(x.abgebrochen).toBe(true); expect(eine(x, "ersatz")).toBeTruthy(); expect(grund(x, "Verstärkung")).toBeUndefined(); });
});
describe("à l'écran", () => {
  const html = ({ b, E, r, x }) => renderToStaticMarkup(createElement(WennEinsOptionen, { b, ereignisse: E, r, namen: new Map(), rechnen, schluessel: "s", Zeile: () => null, start: x, Hand: { Angebot: () => null }, Varianten: { ...V, ...T }, was: "Anna SA-1 fällt aus", name: (id) => M.nameVon(b, id) }));
  it("la carte de décision : perte sans rien faire, sûr = 0, gain possible, condition, coût non inventé, raison", async () => {
    const h = html(await spiel("SA1")); for (const t of ["Ohne Eingriff", "Anna SA-1 fällt aus: 1 Schicht fällt weg, 16 Std.", "Jetzt schon gesichert: 0 Std.", "bis zu 16 Std.", "Carla SA-3 sagt zu", "noch nicht gerechnet", "Empfohlen ist A.", "Warum nicht anders?", "Ohne Carla SA-3", "Niemand von außen"]) expect(h).toContain(t);
    expect(h).not.toMatch(/Std\.\.|undefined|NaN|<select/);
  });
  it("keine geprüfte Lösung se dit", async () => { const h = html(await spiel("SA1", { ohne: [P.SA3], keinTausch: true, keinExtern: true })); expect(h).toContain("Keine geprüfte Lösung."); expect(h).not.toContain("empfohlen"); });
  it("sans la clé (pas de Varianten) : la carte d'hier", async () => { const { b, E, r } = await spiel("SA1"); expect(renderToStaticMarkup(createElement(WennEinsOptionen, { b, ereignisse: E, r, namen: new Map(), rechnen, schluessel: "s", Zeile: () => null }))).not.toContain("wv-"); });
});
