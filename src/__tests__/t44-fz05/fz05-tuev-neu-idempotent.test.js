// ============================================================
//  T44 · 42 FZ-05 — « tuevNeu enregistre l'événement sans clientRequestId »
//  (src/modules/fuhrpark/tuevNeu.js:44).
//
//  Le banc passe par le VRAI dépôt (backend kv sur MEM, le chemin de la
//  recette), parce que c'est la porte du dépôt qui dédoublonne : prouver la
//  clef sans elle ne prouverait rien. Deux envois du même geste.
//
//  ROUGE ATTENDU sur la base 8b2c35a640 avec le seul module d'interrupteur
//  greffé : ② — la clef AN ne changeait rien, deux événements « TÜV »
//  restaient posés au verlauf du véhicule.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { fuhrparkRepository } from "../../modules/fuhrpark/repository.js";
import { tuevNeuEintragen } from "../../modules/fuhrpark/tuevNeu.js";
import { tuevRufSchluessel, ereignisIdempotentSetzen, EREIGNIS_IDEMPOTENT_SCHALTER }
  from "../../modules/fuhrpark/ereignisIdempotentSchalter.js";

const JETZT = new Date("2026-11-16T10:00:00+01:00");
const neuesFahrzeug = () => fuhrparkRepository.speichern({ kennzeichen: "GG-JS 05", typ: "auto" });
const tuevEreignisse = async () =>
  (await fuhrparkRepository.uebersicht()).ereignisse.filter((e) => e && e.typ === "tuev");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});
afterEach(() => ereignisIdempotentSetzen(null));

describe("42 FZ-05 — deux envois du même TÜV n'écrivent qu'une fois", () => {
  it("① AUS : rien ne bouge — deux envois, deux événements (le défaut mesuré)", async () => {
    ereignisIdempotentSetzen(false);
    const f = await neuesFahrzeug();
    await tuevNeuEintragen(fuhrparkRepository, f, "15.03.2027", null, JETZT);
    await tuevNeuEintragen(fuhrparkRepository, f, "15.03.2027", null, JETZT);
    expect(await tuevEreignisse()).toHaveLength(2);
  });

  it("② AN : deux envois, UN événement — et le TÜV est bien posé", async () => {
    ereignisIdempotentSetzen(true);
    const f = await neuesFahrzeug();
    const a = await tuevNeuEintragen(fuhrparkRepository, f, "15.03.2027", null, JETZT);
    const b = await tuevNeuEintragen(fuhrparkRepository, f, "15.03.2027", null, JETZT);
    expect(a).toBe("2027-03-15");
    expect(b).toBe("2027-03-15");   // le second rend la même chose, sans erreur
    const ev = await tuevEreignisse();
    expect(ev).toHaveLength(1);
    expect(ev[0].clientRequestId).toBe(`tuev:${f.id}:2027-03-15:2026-11-16`);
    const u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge.find((x) => x.id === f.id).tuevBis).toBe("2027-03-15");
  });

  it("③ AN : un AUTRE TÜV reste un autre événement — on ne colle pas deux gestes", async () => {
    ereignisIdempotentSetzen(true);
    const f = await neuesFahrzeug();
    await tuevNeuEintragen(fuhrparkRepository, f, "15.03.2027", null, JETZT);
    await tuevNeuEintragen(fuhrparkRepository, { ...f, tuevBis: "2027-03-15" }, "16.03.2027", null, JETZT);
    expect(await tuevEreignisse()).toHaveLength(2);
  });

  it("④ la clef : AUS rend null, AN une chaîne stable, une pièce manquante rend null", () => {
    ereignisIdempotentSetzen(false);
    expect(tuevRufSchluessel("F1", "2027-03-15", "2026-11-16")).toBeNull();
    ereignisIdempotentSetzen(true);
    expect(tuevRufSchluessel("F1", "2027-03-15", "2026-11-16")).toBe("tuev:F1:2027-03-15:2026-11-16");
    expect(tuevRufSchluessel("F1", "2027-03-15", "2026-11-16"))
      .toBe(tuevRufSchluessel("F1", "2027-03-15", "2026-11-16"));   // dérivée du geste, jamais tirée au sort
    expect(tuevRufSchluessel("", "2027-03-15", "2026-11-16")).toBeNull();
    expect(tuevRufSchluessel("F1", "", "2026-11-16")).toBeNull();
    expect(tuevRufSchluessel("F1", "2027-03-15", "")).toBeNull();
  });

  it("⑤ carte absente ou illisible : AUS, et la clef porte son nom", async () => {
    ereignisIdempotentSetzen(null);
    expect(EREIGNIS_IDEMPOTENT_SCHALTER).toBe("fuhrpark:ereignis_idempotent");
    expect(tuevRufSchluessel("F1", "2027-03-15", "2026-11-16")).toBeNull();
    const f = await neuesFahrzeug();
    await tuevNeuEintragen(fuhrparkRepository, f, "15.03.2027", null, JETZT);
    const ev = await tuevEreignisse();
    expect(ev).toHaveLength(1);
    expect(ev[0].clientRequestId).toBeNull();   // le champ n'est pas posé par l'émetteur
  });
});
