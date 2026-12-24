// 24.12.2026 — der Motor auf dem Gerät : der gehörte Text, die Wahl des Motors, der Flicken des Workers.
import { describe, it, expect, beforeEach, vi } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { zahlwort, ordnungswort, textAufbereiten, geraetVerfuegbar, dikatVerfuegbarWahl, diktierenWahl, diktierenGeraet,
  GERAET_SCHALTER, SPRACHEN, STILLE_MS } from "../../modules/assistent/stimmeGeraet.js";
import { STIMME_KEY } from "../../modules/assistent/stimme.js";

const speicher = (ja) => ({ getItem: (k) => (k === STIMME_KEY && ja ? "ja" : null), setItem: () => {}, removeItem: () => {} });

describe("der gehörte Text wird für Josan lesbar", () => {
  it("Zahlwörter", () => {
    expect(zahlwort("vierzehn")).toBe(14); expect(zahlwort("zweiundfünfzig")).toBe(52); expect(zahlwort("dreißig")).toBe(30);
    expect(zahlwort("hundertzwanzig")).toBe(120); expect(zahlwort("ein")).toBe(null); expect(zahlwort("eine")).toBe(null); expect(zahlwort("schicht")).toBe(null);
  });
  it("Ordnungswörter nur bis 31", () => {
    expect(ordnungswort("vierten")).toBe(4); expect(ordnungswort("achten")).toBe(8); expect(ordnungswort("sechsten")).toBe(6);
    expect(ordnungswort("ersten")).toBe(1); expect(ordnungswort("achtundzwanzigsten")).toBe(28); expect(ordnungswort("nächsten")).toBe(null);
  });
  it("Uhrzeiten, Daten, Großbuchstabe", () => {
    expect(textAufbereiten("plane arvid am montag von sechs bis vierzehn uhr ein")).toBe("Plane arvid am montag von 6 bis 14 Uhr ein");
    expect(textAufbereiten("er soll morgen um halb sechs am treffpunkt sein")).toBe("Er soll morgen um 5:30 Uhr am treffpunkt sein");
    expect(textAufbereiten("urlaub vom vierten bis zum achten januar")).toBe("Urlaub vom 4. bis zum 8. Januar");
    expect(textAufbereiten("zeig mir kalenderwoche zweiundfünfzig")).toBe("Zeig mir kalenderwoche 52");
    expect(textAufbereiten("um sieben uhr dreißig")).toBe("Um 7:30 Uhr");
  });
  it("lässt Artikel und Verben in Ruhe", () => {
    expect(textAufbereiten("ich brauche eine warnweste und ein signalhorn")).toBe("Ich brauche eine warnweste und ein signalhorn");
    expect(textAufbereiten("wir achten auf die nächsten schichten")).toBe("Wir achten auf die nächsten schichten");
    expect(textAufbereiten("")).toBe("");
    expect(textAufbereiten("ich brauche einen vorschlag von zweihundert euro")).toBe("Ich brauche einen Vorschuss von 200 Euro");
    expect(textAufbereiten("ich bin kann")).toBe("Ich bin krank"); expect(textAufbereiten("ich bin kann und komme nicht")).toBe("Ich bin krank und komme nicht"); expect(textAufbereiten("wer ist da und kann helfen")).toBe("Wer ist da und kann helfen");
    expect(textAufbereiten("ich habe einen vorschlag für das büro")).toBe("Ich habe einen vorschlag für das büro");
  });
});

// Ein Fenster mit allem, was der Motor braucht ; das Mikrofon liefert einen Strom, der Ton kommt über `sprich`.
function welt({ mikro = "ok" } = {}) {
  const spur = { stop: vi.fn() }; let knoten = null;
  const AC = vi.fn(function () { this.sampleRate = 48000; this.state = "running"; this.destination = {}; this.close = vi.fn();
    this.createMediaStreamSource = () => ({ connect: vi.fn(), disconnect: vi.fn() });
    this.createScriptProcessor = () => { knoten = { connect: vi.fn(), disconnect: vi.fn(), onaudioprocess: null }; return knoten; }; });
  const R = vi.fn(function () { this.start = vi.fn(); this.stop = vi.fn(); this.abort = vi.fn(); });
  const w = { Worker: vi.fn(), WebAssembly: {}, DecompressionStream: vi.fn(), caches: {}, AudioContext: AC, AbortController,
    navigator: { mediaDevices: { getUserMedia: vi.fn(() => mikro === "ok" ? Promise.resolve({ getTracks: () => [spur] }) : Promise.reject(Object.assign(new Error("x"), { name: mikro }))) } },
    setTimeout: (f, ms) => setTimeout(f, ms), clearTimeout: (x) => clearTimeout(x) };
  return { w, spur, R, sprich: (n = 4096) => knoten && knoten.onaudioprocess && knoten.onaudioprocess({ inputBuffer: { getChannelData: () => new Float32Array(n) } }), knotenDa: () => !!knoten };
}
// Die Hälfte von SRV2, nachgestellt : dieselben fünf Rufe.
function geraetFalsch({ da = true, kann = true, laden = "ok" } = {}) {
  const g = { rufe: [], hoerer: null, ton: 0 };
  g.stand = async () => { g.rufe.push("stand"); return { kann, grund: kann ? null : "speicher", da, mb: 47, fehltMb: da ? 0 : 47 }; };
  g.laden = async ({ onFortschritt }) => { g.rufe.push("laden"); onFortschritt(0.5); if (laden !== "ok") throw Object.assign(new Error("Keine Verbindung."), { code: laden }); onFortschritt(1); return true; };
  g.hoerer = (o) => { g.rufe.push("hoerer"); g.o = o; return { ton: () => { g.ton++; return true; }, fertig: async () => g.alles || "", zu: () => g.rufe.push("zu") }; };
  return g;
}
const an = () => schalterLeserSetzen(() => ({ [GERAET_SCHALTER]: "an" }));
const warte = () => new Promise((ok) => setTimeout(ok, 0));

describe("die Wahl des Motors", () => {
  beforeEach(() => { schalterLeserSetzen(null); });

  it("Schalter AUS : wie vorher, weder Mikrofon noch Motor werden angefasst", () => {
    const { w } = welt(); const g = geraetFalsch(); const enden = [];
    expect(dikatVerfuegbarWahl(w)).toBe(false);
    diktierenWahl({ sprache: "de", speicher: speicher(true), onEnde: (x) => enden.push(x), w, geraet: g });
    expect(enden).toEqual(["nicht_verfuegbar"]); expect(g.rufe).toEqual([]); expect(w.navigator.mediaDevices.getUserMedia).not.toHaveBeenCalled();
  });
  it("Schalter AN : ein Browser ohne SpeechRecognition bekommt das Mikrofon", () => {
    an(); expect(dikatVerfuegbarWahl(welt().w)).toBe(true); expect(dikatVerfuegbarWahl({ navigator: {} })).toBe(false); expect(geraetVerfuegbar(null)).toBe(null); expect(SPRACHEN).toEqual(["de"]);
  });
  it("ohne Zustimmung öffnet sich kein Mikrofon", () => {
    an(); const { w } = welt(); const enden = [];
    diktierenWahl({ sprache: "de", speicher: speicher(false), onEnde: (x) => enden.push(x), w, geraet: geraetFalsch() });
    expect(enden).toEqual(["nicht_erlaubt"]); expect(w.navigator.mediaDevices.getUserMedia).not.toHaveBeenCalled();
  });
  it("das abgelehnte Mikrofon wird beim Namen genannt, das Modell wird nicht einmal gefragt", async () => {
    an(); const { w } = welt({ mikro: "NotAllowedError" }); const g = geraetFalsch();
    const grund = await new Promise((ok) => diktierenGeraet({ sprache: "de", speicher: speicher(true), onEnde: ok, w, geraet: g }));
    expect(grund).toBe("fehler:not-allowed"); expect(g.rufe).toEqual([]);
  });
  it("eine Sprache ohne Modell geht an den Browser-Motor", () => {
    an(); const { w, R } = welt(); w.SpeechRecognition = R; const g = geraetFalsch();
    diktierenWahl({ sprache: "tr", speicher: speicher(true), w, geraet: g });
    expect(R).toHaveBeenCalledTimes(1); expect(g.rufe).toEqual([]);
  });
});

describe("eine Aufnahme mit dem Motor auf dem Gerät", () => {
  beforeEach(() => { an(); });

  it("Modell schon da : kein Laden ; die Wörter kommen während des Sprechens, das Satzende stellt die Frage, alles wird freigegeben", async () => {
    const { w, spur, sprich } = welt(); const g = geraetFalsch(); const texte = [], zust = [], enden = [];
    diktierenGeraet({ sprache: "de", speicher: speicher(true), onText: (t, e) => texte.push([t, e]), onZustand: (z) => zust.push(z), onEnde: (x) => enden.push(x), w, geraet: g });
    await vi.waitFor(() => expect(zust).toEqual(["hoert"]));
    sprich(); sprich(); expect(g.ton).toBe(2);
    g.o.onTeil("wer arbeitet"); g.o.onTeil("wer arbeitet"); g.o.onTeil("wer arbeitet morgen von sechs bis vierzehn uhr");
    g.o.onText("wer arbeitet morgen von sechs bis vierzehn uhr");
    expect(texte).toEqual([["Wer arbeitet", false], ["Wer arbeitet morgen von 6 bis 14 Uhr", false], ["Wer arbeitet morgen von 6 bis 14 Uhr", true]]);
    expect(enden).toEqual(["ende"]); expect(g.rufe).toEqual(["stand", "hoerer", "zu"]); expect(spur.stop).toHaveBeenCalledTimes(1);
    sprich(); g.o.onText("noch etwas"); expect(g.ton).toBe(2); expect(texte.length).toBe(3);   // nach dem Ende kommt nichts mehr
  });
  it("erstes Mal : « laedt » mit Anteil und Größe, dann « hoert »", async () => {
    const { w } = welt(); const g = geraetFalsch({ da: false }); const zust = [];
    diktierenGeraet({ sprache: "de", speicher: speicher(true), onZustand: (z, m) => zust.push([z, m.anteil, m.mb]), w, geraet: g });
    await vi.waitFor(() => expect(zust[zust.length - 1][0]).toBe("hoert"));
    expect(zust).toEqual([["laedt", 0, 47], ["laedt", 0.5, 47], ["laedt", 1, 47], ["hoert", undefined, undefined]]); expect(g.rufe).toEqual(["stand", "laden", "hoerer"]);
  });
  it("« Aufnahme beenden » sagt, was gehört wurde ; « verwerfen » sagt nichts", async () => {
    const a = welt(), g = geraetFalsch(), texte = [], enden = [];
    const d = diktierenGeraet({ sprache: "de", speicher: speicher(true), onText: (t, e) => texte.push([t, e]), onEnde: (x) => enden.push(x), w: a.w, geraet: g });
    await vi.waitFor(() => expect(a.knotenDa()).toBe(true));
    g.o.onTeil("melde mich für morgen"); g.alles = "melde mich für morgen krank"; d.stop(); d.stop();
    await vi.waitFor(() => expect(enden).toEqual(["ende"]));
    expect(texte[texte.length - 1]).toEqual(["Melde mich für morgen krank", true]);

    const b = welt(), g2 = geraetFalsch(), t2 = [], e2 = [];
    const d2 = diktierenGeraet({ sprache: "de", speicher: speicher(true), onText: (t, e) => t2.push([t, e]), onEnde: (x) => e2.push(x), w: b.w, geraet: g2 });
    await vi.waitFor(() => expect(b.knotenDa()).toBe(true));
    g2.o.onTeil("falsch"); d2.verwerfen(); await warte();
    expect(e2).toEqual(["ende"]); expect(t2).toEqual([["Falsch", false]]);
  });
  it("niemand spricht : « no-speech » nach der Frist, das Mikrofon wird freigegeben", async () => {
    vi.useFakeTimers();
    try {
      const { w, spur } = welt(); const g = geraetFalsch(); const enden = [];
      diktierenGeraet({ sprache: "de", speicher: speicher(true), onEnde: (x) => enden.push(x), w, geraet: g });
      await vi.advanceTimersByTimeAsync(STILLE_MS + 50);
      expect(enden).toEqual(["fehler:no-speech"]); expect(spur.stop).toHaveBeenCalledTimes(1);
    } finally { vi.useRealTimers(); }
  });
  it("das Modell lädt nicht : der Grund wird genannt, und der Browser-Motor übernimmt, wenn es ihn gibt", async () => {
    const { w, R } = welt(); w.SpeechRecognition = R; const g = geraetFalsch({ da: false, laden: "netz" }); const zust = [], enden = [];
    diktierenWahl({ sprache: "de", speicher: speicher(true), onZustand: (z, m) => zust.push([z, m.grund]), onEnde: (x) => enden.push(x), w, geraet: g });
    await vi.waitFor(() => expect(R).toHaveBeenCalledTimes(1));
    expect(zust).toContainEqual(["fehler", "netz"]); expect(enden).toEqual([]);
    const ohne = welt(), g2 = geraetFalsch({ kann: false }), e2 = [];
    diktierenWahl({ sprache: "de", speicher: speicher(true), onEnde: (x) => e2.push(x), w: ohne.w, geraet: g2 });
    await vi.waitFor(() => expect(e2).toEqual(["fehler:geraet"]));
  });
});

// ─── Der zweite Hörer (josan:stimme_zweit_1224) ───────────────────────────────────────────────────────────────────
import { zweifelt, verliert, auf16k, zweitLaden, ordreRichten, ZWEIT_SCHALTER } from "../../modules/assistent/stimmeGeraet.js";
function zweitFalsch({ da = true, kann = true, text = "Plane Arvid am Montag von 6 bis 14 Uhr in Testdorf ein.", bricht = false } = {}) {
  const z = { rufe: [], ton: null };
  z.stand = async () => { z.rufe.push("stand"); return { kann, da, mb: 280, fehltMb: da ? 0 : 280 }; };
  z.bereit = async () => { z.rufe.push("bereit"); return true; };
  z.laden = async ({ onFortschritt }) => { z.rufe.push("laden"); if (onFortschritt) onFortschritt(1); return true; };
  z.hoere = async ({ ton }) => { z.rufe.push("hoere"); z.ton = ton; if (bricht) throw new Error("x"); return { text }; };
  return z;
}
const beide = () => schalterLeserSetzen(() => ({ [GERAET_SCHALTER]: "an", [ZWEIT_SCHALTER]: "an" }));
const LANG = "plane arvid am montag von sechs bis vierzehn uhr in testdorf ein";

describe("der zweite Hörer hört lange Sätze nach", () => {
  beforeEach(() => { schalterLeserSetzen(null); });

  it("der Zweifel : ab acht Wörtern, oder wenn die Wörter unsicher sind ; kurze sichere Sätze nie", () => {
    expect(zweifelt(LANG)).toBe(true); expect(zweifelt("wer arbeitet morgen")).toBe(false); expect(zweifelt("wer arbeitet morgen", 0.95)).toBe(false);
    expect(zweifelt("wer arbeitet morgen", 0.6)).toBe(true); expect(zweifelt("ja", 0.3)).toBe(false); expect(zweifelt("")).toBe(false);
  });
  it("« Plan … ein » am Satzanfang war der Befehl « Plane … ein » ; sonst bleibt der Satz", () => {
    expect(ordreRichten("Plan Arvid Brachfeld am Montag von 6 bis 14 Uhr in Testdorf ein.")).toBe("Plane Arvid Brachfeld am Montag von 6 bis 14 Uhr in Testdorf ein.");
    expect(textAufbereiten("plan arvid am montag ein")).toBe("Plane arvid am montag ein"); expect(ordreRichten("Plane Arvid ein")).toBe("Plane Arvid ein");
    expect(ordreRichten("Plan für morgen")).toBe("Plan für morgen"); expect(ordreRichten("Der Plan ist ein Entwurf")).toBe("Der Plan ist ein Entwurf"); expect(ordreRichten("")).toBe("");
  });
  it("verliert der zweite Hörer einen Teil des Auftrags, gilt der Satz von Vosk", () => {
    expect(verliert(LANG, "Genehmige den Urlaub.")).toBe(true); expect(verliert(LANG, "")).toBe(true); expect(verliert(LANG, "Plane Arvid am Montag von 6 bis 14 Uhr in Testdorf ein.")).toBe(false);
    expect(verliert("streiche die nacht schicht am sonntag in test dorf", "Streiche die Nachtschicht am Sonntag in Testdorf.")).toBe(false);   // zusammengeschriebene Wörter sind kein Verlust
  });
  it("der Ton wird auf 16 000 Hz gebracht", () => {
    expect(auf16k(new Float32Array(4800).fill(0.5), 48000).length).toBe(1600); expect(auf16k(new Float32Array(4800).fill(0.5), 48000)[7]).toBeCloseTo(0.5);
    expect(auf16k(new Float32Array(4410), 44100).length).toBe(1600); expect(auf16k(new Float32Array(160), 16000).length).toBe(160);
  });
  it("langer Satz am Rechner : das Mikrofon geht zu, der Satz von Vosk steht im Feld, der zweite Hörer gibt den endgültigen Satz", async () => {
    beide(); const { w, sprich, spur } = welt(); const g = geraetFalsch(), z = zweitFalsch(); const texte = [], zust = [], enden = [];
    diktierenGeraet({ sprache: "de", speicher: speicher(true), onText: (t, e) => texte.push([t, e]), onZustand: (x, m) => zust.push([x, m && m.text]), onEnde: (x) => enden.push(x), w, geraet: g, zweit: z });
    await vi.waitFor(() => expect(g.rufe).toContain("hoerer")); await vi.waitFor(() => expect(z.rufe).toContain("bereit"));
    for (let i = 0; i < 12; i++) sprich(4096);   // eine Sekunde Ton
    g.o.onText(LANG, { sicher: 0.9 });
    expect(spur.stop).toHaveBeenCalled(); expect(zust.at(-1)).toEqual(["genauer", "Plane arvid am montag von 6 bis 14 Uhr in testdorf ein"]); expect(texte).toEqual([]); expect(enden).toEqual([]);
    await vi.waitFor(() => expect(enden).toEqual(["ende"]));
    expect(texte).toEqual([["Plane Arvid am Montag von 6 bis 14 Uhr in Testdorf ein.", true]]); expect(z.ton.length).toBe(16380);   // 12 × 4096 bei 48 000 Hz → 16 000 Hz
  });
  it("kurzer sicherer Satz : der zweite Hörer wird nicht gefragt ; fällt er aus, gilt der Satz von Vosk", async () => {
    beide(); const a = welt(), g = geraetFalsch(), z = zweitFalsch(); const texte = [];
    diktierenGeraet({ sprache: "de", speicher: speicher(true), onText: (t, e) => texte.push([t, e]), w: a.w, geraet: g, zweit: z });
    await vi.waitFor(() => expect(g.rufe).toContain("hoerer")); await vi.waitFor(() => expect(z.rufe).toContain("bereit")); a.sprich(); g.o.onText("wer arbeitet morgen", { sicher: 0.97 });
    expect(texte).toEqual([["Wer arbeitet morgen", true]]); expect(z.rufe).not.toContain("hoere");
    const b = welt(), g2 = geraetFalsch(), z2 = zweitFalsch({ bricht: true }); const t2 = [], e2 = [];
    diktierenGeraet({ sprache: "de", speicher: speicher(true), onText: (t, e) => t2.push([t, e]), onEnde: (x) => e2.push(x), w: b.w, geraet: g2, zweit: z2 });
    await vi.waitFor(() => expect(g2.rufe).toContain("hoerer")); await vi.waitFor(() => expect(z2.rufe).toContain("bereit")); for (let i = 0; i < 12; i++) b.sprich(4096); g2.o.onText(LANG);
    await vi.waitFor(() => expect(e2).toEqual(["ende"])); expect(t2).toEqual([["Plane arvid am montag von 6 bis 14 Uhr in testdorf ein", true]]);
  });
  it("noch nicht geladen : nichts wird still geladen ; der Schirm bekommt das Angebot, der Satz geht mit Vosk ; Schalter AUS : der zweite Hörer wird nie berührt", async () => {
    beide(); const a = welt(), g = geraetFalsch(), z = zweitFalsch({ da: false }); const texte = [], zust = [];
    diktierenGeraet({ sprache: "de", speicher: speicher(true), onText: (t, e) => texte.push([t, e]), onZustand: (x, m) => zust.push([x, m && m.mb]), w: a.w, geraet: g, zweit: z });
    await vi.waitFor(() => expect(g.rufe).toContain("hoerer")); await warte(); a.sprich(); g.o.onText(LANG);
    expect(zust).toContainEqual(["zweit_fehlt", 280]); expect(texte.at(-1)[1]).toBe(true); expect(z.rufe).toEqual(["stand"]);
    expect(await zweitLaden({ zweit: z })).toBe(true); expect(z.rufe).toContain("laden");
    an(); const b = welt(), g2 = geraetFalsch(), z2 = zweitFalsch(); const t2 = [];
    diktierenGeraet({ sprache: "de", speicher: speicher(true), onText: (t, e) => t2.push([t, e]), w: b.w, geraet: g2, zweit: z2 });
    await vi.waitFor(() => expect(g2.rufe).toContain("hoerer")); b.sprich(); g2.o.onText(LANG); expect(t2.at(-1)).toEqual(["Plane arvid am montag von 6 bis 14 Uhr in testdorf ein", true]); expect(z2.rufe).toEqual([]);
    expect(await zweitLaden({ zweit: z2 })).toBe(false);
  });
});

describe("ein langer Auftrag wird nicht abgeschnitten", () => {
  beforeEach(() => { schalterLeserSetzen(null); });
  const los = async () => { an(); const a = welt(), g = geraetFalsch(), texte = [], enden = []; diktierenGeraet({ sprache: "de", speicher: speicher(true), onText: (t, e) => texte.push([t, e]), onEnde: (x) => enden.push(x), w: a.w, geraet: g }); await vi.waitFor(() => expect(g.rufe).toContain("hoerer")); await warte(); return { a, g, texte, enden }; };
  const sekunden = (a, s) => { for (let i = 0; i < Math.ceil((s * 48000) / 4096); i++) a.sprich(4096); };
  it("Vosk schließt nach 20 s von selbst : es wird weiter zugehört und angehängt ; die Pause danach beendet", async () => {
    const { a, g, texte, enden } = await los(); sekunden(a, 20); g.o.onText("genehmige den urlaub von elif übungs");
    expect(enden).toEqual([]); expect(texte.at(-1)).toEqual(["Genehmige den urlaub von elif übungs", false]);
    g.o.onTeil("berg vom"); expect(texte.at(-1)).toEqual(["Genehmige den urlaub von elif übungs berg vom", false]);
    sekunden(a, 3); g.o.onText("berg vom vierten januar"); expect(enden).toEqual(["ende"]); expect(texte.at(-1)).toEqual(["Genehmige den urlaub von elif übungs berg vom 4. Januar", true]);
  });
  it("kommt nach dem Schnitt nichts mehr, endet der Auftrag von selbst ; ein kurzer Satz endet wie immer sofort", async () => {
    const x = await los(); sekunden(x.a, 20); x.g.o.onText("streiche die schicht"); expect(x.enden).toEqual([]);
    await vi.waitFor(() => expect(x.enden).toEqual(["ende"]), { timeout: 4000 }); expect(x.texte.at(-1)).toEqual(["Streiche die schicht", true]);
    const y = await los(); sekunden(y.a, 3); y.g.o.onText("streiche die schicht"); expect(y.enden).toEqual(["ende"]);
  });
});

describe("was die App für den zweiten Hörer ausliefert", () => {
  it("alle Teile da, keiner über 25 MiB, die Liste stimmt ; das Programm fabriziert keinen Code und ruft keinen fremden Server", async () => {
    const fs = await import("node:fs"), path = await import("node:path"), { createHash } = await import("node:crypto"), { LISTE } = await import("../../lib/stimme/zweit-liste.js");
    const O = path.join(process.cwd(), "public", "stimme", LISTE.version); let summe = 0;
    for (const t of [LISTE.motor, LISTE.kleber, ...LISTE.teile]) { const b = fs.readFileSync(path.join(O, t.datei)); expect(b.length).toBe(t.bytes); expect(b.length).toBeLessThanOrEqual(25 * 1024 * 1024); expect(createHash("sha256").update(b).digest("hex")).toBe(t.sha); if (/^teil/.test(t.datei)) summe += b.length; }
    expect(summe).toBe(LISTE.dateien.reduce((n, d) => n + d.bytes, 0)); expect(LISTE.dateien.map((d) => d.name)).toContain("onnx/decoder_model_merged_quantized.onnx");
    const prog = fs.readFileSync(path.join(O, LISTE.motor.datei), "latin1"); expect(prog).not.toMatch(/new Function\(|[^.\w]eval\(/);
    expect(fs.readFileSync(path.join(process.cwd(), "scripts/stimme/zweit-arbeiter.js"), "utf8")).toMatch(/allowRemoteModels = false[\s\S]*self\.fetch = /);
    expect(fs.readFileSync(path.join(O, "LIZENZ.txt"), "utf8")).toMatch(/Whisper[\s\S]*MIT[\s\S]*Apache/);
  });
});
