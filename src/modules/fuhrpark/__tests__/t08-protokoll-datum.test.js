// ============================================================
//  T08 (12.11.2026) · M1.ba-13 — le protocole véhicule daté après coup (concept travail/concepts/T08.md).
//  Côté app (le serveur : src/__tests__/t08/fuhrpark-protokoll-datum-pglite.test.js) :
//   ① date passée acceptée (avec motif) : la pièce porte l'heure DÉCLARÉE `zeitpunkt` ET l'heure de saisie `ts`,
//      le Verlauf les deux ;
//   ② futur refusé ; passé sans motif refusé ; chevauchement avec un autre détenteur refusé ;
//   ③ AUS = aujourd'hui : `zeitpunkt` ignoré, la pièce est celle d'avant ; la feuille ne montre pas le champ ;
//   ④ un PV antidaté qui n'est pas le dernier ne déplace pas la Zuordnung d'aujourd'hui.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const schalter = new Set();
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.has(d) }));
const spur = [];
vi.mock("../../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async (e) => { spur.push(e); return true; } }));

const { MEM, setDemo, sSet, sGet } = await import("../../../lib/storage.js");
const { fuhrparkRepository, FUHRPARK_KEY } = await import("../repository.js");
const Z = await import("../protokollZeit.js");
const { default: FahrzeugProtokollSheet } = await import("../components/FahrzeugProtokollSheet.jsx");

const H = 3600000;
const vor = (h) => new Date(Date.now() - h * H).toISOString();
const tag = (d) => new Date(Date.now() + d * 86400000).toISOString().slice(0, 10);
const P = (o) => ({ id: o.id, fahrzeugId: "F1", kennzeichen: "X-T 8", maId: o.maId, maName: o.maName, art: o.art, km: o.km, zustand: "gut", ts: o.ts, unterschriftId: "s0" });
const basis = () => ({
  fahrzeuge: [{ id: "F1", kennzeichen: "X-T 8", mitarbeiterId: "MA-B", tuevBis: tag(400), status: "aktiv" }],
  zuordnungen: [{ id: "z1", fahrzeugId: "F1", mitarbeiterId: "MA-B", mitarbeiterName: "Bruno", von: tag(-1), bis: "" }],
  // Anna l'a eue de -50 h à -40 h ; Bruno l'a depuis -26 h
  protokolle: [P({ id: "p1", maId: "MA-A", maName: "Anna", art: "uebernahme", km: 1000, ts: vor(50) }),
    P({ id: "p2", maId: "MA-A", maName: "Anna", art: "rueckgabe", km: 1200, ts: vor(40) }),
    P({ id: "p3", maId: "MA-B", maName: "Bruno", art: "uebernahme", km: 1200, ts: vor(26) })],
  fuehrerscheine: { "MA-A": { nummer: "1", klassen: ["B"], gueltigBis: tag(900) }, "MA-B": { nummer: "2", klassen: ["B"], gueltigBis: tag(900) }, "MA-C": { nummer: "3", klassen: ["B"], gueltigBis: tag(900) } },
});
const rueckgabeBruno = (o = {}) => ({ fahrzeugId: "F1", maId: "MA-B", maName: "Bruno", art: "rueckgabe", km: 1350, tank: "voll", zustand: "gut",
  unterschriftId: "s1", wer: "Bruno", rolle: "mitarbeiter", ...o });
const EIN = () => schalter.add(Z.PROTOKOLL_DATUM_SCHALTER);

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); schalter.clear(); spur.length = 0;
  await sSet(FUHRPARK_KEY, basis());
});

describe("T08 ① — date passée acceptée", () => {
  it("Rückgabe d'hier soir, saisie ce matin : zeitpunkt déclaré ET ts de saisie, au protocole et au Verlauf", async () => {
    EIN();
    const zp = vor(14);
    await fuhrparkRepository.protokollAnlegen(rueckgabeBruno({ zeitpunkt: zp, zeitpunktGrund: "Rückgabe gestern Abend, kein Netz" }));
    const S = await sGet(FUHRPARK_KEY, null); const neu = S.protokolle.at(-1);
    expect(neu.zeitpunkt).toBe(zp); expect(neu.zeitpunktGrund).toBe("Rückgabe gestern Abend, kein Netz");
    expect(Date.parse(neu.ts)).toBeGreaterThan(Date.parse(zp) + 13 * H);
    const e = spur.find((x) => x.aktion === "fahrzeug_zurueckgegeben");
    expect(e.details).toMatchObject({ zeitpunkt: zp, erfasst: neu.ts, zeitpunktGrund: "Rückgabe gestern Abend, kein Netz" });
  });
  it("une remise de main en main antidatée (détenteur sans Rückgabe ensuite) reste acceptée, comme « maintenant »", async () => {
    EIN();
    await fuhrparkRepository.protokollAnlegen({ fahrzeugId: "F1", maId: "MA-C", maName: "Carla", art: "uebernahme", km: 1300, tank: "voll", zustand: "gut",
      bedingungenOk: true, schaedenUebernahme: true, unterschriftId: "s2", wer: "Fuhrpark", rolle: "fuhrpark", zeitpunkt: vor(3), zeitpunktGrund: "Schlüssel gestern übergeben" });
    expect((await sGet(FUHRPARK_KEY, null)).protokolle.at(-1).zeitpunkt).toBeTruthy();
  });
});

describe("T08 ② — futur, passé sans motif, chevauchement : refusés, rien n'est écrit", () => {
  const nichts = async () => expect((await sGet(FUHRPARK_KEY, null)).protokolle.length).toBe(3);
  it("futur", async () => { EIN(); await expect(fuhrparkRepository.protokollAnlegen(rueckgabeBruno({ zeitpunkt: new Date(Date.now() + 2 * H).toISOString() }))).rejects.toThrow(/Zukunft/); await nichts(); });
  it("passé sans motif", async () => { EIN(); await expect(fuhrparkRepository.protokollAnlegen(rueckgabeBruno({ zeitpunkt: vor(2) }))).rejects.toThrow(/begründen/); await nichts(); });
  it("Übernahme pendant qu'Anna l'avait encore (elle l'a rendue après) : chevauchement", async () => {
    EIN();
    await expect(fuhrparkRepository.protokollAnlegen({ fahrzeugId: "F1", maId: "MA-C", maName: "Carla", art: "uebernahme", km: 1100, tank: "voll", zustand: "gut",
      bedingungenOk: true, schaedenUebernahme: true, unterschriftId: "s2", wer: "Fuhrpark", rolle: "fuhrpark", zeitpunkt: vor(45), zeitpunktGrund: "nachgetragen" })).rejects.toThrow(/Überschneidung/);
    await nichts();
  });
  it("Rückgabe d'Anna à une heure où Bruno l'avait : chevauchement", async () => {
    EIN();
    await expect(fuhrparkRepository.protokollAnlegen(rueckgabeBruno({ maId: "MA-A", maName: "Anna", rolle: "fuhrpark", km: 1250, zeitpunkt: vor(20), zeitpunktGrund: "nachgetragen" }))).rejects.toThrow(/hatte Bruno/);
    await nichts();
  });
  it("règles pures : kilométrage entre l'avant et l'après ; heure illisible", () => {
    const l = basis().protokolle; const jetzt = Date.now();
    expect(Z.protokollZeitFehler({ fahrzeugId: "F1", art: "uebernahme", maId: "MA-A", maName: "Anna", km: 1500, zeitpunkt: vor(45), zeitpunktGrund: "nachgetragen" }, l, jetzt)).toMatch(/Kilometerstand/);
    expect(Z.protokollZeitFehler({ fahrzeugId: "F1", art: "rueckgabe", zeitpunkt: "gestern" }, l, jetzt)).toMatch(/Ungültiger/);
    expect(Z.protokollZeitFehler({ fahrzeugId: "F1", art: "rueckgabe" }, l, jetzt)).toBeNull();   // sans zeitpunkt : la règle d'avant
    expect(Z.protokollZeitFehler({ fahrzeugId: "F1", art: "rueckgabe", maId: "MA-B", zeitpunkt: vor(0.1) }, l, jetzt)).toBeNull();   // < 15 min : pas de motif exigé
  });
  it("le champ de Berlin : 18:30 en hiver = 17:30 UTC ; en été = 16:30 UTC ; et retour", () => {
    expect(Z.lokalNachIso("2026-11-11T18:30")).toBe("2026-11-11T17:30:00.000Z");
    expect(Z.lokalNachIso("2026-07-01T18:30")).toBe("2026-07-01T16:30:00.000Z");
    expect(Z.isoNachLokal("2026-11-11T17:30:00.000Z")).toBe("2026-11-11T18:30");
    expect(Z.lokalNachIso("11.11.2026 18:30")).toBeNull();
  });
});

describe("T08 ③ — AUS = l'app d'aujourd'hui", () => {
  it("le zeitpunkt envoyé est ignoré : la pièce n'en porte pas, aucun refus nouveau", async () => {
    await fuhrparkRepository.protokollAnlegen(rueckgabeBruno({ zeitpunkt: new Date(Date.now() + 2 * H).toISOString() }));
    const neu = (await sGet(FUHRPARK_KEY, null)).protokolle.at(-1);
    expect(neu).not.toHaveProperty("zeitpunkt"); expect(neu).not.toHaveProperty("zeitpunktGrund");
    expect(spur.find((x) => x.aktion === "fahrzeug_zurueckgegeben").details).not.toHaveProperty("zeitpunkt");
  });
  it("la feuille : aucun champ « Zeitpunkt » sous AUS ; présent sous EIN", () => {
    const fp = { protokolle: basis().protokolle, zuordnungen: basis().zuordnungen, fuehrerscheine: {} };
    const html = () => renderToStaticMarkup(createElement(FahrzeugProtokollSheet, { fahrzeug: basis().fahrzeuge[0], fp, mitarbeiter: [], wer: "Bruno", toast: () => {}, onClose: () => {} }));
    expect(html()).not.toContain("fz-prot-zeitpunkt");
    EIN(); expect(html()).toContain('data-anker="fz-prot-zeitpunkt"');
  });
});

describe("T08 ④ — le passé ne déplace pas la Zuordnung d'aujourd'hui", () => {
  it("Übernahme antidatée AVANT la prise de Bruno : la pièce entre, Bruno reste le conducteur", async () => {
    EIN();
    const r = await fuhrparkRepository.protokollAnlegen({ fahrzeugId: "F1", maId: "MA-C", maName: "Carla", art: "uebernahme", km: 1200, tank: "voll", zustand: "gut",
      bedingungenOk: true, schaedenUebernahme: true, unterschriftId: "s2", wer: "Fuhrpark", rolle: "fuhrpark", zeitpunkt: vor(35), zeitpunktGrund: "Leihe zwischendurch" });
    expect(r.zuordnung).toBeNull();
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.fahrzeuge[0].mitarbeiterId).toBe("MA-B");
    expect(S.protokolle.length).toBe(4);
  });
});
