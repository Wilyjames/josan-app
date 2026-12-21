// ============================================================
//  AUDIT DU DOMAINE zeitbefund · 11.11.2026 — ① LE DÉCOMPTE LE JOUR DU
//  CHANGEMENT D'HEURE (suite de SOLL-X18-DST, décision de Proprietaire : « la nuit
//  du 25.10 compte le temps réellement écoulé, pour le repos et la paie »).
//
//  MESURÉ AVANT (rouge sur ee22ef58b5) : le 25.10.2026 dure 1500 minutes et
//  la porte accepte un décompte de 1500. Mais
//   · `abweichungVon` relisait les minutes SANS jour → `null` : la ligne
//     écrite portait `abweichungMinuten: null`, le Verlauf aucun écart, et
//     l'écran aucune pastille d'écart (ni minutes, ni euros) ;
//   · l'écran passait `minutenZahl(minuten)` SANS jour à la porte → `null` →
//     « Ohne abgerechnete Minuten gibt es nichts zu entscheiden » pour un
//     nombre que son propre formulaire venait d'accepter ;
//   · le refus disait « zwischen 0 und 1440 » le 25.10 (1500) et le 29.03 (1380).
//  MONDE INVENTÉ : « Testperson Fiktiv », Schicht « S-DST ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { zeitbefundRepository } from "../repository.js";
import { zeitbefundFuerEinsatz } from "../adapter.js";
import { abweichungVon, doppelwert, minutenAmTag, minutenGrenzeText,
  ABRECHNUNG_MINUTEN_UNGUELTIG } from "../abrechnung.js";
// Le jour du changement d'heure n'existe qu'à Berlin. Aucun calcul touché. Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin).
process.env.TZ = "Europe/Berlin";

const TAG = "19.10-25.10.26";
const SONNTAG = "2026-10-25";          // 25 h
const MAERZ = "2026-03-29";            // 23 h
const ORT = { weekTag: TAG, bi: 0, d: 6, pi: 0 };
const NAME = "Testperson Fiktiv";
const auftrag = (minuten, tag = SONNTAG) => ({ sid: "S-DST", tag, person: { name: NAME }, ort: ORT, minuten,
  kategorie: "schicht_vor_ort_geaendert", text: "Dienst über die ganze Zeitumstellung",
  vorschlagMinuten: 1440, satzCentProStunde: 1500, funktion: "999 Büro", akteur: "Lohn (erfunden)", rolle: "lohn" });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur({ name: "Lohn (erfunden)", drole: "lohn" });
  setSchreibRechteAktuell(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); });

describe("audit zeitbefund ① · 25 h am 25.10.2026 : die Abrechnung hat ihre Abweichung", () => {
  it("die Tür schreibt die Abweichung in Minuten und Cent (vorher : null / null)", async () => {
    const e = await zeitbefundRepository.abrechnungSetzen(auftrag(1500));
    expect(e.minuten).toBe(1500);
    expect(e.abweichungMinuten).toBe(60);
    expect(e.abweichungCent).toBe(1500);
  });

  it("die Zeile zeigt sie : doppelwert rechnet mit der Tageslänge", async () => {
    await zeitbefundRepository.abrechnungSetzen(auftrag(1500));
    const zusatz = await sGet("state:zeitbefunde", {});
    const zb = zeitbefundFuerEinsatz({ name: NAME, block: 0, tag: 6, pi: 0, von: "00:00", bis: "24:00", net: 1440 },
      { weekTag: TAG, sid: "S-DST", tagIso: SONNTAG, zusatz });
    const d = doppelwert(zb, { satzCentProStunde: 1500 });
    expect(d.massgeblich).toEqual({ minuten: 1500, quelle: "abrechnung" });
    expect(d.abweichung).toMatchObject({ minuten: 60, richtung: "mehr", euroCent: 1500, vorschlagFehlt: false });
  });

  it("ohne Tag bleibt die Grenze 1440 ; mit Tag folgt sie ihm (1500 / 1380)", () => {
    expect(abweichungVon({ vorschlagMinuten: 1440, abrechnungMinuten: 1500 })).toBeNull();
    expect(abweichungVon({ vorschlagMinuten: 1440, abrechnungMinuten: 1500, datum: "2026-10-26" })).toBeNull();
    expect(abweichungVon({ vorschlagMinuten: 1440, abrechnungMinuten: 1500, datum: SONNTAG }).minuten).toBe(60);
    expect(abweichungVon({ vorschlagMinuten: 1380, abrechnungMinuten: 1400, datum: MAERZ })).toBeNull();
    expect(abweichungVon({ vorschlagMinuten: 480, abrechnungMinuten: 450, datum: "2026-11-10" }).minuten).toBe(-30);
  });
});

describe("audit zeitbefund ① · der Schirm liest die Minuten am Tag der Zeile", () => {
  it("minutenAmTag : 1500 am 25.10, null am 26.10 ; 1400 am 29.03 null ; leer bleibt null, 0 bleibt 0", () => {
    expect(minutenAmTag("1500", { tag: SONNTAG })).toBe(1500);
    expect(minutenAmTag("1500", { tag: "2026-10-26" })).toBeNull();
    expect(minutenAmTag("1400", { tag: MAERZ })).toBeNull();
    expect(minutenAmTag("1380", { tag: MAERZ })).toBe(1380);
    expect(minutenAmTag("", { tag: SONNTAG })).toBeNull();
    expect(minutenAmTag("0", { tag: SONNTAG })).toBe(0);
    expect(minutenAmTag("450", null)).toBe(450);
  });

  it("was der Schirm schickt, nimmt die Tür an (vorher : « Ohne abgerechnete Minuten »)", async () => {
    const zeile = { tag: SONNTAG };
    const e = await zeitbefundRepository.abrechnungSetzen(auftrag(minutenAmTag("1470", zeile)));
    expect(e.minuten).toBe(1470);
    expect(e.abweichungMinuten).toBe(30);
  });

  it("die beiden Gesten des Schirms (abrechnen, nachtragen) gehen durch minutenAmTag", () => {
    const src = readFileSync(new URL("../components/Zeiterfassung.jsx", import.meta.url), "utf8");
    expect(src.match(/minuten: minutenAmTag\(minuten, z\)/g)).toHaveLength(2);
    expect(src).not.toMatch(/minuten: minutenZahl\(minuten\)/);
  });

  it("der Refus nennt die Grenze des Tages : 1500 am 25.10, 1380 am 29.03, sonst 1440", () => {
    expect(minutenGrenzeText(ABRECHNUNG_MINUTEN_UNGUELTIG, SONNTAG)).toContain("zwischen 0 und 1500");
    expect(minutenGrenzeText(ABRECHNUNG_MINUTEN_UNGUELTIG, MAERZ)).toContain("zwischen 0 und 1380");
    expect(minutenGrenzeText(ABRECHNUNG_MINUTEN_UNGUELTIG, "2026-11-10")).toBe(ABRECHNUNG_MINUTEN_UNGUELTIG);
    expect(minutenGrenzeText(ABRECHNUNG_MINUTEN_UNGUELTIG)).toBe(ABRECHNUNG_MINUTEN_UNGUELTIG);
    expect(minutenGrenzeText("Text ist Pflicht", SONNTAG)).toBe("Text ist Pflicht");
  });
});
