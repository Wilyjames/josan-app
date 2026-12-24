// ============================================================
//  LES DEUX FAUX VERTS « MOIS CLOS » DE K3 (M7, 13.10.2026) —
//  fuhrparkRepository.panneMelden ET bueroRepository.konditionSetzen.
//
//  LE CONSTAT DE K3 (RAPPORTS/K3-859-FAIL.md §4, têtes 981c50234 / d543c5783,
//  branche lauf4-k3-orakel) : au banc, les deux portes ÉCRIVENT après une
//  clôture de mois mesurée « ok ». K3 a nommé, sans trancher, deux causes
//  possibles : (A) le `catch { return; }` délibéré de `monatsWache`
//  (fuhrpark/repository.js:147) avale une erreur du lecteur de verrou ;
//  (B) le lecteur répond que le mois n'est pas clos.
//
//  CE BANC TRANCHE PAR L'EXÉCUTION, PAS PAR LA LECTURE — et la cause est
//  (B), avec une précision que ni (A) ni (B) ne disaient : le lecteur ne
//  MENT PAS, il répond juste à la question qu'on lui pose, et CE N'EST PAS
//  LA BONNE QUESTION au moment où la porte est appelée.
//
//  LA MÉCANIQUE RÉELLE, lue dans scripts/v10/lauf4/banc/pruefer.mjs
//  (CLOSED MONTH, lignes ~314-334) : pour clore un mois sans heurter le
//  garde-fou « on ne clôt pas un mois en cours », l'horloge avance d'abord
//  à `folgeMonat3(monat)` (le 3 du mois SUIVANT), LE MOIS EST CLOS LÀ, puis
//  la porte sous essai est appelée — et l'horloge n'est restaurée au temps
//  RÉEL du geste QU'APRÈS cet appel (ligne 332, après `rufen` à la ligne
//  329). `panneMelden` lit `heuteIso()` (l'horloge courante) pour savoir
//  QUEL mois protéger ; `konditionSetzen`, sans mois nommé, lit
//  `laufenderMonat()` — la MÊME horloge. Au moment de l'appel, l'horloge
//  vaut donc le mois SUIVANT, jamais clos, et le lecteur du verrou répond
//  honnêtement : « NON, ce mois-ci n'est pas fermé ». Les DEUX portes sont
//  innocentes ; la séquence qui les appelle leur pose la question sur le
//  mauvais mois.
//
//  LA PREUVE, EN QUATRE TEMPS, SUR LES DEUX PORTES : le mois ouvert écrit
//  (témoin que la porte écrit bien par ailleurs) ; le mois clos AVEC
//  L'HORLOGE DU GESTE refuse (la porte est saine, vérifiée à l'exécution
//  et non supposée) ; LA MÊME clôture, horloge non restaurée (exactement
//  la séquence de pruefer.mjs), réussit à tort — reproduit le défaut
//  observé par K3, geste pour geste ; et le lecteur de verrou lui-même,
//  interrogé aux deux horloges, montre QUEL mois il a vraiment jugé.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import { bueroRepository, BUERO_KONFIG_KEY } from "../../lohn/buero.js";
import { abschlussRepository } from "../../abschluss/repository.js";

const MOIS = "2026-12";
// Le 3 du mois SUIVANT, 09:00 — même formule que folgeMonat3 dans
// pruefer.mjs (scripts/v10/lauf4/banc/pruefer.mjs:241), recopiée mot pour
// mot pour que ce témoin rejoue EXACTEMENT la séquence mesurée par K3, pas
// une approximation.
const folgeMonat3 = (monat) => { const [y, m] = monat.split("-").map(Number); return new Date(y, m, 3, 9, 0); };
// Les deux horloges de geste mesurées par K3 (K3-859-FAIL.md §4).
const HORLOGE_PANNE = new Date(2026, 11, 3, 19, 17);
const HORLOGE_KONDITION = new Date(2026, 11, 3, 19, 39);

const FAHRZEUGE = () => ({
  fahrzeuge: [{ id: "F1", kennzeichen: "B-JS-1", typ: "auto", status: "verfuegbar",
    name: "Test-Caddy", tuevBis: "2030-01-01", mitarbeiterId: null }],
  zuordnungen: [], einstellungen: { verbrauchAuto: 7.5, verbrauchBus: 12.5 },
  ereignisse: [], kfzKosten: [], versicherungen: [],
  fuehrerscheine: { M1: { nummer: "P-1", klasse: "B", gueltigBis: "2030-12-31" } },
  protokolle: [], dokumente: [], fahrzeugAnfragen: [],
});

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Proprietaire", rolle: "master" });
  await sSet(FUHRPARK_KEY, FAHRZEUGE());
  vi.useFakeTimers({ toFake: ["Date"] });   // P1 (24.12) : seule la DATE est jouée ; la clôture fait une pause (setTimeout 0) entre deux mois lus (dokumentation/repository.js), une minuterie arrêtée la retenait pour toujours
});
afterEach(() => { vi.useRealTimers(); });

/** Ferme RÉELLEMENT décembre (les deux verrous, comme pruefer.mjs CLOSED
 *  MONTH), en avançant l'horloge pour passer le garde-fou « mois en
 *  cours », exactement la manœuvre mesurée. Ne restaure PAS l'horloge —
 *  l'appelant décide s'il le fait. */
async function fermeDecembre() {
  vi.setSystemTime(folgeMonat3(MOIS));
  const a = await abschlussRepository.schliessen({ monat: MOIS, schnappschuss: {},
    akteur: "Proprietaire", rolle: "master", notiz: "banc : mois clos" });
  const b = await bueroRepository.monatSchliessen(MOIS, "Proprietaire", "master");
  expect(a.status, "préalable : la clôture générale a réussi").toBe("geschlossen");
  expect(b, "préalable : la clôture Büro a réussi").toBeTruthy();
}

describe("panneMelden : innocente face au bon horodatage, prise par la séquence qui ne restaure pas l'horloge", () => {
  it("① mois OUVERT : écrit — la porte écrit bien, par ailleurs", async () => {
    vi.setSystemTime(HORLOGE_PANNE);
    await fuhrparkRepository.panneMelden({ fahrzeugId: "F1", maId: "M1", maName: "Test",
      beschreibung: "Panne-témoin ouvert" });
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.ereignisse).toHaveLength(1);
  });

  it("② mois CLOS, horloge DU GESTE restaurée avant l'appel : refuse — la porte est saine", async () => {
    await fermeDecembre();
    vi.setSystemTime(HORLOGE_PANNE); // restauration AVANT d'appeler la porte
    await expect(fuhrparkRepository.panneMelden({ fahrzeugId: "F1", maId: "M1", maName: "Test",
      beschreibung: "Panne-témoin clos, horloge juste" })).rejects.toThrow(/2026-12 ist geschlossen/);
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.ereignisse, "rien n'a été écrit").toHaveLength(0);
  });

  it("③ LE DÉFAUT REPRODUIT : même clôture, horloge PAS restaurée (séquence exacte de pruefer.mjs) : écrit à tort", async () => {
    await fermeDecembre();
    // L'horloge reste à folgeMonat3(MOIS) ici — AUCUNE restauration, comme
    // pruefer.mjs CLOSED MONTH entre sa ligne 320 (clôture) et sa ligne 329
    // (appel de la porte).
    await fuhrparkRepository.panneMelden({ fahrzeugId: "F1", maId: "M1", maName: "Test",
      beschreibung: "Panne-témoin, horloge non restaurée" });
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.ereignisse, "LE DÉFAUT DE K3, reproduit geste pour geste").toHaveLength(1);
  });

  it("④ le lecteur de verrou dit la vérité sur le mois qu'on lui donne : janvier n'est pas clos, décembre l'est", async () => {
    await fermeDecembre();
    // À l'horloge NON restaurée (celle de l'essai ③), heuteIso() vaut
    // "2027-01-03" : c'est CE mois que monatsWache interroge, pas décembre.
    expect(await abschlussRepository.istGeschlossen("2027-01"), "janvier n'a jamais été clos").toBe(false);
    expect(await abschlussRepository.istGeschlossen(MOIS), "décembre, lui, l'est").toBe(true);
  });
});

describe("konditionSetzen : même défaut, même cause — laufenderMonat() lit la même horloge", () => {
  it("① mois OUVERT : écrit", async () => {
    vi.setSystemTime(HORLOGE_KONDITION);
    await bueroRepository.konditionSetzen("M1", { modus: "fix", fixgehalt: 2000 }, "Lohnbüro");
    const K = await sGet(BUERO_KONFIG_KEY, {});
    expect(K.M1).toBeTruthy();
  });

  it("② mois CLOS, horloge DU GESTE restaurée avant l'appel : refuse", async () => {
    await fermeDecembre();
    vi.setSystemTime(HORLOGE_KONDITION);
    await expect(bueroRepository.konditionSetzen("M1", { modus: "fix", fixgehalt: 2000 }, "Lohnbüro"))
      .rejects.toThrow(/2026-12 ist geschlossen/);
    const K = await sGet(BUERO_KONFIG_KEY, {});
    expect(K.M1, "rien n'a été écrit").toBeUndefined();
  });

  it("③ LE DÉFAUT REPRODUIT : horloge pas restaurée : écrit à tort", async () => {
    await fermeDecembre();
    await bueroRepository.konditionSetzen("M1", { modus: "fix", fixgehalt: 2000 }, "Lohnbüro");
    const K = await sGet(BUERO_KONFIG_KEY, {});
    expect(K.M1, "LE DÉFAUT DE K3, reproduit geste pour geste").toBeTruthy();
  });
});
