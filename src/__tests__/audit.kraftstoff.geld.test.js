// ============================================================
//  AUDIT — Kraftstoff, la partie ARGENT et la ZUORDNUNG du Tankbeleg
//  (Wortlaut 24.07 : « dans la chaine du carburant il ya einsuite le
//  zuordnung du tankbeleg , calcul des difference entre l argent donner et
//  le tank … tes tout les workflow en profondeur »).
//
//  C'est la moitié du processus qui touche le COMPTE du Mitarbeiter et le
//  COÛT du chantier. Une erreur ici se paie en euros. Les cas vérifiés sont
//  ceux où l'app pourrait silencieusement retenir trop, trop peu, ou deux
//  fois — impossible à repérer à l'œil sur un écran.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { kraftstoffRepository } from "../modules/kraftstoff/repository.js";
import { lnManagementRepository } from "../modules/ln/managementRepository.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { belegDifferenz } from "../modules/kraftstoff/logic.js";

const MA = { id: "ma-dorian", name: "Dorian Hellmann" };
const MANAGER = "Kraftstoff";
const fuerMa = () => notificationsRepository.list({ art: "ma", id: MA.id });
const txt = (n) => (n.titel || "") + " " + (n.text || "");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

/** Raccourci du parcours : Anfrage → acceptation → Tankbeleg déposé. */
async function bisBeleg({ freigegeben, belegBetrag, baustellen, trajektReal }) {
  const a = await kraftstoffRepository.einreichen({
    maId: MA.id, name: MA.name, zielAdresse: "Karlsruhe Gbf", km: 150, betragGeschaetzt: freigegeben,
  });
  await kraftstoffRepository.annehmen({
    anfrageId: a.id, betragFreigegeben: freigegeben, notiz: "geprüft", bearbeiter: MANAGER,
  });
  const ma = await kraftstoffRepository.uebersicht(MA.id);
  const tx = (ma.anfragen.find((x) => x.id === a.id) || {}).transaktion;
  const r = await kraftstoffRepository.belegEinreichen({
    maId: MA.id, transaktionId: tx.id, dateiId: "f", belegBetrag,
    baustellen: baustellen || [], trajektReal: trajektReal || "",
  });
  return { anfrage: a, tx, beleg: r.beleg, differenz: r.differenz };
}

describe("Kraftstoff — différence entre l'argent versé et le carburant réel", () => {
  it("⑧ dépensé MOINS que reçu → la différence devient une dette, et le MA est prévenu", async () => {
    const { beleg, differenz } = await bisBeleg({ freigegeben: 50, belegBetrag: 38 });
    expect(differenz).toBe(-12); // 38 − 50
    expect(beleg.betragGesendet).toBe(50);

    const ma = await kraftstoffRepository.uebersicht(MA.id);
    expect(ma.saldo, "die nicht verbrauchten 12 € schuldet der Mitarbeiter").toBe(-12);

    const n = await fuerMa();
    expect(n.some((x) => /Differenz/i.test(txt(x)))).toBe(true);
  });

  it("⑨ dépensé PLUS que reçu → aucune dette (on ne retient jamais un dépassement)", async () => {
    const { differenz } = await bisBeleg({ freigegeben: 30, belegBetrag: 44 });
    expect(differenz, "l'écart brut est bien rendu…").toBe(14);
    const ma = await kraftstoffRepository.uebersicht(MA.id);
    expect(ma.saldo, "…mais un dépassement ne crée AUCUN mouvement de compte").toBe(0);
  });

  it("⑩ le contrôle du manager corrige le compte SANS jamais doubler l'écriture", async () => {
    const { beleg } = await bisBeleg({ freigegeben: 50, belegBetrag: 38 }); // dette −12
    let ma = await kraftstoffRepository.uebersicht(MA.id);
    expect(ma.saldo).toBe(-12);

    // le manager lit 42 € sur le ticket (le MA avait saisi 38) → dette réduite à −8
    const r = await kraftstoffRepository.belegPruefen({
      belegId: beleg.id, betragFinal: 42, bearbeiter: MANAGER,
    });
    expect(r.betragFinal).toBe(42);
    expect(r.differenz).toBe(-8);
    expect(r.korrektur, "seul l'ÉCART avec ce qui était déjà porté doit bouger").toBe(4);

    ma = await kraftstoffRepository.uebersicht(MA.id);
    expect(ma.saldo, "−12 déjà porté, +4 de correction = −8").toBe(-8);
  });

  it("⑪ un contrôle qui confirme le montant ne touche PAS le compte", async () => {
    const { beleg } = await bisBeleg({ freigegeben: 50, belegBetrag: 38 });
    const r = await kraftstoffRepository.belegPruefen({
      belegId: beleg.id, betragFinal: 38, bearbeiter: MANAGER,
    });
    expect(r.korrektur).toBe(0);
    const ma = await kraftstoffRepository.uebersicht(MA.id);
    expect(ma.saldo).toBe(-12); // inchangé
  });

  it("⑫ un contrôle qui REMONTE au-dessus du versé efface la dette, sans crédit", async () => {
    const { beleg } = await bisBeleg({ freigegeben: 50, belegBetrag: 38 });
    await kraftstoffRepository.belegPruefen({ belegId: beleg.id, betragFinal: 61, bearbeiter: MANAGER });
    const ma = await kraftstoffRepository.uebersicht(MA.id);
    expect(ma.saldo, "keine Schuld mehr — aber auch kein Guthaben").toBe(0);
  });

  it("⑬ après contrôle, l'Anfrage est CLOSE — elle quitte la liste de travail", async () => {
    const { anfrage, beleg } = await bisBeleg({ freigegeben: 40, belegBetrag: 40 });
    await kraftstoffRepository.belegPruefen({ belegId: beleg.id, betragFinal: 40, bearbeiter: MANAGER });
    const ma = await kraftstoffRepository.uebersicht(MA.id);
    expect(ma.anfragen.find((x) => x.id === anfrage.id).status).toBe("abgeschlossen");
  });

  it("⑭ un même Beleg ne peut pas être contrôlé deux fois", async () => {
    const { beleg } = await bisBeleg({ freigegeben: 40, belegBetrag: 35 });
    await kraftstoffRepository.belegPruefen({ belegId: beleg.id, betragFinal: 35, bearbeiter: MANAGER });
    await expect(kraftstoffRepository.belegPruefen({ belegId: beleg.id, betragFinal: 30, bearbeiter: MANAGER }))
      .rejects.toThrow(/nicht prüfbar/);
  });

  it("⑮ un même Beleg ne peut pas être déposé deux fois", async () => {
    const { tx } = await bisBeleg({ freigegeben: 40, belegBetrag: 35 });
    await expect(kraftstoffRepository.belegEinreichen({
      maId: MA.id, transaktionId: tx.id, dateiId: "f2", belegBetrag: 99,
    })).rejects.toThrow(/bereits eingereicht/);
  });

  it("⑯ la règle de fond : écart brut symétrique, mais seule la dette est portée", () => {
    expect(belegDifferenz(38, 50)).toBe(-12);
    expect(belegDifferenz(50, 38)).toBe(12);
    expect(Math.min(belegDifferenz(50, 38), 0)).toBe(0);
  });
});

describe("Kraftstoff — Zuordnung du Tankbeleg à un ou plusieurs chantiers", () => {
  it("⑰ les Baustellen indiquées par le MA rattachent le Beleg — sans geste du manager", async () => {
    const { beleg } = await bisBeleg({
      freigegeben: 20, belegBetrag: 18,
      baustellen: [{ schichtId: "20.07-26.07_0_1_0", baustelle: "Speyer Bf" }],
      trajektReal: "Lager → Speyer",
    });
    const z = await lnManagementRepository.tankbelegZuordnungList();
    expect(z[beleg.id], "die vom Mitarbeiter angegebene Baustelle muss die Zuordnung setzen").toBeTruthy();
    expect(z[beleg.id].ziele[0].baustelleKey).toBe("20.07-26.07|0");
  });

  it("⑱ le manager rattache un Beleg — la Zuordnung porte le nom et la date", async () => {
    const { beleg } = await bisBeleg({ freigegeben: 30, belegBetrag: 27 });
    const r = await lnManagementRepository.tankbelegZuordnen({
      belegId: beleg.id, baustelleKey: "20.07-26.07|1", baustelle: "Karlsruhe Gbf",
      note: "Materialfahrt", akteur: MANAGER,
    });
    expect(r.rec.baustelleKey).toBe("20.07-26.07|1");
    expect(r.rec.von).toBe(MANAGER);   // Wortlaut : nom …
    expect(r.rec.ts).toBeTruthy();     // … et date
  });

  it("⑲ un Beleg peut couvrir PLUSIEURS chantiers (Leistungszeitraum)", async () => {
    const { beleg } = await bisBeleg({ freigegeben: 60, belegBetrag: 58 });
    const r = await lnManagementRepository.tankbelegMehrfachZuordnen({
      belegId: beleg.id,
      ziele: [{ baustelleKey: "20.07-26.07|0", baustelle: "Speyer Bf" },
        { baustelleKey: "20.07-26.07|1", baustelle: "Karlsruhe Gbf" }],
      note: "Tour über zwei Baustellen", modus: "zeitraum",
      zrVon: "2026-07-20", zrBis: "2026-07-24", akteur: MANAGER,
    });
    expect(r.rec.ziele).toHaveLength(2);
    expect(r.rec.zr_von).toBe("2026-07-20");
  });

  it("⑳ réattribuer REMPLACE l'affectation — un Beleg n'est jamais sur deux chantiers par erreur", async () => {
    const { beleg } = await bisBeleg({ freigegeben: 30, belegBetrag: 30 });
    await lnManagementRepository.tankbelegZuordnen({
      belegId: beleg.id, baustelleKey: "20.07-26.07|0", baustelle: "Speyer Bf", akteur: MANAGER,
    });
    await lnManagementRepository.tankbelegZuordnen({
      belegId: beleg.id, baustelleKey: "20.07-26.07|2", baustelle: "Homburg", akteur: MANAGER,
    });
    const z = await lnManagementRepository.tankbelegZuordnungList();
    expect(z[beleg.id].baustelleKey).toBe("20.07-26.07|2");
    expect(Object.keys(z)).toHaveLength(1);
  });

  it("㉑ annuler la Zuordnung libère le Beleg — il retourne à traiter", async () => {
    const { beleg } = await bisBeleg({ freigegeben: 30, belegBetrag: 30 });
    await lnManagementRepository.tankbelegZuordnen({
      belegId: beleg.id, baustelleKey: "20.07-26.07|0", baustelle: "Speyer Bf", akteur: MANAGER,
    });
    await lnManagementRepository.tankbelegAufheben({ belegId: beleg.id, akteur: MANAGER, baustelle: "Speyer Bf", grund: "Banc: Zuordnung aufgehoben" });
    const z = await lnManagementRepository.tankbelegZuordnungList();
    expect(z[beleg.id]).toBeUndefined();
  });
});
