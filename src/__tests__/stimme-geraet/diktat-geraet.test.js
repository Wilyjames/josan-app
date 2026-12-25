// 25.12.2026 — FONCTIONS-2 : das Diktat im Tagesbericht läuft auf dem Gerät (tagesbericht:diktat_geraet_1225).
import fs from "node:fs";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { berichtSchreiben, grossSchreiben, satzzeichen } from "../../lib/stimme/gross.js";
import { DIKTAT_GERAET_SCHALTER, diktatGeraet, geraetDiktieren } from "../../modules/tagesbericht/diktatGeraet.js";
import { lokalBereitEinmal, lokalDiktieren } from "../../modules/tagesbericht/diktat.js";
import { diktatWeg } from "../../modules/tagesbericht/diktatOnline.js";

const NOMEN = new Set(fs.readFileSync("public/stimme/nomen-1.txt", "utf8").trim().split(/\s+/));
const kann = () => { let gebaut = 0; const Rek = function () { gebaut++; }; return { w: { Worker() {}, WebAssembly: {}, DecompressionStream() {}, caches: {}, AudioContext() {}, SpeechRecognition: Rek, setTimeout, clearTimeout, fetch: async () => ({ ok: true, text: async () => "schwelle schwellen" }), navigator: { mediaDevices: { getUserMedia: async () => { throw Object.assign(new Error("x"), { name: "NotAllowedError" }); } } } }, gebaut: () => gebaut }; };
beforeEach(() => schalterLeserSetzen(() => ({ [DIKTAT_GERAET_SCHALTER]: "an" })));

describe("geschrieben wie in einem Bericht", () => {
  it("Hauptwörter, Tage und Satzanfang groß ; der Rest bleibt klein", () => {
    expect(berichtSchreiben("wir haben heute 20 schwellen gewechselt punkt am montag kommt der bagger", NOMEN)).toBe("Wir haben heute 20 Schwellen gewechselt. Am Montag kommt der Bagger");
    expect(grossSchreiben("morgen arbeiten wir weiter und die arbeiten am gleis gehen gut", NOMEN)).toBe("Morgen arbeiten wir weiter und die Arbeiten am Gleis gehen gut");
    expect(grossSchreiben("ohne liste bleibt der freitag groß", null)).toBe("Ohne liste bleibt der Freitag groß");
  });
  it("gesprochene Satzzeichen ; ein echtes « Punkt » bleibt ein Wort", () => {
    expect(satzzeichen("fertig komma alles gut punkt neue zeile rest morgen")).toBe("fertig, alles gut.\nrest morgen");
    expect(satzzeichen("2 komma 5 meter")).toBe("2,5 meter"); expect(satzzeichen("das ist der letzte punkt auf der liste")).toBe("das ist der letzte punkt auf der liste"); expect(satzzeichen("punkt")).toBe("punkt");
  });
});
describe("der Weg", () => {
  // « AN » holt den echten Motor mit import() aus AssistentFrage.jsx ; beim ersten Mal übersetzt vitest dafür den ganzen Assistenten (19 s allein gemessen, 20 s Frist : rot, sobald die Maschine Last hat). Hier vorher geladen ; geprüft wird dasselbe.
  beforeAll(() => import("../../modules/assistent/components/AssistentFrage.jsx"), 180000);
  it("AN : immer auf dem Gerät, die Erkennung des Browsers wird nie gebaut", async () => {
    const { w, gebaut } = kann(); expect(diktatGeraet(w)).toBe(true); expect(await lokalBereitEinmal({ w })).toBe(true); expect(await diktatWeg({ w })).toBe("lokal");
    const g = await new Promise((ok) => lokalDiktieren({ w, team: true, onEnde: ok })); expect(g).toBe("fehler:not-allowed"); expect(gebaut()).toBe(0);
  });
  it("ohne Zustimmung kein Mikrofon ; AUS oder ohne Worker : wie vorher", async () => {
    const { w } = kann(); expect(await new Promise((ok) => lokalDiktieren({ w, speicher: { getItem: () => null }, onEnde: ok }))).toBe("nicht_erlaubt");
    expect(diktatGeraet({ ...w, Worker: undefined })).toBe(false); schalterLeserSetzen(() => ({})); expect(diktatGeraet(w)).toBe(false); expect(await diktatWeg({ w })).toBe("online");
  });
  it("verworfen : danach kommt kein Text mehr an", async () => {
    const { w } = kann(), texte = [], enden = []; let o; const l = geraetDiktieren({ w, onText: (t, e) => texte.push([t, e]), onEnde: (g) => enden.push(g), holen: async () => (x) => { o = x; return { stop() {}, verwerfen() { x.onEnde("ende"); } }; } });
    await new Promise((ok) => setTimeout(ok)); expect([o.frei, o.darf]).toEqual([true, true]); await new Promise((ok) => setTimeout(ok)); o.onText("zehn schwellen", false); l.verwerfen(); o.onText("zu spät", true); expect(texte).toEqual([["Zehn Schwellen", false]]); expect(enden).toEqual(["verworfen"]);
  });
});
