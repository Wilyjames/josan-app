// ============================================================
//  27.10.2026 · AUDIT KRAFTSTOFF, DÉFAUT 8 — DEUX FILES ÉCRIVAIENT LA
//  MÊME CLÉ `state:tankbelegzuordnung`.
//
//  Le scénario : le Kraftstoff-Manager contrôle le Tankbeleg A (la Prüfung
//  le range seule, `belegAutoZuordnen`) pendant que le LN-Management range
//  le Tankbeleg B à la main (`tankbelegZuordnen`). Le Kraftstoff écrit
//  depuis la file `state:fuelreq`, le LN depuis la file `state:ln` : chacun
//  lisait toute la carte des attributions, attendait le réseau, et la
//  réécrivait ENTIÈRE — la seconde écriture effaçait la première, sans un
//  mot. Même défaut au dépôt (`belegEinreichen` avec ses Baustellen), à la
//  réouverture de la Prüfung (qui retire la proposition) et au retour du
//  Papierkorb (`tankbelegWiederherstellen`).
//
//  Le banc ralentit `sGet` sur cette seule clé (un aller-retour réseau) et
//  lance les deux gestes ENSEMBLE. Après le correctif, chaque
//  lire-modifier-écrire de la clé passe par `sSeriell(TANKBELEG_ZUORDNUNG_KEY)`
//  et relit à l'intérieur ; et aucune file n'en attend une autre qui
//  l'attendrait (fuelreq → zuordnung, ln → fuelreq, ln → zuordnung ; la file
//  zuordnung n'attend personne) : tout se termine, sous une montre.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const LANGSAM = { ms: 0 };
const ZKEY = "state:tankbelegzuordnung";
vi.mock("../../../lib/storage.js", async () => {
  const echt = await vi.importActual("../../../lib/storage.js");
  return { ...echt, sGet: async (k, d) => {
    const v = await echt.sGet(k, d);
    if (k === ZKEY && LANGSAM.ms) await new Promise((r) => setTimeout(r, LANGSAM.ms));
    return v;
  } };
});

const { MEM, setDemo, sSet, sGet } = await import("../../../lib/storage.js");
const { kraftstoffRepository, FUELREQ_KEY } = await import("../repository.js");
const { lnManagementRepository } = await import("../../ln/managementRepository.js");

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); LANGSAM.ms = 0; });

const WOCHE = "05.10-11.10";
async function welt() {
  await sSet(FUELREQ_KEY, {
    anfragen: [
      { id: "a1", maId: "m1", name: "Lili", status: "beleg_erhalten", betragFreigegeben: 50,
        schichtId: `${WOCHE}_0_2_0`, schichtInfo: { baustelle: "Speyer Bf", datum: "07.10.26" } },
      { id: "a2", maId: "m2", name: "Tom", status: "angenommen", betragFreigegeben: 40,
        schichtId: `${WOCHE}_1_2_0`, schichtInfo: { baustelle: "Mannheim Rbf", datum: "07.10.26" } },
    ],
    transaktionen: [{ id: "t1", anfrageId: "a1", maId: "m1", betrag: 50, gesendetAm: "2026-10-06T08:00:00Z" },
      { id: "t2", anfrageId: "a2", maId: "m2", betrag: 40, gesendetAm: "2026-10-06T08:00:00Z" }],
    belege: [
      { id: "bA", transaktionId: "t1", status: "eingereicht", belegBetrag: 50, betragGesendet: 50, verbuchtDifferenz: 0, createdAt: "2026-10-07T08:00:00Z" },
      { id: "bB", transaktionId: "t2", status: "fehlt", betragGesendet: 40, verbuchtDifferenz: 0, createdAt: "2026-10-06T08:00:00Z" },
      { id: "bD", direkt: true, geloescht: true, status: "eingereicht", belegBetrag: 12, datum: "2026-10-07",
        createdAt: "2026-10-07T08:00:00Z", zuordnungPapierkorb: { baustelleKey: `${WOCHE}|0`, baustelle: "Speyer Bf", note: "zurück", von: "LN", ts: "x" } },
    ],
    bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [],
  });
}
const uhr = (p, ms = 3000) => Promise.race([p, new Promise((_, nein) => setTimeout(() => nein(new Error("VERKLEMMT")), ms))]);
const lnZuordnen = (belegId, n = 1) => lnManagementRepository.tankbelegZuordnen({ belegId, baustelleKey: `${WOCHE}|${n}`,
  baustelle: "Mannheim Rbf", note: "von Hand", akteur: "LN" });

describe("Défaut 8 · state:tankbelegzuordnung, une seule file", () => {
  it("Prüfung (Auto-Zuordnung de A) ‖ LN range B : les deux attributions restent", async () => {
    await welt();
    LANGSAM.ms = 40;
    await uhr(Promise.all([
      kraftstoffRepository.belegPruefen({ belegId: "bA", bearbeiter: "KM" }),
      lnZuordnen("bX"),
    ]));
    const z = await sGet(ZKEY, {});
    expect(Object.keys(z).sort()).toEqual(["bA", "bX"]);
    expect(z.bA.status).toBe("vorschlag");
  });

  it("dépôt avec Baustellen (B) ‖ LN range X : les deux restent", async () => {
    await welt();
    LANGSAM.ms = 40;
    await uhr(Promise.all([
      kraftstoffRepository.belegEinreichen({ maId: "m2", transaktionId: "t2", dateiId: "d1", belegBetrag: 40,
        baustellen: [{ schichtId: `${WOCHE}_1_2_0`, baustelle: "Mannheim Rbf" }] }),
      lnZuordnen("bX"),
    ]));
    expect(Object.keys(await sGet(ZKEY, {})).sort()).toEqual(["bB", "bX"]);
  });

  it("Prüfung rouverte (retire la proposition de A) ‖ LN range X : X n'est pas effacé", async () => {
    await welt();
    await kraftstoffRepository.belegPruefen({ belegId: "bA", bearbeiter: "KM" });
    LANGSAM.ms = 40;
    await uhr(Promise.all([
      kraftstoffRepository.pruefungWiederOeffnen({ belegId: "bA", grund: "Betrag falsch", bearbeiter: "KM", rolle: "kraftstoff" }),
      lnZuordnen("bX"),
    ]));
    expect(Object.keys(await sGet(ZKEY, {}))).toEqual(["bX"]);
  });

  it("retour du Papierkorb (D) ‖ LN range X : les deux restent", async () => {
    await welt();
    LANGSAM.ms = 40;
    await uhr(Promise.all([
      kraftstoffRepository.tankbelegWiederherstellen({ belegId: "bD", grund: "versehentlich", bearbeiter: "KM", rolle: "kraftstoff" }),
      lnZuordnen("bX"),
    ]));
    expect(Object.keys(await sGet(ZKEY, {})).sort()).toEqual(["bD", "bX"]);
  });

  it("aucun interblocage : Kraftstoff, LN (qui attend state:fuelreq) et LN (qui attend la clé) ensemble", async () => {
    await welt();
    LANGSAM.ms = 25;
    const r = await uhr(Promise.allSettled([
      kraftstoffRepository.belegPruefen({ belegId: "bA", bearbeiter: "KM" }),
      lnManagementRepository.tankbelegDateiLoeschen({ belegId: "bB", dateiId: null, akteur: "LN", grund: "falsche Datei" }),
      lnZuordnen("bX"),
      lnManagementRepository.tankbelegMehrfachZuordnen({ belegId: "bY", ziele: [{ baustelleKey: `${WOCHE}|0`, baustelle: "Speyer Bf" }],
        note: "zwei", modus: "zeitraum", akteur: "LN" }),
      kraftstoffRepository.tankbelegWiederherstellen({ belegId: "bD", grund: "versehentlich", bearbeiter: "KM", rolle: "kraftstoff" }),
    ]), 5000);
    expect(r.map((x) => x.status)).toEqual(["fulfilled", "fulfilled", "fulfilled", "fulfilled", "fulfilled"]);
    expect(Object.keys(await sGet(ZKEY, {})).sort()).toEqual(["bA", "bD", "bX", "bY"]);
  });
});
