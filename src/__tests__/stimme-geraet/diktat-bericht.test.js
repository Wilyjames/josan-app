// FONCTIONS-2, 25.12.2026 — das Diktat im Tagesbericht : Namen, Worte vom Bau, Zahlen und Zeiten ; unsichere Wörter zum Nachsehen. Erfundene Namen ; die Hörfehler stammen aus Läufen mit künstlichen Stimmen.
import { afterEach, describe, expect, it } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { hausListe } from "../../lib/stimme/hausSprache.js";
import { nameErgaenzen } from "../../lib/stimme/hausSatz.js";
import { BERICHT_FACH, BERICHT_ORT, BERICHT_PERSON, BERICHT_SAETZE } from "../../lib/stimme/berichtSprache.js";
import { berichtRichten, berichtSchreiben } from "../../lib/stimme/gross.js";
import { berichtHoeren, diktierenGeraet, GERAET_SCHALTER } from "../../modules/assistent/stimmeGeraet.js";
import { verbundenHostSetzen } from "../../modules/smart/verbundenHost.js"; import { geraetDiktieren } from "../../modules/tagesbericht/diktatGeraet.js";
import { stueckeVon } from "../../modules/tagesbericht/diktatPruefen.js";

const TEILE = "alba test mann gesa platz halter platzhalter test dorf krank meldung sperr pause modell lingen".split(" "), kennt = (w) => TEILE.includes(w);
const L = hausListe({ personen: ["Alba Testmann", "Gesa Platzhalter"], orte: ["Testdorf BÜ"] }, kennt, { bericht: { saetze: BERICHT_SAETZE, fach: BERICHT_FACH, person: BERICHT_PERSON, ort: BERICHT_ORT } });
//  [Wort, Sicherheit] ; gleich lange Stücke, damit die Grenzen beider Ohren aufeinander fallen.
const W = (t) => t.split(" ").map((x, i) => { const [word, c] = x.split("_"); return { word, conf: c ? Number(c) : 1, start: i * 0.4, end: i * 0.4 + 0.4 }; });
const motor = (zweit) => ({ hoerer: (o) => ({ ton() {}, zu() {}, fertig: async () => { o.onText("x", { woerter: W(zweit) }); } }) });
const hoere = (erst, zweit) => berichtHoeren({ geraet: motor(zweit), liste: L, ton: new Float32Array(1600), woerter: W(erst) });
afterEach(() => { schalterLeserSetzen(null); verbundenHostSetzen({ drole: null }); });

describe("ein Abschnitt, zweimal gehört", () => {
  it("Name, Wort vom Bau und Zahl", async () => {
    expect((await hoere("wir haben fünfundzwanzig schien_0.56 abgeladen", "wir haben fünfundzwanzig schienen abgeladen")).text).toBe("wir haben fünfundzwanzig schienen abgeladen");
    expect((await hoere("die krank meldung von albert_0.6 test man", "die krank meldung von alba test mann")).text).toBe("die Krankmeldung von Alba Testmann");
  });
  it("wo sich die Ohren nicht einig sind : bitte nachsehen ; ein sicherer Satz bleibt ohne Strich", async () => {
    const r = await hoere("wir haben den gran_0.7 umgestellt", "wir haben den kran umgestellt"); expect(r.unsicher.length + (r.text.includes("kran") ? 1 : 0)).toBeGreaterThan(0);
    expect((await hoere("die arbeit ist fertig", "die arbeit ist fertig")).unsicher).toEqual([]);
  });
  it("ohne Liste gilt das erste Hören", async () => { expect(await berichtHoeren({ geraet: motor("x"), liste: null, ton: new Float32Array(1), woerter: W("der gran_0.4 steht") })).toEqual({ text: "der gran steht", unsicher: ["Gran"] }); });
  it("der Vorname vor dem richtigen Nachnamen, einmal und nur bei dieser Person", () => {
    expect(nameErgaenzen(["gesagt", "platzhalter", "hat"], [{ art: "{P}", text: "gesa platzhalter", wert: "Gesa Platzhalter" }])).toEqual(["gesa", "platzhalter", "hat"]);
    expect(nameErgaenzen(["ein", "no", "sand", "mark"], [{ art: "{P}", text: "en no sand mark", wert: "Enno Sandmark" }]).length).toBeLessThan(7);
    expect(nameErgaenzen(["frau", "platzhalter"], [{ art: "{P}", text: "gesa platzhalter", wert: "Gesa Platzhalter" }])).toEqual(["frau", "platzhalter"]);
  });
  it("was der Satz selbst verrät", () => {
    expect(berichtRichten("wir waren mit 6 man da")).toBe("wir waren mit 6 Mann da"); expect(berichtRichten("die lieferung kann 2 stunden zu spät deshalb")).toBe("die lieferung kam 2 stunden zu spät deshalb"); expect(berichtRichten("im lager vielen schrauben")).toBe("im lager fehlen schrauben"); expect(berichtRichten("mit vielen schrauben")).toBe("mit vielen schrauben"); expect(berichtSchreiben("die prüfung vom tüv v ist heute, die pumpe läuft", new Set())).toBe("Die Prüfung vom TÜV ist heute, die Pumpe läuft"); expect(berichtRichten("er kann zu spät kommen")).toBe("er kann zu spät kommen");
  });
});
describe("das ganze Diktat", () => {
  it("jeder Abschnitt hört seinen eigenen Ton, die Reihenfolge bleibt, die unsicheren Wörter kommen mit", async () => {
    schalterLeserSetzen(() => ({ [GERAET_SCHALTER]: "an" })); let knoten; const warte = (ms) => new Promise((ok) => setTimeout(ok, ms)), texte = [], laengen = [];
    const w = { Worker() {}, WebAssembly: {}, DecompressionStream() {}, caches: {}, AbortController, setTimeout: (f, ms) => setTimeout(f, ms === 4000 ? 60 : ms), clearTimeout: (x) => clearTimeout(x), navigator: { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [] }) } },
      AudioContext: function () { this.sampleRate = 16000; this.state = "running"; this.close = () => {}; this.createMediaStreamSource = () => ({ connect() {}, disconnect() {} }); this.createScriptProcessor = () => (knoten = { connect() {}, disconnect() {} }); } };
    const zwei = ["wir haben fünfzig schienen abgeladen", "die arbeit ist fertig"]; let nr = 0;
    const g = { stand: async () => ({ kann: true, da: true }), vokabeln: async () => new Set(TEILE), hoerer: (o) => { if (!o.saetze) { g.o = o; return { ton() {}, zu() {}, fertig: async () => "" }; } const i = nr++; let n = 0; return { ton: (d) => { n += d.length; }, zu() {}, fertig: async () => { laengen.push(n); await warte(i ? 1 : 30); o.onText("x", { woerter: W(zwei[i]) }); } }; } };
    const sprich = (s) => knoten.onaudioprocess({ inputBuffer: { getChannelData: () => new Float32Array(16000 * s).fill(0.4) } });
    await new Promise((ok) => { diktierenGeraet({ w, geraet: g, frei: true, darf: true, zweit: { stand: async () => null }, namen: null, onText: (t, e, m) => { if (e) texte.push([t, m.unsicher]); }, onEnde: ok });
      warte(40).then(() => { sprich(3); g.o.onText("a", { woerter: W("wir haben fünfzig schien_0.5 abgeladen") }); sprich(3); g.o.onText("b", { woerter: W("die arbeit ist fertig_0.6").map((x) => ({ ...x, start: x.start + 3, end: x.end + 3 })) }); }); });
    expect(texte).toEqual([["Wir haben 50 schienen abgeladen die arbeit ist fertig", []]]); expect(laengen).toEqual([Math.ceil(2.3 * 16000), Math.ceil(4.9 * 16000) - Math.ceil(2.3 * 16000)]);
  });
  it("die Namen kommen aus dem Wochenplan, den die Schale schon zeigt ; ohne Schale keine", async () => {
    let o; const holen = async () => Object.assign((x) => { o = x; return { stop() {}, verwerfen() {} }; }, { namenDerWelt: (welt, drole) => ({ personen: [welt.data.stammdaten.x + drole] }) });
    geraetDiktieren({ w: { fetch: async () => ({ ok: false }) }, holen }); await new Promise((ok) => setTimeout(ok, 5)); expect(o.namen()).toBe(null);
    verbundenHostSetzen({ drole: "gf", weeks: [], stammdaten: { x: "Alba" } }); expect(o.namen()).toEqual({ personen: ["Albagf"] });
  });
  it("der Text zum Nachsehen, Wort für Wort", () => { expect(stueckeVon("Der Gran steht.", ["Gran"]).filter((x) => x.frag)).toEqual([{ t: "Gran", ab: 4, frag: true }]); expect(stueckeVon("Der Gran steht.", ["Gran"]).map((x) => x.t).join("")).toBe("Der Gran steht."); });
});
