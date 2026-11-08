// ============================================================
//  r3638 · 01.11.2026 — K1-BAU-TEMPO-MAT : DER MATERIAL-SCHIRM RECHNET NICHT
//  MEHR QUADRATISCH.
//
//  Prod r363.7.1 (Deploy-Messung 01:24Z, CPU×4) : master/Material kalt 16,9 s,
//  warm 14,3 s, längste JS-Task 8,6 s bei nur 2–4 Requests — reine
//  Client-Rechenlast. Deploy-Profil 01:29Z : material/logic.js:127 (normName)
//  und :1795 (baustelleEnde).
//
//  Gemessen (Node, Datensatz unten) auf der Basis 5640c48a4 : `materialVerlauf`
//  26 s CPU, 147 774 000 Lesungen von Bewegungen — `materialPlanStatus` las je
//  (Artikel, Baustelle) die GANZE Liste sechsmal (unterwegsAnteile,
//  traegerAnteile, artikelStand …). `offeneRueckgaben` 6,5 Mio Lesungen und
//  `baustelleEnde` je (Artikel × Baustelle) über alle Wochen.
//
//  Fester Datensatz (_tempo-mat-welt.js) : 5200 Planzeilen, 180 Artikel,
//  3000 Bewegungen, 300 Rückgaben, 120 Baustellen.
//   ① DURCHLÄUFE (maschinenunabhängig) : jede Funktion der Schirm-Kette liest
//     die Bewegungen höchstens 5× (Basis : materialVerlauf 49 258×) ;
//   ② ZEIT : die ganze Kette des Schirms (materialVerlauf, offeneRueckgaben,
//     materialEngpass, lagerInventar, Status der Zeilen der Woche) unter
//     2500 ms CPU (Basis ≈ 28 000 ms ; Kopf ≈ 400–700 ms auf der überlasteten
//     Maschine) — gemessen unter dem Zeitbank-Schloss ;
//   ③ GLEICHHEIT : die Teilliste je Artikel gibt dieselben Antworten wie die
//     ganze Liste (artikelStand, traegerAnteile, unterwegsAnteile), der
//     Ein-Pass-Index dieselben Teillisten, `baustelleEnden` dasselbe Ende,
//     und jede Zeile des Verlaufs dasselbe Urteil wie materialPlanStatus.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  materialVerlauf, offeneRueckgaben, materialEngpass, lagerInventar, materialPlanStatus,
  artikelStand, traegerAnteile, unterwegsAnteile, baustelleEnde, normName,
} from "../../modules/material/logic.js";
import * as LOGIK from "../../modules/material/logic.js";
import { materialWelt, zaehlend, cpuMs } from "./_tempo-mat-welt.js";
import { unterZeitbankSchloss } from "../_zeitbank-schloss.js";

const HEUTE = new Date("2026-11-01T10:00:00Z");
const W = materialWelt();
const B = W.bewegungen.length;

function kette(welt, bew) {
  const opt = { inventar: welt.inventar, bewegungen: bew, rueckgaben: welt.rueckgaben };
  const plan = materialVerlauf(welt.weeks, opt);
  const radar = offeneRueckgaben(welt.inventar, bew, welt.weeks, HEUTE, welt.rueckgaben);
  const engpass = materialEngpass(welt.inventar, bew, welt.weeks, { now: HEUTE });
  const inv = lagerInventar(welt.inventar, plan, { bewegungen: bew });
  const woche = welt.weeks[welt.weeks.length - 1];
  const zeilen = [];
  for (const b of woche.blocks) { if (!b) continue; const t = b.titles.find(Boolean);
    for (const m of b.mat) zeilen.push(materialPlanStatus(m, t, welt.inventar, bew, welt.rueckgaben)); }
  return { plan, radar, engpass, inv, zeilen };
}

describe("r3638 TEMPO-MAT · Material-Schirm", () => {
  it("① Durchläufe : jede Funktion der Kette liest die Bewegungen höchstens 5×", () => {
    const opt = (bew) => ({ inventar: W.inventar, bewegungen: bew, rueckgaben: W.rueckgaben });
    const lesungen = {};
    const miss = (name, f) => { const [bew, z] = zaehlend(W.bewegungen); f(bew); lesungen[name] = z.n; };
    miss("materialVerlauf", (bew) => materialVerlauf(W.weeks, opt(bew)));
    miss("offeneRueckgaben", (bew) => offeneRueckgaben(W.inventar, bew, W.weeks, HEUTE, W.rueckgaben));
    miss("materialEngpass", (bew) => materialEngpass(W.inventar, bew, W.weeks, { now: HEUTE }));
    miss("lagerInventar", (bew) => lagerInventar(W.inventar, [], { bewegungen: bew }));
    console.log("[r3638 TEMPO-MAT ①] Lesungen je Funktion (B =", B, "):", JSON.stringify(lesungen));
    for (const [name, n] of Object.entries(lesungen)) expect(n, name).toBeLessThanOrEqual(5 * B);
  }, 600000);

  it("② Zeit : die Kette des Material-Schirms < 2500 ms CPU (fester Datensatz)", async () => {
    const { wert } = await unterZeitbankSchloss(() => {
      const klein = materialWelt({ wochen: 4, kaesten: 5, artikel: 20, bewegungen: 200 });
      kette(klein, klein.bewegungen);   // Aufwärmen (JIT), nicht gezählt
      return cpuMs(() => kette(W, W.bewegungen));
    });
    console.log(`[r3638 TEMPO-MAT ②] Material-Kette: ${wert.ms.toFixed(0)} ms CPU`);
    expect(wert.wert.plan.length).toBe(5200);
    expect(wert.ms).toBeLessThan(2500);
  }, 120000);

  it("③ Gleichheit : Teilliste je Artikel = ganze Liste ; Index = Filter ; baustelleEnden = baustelleEnde", () => {
    expect(typeof LOGIK.artikelBewegungen).toBe("function");
    expect(typeof LOGIK.bewegungenJeArtikel).toBe("function");
    expect(typeof LOGIK.baustelleEnden).toBe("function");
    const V = materialWelt({ vielfalt: true, wochen: 10, kaesten: 8, artikel: 40, bewegungen: 800, baustellen: 30 });
    V.bewegungen.push(null, ...V.bewegungen.slice(0, 5).map((b) => ({ ...b })));   // Lücke und doppelte Ids
    const voll = V.bewegungen;
    const index = LOGIK.bewegungenJeArtikel(voll);
    const paare = new Set();
    for (const b of voll) if (b) paare.add(`${b.artikelId}\u0001${b.baustelle}`);
    let geprueft = 0;
    for (const a of V.inventar) {
      const teil = LOGIK.artikelBewegungen(voll, a.id);
      expect(index(a.id)).toEqual(teil);
      expect(artikelStand(a, teil)).toEqual(artikelStand(a, voll));
      expect(artikelStand({ id: a.id }, teil)).toEqual(artikelStand({ id: a.id }, voll));
      for (const p of paare) {
        const [id, bs] = p.split("\u0001");
        if (id !== a.id) continue;
        expect(traegerAnteile(teil, { artikelId: id, baustelle: bs, menge: 3 })).toEqual(traegerAnteile(voll, { artikelId: id, baustelle: bs, menge: 3 }));
        expect(unterwegsAnteile(teil, { artikelId: id, baustelle: bs })).toEqual(unterwegsAnteile(voll, { artikelId: id, baustelle: bs }));
        geprueft += 1;
      }
    }
    expect(geprueft).toBeGreaterThan(300);
    const enden = LOGIK.baustelleEnden(V.weeks);
    const titel = new Set(["", "—", null, "Nirgendwo", " baustelle 3 "]);
    for (const w of V.weeks) for (const b of w.blocks) if (b) titel.add(b.titles.find(Boolean));
    for (const t of titel) expect(String(enden(t)), String(t)).toBe(String(baustelleEnde(V.weeks, t)));
    const zeilen = materialVerlauf(V.weeks, { inventar: V.inventar, bewegungen: voll, rueckgaben: V.rueckgaben });
    for (const v of zeilen) {
      const m = V.weeks[v.wi].blocks[v.bi].mat[v.mi];
      const a = materialPlanStatus(m, v.baustelle, V.inventar, voll, V.rueckgaben);
      expect([v.statusAutomatisch, v.artikelId, v.standort]).toEqual([a.status, m.artikelId || a.artikelId || null, m.standort || a.standort]);
    }
    expect(normName("  Leit  Kegel ")).toBe("leit kegel");
    expect(normName(null)).toBe("");
  });
});
