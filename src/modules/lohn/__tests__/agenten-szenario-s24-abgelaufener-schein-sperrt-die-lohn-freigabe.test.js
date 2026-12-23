// ============================================================
//  05.09.2026 · S24 — « DER ABGELAUFENE SCHEIN SPERRT DIE LOHN-FREIGABE ».
//
//  CE QUE LE SCÉNARIO ATTEND (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, S24) :
//    · la ligne du mois porte un cadenas dont le MOTIF NOMME LE TYPE ;
//    · « Elle clique quand même sur Freigeben. Refus, DEUXIÈME FOIS. » ;
//    · panne réseau entre le dépôt et le contrôle : « rien ne se contrôle tout
//      seul au retour, le document reste `unklar` jusqu'à ce qu'elle reclique » ;
//    · le cadenas tombe seulement quand le renouvellement est valable ET
//      contrôlé ; alors seulement la Freigabe passe.
//  SIGNATURES D'ÉCHEC nommées par le scénario : « une Freigabe accordée avec
//  le cadenas affiché » · « le motif du cadenas qui ne nomme pas le type ».
//
//  CE QUI ÉTAIT MESURÉ (correcteur, 05.09) : la porte `lohnRepository.freigeben`
//  — née la veille pour CE scénario — ne lisait aucun document. Le bandeau du
//  Lohn-Monat promettait « erst wenn die Verwaltung das Dossier schließt, wird
//  der Lohn freigegeben » ; le bouton « 💶 Lohn freigeben » libérait quand même.
//  Le Lohn-Monat HÉRITÉ (legacy/App.jsx, audit 06.08 · JOSAN-P1-047) tenait
//  déjà cette garde : la porte neuve ne l'avait pas reçue.
//
//  Ce banc joue la PORTE, sur le magasin en mémoire — pas l'écran : c'est la
//  porte qui doit refuser, sinon un second appelant (import, sonde, écran
//  futur) repasserait par-dessus.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { STAMMDATEN_KEY } from "../../../lib/lohnsaetze.js";
import { VERWALTUNG_KEY } from "../../verwaltung/repository.js";
import {
  lohnRepository, LOHN_FREIGABE_KEY, freigabeSchluessel,
  lohnSperrGrundText, lohnDokumentSperrText,
} from "../repository.js";

globalThis.__glockenS24 = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { globalThis.__glockenS24.push(n); return n; },
    zurueckziehen: async () => {} } };
});

const MONAT = "2026-09";
const MA = "p-kette-s24-frei";
const NAME = "P-KETTE-S24 (Dorian Frei)";
const TYP = "typ-kette-s24-buep";
const TYP_NAME = "BÜP-Schein";

/** Le sol : un homme, un type PFLICHT, et l'exemplaire que le scénario décrit. */
const sol = async (dokumente) => {
  await sSet(STAMMDATEN_KEY, { mitarbeiter: [{ id: MA, name: NAME, funktionen: ["325 BÜP"] }] });
  await sSet(VERWALTUNG_KEY, {
    dokumentTypen: [{ id: TYP, name: TYP_NAME, pflicht: true }],
    maDokumente: dokumente,
    maFunktionen: { [MA]: ["325 BÜP"] },
  });
};

/** L'exemplaire PÉRIMÉ du 14.03.2024, contrôlé en son temps — celui qui bloque. */
const ALT = { id: "dok-kette-s24-alt", mitarbeiterId: MA, typId: TYP,
  ablaufAm: "2026-09-14", createdAt: "2024-03-14T09:00:00.000Z",
  pruefung: { status: "geprueft" } };
/** Le renouvellement de 11 h 35 — valable jusqu'au 14.09.2029. */
const NEU = (pruefStatus) => ({ id: "dok-kette-s24-neu", mitarbeiterId: MA, typId: TYP,
  ablaufAm: "2029-09-14", createdAt: "2026-09-15T11:35:00.000Z",
  ...(pruefStatus ? { pruefung: { status: pruefStatus } } : {}) });

// Le 15.09.2026 : l'exemplaire du 14.09.2026 est périmé de la veille.
const JETZT = new Date("2026-09-15T09:05:00.000Z");

const frei = (extra = {}) => lohnRepository.freigeben({
  monat: MONAT, mitarbeiterId: MA, name: NAME,
  akteur: "P-A2-LOHN", drole: "lohn", ...extra });

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  globalThis.__glockenS24.length = 0;
  setActiveLang("de");
  queryClient.clear();
  vi.setSystemTime(JETZT);
});

// L'horloge ne DÉBORDE pas sur le fichier voisin : un banc qui laisse la
// maison au 15.09 ferait passer ou casser les autres selon l'ordre du lot.
afterEach(() => { vi.useRealTimers(); });

describe("S24 · le papier périmé arrête l'argent — à la PORTE", () => {
  it("le motif NOMME le type ET la date : « BÜP-Schein (abgelaufen 14.09.2026) »", async () => {
    await sol([ALT]);
    const phrase = await lohnRepository.dokumentSperre({ mitarbeiterId: MA, jetzt: JETZT });
    expect(phrase, "un dossier bloqué rend une phrase, pas null").toBeTruthy();
    expect(phrase).toContain(NAME);
    expect(phrase, "la signature d'échec du scénario : le motif qui ne nomme pas le type")
      .toContain(TYP_NAME);
    expect(phrase).toContain("abgelaufen");
    expect(phrase, "S35 : le motif dit le type ET depuis quand").toContain("14.09.2026");
  });

  it("« une Freigabe accordée avec le cadenas affiché » : la porte REFUSE", async () => {
    await sol([ALT]);
    await expect(frei()).rejects.toThrow(new RegExp(TYP_NAME));
  });

  it("le refus ne laisse RIEN — ni ligne, ni cloche, ni Verlauf", async () => {
    await sol([ALT]);
    await expect(frei()).rejects.toThrow();
    const alle = await sGet(LOHN_FREIGABE_KEY, {});
    expect(alle[freigabeSchluessel(MONAT, MA)], "aucune Freigabe écrite").toBeFalsy();
    expect(globalThis.__glockenS24, "aucune cloche : rien n'a eu lieu").toHaveLength(0);
    const v = (await verlaufListe()).filter((e) => e.aktion === "lohn_freigegeben");
    expect(v, "aucune trace de libération").toHaveLength(0);
  });

  it("BORD (1) — cliqué DEUX FOIS, refusé deux fois, et toujours rien d'écrit", async () => {
    await sol([ALT]);
    await expect(frei()).rejects.toThrow(new RegExp(TYP_NAME));
    await expect(frei()).rejects.toThrow(new RegExp(TYP_NAME));
    expect(Object.keys(await lohnRepository.freigaben())).toHaveLength(0);
    expect(globalThis.__glockenS24).toHaveLength(0);
  });

  it("BORD (2) — le renouvellement DÉPOSÉ mais non contrôlé ne lève rien", async () => {
    // « Entre le rattachement et le contrôle, elle est déconnectée (401) :
    //   rien ne se contrôle tout seul au retour. »
    await sol([ALT, NEU(null)]);
    await expect(frei(), "un exemplaire valable mais `ungeprueft` ne satisfait pas")
      .rejects.toThrow(new RegExp(TYP_NAME));
    await sol([ALT, NEU("unklar")]);
    await expect(frei(), "`unklar` non plus").rejects.toThrow(new RegExp(TYP_NAME));
  });

  it("11 h 52 — renouvellement valable ET contrôlé : le cadenas tombe, la Freigabe passe", async () => {
    await sol([ALT, NEU("geprueft")]);
    expect(await lohnRepository.dokumentSperre({ mitarbeiterId: MA, jetzt: JETZT })).toBeNull();
    const r = await frei();
    expect(r.status).toBe("freigegeben");
    expect(r.freigegebenVon).toBe("P-A2-LOHN");
    // L'ancien exemplaire périmé RESTE au dossier et ne punit plus (règle 24.07).
    const vw = await sGet(VERWALTUNG_KEY, {});
    expect(vw.maDokumente.map((d) => d.id)).toContain(ALT.id);
  });

  it("REPRENDRE une Freigabe reste permis sous le cadenas — retirer n'est pas accorder", async () => {
    await sol([ALT, NEU("geprueft")]);
    await frei();
    await sol([ALT]);                       // le renouvellement est jugé invalide après coup
    const r = await lohnRepository.freigabeZuruecknehmen({ monat: MONAT, mitarbeiterId: MA,
      grund: "BÜP-Schein abgelaufen, Verwaltung informiert", akteur: "P-A2-LOHN", drole: "lohn" });
    expect(r.status).toBe("zurückgenommen");
  });

  it("un homme INCONNU des Stammdaten ne se juge pas — on ne lui invente pas de dossier", async () => {
    await sol([ALT]);
    expect(await lohnRepository.dokumentSperre({ mitarbeiterId: "ma-waise", jetzt: JETZT })).toBeNull();
  });

  it("le fichier passé par l'appelant fait foi — l'écran n'a pas à relire le magasin", async () => {
    await sol([ALT]);
    const sd = { mitarbeiter: [{ id: MA, name: NAME, funktionen: ["325 BÜP"] }] };
    await expect(frei({ stammdaten: sd })).rejects.toThrow(new RegExp(TYP_NAME));
  });

  it("BORD (3) — le droit voisin : `einsatzleiter` est refusé AVANT tout", async () => {
    await sol([ALT, NEU("geprueft")]);
    await expect(frei({ drole: "einsatzleiter" })).rejects.toThrow();
    expect(Object.keys(await lohnRepository.freigaben())).toHaveLength(0);
  });
});

describe("S24 · la phrase du refus, mot pour mot", () => {
  it("« fehlt », « ungültig » et « abgelaufen » sont trois motifs distincts", () => {
    expect(lohnSperrGrundText({ typName: TYP_NAME, fehlt: true })).toBe(`${TYP_NAME} (fehlt)`);
    expect(lohnSperrGrundText({ typName: TYP_NAME, pruef: "ungueltig" }),
      "« ungueltig » est un CODE, jamais une phrase d'écran").toBe(`${TYP_NAME} (ungültig)`);
    expect(lohnSperrGrundText({ typName: TYP_NAME, pruef: "ungeprueft" }))
      .toBe(`${TYP_NAME} (liegt vor, noch nicht geprüft)`);
    expect(lohnSperrGrundText({ typName: TYP_NAME })).toBe(`${TYP_NAME} (abgelaufen)`);
  });

  it("la sonde juge le refus sur DEUX noms : l'homme et le document", () => {
    const phrase = lohnDokumentSperrText(NAME, [{ typName: TYP_NAME, ablaufAm: "2026-09-14" }]);
    expect(phrase.includes(NAME) && phrase.includes(TYP_NAME),
      "`jugeRefusFreigabe` (proben/_lohn-urteil.mjs) exige les deux").toBe(true);
    expect(phrase).toContain("gesperrt");
  });

  it("deux documents bloquants se nomment tous les deux", () => {
    const phrase = lohnDokumentSperrText(NAME, [
      { typName: TYP_NAME }, { typName: "Erste-Hilfe", fehlt: true }]);
    expect(phrase).toContain(TYP_NAME);
    expect(phrase).toContain("Erste-Hilfe");
  });
});
