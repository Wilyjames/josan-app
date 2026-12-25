// ZWILLING-SMART-4 · 25.12 — ordre du Chef : seule l'Einsatzleitung planifie. Les autres proposent leur plan comme tâche ; rien n'entre dans le Wochenplan. DONNÉES INVENTÉES.
import { describe, it, expect, afterEach, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../../lib/akteurKarte.js";
import { planungNurSetzen, ENTSCHEIDET } from "../../../lib/zwilling/planungNur1225.js";
import { welt4Wochen } from "../../v2/ziel/__tests__/_welt4wochen.js";
import { wocheEntpacken } from "../../v2/ziel/lesen/wocheEntpacken.js";
import { dreiPlaene } from "../dreiPlaene.js";
import { auftragAus, zielPlanTuerenFaul, ZP_TUER } from "../uebernehmen.js";
import { vorschlagAus, vorschlagTueren, vorschlagDa } from "../vorschlag1225.js";
import { VorschlagGeben } from "../VorschlagGeben1225.jsx";
import { ZP_GESTEN, zpVergessen, zielAusSatz, _zielLesenMit } from "../wily.js";

const W = welt4Wochen({ wochen: 2 }), WEEKS = W.wochen.map((w) => wocheEntpacken(w)), STAND = { weeks: WEEKS, sd: W.stammdaten, verf: null }, JETZT = new Date("2026-11-23T08:00:00Z");
const OPT = { mittelAn: () => false }, NAMEN = W.stammdaten.mitarbeiter.map((m) => m.name);
const ERG = () => dreiPlaene(STAND, { heute: "2026-11-23", ziel: { baustelle: "Hafen Nord", anzahl: 2, kw: 49 }, rolle: "chefin", ...OPT });
const O = (satz, drole) => ({ satz, welt: { data: { weeks: WEEKS, stammdaten: W.stammdaten } }, kontext: { drole, person: { name: "Testleitung" } }, jetzt: JETZT });
beforeEach(() => { zpVergessen(); schalterLeserSetzen(() => ({ "zwilling:ziel_drei_plaene_1224": "an" })); });
afterEach(() => { planungNurSetzen(null); schalterLeserSetzen(null); akteurLeserSetzen(null); });

describe("la tâche", () => {
  it("elle dit le chantier, la semaine, les heures et qui est prévu chaque jour ; la phrase pour refaire le calcul se lit vraiment", () => {
    const e = ERG(), a = auftragAus(e.plaene[0], e, STAND); expect(a.ok).toBe(true);
    const v = vorschlagAus(a, { anzahl: e.ziel.personenJeSchicht, kw: e.ziel.woche.kw, jetzt: JETZT });
    expect(v).toMatchObject({ an: "einsatzleiter", titel: "Vorschlag prüfen: Hafen Nord, KW 49, Plan A", bis: "2026-11-24" });
    expect(v.notiz).toContain("Noch nicht im Wochenplan."); expect(v.notiz.split("\n").filter((z) => /^(Mo|Di|Mi|Do|Fr|Sa|So) /.test(z))).toHaveLength(a.args.tage.length); expect(NAMEN.some((n) => v.notiz.includes(n))).toBe(true); expect(v.notiz).not.toMatch(/€|undefined|null/);
    expect(zielAusSatz(/„(.+)“/.exec(v.notiz)[1])).toMatchObject({ baustelle: "Hafen Nord", anzahl: 2, kw: 49, fehlt: [] });
  });
  it("envoyer, ne pas proposer deux fois, reprendre ; une panne ou une tâche commencée se dit", async () => {
    const e = ERG(), v = vorschlagAus(auftragAus(e.plaene[0], e, STAND), { jetzt: JETZT }), gelegt = [], weg = []; let halt = null;
    const t = vorschlagTueren("chefin", { repo: async () => ({ todoSpeichern: async (x) => { gelegt.push(x); return { id: "t1" }; } }), zurueck: async (id) => { if (halt) return { getan: [], text: halt }; weg.push(id); return { getan: ["ziel-plan"] }; } });
    expect((await t.geben(v)).ok).toBe(true); expect(gelegt[0]).toMatchObject({ besitzerRolle: "einsatzleiter", quelle: "zugewiesen", zugewiesenVon: "chefin", titel: v.titel, beschreibung: v.notiz }); expect(vorschlagDa(t, v).text).toContain("Vorgeschlagen.");
    halt = "Diese Aufgabe wird schon bearbeitet."; expect(await t.zurueck(v)).toEqual({ ok: false, text: halt }); expect(vorschlagDa(t, v)).not.toBeNull(); halt = null;
    expect((await t.zurueck(v)).ok).toBe(true); expect(weg).toEqual(["t1"]); expect(vorschlagDa(t, v)).toBeNull();
    expect((await vorschlagTueren("chefin", { repo: async () => { throw new Error("weg"); } }).geben(v)).ok).toBe(false);
  });
});
describe("la page et la porte", () => {
  it("la carte : « Das entscheidet: Einsatzleitung. », un bouton « vorschlagen », jamais « übernehmen »", () => {
    const e = ERG(), html = r(h(VorschlagGeben, { plan: e.plaene[0], auftrag: auftragAus(e.plaene[0], e, STAND), ziel: e.ziel, tueren: vorschlagTueren("chefin") }));
    expect(html).toContain(ENTSCHEIDET); expect(html).toContain('data-plan-vorschlagen="A"'); expect(html).not.toContain("übernehmen");
  });
  it("la porte d'écriture relit le profil : la Geschäftsführung et un profil inconnu sont refusés, rien n'est chargé", async () => {
    planungNurSetzen(true); const t = zielPlanTuerenFaul();
    for (const a of [{ drole: "chefin" }, null]) { akteurLeserSetzen(() => a); for (const p of [ZP_TUER.NEHMEN, ZP_TUER.ZURUECK]) expect(await t[p]({})).toEqual({ ok: false, refus: { code: "nur_einsatzleitung", text: ENTSCHEIDET } }); }
    akteurLeserSetzen(() => ({ drole: "einsatzleiter" })); expect((await t[ZP_TUER.NEHMEN]({})).refus.code).toBe("unvollstaendig");
  });
});
describe("Wily", () => {
  const nimm = async (drole) => { const z = await _zielLesenMit(O("Baustelle Hafen Nord, 2 Leute, KW 49", drole), { stand: STAND, opt: OPT }); return { z, n: await ZP_GESTEN[1].lesen(O("Nimm Plan A", drole)) }; };
  it("« Nimm Plan A » : l'Einsatzleitung l'écrit, la Geschäftsführung le propose ; clé éteinte, comme avant", async () => {
    planungNurSetzen(true); const el = await nimm("einsatzleiter"), gf = await nimm("chefin");
    expect(el.n.schritt.porte).toBe(ZP_TUER.NEHMEN);
    expect(gf.n.schritt).toMatchObject({ porte: "aufgabeAnlegen", args: { an: "einsatzleiter", profil: "chefin" }, text: "Plan A der Einsatzleitung vorschlagen" }); expect(gf.n.schritt.args.notiz).toContain("Hafen Nord"); expect(gf.n.offen[0]).toContain(ENTSCHEIDET);
    expect(JSON.stringify(gf.z.antwort)).toContain("geht er als Vorschlag dorthin");
    planungNurSetzen(false); expect((await nimm("chefin")).n.schritt.porte).toBe(ZP_TUER.NEHMEN);
  });
});
