// ============================================================
//  RESTE-NON-FAIT-1112 · B3 — PREUVE (M2.reste-partiel, 12.11.2026).
//  Wortlaut (docs/ANFORDERUNGEN-WORTLAUT.md ~l.2770-2790), mot pour mot :
//    « Après expiration : affectation impossible. Tester : depuis Fuhrpark ;
//      depuis Planung ; par QR ; dans Fahrgemeinschaft. Le contrôle technique
//      expiré est une condition bloquante, et même le QR ne doit pas
//      permettre de contourner le blocage. Ensuite enregistrer le nouveau TÜV.
//      Sans recréer le véhicule : blocage disparaît, Fahrgemeinschaft peut le
//      reprendre, Einsatzleitung le voit disponible »
//  Le banc joue les quatre portes RÉELLES sur un véhicule au TÜV dépassé :
//   · Fuhrpark  : fuhrparkRepository.zuordnen ;
//   · Planung   : fuhrpark/planBedarf.js fahrzeugVorschlaege (ce que
//                 l'Einsatzleitung reçoit comme véhicules libres) ;
//   · QR        : fuhrparkRepository.protokollAnlegen, Übernahme
//                 self-service (selbstAbholung, signée par le MA lui-même) ;
//   · Fahrgemeinschaft : fahrgemeinschaft/logic.js fahrzeugEinsatzFehler avec
//                 la serrure du Fuhrpark (la porte du repository FG).
//  Puis le nouveau TÜV est posé par fuhrparkRepository.speichern sur le MÊME
//  id, et les quatre portes s'ouvrent. Données inventées.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import { fahrzeugNutzungssperre } from "../logic.js";
import { fahrzeugVorschlaege } from "../planBedarf.js";
import { fahrzeugEinsatzFehler } from "../../fahrgemeinschaft/logic.js";
import { _resetDemo } from "../../notifications/repository.js";

const FZ = "fz-reste-b3";
const TAG = (t) => new Date(Date.now() + t * 86400000).toISOString().slice(0, 10);
const MA = { id: "ma-b3", name: "P-RESTE-B3-FAHRER" };

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "P-RESTE-B3-FUHRPARK", rolle: "Fuhrpark" });
  await sSet(FUHRPARK_KEY, {
    fahrzeuge: [{ id: FZ, kennzeichen: "P-RESTE B3", name: "VW Crafter", typ: "bus",
      tuevBis: TAG(-3), status: "verfuegbar", mitarbeiterId: null }],
    zuordnungen: [], ereignisse: [], kfzKosten: [], versicherungen: [],
    fuehrerscheine: { [MA.id]: { nummer: "B-B3", gueltigBis: TAG(400), klassen: "B" } },
    protokolle: [], dokumente: [], fahrzeugAnfragen: [], einstellungen: {} });
});

const fahrzeug = async () => (await fuhrparkRepository.uebersicht()).fahrzeuge.find((f) => f.id === FZ);
const qrUebernahme = () => fuhrparkRepository.protokollAnlegen({
  fahrzeugId: FZ, maId: MA.id, maName: MA.name, art: "uebernahme", km: 50000, tank: "voll",
  zustand: "ok", maengel: "", bedingungen: "Schäden/Strafen", bedingungenOk: true, schaedenUebernahme: true,
  selbstAbholung: true, unterschriftId: "file:sig-b3", wer: MA.name, rolle: "mitarbeiter" });
const zuordnen = () => fuhrparkRepository.zuordnen({ fahrzeugId: FZ, mitarbeiterId: MA.id, mitarbeiterName: MA.name,
  akteur: "P-RESTE-B3-FUHRPARK", rolle: "fuhrpark" });
const bedarf = () => ({ von: TAG(1), bis: TAG(3), maId: MA.id, plaetzeNoetig: 2 });
const planungSiehtFrei = async () => fahrzeugVorschlaege({ bedarf: bedarf(), fahrzeuge: [await fahrzeug()], zuordnungen: [] })
  .some((v) => (v.fahrzeug ? v.fahrzeug.id : v.id || v.fahrzeugId) === FZ);
const fgFehler = async () => { const f = await fahrzeug(); return fahrzeugEinsatzFehler(f, { sperre: fahrzeugNutzungssperre(f) }); };

describe("B3 · TÜV expiré : affectation impossible partout, même par QR ; nouveau TÜV → tout s'ouvre", () => {
  it("après expiration : QR, Fuhrpark, Planung et Fahrgemeinschaft refusent ; rien n'est écrit", async () => {
    await expect(qrUebernahme()).rejects.toThrow(/TÜV abgelaufen/);
    await expect(zuordnen()).rejects.toThrow(/TÜV abgelaufen/);
    expect(await planungSiehtFrei()).toBe(false);
    expect(await fgFehler()).toMatch(/TÜV abgelaufen/);
    const d = await fuhrparkRepository.uebersicht();
    expect(d.protokolle.filter((p) => p.fahrzeugId === FZ)).toEqual([]);
    expect((await fahrzeug()).mitarbeiterId).toBeFalsy();
  });

  it("nouveau TÜV enregistré sur le MÊME véhicule : le blocage disparaît sur les quatre portes", async () => {
    const vorher = await fahrzeug();
    const neu = await fuhrparkRepository.speichern({ ...vorher, tuevBis: TAG(700), rolle: "fuhrpark", vorher });
    expect(neu.id).toBe(FZ);   // sans recréer le véhicule
    expect((await fuhrparkRepository.uebersicht()).fahrzeuge.filter((f) => f.id === FZ).length).toBe(1);
    expect(await fgFehler()).toBeNull();               // Fahrgemeinschaft peut le reprendre
    expect(await planungSiehtFrei()).toBe(true);       // Einsatzleitung le voit disponible
    const p = await qrUebernahme();                    // et le QR passe
    expect(p.fahrzeugId).toBe(FZ);
  });
});
