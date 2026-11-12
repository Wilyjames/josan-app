// ============================================================
//  11.11.2026 · M1.c-kraft · LOT 3 — revue complète, le magasin (repository.js).
//
//  M1 (MAJEUR) `vorschussFehlend` : « déjà acté » se jugeait sur TOUTE écriture
//     `storno_vorschuss`, même contre-passée. Fehlendes Geld → storno (mauvais
//     motif) → de nouveau « Als fehlendes Geld buchen » : le magasin rendait
//     null sans rien écrire, l'écran soldait la Rückzahlung et disait « Konto
//     belastet ». L'avance était perdue. Même prédicat que `vorschussAlsSchuld`.
//  M2 (MAJEUR) « mit Lohn aufgerechnet » posait sa Lohnzeile dans le mois
//     courant même quand la paie de cet homme y était déjà FREIGEGEBEN —
//     décision de le propriétaire du 10.11 (« une paie freigegeben ne change jamais »),
//     câblée pour `lohnabzugBestaetigen` (lohnabzugZielMonat), pas pour cette
//     sœur. Et le mois était le mois UTC (00:30 le 1er = mois précédent).
//  M3 la même avance réclamée deux fois : après « fehlendes Geld » (dette au
//     compte), « mit Lohn verrechnen » ajoutait une Lohnzeile par-dessus.
//  M4 `belegPruefen` / `belegErgaenzen` : un montant négatif passait la porte.
//  M5 (lenteur) `torPruefen` relisait le plan une fois PAR Schicht de la demande.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY, folgeMonat } from "../repository.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { berlinTag } from "../../../lib/dates.js";

const ANNA = { id: "ma-anna", name: "P-MA-ANNA" };
const MONAT = berlinTag(new Date()).slice(0, 7);
const KF = { bearbeiter: "Kraftstoff-Manager", rolle: "kraftstoff" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  vi.restoreAllMocks();
});

const S = async () => (await sGet(FUELREQ_KEY, null)) || {};
const saldo = async () => (await kraftstoffRepository.uebersicht(ANNA.id)).saldo;

async function ausgezahlt(betrag = 50) {
  const a = await kraftstoffRepository.einreichen({
    maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer", betragVorschlag: betrag });
  await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: betrag, notiz: "ok", bearbeiter: "Kraftstoff" });
  const tx = (await kraftstoffRepository.uebersicht(ANNA.id)).anfragen.find((x) => x.id === a.id).transaktion;
  return { anfrageId: a.id, tx };
}
const rueckzahlung = (anfrageId) => kraftstoffRepository.rueckzahlungAnfordern({ anfrageId, maId: ANNA.id,
  maName: ANNA.name, betrag: 50, grund: "Schicht entfallen", bearbeiter: "Kraftstoff" });

describe("M1 · « fehlendes Geld » après une contre-passation écrit de nouveau", () => {
  it("fehlend → storno → fehlend : la dette est reposée, jamais un null muet", async () => {
    const { tx } = await ausgezahlt();
    const bw1 = await kraftstoffRepository.vorschussFehlend({ transaktionId: tx.id, grund: "nicht zurückgezahlt" }, "Kraftstoff", "kraftstoff");
    expect(await saldo()).toBe(-50);
    await kraftstoffRepository.bewegungStornieren({ bewegungId: bw1.id, grund: "falscher Grund", ...KF });
    expect(await saldo()).toBe(0);
    const bw2 = await kraftstoffRepository.vorschussFehlend({ transaktionId: tx.id, grund: "doch nicht zurückgezahlt" }, "Kraftstoff", "kraftstoff");
    expect(bw2, "le magasin rendait null : rien n'était écrit").not.toBeNull();
    expect(bw2.betrag).toBe(-50);
    expect(await saldo()).toBe(-50);
  });
  it("témoin : deux fois de suite SANS contre-passation reste idempotent", async () => {
    const { tx } = await ausgezahlt();
    await kraftstoffRepository.vorschussFehlend({ transaktionId: tx.id, grund: "x" }, "Kraftstoff", "kraftstoff");
    const zwei = await kraftstoffRepository.vorschussFehlend({ transaktionId: tx.id, grund: "x" }, "Kraftstoff", "kraftstoff");
    expect(zwei).toBeNull();
    expect(await saldo()).toBe(-50);
  });
});

describe("M2 · « mit Lohn aufgerechnet » ne touche pas une paie déjà freigegeben", () => {
  it("la Lohnzeile naît sur le premier mois non libéré, le dit, et le Lohn est prévenu", async () => {
    const { anfrageId } = await ausgezahlt();
    const r = await rueckzahlung(anfrageId);
    await sSet("state:lohnfreigabe", { [`${MONAT}|${ANNA.id}`]: { status: "freigegeben" } });
    await kraftstoffRepository.rueckzahlungErledigen({ id: r.id, art: "mit Lohn aufgerechnet", mitLohn: true, ...KF });
    const l = ((await S()).lohnabzuege || []);
    expect(l).toHaveLength(1);
    expect(l[0].monat, "jamais le mois libéré").toBe(folgeMonat(MONAT));
    expect(l[0].verschobenVon).toBe(MONAT);
    const lohn = await notificationsRepository.list({ art: "dispo", drole: "lohn" });
    expect(lohn.some((n) => n.typ === "kraftstoff_lohnabzug_verschoben")).toBe(true);
  });
  it("témoin : sans Freigabe, la ligne reste dans le mois courant (Berlin), sans report", async () => {
    const { anfrageId } = await ausgezahlt();
    const r = await rueckzahlung(anfrageId);
    await kraftstoffRepository.rueckzahlungErledigen({ id: r.id, art: "mit Lohn aufgerechnet", mitLohn: true, ...KF });
    const l = ((await S()).lohnabzuege || []);
    expect(l[0].monat).toBe(MONAT);
    expect(l[0].verschobenVon == null).toBe(true);
  });
});

describe("M3 · la même avance n'est pas prise deux fois", () => {
  it("après « fehlendes Geld », « mit Lohn verrechnen » est refusé et rien n'est écrit", async () => {
    const { anfrageId, tx } = await ausgezahlt();
    const r = await rueckzahlung(anfrageId);
    await kraftstoffRepository.vorschussFehlend({ transaktionId: tx.id, grund: "nicht zurückgezahlt" }, "Kraftstoff", "kraftstoff");
    await expect(kraftstoffRepository.rueckzahlungErledigen({ id: r.id, art: "mit Lohn aufgerechnet", mitLohn: true, ...KF }))
      .rejects.toThrow(/bereits als fehlendes Geld/);
    expect(((await S()).lohnabzuege || [])).toHaveLength(0);
    expect(((await S()).rueckzahlungen || [])[0].status).toBe("offen");
  });
  it("témoin : la quittance SANS paie (le geste de l'écran après « fehlendes Geld ») passe toujours", async () => {
    const { anfrageId, tx } = await ausgezahlt();
    const r = await rueckzahlung(anfrageId);
    await kraftstoffRepository.vorschussFehlend({ transaktionId: tx.id, grund: "nicht zurückgezahlt" }, "Kraftstoff", "kraftstoff");
    const neu = await kraftstoffRepository.rueckzahlungErledigen({ id: r.id, art: "fehlendes Geld gebucht", ...KF });
    expect(neu.status).toBe("erledigt");
  });
});

describe("M4 · un montant négatif ne passe ni la Prüfung ni le Nachreichen", () => {
  async function mitBeleg() {
    const { tx } = await ausgezahlt();
    const r = await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: tx.id, dateiId: "f-1", belegBetrag: 40 });
    return { tx, belegId: r.beleg.id };
  }
  it("belegPruefen({ betragFinal: -5 }) est refusé, le compte ne bouge pas", async () => {
    const { belegId } = await mitBeleg();
    const vor = await saldo();
    await expect(kraftstoffRepository.belegPruefen({ belegId, betragFinal: -5, ...KF })).rejects.toThrow(/negativ/);
    expect(await saldo()).toBe(vor);
  });
  it("belegErgaenzen({ belegBetrag: -5 }) est refusé", async () => {
    const { tx } = await mitBeleg();
    await expect(kraftstoffRepository.belegErgaenzen({ transaktionId: tx.id, dateiId: "f-2", belegBetrag: -5, maId: ANNA.id }))
      .rejects.toThrow(/negativ/);
    expect((await S()).belege[0].belegBetrag).toBe(40);
  });
});

describe("M5 · torPruefen lit le plan UNE fois par semaine, pas une fois par Schicht", () => {
  it("5 Schichten de la même semaine → 1 lecture du plan", async () => {
    const spion = vi.spyOn(planungRepository, "readWeek").mockResolvedValue(null);
    const ids = [0, 1, 2, 3, 4].map((t) => `09.11-15.11.26_0_${t}_p1`);
    await kraftstoffRepository.einreichen({ maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer", betragVorschlag: 50,
      schichtId: ids[0], baustellen: ids.map((schichtId) => ({ schichtId, baustelle: "P-BS" })) }).catch(() => {});
    const wochen = spion.mock.calls.filter((c) => c[0] === "09.11-15.11.26").length;
    expect(wochen, "avant : une lecture par Schicht").toBe(1);
  });
});
