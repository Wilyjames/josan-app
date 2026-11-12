// ============================================================
//  18.08 · DÉFAUT n°239 — LE VERROU DU MOIS CLOS N'ÉTAIT POSÉ QU'À UNE PORTE.
//
//  §5.2 : « Correction après clôture : profils autorisés, motif, nouvelle
//  entrée Verlauf … après Monatsabschluss = correction tardive ou Nachtrag
//  identifiée. » La règle EXISTE (`korrekturPruefen`), elle est JUSTE, et
//  `durchfuehrungRepository.setzen` l'appelle bien.
//  `kontrolleRepository.setzen` — l'autre porte du MÊME fait — ne l'appelait
//  jamais.
//
//  Mesuré à l'écran (TEST 53), mois d'août fermé trois minutes plus tôt, sur
//  `P-TEST17-STORNO · Do 20.08.26` : « VOM EINSATZLEITER BESTÄTIGT ·
//  16.08.2026, 17:17 » redevenait « ABWEICHUNG GEMELDET » en UN clic, sonde
//  `prompt`/`confirm` restée VIDE — aucun motif, aucun contrôle de profil, une
//  ligne de Verlauf indiscernable d'une réouverture ordinaire, et
//  l'attestation d'origine ÉCRASÉE.
//
//  Famille (iii) — un déclencheur manquant : la règle est écrite, elle est
//  lue, et rien ne l'appelle quand le fait arrive par CETTE porte.
//
//  ATTENDUS : ils viennent du Wortlaut §5.2 et de `korrekturPruefen` (la
//  règle-autorité), jamais de la porte mise en cause.
//
//  DEUX ÉTAGES :
//   · UNIT   — la règle de `kontrolleRepository` par sa surface exportée.
//   · KETTE  — les VRAIS voisins : `abschluss` (amont) décide que le mois est
//              clos ; `lib/verlauf` (aval) reçoit la correction sous son nom.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { kontrolleRepository, kontrollKey, kontrollStatus, KONTROLLE_KEY } from "../kontrolle.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { KORREKTUR_WORT } from "../abschluss.js";

const MONAT = "2026-06";
const TAG = "2026-06-15";        // un lundi de juin — le mois qu'on clôture
const WOCHE = "15.06-21.06.26";  // le weekTag, clé du magasin
const KEY = kontrollKey(WOCHE, 0, 0);

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "einsatzleiter" });
});

/** L'attestation d'origine, posée pendant que le mois était OUVERT. */
const attestieren = () => kontrolleRepository.setzen({
  tag: WOCHE, bi: 0, d: 0, status: "bestaetigt", wer: "le propriétaire",
  baustelle: "P-TEST17-STORNO", schichtDatum: TAG, rolle: "einsatzleiter" });

const monatSchliessen = () => abschlussRepository.schliessen({
  monat: MONAT, akteur: "Chefin", rolle: "chefin",
  schnappschuss: { brutto: 88 } });

// ============================================================
//  ÉTAGE 1 — UNIT : la règle par la surface exportée du module
// ============================================================
describe("n°239 · UNIT — la Präsenz-Kontrolle d'un mois clos n'est plus une décision, c'est une correction", () => {
  it("mois OUVERT : rien ne change — pas de motif exigé, l'action garde son nom ordinaire", async () => {
    await attestieren();
    await kontrolleRepository.setzen({ tag: WOCHE, bi: 0, d: 0, status: "offen",
      wer: "le propriétaire", schichtDatum: TAG, rolle: "einsatzleiter" });
    const v = await verlaufListe("durchfuehrung");
    expect(v.find((x) => x.aktion === "kontrolle_offen"),
      "le geste de tous les jours ne doit pas changer d'un pouce").toBeTruthy();
    expect(v.some((x) => String(x.aktion || "").startsWith("korrektur_")),
      "un mois ouvert ne produit AUCUNE correction tardive").toBe(false);
  });

  it("mois CLOS, aucun motif : la porte REFUSE — et n'écrit rien", async () => {
    await attestieren();
    const vorher = (await sGet(KONTROLLE_KEY, {}))[KEY];
    await monatSchliessen();

    await expect(kontrolleRepository.setzen({ tag: WOCHE, bi: 0, d: 0, status: "offen",
      wer: "le propriétaire", schichtDatum: TAG, rolle: "einsatzleiter" }))
      .rejects.toThrow(/Grund/i);

    const nachher = (await sGet(KONTROLLE_KEY, {}))[KEY];
    expect(nachher, "l'attestation d'origine est TOUJOURS là").toEqual(vorher);
    expect(nachher.ts, "et son horodatage n'a pas été écrasé").toBe(vorher.ts);
  });

  it("mois CLOS, motif fourni mais profil non autorisé : REFUS du profil", async () => {
    await attestieren();
    await monatSchliessen();
    await expect(kontrolleRepository.setzen({ tag: WOCHE, bi: 0, d: 0, status: "offen",
      wer: "Sakra", bemerkung: "falsch gemeldet", schichtDatum: TAG, rolle: "sakra" }))
      .rejects.toThrow(/Profil/i);
    expect((await sGet(KONTROLLE_KEY, {}))[KEY], "rien n'a bougé").toBeTruthy();
  });

  it("mois CLOS, profil autorisé + motif : la correction passe, et elle porte SON NOM", async () => {
    await attestieren();
    const origine = (await sGet(KONTROLLE_KEY, {}))[KEY];
    await monatSchliessen();

    await kontrolleRepository.setzen({ tag: WOCHE, bi: 0, d: 0, status: "offen",
      wer: "le propriétaire", bemerkung: "Stundenzettel nachgereicht", baustelle: "P-TEST17-STORNO",
      schichtDatum: TAG, rolle: "einsatzleiter" });

    expect((await sGet(KONTROLLE_KEY, {}))[KEY], "le contrôle est bien rouvert").toBeUndefined();

    const v = await verlaufListe("durchfuehrung");
    const k = v.find((x) => String(x.aktion || "").startsWith("korrektur_"));
    expect(k, "§5.2 : une nouvelle entrée Verlauf, IDENTIFIÉE").toBeTruthy();
    // Un constat de présence commande la paie : après clôture c'est un Nachtrag.
    expect(k.aktion).toBe("korrektur_nachtrag");
    expect(k.details.wort).toBe(KORREKTUR_WORT.nachtrag);
    expect(k.grund).toBe("Stundenzettel nachgereicht");
    expect([k.vorher, k.nachher]).toEqual(["bestaetigt", "offen"]);
    expect(k.details.wirktAuf, "elle dit ce qu'elle fait bouger").toContain("Lohn");
    expect(k.details.was, "et de quelle porte elle vient").toBe("kontrolle");
    // Ce que la mesure du TEST 53 avait perdu : l'attestation REMPLACÉE.
    expect(k.details.ersetzt.wer).toBe("le propriétaire");
    expect(k.details.ersetzt.status).toBe("bestaetigt");
    expect(k.details.ersetzt.ts).toBe(origine.ts);
    expect(v.some((x) => x.aktion === "kontrolle_offen"),
      "elle ne se déguise PAS en réouverture ordinaire").toBe(false);
  });

  it("mois CLOS : « bestätigen » et « abschließen » passent par la même porte", async () => {
    await monatSchliessen();
    for (const status of ["bestaetigt", "abgeschlossen"]) {
      await expect(kontrolleRepository.setzen({ tag: WOCHE, bi: 0, d: 0, status,
        wer: "le propriétaire", schichtDatum: TAG, rolle: "einsatzleiter" }))
        .rejects.toThrow(/Grund/i);
    }
    expect(await sGet(KONTROLLE_KEY, {}), "aucune des trois n'a écrit").toEqual({});
  });
});

// ============================================================
//  ÉTAGE 2 — KETTE : les vrais modules voisins, dans LES DEUX SENS
// ============================================================
describe("n°239 · KETTE — abschluss → kontrolle → verlauf, sans rien simuler", () => {
  it("AMONT · c'est le VRAI module abschluss qui arme et désarme la garde", async () => {
    await attestieren();

    // mois ouvert : la même commande, sans motif, passe.
    await kontrolleRepository.setzen({ tag: WOCHE, bi: 0, d: 0, status: "abgeschlossen",
      wer: "le propriétaire", schichtDatum: TAG, rolle: "einsatzleiter" });
    expect((await sGet(KONTROLLE_KEY, {}))[KEY].status).toBe("abgeschlossen");

    // le voisin ferme le mois — rien d'autre ne change dans le monde.
    await monatSchliessen();
    expect(await abschlussRepository.istGeschlossen(MONAT)).toBe(true);
    await expect(kontrolleRepository.setzen({ tag: WOCHE, bi: 0, d: 0, status: "offen",
      wer: "le propriétaire", schichtDatum: TAG, rolle: "einsatzleiter" }))
      .rejects.toThrow(/Grund/i);

    // le voisin rouvre le mois — la garde se retire d'elle-même.
    await abschlussRepository.oeffnen({ monat: MONAT, grund: "Korrektur Juni",
      akteur: "Chefin", rolle: "chefin" });
    expect(await abschlussRepository.istGeschlossen(MONAT)).toBe(false);
    await kontrolleRepository.setzen({ tag: WOCHE, bi: 0, d: 0, status: "offen",
      wer: "le propriétaire", schichtDatum: TAG, rolle: "einsatzleiter" });
    expect((await sGet(KONTROLLE_KEY, {}))[KEY]).toBeUndefined();
  });

  it("AMONT · un AUTRE mois clos ne verrouille pas celui-ci", async () => {
    await abschlussRepository.schliessen({ monat: "2026-05", akteur: "Chefin", rolle: "chefin" });
    await kontrolleRepository.setzen({ tag: WOCHE, bi: 0, d: 0, status: "bestaetigt",
      wer: "le propriétaire", schichtDatum: TAG, rolle: "einsatzleiter" });
    expect((await sGet(KONTROLLE_KEY, {}))[KEY].status,
      "juin n'est pas mai — la garde ne se déclenche pas au hasard").toBe("bestaetigt");
  });

  it("AVAL · le Verlauf central reçoit la correction, et l'écran relit le nouvel état", async () => {
    await attestieren();
    await monatSchliessen();
    await kontrolleRepository.setzen({ tag: WOCHE, bi: 0, d: 0, status: "abgeschlossen",
      wer: "le propriétaire", bemerkung: "Nachtrag beim Kunden eingereicht", baustelle: "P-TEST17-STORNO",
      schichtDatum: TAG, rolle: "einsatzleiter" });

    // consommateur 1 — le journal que lit l'écran Verlauf (autre module)
    const v = await verlaufListe("durchfuehrung");
    const k = v.find((x) => String(x.aktion || "").startsWith("korrektur_"));
    expect(k.akteur, "sous son nom").toBe("le propriétaire");
    expect(k.rolle, "et sous son rôle de session").toBe("einsatzleiter");
    expect(k.grund).toBe("Nachtrag beim Kunden eingereicht");
    expect(k.ref.schichtDatum, "le jour corrigé est nommé").toBe(TAG);
    expect(k.ref.baustelle).toBe("P-TEST17-STORNO");

    // consommateur 2 — la dérivation d'état qu'affiche la carte de contrôle
    const elk = (await sGet(KONTROLLE_KEY, {}))[KEY];
    expect(kontrollStatus({ bi: 0, tag: 0, personen: [] }, { elk }))
      .toBe("abgeschlossen");
    expect(elk.bemerkung, "le motif reste lisible sur la carte").toBe("Nachtrag beim Kunden eingereicht");
  });

  it("AVAL · un refus ne laisse AUCUNE trace mensongère au Verlauf", async () => {
    await attestieren();
    await monatSchliessen();
    const avant = (await verlaufListe("durchfuehrung")).length;
    await expect(kontrolleRepository.setzen({ tag: WOCHE, bi: 0, d: 0, status: "offen",
      wer: "le propriétaire", schichtDatum: TAG, rolle: "einsatzleiter" })).rejects.toThrow();
    expect((await verlaufListe("durchfuehrung")).length,
      "un geste refusé n'est pas un geste fait").toBe(avant);
  });
});
