// ============================================================
//  Audit métier 10.11.2026 · tank-fuhrpark M4 — décision de le propriétaire (10.11) : « si la paie du mois est déjà
//  freigegeben, un Lohnabzug Kraftstoff ne la modifie pas. Il est reporté sur le mois suivant, et le Lohn reçoit une
//  alerte. Une paie freigegeben ne change jamais. » Avant : la retenue tombait sous le cadenas (948,19 → 934,66 €
//  « 🔒 freigegeben »). ROUGE sur b3166c1009, VERT après. Aucune migration : seule la retenue NOUVELLE choisit son mois.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { kraftstoffRepository, lohnabzugZielMonat, naechsterMonat } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const ANNA = { id: "ma-anna", name: "Anna Muster" };
async function schuld() {
  const a = await kraftstoffRepository.einreichen({ maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer", km: 120, betragGeschaetzt: 50 });
  await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff" });
  const tx = (await kraftstoffRepository.uebersicht(ANNA.id)).anfragen.find((x) => x.id === a.id).transaktion;
  await kraftstoffRepository.belegEinreichen({ maId: ANNA.id, transaktionId: tx.id, dateiId: "f-beleg", belegBetrag: 40 });
}
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); });

describe("décision le propriétaire 10.11 — une paie freigegeben ne change jamais", () => {
  it("le mois : demandé s'il n'est pas libéré ; sinon le premier suivant qui ne l'est pas", async () => {
    expect(naechsterMonat("2026-12")).toBe("2027-01");
    expect(await lohnabzugZielMonat("2026-11", ANNA.id)).toBe("2026-11");
    await sSet("state:lohnfreigabe", { "2026-11|ma-anna": { status: "freigegeben" }, "2026-12|ma-anna": { status: "freigegeben" }, "2027-01|ma-x": { status: "freigegeben" } });
    expect(await lohnabzugZielMonat("2026-11", ANNA.id)).toBe("2027-01");
    // une Freigabe reprise (zurückgenommen) ne reporte pas
    await sSet("state:lohnfreigabe", { "2026-11|ma-anna": { status: "zurückgenommen" } });
    expect(await lohnabzugZielMonat("2026-11", ANNA.id)).toBe("2026-11");
  });

  it("le Lohnabzug confirmé sur un mois freigegeben part au mois suivant ; le Lohn est alerté", async () => {
    await schuld();
    await sSet("state:lohnfreigabe", { "2026-11|ma-anna": { status: "freigegeben", brutto: 2000 } });
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({ maId: ANNA.id, maName: ANNA.name, monat: "2026-11", bearbeiter: "Kraftstoff-Manager" });
    const r = await kraftstoffRepository.lohnabzugBestaetigen({ id: vor.id, bearbeiter: "Lohn" });
    expect(r.verschobenVon).toBe("2026-11");
    expect(r.lohnabzug).toMatchObject({ monat: "2026-12", verschobenVon: "2026-11", status: "bestaetigt" });
    expect(await kraftstoffRepository.lohnabzuege("2026-11")).not.toEqual(expect.arrayContaining([expect.objectContaining({ id: vor.id, status: "bestaetigt" })]));
    const lohn = await notificationsRepository.list({ art: "dispo", drole: "lohn" });
    expect(lohn.some((n) => n.typ === "kraftstoff_lohnabzug_verschoben" && /2026-11/.test(n.text) && /2026-12/.test(n.text))).toBe(true);
  });

  it("mois non libéré : rien ne change (même mois, aucune alerte)", async () => {
    await schuld();
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({ maId: ANNA.id, maName: ANNA.name, monat: "2026-11", bearbeiter: "Kraftstoff-Manager" });
    const r = await kraftstoffRepository.lohnabzugBestaetigen({ id: vor.id, bearbeiter: "Lohn" });
    expect(r.verschobenVon).toBeNull();
    expect(r.lohnabzug.monat).toBe("2026-11");
    const lohn = await notificationsRepository.list({ art: "dispo", drole: "lohn" });
    expect(lohn.some((n) => n.typ === "kraftstoff_lohnabzug_verschoben")).toBe(false);
  });
});
