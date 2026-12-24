// S4-VERBUNDEN · 23.12.2026 — le volet à l'écran, sa porte, ses droits ; clé AUS = le volet d'hier.
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import VerbundenKnopf from "../components/VerbundenKnopf.jsx";
import { verbundenHostSetzen, hostGeh, hostWelt } from "../verbundenHost.js";
import { quellenPlan, QUELLEN } from "../verbundenQuellen.js";
import { quellenFuer, EINS_ARTEN } from "../../../lib/smart/verbundenEins.js";
import VerbundenEins from "../components/VerbundenEins.jsx";
import { zielNehmen } from "../../suche/ziel.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { queryClient } from "../../../data/queryClient.js";

const WEEKS = [{ tag: "KW52", monday: new Date(2026, 11, 21, 12), blocks: [{ titles: Array(7).fill("Musterbau Nord"), days: Array.from({ length: 7 }, (_, d) => ({ sid: `s${d}`, uhrzeit: "08:00-16:00" })), pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 3 ? { gemeldet: "Anna Muster", funktion: "Sipo" } : {})) }] }] }];
const SD = { mitarbeiter: [{ id: "m1", name: "Anna Muster" }] };
afterEach(() => { verbundenHostSetzen(null); _readFromFuerBank({}); queryClient.clear(); });

const host = (extra = {}) => ({ file: { jetzt: "2026-12-23" }, weeks: WEEKS, stammdaten: SD, antraege: [], unterweisungen: [], drole: "master", allow: ["plan", "ln", "dokumente"], view: "dokumente", oeffne: vi.fn(), ...extra });

const html = (c, p) => renderToStaticMarkup(createElement(c, p));
const PERSON = { art: "person", name: "Anna Muster" };

describe("la clé", () => {
  const knopf = () => html(VerbundenKnopf, { objekt: PERSON, welt: { weeks: WEEKS, jetzt: "2026-12-23" }, offenAnfang: true });
  it("AUS : le volet d'hier, à l'octet ; AN : le volet neuf prend sa place", () => {
    _readFromFuerBank({ "smart.verbunden_alle": "ein" });
    const aus = knopf(); expect(aus).toContain("vb-stand");
    _readFromFuerBank({ "smart.verbunden_alle": "ein", "josan:zwilling_eins_1223": "ein" }); expect(knopf()).toBe(aus);   // seul « an » allume
    _readFromFuerBank({ "smart.verbunden_alle": "ein", "josan:zwilling_eins_1223": "an" }); const an = knopf(); expect(an).toContain("class=\"vbe\""); expect(an).not.toContain("vb-stand");
  });
});

describe("l'Akte d'une Baustelle", () => {
  it("« Verbunden » se lit sans clic, comme avant le 23.12.", () => {   // ordre du Chef, 24.12. : ce qui était visible le redevient
    const akte = readFileSync(new URL("../../projekte/components/AkteAnsicht.jsx", import.meta.url), "utf8");
    expect(akte).toMatch(/<VerbundenKnopf an offenAnfang objekt=\{\{ art: "baustelle"/);
  });
});

describe("le volet", () => {
  const voll = { jetzt: "2026-12-23", ketten: [], lnState: {} };
  it("la ligne entière est le bouton ; ce qui est vide, en route ou fermé tient en une phrase chacun", () => {
    verbundenHostSetzen(host());
    const h = html(VerbundenEins, { objekt: PERSON, welt: voll });
    expect(h).toMatch(/<button type="button" class="vbe-zeile" data-anker="verbunden-gehzu"><span class="vbe-haupt">Musterbau Nord/);
    expect(h).toContain("Do 24.12.2026"); expect(h).toContain("Wird gelesen"); expect(h).toMatch(/verbunden-leer">[^<]*Ketten/); expect(h).toMatch(/verbunden-gesperrt">[^<]*Fahrzeug/);
    expect(h).not.toMatch(/Quelle|Profil übergeben|undefined|NaN/);
  });
  it("sans la coque : du texte, aucun bouton mort", () => { expect(html(VerbundenEins, { objekt: PERSON, welt: { ...voll, weeks: WEEKS } })).not.toContain("verbunden-gehzu"); });
  it("une demande interdite à ce profil n'entre pas dans le monde", () => {
    const antraege = [{ id: "a", typ: "vorschuss", name: "Anna Muster", status: "eingereicht" }];
    expect(hostWelt(host({ antraege, drole: "material" })).antraege).toEqual([]);
  });
});

describe("la porte", () => {
  it("la cible attend sur la ligne exacte, la semaine part avec", () => {
    const h = host(); verbundenHostSetzen(h);
    expect(hostGeh({ view: "ln", such: "box:KW52|0|box", extra: { seg: "zeitraum" }, weekTag: "KW52" })).toBe(true);
    expect(h.oeffne).toHaveBeenCalledWith({ view: "ln", weekTag: "KW52" });
    expect(zielNehmen("ln")).toMatchObject({ schluessel: "box:KW52|0|box", extra: { seg: "zeitraum" } });
  });
  it("un écran fermé : la coque juge, aucune cible ne traîne", () => {
    const h = host({ oeffne: vi.fn(() => false) }); verbundenHostSetzen(h);
    expect(hostGeh({ view: "rentab", such: "baustelle:x" })).toBe(false); expect(zielNehmen("rentab")).toBeNull();
  });
  it("sans coque : rien ne s'ouvre, rien n'est inventé", () => { expect(hostGeh({ view: "plan" })).toBe(false); expect(hostWelt()).toEqual({}); });
});

describe("les lectures", () => {
  it("chaque source d'un objet a un lecteur, ou vient de l'hôte", () => {
    const vomHost = ["file", "weeks", "stammdaten", "antraege", "unterweisungen", "materialVerlauf", "lohnRes"];
    const lesbar = QUELLEN.flatMap((q) => q.fuer);
    for (const a of EINS_ARTEN) for (const q of quellenFuer(a)) expect([a, q, lesbar.includes(q) || vomHost.includes(q)]).toEqual([a, q, true]);
  });
  it("ce que l'écran a lu ne se relit pas ; ce que le profil n'a pas ne se lit pas", () => {
    const r = quellenPlan(["lnState", "kraftstoff", "ketten"], { lnState: {} }, { darf: (v) => v === "plan", drole: "einsatzleiter" });
    expect(r.laden.map((q) => q.id)).toEqual(["ketten"]); expect(r.gesperrt).toEqual(["kraftstoff"]);
  });
});
