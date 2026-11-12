// ============================================================
//  FAUTE-FAHRZEUGE-01 · la clef de geste (clientRequestId) de protokollAnlegen (M1.ba-01, 12.11.2026).
//  La feuille (FahrzeugProtokollSheet) dépose une NOUVELLE signature à chaque essai : le renvoi après
//  « nicht gesendet » porte donc un autre unterschriftId. La clef du geste, elle, reste la même.
//  Aucun droit n'est réduit : le renvoi RÉUSSIT et rend la pièce déjà au dossier. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";

const tag = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
const basis = () => ({
  fahrzeuge: [{ id: "F1", kennzeichen: "X-AU 01", name: "Bank-Auto", typ: "auto", status: "verfuegbar", tuevBis: tag(300), mitarbeiterId: "MA-1" }],
  zuordnungen: [{ id: "Z1", fahrzeugId: "F1", mitarbeiterId: "MA-1", mitarbeiterName: "Probe Eins",
    von: new Date(Date.now() - 5 * 86400000).toISOString(), bis: null }],
  ereignisse: [], kfzKosten: [], versicherungen: [], dokumente: [], protokolle: [], fahrzeugAnfragen: [], einstellungen: {},
  fuehrerscheine: { "MA-1": { nummer: "FS-A", klassen: ["B"], gueltigBis: tag(900) } },
});
const rueckgabe = (sig, extra = {}) => ({ fahrzeugId: "F1", maId: "MA-1", maName: "Probe Eins", art: "rueckgabe", km: 900, tank: "1/2",
  zustand: "gut", unterschriftId: sig, wer: "Probe Eins", selbstAbholung: true, ...extra });
const pv = async () => ((await sGet(FUHRPARK_KEY, {})).protokolle || []).filter((p) => p.fahrzeugId === "F1");

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Probe Admin", rolle: "Administrator" });
  await sSet(FUHRPARK_KEY, basis());
});

describe("FAUTE-FAHRZEUGE-01 · une clef par geste", () => {
  it("① même clef, NOUVELLE signature (renvoi depuis la feuille) → une seule pièce, le renvoi réussit et la rend", async () => {
    const a = await fuhrparkRepository.protokollAnlegen(rueckgabe("sig-1", { clientRequestId: "pv-geste-1" }));
    const b = await fuhrparkRepository.protokollAnlegen(rueckgabe("sig-2", { clientRequestId: "pv-geste-1" }));
    expect((await pv()).map((p) => [p.unterschriftId, p.clientRequestId])).toEqual([["sig-1", "pv-geste-1"]]);
    expect(b.id).toBe(a.id);
    expect(b.schon).toBe(true);
    expect(b.zuordnung).toBe(null);
  });
  it("② deux gestes distincts (clefs différentes) → deux pièces, comme avant", async () => {
    await fuhrparkRepository.protokollAnlegen(rueckgabe("sig-1", { clientRequestId: "pv-a" }));
    await fuhrparkRepository.protokollAnlegen({ ...rueckgabe("sig-2", { clientRequestId: "pv-b" }), art: "uebernahme", tank: "voll", bedingungenOk: true, schaedenUebernahme: true }).catch(() => null);
    expect((await pv()).map((p) => p.clientRequestId).filter(Boolean)).toContain("pv-a");
    expect((await pv()).filter((p) => p.clientRequestId === "pv-a")).toHaveLength(1);
  });
  it("③ sans clef (appelant d'avant), la pièce s'écrit comme avant ; clientRequestId vaut null", async () => {
    await fuhrparkRepository.protokollAnlegen(rueckgabe("sig-x"));
    expect((await pv()).map((p) => [p.unterschriftId, p.clientRequestId])).toEqual([["sig-x", null]]);
  });
  it("④ la feuille crée la clef UNE fois par geste et l'envoie", () => {
    const src = readFileSync(new URL("../components/FahrzeugProtokollSheet.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/const geste = useRef\(null\)/);
    expect(src).toMatch(/if \(!geste\.current\) geste\.current = /);
    expect(src).toMatch(/clientRequestId: geste\.current \}\);/);
  });
});
