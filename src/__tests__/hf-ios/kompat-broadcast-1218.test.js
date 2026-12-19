// V2-MZ · COMPAT-IOS n° 2 (audit QUELLEN), 18.12.2026 — @azure/msal-browser (SharePoint) fait `new BroadcastChannel`
// sans garde : ReferenceError sur iOS 15.0–15.3. src/lib/kompat.js pose un repli DANS la page, seulement s'il manque.
import { describe, it, expect } from "vitest";
import { kompatInstallieren, KompatBroadcastChannel } from "../../lib/kompat.js";

const warte = () => new Promise((r) => setTimeout(r, 5));

describe("BroadcastChannel (iOS < 15.4)", () => {
  it("posé seulement s'il manque ; un navigateur qui l'a garde le sien (octet pour octet)", () => {
    const ziel = {};
    expect(kompatInstallieren(ziel)).toContain("BroadcastChannel");
    expect(ziel.BroadcastChannel).toBe(KompatBroadcastChannel);
    expect(Object.keys(ziel)).not.toContain("BroadcastChannel");   // non énumérable
    class Echt {}
    const mitEcht = { BroadcastChannel: Echt };
    expect(kompatInstallieren(mitEcht)).not.toContain("BroadcastChannel");
    expect(mitEcht.BroadcastChannel).toBe(Echt);
    expect(globalThis.BroadcastChannel, "Node porte le sien").not.toBe(KompatBroadcastChannel);
  });

  it("comme l'original : le message va aux AUTRES canaux du même nom, en différé et copié, jamais à soi-même", async () => {
    const a = new KompatBroadcastChannel("msal.broadcast.cache"), b = new KompatBroadcastChannel("msal.broadcast.cache"), c = new KompatBroadcastChannel("autre");
    const recu = { a: [], b: [], bl: [], c: [] };
    a.onmessage = (e) => recu.a.push(e.data);
    b.onmessage = (e) => recu.b.push(e.data);
    b.addEventListener("message", (e) => recu.bl.push(e.data));
    c.onmessage = (e) => recu.c.push(e.data);
    const msg = { typ: "login", n: 1 };
    a.postMessage(msg);
    expect(recu.b, "différé, pas synchrone").toEqual([]);
    msg.n = 2;
    await warte();
    expect(recu.b).toEqual([{ typ: "login", n: 1 }]);
    expect(recu.bl).toEqual([{ typ: "login", n: 1 }]);
    expect(recu.a).toEqual([]);
    expect(recu.c).toEqual([]);
    [a, b, c].forEach((k) => k.close());
  });

  it("close : plus rien reçu, et postMessage sur un canal fermé jette InvalidStateError ; sans new → TypeError", async () => {
    const a = new KompatBroadcastChannel("x"), b = new KompatBroadcastChannel("x");
    const recu = [];
    const h = (e) => recu.push(e.data);
    b.addEventListener("message", h);
    b.removeEventListener("message", h);
    b.onmessage = null;
    a.postMessage(1);
    b.close();
    a.postMessage(2);
    await warte();
    expect(recu).toEqual([]);
    a.close();
    expect(() => a.postMessage(3)).toThrow(expect.objectContaining({ name: "InvalidStateError" }));
    expect(() => KompatBroadcastChannel("x")).toThrow(TypeError);
  });
});
