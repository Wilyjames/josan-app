// ============================================================
//  LOT concept:v2_dossier_folge_1220 (20.12.2026, compte 3) — concept 14.1, ligne « Suite » (l. 1006) : incidents résiduels, reprise,
//  correction, leçon, lien vers la mesure économique. ① pur : chaque morceau vient du dossier ; ce que le stockage ne porte pas =
//  « nicht gelesen », la mesure absente = « nicht gemessen » ; ② clé AUS : texte de l'écran IDENTIQUE à celui de la base du lot
//  (référence CALCULÉE à l'exécution : V2Ausfuehrung.jsx de la base relu par git, rendu avec les mêmes dossiers — aucune empreinte
//  figée) ; ③ clé AN : la ligne « Suite » en plus, rien d'autre ; aucune écriture appelée. Données inventées pour le banc seulement.
// ============================================================
import { describe, it, expect, vi, afterEach, beforeAll, afterAll } from "vitest";
vi.mock("react", async (orig) => (await import("../../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { abbauen } from "../../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { AUSFUEHRUNG_SCHALTER, AUDIT19_SCHALTER } from "../schalter.js";
import { SPEICHER_SCHALTER, MESSUNG_SCHALTER } from "../../../dossier/speicher.js";
import { AUSFUEHRUNG_ANZEIGE_SCHALTER } from "../anzeige1219.js";
import { FOLGE_SCHALTER, dossierFolgeAn, folgeTeile, folgeZeile } from "../folge1220.js";
import { V2Ausfuehrung } from "../V2Ausfuehrung.jsx";
import { szene, referenzPosen, referenzWeg, referenzModul, D_AUS, D_RUECK, D_FEHLER, D_WARTET, D_OFFEN, ALLE, MESSUNG } from "./_folge1220.js";

afterEach(() => abbauen());
let Vorher;
beforeAll(async () => { referenzPosen(); Vorher = (await referenzModul()).V2Ausfuehrung; });
afterAll(() => referenzWeg());

const BASIS = [AUSFUEHRUNG_SCHALTER, SPEICHER_SCHALTER];
const karteMit = (...k) => (x) => [...BASIS, ...k].includes(x);
const MIT_G3 = [AUDIT19_SCHALTER, MESSUNG_SCHALTER];
const T = (d, o) => Object.fromEntries(folgeTeile(d, o));

describe("① pur : die Suite eines Dossiers", () => {
  it("ausgeführt : Lektion und Restvorfälle nicht gelesen, Wirtschaft aus den Messungen, sonst nicht gemessen / nicht gelesen", () => {
    expect(T(D_AUS, { messungen: [MESSUNG] })).toEqual({ Restvorfälle: "nicht gelesen", Wiederaufnahme: "nicht nötig", Korrektur: "keine", Lektion: "nicht gelesen", Wirtschaft: "1 Messung erfasst" });
    expect(T(D_AUS, { messungen: [MESSUNG, MESSUNG] }).Wirtschaft).toBe("2 Messungen erfasst");
    expect(T(D_AUS, { messungen: [] }).Wirtschaft).toBe("nicht gemessen");
    expect(T(D_AUS, { messungen: null }).Wirtschaft).toBe("nicht gelesen");
    expect(T(D_AUS, {}).Wirtschaft).toBe("nicht gelesen");
    expect(T(D_AUS, { messungen: [], messungNichtGelesen: true }).Wirtschaft).toBe("nicht gelesen");
  });
  it("Korrektur : rückgängig mit Datum (TT.MM.JJJJ, Berlin) ; Fehler und Wartend sagen, was offen ist", () => {
    expect(T(D_RUECK).Korrektur).toBe("Rückgängig gemacht am 19.12.2026 09:00");
    expect(T({ ...D_RUECK, auftrag: { ...D_RUECK.auftrag, rueckgaengig_am: null } }).Korrektur).toBe("Rückgängig gemacht (Zeitpunkt nicht gelesen)");
    expect(T(D_RUECK).Wiederaufnahme).toBe("nicht gelesen");
    expect(T(D_FEHLER).Restvorfälle).toBe("Auftrag nicht ausgeführt (Fehler beim Ausführen)");
    expect(T(D_FEHLER).Wiederaufnahme).toMatch(/^Neu entscheiden/);
    expect(T(D_WARTET).Restvorfälle).toBe("Auftrag noch nicht ausgeführt");
    expect(T(D_WARTET).Wiederaufnahme).toBe("Der Auftrag wartet noch");
  });
  it("nichts zu sagen : nicht entschieden, verworfen, kein Objekt → leer ; kein Betrag, keine Kennung", () => {
    expect(folgeTeile(D_OFFEN)).toEqual([]); expect(folgeZeile(D_OFFEN)).toBe("");
    expect(folgeTeile({ ...D_OFFEN, phase: "verworfen" })).toEqual([]);
    expect(folgeTeile(null)).toEqual([]); expect(folgeTeile("x")).toEqual([]);
    const alle = ALLE.map((d) => folgeZeile(d, { messungen: [MESSUNG] })).join(" ");
    expect(alle).not.toMatch(/ent-[0-9a-f]{16}|€|EUR|\ba[0-9]\b/);
    expect(folgeZeile(D_AUS, { messungen: [MESSUNG] })).toBe("Suite — Restvorfälle: nicht gelesen · Wiederaufnahme: nicht nötig · Korrektur: keine · Lektion: nicht gelesen · Wirtschaft: 1 Messung erfasst");
  });
  it("die Klausel : nur « an » schaltet ein", () => {
    expect(dossierFolgeAn(karteMit())).toBe(false); expect(dossierFolgeAn()).toBe(false);
    expect(dossierFolgeAn(() => { throw new Error("x"); })).toBe(false);
    expect(dossierFolgeAn((k) => (k === FOLGE_SCHALTER ? "an" : false))).toBe(false);
    expect(dossierFolgeAn(karteMit(FOLGE_SCHALTER))).toBe(true);
  });
});

describe("② ③ der Bildschirm", () => {
  it("AUS (fehlt, « an » als Text, wirft) : Text identisch zur Referenz, mit und ohne Messungen — die Referenz wird jetzt berechnet", async () => {
    for (const g3 of [[], MIT_G3]) {
      const vorher = await szene(Vorher, karteMit(...g3));
      expect(vorher.text.length).toBeGreaterThan(200);
      for (const k of [karteMit(...g3), (x) => karteMit(...g3)(x) || (x === FOLGE_SCHALTER ? "an" : false), (x) => { if (x === FOLGE_SCHALTER) throw new Error("x"); return karteMit(...g3)(x); }]) {
        const jetzt = await szene(V2Ausfuehrung, k);
        expect(jetzt.text).toBe(vorher.text);
        expect(jetzt.aufrufe).toEqual(vorher.aufrufe);
      }
    }
  });
  it("AN mit Messungen : die Zeile « Suite » steht bei jedem entschiedenen Dossier, sonst ändert sich nichts", async () => {
    const aus = await szene(V2Ausfuehrung, karteMit(...MIT_G3));
    const an = await szene(V2Ausfuehrung, karteMit(...MIT_G3, FOLGE_SCHALTER));
    expect(an.text).toContain("Suite — Restvorfälle: nicht gelesen · Wiederaufnahme: nicht nötig · Korrektur: keine · Lektion: nicht gelesen · Wirtschaft: 1 Messung erfasst");
    expect(an.text).toContain("Korrektur: Rückgängig gemacht am 19.12.2026 09:00 · Lektion: nicht gelesen · Wirtschaft: nicht gemessen");
    expect(an.text).toContain("Restvorfälle: Auftrag nicht ausgeführt (Fehler beim Ausführen) · Wiederaufnahme: Neu entscheiden");
    let t = an.text;
    for (const d of ALLE) { const z = folgeZeile(d, { messungen: d.id === D_AUS.id ? [MESSUNG] : [] }); if (z) t = t.split(` · ${z}`).join(""); }
    expect(t).toBe(aus.text);
  });
  it("AN ohne G3 : Wirtschaft = nicht gelesen ; Lesefehler der Messungen (Anzeige-Schlüssel an) = nicht gelesen", async () => {
    const ohne = await szene(V2Ausfuehrung, karteMit(FOLGE_SCHALTER));
    expect(ohne.text).toContain("Wirtschaft: nicht gelesen");
    expect(ohne.text).not.toContain("Wirtschaft: nicht gemessen");
    const kaputt = await szene(V2Ausfuehrung, karteMit(...MIT_G3, FOLGE_SCHALTER, AUSFUEHRUNG_ANZEIGE_SCHALTER), { messungen: () => ({ fehler: true }) });
    expect(kaputt.text).toContain("Wirtschaft: nicht gelesen");
    expect(kaputt.text).not.toContain("Wirtschaft: nicht gemessen");
  });
  it("AN : keine Schreibung — nur die zwei Lese-Aufrufe", async () => {
    const an = await szene(V2Ausfuehrung, karteMit(...MIT_G3, FOLGE_SCHALTER));
    expect(an.aufrufe.filter((a) => !["zwilling_entscheidungen_lesen", "zwilling_entscheidung_messungen_lesen"].includes(a))).toEqual([]);
    expect(an.aufrufe).toContain("zwilling_entscheidungen_lesen");
  });
});
