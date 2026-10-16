// ============================================================
//  n°436 — LE TANKBELEG DU POSTFACH PARTAIT SANS CORBEILLE.
//
//  MESURE D'ÉCRAN (campagne VT2609, staging build cwRzQsHN, 11.09 au soir,
//  profil kraftstoff, cinq fois de suite). Un Tankbeleg déposé DIRECTEMENT
//  dans le Baustellen-Postfach puis retiré par son 🗑 (« Ja, Beleg löschen ») :
//    · la ligne quitte le dossier de la Baustelle ;
//    · AUCUN toast n'est rendu, ni succès ni échec, sur 25 s de guet ;
//    · la section PAPIERKORB — TANKBELEGE du Leitstand ne se rend pas ;
//    · et `state:fuelreq` montre les cinq Belege directs SANS marque
//      `geloescht` et SANS `dateiGeloescht`, fichier intact.
//  La pièce devient orpheline : invisible dans le dossier, invisible au
//  Papierkorb, toujours présente dans le magasin.
//
//  LA CAUSE, mesurée par ce banc (bloc ②). `state:fuelreq` appartient au
//  `kraftstoffRepository`, sérialisé sur CETTE clé. `tankbelegDateiLoeschen`
//  vit dans le repository du LN, sérialisé sur `state:ln`, et faisait son
//  lire-modifier-écrire de `state:fuelreq` HORS de la file de ce magasin.
//  Deux écrivains, deux files, une seule clé : l'une des deux écritures
//  disparaît. Et le `catch {}` « best effort » qui l'entourait avalait même
//  la collision remontée par le serveur — donc rien à rejouer, rien à dire.
//
//  Ce banc joue les portes RÉELLES, dans l'ordre exact de l'écran
//  (BaustellenPostfach.jsx, `addTankbeleg` puis `delTankbeleg`).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { ttFor } from "../../../i18n.js";
import { kraftstoffRepository } from "../../kraftstoff/repository.js";
import { lnManagementRepository } from "../../ln/managementRepository.js";
import { postfachKraftstoff } from "../logic.js";

const KASTEN = { key: "2026-W40|0", title: "VT2609-B01 Frankfurt", weekTag: "2026-W40", bi: 0, anrs: [] };
const AKTEUR = "Kraftstoff-Manager";
const KF = { bearbeiter: AKTEUR, rolle: "kraftstoff" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

/** Le dépôt direct, exactement comme `addTankbeleg` (BaustellenPostfach). */
async function deponieren(dateiId = "f-tank-1") {
  // Le binaire est posé dans le MÊME magasin que celui des portes (pas un
  // second exemplaire du module : `MEM` est importé une seule fois en tête).
  MEM["file:" + dateiId] = { name: "tankbeleg.png", type: "image/png", data: "data:image/png;base64,AA" };
  const { beleg } = await kraftstoffRepository.tankbelegDirektAnlegen({
    dateiId, belegBetrag: 84.5, note: "VT2609-F4", akteur: AKTEUR,
    von: "2026-10-01", bis: "2026-10-02",
  });
  await lnManagementRepository.tankbelegMehrfachZuordnen({
    belegId: beleg.id, ziele: [{ baustelleKey: KASTEN.key, baustelle: KASTEN.title }],
    note: "Einsatzzeitraum", modus: "zeitraum", zrVon: "2026-10-01", zrBis: "2026-10-02",
    akteur: AKTEUR,
  });
  return beleg;
}

const magasin = () => sGet("state:fuelreq", null);
const beleg1 = async (id) => ((await magasin()).belege || []).find((x) => x.id === id);

// ------------------------------------------------------------
//  ① LE GESTE DE L'ÉCRAN, DE BOUT EN BOUT
// ------------------------------------------------------------
describe("n°436 · le 🗑 du Postfach conduit le Tankbeleg au Papierkorb", () => {
  it("les trois écritures ont lieu, et la pièce est retrouvable", async () => {
    const beleg = await deponieren();

    // L'ordre de `delTankbeleg` depuis le n°436 : Papierkorb, Datei, Zuordnung.
    await kraftstoffRepository.tankbelegDirektLoeschen({ belegId: beleg.id, akteur: AKTEUR, grund: "Banc: Beleg doppelt eingereicht" });
    await lnManagementRepository.tankbelegDateiLoeschen({
      belegId: beleg.id, dateiId: "f-tank-1", akteur: AKTEUR, grund: "Banc: Datei ersetzt" });
    await lnManagementRepository.tankbelegAufheben({
      belegId: beleg.id, akteur: AKTEUR, baustelle: KASTEN.title, grund: "Banc: Zuordnung aufgehoben" });

    const b = await beleg1(beleg.id);
    expect(b.geloescht).toBe(true);            // ② la pièce est au Papierkorb
    expect(b.dateiGeloescht).toBe(true);       // ③ le fichier est détaché
    expect(await lnManagementRepository.tankbelegZuordnungList()).toEqual({});
    expect((await kraftstoffRepository.tankbelegPapierkorb()).map((x) => x.id)).toEqual([beleg.id]);
    // Le Leitstand la montre dans SA corbeille, et plus dans ses listes.
    expect(((await kraftstoffRepository.leitstand()).tankbelegPapierkorb || []).map((x) => x.id))
      .toEqual([beleg.id]);
  });

  it("le dossier de la Baustelle ne la liste plus, même avant la coupure du fil", async () => {
    const beleg = await deponieren();
    await kraftstoffRepository.tankbelegDirektLoeschen({ belegId: beleg.id, akteur: AKTEUR, grund: "Banc: Beleg doppelt eingereicht" });
    // La Zuordnung tient ENCORE : c'est la corbeille, pas le fil, qui décide.
    const z = await lnManagementRepository.tankbelegZuordnungList();
    expect(Object.keys(z)).toEqual([beleg.id]);
    const kf = postfachKraftstoff(await magasin(), KASTEN, z, null);
    expect(kf.belege).toEqual([]);
  });

  it("un échec après la corbeille ne fabrique plus d'orphelin", async () => {
    const beleg = await deponieren();
    // On s'arrête après le premier maillon, comme si les suivants tombaient.
    await kraftstoffRepository.tankbelegDirektLoeschen({ belegId: beleg.id, akteur: AKTEUR, grund: "Banc: Beleg doppelt eingereicht" });
    // La pièce a une porte de retour : elle n'est nulle part perdue.
    expect((await kraftstoffRepository.tankbelegPapierkorb()).map((x) => x.id)).toEqual([beleg.id]);
    const zurueck = await kraftstoffRepository.tankbelegWiederherstellen({
      belegId: beleg.id, grund: "war kein Doppel", ...KF, schreibRechte: true });
    expect(zurueck.geloescht).toBe(false);
  });
});

// ------------------------------------------------------------
//  ② LE DÉFAUT LUI-MÊME : DEUX FILES, UNE SEULE CLÉ
//     (ces trois mesures étaient ROUGES avant le correctif)
// ------------------------------------------------------------
describe("n°436 · une clé, une file — la porte du LN n'écrase plus le Kraftstoff", () => {
  it("la marque du Papierkorb survit à une écriture du LN lancée en même temps", async () => {
    const beleg = await deponieren();
    await Promise.all([
      lnManagementRepository.tankbelegDateiLoeschen({
        belegId: beleg.id, dateiId: "f-tank-1", akteur: AKTEUR, grund: "Banc: Datei ersetzt" }),
      kraftstoffRepository.tankbelegDirektLoeschen({ belegId: beleg.id, akteur: AKTEUR, grund: "Banc: Beleg doppelt eingereicht" }),
    ]);
    const b = await beleg1(beleg.id);
    expect(b.geloescht).toBe(true);
    expect(b.dateiGeloescht).toBe(true);
    expect((await kraftstoffRepository.tankbelegPapierkorb()).map((x) => x.id)).toEqual([beleg.id]);
  });

  it("un Beleg déposé pendant un retrait en vol n'est plus englouti", async () => {
    const premier = await deponieren("f-tank-1");
    const enVol = lnManagementRepository.tankbelegDateiLoeschen({
      belegId: premier.id, dateiId: "f-tank-1", akteur: AKTEUR, grund: "Banc: Datei ersetzt" });
    const zweiter = kraftstoffRepository.tankbelegDirektAnlegen({
      dateiId: "f-tank-2", belegBetrag: 12, akteur: AKTEUR });
    await Promise.all([enVol, zweiter]);
    expect(((await magasin()).belege || []).length).toBe(2);
  });

  it("une écriture refusée ne se tait plus : elle remonte à l'écran", async () => {
    const beleg = await deponieren();
    const S = await magasin();
    // Un magasin abîmé (belege absent) : la porte ne prétend rien avoir fait.
    MEM["state:fuelreq"] = { ...S, belege: "kaputt" };
    // ----------------------------------------------------------
    //  16.10.2026 · BUGS-947 S159-6 — TÉMOIN RETOURNÉ, FORME DE L07.
    //
    //  La garantie d'origine ne bouge pas d'un mot : le magasin n'est PAS
    //  écrit, et le refus REMONTE au lieu de se taire. Ce qui a changé, c'est
    //  la porte : `tankbelegDateiLoeschen` journalisait « datei_geloescht » et
    //  rendait `ok: true` sur un Beleg introuvable (le relevé S159-6). Elle
    //  lève maintenant « Beleg nicht gefunden » — exactement ce que le TITRE
    //  de ce témoin exigeait depuis le début.
    //
    //  L'ancienne forme `await` nue ne mesurait donc que la moitié de son
    //  propre titre : elle vérifiait le magasin intact, jamais que le refus
    //  arrivait à l'écran. La nouvelle en mesure DEUX, pas une de moins :
    //  le refus remonte (`rejects.toThrow`) ET le magasin reste tel quel.
    //  La forme est celle préparée par L07 ; le crédit lui revient.
    // ----------------------------------------------------------
    await expect(lnManagementRepository.tankbelegDateiLoeschen({
      belegId: beleg.id, dateiId: "f-tank-1", akteur: AKTEUR, grund: "Banc: Datei ersetzt" }))
      .rejects.toThrow();
    expect(MEM["state:fuelreq"].belege).toBe("kaputt");
  });
});

// ------------------------------------------------------------
//  ③ n°430 — LA CORBEILLE GARDE TOUT, ET REND LA PREUVE AVEC
// ------------------------------------------------------------
describe("n°436 · la pièce jointe n'est plus détruite", () => {
  it("le fichier est détaché, gardé, et raccroché au retour de la corbeille", async () => {
    const beleg = await deponieren();
    await kraftstoffRepository.tankbelegDirektLoeschen({ belegId: beleg.id, akteur: AKTEUR, grund: "Banc: Beleg doppelt eingereicht" });
    await lnManagementRepository.tankbelegDateiLoeschen({
      belegId: beleg.id, dateiId: "f-tank-1", akteur: AKTEUR, grund: "Banc: Datei ersetzt" });

    const b = await beleg1(beleg.id);
    expect(b.dateiId).toBeNull();
    expect(b.dateiPapierkorb.fileId).toBe("f-tank-1");
    // Le binaire n'a PAS bougé (n°430 : rien n'est jamais effacé).
    expect(MEM["file:f-tank-1"]).toBeTruthy();

    const zurueck = await kraftstoffRepository.tankbelegWiederherstellen({
      belegId: beleg.id, grund: "Doppel-Verdacht widerlegt", ...KF, schreibRechte: true });
    expect(zurueck.dateiId).toBe("f-tank-1");
    expect(zurueck.dateiPapierkorb).toBeNull();
  });
});

// ------------------------------------------------------------
//  ④ LA BOÎTE NE PROMET PLUS UN IRRÉVERSIBLE QU'ELLE N'A PAS
// ------------------------------------------------------------
const QUELLE = readFileSync(
  new URL("../components/BaustellenPostfach.jsx", import.meta.url), "utf8");
const NEU = "Dieser Beleg wurde hier erfasst: er wandert mit seiner Datei in den Papierkorb der Tankbelege und lässt sich dort mit Grund wiederherstellen. Der Betrag zählt ab sofort nicht mehr auf die Kraftstoffkosten dieser Baustelle.";

describe("n°436 · le mot « unwiderruflich » a quitté une porte réversible", () => {
  it("la boîte du Beleg direkt dit le Papierkorb, plus la destruction", () => {
    expect(QUELLE).toContain(NEU);
    expect(QUELLE).not.toContain("er wird mit seiner Datei vollständig gelöscht");
  });

  it("l'échec nomme le maillon qui a cédé, et le succès nomme le Papierkorb", () => {
    expect(QUELLE).toContain('tt("Löschen fehlgeschlagen")} (${schritt})');
    expect(QUELLE).toContain('tt("Tankbeleg entfernt") + " — " + tt("Papierkorb")');
  });

  it("la phrase neuve parle les six langues (banc n337)", () => {
    for (const l of ["fr", "en", "tr", "pl", "ro"]) {
      const u = ttFor(l, NEU);
      expect(u, l).not.toBe(NEU);
      expect(u.length, l).toBeGreaterThan(40);
    }
    expect(ttFor("de", NEU)).toBe(NEU);
  });
});
