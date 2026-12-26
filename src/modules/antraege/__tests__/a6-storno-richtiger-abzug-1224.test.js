// A6 (24.12.2026) — une coupe se retire par ce qu'elle EST (am, monat, betrag), plus par son rang : deux fenêtres, ou le
// Zwilling (rang fixe 0), retiraient la coupe d'à côté. Portes réelles, magasin en mémoire. Données inventées.
import { it, expect, beforeEach, afterEach, vi, describe } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { sonstigeAntraegeRepository as R } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { LOHN_REPRISE } from "../../../lib/vernetzung/wirkung/paieReprise.js";

const NOV = { monat: "2026-11", betrag: 100, am: "2026-11-10T09:00:00.000Z" }, DEZ = { monat: "2026-12", betrag: 80, am: "2026-12-10T09:00:00.000Z" };
const KEY = "state:sonstige_antraege";
const legen = (abzuege) => sSet(KEY, { antraege: [{ id: "v", typ: "vorschuss", mitarbeiterId: "ma-1", name: "Joris Fernbach", betrag: 300, status: "genehmigt", abzugFaellig: "2026-11-15", entschiedenAm: "2026-11-02T09:00:00.000Z", abzuege }] });
const monate = async () => (await sGet(KEY, null)).antraege[0].abzuege.map((z) => z.monat);
const weg = (rest) => R.abzugStornieren({ id: "v", grund: "Irrtum", akteur: "Lohn", rolle: "lohn", ...rest });
const zwilling = (id) => LOHN_REPRISE["lo.DL.lohn.vorschussAbziehen." + id];
const E = { id: "v", rolle: "lohn", grund: "Irrtum" };
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-12T09:00:00.000Z"));
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); _resetDemo(); setVerlaufAkteur({ name: "Lohn", rolle: "Lohnbuchhaltung" });
});
afterEach(() => { vi.useRealTimers(); });

describe("la porte", () => {
  it("deux fenêtres retirent la même coupe : la seconde est refusée, décembre reste", async () => {
    await legen([NOV, DEZ]);
    await weg({ abzugIndex: 0, abzug: NOV });
    await expect(weg({ abzugIndex: 0, abzug: NOV })).rejects.toThrow(/bitte neu laden/);
    expect(await monate()).toEqual(["2026-12"]);
  });
  it("le rang a bougé : c'est la coupe choisie qui part", async () => {
    await legen([DEZ, NOV]);
    await weg({ abzugIndex: 0, abzug: NOV });
    expect(await monate()).toEqual(["2026-12"]);
  });
  it("sans identité (ancien appel) : le rang, comme avant", async () => {
    await legen([NOV, DEZ]); await weg({ abzugIndex: 1 });
    expect(await monate()).toEqual(["2026-11"]);
  });
});

describe("le Zwilling", () => {
  it("Rückgängig d'un Abzug : le sien, pas le premier de la liste", async () => {
    await legen([NOV]);
    const g = zwilling("vorschussAbziehen"), erg = JSON.parse(JSON.stringify(await g.ausfuehren({ ...E, monat: "2026-12", betrag: null }, { mensch: true })));   // ein Mensch hat Ja gesagt ; ohne ihn liest der Lohn zuerst frisch (paieMonat1223.js#allein, 25.12.)
    expect(await monate()).toEqual(["2026-11", "2026-12"]);
    await g.rueckgaengig(E, {}, erg);
    expect(await monate()).toEqual(["2026-11"]);
  });
  it("« Abzug zurücknehmen » : un seul → lui ; plusieurs → refus, la personne choisit", async () => {
    const g = zwilling("abzugStornieren");
    await legen([NOV, DEZ]);
    await expect(g.ausfuehren(g.entwurf(E), {})).rejects.toThrow(/Mehrere Abzüge/);
    expect(await monate()).toEqual(["2026-11", "2026-12"]);
    await legen([DEZ]); await g.ausfuehren(g.entwurf(E), {});
    expect(await monate()).toEqual([]);
  });
});

it("l'écran envoie la coupe vue à l'ouverture du formulaire", () => {
  const t = readFileSync(new URL("../../lohn/components/LohnabzuegeTab.jsx", import.meta.url), "utf8");
  expect(t).toMatch(/setStoAbzug\(z\)/);
  expect(t).toMatch(/abzugStornieren\(\{[^}]*abzug: stoAbzug/);
});
