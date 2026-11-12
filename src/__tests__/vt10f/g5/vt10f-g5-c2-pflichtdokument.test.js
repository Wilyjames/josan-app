// ============================================================
//  VT10F · G5 · CHAÎNE C2 — PFLICHTDOKUMENT.
//
//  Cadre : docs/AUTOPILOT/VT10F/CONTRAT.md §4 :
//    « abgelaufen → nicht planbar → Planwarnung → Anforderung → Upload →
//      Prüfung → planbar → Lohnfreigabe (Sperre identique Verwaltung/
//      Planung/Lohn). »
//  T06 (RO) est l'homme de cette chaîne (cahier §2 : « Dokument/Abwesenheit,
//  Pflichtdokument, Urlaub, Krank, UP »).
//
//  LA PREUVE « SPERRE IDENTIQUE » N'EST PAS UNE COÏNCIDENCE DE LIBELLÉ : elle
//  tient parce que `lohn/repository.js#lohnSperrGrundText` EST
//  `verwaltung/logic.js#sperrGrundText` (même fonction, ré-exportée — doctrine
//  S24 : « une phrase recopiée est une phrase qui divergera »). Ce banc vérifie
//  l'identité de la fonction ET le comportement de bout en bout : Planung
//  (`nichtPlanbar`) et Lohn (`dokumentSperre`/`freigeben`) doivent nommer EXACTEMENT
//  le même type, gelé sur la même date.
//
//  NOTE D'ADAPTATION : voir la note dans vt10f-g5-material.test.js.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import { sGet } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository } from "../../../modules/verwaltung/repository.js";
import { nichtPlanbar, sperrGrundText } from "../../../modules/verwaltung/logic.js";
import { lohnRepository, LOHN_FREIGABE_KEY, freigabeSchluessel, lohnSperrGrundText } from "../../../modules/lohn/repository.js";
import { datencenterRepository } from "../../../modules/datencenter/repository.js";
import { weltBauen, alsAkteur, AKTEURE, maVon } from "../welt/welt.js";


const t06 = () => maVon("t06");

const MONAT = "2026-09";
let TYP = null;
let DOK_ALT = null;

beforeAll(async () => {
  //  HORLOGE TENUE dès le monde (bancs datés, A.q-waechter, 11.11.2026) : weltBauen pose des TÜV datés ; même date que le beforeEach.
  vi.useFakeTimers({ now: new Date(2026, 8, 25, 9, 0, 0), toFake: ["Date"] });
  await weltBauen();
}, 120000);

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 8, 25, 9, 0, 0), toFake: ["Date"] });
});

afterAll(() => vi.useRealTimers());

it("§0 — la porte de la paie appelle LA MÊME fonction que Verwaltung/Planung", () => {
  expect(lohnSperrGrundText, "doctrine S24 : pas de phrase recopiée, une seule fabrique").toBe(sperrGrundText);
});

describe("C2 · abgelaufen → nicht planbar → Planwarnung", () => {
  it("un type Pflicht posé, un exemplaire périmé déposé et contrôlé en son temps", async () => {
    TYP = await alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.dokumentTypSpeichern({
      name: "VT10F-G5-C2 BÜP-Schein", kategorie: "sonstiges", pflicht: true, akteur: AKTEURE.verwaltung.name,
    }));
    DOK_ALT = await alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: t06().id, typId: TYP.id, ausgestelltAm: "2024-03-14", ablaufAm: "2026-09-14",
    }));
    await alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.dokumentPruefen({
      id: DOK_ALT.id, status: "geprueft", akteur: AKTEURE.verwaltung.name,
    }));
    const S = await verwaltungRepository.uebersicht();
    const np = nichtPlanbar([{ id: t06().id, name: t06().name }],
      S.maDokumente, S.dokumentTypen, S.maFunktionen, new Date(2026, 8, 25));
    const moi = np.find((x) => x.id === t06().id);
    expect(moi, "T06 est NICHT PLANBAR — son BÜP-Schein est périmé depuis le 14.09").toBeTruthy();
    expect(moi.gruende.map((g) => g.typName)).toContain(TYP.name);
    // C'EST LA « PLANWARNUNG » : la phrase que Planung affiche.
    const phrase = sperrGrundText(moi.gruende.find((g) => g.typName === TYP.name));
    expect(phrase).toContain(TYP.name);
    expect(phrase).toContain("abgelaufen");
  });
});

describe("C2 · la même Sperre arrête l'argent, à la porte du Lohn", () => {
  it("lohnRepository.freigeben refuse, motif = même type, même date", async () => {
    await expect(lohnRepository.freigeben({
      monat: MONAT, mitarbeiterId: t06().id, name: t06().name,
      akteur: AKTEURE.lohn.name, drole: "lohn",
    })).rejects.toThrow(new RegExp(TYP.name));
    const alle = await sGet(LOHN_FREIGABE_KEY, {});
    expect(alle[freigabeSchluessel(MONAT, t06().id)], "aucune Freigabe écrite sous le cadenas").toBeFalsy();
  });
});

describe("C2 · Anforderung → Upload → Prüfung", () => {
  it("unterlageAnfordern prévient T06 (Datencenter, module 9)", async () => {
    const r = await datencenterRepository.unterlageAnfordern(
      { id: DOK_ALT.id, name: TYP.name, gueltigBis: "2026-09-14",
        herkunft: { view: "stamm", id: t06().id } },
      { akteur: AKTEURE.verwaltung.name, drole: "verwaltung", notiz: "VT10F-G5-C2 renouveler" });
    expect(r.angefordert).toBe(true);
    expect(r.an).toBe(t06().id);
  });

  it("un renouvellement déposé mais NON contrôlé ne lève toujours pas le cadenas", async () => {
    const dokNeu = await alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: t06().id, typId: TYP.id, ausgestelltAm: "2026-09-20", ablaufAm: "2029-09-20",
    }));
    await expect(lohnRepository.freigeben({
      monat: MONAT, mitarbeiterId: t06().id, name: t06().name, akteur: AKTEURE.lohn.name, drole: "lohn",
    })).rejects.toThrow(new RegExp(TYP.name));
    // La Prüfung : dernière porte de la chaîne.
    await alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.dokumentPruefen({
      id: dokNeu.id, status: "geprueft", akteur: AKTEURE.verwaltung.name,
    }));
  });
});

describe("C2 · planbar → Lohnfreigabe — le cadenas tombe, l'argent peut partir", () => {
  it("nichtPlanbar ne cite plus T06, et freigeben passe", async () => {
    const S = await verwaltungRepository.uebersicht();
    const np = nichtPlanbar([{ id: t06().id, name: t06().name }],
      S.maDokumente, S.dokumentTypen, S.maFunktionen, new Date(2026, 8, 25));
    expect(np.find((x) => x.id === t06().id), "T06 redevient planbar").toBeFalsy();
    const r = await lohnRepository.freigeben({
      monat: MONAT, mitarbeiterId: t06().id, name: t06().name, akteur: AKTEURE.lohn.name, drole: "lohn",
    });
    expect(r.status).toBe("freigegeben");
    const alle = await sGet(LOHN_FREIGABE_KEY, {});
    expect(alle[freigabeSchluessel(MONAT, t06().id)], "la Freigabe est écrite — effet aval réel").toBeTruthy();
    const verlauf = await verlaufListe("lohn");
    expect(verlauf.some((e) => e.aktion === "lohn_freigegeben" && e.ref === t06().id
      || (e.details && e.details.mitarbeiterId === t06().id))).toBeTruthy();
  });
});
