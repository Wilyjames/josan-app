// Les Ketten du Kompass par la main : porte factice, aucune base. Ce qui compte : un Ja par pas, le droit avant le Ja, jamais la paie.
import { describe, it, expect } from "vitest";
import { handPlan, handAusfuehren, handZurueck, handFuer } from "../index.js";
import { falscheWelt } from "./_falsch.js";
import { handVorgang } from "../../ablaeufe/gesten.js";

const DEF = { bescheid: { code: "bescheid", bereich: "meldungen", umkehrbar: false }, bestaetigung_anfordern: { code: "bestaetigung_anfordern", bereich: "meldungen", umkehrbar: true }, unterkunft: { code: "unterkunft", bereich: "koordination", umkehrbar: true, zugewiesen: true, traeger: "unterkunft" }, lohnteil: { code: "lohnteil", bereich: "lohn", umkehrbar: true } };
function welt(mehr = {}) {
  const x = falscheWelt({ drole: mehr.drole || "chefin" }), ruf = [], k = { id: "k1", kette: "aufnahme", kontext: { baustelle: "Musterbaustelle", ersatz: "Berta Muster" }, schritte: Object.keys(DEF).map((code) => ({ code, stand: "offen", freigabe: null, ...((mehr.schritte || {})[code] || {}) })), ...(mehr.kette || {}) };
  const st = (c) => k.schritte.find((s) => s.code === c), tun = (n, f) => async (a) => { ruf.push([n, a]); return f(a); };
  const los = (a) => { if (mehr.kaputt) return { art: "fehlgeschlagen", fehler: { text: mehr.kaputt } }; if (!st(a.schritt).freigabe) return { refus: { text: "ohne Ja" } }; st(a.schritt).stand = "erledigt"; return { art: "erledigt" }; };
  x.p.ketten = async () => ({ liste: async () => (mehr.weg ? null : [k]), schrittVon: (_, c) => DEF[c] || null, schrittName: (d) => `Schritt ${d.code}`, ketteName: () => "Aufnahme", darf: () => mehr.darf !== false, steuern: () => mehr.steuern !== false, abbrechbar: () => mehr.begonnen !== false,
    repo: { freigeben: tun("freigeben", (a) => { for (const c of a.schritte) st(c).freigabe = { von: a.von }; return { gegeben: a.schritte }; }), schrittAusfuehren: tun("schrittAusfuehren", los), schrittWiederholen: tun("schrittWiederholen", los),
      schrittZurueckziehen: tun("schrittZurueckziehen", () => ({ art: "zurueckgezogen" })), abbrechen: tun("abbrechen", () => ({ art: "abgebrochen" })) } });
  return { p: x.p, ruf, namen: () => ruf.map((r) => r[0]) };
}
const los = async (x, art, werte) => { const plan = await handPlan([{ id: "a", art, werte }], { porten: x.p }); return { plan, s: plan.schritte[0], erg: plan.bereit ? await handAusfuehren(plan, { ja: true, porten: x.p }) : null }; };
const schritt = (x, code) => los(x, "kette.schritt", { ketteId: "k1", schritt: code });

describe("Kette: Ja geben", () => {
  it("ein Ja für genau diesen Schritt, dann wird er gemacht ; zurück zieht er ihn zurück", async () => {
    const x = welt(), { s, erg } = await schritt(x, "bestaetigung_anfordern");
    expect(s).toMatchObject({ satz: "Kette « Aufnahme », Musterbaustelle: der Schritt « Schritt bestaetigung_anfordern » wird jetzt gemacht.", betroffen: ["Berta Muster"], zurueck: { moeglich: true } });
    expect(erg.stand).toBe("ganz"); expect(x.namen()).toEqual(["freigeben", "schrittAusfuehren"]); expect(x.ruf[0][1].schritte).toEqual(["bestaetigung_anfordern"]);
    await handZurueck(erg, { porten: x.p }); expect(x.ruf.at(-1)).toMatchObject(["schrittZurueckziehen", { schritt: "bestaetigung_anfordern", grund: "Im Planspiel zurückgenommen" }]);
  });
  it("eine zugewiesene Aufgabe nennt das Profil ; was verschickt ist, bleibt verschickt", async () => {
    expect((await schritt(welt(), "unterkunft")).s).toMatchObject({ satz: "Kette « Aufnahme », Musterbaustelle: unterkunft bekommt die Aufgabe « Schritt unterkunft ».", betroffen: ["unterkunft"], zurueck: { satz: "Rückgängig möglich: die Aufgabe wird gelöscht." } });
    expect((await schritt(welt(), "bescheid")).s.zurueck.moeglich).toBe(false);
  });
  it("fehlgeschlagen → noch einmal, ohne zweites Ja ; wer Ketten nicht steuert, darf es nicht", async () => {
    const schritte = { bescheid: { stand: "fehlgeschlagen", freigabe: { von: "x" } } }, x = welt({ schritte }), { s } = await schritt(x, "bescheid");
    expect(s.satz).toContain("noch einmal versucht"); expect(x.namen()).toEqual(["schrittWiederholen"]);
    expect((await schritt(welt({ schritte, steuern: false }), "bescheid")).s.stand).toBe("ohne_recht");
  });
  it("ohne Recht, Lohn, erledigt, abgebrochen, nicht gelesen : nichts wird gerufen", async () => {
    for (const [mehr, code, stand] of [[{ darf: false }, "bescheid", "ohne_recht"], [{}, "lohnteil", "nur_bildschirm"], [{ schritte: { bescheid: { stand: "erledigt" } } }, "bescheid", "gesperrt"], [{ kette: { abgebrochen: { am: "x" } } }, "bescheid", "gesperrt"], [{ weg: true }, "bescheid", "nicht_gelesen"], [{}, "gibtsnicht", "gesperrt"]]) {
      const x = welt(mehr); expect((await schritt(x, code)).s.stand, code).toBe(stand); expect(x.namen()).toEqual([]);
    }
  });
  it("die App sagt Nein : der Grund steht da, nichts gilt als erledigt", async () => {
    const { erg } = await schritt(welt({ kaputt: "Die Tür ist zu." }), "bescheid"); expect(erg.stand).toBe("nichts"); expect(erg.schritte[0].grund).toBe("Die Tür ist zu.");
  });
});
describe("Kette abbrechen", () => {
  it("mit Grund, nicht rückgängig ; ohne Recht oder noch nicht begonnen : nein", async () => {
    const w = { ketteId: "k1", grund: "Probe" }, x = welt(), { s, erg } = await los(x, "kette.abbrechen", w);
    expect(s).toMatchObject({ satz: "Die Kette « Aufnahme », Musterbaustelle, wird abgebrochen. Es passiert nichts weiter.", zurueck: { moeglich: false } }); expect(erg.stand).toBe("ganz"); expect(x.ruf).toMatchObject([["abbrechen", { ketteId: "k1", grund: "Probe" }]]);
    expect((await los(welt({ steuern: false }), "kette.abbrechen", w)).s.stand).toBe("ohne_recht"); expect((await los(welt({ begonnen: false }), "kette.abbrechen", w)).s.stand).toBe("gesperrt"); expect((await los(welt(), "kette.abbrechen", { ketteId: "k1" })).s.stand).toBe("angabe_fehlt");
  });
  it("die Fiche: der aktuelle Schritt, abbrechen erst nach dem Beginn, Lohn nie", () => {
    const p = (stand, mehr = {}) => ({ id: "k1", name: "Aufnahme", kettenCode: "aufnahme", lohn: false, schritt: { nr: 1, position: 1, stand }, schritte: [{ code: "bescheid", stand }, { code: "unterkunft", stand: "offen" }], ...mehr }), namen = (x) => { const o = handVorgang(x); return o && handFuer(o).map((g) => g.name); };
    expect(namen(p("offen"))).toEqual(["Ja geben", "Aufgabe zuweisen"]); expect(namen(p("fehlgeschlagen"))).toEqual(["Schritt wiederholen", "Kette abbrechen", "Aufgabe zuweisen"]); expect(namen(p("offen", { lohn: true }))).toBe(null);
  });
});
