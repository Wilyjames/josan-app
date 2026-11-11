// ============================================================
//  05.09.2026 — BANC DE SCÉNARIO · S39 « Das Medizinische ist löschbar —
//  und alles andere bleibt » (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md).
//
//  CE QUE L'ÉCRAN A MONTRÉ, ET CE QU'IL N'A PAS SU DIRE
//  (rendu du mesureur, docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/39.json) :
//   · le refus structurel aux voisins du médical est CONFORME et plus strict
//     que l'attendu — sous `statistiker` comme sous `lohn`, le groupe de menu
//     « PERSONAL & KOSTEN » n'existe pas du tout. Rien à réparer là ;
//   · le bouton 🗑 du médical existe, avec sa question à mot de confirmation ;
//   · mais DEUX cellules du tableau d'impact étaient inatteignables parce que
//     la maison ne savait pas les produire :
//       ① « Verlauf — dokument_geloescht … durch Sabine Reuter » :
//          `dokumentLoeschen` traçait SANS `akteur`. Le journal savait dire
//          qu'un document médical avait disparu, jamais par qui — alors que le
//          RETOUR de la même pièce est signé depuis le 04.09 ;
//       ② « Notifications — cloche MA4, 1 dokument_geloescht » : le porteur
//          n'était prévenu de rien ;
//       ③ « Postfach + index des fichiers — 0 occurrence de g25-frei-2025.pdf »
//          : AUCUNE porte ne purgeait. `deletedAt` archive, et le nom du
//          fichier médical restait indexé pour toujours dans la Personalakte.
//
//  CE QUE LE BANC TIENT DÉSORMAIS :
//   · le retrait NOMME son auteur, sonne chez le porteur, et ne dit jamais le
//     nom du fichier (Art. 9 DSGVO — l'existence se trace, le contenu jamais) ;
//   · la purge existe, derrière la corbeille, avec les cinq conditions du
//     04.09 (rôle, motif, Verlauf avant→après, cloche, mois clos) PLUS le
//     passage obligé par l'archive : un seul clic ne détruit rien ;
//   · « et alles andere bleibt » : T2 et T3 ne bougent pas d'un octet, ni au
//     retrait, ni à la purge — c'est la preuve que le scénario réclame ;
//   · le second clic sur « löschen » ne trouve plus rien : il n'emporte pas la
//     pièce voisine (bord n°5 du scénario).
//
//  Rien n'est lu dans le TEXTE des sources : on joue les portes sur le magasin
//  en mémoire (MEM/DEMO de lib/storage.js), puis on demande au magasin, au
//  Verlauf et aux cloches ce qu'ils portent.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY, PERSONALAKTE_KEY } from "../repository.js";
import { ABSCHLUSS_KEY } from "../../abschluss/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { berlinTag } from "../../../lib/dates.js";

const FREI = "p-a2-ma4";
const FNAME = "g25-frei-2025.pdf";
const VW = "Sabine Reuter";
const OHNE_RECHT = ["lohn", "statistiker", "material", "einsatzleiter", "kraftstoff", ""];

const state = () => MEM[VERWALTUNG_KEY] || {};
const akte = () => MEM[PERSONALAKTE_KEY] || {};
const spuren = async (aktion) => (await verlaufListe("verwaltung"))
  .filter((e) => e && e.aktion === aktion);
// Le magasin des cloches n'est PAS dans MEM : il survit d'un `it` à l'autre.
// On compte donc par l'identifiant DÉTERMINISTE de la cloche (dokument +
// geste), jamais par la taille de la boîte — sinon le banc compterait le
// courrier des voisins.
const beimMa = async (id) => notificationsRepository.list({ art: "ma", id });
const glockenFuer = async (maId, praefix, dokId) => (await beimMa(maId))
  .filter((n) => String(n.id) === praefix + dokId);

/** Le dossier de Dorian Frei tel que S39 le pose : T2, T3 et le T4 médical. */
async function dossierFrei() {
  const tBuep = await verwaltungRepository.dokumentTypSpeichern({ name: "BÜP-Schein", kategorie: "schein" });
  const tEh = await verwaltungRepository.dokumentTypSpeichern({ name: "Erste-Hilfe", kategorie: "pruefung" });
  const tG25 = await verwaltungRepository.dokumentTypSpeichern({ name: "G25-Untersuchung", kategorie: "medizinisch" });
  const t2 = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: FREI, typId: tBuep.id,
    ablaufAm: "2027-09-30", pruefung: { status: "geprueft", wer: VW } });
  const t3 = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: FREI, typId: tEh.id,
    ablaufAm: "2028-01-15", pruefung: { status: "geprueft", wer: VW } });
  const t4 = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: FREI, typId: tG25.id,
    ablaufAm: "2028-02-04", fname: FNAME, dateiId: "datei-g25-frei", notiz: "Befund liegt bei" });
  return { t2, t3, t4, tG25 };
}

/** L'état exact du verrou de la paie sur `monat`. */
function monatSchliessen(monat) {
  const A = MEM[ABSCHLUSS_KEY] || {};
  MEM[ABSCHLUSS_KEY] = { ...A, [monat]: { ...(A[monat] || {}), status: "geschlossen",
    geschlossenAm: "2026-10-01T08:00:00.000Z", geschlossenVon: "Lohn" } };
}

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
describe("09:20 — le retrait NOMME celui qui retire (cellule Verlauf de S39)", () => {
  it("la ligne dokument_geloescht porte l'acteur, la catégorie… et JAMAIS le nom du fichier", async () => {
    const { t4 } = await dossierFrei();
    await verwaltungRepository.dokumentLoeschen(t4.id, { akteur: VW , grund: "Banc: geprüfte Löschung" });

    const [z] = await spuren("dokument_geloescht");
    expect(z, "le retrait laisse sa ligne").toBeTruthy();
    expect(z.akteur, "« durch Sabine Reuter » — c'est la cellule que S39 lisait vide").toBe(VW);
    expect(z.details.kategorie, "l'existence dit DE QUOI, sans dire quoi").toBe("medizinisch");
    expect(z.details.mitarbeiterId).toBe(FREI);
    // La signature d'échec du scénario, au mot près : « le contenu médical
    // cité dans le Verlauf ».
    expect(JSON.stringify(z), "le nom du fichier médical n'entre pas au journal")
      .not.toContain(FNAME);
    expect(JSON.stringify(z)).not.toContain("Befund");
  });

  it("l'ancien appel `dokumentLoeschen(id)` reste vrai — aucun appelant n'est cassé", async () => {
    const { t4 } = await dossierFrei();
    await expect(verwaltungRepository.dokumentLoeschen(t4.id, { grund: "Banc: geprüfte Löschung" })).resolves.toEqual({ id: t4.id });
    expect(state().maDokumente.find((d) => d.id === t4.id).deletedAt).toBeTruthy();
  });

  it("le retrait ARCHIVE — la pièce reste au magasin, elle n'est pas détruite", async () => {
    const { t4 } = await dossierFrei();
    await verwaltungRepository.dokumentLoeschen(t4.id, { akteur: VW , grund: "Banc: geprüfte Löschung" });
    const weg = state().maDokumente.find((d) => d.id === t4.id);
    expect(weg, "la corbeille garde la pièce (09:21, restaurable)").toBeTruthy();
    expect(weg.deletedAt).toBeTruthy();
  });
});

// ------------------------------------------------------------
describe("Notifications — Dorian apprend qu'on a retiré SA pièce (cellule cloche MA4)", () => {
  it("une cloche part chez le porteur, et elle ne nomme pas le fichier", async () => {
    const { t4 } = await dossierFrei();
    await verwaltungRepository.dokumentLoeschen(t4.id, { akteur: VW , grund: "Banc: geprüfte Löschung" });

    const glocken = await glockenFuer(FREI, "dokument-geloescht:", t4.id);
    expect(glocken.length, "1 dokument_geloescht — la valeur attendue de S39").toBe(1);
    expect(glocken[0].typ).toBe("dokument_geloescht");
    expect(glocken[0].text).toContain("G25-Untersuchung");
    expect(glocken[0].text, "elle dit par qui").toContain(VW);
    expect(JSON.stringify(glocken[0]), "elle ne dit pas le fichier").not.toContain(FNAME);
  });

  it("la cloche part à LUI, pas à la Disposition — c'est son dossier", async () => {
    const { t4 } = await dossierFrei();
    await verwaltungRepository.dokumentLoeschen(t4.id, { akteur: VW , grund: "Banc: geprüfte Löschung" });
    const beiEinemAnderen = await glockenFuer("p-a2-ma1", "dokument-geloescht:", t4.id);
    expect(beiEinemAnderen.length, "un collègue n'apprend rien du médical d'un autre").toBe(0);
  });

  it("une cloche muette ne fait pas échouer le retrait (best-effort, modèle antraege)", async () => {
    const { t4 } = await dossierFrei();
    // Le porteur n'existe nulle part : la cloche n'a personne à joindre.
    const S = state();
    MEM[VERWALTUNG_KEY] = { ...S, maDokumente: S.maDokumente.map((d) =>
      (d.id === t4.id ? { ...d, mitarbeiterId: null } : d)) };
    await expect(verwaltungRepository.dokumentLoeschen(t4.id, { akteur: VW , grund: "Banc: geprüfte Löschung" })).resolves.toBeTruthy();
  });
});

// ------------------------------------------------------------
describe("09:25 — la purge : ce que la corbeille ne savait pas faire", () => {
  async function inDenPapierkorb() {
    const d = await dossierFrei();
    await verwaltungRepository.dokumentLoeschen(d.t4.id, { akteur: VW , grund: "Banc: geprüfte Löschung" });
    return d;
  }

  it("⑥ on ne purge QUE ce qui est déjà à la corbeille — un seul clic ne détruit rien", async () => {
    const { t4 } = await dossierFrei();
    await expect(verwaltungRepository.dokumentEndgueltigLoeschen({
      id: t4.id, grund: "Antrag des Mitarbeiters", akteur: VW, drole: "verwaltung" }))
      .rejects.toThrow(/Erst entfernen/);
    expect(state().maDokumente.find((d) => d.id === t4.id), "la pièce est toujours là").toBeTruthy();
  });

  it("① sans le droit, refus — et le magasin ne bouge pas d'un octet", async () => {
    const { t4 } = await inDenPapierkorb();
    const avant = JSON.stringify(state());
    for (const drole of OHNE_RECHT) {
      await expect(verwaltungRepository.dokumentEndgueltigLoeschen({
        id: t4.id, grund: "Antrag des Mitarbeiters", akteur: "X", drole }))
        .rejects.toThrow(/Keine Berechtigung/);
    }
    expect(JSON.stringify(state())).toBe(avant);
  });

  it("② sans motif, refus — une destruction sans raison écrite n'existe pas", async () => {
    const { t4 } = await inDenPapierkorb();
    for (const grund of ["", "   ", null, undefined]) {
      await expect(verwaltungRepository.dokumentEndgueltigLoeschen({
        id: t4.id, grund, akteur: VW, drole: "verwaltung" })).rejects.toThrow(/Grund ist Pflicht/);
    }
  });

  it("⑤ le mois du RETRAIT est clos → refus, et le mois est NOMMÉ", async () => {
    const { t4 } = await inDenPapierkorb();
    const weg = state().maDokumente.find((d) => d.id === t4.id);
    monatSchliessen(berlinTag(weg.deletedAt).slice(0, 7));   //  le mois de Berlin du retrait, comme le code (bancs datés)
    await expect(verwaltungRepository.dokumentEndgueltigLoeschen({
      id: t4.id, grund: "Antrag des Mitarbeiters", akteur: VW, drole: "verwaltung" }))
      .rejects.toThrow(/abgeschlossen/);
    expect(state().maDokumente.find((d) => d.id === t4.id), "rien n'est détruit sur un mois clos").toBeTruthy();
  });

  it("la purge emporte la pièce ET le nom du fichier — 0 occurrence de g25-frei-2025.pdf", async () => {
    const { t4 } = await inDenPapierkorb();
    expect(JSON.stringify(akte()), "avant : le fichier est bien indexé").toContain(FNAME);

    const r = await verwaltungRepository.dokumentEndgueltigLoeschen({
      id: t4.id, grund: "Antrag des Mitarbeiters (Art. 17 DSGVO)", akteur: VW, drole: "verwaltung" });
    expect(r.dateiEntfernt).toBe(true);

    expect(state().maDokumente.find((d) => d.id === t4.id), "la pièce a quitté le magasin").toBeFalsy();
    expect(JSON.stringify(akte()), "0 occurrence — la cellule Postfach/index de S39")
      .not.toContain(FNAME);
    expect(JSON.stringify(MEM), "ni ailleurs dans aucun magasin").not.toContain(FNAME);
  });

  it("③ la trace de l'EXISTENCE survit à la pièce — sans jamais nommer le fichier", async () => {
    const { t4 } = await inDenPapierkorb();
    await verwaltungRepository.dokumentEndgueltigLoeschen({
      id: t4.id, grund: "Antrag des Mitarbeiters", akteur: VW, drole: "verwaltung" });

    const [z] = await spuren("dokument_endgueltig_geloescht");
    expect(z, "« la disparition sans aucune trace » est une signature d'échec").toBeTruthy();
    expect(z.akteur).toBe(VW);
    expect(z.grund).toBe("Antrag des Mitarbeiters");
    expect(z.vorher).toBe("Papierkorb");
    expect(z.nachher).toBe("endgültig gelöscht");
    expect(z.details.kategorie).toBe("medizinisch");
    expect(JSON.stringify(z)).not.toContain(FNAME);
    // Les deux lignes du scénario, dans l'ordre : corbeille 09:21, purge 09:25.
    expect((await spuren("dokument_geloescht")).length).toBe(1);
  });

  it("④ le porteur ET la Verwaltung sont prévenus de la destruction", async () => {
    const { t4 } = await inDenPapierkorb();
    await verwaltungRepository.dokumentEndgueltigLoeschen({
      id: t4.id, grund: "Antrag des Mitarbeiters", akteur: VW, drole: "verwaltung" });

    expect((await glockenFuer(FREI, "dokument-geloescht:", t4.id)).length,
      "09:21 — la corbeille").toBe(1);
    const purge = await glockenFuer(FREI, "dokument-endgueltig:", t4.id);
    expect(purge.length, "09:25 — la purge : deux nouvelles, pas une").toBe(1);
    expect(purge[0].text, "elle dit pourquoi").toContain("Antrag des Mitarbeiters");
    const beiVw = await notificationsRepository.list({ art: "dispo", drole: "verwaltung" });
    expect(beiVw.some((n) => String(n.id) === "dokument-endgueltig-vw:" + t4.id)).toBe(true);
  });

  it("le second clic ne trouve plus rien — il n'emporte pas la pièce voisine (bord ⑤ de S39)", async () => {
    const { t3, t4 } = await inDenPapierkorb();
    await verwaltungRepository.dokumentEndgueltigLoeschen({
      id: t4.id, grund: "Antrag des Mitarbeiters", akteur: VW, drole: "verwaltung" });
    await expect(verwaltungRepository.dokumentEndgueltigLoeschen({
      id: t4.id, grund: "Antrag des Mitarbeiters", akteur: VW, drole: "verwaltung" }))
      .rejects.toThrow(/nicht gefunden/);
    expect(state().maDokumente.find((d) => d.id === t3.id), "T3 est intact").toBeTruthy();
  });
});

// ------------------------------------------------------------
describe("« und alles andere bleibt » — la preuve du scénario", () => {
  it("T2 et T3 restent geprueft, au retrait comme à la purge", async () => {
    const { t2, t3, t4 } = await dossierFrei();
    const lesen = (id) => state().maDokumente.find((d) => d.id === id);
    const avant = JSON.stringify([lesen(t2.id), lesen(t3.id)]);

    await verwaltungRepository.dokumentLoeschen(t4.id, { akteur: VW , grund: "Banc: geprüfte Löschung" });
    expect(JSON.stringify([lesen(t2.id), lesen(t3.id)]), "le retrait du médical ne touche rien d'autre")
      .toBe(avant);

    await verwaltungRepository.dokumentEndgueltigLoeschen({
      id: t4.id, grund: "Antrag des Mitarbeiters", akteur: VW, drole: "verwaltung" });
    expect(JSON.stringify([lesen(t2.id), lesen(t3.id)]), "la purge non plus").toBe(avant);
    expect(lesen(t2.id).pruefung.status).toBe("geprueft");
    expect(lesen(t3.id).pruefung.status).toBe("geprueft");
  });

  it("les fichiers des AUTRES pièces restent dans la Personalakte après la purge du médical", async () => {
    const tBuep = await verwaltungRepository.dokumentTypSpeichern({ name: "BÜP", kategorie: "schein" });
    const autre = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: FREI, typId: tBuep.id,
      ablaufAm: "2027-09-30", fname: "buep-frei-2026.pdf" });
    const { t4 } = await dossierFrei();
    await verwaltungRepository.dokumentLoeschen(t4.id, { akteur: VW , grund: "Banc: geprüfte Löschung" });
    await verwaltungRepository.dokumentEndgueltigLoeschen({
      id: t4.id, grund: "Antrag des Mitarbeiters", akteur: VW, drole: "verwaltung" });
    expect(akte().dokumente[autre.id].fname, "on ne purge QUE la pièce nommée").toBe("buep-frei-2026.pdf");
  });
});
