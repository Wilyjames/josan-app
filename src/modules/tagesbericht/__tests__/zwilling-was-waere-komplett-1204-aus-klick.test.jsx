// ============================================================
//  ZWILLING · « Was wäre » complet (lot T9, M10 04.12) — AUS À L'OCTET, AU CLIC. Mini-rendu sans DOM (mod-1111) : la carte
//  « Was wäre, wenn? » fermée, chaque scénario ouvert, puis lancé — avec affectations, sans, et avec affectations et dossiers
//  illisibles (19 scènes). Empreintes md5 prises sur la base 05c911c11 avec le MÊME fichier _was-waere-komplett-aus-klick.js
//  (fixtures/zwilling-was-waere-komplett-1204-aus.json). Sous la clé zwilling:was_waere_komplett_1204 absente, « aus », « AN »,
//  « true », « » ; et « an » avec tagesbericht:netz éteint (la carte n'existe pas). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { zeichnen, zuruecksetzen, abbauen } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { klickSzenen, KLICK_KARTE } from "./_was-waere-komplett-aus-klick.js";
import { md5, KOMPLETT_SCHLUESSEL } from "./_was-waere-komplett-aus.js";

const BASIS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/zwilling-was-waere-komplett-1204-aus.json"), "utf8"));
beforeEach(() => { zuruecksetzen(); globalThis.window = { addEventListener() {}, removeEventListener() {}, localStorage: { getItem: () => "zu", setItem() {} } }; });
afterEach(() => { abbauen(); delete globalThis.window; });

describe("lot T9 — AUS à l'octet, au clic", () => {
  it("19 scènes (fermée, ouverte, lancée × 3 scénarios × 3 variantes) : les md5 de la base sous toutes les formes d'AUS", () => {
    expect(Object.keys(BASIS.klick.md5)).toHaveLength(19);
    for (const w of [undefined, "aus", "AN", "true", ""]) {
      const s = klickSzenen({ zeichnen, zuruecksetzen }, w === undefined ? KLICK_KARTE : { ...KLICK_KARTE, [KOMPLETT_SCHLUESSEL]: w });
      expect(Object.keys(s).sort()).toEqual(Object.keys(BASIS.klick.md5).sort());
      for (const [n, t] of Object.entries(s)) expect(md5(t), `${n} ${w}`).toBe(BASIS.klick.md5[n]);
    }
  });
  it("« an » avec tagesbericht:netz éteint : les scènes de la clé absente (la base), à l'octet", () => {
    const s = klickSzenen({ zeichnen, zuruecksetzen }, { ...KLICK_KARTE, [KOMPLETT_SCHLUESSEL]: "an", "tagesbericht:netz": "aus" });
    for (const [n, t] of Object.entries(s)) expect(md5(t), n).toBe(BASIS.klick.md5[n]);
  });
  it("« an » : les scènes changent (la preuve que le banc voit la clé)", () => {
    const s = klickSzenen({ zeichnen, zuruecksetzen }, { ...KLICK_KARTE, [KOMPLETT_SCHLUESSEL]: "an" });
    expect(md5(s.zu)).not.toBe(BASIS.klick.md5.zu);   // quatre scénarios au lieu de trois
    expect(s.zu).toContain("Ereignis und Ausfall");
  });
});
