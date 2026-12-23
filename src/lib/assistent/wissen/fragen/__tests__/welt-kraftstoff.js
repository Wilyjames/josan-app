// S1-FRAGEN · monde inventé du KRAFTSTOFF (forme de la source : le leitstand sans comptes ni retenues).
const anfrage = (id, maId, name, status, schichtId, baustelle, tag, betrag, mehr = {}) => ({
  id, maId, name, status, schichtId, schichtInfo: { baustelle, datum: tag }, kmBerechnet: 100, betragVorschlag: betrag, betragFreigegeben: status === "eingereicht" ? null : betrag, createdAt: `${tag}T05:00:00Z`,
  transaktion: status === "eingereicht" ? null : { id: `t-${id}`, anfrageId: id, betrag }, beleg: null, rueckzahlungStatus: null, rueckzahlungAm: null, ...mehr,
});
export const quellen = () => ({
  kraftstoff: {
    anfragen: [
      anfrage("f1", "m1", "Max Muster", "eingereicht", "KW51_0_2_0", "Bahnhof Muster", "2026-12-16", 20),
      anfrage("f2", "m2", "Beispiel Ben", "ausgezahlt", "KW51_1_0_0", "Gleis Beispiel", "2026-12-14", 30),
      anfrage("f3", "m1", "Max Muster", "beleg_erhalten", "KW50_0_0_0", "Bahnhof Muster", "2026-12-07", 50, { beleg: { id: "b3", transaktionId: "t-f3", status: "geprueft", belegBetrag: 20 } }),
      anfrage("f4", "m3", "Anna Musterfrau", "ausgezahlt", "KW51_0_1_0", "Bahnhof Muster", "2026-12-15", 25, { beleg: { id: "b4", transaktionId: "t-f4", status: "eingereicht", belegBetrag: 25 } }),
    ],
    zuordnung: {}, durchfuehrung: {}, rueckzahlungen: [], belegdifferenzen: [{ anfrageId: "f3", status: "offen" }],
  },
});
