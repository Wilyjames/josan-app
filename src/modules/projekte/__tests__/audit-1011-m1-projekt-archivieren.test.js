// ============================================================
//  Audit métier 10.11.2026 · baustelle-ln m1 — décision de Proprietaire : un bouton « Archivieren » qui CACHE sans jamais
//  supprimer, et qu'on peut défaire. Le projet archivé sort de la liste (« Archiv anzeigen » le montre), son LV ne sonne
//  plus (lvAlarme) et ne compte plus au cockpit ; « Aus dem Archiv holen » le rend. Aucune migration : un champ du
//  projet, par la porte `aendern`. ROUGE sur b3166c1009, VERT après. (Baustelle : voir le rapport — Wochenplan.)
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { projekteRepository } from "../repository.js";
import { lvAlarme } from "../lvLose.js";
import { lvCockpitStand } from "../lvCockpit.js";
import { PROJEKTE_KEY } from "../logic.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
const LOS = { id: "los_P1", projektNr: "P1", positionen: [{ nr: "1", preis: 10, mengeLV: 100, mengeNT: 0 }], abrufe: [{ rechnungNr: "R1", mengen: { 1: 90 } }], rechnungsSchluessel: [] };
const CTX = { reg: [{ nr: "R1", anr: "P1", netto: 900, status: "offen" }], zuordnung: { a: { nr: "R1", bestaetigt: true } } };
const src = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");

describe("audit 10.11 ln m1 — Archivieren cache, ne supprime pas, se défait", () => {
  it("le projet archivé reste au magasin ; le LV ne sonne plus ; le cockpit ne le compte plus ; on le rend", async () => {
    const p = await projekteRepository.anlegen({ titel: "Fertig", kunde: "K", pnr: "P1" }, "PM");
    await projekteRepository.aendern(p.id, { lose: [LOS] }, "PM");
    const roh = () => sGet(PROJEKTE_KEY, []);
    expect(lvAlarme(await roh(), CTX).soll.length).toBeGreaterThan(0);
    await projekteRepository.aendern(p.id, { archiviert: true, archiviertAm: "2026-11-10T10:00:00Z", archiviertVon: "PM" }, "PM");
    expect((await roh()).find((x) => x.id === p.id)).toMatchObject({ archiviert: true });
    expect(lvAlarme(await roh(), CTX).soll).toEqual([]);
    expect(lvCockpitStand({ projekte: await roh(), ...CTX })).toBe(null);
    await projekteRepository.aendern(p.id, { archiviert: false, archiviertAm: null, archiviertVon: null }, "PM");
    expect(lvAlarme(await roh(), CTX).soll.length).toBeGreaterThan(0);
  });
  it("l'écran : bouton Archivieren / Aus dem Archiv holen, liste filtrée, « Archiv anzeigen » ; rien ne se décale", () => {
    expect(src).toMatch(/data-anker="pm-projekt-archivieren" onClick=\{projektArchivieren\}/);
    expect(src).toMatch(/const projektArchivieren = async \(\) => \{[^\n]*projekteRepository\.aendern\(projekt\.id, zurueck \? \{ archiviert: false/);
    expect(src).not.toMatch(/projektArchivieren[^\n]*loeschen\(/);
    expect(src).toMatch(/\{projekte\.filter\(\(p\) => \(zeigeArchiv \|\| !p\.archiviert\) && \(!pjKunde \|\| p\.kunde === pjKunde\)\)\.map\(\(p\) => \{/);   // 04.12 (M11, PROJEKT-FORMAT-1204) : la liste filtre aussi par Kunde (filtre de la VUE) — l'archive reste filtrée exactement comme avant
    expect(src).toMatch(/data-anker="projekte\.archiv-anzeigen"/);
    expect(src.split("\n")[785]).toMatch(/<LvLosePanel /);
    expect(src.split("\n")[35]).toMatch(/^import MachbarkeitPanel/);
  });
});
