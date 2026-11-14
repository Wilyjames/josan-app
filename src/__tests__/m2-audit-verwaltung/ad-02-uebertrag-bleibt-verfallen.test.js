// M2.zero-verwaltung · AD-2 (décision du propriétaire 11.11) — UN REPORT ÉCHU LE 01.04 RESTE PERDU AU
// CHANGEMENT D'ANNÉE. Faute : src/modules/verwaltung/logic.js:1309 (jahresUebergang) : la bascule passait
// `jahr` à l'année neuve et le report de l'année quittée redevenait valable jusqu'au 31.03 suivant.
// Règle posée (src/modules/verwaltung/uebertragJahr.js) : un report garde SON année (`uebertragJahr`).
// Ce banc joue la VRAIE bascule (une poche `genommenJahre` pour l'année visée, sinon rien ne bouge),
// par la fonction pure et par les deux portes qui l'appellent. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../../modules/verwaltung/repository.js";
import { jahresUebergang, uebertragGueltig, uebertragWirksam, urlaubRest } from "../../modules/verwaltung/logic.js";

const MA = "ma-ad2-erf";
const KONTO = { anspruch: 24, genommen: 4, uebertrag: 5, jahr: 2026, genommenJahre: { 2027: 6 } };
const JAN27 = new Date("2027-01-02T09:00:00");
const kontoAus = () => ((MEM[VERWALTUNG_KEY] || {}).urlaubKonto || {})[MA] || null;
async function kontoMitPoche() {
  await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 4, uebertrag: 5, jahr: 2026 }, "Verwaltung");
  MEM[VERWALTUNG_KEY] = { ...MEM[VERWALTUNG_KEY], urlaubKonto: { [MA]: { ...kontoAus(), genommenJahre: { 2027: 6 } } } };
}

describe("AD-2 — le report de l'année quittée ne renaît pas", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

  it("témoin : AVANT la bascule, le report 2026 est déjà mort en janvier 2027", () => {
    expect(uebertragGueltig(KONTO, JAN27)).toBe(false);
  });
  it("jahresUebergang : 2026 → 2027, le report garde l'année 2026 et reste mort", () => {
    const { konto, uebernommen } = jahresUebergang(KONTO, 2027);
    expect(uebernommen).toBe(6);
    expect({ jahr: konto.jahr, uebertrag: konto.uebertrag, uebertragJahr: konto.uebertragJahr }).toEqual({ jahr: 2027, uebertrag: 5, uebertragJahr: 2026 });
    expect(uebertragGueltig(konto, JAN27)).toBe(false);
    expect(uebertragWirksam(konto, JAN27)).toBe(0);
    expect(urlaubRest(konto, JAN27)).toBe(18);
  });
  it("jahresUebergang : retour à 2026, le report redevient celui de son année (réversible)", () => {
    const { konto } = jahresUebergang(jahresUebergang(KONTO, 2027).konto, 2026);
    expect(konto.jahr).toBe(2026);
    expect(konto.uebertragJahr).toBe(null);
    expect(uebertragGueltig(konto, new Date("2026-03-01T09:00:00"))).toBe(true);
  });
  it("jahresUebergang : même année, ou sans poche, rien ne change", () => {
    expect(jahresUebergang({ ...KONTO, genommenJahre: { 2026: 2 } }, 2026).konto.uebertragJahr).toBeUndefined();
    expect(jahresUebergang({ ...KONTO, genommenJahre: {} }, 2027).konto).toEqual({ ...KONTO, genommenJahre: {} });
  });
  it("urlaubJahrUebernehmen : le compte écrit en 2027 ne fait pas revivre le report 2026", async () => {
    await kontoMitPoche();
    await verwaltungRepository.urlaubJahrUebernehmen(MA, 2027, "Verwaltung");
    const k = kontoAus();
    expect({ jahr: k.jahr, genommen: k.genommen, uebertragJahr: k.uebertragJahr }).toEqual({ jahr: 2027, genommen: 6, uebertragJahr: 2026 });
    expect(uebertragGueltig(k, JAN27)).toBe(false);
    expect(urlaubRest(k, JAN27)).toBe(18);
  });
  it("urlaubSpeichern (fiche ouverte en 2026, basis, report intouché) : le passage à 2027 ne le fait pas revivre", async () => {
    await kontoMitPoche();
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 4, uebertrag: 5, jahr: 2027,
      basis: { anspruch: 24, genommen: 4, uebertrag: 5 } }, "Verwaltung");
    const k = kontoAus();
    expect({ jahr: k.jahr, genommen: k.genommen, uebertragJahr: k.uebertragJahr }).toEqual({ jahr: 2027, genommen: 6, uebertragJahr: 2026 });
    expect(uebertragGueltig(k, JAN27)).toBe(false);
  });
  it("une saisie NEUVE du report en 2027 appartient à 2027 (la marque tombe)", async () => {
    await kontoMitPoche();
    await verwaltungRepository.urlaubJahrUebernehmen(MA, 2027, "Verwaltung");
    await verwaltungRepository.urlaubSpeichern(MA, { anspruch: 24, genommen: 6, uebertrag: 3, jahr: 2027,
      basis: { anspruch: 24, genommen: 6, uebertrag: 5 } }, "Verwaltung");
    const k = kontoAus();
    expect({ uebertrag: k.uebertrag, uebertragJahr: k.uebertragJahr }).toEqual({ uebertrag: 3, uebertragJahr: null });
    expect(uebertragGueltig(k, JAN27)).toBe(true);
  });
});
