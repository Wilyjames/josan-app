// ============================================================
//  LAUF 4 · D-IDEM ⑱ · LES DEUX PORTES DE LA NICHTKONFORMITÄT
//    `nichtkonformitaetenRepository.massnahmeHinzufuegen`  (:548)
//    `nichtkonformitaetenRepository.erklaerungAnfordern`   (:716)
//  AUCUNE N'AVAIT DE GARDE. Elles numérotent par la LONGUEUR de la liste
//  (`-M${longueur + 1}`, `-E${longueur + 1}`), ce qui n'est pas une garde :
//  c'est un compteur, et un compteur compte tout ce qui arrive.
//
//  CE QUE LE SECOND GESTE DOUBLE — MESURÉ AVANT LE CORRECTIF :
//   · `massnahmeHinzufuegen` → `-M01` ET `-M02` pour UNE décision. Chaque
//     mesure porte SON `verantwortlich` et SA `frist` : deux échéances à tenir
//     pour une seule promise, et deux lignes que l'audit devra fermer.
//   · `erklaerungAnfordern` → `-E01` ET `-E02` pour UNE question. La personne
//     reçoit deux fois la même, sans savoir à laquelle répondre — et la porte
//     de réponse en laissera une ouverte pour toujours.
//
//  LE GESTE QUI LES DOUBLE : le même envoi livré deux fois — double clic, F5
//  pendant l'envoi, rejeu de la file hors-ligne.
//
//  LA CORRECTION, forme (a) tranchée par le propriétaire le 14.10.2026. Elle passe par
//  UN SEUL endroit, `aendern` (:845), qui apprend le « rien à refaire » :
//  quand la clef est déjà au dossier, le dossier n'est pas réécrit, la trace
//  ne repart pas, la cloche ne resonne pas, et l'appelant reçoit ce qui est
//  déjà écrit — sans erreur. Les deux portes y passent, et les quinze autres
//  gestes du module gardent exactement le comportement qu'ils avaient : sans
//  `unveraendert`, `aendern` fait ce qu'il a toujours fait.
//
//  À blanc : MEM, mode démo, horloge réelle, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet } from "../../lib/storage.js";
import { nichtkonformitaetenRepository, NK_KEY } from "../../lib/audit/nichtkonformitaeten.js";
import { monde, journal } from "./_didem-banc.js";

const RUF = "ruf-nk-2026-10-15-absperrung";

/** Une non-conformité au dossier : les deux portes jugées s'attachent à une
 *  NK existante, elles ne la créent pas. */
const semerLaNk = async () => {
  const r = await nichtkonformitaetenRepository.erfassen({ herkunft: "kontrolle",
    ziel: { art: "baustelle", id: "b-1" }, titel: "Absperrung fehlt",
    beschreibung: "Nordseite offen", von: "Anna", drole: "master" });
  return r.nichtkonformitaet.id;
};
const nk = async (id) => ((await sGet(NK_KEY, [])) || []).find((x) => x && x.id === id) || {};

describe("LAUF 4 · D-IDEM ⑱ · nichtkonformitaet — la mesure et la question", () => {
  let id;
  beforeEach(async () => { await monde(); id = await semerLaNk(); });

  // ------------------------------------------------- massnahmeHinzufuegen
  const MESURE = { art: "korrektur", text: "Absperrung aufstellen",
    verantwortlich: "Max", frist: "2026-10-20", von: "Anna", drole: "master" };

  it("① `massnahmeHinzufuegen` SANS CLEF : `-M01` et `-M02` pour une décision", async () => {
    await nichtkonformitaetenRepository.massnahmeHinzufuegen({ ...MESURE, id });
    await nichtkonformitaetenRepository.massnahmeHinzufuegen({ ...MESURE, id });
    const m = (await nk(id)).massnahmen || [];
    expect(m.map((x) => x.id), "sans clef, le compteur compte tout").toEqual([
      `${id}-M01`, `${id}-M02`]);
  });

  it("② `massnahmeHinzufuegen` AVEC SA CLEF : une seule mesure", async () => {
    await nichtkonformitaetenRepository.massnahmeHinzufuegen({ ...MESURE, id, clientRequestId: RUF });
    const r2 = await nichtkonformitaetenRepository.massnahmeHinzufuegen({ ...MESURE, id, clientRequestId: RUF });
    const m = (await nk(id)).massnahmen || [];
    expect(m.map((x) => x.id), "une clef déjà vue n'ajoute rien").toEqual([`${id}-M01`]);
    // ET L'APPELANT N'EST PAS REFUSÉ : il reçoit le dossier, pas une erreur.
    expect(r2.refus, "le second envoi ne doit PAS être un refus").toBeUndefined();
    expect(r2.art).toBe("massnahme");
    const j = await journal("audit", "nichtkonformitaet_massnahme");
    expect(j.length, `${j.length} ligne(s) au Verlauf pour une seule mesure`).toBe(1);
  });

  it("③ `massnahmeHinzufuegen` : deux mesures VOULUES restent deux mesures", async () => {
    // Une correction ET une prévention sur la même non-conformité : deux vrais
    // actes, deux responsables, deux échéances. Deux envois, deux clefs.
    await nichtkonformitaetenRepository.massnahmeHinzufuegen({ ...MESURE, id, clientRequestId: `${RUF}-a` });
    await nichtkonformitaetenRepository.massnahmeHinzufuegen({ ...MESURE, id, art: "vorbeugung",
      text: "Wöchentliche Kontrolle", clientRequestId: `${RUF}-b` });
    expect(((await nk(id)).massnahmen || []).length).toBe(2);
  });

  it("④ `massnahmeHinzufuegen` : les gardes de la maison parlent AVANT la clef", async () => {
    for (const mauvais of [{ art: "nimporte" }, { text: "" }, { verantwortlich: "" }, { frist: "" }]) {
      const r = await nichtkonformitaetenRepository.massnahmeHinzufuegen(
        { ...MESURE, id, ...mauvais, clientRequestId: RUF });
      expect(r.refus, `${JSON.stringify(mauvais)} doit être refusé, clef ou pas`).toBeTruthy();
    }
    expect((await nk(id)).massnahmen || []).toHaveLength(0);
  });

  // -------------------------------------------------- erklaerungAnfordern
  const QUESTION = { maId: "ma-1", name: "Max Weber",
    frage: "Warum fehlte die Absperrung?", von: "Anna", drole: "master" };

  it("⑤ `erklaerungAnfordern` SANS CLEF : `-E01` et `-E02` pour une question", async () => {
    await nichtkonformitaetenRepository.erklaerungAnfordern({ ...QUESTION, id });
    await nichtkonformitaetenRepository.erklaerungAnfordern({ ...QUESTION, id });
    const e = (await nk(id)).erklaerungen || [];
    expect(e.map((x) => x.id)).toEqual([`${id}-E01`, `${id}-E02`]);
  });

  it("⑥ `erklaerungAnfordern` AVEC SA CLEF : une seule demande, et elle est RENDUE", async () => {
    const r1 = await nichtkonformitaetenRepository.erklaerungAnfordern({ ...QUESTION, id, clientRequestId: RUF });
    const r2 = await nichtkonformitaetenRepository.erklaerungAnfordern({ ...QUESTION, id, clientRequestId: RUF });
    const e = (await nk(id)).erklaerungen || [];
    expect(e.map((x) => x.id)).toEqual([`${id}-E01`]);
    expect(r2.refus, "le second envoi ne doit PAS être un refus").toBeUndefined();
    // LA MÊME DEMANDE EST RENDUE, pas une neuve : l'écran qui enchaîne sur
    // `r.erklaerung.id` continue de travailler sur la bonne.
    expect(r2.erklaerung && r2.erklaerung.id, "la demande rendue").toBe(r1.erklaerung.id);
    const j = await journal("audit", "nichtkonformitaet_erklaerung_angefordert");
    expect(j.length, `${j.length} ligne(s) au Verlauf pour une seule question`).toBe(1);
  });

  it("⑦ `erklaerungAnfordern` : deux questions VOULUES restent deux questions", async () => {
    await nichtkonformitaetenRepository.erklaerungAnfordern({ ...QUESTION, id, clientRequestId: `${RUF}-a` });
    await nichtkonformitaetenRepository.erklaerungAnfordern({ ...QUESTION, id,
      frage: "Und wer hatte Schicht?", clientRequestId: `${RUF}-b` });
    expect(((await nk(id)).erklaerungen || []).length).toBe(2);
  });

  it("⑧ `erklaerungAnfordern` : la question vide et la personne sans nom restent refusées", async () => {
    expect((await nichtkonformitaetenRepository.erklaerungAnfordern(
      { ...QUESTION, id, frage: "  ", clientRequestId: RUF })).refus).toBeTruthy();
    expect((await nichtkonformitaetenRepository.erklaerungAnfordern(
      { ...QUESTION, id, name: "", clientRequestId: RUF })).refus).toBeTruthy();
    expect((await nk(id)).erklaerungen || []).toHaveLength(0);
  });

  it("⑨ ET `aendern` NE CHANGE RIEN POUR LES AUTRES GESTES DU MODULE", async () => {
    // Sans `unveraendert`, les DEUX chemins de `aendern` sont ceux d'avant.
    //  · le chemin du REFUS : fermer une non-conformité dont l'efficacité
    //    n'est pas constatée reste refusé, et avec le MÊME motif de la maison.
    const r = await nichtkonformitaetenRepository.schliessen({ id, text: "Behoben",
      von: "Anna", drole: "master" });
    expect(r.refus && r.refus.code, "le motif du refus de la maison, intact").toBe("wirksamkeit_offen");
    //  · le chemin de l'ÉCRITURE : un geste voisin SANS clef écrit, trace et
    //    rend comme il l'a toujours fait — ici le retrait d'une question.
    const q = await nichtkonformitaetenRepository.erklaerungAnfordern({ ...QUESTION, id });
    const z = await nichtkonformitaetenRepository.erklaerungZurueckziehen({ id,
      erklaerungId: q.erklaerung.id, grund: "An die falsche Person gestellt",
      von: "Anna", drole: "master" });
    expect(z.refus, "retirer une question marche comme avant").toBeUndefined();
    const e = ((await nk(id)).erklaerungen || [])[0];
    expect(e.zurueckgezogenAm, "la question reste au dossier, marquée retirée").toBeTruthy();
  });
});
