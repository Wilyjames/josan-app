// ============================================================
//  r33 · DOKUMENTATION — wer die Schwellen regelt, ist ein benanntes Recht.
//
//  Koordination (Entscheid d): Die Schwellen hingen an einer im Code
//  geschriebenen Liste (["master","chefin"] in DokumentationBereich und
//  regelnSpeichern), außerhalb von role_permissions. Neu: sonder.doku_schwellen,
//  Saat 1:1 (Administrator, Geschäftsführung) — niemand gewinnt, niemand verliert.
//  Einstellbar im App (rechte_setzen), ohne Kopplung an ein Menü.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { w4Datenbank } from "../../../../scripts/w4/rollen-tabelle.mjs";
import { setRechteZeilen } from "../../../lib/rechteSpeicher.js";
import { hatRecht } from "../../../lib/rechte.js";
import { rechteKatalog } from "../../../lib/rechteKatalog.js";
import { MODUL_KARTE } from "../../../lib/rechteModulKarte.js";

vi.mock("../../../lib/storage.js", async (orig) => {
  const echt = await orig();
  const kv = new Map();
  return { ...echt, sGet: async (k, d) => (kv.has(k) ? kv.get(k) : d), sSet: async (k, v) => { kv.set(k, v); return true; } };
});
const { dokumentationRepository } = await import("../repository.js");

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
beforeAll(async () => { db = await w4Datenbank(); }, 120000);
afterAll(() => setRechteZeilen([]));

describe("die Saat: dieselben Halter wie bisher", () => {
  it("role_permissions trägt sonder.doku_schwellen genau für Administrator und Geschäftsführung", async () => {
    const r = (await q("select rolle::text as r from public.role_permissions where permission = 'sonder.doku_schwellen' order by 1")).map((x) => x.r);
    expect(r).toEqual(["administrator", "geschaeftsfuehrung"]);
    const k = await q("select art, standard from public.rechte_katalog where recht = 'sonder.doku_schwellen'");
    expect(k).toEqual([{ art: "sonder", standard: ["master", "chefin"] }]);
  });

  it("der Code-Katalog kennt das Recht mit demselben Standard, ohne Menü-Kopplung", () => {
    const e = rechteKatalog().find((x) => x.recht === "sonder.doku_schwellen");
    expect(e && e.standard).toEqual(["master", "chefin"]);
    for (const m of Object.values(MODUL_KARTE)) expect(m.liest).not.toContain("sonder.doku_schwellen");
  });
});

describe("Schirm und Repository lesen das Recht, keine Liste mehr", () => {
  it("die geschriebene Liste ist weg", () => {
    const S = fs.readFileSync(new URL("../components/DokumentationBereich.jsx", import.meta.url), "utf8");
    const R = fs.readFileSync(new URL("../repository.js", import.meta.url), "utf8");
    expect(S).not.toContain('REGELT_SCHWELLEN = ["master", "chefin"]');
    expect(S).toContain("hatRecht(DOKU_SCHWELLEN_RECHT, drole)");
    expect(R).not.toContain('["master", "chefin"].includes(clean(drole))) throw new Error("Nur Geschäftsführung');
    expect(R).toContain('hatRecht("sonder.doku_schwellen", clean(drole))');
  });

  it("aus der Tabelle: GF darf, Teamleiter/QM nicht — und ein im App erteiltes Recht wirkt sofort", async () => {
    setRechteZeilen(await q("select rolle::text as rolle, permission from public.role_permissions"));
    expect(hatRecht("sonder.doku_schwellen", "chefin")).toBe(true);
    expect(hatRecht("sonder.doku_schwellen", "master")).toBe(true);
    expect(hatRecht("sonder.doku_schwellen", "teamleiter")).toBe(false);
    expect(hatRecht("sonder.doku_schwellen", "qm")).toBe(false);
    await expect(dokumentationRepository.regelnSpeichern({ schwellen: {}, drole: "teamleiter", akteur: "T" }))
      .rejects.toThrow(/Schwellen/);
    await expect(dokumentationRepository.regelnSpeichern({ schwellen: {}, drole: "chefin", akteur: "G" }))
      .resolves.toBeTruthy();
    // Der Administrator erteilt es dem Teamleiter (rechte_setzen schreibt die Zeile).
    await q("insert into public.role_permissions (rolle, permission) values ('teamleiter', 'sonder.doku_schwellen')");
    setRechteZeilen(await q("select rolle::text as rolle, permission from public.role_permissions"));
    expect(hatRecht("sonder.doku_schwellen", "teamleiter")).toBe(true);
    await expect(dokumentationRepository.regelnSpeichern({ schwellen: {}, drole: "teamleiter", akteur: "T" }))
      .resolves.toBeTruthy();
  });
});
