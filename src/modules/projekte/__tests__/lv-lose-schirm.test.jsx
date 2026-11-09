// lv-lose L2 (09.11.2026) — l'écran « LV & Lose » et ses deux écritures,
// par les portes EXISTANTES (projekte pour le LV, nachtrag pour le Nachtrag).
// Données inventées.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import { projekteRepository as R } from "../repository.js";
import { PROJEKTE_KEY } from "../logic.js";
import LvLosePanel from "../components/LvLosePanel.jsx";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); queryClient.clear(); });
afterEach(() => setVerlaufAkteur(null));
const als = (drole) => setVerlaufAkteur({ drole, name: drole + " (erfunden)" });
const los = { id: "los_M-1", projektNr: "M-1", titel: "Los 1", zeitraum: { von: "2026-12-01", bis: "2027-12-31" },
  positionen: [{ nr: "01.01.0010", kurztext: "[h] Einsatz", einheit: "h", preis: 10, mengeLV: 100, mengeNT: 0 }],
  abrufe: [{ ln: "LN 1", rechnungNr: "R-1", mengen: { "01.01.0010": 80 } }, { ln: "LN 2", rechnungNr: "", mengen: { "01.01.0010": 5 } }], rechnungsSchluessel: [] };
const rendre = (projekt, props = {}) => renderToStaticMarkup(
  <QueryClientProvider client={queryClient}><LvLosePanel projekt={projekt} darf darfNachtrag {...props} /></QueryClientProvider>);

describe("lv-lose · écran", () => {
  it("projet sans LV : l'invitation à importer, rien d'autre", () => {
    const html = rendre({ id: "p", titel: "P" });
    expect(html).toContain("Noch kein LV");
    expect(html).not.toContain("lv-positionen");
  });
  it("un Los en alarme : chiffres, LN abgezogen / offen, bouton Nachtrag", () => {
    queryClient.setQueryData(["projekte", "lv-rechnungen"], { reg: [{ nr: "R-1", anr: "M-1", netto: 800, von: "2026-12-01" }], zuordnung: { k: { nr: "R-1", bestaetigt: true } } });
    const html = rendre({ id: "p", lose: [los], vertrag: { vergabeNr: "V-1" } });
    expect(html).toContain('data-testid="lv-los-M-1"');
    expect(html).toContain("≤ 25 % Rest");
    expect(html).toContain("abgezogen");
    expect(html).toContain("ohne Rechnung");
    expect(html).toContain('data-testid="lv-nachtrag-beantragen"');
    expect(html).toContain("800,00 € / 1.000,00 €");
  });
  it("sans droit : ni saisie, ni import, ni bouton Nachtrag", () => {
    queryClient.setQueryData(["projekte", "lv-rechnungen"], { reg: [], zuordnung: {} });
    const html = rendre({ id: "p", lose: [los] }, { darf: false, darfNachtrag: false });
    expect(html).not.toContain("lv-ln-erfassen");
    expect(html).not.toContain("importieren");
    expect(html).not.toContain("lv-nachtrag-beantragen");
  });
  it("branché dans ProjekteBereich sur des lignes existantes (ancres intactes)", () => {
    const src = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8").split("\n");
    expect(src[35]).toMatch(/^import MachbarkeitPanel from "\.\/MachbarkeitPanel\.jsx"; import LvLosePanel/);
    expect(src[785]).toMatch(/^ {6}<\/div><LvLosePanel .*darf=\{darfProjekt\} darfNachtrag=\{darfSchreiben\}/);
  });
});

describe("lv-lose · écritures par les portes existantes", () => {
  it("le LV s'écrit dans le projet (droit projekte) ; un Nachtrag « budget » entre dans le circuit", async () => {
    als("projektmanager");
    const p = await R.anlegen({ titel: "Projekt LV (erfunden)", kunde: "K" }, "PM (erfunden)");
    await R.aendern(p.id, (x) => ({ lose: [...(x.lose || []), los] }), "PM (erfunden)");
    const gelesen = (await sGet(PROJEKTE_KEY, [])).find((x) => x.id === p.id);
    expect(gelesen.lose[0].abrufe.length).toBe(2);
    const n = await R.nachtragErfassen({ projektId: p.id, ref: "lv:los_M-1", typ: "budget", betreff: "Nachtrag LV M-1", begruendung: "01.01.0010: Rest 20 h / 100" }, "PM (erfunden)");
    expect(n.status).toBe("erfasst");
  });
  it("un profil sans droit projekte (Kraftstoff) ne peut pas écrire le LV", async () => {
    als("chefin");
    const p = await R.anlegen({ titel: "Projekt LV2 (erfunden)", kunde: "K" }, "GF (erfunden)");
    als("kraftstoff");
    await expect(R.aendern(p.id, { lose: [los] }, "KS (erfunden)")).rejects.toThrow(/Berechtigung|nicht schreiben/);
  });
});
