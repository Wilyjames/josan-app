// ============================================================
//  10.11.2026 · AUDIT 2 (fonction) · F3 — UN ENVOI QUI ÉCHOUE SE DIT.
//
//  Scénario : un Mitarbeiter joint un PDF de 4 Mo à son message (fil de
//  Baustelle, d'Abteilung ou privé). `prepFile` lève « Datei zu groß (max.
//  ~2,5 MB) ». Avant : `catch (e) { console.warn(...) }` — le bouton se
//  rallume, rien n'est parti, AUCUN mot à l'écran. Même silence pour un
//  `saveFile` refusé ou un réseau coupé pendant l'envoi.
//
//  ① la phrase (pure) : motif allemand gardé, motif technique traduit,
//     jamais vide ;
//  ② les deux écrans la posent dans leur ligne d'alerte, et un envoi réussi
//     l'efface.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { sendeFehlerText, SENDE_FEHLER_OHNE_GRUND } from "../sendeFehler.js";
import { DATEI_DATA_URL_MAX } from "../../../lib/dateiGrenze.js";

const fil = readFileSync("src/modules/maTeamB1/TeamFil.jsx", "utf8");
const alt = readFileSync("src/modules/chat/components/MaChatSchichten.jsx", "utf8");
const files = readFileSync("src/lib/files.js", "utf8");

describe("audit2 F3 · la phrase d'un envoi raté", () => {
  it("① le motif de prepFile / saveFile arrive tel quel, derrière « Nicht gesendet »", () => {
    // les deux phrases que lib/files.js lève réellement sur ce chemin
    expect(files).toContain('throw new Error(dateiZuGrossText())'); expect(files).toContain('"Datei zu groß (max. ~2,5 MB)"');   // 17.11.2026 · HF20 : le message vient de dateiZuGrossText (~4 MB sous datei:groesse_4mb, celui d'hier sinon)
    expect(files).toContain('throw new Error("Datei konnte nicht gespeichert werden")');
    expect(DATEI_DATA_URL_MAX).toBeGreaterThan(0);
    expect(sendeFehlerText(new Error("Datei zu groß (max. ~2,5 MB)"))).toBe("Nicht gesendet — Datei zu groß (max. ~2,5 MB)");
    expect(sendeFehlerText(new Error("Datei konnte nicht gespeichert werden"))).toBe("Nicht gesendet — Datei konnte nicht gespeichert werden");
  });
  it("① une coupure réseau ne montre pas « Failed to fetch » : la phrase allemande de la maison", () => {
    const t = sendeFehlerText(new TypeError("Failed to fetch"));
    expect(t.startsWith("Nicht gesendet — ")).toBe(true);
    expect(t).not.toMatch(/Failed to fetch/);
    expect(t.length).toBeGreaterThan("Nicht gesendet — ".length + 5);
  });
  it("① sans motif lisible : la phrase courte, jamais vide ni « [object Object] »", () => {
    for (const e of [null, undefined, "", {}, new Error(""), { message: 42 }, new Error("x".repeat(400))])
      expect(sendeFehlerText(e)).toBe(SENDE_FEHLER_OHNE_GRUND);
  });
});

describe("audit2 F3 · les deux fils du Mitarbeiter posent la phrase", () => {
  it("② TeamFil : le catch de l'envoi pose l'alerte, et la ligne d'alerte sait la montrer", () => {
    expect(fil).toContain('} catch (e) { console.warn("[team] senden", e); setHinweis("fehler:" + sendeFehlerText(e)); }');
    expect(fil).toContain('hinweis.startsWith("fehler:") ? hinweis.slice(7) : MA_ANSICHT_SPERRWORT');
    expect(fil).toMatch(/\{hinweis && <div className="mx-sysm" role="alert">/);
    // plus aucun catch d'envoi muet
    expect(fil).not.toMatch(/catch \(e\) \{ console\.warn\("\[team\] senden", e\); \}/);
    // un envoi réussi efface l'alerte (ligne existante, gardée)
    expect(fil).toContain("setHinweis(null); schluesselRef.current = null; anhangRef.current = null;");
  });
  it("② ChatFil (MaChatSchichten) : le catch pose la phrase dans la ligne d'alerte du fil, un envoi réussi l'efface", () => {
    expect(alt).toContain('} catch (e) { console.warn("[chat] senden", e); setUmfrageFehlerText(tt(sendeFehlerText(e))); }');
    expect(alt).toContain('{umfrageFehlerText && <div className="chat-note" role="alert">{umfrageFehlerText}</div>}');
    expect(alt).toContain('setHinweis(null); setUmfrageFehlerText("");');
    expect(alt).not.toMatch(/catch \(e\) \{ console\.warn\("\[chat\] senden", e\); \}/);
  });
});
