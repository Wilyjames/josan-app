// ============================================================
//  AUDIT MÉTIER ba-01 (12.11.2026, ordre M1 20:40Z) — FAUTE-FAHRZEUGE-01, banc ROUGE (constat, rien n'est corrigé).
//  Question : « un protocole s'écrit-il deux fois ? »
//  Geste : le conducteur signe sa Rückgabe ; l'écran dit « nicht gesendet » ou la main repart ;
//  la MÊME pièce (même véhicule, même art, même signature unterschriftId, mêmes km) arrive une 2e fois.
//  Attendu : UNE pièce au dossier (ou la 2e refusée). Base a/train35-1112 @f02fa3e128. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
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
const rueckgabe = () => ({ fahrzeugId: "F1", maId: "MA-1", maName: "Probe Eins", art: "rueckgabe", km: 900, tank: "1/2",
  zustand: "gut", unterschriftId: "sig-identique", wer: "Probe Eins", selbstAbholung: true });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Probe Admin", rolle: "Administrator" });
  await sSet(FUHRPARK_KEY, basis());
});

describe("FAUTE-FAHRZEUGE-01 · la même Rückgabe signée arrive deux fois", () => {
  it("deux envois identiques (même signature) → UNE seule pièce au dossier", async () => {
    await fuhrparkRepository.protokollAnlegen(rueckgabe());
    await fuhrparkRepository.protokollAnlegen(rueckgabe()).catch(() => null);   // refus accepté comme « attendu »
    const prot = ((await sGet(FUHRPARK_KEY, {})).protokolle || []).filter((p) => p.fahrzeugId === "F1" && p.art === "rueckgabe");
    expect(prot.map((p) => p.unterschriftId)).toEqual(["sig-identique"]);
  });
  it("deux Übernahmen identiques (même signature, même conducteur) → UNE seule pièce au dossier", async () => {
    const st = basis(); st.fahrzeuge[0].mitarbeiterId = null; st.zuordnungen = []; await sSet(FUHRPARK_KEY, st);
    const ueb = () => ({ ...rueckgabe(), art: "uebernahme", tank: "voll", bedingungenOk: true, schaedenUebernahme: true, unterschriftId: "sig-ueb" });
    await fuhrparkRepository.protokollAnlegen(ueb());
    await fuhrparkRepository.protokollAnlegen(ueb()).catch(() => null);
    const prot = ((await sGet(FUHRPARK_KEY, {})).protokolle || []).filter((p) => p.fahrzeugId === "F1" && p.art === "uebernahme");
    expect(prot.map((p) => p.unterschriftId)).toEqual(["sig-ueb"]);
  });
});
