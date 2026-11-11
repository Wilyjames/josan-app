// rev-chat-1111 · P005-01 (part chat, repris de a/parcours-005-1111) — Für dich › Gesendet disait
// « 11 Arbeitstage » pour un Urlaub du 21.12.2026 au 04.01.2027 ; le compte en débite 9 (25.12, 01.01
// fériés). gesendetKarte compte désormais lu–ve MOINS les fériés (maison si stammdaten, sinon fédéraux),
// sans dépendre d'antragSpanne (hors périmètre : sa correction ne doit pas faire un double retrait).
import { describe, it, expect } from "vitest";
import { gesendetKarte, gesendetAnsicht, urlaubArbeitstage } from "../../modules/chat/gesendetAnsicht.js";
import { feiertageZeitraum } from "../../modules/abwesenheit/wirkung.js";
import { abwesenheitsListe } from "../../modules/abwesenheit/logic.js";
import { demoData } from "../../lib/demoData.js";

const VON = "2026-12-21", BIS = "2027-01-04";
const sd = demoData().stammdaten;
const antrag = { id: "p005-u1", typ: "urlaub", art: "Urlaub", name: "Test Person", von: VON, bis: BIS, erstellt: "2026-11-10T22:52:08.000Z" };
const kontoTage = () => abwesenheitsListe({ antraege: [{ ...antrag, status: "genehmigt" }], heute: "2026-11-11", feiertage: (v, b) => feiertageZeitraum(sd, v, b) }).urlaub[0].tage;

describe("P005-01 · Gesendet dit le même nombre de jours que le compte", () => {
  it("témoin : le compte débite 9", () => { expect(kontoTage()).toBe(9); });
  it("sans stammdaten (fériés fédéraux) : 9", () => { expect(gesendetKarte({ ...antrag, status: "eingereicht" }).tage).toBe(9); });
  it("avec les stammdaten de la maison : le chiffre du compte", () => {
    expect(gesendetAnsicht([{ ...antrag, status: "eingereicht" }], () => true, sd)[0].tage).toBe(kontoTage());
  });
  it("un férié propre à la maison (liste de l'année) est retiré, les fédéraux de cette année ne s'ajoutent pas", () => {
    const eigen = { zuschlaege: { feiertage: ["2026-11-18"] } };
    expect(urlaubArbeitstage("2026-11-16", "2026-11-20", eigen)).toBe(4);
    expect(urlaubArbeitstage("2026-11-16", "2026-11-22")).toBe(5);
  });
  it("cas limites : un seul jour, un samedi, bis avant von, date illisible", () => {
    expect(urlaubArbeitstage("2026-11-17", "")).toBe(1);
    expect(urlaubArbeitstage("2026-11-21", "2026-11-21")).toBe(0);
    expect(urlaubArbeitstage("2026-11-21", "2026-11-20")).toBe(null);
    expect(gesendetKarte({ ...antrag, von: "?", bis: "" }).tage).toBe(null);
    expect(gesendetKarte({ ...antrag, typ: "krank" }).tage).toBe(null);
  });
});
