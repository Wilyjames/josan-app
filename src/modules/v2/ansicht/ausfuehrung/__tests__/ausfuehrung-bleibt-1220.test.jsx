// ============================================================
//  LOT concept:v2_ausfuehrung_bleibt_1220 (20.12.2026, compte 3) — concept 14.4, l. 1045 : « Le dossier garde les effets qui demeurent
//  malgré la correction. » ① pur : ce que le dossier garde (ordre et dates, Verlauf), l'effet hors dossier = « nicht gelesen » ;
//  ② clé AUS = texte de l'écran IDENTIQUE à celui de la prod 437ee538df (SHA-256 du texte rendu par la prod, avant et après avoir
//  ouvert « Rückgängig … ») ; ③ clé AN : la phrase d'annulation et la ligne après correction, rien d'autre ; aucune écriture.
//  Données inventées pour le banc seulement. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { createHash } from "node:crypto";
import { describe, it, expect, vi, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { abbauen } from "../../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { AUSFUEHRUNG_SCHALTER, AUSFUEHRUNG_BLEIBT_SCHALTER, ausfuehrungBleibtAn } from "../schalter.js";
import { SPEICHER_SCHALTER } from "../../../dossier/speicher.js";
import { bleibtImDossier, rueckgaengigSatz, rueckgaengigSatzBleibt, bleibtNachKorrektur } from "../stand.js";
import { V2Ausfuehrung } from "../V2Ausfuehrung.jsx";
import { szene, D_AUSGEFUEHRT, D_RUECK, D_OHNE_VERLAUF, GESTE } from "./_bleibt1220.js";

afterEach(() => abbauen());
const PROD_VOR = "dc82ffb2e557ddb47f57dfa9d828576cafb8ad0df733cfa760f6e9d370471ea9";    // prod 437ee538df : texte avant le clic
const PROD_NACH = "fb54db8ee2ed4f5d79e521ed01e98a028e44c2add67cff23561f64b8a158b006";   // prod 437ee538df : texte après « Rückgängig … »
const sha = (t) => createHash("sha256").update(t).digest("hex");

describe("① pur : ce que le dossier garde", () => {
  it("ordre et dates (TT.MM.JJJJ, Berlin) + Verlauf ; rien d'inventé", () => {
    expect(bleibtImDossier(D_AUSGEFUEHRT)).toEqual(["Auftrag bleibt eingetragen (ausgeführt 18.12.2026 22:30)", "Verlauf: 3 Einträge bleiben"]);
    expect(bleibtImDossier(D_RUECK)).toEqual(["Auftrag bleibt eingetragen (ausgeführt 18.12.2026 22:30)", "rückgängig 19.12.2026 09:00", "Verlauf: 1 Eintrag bleibt"]);
    expect(bleibtImDossier(D_OHNE_VERLAUF)).toEqual(["Verlauf nicht gelesen"]);
    expect(bleibtImDossier(null)).toEqual(["nicht gelesen"]);
  });
  it("la phrase d'annulation : ce qui est restauré (inchangé) et ce qui demeure ; l'effet hors dossier = nicht gelesen", () => {
    expect(rueckgaengigSatz(D_AUSGEFUEHRT, GESTE).bleibt).toBe("nicht gelesen");   // la fonction d'avant : intacte
    const r = rueckgaengigSatzBleibt(D_AUSGEFUEHRT, GESTE);
    expect(r.moeglich).toBe(true);
    expect(r.stelltHer).toBe("Nimmt zurück: Erinnerung senden");
    expect(r.bleibt).toBe("Auftrag bleibt eingetragen (ausgeführt 18.12.2026 22:30), Verlauf: 3 Einträge bleiben · Wirkung außerhalb des Dossiers: nicht gelesen");
    expect(rueckgaengigSatzBleibt(D_AUSGEFUEHRT, null)).toEqual(rueckgaengigSatz(D_AUSGEFUEHRT, null));   // sans geste qui sait défaire : comme avant
  });
  it("la ligne après correction : seulement pour un ordre rückgängig", () => {
    expect(bleibtNachKorrektur(D_RUECK)).toBe("Auftrag bleibt eingetragen (ausgeführt 18.12.2026 22:30), rückgängig 19.12.2026 09:00, Verlauf: 1 Eintrag bleibt · Wirkung außerhalb des Dossiers: nicht gelesen");
    expect(bleibtNachKorrektur(D_AUSGEFUEHRT)).toBe("");
    expect(bleibtNachKorrektur(null)).toBe("");
    expect(`${bleibtNachKorrektur(D_RUECK)} ${bleibtImDossier(D_RUECK).join(" ")}`).not.toMatch(/ent-[0-9a-f]{16}|€|EUR|\ba[0-9]\b/);
  });
});

describe("② ③ l'écran", () => {
  const basis = (k) => k === AUSFUEHRUNG_SCHALTER || k === SPEICHER_SCHALTER;
  it("AUS (absente, « aus », illisible) : texte identique à la prod, avant et après le clic", async () => {
    expect(ausfuehrungBleibtAn(basis)).toBe(false);
    expect(ausfuehrungBleibtAn()).toBe(false);
    expect(ausfuehrungBleibtAn(() => { throw new Error("x"); })).toBe(false);
    for (const k of [basis, (x) => basis(x) || (x === AUSFUEHRUNG_BLEIBT_SCHALTER ? "aus" : false)]) {
      const s = await szene(V2Ausfuehrung, k);
      expect(sha(s.vor)).toBe(PROD_VOR);
      expect(sha(s.nach)).toBe(PROD_NACH);
    }
  });
  it("AN : la phrase d'annulation dit ce qui demeure, la ligne après correction apparaît, rien d'autre ne change", async () => {
    const aus = await szene(V2Ausfuehrung, basis);
    const an = await szene(V2Ausfuehrung, (k) => basis(k) || k === AUSFUEHRUNG_BLEIBT_SCHALTER);
    expect(an.nach).toContain("Nimmt zurück: Erinnerung senden · Bleibt: Auftrag bleibt eingetragen (ausgeführt 18.12.2026 22:30), Verlauf: 3 Einträge bleiben · Wirkung außerhalb des Dossiers: nicht gelesen");
    expect(an.vor).toContain(`Rückgängig gemacht`);
    expect(an.vor).toContain("rückgängig 19.12.2026 09:00, Verlauf: 1 Eintrag bleibt · Wirkung außerhalb des Dossiers: nicht gelesen");
    const entfernt = (t) => t.split(` · ${bleibtNachKorrektur(D_RUECK)}`).join("")
      .split(`Bleibt: ${rueckgaengigSatzBleibt(D_AUSGEFUEHRT, GESTE).bleibt}`).join("Bleibt: nicht gelesen");
    expect(entfernt(an.vor)).toBe(aus.vor);
    expect(entfernt(an.nach)).toBe(aus.nach);
  });
});
