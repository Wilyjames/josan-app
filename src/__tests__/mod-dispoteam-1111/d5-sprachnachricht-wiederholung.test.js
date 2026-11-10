// ============================================================
//  11.11.2026 · AUDIT dispoteam · D5 — eine Sprachnachricht, ein zweiter Versuch, EINE Nachricht.
//
//  VORHER : jeder Versuch zog eine NEUE Id (und lud die Datei neu hoch). Schrieb der Server
//  die Nachricht und ging nur die Antwort (oder die Lesung danach) verloren, zeigte die
//  Aufnahme « nicht gesendet », behielt die Aufnahme — und « Senden » schrieb sie ein
//  zweites Mal. Der Text-Weg hält seine Id fest (stabileId) ; die Sprachnachricht jetzt auch :
//  dieselbe Aufnahme (dasselbe Objekt, das AudioAufnahme beim Wiederholen reicht) =
//  dieselbe Id, EIN Hochladen. Eine NEUE Aufnahme bekommt eine neue Id.
//  D6 — scheitert das Beenden der Aufnahme, sagt der Schirm nicht « konnte nicht GESTARTET werden ».
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { kommAudioSender } from "../../modules/dispoteam/komm/kommAudio.js";
import { aufnahmeErstellen, FEHLER_TEXTE } from "../../modules/dispoteam/audio/aufnahme.js";

const META = { dateiId: "f-1", mime: "audio/webm", dauerMs: 3000, groesse: 5000, wellenform: [0.2, 0.6] };
const ich = { email: "ada@beispiel.test", kontoId: "k-ada", name: "Ada Beispiel" };
const kollege = { email: "bo@beispiel.test", id: "k-bo" };
const zaehler = () => { let n = 0; return () => "id-" + (++n); };

describe("dispoteam D5 · Sprachnachricht : der zweite Versuch doppelt nichts", () => {
  it("1:1 — der Server hat geschrieben, die Antwort ging verloren : derselbe Versuch trägt dieselbe Id, EIN Hochladen", async () => {
    const geschrieben = new Map(); let ersterRuf = true;
    const dm = { senden: vi.fn(async (e) => { geschrieben.set(e.id, e); if (ersterRuf) { ersterRuf = false; throw new Error("Failed to fetch"); } return { liste: [...geschrieben.values()] }; }) };
    const speichern = vi.fn(async () => META), neueId = zaehler(), aufnahme = { blob: new Blob(["x"]), mime: "audio/webm", dauerMs: 3000 };
    const sender = () => kommAudioSender({ ziel: "dm", ich, kollege, neueId, repo: { dm, gruppe: {} }, speichern });   // KommTeam baut den Sender bei jedem Rendern neu
    await expect(sender()(aufnahme)).rejects.toThrow("Failed to fetch");
    await sender()(aufnahme);
    expect(dm.senden).toHaveBeenCalledTimes(2);
    expect(geschrieben.size).toBe(1);
    expect(speichern).toHaveBeenCalledTimes(1);
  });

  it("Ganzes Team — das Senden gelang, das Neuladen danach scheiterte : dieselbe Id beim zweiten Versuch", async () => {
    const ids = []; let nachFehler = true;
    const gruppe = { senden: vi.fn(async (_w, id) => { ids.push(id); return { id }; }) };
    const nach = async () => { if (nachFehler) { nachFehler = false; throw new Error("Gruppe nicht erreichbar"); } };
    const neueId = zaehler(), aufnahme = { blob: new Blob(["x"]) };
    const sender = () => kommAudioSender({ ziel: "team", ich, meinIch: { email: ich.email }, neueId, repo: { dm: {}, gruppe }, speichern: async () => META, nach });
    await expect(sender()(aufnahme)).rejects.toThrow();
    await sender()(aufnahme);
    expect(ids).toEqual(["id-1", "id-1"]);
  });

  it("eine NEUE Aufnahme ist eine neue Nachricht ; ein gescheitertes Hochladen wird beim nächsten Versuch wiederholt", async () => {
    const ids = []; const gruppe = { senden: async (_w, id) => { ids.push(id); } };
    let voll = true; const speichern = vi.fn(async () => { if (voll) { voll = false; throw new Error("Speicher voll"); } return META; });
    const neueId = zaehler(), s = kommAudioSender({ ziel: "team", ich, meinIch: { email: ich.email }, neueId, repo: { dm: {}, gruppe }, speichern });
    const a = { blob: new Blob(["a"]) }, b = { blob: new Blob(["b"]) };
    await expect(s(a)).rejects.toThrow("Speicher voll");
    await s(a); await s(b);
    expect(speichern).toHaveBeenCalledTimes(3);
    expect(new Set(ids).size).toBe(2);
  });
});

describe("dispoteam D6 · scheitert das BEENDEN der Aufnahme, sagt der Text nicht « gestartet »", () => {
  it("rec.stop() wirft : Phase « fehler », der Text spricht vom Beenden, das Mikrofon ist frei, wer wartet bekommt null", async () => {
    const spur = { gestoppt: false, stop() { this.gestoppt = true; } };
    class MR { static isTypeSupported() { return true; } constructor(_s, o) { this.mimeType = o.mimeType; this.state = "inactive"; } start() { this.state = "recording"; } stop() { throw new Error("InvalidStateError"); } }
    class AC { createAnalyser() { return { fftSize: 256, getByteTimeDomainData: (d) => d.fill(128) }; } createMediaStreamSource() { return { connect() {} }; } close() {} }
    const umgebung = { navigator: { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [spur] }) } }, MediaRecorder: MR, AudioContext: AC };
    let letzter = null;
    const a = aufnahmeErstellen({ umgebung, onZustand: (z) => { letzter = z; } });
    await a.starten();
    expect(letzter.phase).toBe("nimmt-auf");
    expect(await a.stoppen()).toBe(null);
    expect(letzter.phase).toBe("fehler");
    expect(FEHLER_TEXTE[letzter.fehler]).toMatch(/beendet/);
    expect(FEHLER_TEXTE[letzter.fehler]).not.toMatch(/gestartet/);
    expect(spur.gestoppt).toBe(true);
  });
});
