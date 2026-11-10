// ============================================================
//  10.11.2026 · KOMM-12 · lot ⑥ — l'écran de « modifier un message » (migration 20261109112200) :
//   ① le juge du client = celui du serveur (auteur, texte, 15 minutes, pas retiré, pas d'audio / sondage / Aufgabe) ;
//   ② la saisie : 1 à 2000 (Alle) ou 4000 signes ; ③ la mémoire de la démo ; ④ le câblage (menu, bande, « Bearbeitet »).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { bearbeitbar, textGueltig, karteAus, bearbeitenFehler, sendeZeit, FRIST_MS } from "../komm/nachrichtBearbeiten.js";

const K = readFileSync(new URL("../komm/KommTeam.jsx", import.meta.url), "utf8");
const B = readFileSync(new URL("../komm/nachrichtBearbeiten.js", import.meta.url), "utf8");
const C = readFileSync(new URL("../komm/kommRahmen.css", import.meta.url), "utf8");
const J = Date.parse("2026-11-10T10:00:00Z");
const vor = (min) => new Date(J - min * 60000).toISOString();

describe("KOMM-12 ⑥ · modifier un message", () => {
  it("① auteur, texte, 15 minutes — Ganzes Team / Alle (ts), groupe (am)", () => {
    expect(bearbeitbar({ id: "a", ts: vor(3), text: "Hallo" }, { mein: true, jetzt: J })).toBe(true);
    expect(bearbeitbar({ id: "g", am: vor(14), text: "Hallo" }, { mein: true, jetzt: J })).toBe(true);
    expect(bearbeitbar({ id: "a", ts: vor(3), text: "Hallo" }, { mein: false, jetzt: J })).toBe(false);
    expect(bearbeitbar({ id: "a", ts: vor(16), text: "Hallo" }, { mein: true, jetzt: J })).toBe(false);
    expect(bearbeitbar({ id: "a", ts: new Date(J + 5 * 60000).toISOString(), text: "Hallo" }, { mein: true, jetzt: J })).toBe(false);
    for (const x of [{ zurueckgezogen: true }, { art: "audio", audio: {} }, { art: "aufgabe" }, { art: "frage" }, { art: "erinnerung" }, { poll: {} }, { text: "  " }, { dateiId: "d1" }])
      expect(bearbeitbar({ id: "a", ts: vor(1), text: "Hallo", ...x }, { mein: true, jetzt: J })).toBe(false);
    for (const art of ["nachricht", "empfehlung", "verweis"]) expect(bearbeitbar({ id: "a", ts: vor(1), text: "x", art }, { mein: true, jetzt: J })).toBe(true);
    expect(FRIST_MS).toBe(15 * 60 * 1000);
    expect(sendeZeit({})).toBe(null);
  });
  it("② la saisie et les erreurs du serveur", () => {
    expect(textGueltig("alle", "a".repeat(2000))).toBe(true);
    expect(textGueltig("alle", "a".repeat(2001))).toBe(false);
    expect(textGueltig("gruppe", "a".repeat(4000))).toBe(true);
    expect(textGueltig("dispo_gruppe", "   ")).toBe(false);
    expect(karteAus({ a: "2026-11-10T10:00:00Z", b: null, "": "x" })).toEqual({ a: "2026-11-10T10:00:00Z" });
    expect(karteAus(null)).toEqual({});
    expect(bearbeitenFehler({ code: "22023", message: "Bearbeiten nicht mehr möglich" })).toBe("Bearbeiten nicht mehr möglich");
    expect(bearbeitenFehler({ code: "42501" })).toBe("Nur der Absender kann bearbeiten");
    expect(bearbeitenFehler({ code: "PGRST202" })).toBe("Bearbeiten ist noch nicht verfügbar");
  });
  it("③ la porte : un seul RPC écrivant, la lecture ; démo et monde komm en mémoire ; jamais de DM ici", () => {
    expect(B).toContain('rpc("team_nachricht_bearbeiten", { p_quelle: quelle, p_id: id, p_text: t })');
    expect(B).toContain('rpc("team_bearbeitet_lesen", { p_quelle: quelle, p_gruppe: gruppe })');
    expect(B).toContain("const lokal = () => DEMO || kommWeltAktiv();");
    expect(B).not.toMatch(/\.rpc\([^)]*\)\s*\.catch/);   // n°447
    expect(K).toContain('const bearbQuelle = nurLesen || sperre ? "" : cur === FIX.team ? "dispo_gruppe" : cur === FIX.alle ? "alle" : gId ? "gruppe" : "";');
  });
  it("④ le câblage : menu « Bearbeiten » (auteur), bande, ✓ avec raison, « Bearbeitet », Échap", () => {
    expect(K).toContain('onBearbeiten && mein && m.bearbeitbar && m.roh && <button type="button" className="mi"');
    expect(K).toContain('data-anker="team.bearbeiten"');
    expect(K).toContain('data-anker="team.bearbeiten.band"');
    expect(K).toContain('data-anker="team.bearbeiten.speichern"');
    expect(K).toMatch(/aria-label=\{tt\("Änderung speichern"\)\} disabled=\{busy \|\| !text\.trim\(\) \|\| bearbMax\} title=/);
    expect(K).toContain('{m.bearbeitet && <span className="km-bearbeitet" data-anker="team.bearbeitet">{tt("Bearbeitet")}</span>}');
    expect(K).toContain('if (e.key === "Escape" && bearb) { e.preventDefault(); bearbAbbrechen(); return; }');
    expect(C).toContain(".bub .meta .km-bearbeitet{font-style:italic");
    expect(K).not.toMatch(/window\.(confirm|alert|prompt)\(/);
  });
});
