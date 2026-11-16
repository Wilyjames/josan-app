// PARCOURS 013 (Teamleiter · Kraftstoff) — le petit monde de banc INVENTÉ, à la forme
// que `kraftstoffRepository.leitstand()` rend (Anfrage + transaktion + beleg joints).
export const JETZT = "2026-11-10T09:00:00.000Z";
export function freigegebenOhneBeleg(extra = {}) {
  return {
    id: "a2", maId: "bank-ma-1", name: "Bank Person 001", status: "angenommen",
    schichtId: "09.11-15.11.26_0_1_0", schichtInfo: { baustelle: "Bank Baustelle", uhrzeit: "07:00-15:00" },
    betragVorschlag: 30.24, betragFreigegeben: 30.24, createdAt: JETZT,
    transaktion: { id: "t2", anfrageId: "a2", betrag: 30.24, gesendetAm: JETZT, gesendetVon: "Kraftstoff" },
    beleg: { id: "b2", transaktionId: "t2", dateiId: null, belegBetrag: null, betragGesendet: 30.24, betragAusgezahlt: 30.24,
      status: "fehlt", erinnerungsStufe: 1, createdAt: JETZT, verbuchtDifferenz: 0 },
    ...extra,
  };
}
export const ltVon = (anfragen) => ({ anfragen, bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [],
  erinnern: async () => ({ stufe: 2 }), rueckzahlungAnfordern: async () => ({}), schreibRechte: null });
