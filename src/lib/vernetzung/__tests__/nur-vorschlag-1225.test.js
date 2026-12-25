// FONCTIONS-1 (25.12.2026) — Planung und Lohn : immer eine Frage, nie allein ; dieselben Listen wie der Server ; das Ja der Einsatzleitung gilt auch ohne eigenes Schreibrecht.
import fs from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { istNurVorschlag, NEBENAN, NUR_EINSATZLEITUNG_SCHALTER as K, PLANUNG } from "../nurVorschlag1225.js";
import { stufeFuer } from "../stufe.js";
import { vernetzungQuellen, vernetzungLeserKarteSetzen } from "../leser.js";
import { auftragAusfuehren, jaSagen, JA_SPAETER_TEXT, stufeHandeln } from "../ausfuehren.js";
import { gesteRegistrieren, _bancGestenLeeren } from "../gesten.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";

const PLAN = "D5.fuhrpark.fahrzeugVorschlagUebernehmen", ANDER = "D5.koordination.anfrageAlsAufgabe", AN = { "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an" };
/** Die jüngste Migration, die diese Liste setzt : ändert der Server sie, wird dieser Versuch rot. */
const liste = (f) => { const D = "supabase/migrations/", kopf = `create or replace function public.${f}(`, s = fs.readdirSync(D).filter((n) => n >= "20261224019800" && n.endsWith(".sql")).sort().map((n) => fs.readFileSync(D + n, "utf8")).filter((t) => t.includes(kopf)).at(-1), i = s.indexOf(kopf), a = s.indexOf("array[", i); return [...s.slice(a, s.indexOf("]),", a)).matchAll(/'([^']+)'/g)].map((m) => m[1]); };
const konfigSetzen = (k) => schalterLeserSetzen(() => k);
let darf = true, getan = 0;
const geste = (id, ablauf) => gesteRegistrieren({ id, ablauf, schritt: "x.y", text: "Übung", darf: () => darf, entwurf: () => ({ a: "1" }), ausfuehren: async () => { getan += 1; return {}; }, rueckgaengig: async () => {} });
beforeEach(() => { _bancGestenLeeren(); darf = true; getan = 0; konfigSetzen({ ...AN, [K]: "an" }); geste("t.plan", PLAN); geste("t.ander", ANDER); });
afterEach(() => { konfigSetzen({}); vernetzungLeserKarteSetzen(null); _bancGestenLeeren(); });

describe("planung:nur_einsatzleitung_1225 in der App", () => {
  it("die Listen sind die des Servers", () => {
    expect([...PLANUNG]).toEqual(liste("zwilling_planung_ablauf")); expect([...NEBENAN]).toEqual(liste("zwilling_nebenan_ablauf"));
  });
  it("Stufe des Bereichs 4 : Planung und Lohn höchstens 3, eine Frage der Koordination bleibt 4 ; Schlüssel aus : wie gestern", () => {
    const q = () => vernetzungQuellen({ domaenen: { plan: 4, res: 5 }, lohnWirkung: true, standard: 4 });
    expect(stufeFuer({ ablauf: PLAN, domaene: "res" }, q())).toMatchObject({ wirksam: 3, deckelQuelle: "nur_vorschlag", ohneEinspruch: false }); expect(stufeFuer({ ablauf: "DL.lohn.x", domaene: "lohn" }, q()).wirksam).toBe(3); expect(stufeFuer({ domaene: "plan" }, q()).wirksam).toBe(3);
    expect(stufeFuer({ ablauf: ANDER, domaene: "plan" }, q()).wirksam).toBe(4); konfigSetzen(AN); expect(stufeFuer({ ablauf: PLAN, domaene: "res" }, q()).wirksam).toBe(5); expect(istNurVorschlag(null, "ln")).toBe(false);
  });
  it("geerbt wartet, ausdrücklich gestellt geht allein : Zeile des Ablaufs, sein Bereich (Planung, Ressourcen), Lohn", async () => {
    const LOHN = "DL.lohn.sammelFreigabe", q = (mehr) => ({ ...vernetzungQuellen({ domaenen: { plan: 4, res: 4 }, lohnWirkung: true, standard: 4 }), ablaufDomaene: { [PLAN]: "res", [LOHN]: "lohn" }, ...mehr }), w = (ablauf, mehr) => stufeFuer({ ablauf }, q(mehr)).wirksam;
    expect([w(PLAN), w(LOHN)]).toEqual([3, 3]);                                                              // nur geerbt
    expect([w(PLAN, { ablauf: { [PLAN]: 4 } }), w(LOHN, { ablauf: { [LOHN]: 4 } })]).toEqual([4, 4]);        // die Zeile dieses Ablaufs
    expect([w(PLAN, { gewollt: ["res"] }), w(PLAN, { gewollt: ["plan"] }), w(LOHN, { gewollt: ["plan", "res"] })]).toEqual([4, 3, 3]);   // der eigene Bereich, kein fremder ; der Lohn hat keinen
    geste("t.lohn", LOHN); const rufe = [], anlegen = async (x) => { rufe.push(x.p_stufe); return { id: "1", status: x.p_stufe > 3 ? "einspruch_frist" : "wartet_ja" }; };
    for (const [g, a] of [["t.plan", PLAN], ["t.lohn", LOHN]]) { getan = 0; expect(await stufeHandeln({ geste: g, schluessel: "a" }, q(), { anlegen })).toMatchObject({ stufe: 3 }); expect(await stufeHandeln({ geste: g, schluessel: "b" }, q({ ablauf: { [a]: 4 } }), { anlegen })).toMatchObject({ stufe: 4 }); expect(getan).toBe(0); }
    expect(rufe).toEqual([3, 4, 3, 4]);
  });
  it("ein Fund wird eine Frage ; lehnt der Server 4 ab, fragt die App mit 3", async () => {
    const rufe = [], anlegen = async (x) => { rufe.push(x.p_stufe); return x.p_stufe > 3 ? { fehler: true, code: "22023" } : { id: "1", status: "wartet_ja" }; };
    const q = { ...vernetzungQuellen(), domaenen: { res: 4, plan: 4 }, ablaufDomaene: { [PLAN]: "res", [ANDER]: "plan" } };
    expect(await stufeHandeln({ geste: "t.plan", schluessel: "a" }, q, { anlegen })).toMatchObject({ lief: true, stufe: 3, effekt: "wartet_ja" }); expect(rufe).toEqual([3]);
    expect(await stufeHandeln({ geste: "t.ander", schluessel: "b" }, q, { anlegen })).toMatchObject({ lief: true, stufe: 3, effekt: "wartet_ja" }); expect(rufe).toEqual([3, 4, 3]);
  });
  it("ein fälliger Auftrag läuft, mit Ja (3) wie eigens auf 4 gestellt : welcher 4 behalten darf, entscheidet der Server (20261224020700)", async () => {
    const porten = { erledigt: async ({ p_ok }) => ({ status: p_ok ? "ausgefuehrt" : "fehler" }), ausstand: () => [] };
    expect(await auftragAusfuehren({ id: "1", status: "faellig", stufe: 4, geste: "t.plan", ablauf: PLAN }, {}, porten)).toMatchObject({ lief: true }); expect(getan).toBe(1);
    expect((await auftragAusfuehren({ id: "2", status: "faellig", stufe: 3, geste: "t.plan", ablauf: PLAN }, {}, porten)).lief).toBe(true); expect(getan).toBe(2);
  });
  it("die Einsatzleitung sagt Ja, auch wo sie nicht selbst schreibt : gespeichert, nicht ausgeführt ; anderswo bleibt « kein Recht »", async () => {
    darf = false; const ja = async ({ p_id }) => ({ id: p_id, status: "faellig", stufe: 3, geste: p_id, ablauf: p_id === "t.plan" ? PLAN : ANDER });
    expect(await jaSagen({ id: "t.plan", geste: "t.plan", ablauf: PLAN, status: "wartet_ja" }, {}, { ja })).toEqual({ lief: true, spaeter: true, text: JA_SPAETER_TEXT }); expect(getan).toBe(0);
    expect(await jaSagen({ id: "t.ander", geste: "t.ander", ablauf: ANDER, status: "wartet_ja" }, {}, { ja })).toEqual({ lief: false, grund: "kein_recht" });
    expect(await jaSagen({ id: "t.plan", geste: "t.plan", ablauf: PLAN, status: "wartet_ja", darf_entscheiden: false, entscheidet: "Das entscheidet: Einsatzleitung." }, {}, { ja })).toMatchObject({ lief: false, text: "Das entscheidet: Einsatzleitung." });
  });
});
