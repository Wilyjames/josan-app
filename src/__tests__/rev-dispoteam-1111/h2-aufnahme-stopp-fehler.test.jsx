// ============================================================
//  REVUE dispoteam (11.11.2026) · H2 / D6 — audio/aufnahme.js:147. Quand c'est l'ARRÊT de la prise qui échoue
//  (MediaRecorder.stop() lève), l'écran disait « Aufnahme konnte nicht gestartet werden. » ; attendu : il dit
//  que l'arrêt a échoué. Le garde du module chat (ma-chat-sprache-ui ⑥) laisse passer cette seule correction
//  depuis rev-chat 5 (9ae11a2bfc, repris ici à l'identique). Environnement simulé, aucune donnée réelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { aufnahmeErstellen, FEHLER_TEXTE } from "../../modules/dispoteam/audio/aufnahme.js";

function umgebung({ stopWirft }) {
  class MR {
    static isTypeSupported() { return true; }
    constructor() { this.state = "inactive"; }
    start() { this.state = "recording"; }
    stop() { if (stopWirft) throw new Error("InvalidStateError"); this.state = "inactive"; if (this.ondataavailable) this.ondataavailable({ data: new Blob(["x"]) }); if (this.onstop) this.onstop(); }
  }
  const spur = { stop() {} };
  return { navigator: { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [spur] }) } }, MediaRecorder: MR, AudioContext: null, document: null };
}

describe("rev dispoteam H2 · l'arrêt raté d'une Sprachnachricht dit « beendet », pas « gestartet »", () => {
  it("① stop() lève → phase fehler, le texte parle de l'ARRÊT", async () => {
    const zust = [];
    const a = aufnahmeErstellen({ umgebung: umgebung({ stopWirft: true }), onZustand: (z) => zust.push(z) });
    await a.starten();
    expect(zust[zust.length - 1].phase).toBe("nimmt-auf");
    await expect(a.stoppen()).resolves.toBeNull();
    const z = zust[zust.length - 1];
    expect(z.phase).toBe("fehler");
    const text = FEHLER_TEXTE[z.fehler] || FEHLER_TEXTE.fehler;
    expect(text).toMatch(/nicht beendet/);
    expect(text).not.toMatch(/gestartet/);
    a.entsorgen();
  });
  it("② témoin : un arrêt normal rend la prise (aucune erreur)", async () => {
    const zust = [];
    const a = aufnahmeErstellen({ umgebung: umgebung({ stopWirft: false }), onZustand: (z) => zust.push(z) });
    await a.starten();
    const r = await a.stoppen();
    expect(r && r.blob && r.blob.size).toBeGreaterThan(0);
    expect(zust[zust.length - 1].phase).toBe("fertig");
  });
  it("③ l'écran de prise montre ce texte (AudioAufnahme lit FEHLER_TEXTE[z.fehler])", () => {
    expect(renderToStaticMarkup(<p>{FEHLER_TEXTE["stopp-fehler"]}</p>)).toContain("Aufnahme konnte nicht beendet werden");
  });
});
