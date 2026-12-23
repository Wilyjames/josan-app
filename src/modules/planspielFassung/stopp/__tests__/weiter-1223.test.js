// PLANSPIEL-FASSUNG · STOPP — « Wieder selbst machen lassen » : le message, l'état frais, une seule écriture, et la relecture dit le résultat. Monde inventé.
import { describe, it, expect } from "vitest";
import { weiterLesen, weiterTun, weiterWahl } from "../weiter.js";

const M = (mehr = {}) => ({ kanal: "josan-planspiel", v: 1, art: "weiter", ruf: "r1", aktion: "a1", ...mehr }), AM = "2026-12-23T08:00:00Z";
/** Un petit serveur ; `eigen` : le niveau propre d'avant (null = comme le Bereich) ; `weist`, `stumm`, `blind` comme en vrai. */
function welt({ eigen = null, darf = true, weist = "", stumm = false, blind = false } = {}) {
  const w = { stufe: 2, aus: true, rufe: [] };
  w.P = {
    autonomie: async () => (blind && w.rufe.length ? { fehler: true } : { darf_autonomie: darf, zeilen: [{ id: "a1", art: "aktion", e: "Mappe ablegen", d: "ablaeufe", m: "berichte", stufe: w.stufe, gesetzt: w.aus, grenze: 4, v: [], verlauf: { ausgefuehrt: 5, korrigiert: 0, erlaubt: 4 } }] }),
    regler: async () => ({ verlauf: w.aus ? [{ art: "autonomie", ziel: "a1", vorher: { stufe: 3 }, nachher: { stufe: 2, ausgesetzt: true }, am: AM, grund: "Zweimal" }] : [] }),
    seit: async () => ({ zeilen: w.aus ? [{ id: "a1", am: AM, ausgesetzt: true, eigen, vorher: 4, ausgefuehrt: 0, korrigiert: 0, fehler: 0 }] : [] }),
    setzen: async (e, d) => { w.rufe.push([e, d]); if (weist) return { ok: false, text: weist }; w.stufe = 4; w.aus = false; if (stumm) throw new Error("Netz"); return { ok: true }; },
  };
  return w;
}

describe("Vertrag", () => {
  it("nur unsere Nachricht, nur eine lesbare Kennung", () => {
    for (const m of [null, {}, M({ kanal: "x" }), M({ art: "stopp" }), M({ v: 2 }), M({ ruf: " " }), M({ aktion: "" }), M({ aktion: 7 }), M({ aktion: "a b" }), M({ aktion: "x".repeat(121) })]) expect(weiterWahl(m).ok).toBe(false);
    expect(weiterWahl(M({ stufe: 5 }))).toEqual({ ok: true, wahl: { ruf: "r1", aktion: "a1" } });
  });
});
describe("Lesen und Ja", () => {
  it("lesen schreibt nie ; die Stufe kommt vom Server, nie von der Seite", async () => {
    const w = welt(), s = await weiterLesen(w.P, "a1"); expect(s).toMatchObject({ gelesen: true, darf: true, titel: "Mappe ablegen" }); expect(s.x).toMatchObject({ id: "a1", vorher: 4, nach: null }); expect(w.rufe).toEqual([]);
    expect((await weiterLesen(w.P, "fremd")).gelesen).toBe(false); expect((await weiterLesen({ ...w.P, autonomie: async () => { throw new Error("x"); } }, "a1")).gelesen).toBe(false);
    expect((await weiterLesen({ ...w.P, regler: async () => null, seit: async () => null }, "a1")).gelesen).toBe(false); expect((await weiterLesen(welt({ darf: false }).P, "a1")).darf).toBe(false);
  });
  it("nur das Verzeichnis gelesen: es kommt genau die Stufe von davor zurück, nie mehr", async () => {
    const P = { ...welt().P, seit: async () => ({ fehlt: true }) }; expect((await weiterLesen(P, "a1", Date.parse(AM) + 1000)).x.nach).toBe(3);
    expect((await weiterLesen({ ...P, regler: async () => ({ verlauf: [{ art: "autonomie", ziel: "a1", vorher: {}, nachher: { stufe: 2, ausgesetzt: true }, am: AM }] }) }, "a1", Date.parse(AM) + 1000)).gelesen).toBe(false);
  });
  it("ein Ja: einmal geschrieben, danach neu gelesen", async () => {
    const w = welt(), s = await weiterLesen(w.P, "a1"); expect(await weiterTun(w.P, s.x)).toEqual({ stand: "ganz", satz: "Mappe ablegen: Der Zwilling macht es wieder selbst, Stufe 4." });
    expect(w.rufe).toEqual([[{ id: "a1", stufe: null, grund: "Fehler geklärt" }, true]]); expect((await weiterLesen(w.P, "a1")).x).toBe(null);
    const e = welt({ eigen: 3 }); expect((await weiterLesen(e.P, "a1")).x.nach).toBe(3);
  });
  it("abgelehnt, verloren, blind: gesagt, wie es ist", async () => {
    const tun = async (o) => { const w = welt(o), s = await weiterLesen(w.P, "a1"); return weiterTun(w.P, s.x); };
    expect(await tun({ weist: "Nur die Geschäftsführung." })).toEqual({ stand: "nichts", satz: "Nur die Geschäftsführung. Es ist nichts geändert." });
    expect((await tun({ stumm: true })).stand).toBe("ganz"); expect((await tun({ blind: true })).stand).toBe("unklar"); expect((await tun({ blind: true, stumm: true })).satz).toContain("nicht gelesen");
  });
});
