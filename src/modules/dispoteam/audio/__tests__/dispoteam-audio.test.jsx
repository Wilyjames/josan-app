// ============================================================
//  06.11.2026 · DISPO-TEAM — SPRACHNACHRICHTEN, LES BANCS.
//  MediaRecorder, getUserMedia et AudioContext SIMULÉS. Données fictives.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { aufnahmeErstellen, fehlerArt, FEHLER_TEXTE, START_FRIST_MS, HINWEIS_STOPPT } from "../aufnahme.js";
import { DEKODIER_FRIST_TEXT } from "../audioSpeichern.js";
import fs from "node:fs";
import { audioSpeichern, wellenformBerechnen } from "../audioSpeichern.js";
import { anmelden, spielen, umschalten, springen, naechsteGeschwindigkeit, geschwindigkeitText, blaseVerbinden, istAngemeldet } from "../wiedergabe.js";
import { prepFile, DATEI_DATA_URL_MAX } from "../../../../lib/files.js";
import {
  audioNachricht, audioFehler, mimeWaehlen, dauerText, audioPushText, istAudioNachricht, AUDIO_MAX_MS, AUDIO_MAX_BYTES, AUDIO_MAX_TEXT, TEXT_NICHT_MOEGLICH, mimeErlaubt, AUDIO_MIMES, audioZuGross as zuGross, dateiSpielbar,
} from "../vertrag.js";
import { AufnahmeAnsicht } from "../AudioAufnahme.jsx";
import AudioBlase, { BlaseAnsicht } from "../AudioBlase.jsx";
import { AUDIO_CSS } from "../audioStil.js";

// — les simulateurs —
function fakeUmgebung({ unterstuetzt = ["audio/webm;codecs=opus", "audio/mp4"], gum = "ok", startWirft = false, ctorWirft = false, leer = false, asyncStop = false } = {}) {
  const spuren = [{ stopped: false, stop() { this.stopped = true; } }];
  const stream = { getTracks: () => spuren };
  class MR {
    static isTypeSupported(m) { return unterstuetzt.includes(m); }
    constructor(s, opts) { if (ctorWirft) throw new Error("NotSupportedError"); this.stream = s; this.mimeType = opts.mimeType; this.state = "inactive"; MR.letzter = this; MR.zahl = (MR.zahl || 0) + 1; }
    start() { if (startWirft) throw new Error("InvalidStateError"); this.state = "recording"; }
    stop() { this.state = "inactive"; this.stopZahl = (this.stopZahl || 0) + 1;
      const ende = () => { this.ondataavailable({ data: new Blob(leer ? [] : ["abc"], { type: this.mimeType }) }); this.onstop(); };
      if (asyncStop) this.fertig = ende; else ende(); }
  }
  class AC {
    constructor() { AC.offen = (AC.offen || 0) + 1; }
    createAnalyser() { return { fftSize: 256, getByteTimeDomainData: (d) => d.fill(200) }; }
    createMediaStreamSource() { return { connect() {} }; }
    close() { AC.offen -= 1; }
  }
  let freigeben = null;
  const getUserMedia = vi.fn(async () => {
    if (gum === "spaet") { await new Promise((r) => { freigeben = r; }); return stream; }
    if (gum === "verweigert") { const e = new Error("no"); e.name = "NotAllowedError"; throw e; }
    if (gum === "kein") { const e = new Error("no"); e.name = "NotFoundError"; throw e; }
    return stream;
  });
  return { umgebung: { navigator: { mediaDevices: { getUserMedia } }, MediaRecorder: MR, AudioContext: AC }, spuren, MR, AC, getUserMedia, freigeben: () => freigeben && freigeben() };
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
    expect(r).toMatchObject({ dateiId: "sn-test-1", mime: "audio/webm;codecs=opus", dauerMs: 42300, groesse: 3 });   // durée DÉCODÉE (42,3 s), pas l'horloge (42 000)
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
  it("un ancien client (règle de logic.js à 073e02c4c, sans « audio ») voit le texte, comme un message", () => {
    const ALT = ["nachricht", "frage", "aufgabe", "empfehlung", "verweis", "erinnerung"];
    const altAnzeige = (m) => (ALT.includes(m.art) ? m.art : "nachricht");   // anzeigeArt d'avant le branchement
    const n = { id: "dm-1", from: "tom.leiter@example.test", ...audioNachricht(meta) };
    expect(altAnzeige(n)).toBe("nachricht");
    expect(n.text).toBe("🎤 Sprachnachricht (0:42)");
  });
  it("CSS : seulement des jetons", () => {
    expect(AUDIO_CSS).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|z-index|position:\s*fixed|!important/);
  });
});

const flush = async () => { for (let i = 0; i < 5; i++) await Promise.resolve(); };
class FakeAudio {
  constructor() { this.paused = true; this.currentTime = 0; this.duration = 42; this.playbackRate = 1; this.h = {}; }
  addEventListener(n, f) { (this.h[n] = this.h[n] || new Set()).add(f); }
  removeEventListener(n, f) { this.h[n] && this.h[n].delete(f); }
  feuer(n) { for (const f of this.h[n] || []) f(); }
  play() { this.paused = false; this.feuer("play"); return Promise.resolve(); }
  pause() { if (!this.paused) { this.paused = true; this.feuer("pause"); } }
  zahl() { return Object.values(this.h).reduce((a, s) => a + s.size, 0); }
}

describe("Aufnahme — courses et erreurs (relecture coord 07a9a2661)", () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-06T09:00:00Z")); });
  afterEach(() => { vi.useRealTimers(); });

  it("démontage pendant getUserMedia : le flux arrivé en retard est fermé, rien n'enregistre", async () => {
    const f = fakeUmgebung({ gum: "spaet" }); const melde = vi.fn();
    const a = aufnahmeErstellen({ umgebung: f.umgebung, onZustand: melde });
    const p = a.starten(); await flush();
    expect(a.zustand().phase).toBe("startet");
    a.entsorgen(); melde.mockClear();
    f.freigeben(); await p; await flush();
    expect(f.spuren[0].stopped).toBe(true);
    expect(f.MR.zahl || 0).toBe(0);
    expect(melde).not.toHaveBeenCalled();
    vi.advanceTimersByTime(3000); expect(melde).not.toHaveBeenCalled();
  });

  it("Abbrechen pendant la demande du micro : flux fermé, retour à « bereit »", async () => {
    const f = fakeUmgebung({ gum: "spaet" });
    const a = aufnahmeErstellen({ umgebung: f.umgebung });
    const p = a.starten(); await flush();
    await a.abbrechen();
    f.freigeben(); await p; await flush();
    expect(a.zustand().phase).toBe("bereit");
    expect(f.spuren[0].stopped).toBe(true);
    expect(f.MR.zahl || 0).toBe(0);
  });

  it("double clic : un seul getUserMedia, un seul enregistreur, tout fermé à l'arrêt", async () => {
    const f = fakeUmgebung({ gum: "spaet" });
    const a = aufnahmeErstellen({ umgebung: f.umgebung });
    const p1 = a.starten(), p2 = a.starten(); await flush();
    expect(f.getUserMedia).toHaveBeenCalledTimes(1);
    f.freigeben(); await p1; await p2; await flush();
    expect(f.MR.zahl).toBe(1);
    expect(f.AC.offen).toBe(1);
    await a.starten(); expect(f.getUserMedia).toHaveBeenCalledTimes(1);   // pendant l'enregistrement aussi
    vi.advanceTimersByTime(1000);
    await a.stoppen();
    expect(f.spuren[0].stopped).toBe(true); expect(f.AC.offen).toBe(0);
    vi.advanceTimersByTime(AUDIO_MAX_MS + 1000); expect(a.zustand().phase).toBe("fertig");   // aucun intervalle orphelin
  });

  it("rec.start() lève : pistes arrêtées, AudioContext fermé, message nommé", async () => {
    const f = fakeUmgebung({ startWirft: true });
    const a = aufnahmeErstellen({ umgebung: f.umgebung });
    await a.starten();
    expect(a.zustand()).toMatchObject({ phase: "fehler", fehler: "start-fehler" });
    expect(f.spuren[0].stopped).toBe(true); expect(f.AC.offen).toBe(0);
    expect(renderToStaticMarkup(<AufnahmeAnsicht zustand={a.zustand()} />)).toContain(FEHLER_TEXTE["start-fehler"]);
  });

  it("new MediaRecorder lève : pistes arrêtées", async () => {
    const f = fakeUmgebung({ ctorWirft: true });
    const a = aufnahmeErstellen({ umgebung: f.umgebung });
    await a.starten();
    expect(a.zustand()).toMatchObject({ phase: "fehler", fehler: "nicht-moeglich" });
    expect(f.spuren[0].stopped).toBe(true);
  });

  it("un enregistrement de 0 octet ne va pas jusqu'à « fertig »", async () => {
    const f = fakeUmgebung({ leer: true });
    const a = aufnahmeErstellen({ umgebung: f.umgebung });
    await a.starten(); vi.advanceTimersByTime(800);
    expect(await a.stoppen()).toBeNull();
    expect(a.zustand()).toMatchObject({ phase: "fehler", fehler: "leer" });
    expect(f.spuren[0].stopped).toBe(true);
  });

  it("vue : aria-pressed suit le démarrage ; « zu groß » désactive Senden", () => {
    expect(renderToStaticMarkup(<AufnahmeAnsicht zustand={{ phase: "startet" }} />)).toMatch(/aria-pressed="true"[^>]*disabled|disabled[^>]*aria-pressed="true"/);
    expect(renderToStaticMarkup(<AufnahmeAnsicht zustand={{ phase: "bereit" }} />)).toContain('aria-pressed="false"');
    const gross = { blob: { size: AUDIO_MAX_BYTES + 1 } };
    expect(zuGross(gross)).toBe(true); expect(zuGross({ blob: { size: AUDIO_MAX_BYTES } })).toBe(false);
    const h = renderToStaticMarkup(<AufnahmeAnsicht zustand={{ phase: "fertig", dauerMs: 9000 }} gesperrt sendeFehler={AUDIO_MAX_TEXT} />);
    expect(h).toMatch(/disabled=""[^>]*aria-label="Senden"/);
  });
});

describe("Limite unique, avec le VRAI prepFile", () => {
  beforeEach(() => {
    globalThis.FileReader = class { readAsDataURL(b) { b.arrayBuffer().then((buf) => { this.result = "data:" + b.type + ";base64," + globalThis.Buffer.from(buf).toString("base64"); this.onload(); }, (e) => this.onerror(e)); } };
  });
  afterEach(() => { delete globalThis.FileReader; });
  const mime = "audio/webm;codecs=opus";
  it("la borne est celle de prepFile : max passe, max+1 refusé par un seul message", async () => {
    expect(AUDIO_MAX_BYTES).toBe(Math.floor((DATEI_DATA_URL_MAX - ("data:" + mime + ";base64,").length) / 4) * 3);
    const save = vi.fn(async () => {});
    const r = await audioSpeichern(new Blob([new Uint8Array(AUDIO_MAX_BYTES)], { type: mime }), { mime, dauerMs: 60000 }, { save, AudioContextCtor: null, id: () => "sn-rand" });
    expect(r.groesse).toBe(AUDIO_MAX_BYTES);
    expect(save.mock.calls[0][1].data.length).toBeLessThanOrEqual(DATEI_DATA_URL_MAX);
    await expect(audioSpeichern(new Blob([new Uint8Array(AUDIO_MAX_BYTES + 1)], { type: mime }), { mime, dauerMs: 60000 }, { save, AudioContextCtor: null })).rejects.toThrow(AUDIO_MAX_TEXT);
    // et prepFile lui-même refuse le bloc suivant : la borne n'est pas plus large que la chaîne
    await expect(prepFile(new File([new Uint8Array(AUDIO_MAX_BYTES + 3)], "x.webm", { type: mime }))).rejects.toThrow("zu groß");
    expect(AUDIO_MAX_TEXT).toBe("Sprachnachricht zu groß (max. 2,5 MB)");
  });
});

describe("Lecture unique : bulle et réécoute inscrites", () => {
  it("blaseVerbinden inscrit, applique la vitesse, suit play/pause/error, et retire tout au démontage", () => {
    const el = new FakeAudio(), autre = new FakeAudio();
    const spielt = vi.fn(), fehler = vi.fn();
    const ab = blaseVerbinden(el, { tempo: 1.5, onSpielt: spielt, onPosition: () => {}, onFehler: fehler });
    expect(istAngemeldet(el)).toBe(true); expect(el.playbackRate).toBe(1.5);
    const abAutre = anmelden(autre);
    el.play(); expect(spielt).toHaveBeenLastCalledWith(true);
    autre.play(); expect(el.paused).toBe(true); expect(spielt).toHaveBeenLastCalledWith(false);
    el.feuer("error"); expect(fehler).toHaveBeenCalledTimes(1);
    ab(); abAutre();
    expect(istAngemeldet(el)).toBe(false); expect(el.zahl()).toBe(0); expect(autre.zahl()).toBe(0);
  });
  it("le lecteur de réécoute (commandes natives) met les bulles en pause", () => {
    const blase = new FakeAudio(), vorhoer = new FakeAudio();
    const a = blaseVerbinden(blase, {}), b = anmelden(vorhoer);
    blase.play(); vorhoer.play();
    expect(blase.paused).toBe(true);
    a(); b();
  });
  it("bulle : wellenform invalide ou fichier qui n'est pas data:audio/ → nicht verfügbar", () => {
    expect(renderToStaticMarkup(<AudioBlase audio={{ dateiId: "sn-1", dauerMs: 5000, wellenform: new Array(65).fill(0.5) }} />)).toContain("nicht verfügbar");
    expect(renderToStaticMarkup(<AudioBlase audio={{ dateiId: "sn-1", dauerMs: 5000, wellenform: [2] }} />)).toContain("nicht verfügbar");
    expect(dateiSpielbar({ data: "data:audio/webm;base64,AAA" })).toBe(true);
    expect(dateiSpielbar({ data: "data:text/html;base64,AAA" })).toBe(false);
    expect(dateiSpielbar({ data: "data:image/png;base64,AAA" })).toBe(false);
  });
  it("mime : liste blanche", () => {
    for (const m of ["audio/webm", "audio/webm;codecs=opus", "audio/ogg;codecs=opus", "audio/ogg", "audio/mp4", "audio/mpeg"]) expect(mimeErlaubt(m)).toBe(true);
    for (const m of ["audio/x-evil", "video/mp4", "text/html", "audio/webm;evil=1", "", "audio/ogg; codecs=opus", 'audio/ogg; codecs="opus,vorbis"', "AUDIO/WEBM", "audio/webm "]) expect(mimeErlaubt(m)).toBe(false);
    // la borne de taille est calculée sur le plus long type admis : elle tient pour tous
    expect(Math.max(...AUDIO_MIMES.map((m) => m.length))).toBe("audio/webm;codecs=opus".length);
    expect(() => audioNachricht({ dateiId: "a", mime: "audio/x-evil", dauerMs: 1000, wellenform: [] })).toThrow("Audioformat");
  });
});

// ------------------------------------------------------------
//  TOUR 3 (relecture coord T2, ff4c1e52a) — rouges posés sur 33aa1d16f.
// ------------------------------------------------------------
const fakeDoc = () => { const h = new Set(); return { hidden: false, addEventListener: (n, f) => n === "visibilitychange" && h.add(f), removeEventListener: (n, f) => h.delete(f), verstecken() { this.hidden = true; for (const f of [...h]) f(); }, zahl: () => h.size }; };

describe("Tour 3 — startet, stoppt, annulation, durée", () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-06T09:00:00Z")); });
  afterEach(() => { vi.useRealTimers(); });

  it("m1 : « startet » montre le texte et Abbrechen ; sans réponse en 15 s → fehler clair, flux tardif fermé", async () => {
    const h = renderToStaticMarkup(<AufnahmeAnsicht zustand={{ phase: "startet" }} />);
    expect(h).toContain("Mikrofon wird geöffnet…");
    expect(h).toContain('aria-label="Abbrechen"');
    const f = fakeUmgebung({ gum: "spaet" });
    const a = aufnahmeErstellen({ umgebung: f.umgebung });
    const p = a.starten(); await flush();
    vi.advanceTimersByTime(START_FRIST_MS - 1);
    expect(a.zustand().phase).toBe("startet");
    vi.advanceTimersByTime(2);
    expect(a.zustand()).toMatchObject({ phase: "fehler", fehler: "keine-antwort" });
    expect(renderToStaticMarkup(<AufnahmeAnsicht zustand={a.zustand()} />)).toContain("Keine Antwort auf die Mikrofon-Anfrage");
    f.freigeben(); await p; await flush();
    expect(f.spuren[0].stopped).toBe(true); expect(f.MR.zahl || 0).toBe(0);
  });

  it("m2 : Stopp puis Abbrechen avant la fin de l'arrêt → jamais « fertig »", async () => {
    const f = fakeUmgebung({ asyncStop: true }); const phasen = [];
    const a = aufnahmeErstellen({ umgebung: f.umgebung, onZustand: (z) => phasen.push(z.phase) });
    await a.starten(); vi.advanceTimersByTime(2000);
    const anhoeren = a.stoppen();
    expect(a.zustand().phase).toBe("stoppt");
    expect(await a.abbrechen()).toBeNull();
    f.MR.letzter.fertig();
    expect(await anhoeren).toBeNull();
    expect(a.zustand().phase).toBe("bereit");
    expect(phasen).not.toContain("fertig");
    expect(f.spuren[0].stopped).toBe(true);
  });

  it("m2 : Senden puis Abbrechen avant la fin de stop → rien n'est envoyé", async () => {
    const f = fakeUmgebung({ asyncStop: true }); const gesendet = [];
    const a = aufnahmeErstellen({ umgebung: f.umgebung });
    await a.starten(); vi.advanceTimersByTime(1500);
    const senden = a.stoppen().then((e) => { if (e) gesendet.push(e); });   // le chemin de « Senden »
    await a.abbrechen();
    f.MR.letzter.fertig(); await senden;
    expect(gesendet).toEqual([]);
    expect(a.zustand().phase).toBe("bereit");
  });

  it("m4 : arrêt automatique à 2:00 + Senden pendant l'arrêt → part une fois l'arrêt fini ; micro pendant l'arrêt → retour visible", async () => {
    const f = fakeUmgebung({ asyncStop: true });
    const a = aufnahmeErstellen({ umgebung: f.umgebung });
    await a.starten(); vi.advanceTimersByTime(AUDIO_MAX_MS + 100);
    expect(a.zustand().phase).toBe("stoppt");
    const senden = a.stoppen();                       // Senden cliqué pendant l'arrêt
    await a.starten();                                // clic sur le micro pendant l'arrêt
    expect(f.getUserMedia).toHaveBeenCalledTimes(1);
    expect(a.zustand().hinweis).toBe(HINWEIS_STOPPT);
    expect(renderToStaticMarkup(<AufnahmeAnsicht zustand={a.zustand()} />)).toContain(HINWEIS_STOPPT);
    f.MR.letzter.fertig();
    const e = await senden;
    expect(e && e.blob).toBeInstanceOf(Blob);
    expect(e.dauerMs).toBe(AUDIO_MAX_MS);
    expect(f.MR.letzter.stopZahl).toBe(1);
  });

  it("m3 : page cachée 5 min (minuteur gelé) → pas de 2:00 fictives ; visibilitychange arrête la prise", async () => {
    const f = fakeUmgebung();
    const a = aufnahmeErstellen({ umgebung: f.umgebung });
    await a.starten(); vi.advanceTimersByTime(3000);
    vi.setSystemTime(Date.now() + 5 * 60 * 1000);    // l'horloge saute, les minuteurs n'ont pas tourné
    vi.advanceTimersByTime(100);
    expect(a.zustand().phase).toBe("nimmt-auf");     // tour 4 : un trou n'arrête plus la prise…
    expect(a.zustand().dauerMs).toBeLessThan(5000);  // …et ne fabrique pas 2:00
    const g = fakeUmgebung(); const doc = fakeDoc();
    const b = aufnahmeErstellen({ umgebung: { ...g.umgebung, document: doc } });
    await b.starten(); vi.advanceTimersByTime(2000);
    expect(doc.zahl()).toBe(1);
    doc.verstecken();
    expect(b.zustand().phase).toBe("fertig");
    expect(g.spuren[0].stopped).toBe(true);
    expect(doc.zahl()).toBe(0);
  });
});

describe("Tour 3 — décodage, contrat sans dépendance", () => {
  it("m7 : decodeAudioData qui ne rend jamais la main → erreur après le délai, AudioContext fermé, rien de déposé", async () => {
    let geschlossen = 0;
    const haengt = class { decodeAudioData() { return new Promise(() => {}); } close() { geschlossen++; } };
    const save = vi.fn();
    await expect(audioSpeichern(new Blob(["x"], { type: "audio/webm" }), { mime: "audio/webm", dauerMs: 1000 },
      { prep: async (f) => ({ name: f.name, type: f.type, data: "data:x" }), save, AudioContextCtor: haengt, fristMs: 5 })).rejects.toThrow(DEKODIER_FRIST_TEXT);
    expect(geschlossen).toBe(1); expect(save).not.toHaveBeenCalled();
  });
  it("durée : l'audio décodé fait foi ; plus de 2:00 décodées → refusé", async () => {
    const lang = class { async decodeAudioData() { return { duration: 300, getChannelData: () => new Float32Array(64).fill(0.5) }; } close() {} };
    await expect(audioSpeichern(new Blob(["x"], { type: "audio/webm" }), { mime: "audio/webm", dauerMs: 120000 },
      { prep: async (f) => ({ name: f.name, type: f.type, data: "data:x" }), save: async () => {}, AudioContextCtor: lang })).rejects.toThrow("zu lang");
  });
  it("m5 : vertrag.js ne dépend que du module feuille dateiGrenze.js, qui n'importe rien", () => {
    const v = fs.readFileSync(new URL("../vertrag.js", import.meta.url), "utf8");
    const imports = [...v.matchAll(/^import .* from "([^"]+)"/gm)].map((m) => m[1]);
    expect(imports).toEqual(["../../../lib/dateiGrenze.js"]);
    const g = fs.readFileSync(new URL("../../../../lib/dateiGrenze.js", import.meta.url), "utf8");
    expect(g).not.toMatch(/^import /m);
    expect(fs.readFileSync(new URL("../../../../lib/files.js", import.meta.url), "utf8")).toMatch(/from "\.\/dateiGrenze\.js"/);
  });
});

// ------------------------------------------------------------
//  « corrige » (le propriétaire, 06.11) — deux play() dans la MÊME tâche : l'événement
//  « play » est mis en file ; le DERNIER lancé doit gagner, jamais deux pauses.
// ------------------------------------------------------------
class FileAudio extends FakeAudio {
  // comme un navigateur : paused change tout de suite, l'événement « play » part plus tard
  play() { this.paused = false; queueMicrotask(() => this.feuer("play")); return Promise.resolve(); }
  pause() { if (!this.paused) { this.paused = true; queueMicrotask(() => this.feuer("pause")); } }
}
describe("Lecture unique — course de deux play() dans la même tâche", () => {
  it("deux play() natifs d'affilée : le second gagne, le premier est en pause", async () => {
    const a = new FileAudio(), b = new FileAudio(); const x = anmelden(a), y = anmelden(b);
    a.play(); b.play(); await flush();
    expect(b.paused).toBe(false); expect(a.paused).toBe(true);
    x(); y();
  });
  it("spielen(b) puis a.play() dans la même tâche : a gagne", async () => {
    const a = new FileAudio(), b = new FileAudio(); const x = anmelden(a), y = anmelden(b);
    spielen(b); a.play(); await flush();
    expect(a.paused).toBe(false); expect(b.paused).toBe(true);
    x(); y();
  });
  it("trois d'affilée : un seul joue, le dernier", async () => {
    const e = [new FileAudio(), new FileAudio(), new FileAudio()]; const ab = e.map(anmelden);
    e[0].play(); e[2].play(); e[1].play(); await flush();
    expect(e.map((x) => x.paused)).toEqual([true, false, true]);
    ab.forEach((f) => f());
  });
  it("commande native du navigateur (sans appel à play()) pendant qu'un autre joue : elle gagne", async () => {
    const a = new FileAudio(), b = new FileAudio(); const x = anmelden(a), y = anmelden(b);
    b.play(); await flush();
    a.paused = false; a.feuer("play"); await flush();     // le bouton ▶ du lecteur natif
    expect(a.paused).toBe(false); expect(b.paused).toBe(true);
    x(); y();
  });
  it("désinscrire rend la méthode play d'origine", () => {
    const a = new FileAudio(); const x = anmelden(a);
    expect(Object.prototype.hasOwnProperty.call(a, "play")).toBe(true);
    x();
    expect(Object.prototype.hasOwnProperty.call(a, "play")).toBe(false);
    expect(a.play).toBe(FileAudio.prototype.play);
  });
});

// ------------------------------------------------------------
//  TOUR 4 (relecture coord T3, 7193285f9)
// ------------------------------------------------------------
describe("Tour 4", () => {
  afterEach(() => { vi.useRealTimers(); });
  it("m-T3-1 : un fil principal bloqué 1,6 s n'arrête plus la prise", async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-06T09:00:00Z"));
    const f = fakeUmgebung();
    const a = aufnahmeErstellen({ umgebung: f.umgebung });
    await a.starten(); vi.advanceTimersByTime(2000);
    vi.setSystemTime(Date.now() + 1600); vi.advanceTimersByTime(100);
    expect(a.zustand().phase).toBe("nimmt-auf");
    expect(f.spuren[0].stopped).toBe(false);
    vi.advanceTimersByTime(3000);
    expect(a.zustand().phase).toBe("nimmt-auf");
    await a.stoppen();
  });
  it("m-T3-1 : tics réels de 2 s (appareil lent) → la prise continue jusqu'au geste", async () => {
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-11-06T09:00:00Z"));
    const f = fakeUmgebung();
    const a = aufnahmeErstellen({ umgebung: f.umgebung, takt: 2000 });
    await a.starten(); vi.advanceTimersByTime(10000);
    expect(a.zustand().phase).toBe("nimmt-auf");
    expect(a.zustand().dauerMs).toBeGreaterThan(0);
    await a.stoppen();
  });
  // un élément qui suit la spec quand l'autoplay est refusé : play() rejette, pas d'événement, paused inchangé
  class RefusAudio extends FileAudio { constructor() { super(); this.refus = false; } play() { if (this.refus) return Promise.reject(Object.assign(new Error("no"), { name: "NotAllowedError" })); return super.play(); } }
  it("m-T3-6 : B joue, A reprend en natif après un play() rejeté → A joue, B en pause", async () => {
    const a = new RefusAudio(), b = new RefusAudio(); const x = anmelden(a), y = anmelden(b);
    a.refus = true; await a.play().catch(() => {}); await flush(); a.refus = false;
    expect(a.paused).toBe(true);
    await spielen(b); await flush();
    a.paused = false; a.feuer("play"); await flush();     // commande native (écran verrouillé, casque)
    expect(a.paused).toBe(false); expect(b.paused).toBe(true);
    x(); y();
  });
  it("m-T3-6 : même cas après désinscription puis réinscription (aucun numéro périmé gardé)", async () => {
    const a = new RefusAudio(), b = new RefusAudio(); let x = anmelden(a); const y = anmelden(b);
    a.refus = true; await a.play().catch(() => {}); await flush(); a.refus = false;
    x(); x = anmelden(a);
    await spielen(b); await flush();
    a.paused = false; a.feuer("play"); await flush();
    expect(a.paused).toBe(false); expect(b.paused).toBe(true);
    x(); y();
  });
  it("le rejet de play() reste visible pour l'appelant", async () => {
    const a = new RefusAudio(); const x = anmelden(a); a.refus = true;
    await expect(a.play()).rejects.toThrow("no");
    x();
  });
});
