// ============================================================
//  R355 · 29.10.2026 — K3-FIX-BUERO (c) : EIN FREMDER GRUNDLOHN WIRD NIE
//  ÜBERNOMMEN (Koordinator #20 6485888791). `bueroWaiseFinden` nahm als
//  Rückfall jeden Grundlohn OHNE Notiz mit demselben Gültig-ab, dessen MA nicht
//  in `sd` steht : die neue Fiche bekam die fremde id, und ihr Satz ERSETZTE
//  die fremde Version (gleiche Serie + Tag) — Datenverlust. Jetzt gilt als
//  verwaist nur ein Grundlohn mit der Notiz « Büro-Anlegen: <Name> » und
//  einem MA, den es in `sd` nicht gibt. Fixtures erfunden.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { konditionenAnwenden } from "../../modules/lohn/konditionen.js";
import * as BP from "../../modules/lohn/bueroPersonal.js";

let sd;
const mutiere = async (mut) => { sd = mut(sd); return true; };
const K = { modus: "stunden", stundenlohn: "20", stundenTag: "8" };
const FREMD = { id: "w-alt|grundlohn||2026-10-05", art: "grundlohn", mitarbeiterId: "w-alt", wert: 17, gueltigAb: "2026-10-05" };
const anlegen = (id, name) => BP.bueroPersonAnlegen({ sd, id, felder: { name, eintritt: "2026-10-05" }, k: K, mutiere, drole: "chefin", akteur: "Test" });
const grundloehne = () => (MEM["state:lohnkonditionen"] || []).filter((k) => k && k.art === "grundlohn");

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); sd = { mitarbeiter: [] }; setVerlaufAkteur({ name: "Test", drole: "chefin" }); konditionenAnwenden([]); });
afterEach(() => { setVerlaufAkteur(null); konditionenAnwenden([]); });

describe("K3-FIX-BUERO (c) : kein Datums-Rückfall in bueroWaiseFinden", () => {
  it("fremder Grundlohn ohne Notiz, gleiches Gültig-ab : bleibt unverändert, die neue Fiche bekommt ihre eigene id", async () => {
    MEM["state:lohnkonditionen"] = [{ ...FREMD }];
    const r = await anlegen("neu1", "Olga Office");
    expect(r, r.fehler).toMatchObject({ ok: true });
    expect(r.fiche.id).toBe("neu1");
    expect(grundloehne().find((k) => k.mitarbeiterId === "w-alt")).toMatchObject({ wert: 17, gueltigAb: "2026-10-05" });
    expect(grundloehne().find((k) => k.mitarbeiterId === "neu1")).toMatchObject({ wert: 20, gueltigAb: "2026-10-05" });
  });
  it("fremder Grundlohn mit der Notiz eines ANDEREN Namens : nicht übernommen", async () => {
    MEM["state:lohnkonditionen"] = [{ ...FREMD, notiz: BP.bueroWaiseNotiz("Vera Verwaltung") }];
    const r = await anlegen("neu2", "Olga Office");
    expect(r.fiche.id).toBe("neu2");
    expect(grundloehne().find((k) => k.mitarbeiterId === "w-alt")).toMatchObject({ wert: 17 });
  });
  it("die echte Waise (Notiz « Büro-Anlegen: <Name> », kein MA in sd) wird weiter wiederverwendet", async () => {
    MEM["state:lohnkonditionen"] = [{ ...FREMD, wert: 20, notiz: BP.bueroWaiseNotiz("Olga Office") }];
    const r = await anlegen("neu3", "Olga Office");
    expect(r.fiche.id).toBe("w-alt");
    expect(grundloehne()).toHaveLength(1);
  });
  it("bueroWaiseFinden : ohne passende Notiz nie ein Treffer, auch bei gleichem Datum", async () => {
    MEM["state:lohnkonditionen"] = [{ ...FREMD }];
    expect(await BP.bueroWaiseFinden({ mitarbeiter: [] }, "Olga Office", "2026-10-05")).toBe(null);
  });
});
