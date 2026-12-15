// ============================================================
//  Z · ZAHLEN 1215 — LES CHIFFRES « falsch » DU REGISTRE, CONTRE LEUR VALEUR D'OR CORRIGÉE.
//  ROUGE AUJOURD'HUI, VOULU : chaque `it` attend une correction posée par un autre couloir (7, 8, 9, 10, 11-reste, 12, 13,
//  15) ; il passe au vert le jour où elle est posée — c'est sa recette. Ce fichier n'est PAS dans le delta vert de Z.
//  Aucun `.skip` : on le joue, on lit ses rouges, on les compte (voir docs/zahlen/REGISTER-1215.md, « falsch »).
//  E1 et E4 : les écarts entre écrans qui ne disent pas pourquoi (dernier maillon ; ce qui est compté).
//  Clés du train, horloge figée (15.12.2026, 10:00 Berlin), UTC et Europe/Berlin. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { JETZT } from "./welt.js";

const REG = JSON.parse(fs.readFileSync(path.join(process.cwd(), "docs/zahlen/REGISTER-1215.json"), "utf8"));
const gold = (id) => REG.zeilen.find((z) => z.id === id).gold;
const txt = (x) => JSON.stringify(x).replace(/ |\\u00a0/g, " ");
let M;
beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(JETZT));
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k),
    key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  M = await import("./_messen.js");
  await M.karteSetzen("train");
});
afterAll(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("Korrektur 7 — Vorausblick › Machbarkeit je KW : même dénominateur que l'Abdeckung, et dire ce qui est compté", () => {
  for (const id of ["Z-VO2-02", "Z-VO2-03"]) {
    it(`${id} : ${gold(id).anzeige}`, async () => {
      const { kachel, fehlen, defizit } = await M.WARTET[id]();
      expect(Number(kachel.wert), "le chiffre = les postes qui manquent = le déficit de l'Abdeckung").toBe(Number(gold(id).wert));
      expect(Number(kachel.wert)).toBe(fehlen);
      expect(Number(kachel.wert)).toBe(defizit);
      expect(`${kachel.wert} ${kachel.fuss}`, "la tuile dit ce qu'elle compte").toMatch(/Posten/);
    }, 120000);
  }
  it("E4 : 1 Kasten × 3 SI — la tuile, Woche prüfen et l'Abdeckung disent le même nombre, avec son unité", async () => {
    for (const id of ["Z-VO2-02", "Z-VO2-03"]) {
      const { kachel, fehlen, defizit } = await M.WARTET[id]();
      expect([Number(kachel.wert), fehlen], id).toEqual([defizit, defizit]);
      expect(`${kachel.wert} ${kachel.fuss}`, id).toMatch(/Posten/);
    }
  }, 120000);
});

describe("Korrektur 8 — fenêtre, base et dernier maillon écrits partout", () => {
  const held = (t) => t.slice(t.indexOf("‹ KW 50"), t.indexOf("‹ Frühere Woche"));
  it(`Z-LEI-11 : ${gold("Z-LEI-11").anzeige}`, async () => {
    const { t } = await M.WARTET["Z-LEI-11"]();
    expect(held(t)).toContain("0 von 563,2 Std · KW 50");
    expect(held(t), "le dernier maillon nommé").toContain("„Bilanz“");
  }, 120000);
  it("E1 : Lage 0 % · Kette 44,9 % · Ziele 91,7 % — la Lage nomme son dernier maillon comme les deux autres", async () => {
    const { t } = await M.WARTET["Z-LEI-11"]();
    expect((await M.MESSEN["Z-ZIE-01"]()).anzeige).toMatch(/bis „Nachgewiesen“ .*KW 49–50/);
    expect((await M.MESSEN["Z-KET-05"]()).anzeige).toMatch(/bis „Nachgewiesen“/);
    expect(held(t)).toMatch(/„(Bilanz|Nachgewiesen|Freigegeben)“/);
  }, 120000);
});

describe("Korrektur 9 — Kraftstoff : « unbekannt » au lieu de 0,00 €, le sous-total connu à part", () => {
  it(`Z-KRA-01 : ${gold("Z-KRA-01").anzeige}`, async () => {
    const t = await M.WARTET["Z-KRA-01"]();
    expect(t.wert).toMatch(/unbekannt/);
    expect(t.wert).not.toMatch(/0,00/);
    expect(t.fuss).toContain("0 von 7");
  }, 120000);
  it(`Z-KRA-02 : ${gold("Z-KRA-02").anzeige}`, async () => {
    const t = await M.WARTET["Z-KRA-02"]();
    expect(t.wert).toMatch(/unbekannt/);
    expect(`${t.wert} ${t.fuss}`, "le sous-total connu, séparé").toContain("21,50 €");
    expect(`${t.wert} ${t.fuss}`).toMatch(/7 (ohne Betrag|Fahrten ohne)/);
  }, 120000);
});

describe("Korrektur 10 — « Hebel starten » : proposé, exécuté, vérifié", () => {
  it(`Z-REG-05 : ${gold("Z-REG-05").anzeige}`, async () => {
    const { t } = await M.WARTET["Z-REG-05"]();
    expect(t.marke, "aucun gain crédité sans preuve d'exécution").not.toBe("Wirkt");
    expect(txt(t)).toMatch(/(nicht|ohne) (belegt|nachgewiesen|Nachweis|geprüft)/i);
  }, 120000);
});

describe("Korrektur 11 (reste) — les rapports dus distincts de la journée en cours", () => {
  it(`Z-TEAM-03 : ${gold("Z-TEAM-03").anzeige}`, async () => {
    const { lage } = await M.WARTET["Z-TEAM-03"]();
    const t = txt(lage);
    expect(t).toContain("117");
    expect(t).toMatch(/16[^0-9]{0,30}heute|heute[^0-9]{0,30}16/);
  }, 120000);
});

describe("Korrektur 12 — « 765 Katalogeinträge, heute 0 ausgeführt »", () => {
  it(`Z-REG-02 : ${gold("Z-REG-02").anzeige}`, async () => {
    const { mitSpur, ohneSpur, nochNicht } = await M.WARTET["Z-REG-02"]();
    expect(txt(mitSpur)).toContain("765 Katalogeinträge");
    expect(txt(mitSpur)).toMatch(/heute 0 ausgeführt/);
    expect(txt(ohneSpur), "sans trace : jamais un 0 inventé").toMatch(/heute: nicht gelesen/);
    expect(txt(ohneSpur)).not.toMatch(/0 ausgeführt/);
    expect(txt(nochNicht), "trace pas encore lue : aucun compte du jour").not.toMatch(/ausgeführt/);
  }, 120000);
});

describe("Korrektur 13 — « 69 Std. zu prüfen », jamais une perte définitive", () => {
  it(`Z-MON-04 : ${gold("Z-MON-04").anzeige}`, async () => {
    const { x } = await M.WARTET["Z-MON-04"]();
    const t = txt(x.kacheln);
    expect(t).toMatch(/69 Std\. zu prüfen/);
    expect(t).not.toMatch(/69 Std\. unter Soll/);
  }, 120000);
});

describe("Korrektur 15 — repos avec la semaine voisine ; durée au changement d'heure", () => {
  it(`Z-MAB-08 : ${gold("Z-MAB-08").anzeige}`, async () => {
    const m = await M.WARTET["Z-MAB-08"]();
    expect(m.fehlen).toBe(1);
  }, 120000);
  it(`Z-DST-01 : ${gold("Z-DST-01").anzeige}`, async () => {
    expect(await M.WARTET["Z-DST-01"]()).toEqual([9, 7]);
  }, 120000);
});
