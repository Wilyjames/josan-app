// ============================================================
//  LE PAPIERKORB BÜRO, ET LE DÉFAUT D'APP QUI L'EFFAÇAIT (M7, 13.10.2026).
//
//  Trouvé par CET le 13.10, décrit sans être corrigé depuis plus longtemps
//  encore dans scripts/v10/schirm/proben/be/lohn-3.mjs (§ « LE PAPIERKORB
//  BÜRO, ET LE DEFAUT D APP QUI L EFFACE ») : quatre portes de
//  `bueroRepository` — `eintragen`, `pruefen`, `monatPruefen`,
//  `pruefungAufheben` — relisaient `_roh.liste()`, qui EXCLUT les lignes
//  `geloescht`, puis réécrivaient `state:buero` en entier à partir de cette
//  liste amputée. Une pièce jetée à la corbeille ne redisparaissait pas en
//  silence QUAND ON LA REGARDAIT : elle disparaissait VRAIMENT, pour de bon,
//  dès que n'IMPORTE LAQUELLE de ces quatre portes écrivait de nouveau —
//  sans toast, sans ligne de Verlauf. `loeschen`, `wiederherstellen` et
//  `bearbeiten` lisaient déjà `_roh.alle()` : elles étaient saines.
//
//  CE BANC EST LE TÉMOIN, pas un commentaire du désastre : il rejoue le
//  geste exact qui le prouvait — jeter une ligne, PUIS en saisir une
//  nouvelle (l'écriture suivante, n'importe laquelle des quatre), PUIS
//  restaurer la ligne jetée. Avant le correctif (`_roh.liste()` dans les
//  quatre portes), l'écriture intermédiaire effaçait la ligne jetée du
//  magasin pour de bon, et `wiederherstellen` échouait avec « Eintrag nicht
//  gefunden » — pas un verdict qui PARLE du défaut, un verdict qui
//  L'ATTRAPE. Après le correctif (`_roh.alle()`, avec `!x.geloescht` nommé
//  partout où il remplace ce que `liste()` excluait en silence), la ligne
//  survit à chacune des quatre écritures et revient intacte.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { bueroRepository, BUERO_KEY } from "../buero.js";

// BUGS-947 / L12 : le barème (`normSd(...)`) etait construit ici et LU PAR
// PERSONNE — ce banc n'eprouve que la corbeille du Büro, jamais un euro. Il
// laissait un `no-unused-vars` rouge sur la base. Retire avec son import :
// aucune mesure ne disparait, puisque aucune ne le regardait.
const MA_ID = "m1";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

/** Jette une ligne fraîche, rend son id. */
async function jeterUneLigne(datum) {
  const e = await bueroRepository.eintragen({ maId: MA_ID, datum, stunden: 3, akteur: "Lohnbüro" });
  await bueroRepository.loeschen(e.id, "Lohnbüro", "Falscher Tag erfasst");
  return e.id;
}

describe("le papierkorb Büro survit à CHACUNE des quatre écritures suivantes", () => {
  it("eintragen : jeter, SAISIR UNE AUTRE LIGNE, restaurer — la jetée revient", async () => {
    const id = await jeterUneLigne("2026-08-05");
    await bueroRepository.eintragen({ maId: MA_ID, datum: "2026-08-06", stunden: 4, akteur: "Lohnbüro" });
    const rendue = await bueroRepository.wiederherstellen(id, "Lohnbüro");
    expect(rendue.id).toBe(id);
    expect(rendue.geloescht).toBe(false);
    // Et la nouvelle ligne n'a pas disparu non plus : rien n'a été échangé,
    // les deux coexistent.
    const roh = await sGet(BUERO_KEY, []);
    expect(roh).toHaveLength(2);
  });

  it("pruefen : valider une AUTRE ligne entre le jet et la restauration — la jetée revient", async () => {
    const id = await jeterUneLigne("2026-08-05");
    const autre = await bueroRepository.eintragen({ maId: MA_ID, datum: "2026-08-06", stunden: 4, akteur: "Lohnbüro" });
    await bueroRepository.pruefen(autre.id, "Lohnbüro");
    const rendue = await bueroRepository.wiederherstellen(id, "Lohnbüro");
    expect(rendue.id).toBe(id);
    expect(rendue.geloescht).toBe(false);
  });

  it("monatPruefen : valider tout le mois entre le jet et la restauration — la jetée revient", async () => {
    const id = await jeterUneLigne("2026-08-05");
    await bueroRepository.eintragen({ maId: MA_ID, datum: "2026-08-06", stunden: 4, akteur: "Lohnbüro" });
    await bueroRepository.monatPruefen("2026-08", "Lohnbüro");
    const rendue = await bueroRepository.wiederherstellen(id, "Lohnbüro");
    expect(rendue.id).toBe(id);
    expect(rendue.geloescht).toBe(false);
  });

  it("pruefungAufheben : reprendre une validation entre le jet et la restauration — la jetée revient", async () => {
    const id = await jeterUneLigne("2026-08-05");
    const autre = await bueroRepository.eintragen({ maId: MA_ID, datum: "2026-08-06", stunden: 4, akteur: "Lohnbüro" });
    await bueroRepository.pruefen(autre.id, "Lohnbüro");
    await bueroRepository.pruefungAufheben(autre.id, "Erreur de clic", "Lohnbüro", "lohn");
    const rendue = await bueroRepository.wiederherstellen(id, "Lohnbüro");
    expect(rendue.id).toBe(id);
    expect(rendue.geloescht).toBe(false);
  });

  // LE TÉMOIN NÉGATIF DE LA RÉPARATION ELLE-MÊME : une ligne jetée ne doit
  // pas devenir validable ou repêchable par la bande, en passant par le
  // `alle()` qui remplace le `liste()` fautif. `!x.geloescht` est nommé
  // partout où le correctif en a besoin — ce banc l'exige.
  it("une ligne déjà jetée ne se valide pas (pruefen) et ne se re-reprend pas (pruefungAufheben)", async () => {
    const id = await jeterUneLigne("2026-08-05");
    await expect(bueroRepository.pruefen(id, "Lohnbüro")).rejects.toThrow(/nicht gefunden/);
    await expect(bueroRepository.pruefungAufheben(id, "motif", "Lohnbüro", "lohn")).rejects.toThrow(/nicht gefunden/);
  });

  it("monatPruefen ne valide pas une ligne jetée du même mois — elle reste à la corbeille", async () => {
    const id = await jeterUneLigne("2026-08-05");
    const n = await bueroRepository.monatPruefen("2026-08", "Lohnbüro");
    expect(n).toBe(0); // rien de vivant à valider ce mois-ci
    const dansLaCorbeille = (await bueroRepository.papierkorb()).find((x) => x.id === id);
    expect(dansLaCorbeille.geprueft).toBeFalsy(); // jamais touchée
  });
});
