// A4 · 24.12.2026 — « Rückgängig » d'une Stufe héritée, sur la page Zwilling-Steuerung (clé fix:stufe_loesen_1223). DONNÉES INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import * as F from "../../../../data/backendFlag.js";
import { planFuer, verlaufSicht } from "../modell.js";
import { uebernehmen, zurueck, GEAENDERT } from "../tun.js";
import { pultPorten } from "../../../zwillingRegler/vernetzung/pultPorten.js";
import { rueckPlan, planAnwenden, maximumPlanFuer, STUFE_LOESEN } from "../../../planspiel1215/host/pupitre/regeln.js";
import { STUFE_LOESEN as STADT } from "../../../planspiel1215/host/plan1222/regler/schreiben.js";

/** Un Bereich à la Stufe 4 et un Ablauf ; `zeile` = sa ligne au serveur (null : il suit son Bereich). */
function welt(zeile = null) {
  const w = { zeile, bereich: 4, rufe: [] };
  const pult = () => ({ domaenen: [{ id: "verw", autopilot: w.bereich, ablaeufe: [{ id: "x", titel: "Beispielablauf", domaene: "verw", paie: false, deckel: 4, schritte: [], amMaximum: false,
    stufe: w.zeile ? w.zeile.stufe : w.bereich, quelle: w.zeile ? w.zeile.quelle : "domaene", eigen: w.zeile }] }] });
  w.pult = pult; w.frisch = async () => ({ pult: pult(), stopp: { gelesen: true, gestoppt: new Set() } });
  w.porten = { ablauf: async (x) => { w.rufe.push(["setzen", x.stufe]); const vorher = w.zeile ? w.zeile.stufe : null; w.zeile = { stufe: x.stufe, quelle: "eigen" }; return { vorher }; },
    loesen: async (x) => { w.rufe.push(["loesen", x.kette]); w.zeile = x.kette == null ? null : { stufe: x.kette, quelle: "kette" }; return { geloest: true }; } };
  return w;
}
const an = () => F._readFromFuerBank({ [STUFE_LOESEN]: "an" });
const hin = async (w, stufe = 2) => { const p = planFuer({ pult: w.pult(), stopp: { gelesen: true, gestoppt: new Set() } }, { ablauf: "x" }, stufe); const r = await uebernehmen(p, w); expect(r.ok).toBe(true); return r.zurueck; };
afterEach(() => F._readFromFuerBank({}));

describe("retour du dernier geste", () => {
  it("la même clé que la ville", () => expect(STUFE_LOESEN).toBe(STADT));
  it("héritée du Bereich : elle le suit de nouveau", async () => {
    an(); const w = welt(); expect((await zurueck(await hin(w), w)).ok).toBe(true); expect(w.zeile).toBe(null);
    w.bereich = 1; expect(w.pult().domaenen[0].ablaeufe[0].stufe).toBe(1); expect(w.rufe).toEqual([["setzen", 2], ["loesen", null]]);
  });
  it("héritée de sa Kette : la Stufe de la Kette revient", async () => { an(); const w = welt({ stufe: 3, quelle: "kette" }); await zurueck(await hin(w), w); expect(w.zeile).toEqual({ stufe: 3, quelle: "kette" }); });
  it("propre avant : remise telle quelle", async () => { an(); const w = welt({ stufe: 3, quelle: "eigen" }); await zurueck(await hin(w), w); expect(w.zeile).toEqual({ stufe: 3, quelle: "eigen" }); });
  it("clé AUS : le chemin d'hier", async () => { const w = welt(); await zurueck(await hin(w), w); expect(w.rufe).toEqual([["setzen", 2], ["setzen", 4]]); });
  it("quelqu'un a réglé entre l'écran et le geste : sa valeur revient, elle n'est pas effacée", async () => {
    an(); const w = welt(), plan = planFuer({ pult: w.pult(), stopp: { gelesen: true, gestoppt: new Set() } }, { ablauf: "x" }, 2).plan; w.zeile = { stufe: 4, quelle: "eigen" };
    const r = await planAnwenden(plan, "", w.porten); expect(rueckPlan(r.gemacht).ablaeufe).toEqual([{ id: "x", titel: "Beispielablauf", von: 2, nach: 4 }]);
  });
  it("réglé autrement depuis : rien n'est effacé", async () => { an(); const w = welt(), z = await hin(w); w.zeile = { stufe: 3, quelle: "eigen" }; expect(await zurueck(z, w)).toEqual({ ok: false, text: GEAENDERT }); expect(w.zeile.stufe).toBe(3); });
  it("« Auf Maximum », puis retour : la Stufe héritée aussi", async () => { an(); const w = welt({ stufe: 3, quelle: "kette" }), r = await planAnwenden({ bereiche: [], ablaeufe: maximumPlanFuer(w.pult()).ablaeufe }, "", w.porten); await planAnwenden(rueckPlan(r.gemacht), "", w.porten); expect(w.zeile).toEqual({ stufe: 3, quelle: "kette" }); });
});

describe("retour depuis « Zuletzt umgestellt »", () => {
  const zeile = (vorher, nachher) => [{ am: "2026-12-24T09:00:00Z", ziel: "ablauf:x", vorher, nachher, grund: "" }];
  it("elle suivait son Bereich : le bouton la lui rend ; clé AUS : la phrase d'hier", async () => {
    const w = welt({ stufe: 2, quelle: "eigen" }), l = () => verlaufSicht(zeile({ stufe: null }, { stufe: 2, quelle: "eigen" }), w.pult())[0];
    expect(l().zurueck).toBe(null); expect(l().warum).toMatch(/Nicht rücknehmbar/);
    an(); expect(l().warum).toBe(""); expect((await zurueck(l().zurueck, w)).ok).toBe(true); expect(w.zeile).toBe(null);
  });
  it("rendue à son Bereich : dit « wie der Bereich », et ce retour se reprend", async () => {
    an(); const w = welt(), l = verlaufSicht(zeile({ stufe: 2 }, { stufe: null, quelle: "bereich" }), w.pult())[0];
    expect(l.nach).toBe("wie der Bereich"); expect((await zurueck(l.zurueck, w)).ok).toBe(true); expect(w.zeile).toEqual({ stufe: 2, quelle: "eigen" });
  });
});

it("la porte du serveur reçoit l'Ablauf, la raison et la Kette", async () => {
  const rufe = []; const P = pultPorten({ loesen: async (a) => { rufe.push(a); return {}; } });
  await P.loesen({ ablauf: "x", grund: "Rückgängig: a" }); await P.loesen({ ablauf: "x", grund: "g", kette: 3 });
  expect(rufe).toEqual([{ p_ziel: "ablauf:x", p_grund: "Rückgängig: a", p_kette: null }, { p_ziel: "ablauf:x", p_grund: "g", p_kette: 3 }]);
});
