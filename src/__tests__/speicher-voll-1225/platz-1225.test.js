// K7 · 25.12.2026 — ein voller Gerätespeicher : Kopien weichen, Eingaben bleiben. Alles erfunden.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import * as P from "../../lib/platzAufGeraet1225.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";

class Lager {
  constructor(quota) { this.q = quota; this.m = new Map(); }
  get length() { return this.m.size; } key(i) { return [...this.m.keys()][i] ?? null; }
  getItem(k) { return this.m.has(k) ? this.m.get(k) : null; } removeItem(k) { this.m.delete(k); }
  groesse() { let n = 0; for (const [k, v] of this.m) n += k.length + v.length; return n; }
  setItem(k, v) { const t = String(v), alt = this.m.has(k) ? this.m.get(k).length + k.length : 0; if (this.groesse() - alt + k.length + t.length > this.q) { const e = new Error("voll"); e.name = "QuotaExceededError"; throw e; } this.m.set(k, t); }
}
const daten = () => { const m = new Map(); return { m, setzen: async (k, v) => { m.set(k, v); }, lesen: async (k) => m.get(k), leeren: async () => m.clear() }; };
const vorher = Object.getOwnPropertyDescriptor(globalThis, "localStorage"); let s, db;
const stand = (k, am) => s.m.set("spiegelstand:" + k, JSON.stringify({ da: true, v: 1, am }));
const text = (n, z = "a") => z.repeat(n);
beforeEach(() => { s = new Lager(5000000); Object.defineProperty(globalThis, "localStorage", { value: s, configurable: true, writable: true }); db = daten(); P._platzFuerBank({ backend: db }); });
afterEach(() => { schalterLeserSetzen(null); if (vorher) Object.defineProperty(globalThis, "localStorage", vorher); else delete globalThis.localStorage; });

describe("die Kopien", () => {
  it("eine kleine bleibt in localStorage, eine große geht nach IndexedDB und kommt nach dem Neuladen zurück", async () => {
    P.kopieAblegen("klein", "kurz"); expect(s.getItem("spiegel:klein")).toBe("kurz");
    s.m.set("spiegel:gross", "alt"); const g = text(P.GROSS_AB); P.kopieAblegen("gross", g);
    expect(s.getItem("spiegel:gross")).toBeNull(); expect(P.grossLesen("gross")).toBe(g); await P._platzFertig(); expect(db.m.get("gross").json).toBe(g);
    P._platzFuerBank({ backend: db }); expect(P.grossLesen("gross")).toBeUndefined(); expect(P.grossFehlt("gross")).toBe(true); expect(await P.grossHolen("gross")).toBe(g); expect(P.grossLesen("gross")).toBe(g);
  });
  it("alle kleinen zusammen halten die Grenze : die älteste zieht um und bleibt lesbar", async () => {
    for (let i = 0; i < 30; i++) { stand("plan:week:" + i, 1000 + i); P.kopieAblegen("plan:week:" + i, text(90000, "w")); }
    let n = 0; for (const [k, v] of s.m) if (k.startsWith("spiegel:")) n += v.length; expect(n).toBeLessThanOrEqual(P.HOECHSTENS);
    expect(s.getItem("spiegel:plan:week:0")).toBeNull(); expect(P.grossLesen("plan:week:0")).toBe(text(90000, "w")); expect(s.getItem("spiegel:plan:week:29")).not.toBeNull();
  });
  it("wird sie wieder klein, gilt nur die kleine", () => { P.kopieAblegen("k", text(P.GROSS_AB)); P.kopieAblegen("k", "neu"); expect(P.grossLesen("k")).toBeUndefined(); expect(P.grossFehlt("k")).toBe(false); expect(s.getItem("spiegel:k")).toBe("neu"); });
  it("nach dem Abmelden ist keine Kopie mehr lesbar, auch wenn das Schreiben noch lief", async () => {
    P.kopieAblegen("geheim", text(P.GROSS_AB)); for (const k of [...s.m.keys()]) if (k.startsWith("spiegelstand:")) s.removeItem(k); P.grossVergessen();
    await P._platzFertig(); expect(P.grossLesen("geheim")).toBeUndefined(); expect(await P.grossHolen("geheim")).toBeUndefined(); expect(db.m.size).toBe(0);
  });
  it("ein Wert ohne passenden Zettel gilt nicht (abgebrochenes Schreiben)", async () => { P.kopieAblegen("k", text(P.GROSS_AB)); await P._platzFertig(); s.m.set("spiegelstand:idb:k", "anderer"); expect(P.grossLesen("k")).toBeUndefined(); expect(await P.grossHolen("k")).toBeUndefined(); });
  it("IndexedDB verweigert : die Kopie liegt wieder in localStorage", async () => { P._platzFuerBank({ backend: { ...db, setzen: async () => { throw new Error("privat"); } } }); P.kopieAblegen("k", text(P.GROSS_AB)); await P._platzFertig(); expect(s.getItem("spiegel:k")).toBe(text(P.GROSS_AB)); });
  it("passt eine neue Kopie nirgends, bleibt nicht die alte mit der neuen Version stehen", () => { P._platzFuerBank({}); s.q = 3000; P.kopieAblegen("k", text(500)); stand("k", 5); P.kopieAblegen("k", text(5000)); expect(s.getItem("spiegel:k")).toBeNull(); expect(s.getItem("spiegelstand:k")).toBeNull(); });
});

describe("ein Gerät, das schon voll ist", () => {
  const fuellen = () => { s.m.set("ausstand:schreiben", text(2000, "q")); s.m.set("entwurf:x", "mein Entwurf"); for (let i = 0; s.groesse() < s.q - 210000; i++) { stand("w" + i, i); s.m.set("spiegel:w" + i, text(200000, "x")); } s.m.set("spiegel:rest", text(s.q - s.groesse() - 20)); };
  it("beim ersten Lesen wird es frei ; Warteschlange und Entwurf stehen noch da", async () => { fuellen(); expect(P.platzRaeumen()).toBeGreaterThan(10); expect(s.groesse()).toBeLessThan(P.HOECHSTENS + 100000); expect(s.getItem("ausstand:schreiben")).toBe(text(2000, "q")); expect(s.getItem("entwurf:x")).toBe("mein Entwurf"); expect(P.grossLesen("w0")).toBe(text(200000, "x")); });
  it("jede andere Eingabe findet Platz : die älteste Kopie weicht zuerst, « aus » lässt alles wie vorher", () => {
    expect(P.platzWacheInstallieren(Lager)).toBe(true); fuellen(); const n = s.length;
    schalterLeserSetzen(() => ({ [P.PLATZ_SCHALTER]: "aus" })); expect(() => s.setItem("josan:erlaubnis", "ja, dieses Mikrofon")).toThrow(); expect(s.length).toBe(n);
    schalterLeserSetzen(null); s.setItem("josan:erlaubnis", "ja, dieses Mikrofon"); expect(s.getItem("josan:erlaubnis")).toBe("ja, dieses Mikrofon");
    s.setItem("ausstand:schreiben", text(300000, "q")); expect(s.getItem("ausstand:schreiben").length).toBe(300000); expect(s.getItem("entwurf:x")).toBe("mein Entwurf"); expect(s.getItem("spiegel:w0")).toBeNull();
  });
  it("sind keine Kopien da, sagt es weiter die Wahrheit", () => { s.q = 100; expect(() => s.setItem("ausstand:schreiben", text(200))).toThrow(); });
});
