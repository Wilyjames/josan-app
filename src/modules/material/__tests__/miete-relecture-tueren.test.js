// ============================================================
//  10.11.2026 · MIETMATERIAL — LE BANC DE LA RELECTURE, CÔTÉ PORTES
//  (magasin DÉMO, sans réseau). Un constat, un `describe` ; chaque cas joue
//  la porte et relit ce qu'elle a écrit. Le mois clos (C1) a son propre banc.
//  Noms fictifs.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const RECHT = { rolle: "material", schreibRechte: null };
const daten = (x = {}) => ({ bezeichnung: "Rüttelplatte", menge: "1", vermieter: { name: "Muster-Verleih" }, baustelle: "Bahnhof Nord",
  beginn: "2026-11-01", rueckgabeGeplant: "2026-11-20", preisArt: "tag", preis: "37,77", nebenkosten: [{ art: "lieferung", betrag: "15" }], ...x });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-10T10:00:00Z"));
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material", drole: "material" });
});
afterEach(() => { vi.useRealTimers(); });

const lesen = async (id) => ((await materialRepository.uebersicht()).miete || []).find((x) => x.id === id);
const anlegen = (x) => materialRepository.mieteSpeichern({ daten: daten(x), wer: "Nadja Lager", ...RECHT });
const aendern = (id, x) => materialRepository.mieteSpeichern({ daten: { ...daten(x), id }, wer: "Nadja Lager", ...RECHT });

describe("C6 · le journal de la maison (Verlauf) ne porte aucun montant de location", () => {
  it("erfassen, ändern, Rückgabe bestätigen : ni prix, ni coût à ce jour, ni coût final dans la trace", async () => {
    const a = await anlegen();
    await aendern(a.id, { preis: "41,13" });
    const r = await materialRepository.mieteRueckgabeBestaetigen({ id: a.id, datum: "2026-11-04", wer: "Nadja Lager", ...RECHT });
    expect(r.endkosten, "le coût final reste sur la location").toBe(Math.round((4 * 41.13 + 15) * 100) / 100);
    const spur = (await verlaufListe()).filter((e) => String(e.aktion).startsWith("material_miete_"));
    expect(spur.map((e) => e.aktion).sort()).toEqual(["material_miete_angelegt", "material_miete_geaendert", "material_miete_rueckgabe_bestaetigt"]);
    for (const e of spur) {
      const text = JSON.stringify(e);
      for (const feld of ["preis\"", "kostenBisHeute", "endkosten"]) expect(text, `${e.aktion} · ${feld}`).not.toContain(feld);
      for (const zahl of ["37.77", "41.13", "37,77", "41,13", String(r.endkosten)]) expect(text, `${e.aktion} · ${zahl}`).not.toContain(zahl);
      expect(text, "ce qui identifie la location reste").toContain("Rüttelplatte");
    }
    const rueck = spur.find((e) => e.aktion === "material_miete_rueckgabe_bestaetigt");
    expect(JSON.stringify(rueck), "la durée et la date du retour restent").toMatch(/2026-11-04/);
  });
});
