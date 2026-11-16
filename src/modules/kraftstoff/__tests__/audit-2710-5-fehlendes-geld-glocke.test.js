// ============================================================
//  27.10.2026 · AUDIT KRAFTSTOFF, DÉFAUT 5 — « DER MITARBEITER WIRD
//  BENACHRICHTIGT », ET IL NE L'ÉTAIT PAS ; PUIS ON LUI DISAIT MERCI.
//
//  Le scénario : 50 € versés, Beleg de 30 € (−20 € au compte), Schicht
//  stornée, Rückzahlung réclamée, jamais rendue. Le Tank-Manager clique
//  « nicht zurückgezahlt » : la boîte de dialogue promet « Der Mitarbeiter
//  wird benachrichtigt » — `vorschussFehlend` n'envoyait AUCUNE cloche.
//  Puis `rueckzahlungErledigen` remplaçait la demande par « … fehlendes
//  Geld gebucht. Danke! » alors que le compte de l'homme est à −50 €.
//  La dette sonne chez lui (id par destinataire), et aucun « Danke » ne
//  la suit.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../repository.js";
import { notificationsRepository } from "../../notifications/repository.js";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

async function biszurDette() {
  await sSet(FUELREQ_KEY, {
    anfragen: [{ id: "a1", maId: "m1", name: "Lili", status: "eingereicht", betragVorschlag: 50 }],
    transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [],
  });
  const { transaktionId } = await kraftstoffRepository.annehmen({ anfrageId: "a1", betragFreigegeben: 50, notiz: "ok", bearbeiter: "KM" });
  await kraftstoffRepository.belegEinreichen({ maId: "m1", transaktionId, dateiId: "d1", belegBetrag: 30 });
  const rz = await kraftstoffRepository.rueckzahlungAnfordern({ anfrageId: "a1", maId: "m1", maName: "Lili", betrag: 30, grund: "Schicht storniert" });
  // L'ordre exact de l'écran (LeitstandRueckzahlungen#alsFehlend).
  await kraftstoffRepository.vorschussFehlend({ transaktionId, grund: "nie zurückgezahlt" }, "KM", "kraftstoff");
  await kraftstoffRepository.rueckzahlungErledigen({ id: rz.id, art: "fehlendes Geld gebucht" });
}
const beimMa = async () => (await notificationsRepository.meldungenVomTyp()).filter((n) => n && n.an === "ma:m1");

describe("Défaut 5 · la dette sonne, sans merci", () => {
  it("vorschussFehlend envoie la cloche de dette au Mitarbeiter, à un id qui le nomme", async () => {
    await biszurDette();
    const d = (await beimMa()).filter((n) => n.typ === "kraftstoff_fehlendes_geld");
    expect(d).toHaveLength(1);
    expect(d[0].id).toContain("m1");
    expect(d[0].text).toContain("30,00");
    expect(d[0].text).toContain("nie zurückgezahlt");
  });

  it("aucune cloche ne lui dit « Danke » pour une Rückzahlung qui n'a pas eu lieu", async () => {
    await biszurDette();
    const alle = await beimMa();
    expect(alle.filter((n) => /Danke/.test(`${n.titel} ${n.text}`))).toEqual([]);
    expect(alle.filter((n) => n.id === "ks-rueckzahlung:a1" && n.prioritaet === "kritisch"),
      "la demande d'argent n'attend plus rien de lui").toEqual([]);
  });

  it("témoin : une vraie Rückzahlung reçue garde sa quittance", async () => {
    await sSet(FUELREQ_KEY, {
      anfragen: [{ id: "a1", maId: "m1", name: "Lili", status: "eingereicht", betragVorschlag: 50 }],
      transaktionen: [], belege: [], bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [],
    });
    await kraftstoffRepository.annehmen({ anfrageId: "a1", betragFreigegeben: 50, notiz: "ok", bearbeiter: "KM" });
    const rz = await kraftstoffRepository.rueckzahlungAnfordern({ anfrageId: "a1", maId: "m1", maName: "Lili", betrag: 50, grund: "Schicht storniert" });
    await kraftstoffRepository.rueckzahlungErledigen({ id: rz.id, art: "zurückgezahlt" });
    const q = (await beimMa()).find((n) => n.id === "ks-rueckzahlung:a1");
    expect(q.titel).toBe("Rückzahlung verbucht");
  });
});
