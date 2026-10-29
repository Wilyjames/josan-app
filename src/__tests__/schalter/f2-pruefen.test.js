// Bank für scripts/schalter/f2-pruefen.mjs — nur lesend, Prod nur mit --nur-lesen-prod.
import { describe, it, expect } from "vitest";
import { F2_GRUPPEN, PRODUKTION, STAGING, zielAus, gruppenAus, planZeilen, sqlLesen, hinein, urteil, main } from "../../../scripts/schalter/f2-pruefen.mjs";

describe("schalter F2 – Prüf-Skript", () => {
  it("Prod-Ref ohne --nur-lesen-prod → Exit 2, mit → Prod; ohne Ziel/unbekannt → 2", async () => {
    expect(zielAus(["--ref", PRODUKTION]).exit).toBe(2);
    expect(zielAus(["--ref", PRODUKTION, "--nur-lesen-prod"]).ref).toBe(PRODUKTION);
    expect(zielAus(["--staging"]).ref).toBe(STAGING);
    expect(zielAus([]).exit).toBe(2);
    expect(zielAus(["--ref", "fremd"]).exit).toBe(2);
    let gerufen = 0;
    const code = await main(["--ref", PRODUKTION], { abfrage: async () => { gerufen++; return []; }, log: () => {} });
    expect(code).toBe(2);
    expect(gerufen).toBe(0);
  });

  it("Reihenfolge: acht Gruppen, Lohn/Büro zuletzt, keine Domäne doppelt", () => {
    expect(F2_GRUPPEN.map((g) => g.gruppe)).toEqual(["unterkunft", "fahrgemeinschaft", "statistik_qm", "planung", "kanaele", "dateien", "legacy", "lohn_buero"]);
    const alle = F2_GRUPPEN.flatMap((g) => g.domaenen);
    expect(new Set(alle).size).toBe(alle.length);
    expect(gruppenAus(["--gruppe", "nix"])).toBeNull();
  });

  it("SQL ist nur lesend und in read only + rollback", () => {
    for (const d of F2_GRUPPEN.flatMap((g) => g.domaenen)) {
      const q = hinein(sqlLesen(d));
      expect(q.startsWith("begin transaction read only;")).toBe(true);
      expect(q.trimEnd().endsWith("rollback;")).toBe(true);
      expect(q).not.toMatch(/\b(insert|update|delete|drop|alter|truncate)\b/i);
      expect(q).not.toMatch(/kv_lese_paritaet\([^)]*true/);
    }
    expect(() => sqlLesen("x'; drop table y; --")).toThrow();
  });

  it("Urteil: Parität 0 + Spiegel an = bereit; jede Abweichung = nicht bereit; fehlende Quelle = nicht bereit", () => {
    const ok = { spiegel_an: true, modus: "kv", abweichungen_24h: 0, paritaet: { schluessel: 1, gleich: 1 } };
    expect(urteil(ok).bereit).toBe(true);
    expect(urteil({ ...ok, spiegel_an: false }).bereit).toBe(false);
    expect(urteil({ ...ok, paritaet: { schluessel: 1, gleich: 0, abweichend: 1 } }).bereit).toBe(false);
    expect(urteil({ ...ok, abweichungen_24h: 2 }).bereit).toBe(false);
    expect(urteil(undefined).bereit).toBe(false);
  });

  it("Staging-Lauf: Exit 0 wenn alle bereit, 3 sonst; Ausgabe ohne Werte", async () => {
    const zeilen = [];
    const ok = async (_r, q) => [{ domaene: q.match(/domaene = '([a-z_0-9]+)'/)[1], spiegel_an: true, modus: "kv", abweichungen_24h: 0, paritaet: { schluessel: 1, gleich: 1 } }];
    expect(await main(["--staging"], { abfrage: ok, log: (...a) => zeilen.push(a.join(" ")) })).toBe(0);
    expect(await main(["--staging", "--gruppe", "lohn_buero"], { abfrage: async () => [], log: () => {} })).toBe(3);
    expect(zeilen.join("\n")).not.toMatch(/SUPABASE|Bearer/);
  });

  it("plan offline: unterkunft/fahrgemeinschaft-Kopf steht im Register", () => {
    const z = planZeilen();
    expect(z.find((x) => x.domaene === "unterkunft").quelle).toBe(true);
    expect(z.find((x) => x.domaene === "fahrgemeinschaft").quelle).toBe(true);
  });
});
