// PLANSPIEL-FASSUNG · STOPP (L3) — le message, l'état jamais deviné, le geste après le « Ja ». Portes factices, monde inventé.
import { describe, it, expect } from "vitest";
import { handFensterMelden } from "../../../planspiel1215/host/plan1222/hand/fenster.js";
import { STOPP_BEREICHE, stoppWas } from "../../../planspiel1215/host/pupitre/stopp.js";
import { fassungStoppAn, FASSUNG_STOPP_SCHALTER } from "../schalter.js";
import { stoppWahl, standNachricht } from "../vertrag.js";
import { lesen, stoppTun } from "../tun.js";

const M = (mehr = {}) => ({ kanal: "josan-planspiel", v: 1, art: "stopp", ruf: "r1", bereich: "plan", tun: "stopp", ...mehr }), UM = Date.UTC(2026, 11, 23, 6);
/** Un petit serveur ; `weist` : le refus ; `stumm` : la réponse d'écriture se perd ; `blind` : la relecture échoue. */
function welt(o = {}) {
  const w = { g: {}, rufe: [], darf: true, ...o };
  const setz = (an) => async ({ bereich, grund }) => { w.rufe.push([an ? "setzen" : "aufheben", bereich, grund]); if (w.weist) return { fehler: true, code: w.weist }; if (w.nichts) return { fehler: true, code: "" }; const neu = !!w.g[bereich] !== an; if (an) w.g[bereich] = w.g[bereich] || { seit: "2026-12-23T05:40:00Z", grund }; else delete w.g[bereich]; return w.stumm ? { fehler: true, code: "" } : { bereich, gestoppt: an, neu }; };
  w.P = { stoppLesen: async () => { w.gelesen = (w.gelesen || 0) + 1; return w.blind ? { fehler: true, code: "" } : { an: true, gestoppt: structuredClone(w.g), darf: w.darf }; }, stoppSetzen: setz(true), stoppAufheben: setz(false) };
  return w;
}

describe("Vertrag", () => {
  it("nur unsere Nachricht, nur ein bekannter Bereich, nie Lohn", () => {
    for (const m of [null, {}, M({ kanal: "x" }), M({ art: "stopp-lesen" }), M({ v: 2 }), M({ ruf: " " }), M({ bereich: "x" }), M({ bereich: null }), M({ bereich: "constructor" }), M({ tun: "weg" }), M({ tun: undefined })]) expect(stoppWahl(m).ok).toBe(false);
    expect(stoppWahl(M({ bereich: "lohn" })).grund).toContain("Lohn braucht keinen Stopp");
    expect(stoppWahl(M({ boese: 1 }))).toEqual({ ok: true, wahl: { ruf: "r1", bereich: "plan", tun: "stopp" } });
    for (const b of STOPP_BEREICHE) expect(stoppWahl(M({ bereich: b })).ok).toBe(true);
  });
  it("der Stand: gelesen mit Uhrzeit und Namen, sonst „nicht gelesen“, nie „läuft“ geraten", () => {
    const m = standNachricht({ an: true, darf: true, gestoppt: { plan: { seit: "2026-12-23T05:40:00Z", grund: "Stopp Planung: Probe" }, lohn: { seit: "x" } } }, "r", UM);
    expect(m).toMatchObject({ art: "stopp-stand", ruf: "r", gelesen: true, um: "2026-12-23T06:00:00.000Z", darf: true }); expect(m.bereiche).toHaveLength(10);
    expect(m.bereiche.find((b) => b.id === "plan")).toEqual({ id: "plan", name: "Planung", gestoppt: true, seit: "2026-12-23T05:40:00Z", grund: "Probe" });
    expect(standNachricht({ gestoppt: { plan: { seit: null, grund: "Stopp Planung:" } } }, "r", UM).bereiche[1].grund).toBe("");
    expect(m.bereiche.filter((b) => b.gestoppt)).toHaveLength(1); for (const b of m.bereiche) expect(b.name).not.toBe(b.id);
    for (const r of [null, undefined, {}, { fehler: true, code: "" }, { gestoppt: null }]) { const n = standNachricht(r, "r", UM); expect(n.gelesen).toBe(false); expect(n.bereiche).toBe(undefined); }
    expect(standNachricht({ fehler: true, code: "55000" }, "r", UM).satz).toContain("am Server aus"); expect(standNachricht({ fehler: true, code: "42501" }, "r", UM).satz).toContain("nicht offen");
  });
});

describe("Schalter", () => {
  it("AUS: kein Ohr ; an: nur seines", () => {
    expect(fassungStoppAn(() => "an")).toBe(false); expect(fassungStoppAn(() => { throw new Error("x"); })).toBe(false);
    const n = (...an) => { const e = handFensterMelden({ a: 1 }, (k) => an.includes(k), () => "master"); return e ? e.props.children.length ?? 1 : 0; };
    expect(n()).toBe(0); expect(n(FASSUNG_STOPP_SCHALTER)).toBe(1); handFensterMelden(null, () => false);
  });
});

describe("Das Ja", () => {
  it("lesen schreibt nie", async () => { const w = welt(); await lesen(w.P); expect(w.rufe).toEqual([]); expect(await lesen({ stoppLesen: async () => { throw new Error("x"); } })).toEqual({ fehler: true, code: "" }); });
  it("stoppen, dann wieder starten: einmal geschrieben, danach neu gelesen, die Spur trägt den Grund", async () => {
    const w = welt(), a = await stoppTun(w.P, { bereich: "plan", tun: "stopp" }, " Probe ");
    expect(a).toMatchObject({ stand: "ganz", satz: "Planung: gestoppt." }); expect(w.rufe).toEqual([["setzen", "plan", "Stopp Planung: Probe"]]); expect(w.gelesen).toBe(1); expect(a.roh.gestoppt.plan.seit).toBeTruthy();
    const b = await stoppTun(w.P, { bereich: "plan", tun: "start" }); expect(b).toMatchObject({ stand: "ganz", satz: "Planung: wieder gestartet, genau wie vorher." }); expect(b.roh.gestoppt).toEqual({}); expect(w.rufe).toHaveLength(2);
    expect((await stoppTun(w.P, { bereich: "plan", tun: "start" })).satz).toContain("war schon in Betrieb");
  });
  it("ein langer Grund bleibt in der Grenze des Servers", async () => { const w = welt(); await stoppTun(w.P, { bereich: "ln", tun: "start" }, "x".repeat(400)); expect(w.rufe[0][2].length).toBeLessThanOrEqual(300); });
  it("Weigerung und Fehler werden gesagt, nichts wird behauptet", async () => {
    expect(await stoppTun(welt({ weist: "42501" }).P, { bereich: "geld", tun: "stopp" })).toMatchObject({ stand: "nichts", satz: "Nur die Geschäftsführung stoppt einen Bereich. Es ist nichts geändert." });
    expect((await stoppTun(welt({ nichts: true }).P, { bereich: "geld", tun: "stopp" })).stand).toBe("nichts");
  });
  it("Z2: vor dem Ja steht, was weiterläuft ; die Seite bekommt denselben Satz", () => {
    expect(stoppWas({ bereich: "plan" })).toContain("Auch die Tages-Abläufe im Netz laufen weiter"); expect(stoppWas({ bereich: "plan", motor: false })).not.toContain("Netz");
    expect(stoppWas({ bereich: "plan", netzHaelt: true })).toContain("Die stoppst du unter „Abläufe & Netz“"); expect(stoppWas({ bereich: "netz", netzHaelt: true })).toContain("schlagen nur noch vor");
    for (const id of STOPP_BEREICHE) { expect(stoppWas({ bereich: id })).toContain("bleibt liegen, bis du wieder startest"); expect(stoppWas({ bereich: id, haelt: false })).toContain("läuft trotzdem, bis du widersprichst"); }   // haelt : ausfuehren.js relit le Stopp, clé zwilling:nach_planspiel_1223 AN
    const m = standNachricht({ an: true, darf: true, gestoppt: {} }, "r", 0, (id) => stoppWas({ bereich: id })); expect(m.bereiche[0].was).toBe(stoppWas({ bereich: m.bereiche[0].id })); expect(standNachricht(null, "r", 0, () => "x")).toMatchObject({ gelesen: false });
  });
  it("die Antwort ging verloren: die neue Lesung sagt, was gilt ; ohne Lesung heißt es „nicht gelesen“", async () => {
    expect(await stoppTun(welt({ stumm: true }).P, { bereich: "geld", tun: "stopp" })).toMatchObject({ stand: "ganz", satz: "Geld: gestoppt." });
    const u = await stoppTun(welt({ stumm: true, blind: true }).P, { bereich: "geld", tun: "stopp" }); expect(u.stand).toBe("unklar"); expect(u.satz).toContain("nicht gelesen");
    const v = await stoppTun(welt({ blind: true }).P, { bereich: "geld", tun: "stopp" }); expect(v.stand).toBe("unklar"); expect(v.satz).toContain("gespeichert. Der neue Stand ist noch nicht gelesen");
  });
});
