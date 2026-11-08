// ============================================================
//  03.11.2026 (Inhaber) — « Attention à Safari : lorsqu'il y a un update c'est
//  difficile de neu laden l'app […] après l'update ça doit être possible
//  d'ouvrir l'app sur chaque browser ».
//  ① das harte Neuladen : eigene Caches löschen, Worker aktualisieren (NIE abmelden : Push-Abo), neu laden ;
//    hängt der Browser, wird trotzdem neu geladen ; fremde Caches bleiben ;
//  ② die drei Wege benutzen es (Chunk-Fehler, Fehlerschirm-Knopf, Boot-Wache) ;
//  ③ der Worker legt Seiten nur als /index.html ab, liefert sie von dort und
//    räumt alte Seiten je Adresse bei der Aktivierung.
// ============================================================
import fs from "node:fs";
import { describe, it, expect } from "vitest";
import { hartNeuLaden } from "../lib/hartNeuLaden.js";

const fenster = ({ regs = 2, keys = ["josan-cockpit-v2", "josan-sw-update-state", "fremd"], haengt = false } = {}) => {
  const log = { abgemeldet: 0, geloescht: [], reload: 0, uhr: [] };
  return { log, f: {
    location: { reload: () => { log.reload++; } },
    setTimeout: (fn, ms) => { log.uhr.push([fn, ms]); return 1; },
    navigator: { serviceWorker: { getRegistrations: () => (haengt ? new Promise(() => {}) : Promise.resolve(Array.from({ length: regs }, () => ({ unregister: async () => { log.abgemeldet++; return true; }, update: async () => { log.geprueft = (log.geprueft || 0) + 1; } })))) } },
    caches: { keys: async () => keys, delete: async (k) => { log.geloescht.push(k); return true; } },
  } };
};
const ruhe = () => new Promise((r) => setTimeout(r, 10));

describe("① hartNeuLaden", () => {
  it("löscht NUR josan-cockpit-*, fragt jeden Worker nach der neuen Fassung, meldet KEINEN ab (Push-Abo), lädt EINMAL neu", async () => {
    const { log, f } = fenster();
    expect(hartNeuLaden({ fenster: f })).toBe(true);
    await ruhe();
    expect(log.abgemeldet, "abmelden = das Push-Abonnement des Geräts wäre weg").toBe(0);
    expect(log.geprueft).toBe(2);
    expect(log.geloescht).toEqual(["josan-cockpit-v2"]);
    expect(log.reload).toBe(1);
    log.uhr[0][0]();   // die Frist läuft danach ab : kein zweites Neuladen
    expect(log.reload).toBe(1);
  });
  it("hängt der Browser (Safari) : die Frist lädt trotzdem neu", async () => {
    const { log, f } = fenster({ haengt: true });
    hartNeuLaden({ fenster: f });
    await ruhe();
    expect(log.reload).toBe(0);
    expect(log.uhr[0][1]).toBeLessThanOrEqual(3000);
    log.uhr[0][0]();
    expect(log.reload).toBe(1);
  });
  it("ohne Worker und Cache-API : sofort das normale Neuladen", () => {
    let n = 0;
    hartNeuLaden({ fenster: { location: { reload: () => n++ } } });
    expect(n).toBe(1);
  });
});

describe("② die Wege", () => {
  it("Chunk-Fehler, Fehlerschirm (Automatik und Knopf), Boot-Wache", () => {
    expect(fs.readFileSync("src/lib/neuladung.js", "utf8")).toMatch(/hartNeuLaden\(\{ fenster \}\)/);
    const fb = fs.readFileSync("src/components/FaulerBildschirm.jsx", "utf8");
    expect(fb).toMatch(/try \{ hartNeuLaden\(\); \}/);
    expect(fb).toMatch(/onClick=\{\(\) => hartNeuLaden\(\)\}/);
    expect(fb).not.toMatch(/onClick=\{\(\) => location\.reload\(\)\}/);
    const bw = fs.readFileSync("public/boot-wache.js", "utf8");
    expect(bw).toMatch(/caches\.keys\(\)/);
    expect(bw).toMatch(/setTimeout\(los, 2500\)/);
  });
});

describe("③ der Worker", () => {
  const sw = fs.readFileSync("public/sw.js", "utf8");
  it("jede frische Seite auch als /index.html abgelegt, Seiten von dort geliefert", () => {
    expect(sw).toMatch(/c\.put\("\/index\.html", seite\)/);
    expect(sw).toMatch(/istDatei \? caches\.match\(req\) : caches\.match\("\/index\.html"\)/);
  });
  it("alte Seiten je Adresse gehen bei der Aktivierung, vor dem Beschneiden", () => {
    const akt = sw.slice(sw.indexOf('addEventListener("activate"'));
    expect(akt.indexOf("await alteSeitenWeg()")).toBeGreaterThan(-1);
    expect(akt.indexOf("await alteSeitenWeg()")).toBeLessThan(akt.indexOf("await beschneideCache()"));
  });
});
