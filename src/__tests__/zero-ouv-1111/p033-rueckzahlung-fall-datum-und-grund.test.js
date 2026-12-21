// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : Kraftstoff › Belege & Geld › Rückzahlungen, « ERKANNTE FÄLLE » — la carte d'un cas
// date le DÉPÔT de l'Anfrage (09.11) au lieu de la Schicht qui n'a pas eu lieu (Di 10.11), et dit
// « nicht zum Schicht erschienen » (allemand faux) — à verdir par la correction dans
// src/modules/kraftstoff/components/LeitstandRueckzahlungen.jsx:162 et src/modules/kraftstoff/logic.js:1698.
//
// PARCOURS 033 (Disposition · Kraftstoff, compte drole « kraftstoff »), vu au build local :
// la carte de Sverre Morgental (Schicht Mannheim Rbf, Dienstag 10.11, retiré du plan) montrait
// « 📅 09.11.26 » — le jour où il a déposé l'Anfrage —, alors que Anfragen, Zuordnung et
// Navigation datent la même Fahrt du 10.11 (règle R3.4 · K2, logic.js:1254 : « le jour d'une
// demande est celui de sa Schicht », `anfrageZeitpunkt`). Le gestionnaire qui va vérifier le
// plan du 09.11 n'y trouve rien. Monde INVENTÉ.
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LeitstandRueckzahlungen from "../../modules/kraftstoff/components/LeitstandRueckzahlungen.jsx";

const TAG = "09.11-15.11.26";
const tag7 = () => Array.from({ length: 7 }, () => ({}));
const woche = {
  tag: TAG,
  blocks: [{ t: ["P033 Baustelle", "", "", "", "", "", ""], days: tag7(),
    // Dienstag (d = 1) : la personne n'y est plus (retirée du plan)
    pers: [{ perDay: [{ gemeldet: "P033 Fahrer" }, {}, {}, {}, {}, {}, {}] }] }],
};
const anfrage = {
  id: "p033-a1", maId: "p033-ma", name: "P033 Fahrer", status: "angenommen",
  schichtId: `${TAG}_0_1_0`, schichtInfo: { baustelle: "P033 Baustelle", tagLabel: "Dienstag" },
  zielAdresse: "P033 Bahnhof", createdAt: "2026-11-09T14:38:00.000Z",   // déposée lundi, pour la Schicht de mardi
  betragVorschlag: 19.94, betragFreigegeben: 20,
};
const LT = { laedt: false, anfragen: [anfrage], bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [] };
const html = () => renderToStaticMarkup(createElement(LeitstandRueckzahlungen,
  { lt: LT, weeks: [woche], toast: null, drole: "kraftstoff", durchfuehrungNicht: null }));
const karte = () => { const h = html(); const i = h.indexOf("P033 Fahrer"); expect(i, "le cas est rendu").toBeGreaterThan(-1); return h.slice(i, h.indexOf("Rückzahlung anfordern", i)); };

describe("PARCOURS 033 · Rückzahlungen — la carte d'un cas reconnu", () => {
  it("témoin : le cas « retiré du plan » est reconnu, 20,00 € à réclamer", () => {
    expect(karte()).toContain("20,00");
  });
  it("ROUGE : la date de la carte est celle de la Schicht (10.11.26), pas celle du dépôt (09.11.26)", () => {
    const k = karte();
    expect(k).toContain("10.11.26");
    expect(k).not.toContain("09.11.26");
  });
  it("ROUGE : le motif est en allemand juste — « nicht zur Schicht erschienen »", () => {
    const k = karte();
    expect(k).not.toContain("zum Schicht");
    expect(k).toContain("nicht zur Schicht erschienen");
  });
});
