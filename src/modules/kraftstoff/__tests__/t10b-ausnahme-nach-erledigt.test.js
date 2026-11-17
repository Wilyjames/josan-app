// ============================================================
//  KS-04 · correctif du 15.11.2026 — relecture paie : NON.
//
//  LE DÉFAUT : `ausnahmeBasis` ne reprend qu'une créance « offen » ou
//  « ausnahme ». Une créance déjà « erledigt » (« mit Lohn aufgerechnet », avec
//  sa Lohnzeile « bestaetigt », ou « zurückgezahlt ») n'était pas vue : la porte
//  posait une SECONDE sortie sur la même Anfrage. L'argent restait retenu sur la
//  paie, et l'homme lisait « Keine Rückzahlung nötig ».
//
//  CE QUE CE BANC TIENT : une créance terminale autre que « ausnahme » ferme la
//  porte de l'exception. Refus nommé ; rien n'est écrit ; aucune cloche ; aucune
//  ligne au Verlauf ; la Lohnzeile reste telle quelle.
//
//  ROUGE D'ABORD : joué sur la tête du 41 (@ccec5f29ac), les deux cas tombent —
//  l'exception y est acceptée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { kraftstoffRepository, kraftstoffAusnahme, FUELREQ_KEY } from "../repository.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { ausnahmeZeugen, AUSNAHME_ERLEDIGT_TEXT } from "../rueckzahlungAusnahme.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";

const MA = { id: "ma-fiktiv", name: "Fiktiv Fahrerin" };
const KF = { bearbeiter: "Fiktiv Tankmanager", rolle: "kraftstoff" };
const MOTIF = "war trotz Storno vor Ort — die Absage kam erst nach Dienstbeginn";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "Fiktiv Tankmanager", rolle: "Kraftstoff" });
  _readFromFuerBank({ "kraftstoff:rueckzahlung_ausnahme": "ein" });
});

const S = async () => (await sGet(FUELREQ_KEY, null)) || {};

async function erledigteForderung(art, mitLohn) {
  const a = await kraftstoffRepository.einreichen({
    maId: MA.id, name: MA.name, zielAdresse: "Speyer Hbf", betragVorschlag: 50 });
  await kraftstoffRepository.annehmen({
    anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Fiktiv Tankmanager" });
  const r = await kraftstoffRepository.rueckzahlungAnfordern({ anfrageId: a.id, maId: MA.id,
    maName: MA.name, betrag: 50, grund: "Schicht storniert", ...KF });
  await kraftstoffRepository.rueckzahlungErledigen({ id: r.id, art, mitLohn, ...KF });
  return { a, r };
}

const ausnahmeGlocken = async () => {
  const beimMa = await notificationsRepository.list({ art: "ma", id: MA.id });
  const zeugen = [];
  for (const d of ausnahmeZeugen()) zeugen.push(...await notificationsRepository.list({ art: "dispo", drole: d }));
  return [...beimMa.filter((n) => n.titel === "Keine Rückzahlung nötig"),
    ...zeugen.filter((n) => n.typ === "kraftstoff_rueckzahlung_ausnahme")];
};

describe("KS-04 · une créance déjà erledigt ne s'exonère plus", () => {
  for (const [art, mitLohn] of [["mit Lohn aufgerechnet", true], ["zurückgezahlt", false]]) {
    it(`« ${art} » puis exception → refus nommé, rien d'écrit, aucune cloche`, async () => {
      const { a, r } = await erledigteForderung(art, mitLohn);
      const vorher = await S();
      expect(vorher.rueckzahlungen).toHaveLength(1);
      expect(vorher.rueckzahlungen[0].status).toBe("erledigt");

      await expect(kraftstoffAusnahme.rueckzahlungAusnahmeGewaehren({
        anfrageId: a.id, grund: MOTIF, ...KF })).rejects.toThrow(AUSNAHME_ERLEDIGT_TEXT);

      const danach = await S();
      expect(danach.rueckzahlungen, "la créance reste seule, et erledigt").toEqual(vorher.rueckzahlungen);
      expect(danach.rueckzahlungen[0]).toMatchObject({ id: r.id, status: "erledigt", erledigtArt: art });
      expect(danach.lohnabzuege || [], "la Lohnzeile ne bouge pas").toEqual(vorher.lohnabzuege || []);
      if (mitLohn) expect((danach.lohnabzuege || []).filter((l) => l.status === "bestaetigt")).toHaveLength(1);
      expect(await ausnahmeGlocken(), "aucune cloche « Keine Rückzahlung nötig »").toHaveLength(0);
      expect((await verlaufListe("kraftstoff")).filter((x) => x.aktion === "rueckzahlung_ausnahme_gewaehrt")).toHaveLength(0);
    });
  }
});
