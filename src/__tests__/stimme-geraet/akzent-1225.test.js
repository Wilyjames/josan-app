// FONCTIONS-2, 25.12.2026 — josan:stimme_akzent_1225 : Deutsch mit fremdem Klang. Die gehörten Wörter stammen aus echten Läufen von Vosk (erfundene Namen, künstliche Stimme mit französischem Klang).
import { afterEach, describe, expect, it } from "vitest";
import { hausListe } from "../../lib/stimme/hausSprache.js";
import { grobKlang, hausSatz, klangAbstand } from "../../lib/stimme/hausSatz.js";
import { AKZENT_SCHALTER, GERAET_SCHALTER, HAUS_SCHALTER, PAUSE_MS, PAUSE_OFFEN_MS, abLetzterPause, akzentAn, angehoben, diktierenGeraet, offenesEnde } from "../../modules/assistent/stimmeGeraet.js";
import { namenDavor } from "../../modules/assistent/namenDavor.js";
import { STIMME_KEY } from "../../modules/assistent/stimme.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";

const HAUS = { personen: ["Enno Sandmark", "Cleo Musterfeld", "Falk Demowski", "Linus Tannreich"], orte: ["Musterstadt Gbf", "Modellingen Hbf", "Testdorf BÜ"] };
const TEILE = "en no sand mark cleo muster feld falk demo ski linus tann reich musterstadt modell ingen lingen model test dorf güter bahnhof hauptbahnhof bahnübergang".split(" ");
const L = hausListe({ personen: HAUS.personen, orte: HAUS.orte }, (w) => TEILE.includes(w));
//  Beide Ohren teilen sich dieselbe Zeit : die Wörter liegen gleichmäßig darauf.
const satz = (t, s = 3) => { const w = t.split(" "), n = t.length; let p = 0; return w.map((word) => { const start = (p / n) * s; p += word.length + 1; return { word, conf: 0.9, start, end: (p / n) * s }; }); };
const P = hausSatz(L), sag = (streng, frei) => { const r = P(satz(streng), satz(frei)); return r && L.zurueck(r.worte.join(" ")); };
afterEach(() => schalterLeserSetzen(null));

describe("ein ganzer Satz des Hauses", () => {
  it("gilt, auch wenn das freie Hören danebenlag", () => {
    expect(sag("welche fahrzeuge sind morgen frei", "wäsche fach so wir sind mobilen fei")).toBe("welche fahrzeuge sind morgen frei");
    expect(sag("wer hat den plan noch nicht bestätigt", "wer hat denn prim noch nicht bestätigt")).toBe("wer hat den plan noch nicht bestätigt");
  });
  it("eine Lücke wird mit einem gleich klingenden Wort geschlossen", () => {
    expect(sag("wer fährt morgen no musterstadt", "wer fährt morgen noch muss doch statt")).toBe("wer fährt morgen nach musterstadt");
  });
  it("ein fremder Satz wird nie zu einem Satz des Hauses", () => {
    for (const [s, f] of [["wie hoch ist der für uhr", "wie hoch ist der eiffelturm"], ["was kostet das woche feld tun", "was bedeutet das wort verlieh tun"], ["kannst du mir bitte den übung sechzehn", "kämpfte du mir bitte den text übersetzen"], ["wer hat gestern dass von beispiel begonnen", "wäre gestern das fußballspiel bewundern"]]) expect(sag(s, f)).toBe(null);
  });
  it("ein Name muss klingen wie das, was da gehört wurde", () => {
    expect(sag("wo ist cleo morgen", "wo ist abfindung morgen")).toBe(null);
    expect(sag("such einen ersatz für falk demo ski", "so einen ersatz für falke demos die")).toBe("such einen ersatz für Falk Demowski");
  });
  it("ein Wort, das etwas löscht oder ändert, wird nie hineingeflickt", () => {
    expect(sag("deine falk demo ski am freitag ein", "deine falk demo ski am freitag ein")).toBe(null);
    expect(sag("streiche linus tann reich morgen", "eine linus danach morgen")).toBe(null);
  });
  it("ein Wort, das beide Ohren hörten, bleibt", () => { expect(sag("wie lange arbeite ich heute noch bitte", "wie lange arbeite ich heute noch bitte")).toBe(null); });
  it("der ganze Satz, der am ähnlichsten klingt : « gern » ist « krank », « vera du » ist « wer hat »", () => {
    expect(sag("wer ist diese woche gestern", "wer ist diese woche gern")).toBe("wer ist diese woche krank");
    expect(sag("wer vertritt no nächste gestempelt", "vera du noch nicht gestempelte")).toMatch(/^wer hat (heute )?noch nicht gestempelt$/);
  });
  it("eine gehörte Zahl oder Zeit geht dabei nicht verloren, und worin beide Ohren einig sind, bleibt", () => {
    const zahl = "zeig mir die leistungsnachweise von kalenderwoche einundfünfzig"; expect(sag(zahl, zahl) || zahl).toBe(zahl);
    for (const t of ["welche leistungsnachweise soll ich heute prüfen", "wann bekomme ich mein geld"]) expect(sag(t, t) || t).toBe(t);
  });
  it("nur wahrscheinlich : es wird gefragt ; klar : nicht ; ein Befehl zeigt ohnehin seine Karte", () => {
    const f = (a, b) => P(satz(a), satz(b)); expect(f("wer ist diese woche gestern", "wer ist diese woche kommt").frage).toBe(true); expect(f("welche fahrzeuge sind morgen frei", "welche vorsorge sind morgen frei").frage).toBe(false);
    const echt = (l) => l.map(([word, start, end]) => ({ word, conf: 0.9, start, end }));   // die Zeiten aus dem Lauf : « gestempelt », gehört als « fisch stinkt »
    expect(P(echt([["wer", 0.18, 0.51], ["hat", 0.51, 0.63], ["heute", 0.63, 0.84], ["noch", 0.84, 1.02], ["nicht", 1.02, 1.35], ["gestempelt", 1.38, 2.16]]), echt([["vera", 0.18, 0.57], ["du", 0.57, 0.72], ["denn", 0.72, 0.87], ["noch", 0.87, 1.02], ["nie", 1.02, 1.17], ["stücke", 1.17, 1.53], ["fisch", 1.53, 1.74], ["stinkt", 1.74, 2.16]])).frage).toBe(true); expect(f("plane linus tann reich am montag ein", "blonde linus danach am montag eine")?.frage).not.toBe(true);
  });
  it("zwei Lesarten : zwei Knöpfe, nichts wird gewählt", () => {
    const r = namenDavor("Wer ist heute krank", { gleich: { meinst: ["Wer ist heute krank", "Wer ist heute dann"], gehoert: true } }); expect(r.q).toBeUndefined(); expect(r.e.antwort.kopf).toMatch(/Meinst du/);
expect(r.f.vorschlaege.map((v) => [v.text, v.ersetzen])).toEqual([["Wer ist heute krank?", "Wer ist heute krank?"], ["Nein, wie gehört: „Wer ist heute dann?“", "Wer ist heute dann?"]]); expect(r.f.saetze).toHaveLength(1);
  });
  it("grober Klang", () => { expect(grobKlang("ich")).toBe(grobKlang("isch")); expect(klangAbstand("heute", "ute")).toBeLessThan(0.4); expect(klangAbstand("plane", "streiche")).toBeGreaterThan(0.5); });
});

describe("das Mikrofon", () => {
  it("leiser Ton wird angehoben, lauter und stummer nicht", () => {
    const leise = Float32Array.from([0.01, -0.02]), laut = Float32Array.from([0.5]), stumm = new Float32Array(4);
    expect(Math.max(...angehoben(leise).map(Math.abs))).toBeCloseTo(0.6); expect(angehoben(laut)).toBe(laut); expect(angehoben(stumm)).toBe(stumm);
  });
  it("wer noch ein Wort sucht, bekommt mehr Zeit", () => { expect(offenesEnde("wer arbeitet am")).toBe(true); expect(offenesEnde("zeig mir")).toBe(true); expect(offenesEnde("wer arbeitet morgen")).toBe(false); });
  it("nach der letzten Pause beginnt, was gerade gesagt wird", () => {
    const S = () => Float32Array.from({ length: 1600 }, (_, i) => Math.sin(i) * 0.2), N = () => new Float32Array(1600), viele = (f, n) => Array.from({ length: n }, f);
    expect(abLetzterPause([...viele(S, 5), ...viele(N, 10), ...viele(S, 4)])).toBe(14); expect(abLetzterPause([...viele(S, 5), ...viele(N, 10)])).toBe(15); expect(abLetzterPause(viele(N, 5))).toBe(5); expect(abLetzterPause(viele(S, 5))).toBe(0);
  });
});

describe("in der Diktierung", () => {
  const speicher = { getItem: (k) => (k === STIMME_KEY ? "ja" : null), setItem: () => {}, removeItem: () => {} }; let knoten;
  const w = { Worker() {}, WebAssembly: {}, DecompressionStream() {}, caches: {}, AbortController, setTimeout: (f, ms) => setTimeout(f, ms === PAUSE_MS ? 30 : ms === PAUSE_OFFEN_MS ? 90 : ms), clearTimeout: (x) => clearTimeout(x), navigator: { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [] }) } },
    AudioContext: function () { this.sampleRate = 16000; this.state = "running"; this.close = () => {}; this.createMediaStreamSource = () => ({ connect() {}, disconnect() {} }); this.createScriptProcessor = () => (knoten = { connect() {}, disconnect() {} }); } };
  const warte = (ms = 5) => new Promise((ok) => setTimeout(ok, ms));
  async function lauf(schalter, saetze) {
    schalterLeserSetzen(() => schalter); const texte = [], enden = [], g = { stand: async () => ({ kann: true, da: true }), vokabeln: async () => new Set(TEILE), listen: 0, hoerer: (o) => { if (!o.saetze) g.o = o; else g.listen++; return { ton() {}, zu() {}, fertig: async () => { if (o.saetze) o.onText("x", { woerter: satz("welche fahrzeuge sind morgen frei") }); return ""; } }; } };
    diktierenGeraet({ speicher, w, geraet: g, zweit: { stand: async () => null }, namen: () => ({ personen: HAUS.personen, baustellen: HAUS.orte }), onText: (t, e) => texte.push([t, e]), onEnde: (x) => enden.push(x) });
    await warte(40); for (let i = 0; i < 3; i++) knoten.onaudioprocess({ inputBuffer: { getChannelData: () => new Float32Array(16000).fill(0.4) } });
    for (const [t, ms] of saetze) { g.o.onText(t, { sicher: 0.6, woerter: satz(t) }); await warte(ms); } await warte(160); return { texte, enden, g };
  }
  const AN = { [GERAET_SCHALTER]: "an", [HAUS_SCHALTER]: "an", [AKZENT_SCHALTER]: "an" };
  it("AN : der strenge Satz geht, EINE Antwort", async () => {
    const r = await lauf(AN, [["wäsche fach so wir sind mobilen fei", 0]]); expect(r.texte.at(-1)).toEqual(["Welche fahrzeuge sind morgen frei", true]); expect(r.texte.filter((x) => x[1])).toHaveLength(1); expect(r.enden).toEqual(["ende"]); expect(r.g.listen).toBe(1);
  });
  it("AN : eine kurze Pause mitten im Satz beendet nichts", async () => {
    const r = await lauf(AN, [["welche fahrzeuge sind", 50], ["morgen frei", 0]]); expect(r.enden).toEqual(["ende"]); expect(r.texte.filter((x) => x[1])).toEqual([["Welche fahrzeuge sind morgen frei", true]]);
  });
  it("AUS : wie vorher, das erste Satzende gilt, kein strenges Hören", async () => {
    const aus = { [GERAET_SCHALTER]: "an", [HAUS_SCHALTER]: "an" }; schalterLeserSetzen(() => aus); expect(akzentAn()).toBe(false);
    const r = await lauf(aus, [["wer ist krank", 0]]); expect(r.enden).toEqual(["ende"]); expect(r.texte.filter((x) => x[1])).toHaveLength(1);
  });
  it("ohne die Sprache des Hauses bleibt der Schalter ohne Wirkung", () => { schalterLeserSetzen(() => ({ [GERAET_SCHALTER]: "an", [AKZENT_SCHALTER]: "an" })); expect(akzentAn()).toBe(false); });
});
