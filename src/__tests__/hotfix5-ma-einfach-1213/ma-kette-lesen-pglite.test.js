// ============================================================
//  Z1 · HOTFIX 5 bis (13.12.2026) — LA CHAÎNE DU MA SE LIT AVEC SES DROITS, ET SEULEMENT LES SIENNES.
//  Modèle PGlite aux droits de PRODUCTION (m2-s-droits/_welt.js) avec le VRAI client de l'app (q8-ma-app-1213/
//  _ma-app-welt.js : supabase.js, storage.js, les dépôts ; une session par compte). Compte `ma` = Anna, Mitarbeiter.
//  « Dein Stand » ne lit rien de neuf : ce que lisent déjà son Profil et Heute. Ce banc prouve que ces lectures
//  rendent SA part (RLS, app_state_eigen_*) :
//   ① Fuhrpark (useFuhrpark → fuhrparkRepository.uebersicht) : son véhicule, SON permis — pas celui de Bernd ;
//   ② Unterkunft (UNTERKUNFT_QK → unterkunftRepository.liste) : SA Belegung — pas celle de Bernd ;
//   ③ la chaîne calculée sur ces lectures : son véhicule, son permis qui expire, sa Pension, aucun nom d'un autre.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { welt, schliessen } from "../q8-ma-app-1213/_ma-app-welt.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4Rest || (globalThis.__k4Rest = await import("../w4/_pglite-rest.js"));
  const { glockeKlient } = await import("../k4/_glocke-rest.js");
  const { netzKlient } = await import("../q8-ma-app-1213/_ma-app-welt.js");
  const modul = m.supabaseModul();
  return { ...modul, createClient: (...a) => netzKlient(glockeKlient(modul.createClient(...a), m.G), m.G) };
});

let W;
const ANNA = { id: "anna-a", name: "Anna Arndt" };
const BERND = { id: "bernd-b", name: "Bernd Baum" };
const plus = (t) => new Date(Date.now() + t * 86400000).toISOString().slice(0, 10);

beforeAll(async () => {
  W = await welt();
  await W.dienst("insert into public.app_state (key, value, version) values ('state:fuhrpark', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify({
    fahrzeuge: [{ id: "F-A", kennzeichen: "KA-AA 1", name: "Bus", mitarbeiterId: ANNA.id }, { id: "F-B", kennzeichen: "KA-BB 2", name: "Kombi", mitarbeiterId: BERND.id }],
    zuordnungen: [{ id: "z-a", fahrzeugId: "F-A", mitarbeiterId: ANNA.id, mitarbeiterName: ANNA.name, von: "2026-11-01", bis: null },
      { id: "z-b", fahrzeugId: "F-B", mitarbeiterId: BERND.id, mitarbeiterName: BERND.name, von: "2026-11-01", bis: null }],
    protokolle: [], ereignisse: [], einstellungen: {},
    fuehrerscheine: { [ANNA.id]: { nummer: "B-ANNA-01", klassen: ["B"], gueltigBis: plus(9) }, [BERND.id]: { nummer: "B-BERND-02", klassen: ["B"], gueltigBis: plus(400) } } })]);
  await W.dienst("insert into public.app_state (key, value, version) values ('state:unterkunft', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify({ unterkuenfte: [
    { id: "u-1", name: "Pension Muster", adresse: "Musterweg 1", belegungen: [
      { maId: ANNA.id, name: ANNA.name, von: plus(-1), bis: plus(3) },
      { maId: BERND.id, name: BERND.name, von: plus(-1), bis: plus(3) }] },
    { id: "u-2", name: "Hotel Beispiel", adresse: "Beispielstraße 2", belegungen: [{ maId: BERND.id, name: BERND.name, von: plus(5), bis: plus(9) }] }] })]);
}, 600000);
afterAll(async () => { await schliessen(W && W.G); }, 20000);

describe("la chaîne du MA, lue avec SES droits", () => {
  it("① Fuhrpark : son véhicule et SON permis ; le permis de Bernd n'arrive pas", async () => {
    const D = await W.sitzung("ma");
    const { fuhrparkRepository } = await W.im(D, () => import("../../modules/fuhrpark/repository.js"));
    const { meinFahrzeug, fuehrerscheinStatus } = await W.im(D, () => import("../../modules/fuhrpark/logic.js"));
    const fp = await W.im(D, () => fuhrparkRepository.uebersicht());
    expect((meinFahrzeug(fp, { id: ANNA.id, name: ANNA.name }) || {}).fahrzeug).toMatchObject({ kennzeichen: "KA-AA 1" });
    const fs = fp.fuehrerscheine || {};
    expect(fs[ANNA.id]).toMatchObject({ nummer: "B-ANNA-01" });
    expect(fs[BERND.id]).toBeUndefined();
    expect(JSON.stringify(fs)).not.toContain("B-BERND-02");
    expect(fuehrerscheinStatus(fs[ANNA.id]).status).toBe("laeuft_ab");
  }, 120000);
  it("② Unterkunft : SA Belegung ; celle de Bernd n'arrive pas", async () => {
    const D = await W.sitzung("ma");
    const { unterkunftRepository } = await W.im(D, () => import("../../modules/unterkunft/repository.js"));
    const { maUnterkunftAm } = await W.im(D, () => import("../../modules/unterkunft/logic.js"));
    const liste = await W.im(D, () => unterkunftRepository.liste());
    const heute = plus(0);
    expect(maUnterkunftAm(liste, ANNA.id, heute)).toMatchObject({ unterkunft: { name: "Pension Muster" }, belegung: { bis: plus(3) } });
    expect(maUnterkunftAm(liste, BERND.id, heute)).toBeNull();
    expect(maUnterkunftAm(liste, BERND.id, plus(6))).toBeNull();
    expect(JSON.stringify(liste)).not.toContain(BERND.name);
  }, 120000);
  it("③ la chaîne sur ces lectures : son véhicule, son permis qui expire, sa Pension — aucun nom d'un autre", async () => {
    const D = await W.sitzung("ma");
    const { fuhrparkRepository } = await W.im(D, () => import("../../modules/fuhrpark/repository.js"));
    const { unterkunftRepository } = await W.im(D, () => import("../../modules/unterkunft/repository.js"));
    const { meinFahrzeug, fuehrerscheinStatus } = await import("../../modules/fuhrpark/logic.js");
    const { maUnterkunftAm } = await import("../../modules/unterkunft/logic.js");
    const { maKette } = await import("../../modules/maHeute/maKette.js");
    const fp = await W.im(D, () => fuhrparkRepository.uebersicht());
    const liste = await W.im(D, () => unterkunftRepository.liste());
    const datum = plus(1);
    const uh = maUnterkunftAm(liste, ANNA.id, datum);
    const k = maKette({ schicht: { datum, von: "07:00", ort: "BS Muster", duFaehrst: true }, fahrt: null,
      fahrzeug: { kennzeichen: meinFahrzeug(fp, { id: ANNA.id, name: ANNA.name }).fahrzeug.kennzeichen },
      fuehrerschein: fuehrerscheinStatus((fp.fuehrerscheine || {})[ANNA.id], new Date(`${datum}T12:00:00`)),
      unterkunft: { name: uh.unterkunft.name, bis: uh.belegung.bis }, material: [], dokumente: { ablauf: [], unterschreiben: 0, aushaenge: 0 }, heute: plus(0) });
    const fahrt = k.glieder.find((g) => g.id === "fahrt");
    expect(fahrt.stand).toBe("warn");
    expect(fahrt.wert).toMatch(/^Du fährst · KA-AA 1 · Führerschein läuft in \d+ Tagen ab$/);
    expect(k.glieder.find((g) => g.id === "unterkunft").wert).toMatch(/^Pension Muster · bis /);
    expect(JSON.stringify(k)).not.toMatch(/KA-BB|Bernd|Hotel Beispiel/);
  }, 120000);
});
