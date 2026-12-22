// PLAN 1222 · STUNDE — le contrat : les listes sont celles de l'app, la donnée d'essai est conforme, le contrôleur voit les fautes.
import { describe, it, expect } from "vitest";
import * as V from "../_vertrag.js";
import { probeStand } from "../_probe.js";
import { GLIEDER, BEDINGUNGEN, SOLL_QUELLEN } from "../../../../../zwillingRegler/stundenKette.js";
import { PROFIL_REGELKREISE } from "../../../../../zwillingRegler/etape4/profilRegelkreis.js";
const kurz = (l) => l.map(({ key, label, profil }) => ({ key, label, profil }));

describe("le contrat = les listes de l'app", () => {
  it("7 Glieder, 8 Bedingungen, 15 Profile, 6 rangs", () => {
    expect(kurz(V.GLIEDER)).toEqual(kurz(GLIEDER));
    expect(kurz(V.BEDINGUNGEN)).toEqual(kurz(BEDINGUNGEN));
    expect([...V.PROFILE]).toEqual(Object.keys(PROFIL_REGELKREISE));
    expect(Object.entries(V.HERKUNFT).map(([k, h]) => [h.rang, k])).toEqual(SOLL_QUELLEN.map((q) => [q.rang, q.key]));
  });
});
describe("la donnée d'essai", () => {
  it("est conforme, additions comprises, et porte tous les cas", () => {
    const s = probeStand();
    expect(V.standPruefen(s)).toEqual([]);
    expect(s.summe.verlust).toBe(39.75);
    expect(s.glieder.some((g) => g.messung.geschaetzt)).toBe(true);
    expect(s.glieder.some((g) => g.messung.nichtGelesen)).toBe(true);
    expect(s.glieder.some((g) => g.offenStunden > 0)).toBe(true);
  });
});
describe("le contrôleur", () => {
  it("un Ist sans source, un Soll sans origine, une heure cachée : vus", () => {
    const s = probeStand(); s.glieder[1].messung.istQuelle = null; s.glieder[2].messung.sollHerkunft = null; s.projekte[0].verlustStunden += 1;
    const f = V.standPruefen(s).join("\n");
    expect(f).toContain("Ist ohne Quelle"); expect(f).toContain("Soll ohne Herkunft"); expect(f).toContain("Summe Projekte");
  });
  it("une heure ne renaît pas en route : « Nachgewiesen » plus grand que « Durchgeführt » est refusé", () => {
    const s = probeStand(), m = s.glieder[4].messung; Object.assign(m, V.messung({ ...m, ist: 82.5, istQuelle: "LN", istZeit: "2026-12-22T10:00:00Z", geschaetzt: false })); delete m.nichtGelesen;
    Object.assign(s.glieder[3].messung, { ist: 75, geschaetzt: false }); s.glieder[3].offenStunden = 0;
    expect(V.standPruefen(s).join("\n")).toMatch(/ist mehr als „Durchgeführt“ 75 Std\./);
  });
  it("messung : pas lu = null + source, jamais 0 ; hors heures : écart dans l'unité propre", () => {
    expect(V.messung({ soll: 5, sollHerkunft: V.herkunft("start"), nichtGelesen: "X" })).toMatchObject({ ist: null, abstandStunden: null, nichtGelesen: "X" });
    expect(V.messung({ soll: 0, sollHerkunft: V.herkunft("start"), ist: 2, einheit: "Fälle", wenigerIstBesser: true })).toMatchObject({ abstandStunden: null, abstand: 2 });
    expect(V.messung({ soll: 10, sollHerkunft: V.herkunft("start"), ist: 6, offen: 3 }).abstandStunden).toBe(1);
    expect(V.messung({ soll: 0, sollHerkunft: V.herkunft("fristen"), ist: 0, offen: 400 }).abstandStunden).toBe(0);
    expect(V.messung({ soll: 5, sollHerkunft: V.herkunft("start"), ist: 7, offen: 400 }).abstandStunden).toBe(-2);
  });
  it("addition : le reste est toujours nommé", () => {
    expect(V.addition(10, [4, 4])).toEqual({ stunden: 8, rest: 2, gruende: [{ text: "nicht zugeordnet", stunden: 2 }] });
    expect(V.addition(10, [4, 4], [{ text: "Bilanz je Projekt", stunden: 2 }]).gruende).toEqual([{ text: "Bilanz je Projekt", stunden: 2 }]);
    expect(V.addition(7.8, [7.75]).gruende[0].text).toBe("Rundung");
  });
});
