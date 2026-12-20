// ============================================================
//  M3 fix-gros2 (08.12.2026) — AUS = L'APP D'AVANT, OCTET POUR OCTET.
//  Rend les quatre écrans du lot (DokumentAnsicht, BaustellenPostfach,
//  DiagnoseView, DatencenterView) dans des mondes fixes, SANS l'interrupteur,
//  et écrit le md5 de chaque rendu (« MD5 <scène> <hash> »). Le même fichier,
//  joué sur b27562e58a, doit écrire les mêmes md5 (le BLOQUANT 1, corrigé sans
//  clé, ne change rien ici : les Aushänge du monde visent « alle »).
//  Le fichier n'importe que ce qui existe déjà à la base. Données inventées.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createHash } from "node:crypto";
import fs from "node:fs";
import process from "node:process";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), modusFuer: () => "kv" }));
const mem = new Map();
globalThis.window = globalThis.window || Object.assign(globalThis, {
  localStorage: { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: () => null, length: 0 },
  addEventListener: () => {}, removeEventListener: () => {}, location: { href: "http://localhost/", search: "", hash: "" },
});
await import("../../lib/dokument/pdf.js");
const O = await import("../../lib/dokument/objekt.js");
const { gabaritFuerDokument } = await import("../../lib/dokument/gabarite.js");
const DokumentAnsicht = (await import("../../modules/dateien/components/DokumentAnsicht.jsx")).default;
const BaustellenPostfach = (await import("../../modules/dateien/components/BaustellenPostfach.jsx")).default;
const DiagnoseView = (await import("../../modules/diagnose/components/DiagnoseView.jsx")).default;
const DatencenterView = (await import("../../modules/datencenter/components/DatencenterView.jsx")).default;
const { QueryClient, QueryClientProvider } = await import("@tanstack/react-query");
const { ANSCHLAEGE_QK } = await import("../../modules/anschlaege/repository.js");

vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-08T10:00:00Z"));   // l'heure de la page est fixe : deux jeux comparables
const md5 = (s) => createHash("md5").update(s).digest("hex");
const szenen = [];
const merke = (name, html) => { szenen.push([name, md5(html), html.length]); return html; };

const dok = (zustand, extra = {}) => O.normDokument({ id: "dok-md5-" + zustand.replace(/\W/g, ""), wurzel: "dok-md5", version: 1,
  vorlage: "baustellen-checkliste", vorlageVersion: "3", zustand, felder: {},
  zeitraum: { von: "2026-10-26", bis: "2026-10-26" }, erstelltAm: "2026-10-26T08:00:00Z", ...extra });
const RUECK = { rueckgabe: { dateiId: "f-rueck", name: "signiert.pdf", ts: "2026-10-27T08:00:00Z" } };
const WOCHE = (tag, monday, titel, addr) => ({ tag, monday, blocks: [{ addr, titles: Array(7).fill(titel), days: [{ uhrzeit: "07:00-15:00", anr: "A-7" }], pers: [], mat: [] }] });
const W1 = WOCHE("03.08-09.08.26", "2026-08-02T22:00:00.000Z", "Nordbogen", "Gleis 4");
const W2 = WOCHE("10.08-16.08.26", "2026-08-09T22:00:00.000Z", "Nordbogen", "Hafenstraße 9");

describe("AUS · md5 des quatre écrans", () => {
  it("DokumentAnsicht, chaque état, avec et sans retour", () => {
    for (const z of O.DOKUMENT_ZUSTAENDE) for (const r of [false, true]) {
      const d = dok(z, r ? RUECK : {});
      merke(`DA ${z}${r ? " +rueck" : ""}`, renderToStaticMarkup(h(DokumentAnsicht, { dokument: d, kette: [d], gabarit: gabaritFuerDokument(d),
        darfSchreiben: true, akteur: "Frida Muster", onZustand: async () => ({}), onNeueVersion: async () => ({}), onRueckgabe: async () => ({}),
        onAppSenden: async () => ({}), darfSenden: true, empfaenger: r ? [] : null })));
    }
  });
  it("BaustellenPostfach : un et deux chantiers homonymes, registre, Aushang « alle »", () => {
    for (const [name, weeks, drole] of [["BP 1 master", [W1], "master"], ["BP 2 homonymes master", [W1, W2], "master"], ["BP 1 einsatzleiter", [W1], "einsatzleiter"]]) {
      const c = new QueryClient();
      c.setQueryData(ANSCHLAEGE_QK, { items: [{ id: "a1", titel: "Hausweit", text: "t", zielgruppe: "alle", ts: "2026-08-03T08:00:00Z" }] });
      merke(name, renderToStaticMarkup(h(QueryClientProvider, { client: c }, h(BaustellenPostfach, {
        data: { weeks, stammdaten: {} }, lnState: {}, drole, toast: () => {}, updateWeek: () => {}, baustelleKey: `${W1.tag}|0`,
        rechnreg: { rows: [{ nr: "RE-1", anr: "A-7", betrag: 100 }] } }))));
    }
  });
  it("DiagnoseView : lecture seule et Administrator", () => {
    for (const nurLesen of [true, false]) {
      merke(`DV nurLesen=${nurLesen}`, renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() },
        h(DiagnoseView, { week: { blocks: [] }, lnState: {}, mitarbeiter: [], antraege: [], toast: () => {}, nurLesen, drole: "master" }))));
    }
  });
  it("DatencenterView : master et qm", () => {
    for (const drole of ["master", "qm"]) {
      merke(`DC ${drole}`, renderToStaticMarkup(h(QueryClientProvider, { client: new QueryClient() },
        h(DatencenterView, { data: { weeks: [W1], stammdaten: {} }, toast: () => {}, drole }))));
    }
  });
  it("bilan", () => {
    const zeilen = [...szenen.map(([n, m, l]) => `MD5 ${n} ${m} ${l}`), `MD5 GESAMT ${md5(szenen.map((s) => s[1]).join(","))} ${szenen.length}`];
    if (process.env.MD5_OUT) fs.writeFileSync(process.env.MD5_OUT, zeilen.join("\n") + "\n");   // le bilan à comparer avec la base
    console.log(zeilen.join("\n"));
    expect(szenen.length).toBeGreaterThan(10);
  });
});
