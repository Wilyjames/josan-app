// ============================================================
//  K1-ERLOES (30.10.2026) — QCM A1 / G1, Inhaber-Entscheid.
//
//  « c est le statistiker et le leistungsnachweis manager losqu ils zuordnen
//  le numero du rechnungsausgang tabelle sur le schicht . a tire le eingang
//  geld de la dite facture et l approprie au chantier »
//
//  Gemessen auf ad11ace5f (rot) :
//   · die Rechnungs-Nr. lebt nur am KASTEN (`blocks[bi].rechnr`) — keine
//     Zuordnung je Schicht, `buildGeld` kennt keine ;
//   · kein Recht dafür : der Statistiker schreibt den Kasten über den Plan
//     (`plan.write` fehlt ihm, Server lehnt ab), der LN-Manager über `ln` ;
//   · kein Erlös-Schirm (G1).
//  Nach dem Bau (grün) :
//   ① eine Nr. auf der Schicht bringt den Geldeingang (eingNetto) an die
//     Baustelle DIESER Schicht, sie geht vor der Nr. des Kastens ;
//   ② ohne Schicht-Zuordnung rechnet `buildGeld` wie vorher ;
//   ③ nur Nummern aus dem Rechnungsausgang, kein Storno, keine Gutschrift ;
//   ④ G1 : Geldeingang je Baustelle ;
//   ⑤ das NEUE Recht `schreiben.erloes_zuordnung`, Standard Statistiker +
//     LN-Manager (+ Administrator, GF wie überall), nicht fest im Code : die Überschreibung
//     der Rechte-Tabelle wirkt ; bestehende Bereiche unverändert ;
//   ⑥ die Porte : ohne Recht verweigert, mit Recht geschrieben + Verlauf.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { mitStandardStammdaten } from "../../../lib/stammdaten.js";
import { buildGeld } from "../../../lib/geld.js";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { SCHREIB_BEREICHE, darfSchreiben } from "../../../lib/roles.js";
import { rechteKatalog } from "../../../lib/rechteKatalog.js";
import * as ES from "../erloesSchicht.js";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";

const TAG = "21.09-27.09.26";
const MONTAG = new Date(2026, 8, 21);

/** « Mannheim Hbf » (A-1, Mo + Di) und « Worms Bf » (A-2, Mo). */
function daten({ kastenNr = "" } = {}) {
  const kasten = (titel, anr, tage, rn = "") => {
    const b = emptyBlock();
    b.rechnr = rn;
    b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
    tage.forEach((d) => {
      b.titles[d] = titel;
      b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr };
      b.pers[0].perDay[d] = { funktion: "100 SI", gemeldet: "Anna Weber", abgerechnet: "", auto: "" };
    });
    return b;
  };
  return {
    stammdaten: mitStandardStammdaten({ ma: [{ id: "ma-1", name: "Anna Weber", funktion: "100 SI" }] }),
    weeks: [{ tag: TAG, monday: MONTAG.toISOString(),
      blocks: [kasten("Mannheim Hbf", "A-1", [0, 1], kastenNr), kasten("Worms Bf", "A-2", [0])] }],
  };
}
// Rechnungen OHNE A-Nr. und OHNE Baustellen-Name : nur eine Zuordnung bringt sie an.
const RE = (nr, netto, eingNetto, extra = {}) =>
  ({ nr, anr: "", baustelle: "", netto, brutto: netto * 1.19, eingNetto, offen: netto - eingNetto, status: eingNetto >= netto ? "bez." : "teilw.", ...extra });
const REG = { stand: "x", rows: [RE("RE-7", 1000, 800), RE("RE-8", 300, 300), RE("RE-9", 50, 0, { status: "Storniert" }),
  { nr: "GS-1", anr: "", baustelle: "", netto: -100, brutto: -119, eingNetto: 0, offen: 0, status: "gutschrift" }] };

const jeBaustelle = (g) => {
  const out = {};
  g.valid.forEach((e) => { out[e.baustelle] = Math.round(((out[e.baustelle] || 0) + (g.erloes[e.id] || 0)) * 100) / 100; });
  return out;
};
const key = (bi, d) => `${TAG}|${bi}|${d}`;

describe("① Rechnungsausgang-Nr. → Schicht : der Geldeingang geht an die Baustelle der Schicht", () => {
  it("RE-7 auf Worms (Mo) : 800 € Geldeingang bei Worms, nichts bei Mannheim", () => {
    const g = buildGeld(daten(), null, { rechnreg: REG, schichtRechnung: { [key(1, 0)]: "RE-7" } });
    expect(jeBaustelle(g)).toEqual({ "Mannheim Hbf": 0, "Worms Bf": 800 });
    expect(g.unmatched.map((u) => u.nr)).toEqual(["RE-8"]);
  });
  it("die Schicht geht vor dem Kasten : Kasten Mannheim = RE-8, Di-Schicht = RE-7", () => {
    const g = buildGeld(daten({ kastenNr: "RE-8" }), null, { rechnreg: REG, schichtRechnung: { [key(0, 1)]: "RE-7" } });
    expect(jeBaustelle(g)).toEqual({ "Mannheim Hbf": 1100, "Worms Bf": 0 });
    const mo = g.valid.find((e) => e.block === 0 && e.tag === 0), di = g.valid.find((e) => e.block === 0 && e.tag === 1);
    expect(Object.keys(g.erloesQuellen[mo.id])).toEqual(["RE-8"]);
    expect(Object.keys(g.erloesQuellen[di.id])).toEqual(["RE-7"]);
  });
  it("eine Rechnung auf Schichten zweier Baustellen : der Geldeingang wird geteilt", () => {
    const g = buildGeld(daten(), null, { rechnreg: REG, schichtRechnung: { [key(0, 0)]: "RE-8", [key(1, 0)]: "RE-8" } });
    expect(jeBaustelle(g)).toEqual({ "Mannheim Hbf": 150, "Worms Bf": 150 });
  });
});

describe("② ohne Schicht-Zuordnung bleibt alles wie vorher", () => {
  it("gleiche Ergebnisse mit und ohne leere Karte", () => {
    const a = buildGeld(daten({ kastenNr: "RE-8" }), null, { rechnreg: REG });
    const b = buildGeld(daten({ kastenNr: "RE-8" }), null, { rechnreg: REG, schichtRechnung: {} });
    expect(jeBaustelle(b)).toEqual(jeBaustelle(a));
    expect(jeBaustelle(a)).toEqual({ "Mannheim Hbf": 300, "Worms Bf": 0 });
  });
});

describe("③ nur Nummern aus dem Rechnungsausgang", () => {
  it("unbekannt, storniert, Gutschrift : abgelehnt ; RE-7 : ok", () => {
    expect(ES.zuordnungPruefen(REG, "RE-X").ok).toBe(false);
    expect(ES.zuordnungPruefen(REG, "RE-9").ok).toBe(false);
    expect(ES.zuordnungPruefen(REG, "GS-1").ok).toBe(false);
    expect(ES.zuordnungPruefen(REG, "").ok).toBe(false);
    expect(ES.zuordnungPruefen(REG, " RE-7 ").ok).toBe(true);
  });
  it("die Schichten der Woche : eine Zeile je Block-Tag", () => {
    const s = ES.schichtenDerWoche(daten().weeks[0]);
    expect(s.map((x) => [x.key, x.baustelle, x.anr])).toEqual([
      [key(0, 0), "Mannheim Hbf", "A-1"], [key(0, 1), "Mannheim Hbf", "A-1"], [key(1, 0), "Worms Bf", "A-2"]]);
  });
});

describe("④ G1 : Geldeingang je Baustelle", () => {
  it("RE-7 auf Mannheim Mo, RE-8 auf Worms Mo", () => {
    const d = daten();
    const r = ES.geldeingangJeBaustelle({ data: d, rechnreg: REG, week: d.weeks[0],
      zuordnung: { [key(0, 0)]: { nr: "RE-7" }, [key(1, 0)]: { nr: "RE-8" } } });
    expect(r.gesamt).toBe(1100);
    expect(r.zeilen.map((z) => [z.baustelle, z.geldeingang, z.schichtenMitNr, z.schichten, z.rechnungen.map((x) => x.nr)])).toEqual([
      ["Mannheim Hbf", 800, 1, 2, ["RE-7"]], ["Worms Bf", 300, 1, 1, ["RE-8"]]]);
    expect(r.zeilen[0].rechnungen[0]).toMatchObject({ netto: 1000, eingNetto: 800, offen: 200 });
  });
});

describe("⑤ das neue Recht : Standard Statistiker + LN-Manager, einstellbar", () => {
  it("Bereich erloes_zuordnung mit Standard Statistiker + LN-Manager (master, chefin wie überall)", () => {
    expect(SCHREIB_BEREICHE[ES.ERLOES_BEREICH].standard).toEqual(["master", "chefin", "statistiker", "lnb"]);
    expect(darfSchreiben("erloes_zuordnung", "statistiker")).toBe(true);
    expect(darfSchreiben("erloes_zuordnung", "lnb")).toBe(true);
    for (const p of ["teamleiter", "lohn", "einsatzleiter", "projektmanager", "qm", "verwaltung"])
      expect(darfSchreiben("erloes_zuordnung", p), p).toBe(false);
  });
  it("nicht fest im Code : die Rechte-Tabelle kann es geben und nehmen", () => {
    expect(darfSchreiben("erloes_zuordnung", "statistiker", { erloes_zuordnung: ["master", "lnb"] })).toBe(false);
    expect(darfSchreiben("erloes_zuordnung", "teamleiter", { erloes_zuordnung: ["master", "teamleiter"] })).toBe(true);
  });
  it("der Katalog führt schreiben.erloes_zuordnung (Gruppe Statistik)", () => {
    const e = rechteKatalog().find((x) => x.recht === "schreiben.erloes_zuordnung");
    expect(e).toBeTruthy();
    expect(e.gruppe).toBe("Statistik");
    expect(e.standard).toEqual(["master", "chefin", "statistiker", "lnb"]);
  });
  it("bestehende Bereiche unverändert (ln, kosten, plan)", () => {
    expect(SCHREIB_BEREICHE.ln.standard).toEqual(["master", "chefin", "lnb"]);
    expect(SCHREIB_BEREICHE.kosten.standard).toEqual(["master", "chefin", "statistiker"]);
    expect(SCHREIB_BEREICHE.plan.standard).toEqual(["master", "chefin", "einsatzleiter"]);
  });
});

describe("⑥ die Porte state:erloeszuordnung", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
  it("Teamleiter ohne Recht : verweigert, nichts geschrieben", async () => {
    const { erloesSchichtRepository } = await import("../erloesSchichtRepository.js");
    setVerlaufAkteur({ name: "Tim", rolle: "Teamleiter", drole: "teamleiter" });
    await expect(erloesSchichtRepository.zuordnen({ keys: [key(1, 0)], nr: "RE-7", rechnreg: REG })).rejects.toThrow(/Keine Berechtigung/);
    expect(await sGet(ES.ERLOES_SCHICHT_KEY, null)).toBe(null);
  });
  it("Statistiker : zugeordnet, wieder entfernt — Storno abgelehnt", async () => {
    const { erloesSchichtRepository } = await import("../erloesSchichtRepository.js");
    setVerlaufAkteur({ name: "Sina", rolle: "Statistiker", drole: "statistiker" });
    const r = await erloesSchichtRepository.zuordnen({ keys: [key(1, 0)], nr: "RE-7", rechnreg: REG, akteur: "Sina" });
    expect(r.geaendert).toBe(1);
    expect((await sGet(ES.ERLOES_SCHICHT_KEY, {}))[key(1, 0)]).toMatchObject({ nr: "RE-7", von: "Sina" });
    expect((await erloesSchichtRepository.zuordnen({ keys: [key(1, 0)], nr: "RE-7", rechnreg: REG })).geaendert).toBe(0);
    await expect(erloesSchichtRepository.zuordnen({ keys: [key(0, 0)], nr: "RE-9", rechnreg: REG })).rejects.toThrow(/storniert/);
    await erloesSchichtRepository.entfernen({ keys: [key(1, 0)], akteur: "Sina", grund: "falsche Schicht" });
    expect(await sGet(ES.ERLOES_SCHICHT_KEY, {})).toEqual({});
  });
  it("entfernen verlangt einen Grund : ohne Grund verweigert, nichts gelöscht ; der Grund steht im Verlauf", async () => {
    const { erloesSchichtRepository } = await import("../erloesSchichtRepository.js");
    const { verlaufListe } = await import("../../../lib/verlauf.js");
    setVerlaufAkteur({ name: "Sina", rolle: "Statistiker", drole: "statistiker" });
    await erloesSchichtRepository.zuordnen({ keys: [key(0, 0)], nr: "RE-7", rechnreg: REG, akteur: "Sina" });
    for (const grund of [undefined, "", "   "])
      await expect(erloesSchichtRepository.entfernen({ keys: [key(0, 0)], akteur: "Sina", grund })).rejects.toThrow(/Begründung/);
    expect((await sGet(ES.ERLOES_SCHICHT_KEY, {}))[key(0, 0)]).toMatchObject({ nr: "RE-7" });
    await erloesSchichtRepository.entfernen({ keys: [key(0, 0)], akteur: "Sina", grund: "  Doppelt erfasst " });
    expect(await sGet(ES.ERLOES_SCHICHT_KEY, {})).toEqual({});
    const z = (await verlaufListe()).find((e) => e.aktion === "erloes_schicht_entfernt");
    expect(z && z.details && z.details.grund).toBe("Doppelt erfasst");
  });
  it("die Porte nennt ihren Bereich im Literal (der Gate Sweep löst keinen Import auf)", () => {
    const src = readFileSync(join(process.cwd(), "src", "modules", "ln", "erloesSchichtRepository.js"), "utf8");
    expect(src).toContain('torWache("erloes_zuordnung"');
    expect(ES.ERLOES_BEREICH).toBe("erloes_zuordnung");
  });
  it("LN-Manager : zugeordnet", async () => {
    const { erloesSchichtRepository } = await import("../erloesSchichtRepository.js");
    setVerlaufAkteur({ name: "Lea", rolle: "LN-Manager", drole: "lnb" });
    expect((await erloesSchichtRepository.zuordnen({ keys: [key(0, 1)], nr: "RE-8", rechnreg: REG })).geaendert).toBe(1);
  });
});

describe("⑦ FinanzenView (Kosten & Erlöse) liest dieselbe Schicht-Zuordnung", () => {
  it("App.jsx übergibt schichtRechnung an buildGeld, mit der Abfrage im Abhängigkeits-Array", () => {
    const app = readFileSync(join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
    const i = app.indexOf("function FinanzenView(");
    expect(i).toBeGreaterThan(-1);
    const z = app.slice(i).split("\n").find((l) => /const G0?=useMemo\(\(\)=>buildGeld\(/.test(l)) || "";
    expect(z).toContain("schichtRechnung:schichtRechnungKarte(ezQ.data)");
    expect(z).toContain("ezQ.data]");
    expect(z).toContain("queryKey:ERLOES_SCHICHT_QK");
  });
});
