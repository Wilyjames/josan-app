// ============================================================
//  07.11.2026 · B.ma2 · t-3 — les Sprachnachrichten côté écran (chat MA).
//  ① les bornes sont celles du serveur (20261108220200)
//  ② contrat : durée, texte de repli, forme d'onde, champ porté par la bulle (jamais le son)
//  ③ l'enregistreur (copie de dispoteam/audio, environnement simulé) : prise, arrêt,
//     pistes du micro arrêtées, refus du micro dit
//  ④ base64 aller-retour
//  ⑤ le rendu : 🎤 au repos, la barre pendant la prise, la réécoute, le lecteur dans la bulle
//  ⑥ le fil MA monte 🎤 et le lecteur ; une Sprachnachricht ne se réécrit pas ; retirer archive
//     le son ; Team DISPO (dispoteam/audio) n'est pas touché
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { Buffer } from "node:buffer";
import { renderToStaticMarkup } from "react-dom/server"; import { audioNurStoppFehler, dispoNurEntwurf, audioBlaseNurAnsicht, audioAufnahmeNurKlartext } from "./_audioGarde.js";
import { SPRACHE_MAX_MS, SPRACHE_MIN_MS, SPRACHE_MAX_BYTES, SPRACHE_MIMES, dauerText, spracheText, mimeWaehlen, welleNormieren, spracheFehler, spracheFeld, neueSpracheId } from "../sprache/vertrag.js";
import { aufnahmeErstellen } from "../sprache/aufnahme.js";
import { blobZuBase64, base64ZuBlob } from "../sprache/repository.js";
import { SpracheAufnahmeAnsicht, SpracheBlase } from "../components/ChatSprache.jsx";
import { baueChatNachricht } from "../logic.js";

const tt = (s) => s;
const SQL = readFileSync(new URL("../../../../supabase/migrations/20261108220200_ma_chat_sprachnachrichten.sql", import.meta.url), "utf8");
const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

function umgebung({ verweigern = false } = {}) {
  const spuren = [{ gestoppt: false, stop() { this.gestoppt = true; } }];
  class MR {
    static isTypeSupported(m) { return m === "audio/webm;codecs=opus"; }
    constructor() { this.state = "inactive"; }
    start() { this.state = "recording"; }
    stop() { this.state = "inactive"; this.ondataavailable({ data: new Blob([new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 1, 2])], { type: "audio/webm" }) }); this.onstop(); }
  }
  let t = 0; const uhren = [];
  return { spuren, uhren, vor: (ms) => { t += ms; for (const f of uhren) f(); },
    u: { MediaRecorder: MR, AudioContext: null, document: null, jetzt: () => t,
      navigator: { mediaDevices: { getUserMedia: async () => { if (verweigern) { const e = new Error("nein"); e.name = "NotAllowedError"; throw e; } return { getTracks: () => spuren }; } } },
      setInterval: (f) => { uhren.push(f); return uhren.length; }, clearInterval: () => { uhren.length = 0; }, setTimeout: () => 1, clearTimeout: () => {} } };
}

describe("Sprachnachrichten MA · écran", () => {
  it("① les bornes du serveur", () => {
    expect(SPRACHE_MAX_MS).toBe(120000); expect(SQL).toContain("dauer_ms between 300 and 120000");
    expect(SPRACHE_MIN_MS).toBe(300);
    expect(SPRACHE_MAX_BYTES).toBe(1000000); expect(SQL).toContain("groesse between 1 and 1000000");
    expect(SQL).toContain("mime in (" + SPRACHE_MIMES.map((m) => `'${m}'`).join(", ") + ")");
    expect(neueSpracheId()).toMatch(/^[A-Za-z0-9_-]{6,80}$/);
  });

  it("② contrat", () => {
    expect(dauerText(62400)).toBe("1:02"); expect(spracheText(4200)).toBe("🎤 Sprachnachricht (0:04)");
    expect(mimeWaehlen({ isTypeSupported: (m) => m === "audio/mp4" })).toBe("audio/mp4");
    expect(mimeWaehlen(null)).toBe(null);
    const w = welleNormieren(Array.from({ length: 200 }, (_, i) => (i % 10) / 10));
    expect(w.length).toBe(64); expect(Math.max(...w)).toBe(100); expect(w.every((v) => Number.isInteger(v) && v >= 0 && v <= 100)).toBe(true);
    expect(spracheFehler({ mime: "audio/webm;codecs=opus", dauerMs: 4000, groesse: 1000 })).toBe(null);
    expect(spracheFehler({ mime: "audio/wav", dauerMs: 4000, groesse: 1000 })).toBe("Audioformat nicht unterstützt");
    expect(spracheFehler({ mime: "audio/mp4", dauerMs: 100, groesse: 1000 })).toBe("Aufnahme zu kurz");
    expect(spracheFehler({ mime: "audio/mp4", dauerMs: 4000, groesse: 1000001 })).toBe("Sprachnachricht zu groß (max. 1 MB)");
    expect(spracheFeld({ id: "spr-abc123", dauerMs: 4200.4, welle: [150, -3, 50], daten: "GEHEIM" })).toEqual({ id: "spr-abc123", dauerMs: 4200, welle: [100, 0, 50] });
    expect(spracheFeld({ id: "x" })).toBe(null);
    const m = baueChatNachricht({ text: spracheText(4200), sprache: { id: "spr-abc123", dauerMs: 4200, welle: [1], blob: "x" } });
    expect(m.sprache).toEqual({ id: "spr-abc123", dauerMs: 4200, welle: [1] });
    expect("sprache" in baueChatNachricht({ text: "Hallo" })).toBe(false);
  });

  it("③ l'enregistreur : prise, arrêt, pistes arrêtées ; refus dit", async () => {
    const e = umgebung(); const z = [];
    const a = aufnahmeErstellen({ umgebung: e.u, onZustand: (s) => z.push(s.phase) });
    await a.starten();
    expect(a.zustand().phase).toBe("nimmt-auf");
    e.vor(800); e.vor(800);
    const r = await a.stoppen();
    expect(r.mime).toBe("audio/webm;codecs=opus"); expect(r.dauerMs).toBe(1600); expect(r.blob.size).toBe(6);
    expect(e.spuren[0].gestoppt).toBe(true);
    const n = umgebung({ verweigern: true });
    const b = aufnahmeErstellen({ umgebung: n.u });
    await b.starten();
    expect(b.zustand()).toMatchObject({ phase: "fehler", fehler: "verweigert" });
  });

  it("④ base64 aller-retour", async () => {
    const roh = new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0, 255, 128]);
    const b64 = await blobZuBase64(new Blob([roh]));
    expect(b64).toBe(Buffer.from(roh).toString("base64"));
    const back = new Uint8Array(await base64ZuBlob(b64 + "\n", "audio/webm").arrayBuffer());
    expect([...back]).toEqual([...roh]);
  });

  it("⑤ le rendu", () => {
    const ruhe = renderToStaticMarkup(<SpracheAufnahmeAnsicht zustand={{ phase: "bereit" }} tt={tt} />);
    expect(ruhe).toContain("🎤"); expect(ruhe).toContain("Sprachnachricht aufnehmen");
    const auf = renderToStaticMarkup(<SpracheAufnahmeAnsicht zustand={{ phase: "nimmt-auf", dauerMs: 12000 }} balken={[0.5, 1]} tt={tt} />);
    expect(auf).toContain("0:12"); expect(auf).toContain("max. 2:00"); expect(auf).toContain("Stopp und anhören"); expect(auf).toContain("Sprachnachricht senden");
    const fertig = renderToStaticMarkup(<SpracheAufnahmeAnsicht zustand={{ phase: "fertig", dauerMs: 3000 }} vorhoerUrl="blob:x" fehler="Dafür fehlt die Berechtigung." tt={tt} />);
    expect(fertig).toContain("<audio"); expect(fertig).toContain("Verwerfen"); expect(fertig).toContain("Dafür fehlt die Berechtigung.");
    const nein = renderToStaticMarkup(<SpracheAufnahmeAnsicht zustand={{ phase: "fehler", fehler: "verweigert" }} tt={tt} />);
    expect(nein).toContain("Mikrofon blockiert");
    const blase = renderToStaticMarkup(<SpracheBlase sprache={{ id: "spr-abc123", dauerMs: 64000, welle: [10, 90] }} tt={tt} />);
    expect(blase).toContain("▶"); expect(blase).toContain("1:04"); expect(blase).toContain("Sprachnachricht abspielen");
    expect(renderToStaticMarkup(<SpracheBlase sprache={null} tt={tt} />)).toBe("");
  });

  it("⑥ le fil MA monte ; Team DISPO non touché", () => {
    const ma = lies("../components/MaChatSchichten.jsx");
    expect(ma).toContain("<SpracheAufnahme tt={tt} onSenden={spracheSenden} onPhase={setSprachPhase} />");
    expect(ma).toContain("<SpracheBlase sprache={m.sprache} tt={tt}");   // 08.11 : + abgelaufen (90 jours)
    expect(ma).toContain("&& !m.umfrageId && !m.sprache");
    expect(ma).toContain("spracheRepository.archivieren(nachricht.sprache.id)");
    expect(ma).toContain('sendeSchluessel: "sprache:" + id');
    // 08.11.2026 · KOMM (fenêtre KOMM-3, accord de A) : ce garde servait la « pause Dispo », que Proprietaire a
    // levée le 08.11 pour l'onglet Team (refonte Team côté Dispo, ordre de Proprietaire). Il est réduit à ce que dit
    // son intitulé : l'audio de Team (dispoteam/audio) et DispoChatFaeden ne sont pas touchés par ce lot.
    const diff = execSync("git diff --name-only 09734a96e -- src/modules/dispoteam/audio src/modules/chat/components/DispoChatFaeden.jsx", { encoding: "utf8" }).trim().split("\n").filter(Boolean);
    expect(diff.filter((f) => f !== "src/modules/dispoteam/audio/aufnahme.js" && f !== "src/modules/chat/components/DispoChatFaeden.jsx" && f !== "src/modules/dispoteam/audio/AudioBlase.jsx" && f !== "src/modules/dispoteam/audio/AudioAufnahme.jsx")).toEqual([]); expect(audioAufnahmeNurKlartext(execSync("git diff -U0 09734a96e -- src/modules/dispoteam/audio/AudioAufnahme.jsx", { encoding: "utf8" })), "AudioAufnahme : seule la correction Q9 fehlerKlartext (2c14212052)").toBe(true); expect(audioBlaseNurAnsicht(execSync("git diff -U0 09734a96e -- src/modules/dispoteam/audio/AudioBlase.jsx", { encoding: "utf8" })), "AudioBlase : seule la lecture de la pièce affichée (dateiFuerAnsicht, lot vitesse 18.11)").toBe(true); expect(dispoNurEntwurf(execSync("git diff -U0 09734a96e -- src/modules/chat/components/DispoChatFaeden.jsx", { encoding: "utf8" }))).toBe(true); expect(audioNurStoppFehler(execSync("git diff -U0 09734a96e -- src/modules/dispoteam/audio/aufnahme.js", { encoding: "utf8" }))).toBe(true);   // rev-chat F20-H2 : seule exception, le mot de l'ARRÊT raté (audit dispoteam H2)
  });
});
