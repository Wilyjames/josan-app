// 24.12.2026 — die Sprache des Hauses : Namen in Stücken, die Vosk kennt, und zwei Hörer, ein Satz.
import { describe, it, expect, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { befehl, hausListe, mitKomma, stuecke, vokabelnLesen, zusammen } from "../../lib/stimme/hausSprache.js";
import { diktierenGeraet, FEST_MS, GERAET_SCHALTER, HAUS_SCHALTER } from "../../modules/assistent/stimmeGeraet.js";
import { STIMME_KEY } from "../../modules/assistent/stimme.js";
import { namenDavor } from "../../modules/assistent/namenDavor.js";

// Ein kleines Wörterbuch : was Vosk kennt, ohne die Namen des Hauses.
const KENNT = new Set(`arvid brach feld fällt fern bach joris test dorf tester linus tann reich meier mayer jan wer ist wo hat plane planen plan setze am montag um von bis sechs vierzehn uhr in im ein heute eingeplant krank
  schreibe dass er kommt sicherungs posten der die das bagger lieferung mit dem auf einen gültigen schein schlüssel liegt unter bruno probst probe morgen für einspringen kann falsch demoskopie falk demo ski`.split(/\s+/));
const kennt = (w) => KENNT.has(w), HAUS = { personen: ["Arvid Brachfeld", "Joris Fernbach", "Linus Tannreich", "Falk Demowski", "Bruno Probst-Probe"], orte: ["Testdorf BÜ"] };
const satz = (t, conf = 1) => t.split(" ").map((word, i) => ({ word, conf, start: i * 0.4, end: i * 0.4 + 0.35 }));

describe("ein Name in Stücken", () => {
  it("bekannt : das Wort selbst ; unbekannt : zwei oder drei bekannte Wörter", () => {
    expect(stuecke("Arvid", kennt)).toEqual([["arvid"]]);
    expect(stuecke("Brachfeld", kennt)[0]).toEqual(["brach", "feld"]);
    expect(stuecke("Demowski", kennt)[0]).toEqual(["demo", "ski"]);
    expect(stuecke("Xqzw", kennt)).toEqual([]);
  });
  it("und wieder zurück zum Namen, auch mit Bindestrich", () => {
    const l = hausListe(HAUS, kennt);
    expect(l.zurueck("plane arvid brach feld am montag in test dorf ein")).toBe("plane Arvid Brachfeld am montag in Testdorf ein");
    expect(l.zurueck("wo ist bruno probst heute")).toBe("wo ist Bruno Probst-Probe heute");
    expect(l.saetze.some((s) => s.includes("arvid brach feld"))).toBe(true);
    expect(l.saetze.join(" ")).not.toMatch(/[{}]/);
  });
  it("die Liste wächst mit dem Haus langsam (200 Namen, unter 2 Millionen Zeichen)", () => {
    const viele = Array.from({ length: 200 }, (_, i) => `Jan ${["Brachfeld", "Fernbach", "Tannreich"][i % 3]}${"abcdefghij"[i % 10]}`);
    expect(JSON.stringify(hausListe({ personen: viele, orte: HAUS.orte }, kennt).saetze).length).toBeLessThan(2e6);
  });
  it("zwei Namen, die gleich klingen : Wily soll fragen", () => {
    const l = hausListe({ personen: ["Jan Meier", "Bruno Mayer"], orte: [] }, kennt);
    expect(l.gleich("wo ist meier heute").namen).toEqual(["Mayer", "Meier"]);
    expect(l.gleich("wo ist jan meier heute")).toBe(null);
    schalterLeserSetzen(() => ({ "josan:namen_1224": "an" }));
    const r = namenDavor("Wo ist Meier heute", { welt: {}, kontext: { drole: "chef" }, gleich: { von: "Meier", namen: ["Mayer", "Meier"] } });
    expect(r.e.antwort.zeilen).toEqual([{ text: "Mayer", ersetzen: "Wo ist Mayer heute" }, { text: "Meier", ersetzen: "Wo ist Meier heute" }]);
  });
});

describe("zwei Hörer, ein Satz", () => {
  const l = hausListe(HAUS, kennt);
  it("ein sicherer Satz des Hauses gilt", () => {
    const r = zusammen(satz("plan arvid brach fällt am montag in test dorf ein"), satz("plane arvid brach feld am montag in test dorf ein"), l);
    expect(r.worte.join(" ")).toBe("plane arvid brach feld am montag in test dorf ein"); expect(r.vertraut).toBe(true);
  });
  it("ein Wort, das die Liste nicht kennt, bleibt", () => {
    const z = satz("schreibe joris fern bach dass der wagen kommt"); z[6] = { ...z[6], word: "bagger", conf: 0.4 };
    const r = zusammen(satz("schreibe joris fern bach dass der bagger kommt"), z.map((x, i) => (i === 6 ? { ...x, word: "bus" } : x)), l);
    expect(r.worte.join(" ")).toBe("schreibe joris fern bach dass der bagger kommt");
  });
  it("ein fremdes Thema bleibt ganz beim freien Hören", () => {
    const frei = "der schlüssel liegt unter dem bagger", r = zusammen(satz(frei), satz("dass er nicht um der fahrer", 0.4), l);
    expect(r).toEqual({ worte: frei.split(" "), vertraut: false });
  });
  it("das Fragewort am Anfang", () => {
    expect(zusammen(satz("der ist heute krank"), satz("der ist heute krank"), l).worte[0]).toBe("wer");
    expect(zusammen(satz("die hoch ist das"), satz("die hoch ist das"), l).worte[0]).toBe("wie");
    expect(zusammen(satz("viel kraftstoff wurde heute getankt"), satz("viel kraftstoff wurde heute getankt"), l).worte.slice(0, 2)).toEqual(["wie", "viel"]);
  });
  it("ein sicher gehörtes Wort bleibt, auch wenn sein Nachbar unsicher war", () => {
    const e = satz("wieviele überstunden habe ich"); e[0].conf = 0.6; e[1].start = e[0].start + 0.5;
    expect(zusammen(e, satz("wie viele stunden habe ich"), l).worte.join(" ")).toContain("überstunden");
  });
  it("was in keinem Satz des Hauses so nebeneinander steht, ist geraten und zählt nicht", () => {
    const e = satz("ist bei irgendwem die erlaubnis abgelaufen"); e[2].conf = 0.7; const z = satz("ist bei abend die erlaubnis abgelaufen");
    expect(zusammen(e, z, l).worte.join(" ")).toBe("ist bei irgendwem die erlaubnis abgelaufen");
  });
  it("der Anfang der Frage : wie viel, wie ändere ich, wo muss ich", () => {
    for (const [a, b] of [["die vier urlaub habe ich noch", "wie viel urlaub habe ich noch"], ["die ändere ich meine adresse", "wie ändere ich meine adresse"], ["du muss ich morgen hin", "wo muss ich morgen hin"], ["das kannst du", "was kannst du"], ["die vier monteure sind krank", "die vier monteure sind krank"]]) expect(zusammen(satz(a), satz(a), l).worte.join(" ")).toBe(b);
  });
  it("zwei Aufträge in einem Satz stehen in der Liste, die Namen behalten ihre Sätze", () => {
    const s = hausListe(HAUS, () => true).saetze; for (const x of ["und schreib ihm dass er", "und such mir einen ersatz für ihn", "und sag mir wer", "dafür ein"]) expect(s).toContain(x);
    expect(s.join(" ")).not.toMatch(/[{}]/);
  });
  it("Fachwort, das das Modell nicht kennt : in Stücken gehört, ganz geschrieben", () => {
    const wort = new Set("die kranke krank meldung schicke ich später sperr pause wann ist".split(" ")), h = hausListe({ personen: [], orte: [] }, (w) => wort.has(w));
    expect(h.zurueck("wann ist die sperr pause")).toBe("wann ist die Sperrpause"); expect(h.zurueck("die krank meldung schicke ich später")).toBe("die Krankmeldung schicke ich später");
    expect(h.saetze).toContain("wann ist die sperr pause");
  });
  it("was frei gehört wurde und selbst in einem Satz des Hauses steht, bleibt (« frei haben » wurde « feierabend »)", () => {
    const w = (l) => l.map(([word, conf, start]) => ({ word, conf, start, end: start + 0.3 }));
    const e = w([["kann", 1, 0], ["ich", 1, 0.4], ["am", 1, 0.8], ["montag", 1, 1.2], ["frei", 0.86, 1.6], ["haben", 0.86, 2], ["und", 1, 2.4], ["wer", 1, 2.8]]);
    const z = w([["kann", 1, 0], ["ich", 1, 0.4], ["am", 1, 0.8], ["montag", 1, 1.2], ["feierabend", 1, 1.6], ["und", 1, 2.4], ["wer", 1, 2.8]]);
    expect(zusammen(e, z, { ...l, folge: () => true }).worte.join(" ")).toBe("kann ich am montag frei haben und wer");
  });
  it("nichts gehört : nichts erfunden", () => { expect(zusammen([], satz("wer ist krank"), l).worte).toEqual([]); expect(zusammen(satz("ja"), [], l).worte).toEqual(["ja"]); });
  it("der Befehl an Wily : « sagt mir » heißt « sag mir » ; Frage, Aussage und Nachricht bleiben", () => {
    for (const [a, b] of [["genehmige alle anträge und sagt mir ob es dann lücken gibt", "genehmige alle anträge und sag mir ob es dann lücken gibt"], ["zeigen mir den plan", "zeig mir den plan"], ["macht die letzte änderung rückgängig und zeigen mir den plan", "mach die letzte änderung rückgängig und zeig mir den plan"], ["melde Linus krank und suchen wir einen ersatz für ihn", "melde Linus krank und such mir einen ersatz für ihn"], ["wer hat nicht gestempelt und schickt bitte eine erinnerung", "wer hat nicht gestempelt und schick bitte eine erinnerung"]]) expect(befehl(a)).toBe(b);
    for (const x of ["macht testdorf verlust", "gibt es probleme", "wer kommt und sagt mir bescheid", "schreib Joris dass der chef kommt und sagt mir nichts", "sagt der kunde ab", "wir zeigen den plan"]) expect(befehl(x)).toBe(x);
  });
  it("das Komma der Nachricht", () => {
    expect(mitKomma("Schreibe Joris Fernbach dass er morgen kommt")).toBe("Schreibe Joris Fernbach, dass er morgen kommt");
    expect(mitKomma("Schreibe Joris Fernbach, dass er kommt")).toBe("Schreibe Joris Fernbach, dass er kommt");
    expect(mitKomma("Wer weiß ob er kommt")).toBe("Wer weiß ob er kommt");
  });
});

describe("die Wörter des Modells", () => {
  it("liest die Tafel, sagt null bei etwas anderem oder wenn die Datei abbricht", async () => {
    const teile = [], i32 = (x) => { const b = new Uint8Array(4); new DataView(b.buffer).setInt32(0, x, true); teile.push(b); }, i64 = (x) => { const b = new Uint8Array(8); new DataView(b.buffer).setBigInt64(0, BigInt(x), true); teile.push(b); }, wort = (t) => { const b = new TextEncoder().encode(t); i32(b.length); teile.push(b); };
    i32(2125659606); wort("ngram"); wort("standard"); i32(4); i32(3); for (let i = 0; i < 4; i++) i64(0); i32(2125658996); wort("worte"); i64(2); i64(2); wort("über"); i64(0); wort("morgen"); i64(1);
    const b = new Uint8Array(teile.reduce((n, t) => n + t.length, 0)); let o = 0; for (const t of teile) { b.set(t, o); o += t.length; }
    expect([...(await vokabelnLesen(b))]).toEqual(["über", "morgen"]); expect(await vokabelnLesen(b.subarray(0, b.length - 12))).toBe(null); expect(await vokabelnLesen(new Uint8Array(50))).toBe(null);
  });
});

describe("in der Diktierung", () => {
  const speicher = { getItem: (k) => (k === STIMME_KEY ? "ja" : null), setItem: () => {}, removeItem: () => {} }; let knoten;
  const w = { Worker() {}, WebAssembly: {}, DecompressionStream() {}, caches: {}, AbortController, setTimeout: (f, ms) => setTimeout(f, ms), clearTimeout: (x) => clearTimeout(x), navigator: { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [] }) } },
    AudioContext: function () { this.sampleRate = 16000; this.state = "running"; this.close = () => {}; this.createMediaStreamSource = () => ({ connect() {}, disconnect() {} }); this.createScriptProcessor = () => (knoten = { connect() {}, disconnect() {} }); } };
  const motor = (zweitesMal) => { const g = { listen: [], stand: async () => ({ kann: true, da: true }), vokabeln: async () => KENNT, hoerer: (o) => { if (o.saetze) g.listen.push(o.saetze); else g.o = o; return { ton() {}, zu() {}, fertig: async () => { if (o.saetze) await zweitesMal(o); return ""; } }; } }; return g; };
  const warte = (ms = 5) => new Promise((ok) => setTimeout(ok, ms));
  const lauf = async (g) => { const texte = [], enden = []; diktierenGeraet({ speicher, w, geraet: g, zweit: { stand: async () => null }, namen: () => ({ personen: HAUS.personen, baustellen: HAUS.orte }), onText: (t, e) => texte.push([t, e]), onEnde: (x) => enden.push(x) });
    await warte(30); for (let i = 0; i < 3; i++) knoten.onaudioprocess({ inputBuffer: { getChannelData: () => new Float32Array(4096) } }); g.o.onText("plan arvid brach fällt am montag in tester ein", { sicher: 0.9, woerter: satz("plan arvid brach fällt am montag in tester ein") }); await warte(40); return { texte, enden }; };
  beforeEach(() => schalterLeserSetzen(null));

  it("AN : derselbe Ton wird mit der Liste nachgehört, EINE Antwort", async () => {
    schalterLeserSetzen(() => ({ [GERAET_SCHALTER]: "an", [HAUS_SCHALTER]: "an" }));
    const g = motor(async (o) => o.onText("x", { woerter: satz("plane arvid brach feld am montag in test dorf ein") })), r = await lauf(g);
    expect(r.texte).toEqual([["Plane Arvid Brachfeld am montag in Testdorf ein", true]]); expect(r.enden).toEqual(["ende"]); expect(g.listen).toHaveLength(1);
  });
  it("AN : was gesagt wird, während die Liste noch entsteht, wartet und geht nicht verloren ; auch bei « Aufnahme beenden »", async () => {
    schalterLeserSetzen(() => ({ [GERAET_SCHALTER]: "an", [HAUS_SCHALTER]: "an" })); let frei; const ton = [], texte = [], enden = [], zustaende = [];
    const g = { stand: async () => ({ kann: true, da: true }), vokabeln: () => new Promise((ok) => { frei = () => ok(new Set([...KENNT, "neu"])); }), hoerer: (o) => ({ ton: (d) => { if (!o.saetze) ton.push(d.length); }, zu() {}, fertig: async () => { o.onText("wer ist heute krank", { woerter: satz("wer ist heute krank") }); return "wer ist heute krank"; } }) };
    const r = diktierenGeraet({ speicher, w, geraet: g, zweit: { stand: async () => null }, namen: () => ({ personen: ["Jan Meier"], baustellen: [] }), onText: (t, e) => texte.push([t, e]), onEnde: (x) => enden.push(x), onZustand: (z) => zustaende.push(z) });
    await warte(20); expect(zustaende).toContain("hoert"); for (let i = 0; i < 4; i++) knoten.onaudioprocess({ inputBuffer: { getChannelData: () => new Float32Array(4096) } });
    expect(ton).toEqual([]); r.stop(); await warte(10); expect(enden).toEqual([]); frei(); await warte(30);
    expect(ton).toEqual([4096, 4096, 4096, 4096]); expect(texte).toEqual([["Wer ist heute krank", true]]); expect(enden).toEqual(["ende"]);
  });
  it("AN : das Ohr ist offen, bevor das Gerät seine Dateien geprüft hat ; ein eben erst geladenes Modell beginnt frisch", async () => {
    schalterLeserSetzen(() => ({ [GERAET_SCHALTER]: "an", [HAUS_SCHALTER]: "an" }));
    for (const da of [true, false]) {
      let frei; const ton = []; knoten = null;
      const g = { stand: () => new Promise((ok) => { frei = () => ok({ kann: true, da, fehltMb: 47 }); }), laden: async () => true, vokabeln: async () => KENNT, hoerer: () => ({ ton: (d) => ton.push(d.length), zu() {}, fertig: async () => "" }) };
      const r = diktierenGeraet({ speicher, w, geraet: g, zweit: { stand: async () => null }, onText: () => {}, onEnde: () => {} });
      await warte(10); knoten.onaudioprocess({ inputBuffer: { getChannelData: () => new Float32Array(4096) } }); frei(); await warte(30);
      expect(ton).toEqual(da ? [4096] : []); r.verwerfen();
    }
  });
  it("ein Satz, den Vosk nie abschließt, bleibt nicht stehen", async () => {
    schalterLeserSetzen(() => ({ [GERAET_SCHALTER]: "an" })); const texte = [], enden = [];
    const w2 = { ...w, setTimeout: (f, ms) => setTimeout(f, ms === FEST_MS ? 20 : ms) }, g = { stand: async () => ({ kann: true, da: true }), hoerer: (o) => { g.o = o; return { ton() {}, zu() {}, fertig: async () => "" }; } };
    diktierenGeraet({ speicher, w: w2, geraet: g, zweit: { stand: async () => null }, onText: (t, e) => texte.push([t, e]), onEnde: (x) => enden.push(x) });
    await warte(20); g.o.onTeil("wer ist krank"); await warte(60); expect(texte.at(-1)).toEqual(["Wer ist krank", true]); expect(enden).toEqual(["ende"]);
  });
  it("AN, das Nachhören scheitert : der erste Satz geht", async () => {
    schalterLeserSetzen(() => ({ [GERAET_SCHALTER]: "an", [HAUS_SCHALTER]: "an" }));
    const r = await lauf(motor(async () => { throw new Error("weg"); })); expect(r.texte).toEqual([["Plane arvid brach fällt am montag in tester ein", true]]); expect(r.enden).toEqual(["ende"]);
  });
  it("AUS : kein zweites Hören, die Wörter des Modells werden nie gelesen", async () => {
    schalterLeserSetzen(() => ({ [GERAET_SCHALTER]: "an" })); const g = motor(async () => {}); g.vokabeln = () => { throw new Error("nie"); };
    const r = await lauf(g); expect(r.texte).toEqual([["Plane arvid brach fällt am montag in tester ein", true]]); expect(g.listen).toHaveLength(0);
  });
});
