// V2-TERRAIN LOT L1 (18.12.2026) — faits du serveur, actions faites et critère de fin dans « Meine Signale ».
// Clé concept:v2_terrain_l1_1218 (AUS : l'appel d'hier, lignes identiques) ; moteur : concept:v2_audit_terrain_1218.
import { describe, it, expect, afterEach } from "vitest";
import { echtStand } from "./_echtWelt.js";
import { alsProfil } from "./_rechte.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { v2MeineSignale, v2FaktenTorSetzen, v2FaktenLesen } from "../signaleTor.js";
import { V2_TERRAIN_L1, faktenAusZustand, getanAusMarken } from "../l1.js";
import { V2_AUDIT_TERRAIN } from "../../propagation/audit1218.js";
import { ereignisDef } from "../../propagation/ereignisse.js";

alsProfil("einsatzleiter");
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const min = (iso) => Math.floor(Date.parse(iso) / 60000);
const DI_MITTAG = min("2026-12-15T11:00:00Z");
const MITTWOCH_NEIN = () => { const s = echtStand(); for (const [id, t] of Object.entries(s.verf)) if (id !== "e04") t["2026-12-16"] = "nein"; return s; };
const FAKTEN = [{ id: "ereignis:panne:fahrzeug:fz-1", quelle: "ereignis", herkunft: "panne", objekt_art: "fahrzeug", objekt_ref: "fz-1", frist: null, titel: "Panne am Fahrzeug — Ersatz und Fahrt prüfen", melder: ["u-1"] }];
const basis = (extra = {}) => ({ an: () => true, stand: MITTWOCH_NEIN, jetzt: () => DI_MITTAG, zustaende: () => false, ...extra });
const PANNE = "dossier:fahrzeug:fz-1";

describe("L1 · clé AUS", () => {
  it("lignes identiques à l'appel d'hier, même avec des faits et des marques disponibles", () => {
    karte({ [V2_AUDIT_TERRAIN]: "an" });
    const heute = v2MeineSignale("einsatzleiter", basis({ l1: () => false, fakten: () => null }));
    expect(v2MeineSignale("einsatzleiter", basis({ l1: () => false, fakten: () => FAKTEN }))).toEqual(heute);
    expect(heute.length).toBeGreaterThan(0);
    expect(heute.every((z) => z.signalName.startsWith("Schicht ohne Besetzung"))).toBe(true);
  });
  it("clé L1 AN mais moteur (audit) AUS : rien ne change non plus", () => {
    karte({});
    const heute = v2MeineSignale("einsatzleiter", basis({ l1: () => false }));
    expect(v2MeineSignale("einsatzleiter", basis({ l1: () => true, fakten: () => FAKTEN }))).toEqual(heute);
  });
});

describe("L1 · clé AN (avec le moteur)", () => {
  it("le fait du serveur devient une ligne : titre du catalogue, critère de fin, « schon getan » non lu sans marques", () => {
    karte({ [V2_AUDIT_TERRAIN]: "an", [V2_TERRAIN_L1]: "an" });
    const z = v2MeineSignale("einsatzleiter", basis({ l1: () => true, fakten: () => FAKTEN }));
    const p = z.find((x) => x.typ.includes(PANNE));
    expect(p).toBeTruthy();
    expect(p.signalName).toBe(ereignisDef("panne").titel);
    expect(p.funktion).toContain(`Erledigt, wenn: ${ereignisDef("panne").abschluss}`);
    expect(p.funktion).toContain("Schon getan: nicht gelesen");
    expect(JSON.stringify(p)).not.toContain("u-1");   // ni melder ni titre du serveur
    // les lignes des verdicts gardent leur titre (santé : jamais le motif)
    expect(z.filter((x) => !x.typ.includes(PANNE)).every((x) => x.signalName.startsWith("Schicht ohne Besetzung"))).toBe(true);
  });
  it("avec les marques R4 : « Schon getan » dit qui a exécuté (profil, jamais une personne)", () => {
    karte({ [V2_AUDIT_TERRAIN]: "an", [V2_TERRAIN_L1]: "an" });
    const marken = { [`${PANNE}|fuhrpark`]: { ausgefuehrt: true }, [`${PANNE}|einsatzleiter`]: { gelesen: true } };
    const z = v2MeineSignale("einsatzleiter", basis({ l1: () => true, fakten: () => FAKTEN, zustaende: () => true, marken: () => marken, glocke: () => null }));
    expect(z.find((x) => x.typ.includes(PANNE)).funktion).toContain("Schon getan: Ausgeführt (Fuhrpark)");
  });
  it("le profil qui n'est pas dans le catalogue de la panne ne la voit pas", () => {
    karte({ [V2_AUDIT_TERRAIN]: "an", [V2_TERRAIN_L1]: "an" });
    expect(v2MeineSignale("chefin", basis({ l1: () => true, fakten: () => FAKTEN })).some((x) => x.typ.includes(PANNE))).toBe(false);
  });
});

describe("L1 · sources", () => {
  it("la porte des faits : non posée → null ; posée → ses faits ; lecteur cassé → null ; anbindung la pose", async () => {
    v2FaktenTorSetzen(null);
    expect(v2FaktenLesen()).toBe(null);
    v2FaktenTorSetzen(() => FAKTEN);
    expect(v2FaktenLesen()).toBe(FAKTEN);
    v2FaktenTorSetzen(() => { throw new Error("x"); });
    expect(v2FaktenLesen()).toBe(null);
    v2FaktenTorSetzen(null);
    const { readFileSync } = await import("node:fs");
    const anb = readFileSync("src/modules/signale1216/anbindung.js", "utf8");
    expect(anb).toContain("v2FaktenTorSetzen(() => { const s = zustandStand(); return s && Array.isArray(s.fakten) ? s.fakten : null; });");
    expect(anb).toContain("...v2MeineSignale(profil)]");   // l'appel d'hier, à l'octet
  });
  it("faktenAusZustand : file non lue → null, lue → ses faits", () => {
    expect(faktenAusZustand(() => null)).toBe(null);
    expect(faktenAusZustand(() => { throw new Error("x"); })).toBe(null);
    expect(faktenAusZustand(() => ({ fakten: FAKTEN }))).toBe(FAKTEN);
  });
  it("getanAusMarken : non lues → null ; ausgeführt / geprüft seulement", () => {
    expect(getanAusMarken(null)).toBe(null);
    expect(getanAusMarken({ "d:1|lnb": { gelesen: true }, "d:1|qm": { ergebnisGeprueft: true }, "d:2|xyz": { ausgefuehrt: true } }))
      .toEqual({ "d:1": ["Ergebnis geprüft (QM)"], "d:2": ["Ausgeführt (xyz)"] });
  });
});
