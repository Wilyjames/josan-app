// L'HÔTE DU REGLER, un geste (24.12.2026, VITESSE) : l'écriture, puis l'écran et les niveaux partagés relus EN MÊME TEMPS ; le résultat revient toujours.
import { describe, test, expect } from "vitest";
import { readFileSync } from "node:fs";
import { gesteMitNachlesen, uebernehmen } from "../tun.js";
import { daten } from "./beispiel.js";
import { planFuer } from "../modell.js";
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
const ziel = (d) => { const g = d.pult.domaenen.find((x) => x.id === "plan"); return planFuer(d, { bereich: "plan" }, g.autopilot === 4 ? 2 : 4); };

describe("Zwilling-Steuerung : un geste de l'hôte", () => {
  test("écrit, puis relit l'écran et les niveaux partagés ensemble : la seconde relecture part avant que la première ne finisse", async () => {
    const spur = [], d = daten(), frisch = async () => { spur.push("lesen-ab"); await warte(30); spur.push("lesen-ende"); return d; };
    const porten = { bereich: async () => { spur.push("schreiben"); return { stufe: 4 }; }, ablauf: async () => ({}), fertig: async () => { spur.push("fertig-ab"); await warte(30); spur.push("fertig-ende"); } };
    const ab = Date.now(), r = await gesteMitNachlesen((spaeter) => uebernehmen(ziel(d), { porten, frisch, spaeter }), frisch), ms = Date.now() - ab;
    expect(r).toMatchObject({ ok: true }); expect(spur.slice(0, 3)).toEqual(["lesen-ab", "lesen-ende", "schreiben"]);
    const nach = spur.slice(3); expect([...nach].sort()).toEqual(["fertig-ab", "fertig-ende", "lesen-ab", "lesen-ende"]);
    expect(Math.max(nach.indexOf("lesen-ab"), nach.indexOf("fertig-ab"))).toBeLessThan(Math.min(nach.indexOf("lesen-ende"), nach.indexOf("fertig-ende")));
    expect(ms).toBeLessThan(85);   // deux attentes de 30 ms, pas trois
  });
  test("refus du serveur, geste qui lève, relecture qui lève : un résultat revient toujours, jamais d'exception", async () => {
    const d = daten(), frisch = async () => d, nein = { bereich: async () => ({ fehler: true, code: "42501" }), ablauf: async () => ({}), fertig: async () => { throw new Error("x"); } };
    const r = await gesteMitNachlesen((spaeter) => uebernehmen(ziel(d), { porten: nein, frisch, spaeter }), frisch); expect(r.ok).toBe(false); expect(r.text).toBeTruthy();
    expect(await gesteMitNachlesen(async () => { throw new Error("x"); }, frisch)).toEqual({ ok: false, text: "Nicht gespeichert. Bitte noch einmal versuchen." });
    expect(await gesteMitNachlesen(async () => ({ ok: true, text: "t" }), async () => { throw new Error("x"); })).toEqual({ ok: true, text: "t" });
  });
  test("l'hôte passe par là et rend la main après chaque geste", () => {
    const h = readFileSync(new URL("../Host.jsx", import.meta.url), "utf8");
    expect(h).toContain("const r = await gesteMitNachlesen(f, frisch); besetzt.current = false; setLaeuft(false); setMeldung(r); return r.ok;");
    expect(h).toContain("geste((spaeter) => uebernehmen(p, { porten: P, frisch, grund, spaeter }))"); expect(h).toContain("geste((spaeter) => zurueck(z, { porten: P, frisch, spaeter }))");
  });
});
