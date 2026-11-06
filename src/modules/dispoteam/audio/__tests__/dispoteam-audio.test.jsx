// ============================================================
//  06.11.2026 · DISPO-TEAM — SPRACHNACHRICHTEN, LES BANCS.
//  MediaRecorder, getUserMedia et AudioContext SIMULÉS. Données fictives.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { aufnahmeErstellen, fehlerArt, FEHLER_TEXTE } from "../aufnahme.js";
import { audioSpeichern, wellenformBerechnen } from "../audioSpeichern.js";
import { anmelden, spielen, umschalten, springen, naechsteGeschwindigkeit, geschwindigkeitText } from "../wiedergabe.js";
import {
  audioNachricht, audioFehler, mimeWaehlen, dauerText, audioPushText, istAudioNachricht, AUDIO_MAX_MS, AUDIO_MAX_BYTES, TEXT_NICHT_MOEGLICH,
} from "../vertrag.js";
import { AufnahmeAnsicht } from "../AudioAufnahme.jsx";
import AudioBlase, { BlaseAnsicht } from "../AudioBlase.jsx";
import { AUDIO_CSS } from "../audioStil.js";
import { anzeigeArt } from "../../logic.js";

// — les simulateurs —
function fakeUmgebung({ unterstuetzt = ["audio/webm;codecs=opus", "audio/mp4"], gum = "ok" } = {}) {
  const spuren = [{ stopped: false, stop() { this.stopped = true; } }];
  const stream = { getTracks: () => spuren };
  class MR {
    static isTypeSupported(m) { return unterstuetzt.includes(m); }
    constructor(s, opts) { this.stream = s; this.mimeType = opts.mimeType; this.state = "inactive"; MR.letzter = this; }
    start() { this.state = "recording"; }
    stop() { this.state = "inactive"; this.ondataavailable({ data: new Blob(["abc"], { type: this.mimeType }) }); this.onstop(); }
  }
  class AC {
    constructor() { AC.offen = (AC.offen || 0) + 1; }
    createAnalyser() { return { fftSize: 256, getByteTimeDomainData: (d) => d.fill(200) }; }
    createMediaStreamSource() { return { connect() {} }; }
    close() { AC.offen -= 1; }
  }
  const getUserMedia = vi.fn(async () => {
    if (gum === "verweigert") { const e = new Error("no"); e.name = "NotAllowedError"; throw e; }
    if (gum === "kein") { const e = new Error("no"); e.name = "NotFoundError"; throw e; }
    return stream;
  });
  return { umgebung: { navigator: { mediaDevices: { getUserMedia } }, MediaRecorder: MR, AudioContext: AC }, spuren, MR, AC, getUserMedia };
}

describe("Aufnahme (enregistreur simulé)", () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-06T09:00:00Z")); });
  afterEach(() => { vi.useRealTimers(); });

  it("un enregistrement donne un blob, la durée, et arrête les pistes", async () => {
    const f = fakeUmgebung(); const zust = [];
    const a = aufnahmeErstellen({ umgebung: f.umgebung, onZustand: (z) => zust.push(z.phase) });
    await a.starten();
    expect(a.zustand().phase).toBe("nimmt-auf");
    expect(f.MR.letzter.mimeType).toBe("audio/webm;codecs=opus");
    vi.advanceTimersByTime(4200);
    expect(a.zustand().dauerMs).toBeGreaterThanOrEqual(4100);
    expect(a.zustand().pegel).toBeGreaterThan(0);              // niveau animé
    const r = await a.stoppen();
    expect(r.blob).toBeInstanceOf(Blob);
    expect(r.blob.type).toBe("audio/webm;codecs=opus");
    expect(r.dauerMs).toBe(4200);
    expect(r.pegel.length).toBeGreaterThan(30);
    expect(f.spuren.every((t) => t.stopped)).toBe(true);
    expect(f.AC.offen).toBe(0);
    expect(a.zustand().phase).toBe("fertig");
  });

  it("arrêt automatique à 2:00, pistes arrêtées", async () => {
    const f = fakeUmgebung();
    const a = aufnahmeErstellen({ umgebung: f.umgebung });
    await a.starten();
    vi.advanceTimersByTime(AUDIO_MAX_MS - 200);
    expect(a.zustand().phase).toBe("nimmt-auf");
    vi.advanceTimersByTime(400);
    expect(a.zustand().phase).toBe("fertig");
    expect(a.zustand().ergebnis.dauerMs).toBe(AUDIO_MAX_MS);
    expect(f.spuren[0].stopped).toBe(true);
  });

  it("Abbrechen et démontage arrêtent les pistes, sans résultat", async () => {
    const f = fakeUmgebung();
    const a = aufnahmeErstellen({ umgebung: f.umgebung });
    await a.starten(); vi.advanceTimersByTime(1000);
    expect(await a.abbrechen()).toBeNull();
    expect(a.zustand().phase).toBe("bereit");
    expect(f.spuren[0].stopped).toBe(true);
    const g = fakeUmgebung(); const melde = vi.fn();
    const b = aufnahmeErstellen({ umgebung: g.umgebung, onZustand: melde });
    await b.starten(); melde.mockClear();
    b.entsorgen();
    expect(g.spuren[0].stopped).toBe(true);
    expect(melde).not.toHaveBeenCalled();                      // plus de setState après démontage
    vi.advanceTimersByTime(5000); expect(melde).not.toHaveBeenCalled();
  });

  it("micro refusé → message qui dit comment l'autoriser", async () => {
    const f = fakeUmgebung({ gum: "verweigert" });
    const a = aufnahmeErstellen({ umgebung: f.umgebung });
    await a.starten();
    expect(a.zustand()).toMatchObject({ phase: "fehler", fehler: "verweigert" });
    const html = renderToStaticMarkup(<AufnahmeAnsicht zustand={a.zustand()} />);
    expect(html).toContain("Mikrofon blockiert");
    expect(html).toContain("Erlauben");
    expect(html).toContain('role="alert"');
    expect(fehlerArt({ name: "NotFoundError" })).toBe("kein-mikro");
  });

  it("chaîne de type : webm/opus, sinon mp4 (Safari iOS), sinon message clair", async () => {
    expect(mimeWaehlen(fakeUmgebung().MR)).toBe("audio/webm;codecs=opus");
    expect(mimeWaehlen(fakeUmgebung({ unterstuetzt: ["audio/mp4"] }).MR)).toBe("audio/mp4");
    expect(mimeWaehlen(fakeUmgebung({ unterstuetzt: [] }).MR)).toBeNull();
    expect(mimeWaehlen(undefined)).toBeNull();
    const ios = fakeUmgebung({ unterstuetzt: ["audio/mp4"] });
    const a = aufnahmeErstellen({ umgebung: ios.umgebung }); await a.starten();
    expect(ios.MR.letzter.mimeType).toBe("audio/mp4");
    const alt = fakeUmgebung({ unterstuetzt: [] });
    const b = aufnahmeErstellen({ umgebung: alt.umgebung }); await b.starten();
    expect(b.zustand().fehler).toBe("nicht-moeglich");
    expect(alt.getUserMedia).not.toHaveBeenCalled();           // on ne demande pas le micro pour rien
    expect(renderToStaticMarkup(<AufnahmeAnsicht zustand={b.zustand()} />)).toContain(TEXT_NICHT_MOEGLICH);
  });

  it("la vue d'enregistrement montre durée, niveau, Abbrechen, Senden ; la réécoute un lecteur", () => {
    const h = renderToStaticMarkup(<AufnahmeAnsicht zustand={{ phase: "nimmt-auf", dauerMs: 12400 }} balken={[0.5, 1]} />);
    expect(h).toContain("0:12"); expect(h).toContain("Abbrechen"); expect(h).toContain("Senden"); expect(h).toContain("height:24px");
    const v = renderToStaticMarkup(<AufnahmeAnsicht zustand={{ phase: "fertig", dauerMs: 42000 }} vorhoerUrl="blob:x" sendeFehler="Sprachnachricht zu groß (max. 3 MB)" />);
    expect(v).toContain("<audio"); expect(v).toContain("0:42"); expect(v).toContain("zu groß");
  });
});

describe("audioSpeichern (chaîne de fichiers existante)", () => {
  const AC = class { async decodeAudioData() { const d = new Float32Array(6400); for (let i = 0; i < d.length; i++) d[i] = Math.sin(i / 50) * (i / d.length); return { duration: 42.3, getChannelData: () => d }; } close() {} };

  it("au-dessus de 3 Mo, refusé sans rien déposer", async () => {
    const prep = vi.fn(), save = vi.fn();
    const gross = new Blob([new Uint8Array(AUDIO_MAX_BYTES + 1)], { type: "audio/webm" });
    await expect(audioSpeichern(gross, { mime: "audio/webm", dauerMs: 1000 }, { prep, save, AudioContextCtor: AC })).rejects.toThrow("zu groß");
    expect(prep).not.toHaveBeenCalled(); expect(save).not.toHaveBeenCalled();
    const genau = new Blob([new Uint8Array(AUDIO_MAX_BYTES)], { type: "audio/webm" });
    await expect(audioSpeichern(genau, { mime: "audio/webm", dauerMs: 1000 }, { prep: async (f) => ({ name: f.name, type: f.type, data: "data:x" }), save: async () => {}, AudioContextCtor: null })).resolves.toBeTruthy();
  });

  it("dépose par prepFile/saveFile et rend { dateiId, mime, dauerMs, groesse, wellenform }", async () => {
    const save = vi.fn(async () => {});
    const prep = vi.fn(async (f) => ({ name: f.name, type: f.type, data: "data:audio/webm;base64,AAA" }));
    const b = new Blob(["xyz"], { type: "audio/webm;codecs=opus" });
    const r = await audioSpeichern(b, { mime: "audio/webm;codecs=opus", dauerMs: 42000 }, { prep, save, id: () => "sn-test-1", AudioContextCtor: AC });
    expect(r).toMatchObject({ dateiId: "sn-test-1", mime: "audio/webm;codecs=opus", dauerMs: 42000, groesse: 3 });
    expect(r.wellenform.length).toBeGreaterThan(0); expect(r.wellenform.length).toBeLessThanOrEqual(64);
    expect(r.wellenform.every((v) => v >= 0 && v <= 1)).toBe(true);
    expect(Math.max(...r.wellenform)).toBe(1);
    expect(save).toHaveBeenCalledWith("sn-test-1", expect.objectContaining({ type: "audio/webm;codecs=opus", data: expect.any(String) }));
    expect(prep.mock.calls[0][0].name).toBe("sprachnachricht-sn-test-1.webm");
  });

  it("repli sans AudioContext : la forme d'onde vient des niveaux relevés", async () => {
    const w = await wellenformBerechnen(new Blob(["x"]), { AudioContextCtor: null, pegel: Array.from({ length: 200 }, (_, i) => i % 10 / 10) });
    expect(w.wellenform.length).toBe(64); expect(w.dauerMs).toBeNull();
    const kaputt = class { async decodeAudioData() { throw new Error("EncodingError"); } close() {} };
    expect((await wellenformBerechnen(new Blob(["x"]), { AudioContextCtor: kaputt })).wellenform).toEqual([]);
  });
});

describe("AudioBlase et lecture", () => {
  const fakeEl = () => ({ paused: true, currentTime: 0, duration: 42, play() { this.paused = false; return Promise.resolve(); }, pause() { this.paused = true; } });

  it("une seule lecture à la fois ; lecture/pause ; déplacement ; vitesse", async () => {
    const a = fakeEl(), b = fakeEl(); const ab1 = anmelden(a), ab2 = anmelden(b);
    await spielen(a); expect(a.paused).toBe(false);
    await spielen(b); expect(b.paused).toBe(false); expect(a.paused).toBe(true);
    await umschalten(b); expect(b.paused).toBe(true);
    await umschalten(b); expect(b.paused).toBe(false);
    expect(springen(b, 0.5)).toBe(21); expect(b.currentTime).toBe(21);
    expect(springen(b, 3)).toBe(42);
    expect([1, 1.5, 2].map(naechsteGeschwindigkeit)).toEqual([1.5, 2, 1]);
    expect(geschwindigkeitText(1.5)).toBe("1,5×");
    ab1(); ab2();
  });

  it("bulle : texte d'accessibilité, états lädt / nicht verfügbar sans planter", () => {
    const ok = renderToStaticMarkup(<BlaseAnsicht zustand="bereit" dauerMs={42000} positionMs={21000} spielt wellenform={[0.2, 1, 0.5, 0.1]} tempo={1.5} />);
    expect(ok).toContain('aria-label="Sprachnachricht, 0:42"'); expect(ok).toContain("0:21 / 0:42"); expect(ok).toContain("1,5×");
    expect(ok).toContain('class="dta-gespielt"'); expect(ok).toContain('aria-label="Pause"');
    const fehlt = renderToStaticMarkup(<BlaseAnsicht zustand="fehlt" dauerMs={42000} />);
    expect(fehlt).toContain("nicht verfügbar"); expect(fehlt).toContain("disabled");
    expect(renderToStaticMarkup(<AudioBlase audio={{ dateiId: "fehlt-1", dauerMs: 5000, wellenform: [] }} ladeDatei={async () => null} />)).toContain("lädt");
    expect(renderToStaticMarkup(<AudioBlase audio={null} />)).toContain("nicht verfügbar");
  });
});

describe("Contrat de données", () => {
  const meta = { dateiId: "sn-1", mime: "audio/webm;codecs=opus", dauerMs: 42000, wellenform: [0, 0.5, 2, -1] };
  it("audioNachricht : art, audio, texte de repli", () => {
    const n = audioNachricht(meta);
    expect(n.art).toBe("audio"); expect(n.text).toBe("🎤 Sprachnachricht (0:42)");
    expect(n.audio).toEqual({ dateiId: "sn-1", mime: "audio/webm;codecs=opus", dauerMs: 42000, wellenform: [0, 0.25, 1, 0.5] });
    expect(istAudioNachricht(n)).toBe(true);
    expect(audioPushText("Tom Leiter")).toBe("Sprachnachricht von Tom Leiter");
    expect(dauerText(125000)).toBe("2:05");
  });
  it("validation", () => {
    expect(() => audioNachricht({ ...meta, dateiId: "" })).toThrow("ohne Datei");
    expect(() => audioNachricht({ ...meta, mime: "video/mp4" })).toThrow("Audioformat");
    expect(() => audioNachricht({ ...meta, dauerMs: 0 })).toThrow("Dauer");
    expect(() => audioNachricht({ ...meta, dauerMs: AUDIO_MAX_MS + 5000 })).toThrow("zu lang");
    expect(audioFehler({ ...meta, wellenform: new Array(65).fill(0) })).toBe("Wellenform ungültig");
  });
  it("un ancien client (logic.js d'aujourd'hui) voit le texte, comme un message", () => {
    const n = { id: "dm-1", from: "tom.leiter@example.test", ...audioNachricht(meta) };
    expect(anzeigeArt(n)).toBe("nachricht");
    expect(n.text).toBe("🎤 Sprachnachricht (0:42)");
  });
  it("CSS : seulement des jetons", () => {
    expect(AUDIO_CSS).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|z-index|position:\s*fixed|!important/);
  });
});
