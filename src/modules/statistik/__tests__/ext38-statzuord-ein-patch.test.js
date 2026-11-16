// ============================================================
//  EXT-38 · 28.10.2026 — « statzuord 2× » (Koordinator #20 6479000394, Prod P15 :
//  à l'ouverture de la Kosten-Zuordnung, DEUX écritures du Verlauf là où une est attendue).
//  CAUSE : le dépôt d'ouverture (`useRentabilitaet` → `lohnkostenAblegen`) repart
//  quand `roh.res` change d'identité (données qui arrivent) ; la marque « déjà
//  tenté sur cette page » (ABLAGE_VERSUCHT) ne se pose qu'APRÈS l'écriture. Deux
//  passages rapprochés lisent donc tous deux l'ancien agrégat, et écrivent
//  tous deux : 2 × sSet(lohnkosten) + 2 × logEreignis (state:eventlog).
//   ① deux dépôts SIMULTANÉS du même agrégat : une écriture, une ligne de Verlauf ;
//     les deux appelants reçoivent la même réponse ;
//   ② inchangé : deux agrégats différents s'écrivent tous deux ; un dépôt
//     refait APRÈS la réponse ne réécrit pas ; après un refus, un second essai
//     simultané ne réécrit pas non plus.
//  ROUGE SANS LE FIX : ① compte 2 lignes.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import * as lk from "../lohnkosten.js";

const zeilen = () => (JSON.stringify(MEM).match(/lohnkosten_hinterlegt/g) || []).length;
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); lk._ablageVersuchtLeeren();
  setVerlaufAkteur({ name: "Chefin", rolle: "GF", drole: "chefin" }); });

describe("EXT-38 statzuord — un dépôt d'ouverture, une écriture", () => {
  it("① deux dépôts simultanés du même agrégat : une écriture, une ligne de Verlauf", async () => {
    const [a, b] = await Promise.all([lk.lohnkostenAblegen("2026-10", { A: 10000, B: 500 }), lk.lohnkostenAblegen("2026-10", { B: 500, A: 10000 })]);
    expect(zeilen()).toBe(1);
    expect(a.geschrieben).toBe(true);
    expect(b).toEqual(a);
    expect((await lk.lohnkostenRepository.liste())["2026-10"]).toMatchObject({ A: 10000, B: 500 });
  });
  it("② inchangé : agrégats différents → deux écritures ; refait après la réponse → rien", async () => {
    await Promise.all([lk.lohnkostenAblegen("2026-10", { A: 1 }), lk.lohnkostenAblegen("2026-11", { A: 2 })]);
    expect(zeilen()).toBe(2);
    const r = await lk.lohnkostenAblegen("2026-10", { A: 1 });
    expect(r.geschrieben).toBe(false);
    expect(zeilen()).toBe(2);
    await lk.lohnkostenAblegen("2026-10", { A: 3 });
    expect(zeilen()).toBe(3);
    expect((await lk.lohnkostenRepository.liste())["2026-10"]).toMatchObject({ A: 3 });
  });
  it("② sans le droit : deux essais simultanés, aucune écriture, le même mot", async () => {
    setVerlaufAkteur({ name: "Statistik", rolle: "Statistiker", drole: "statistiker" });
    const [a, b] = await Promise.all([lk.lohnkostenAblegen("2026-10", { A: 1 }), lk.lohnkostenAblegen("2026-10", { A: 1 })]);
    expect(zeilen()).toBe(0);
    expect(a.fehler).toMatch(/Berechtigung/);
    expect(b.fehler).toBe(a.fehler);
  });
});
