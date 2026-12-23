// C2-VITESSE · 23.12.2026 — ce qui n'a pas changé n'est pas refait : cartes relues, clés lues la première fois, pont iPhone hors de sa bande.
import { describe, expect, it, vi } from "vitest";
import { einsatzWeltKarte, einsatzWeltStand, einsatzWeltWert, gleicherInhalt } from "../../lib/einsatzWelt.js";
import { lohnEntscheidAn, lohnEntscheideQuelle } from "../../lib/lohnEntscheide1111.js";

describe("nichts umsonst", () => {
  it("gleicherInhalt : contenu, pas identité", () => {
    expect(gleicherInhalt({ a: [1, { b: null }], c: "x" }, { c: "x", a: [1, { b: null }] })).toBe(true);
    for (const [a, b] of [[{ a: 1 }, { a: 2 }], [{ a: 1 }, { b: 1 }], [{ a: undefined }, { b: undefined }], [[1], { 0: 1 }], [{ a: 1 }, null], [{ a: {} }, { a: null }], [[1, 2], [1]]]) expect(gleicherInhalt(a, b)).toBe(false);
  });
  it("une carte relue au même contenu ne bouge rien ; un contenu neuf, une carte vide ou absente : comme avant", () => {
    const q = "bank:karte"; einsatzWeltKarte(q, { "kw|a": { ts: 1, s: { x: "ok" } } }); const s = einsatzWeltStand();
    expect(einsatzWeltKarte(q, { "kw|a": { ts: 1, s: { x: "ok" } } })).toBe(s); expect(einsatzWeltStand()).toBe(s);
    const neu = { "kw|a": { ts: 1, s: { x: "nein" } } }; einsatzWeltKarte(q, neu); expect(einsatzWeltStand()).toBe(s + 1); expect(einsatzWeltWert(q)).toBe(neu);
    einsatzWeltKarte(q, {}); einsatzWeltKarte(q, {}); expect(einsatzWeltStand()).toBe(s + 3);   // {} peut être un repli : toujours rejugé
    einsatzWeltKarte(q, null); expect(einsatzWeltStand()).toBe(s + 4);
  });
  it("une clé de paie : la première lecture ne jette rien, chaque changement ensuite oui (AUS → AN aussi)", () => {
    let an = true; lohnEntscheideQuelle(() => an); const s = einsatzWeltStand();
    try {
      expect(lohnEntscheidAn("bank:k1")).toBe(true); expect(einsatzWeltStand()).toBe(s);
      an = false; expect(lohnEntscheidAn("bank:k1")).toBe(false); expect(einsatzWeltStand()).toBe(s + 1);
      expect(lohnEntscheidAn("bank:k2")).toBe(false); expect(einsatzWeltStand()).toBe(s + 1);
      an = true; expect(lohnEntscheidAn("bank:k2")).toBe(true); expect(einsatzWeltStand()).toBe(s + 2);
    } finally { lohnEntscheideQuelle(null); }
  });
  it("pont iPhone : hors de 431–440 px aucune règle lue ; la bande atteinte, toutes", async () => {
    vi.resetModules(); vi.doMock("../../data/backendFlag.js", () => ({ schalterAn: () => true }));
    const { iphone17Einsetzen } = await import("../../lib/iphone17.js");
    const welt = (matches) => {
      let ruf = null; const regel = { type: 4, media: { mediaText: "(max-width: 430px)" } }; let gelesen = 0;
      const blatt = { get cssRules() { gelesen++; return [regel]; } };
      const attr = new Set(); const doc = { documentElement: { hasAttribute: (a) => attr.has(a), setAttribute: (a) => attr.add(a) }, head: null, styleSheets: [blatt] };
      const mq = { matches, addEventListener: (_e, f) => { ruf = f; } }; const win = { matchMedia: () => mq };
      expect(iphone17Einsetzen(doc, win)).toBe(true); return { regel, mq, gelesen: () => gelesen, wechsel: () => ruf() };
    };
    const a = welt(false); expect(a.gelesen()).toBe(0); expect(a.regel.media.mediaText).toBe("(max-width: 430px)");
    a.mq.matches = true; a.wechsel(); expect(a.regel.media.mediaText).toBe("(max-width: 440px)");
    expect(welt(true).regel.media.mediaText).toBe("(max-width: 440px)");
    vi.doUnmock("../../data/backendFlag.js");
  });
});
