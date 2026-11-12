// ============================================================
//  03.09.2026 — REJEU DES REFUTES (ordre de le propriétaire).
//
//  CAS REJOUE — R20 : « Un objectif ATTEINT redevient "offen" quand on corrige
//  son titre » (koordination/repository.js `zielSpeichern` :
//  `rolle: z.rolle || null, status: z.status || "offen"`, sans le repli
//  `uebernehmen` que `todoSpeichern` possede).
//  Verdict du 02.09 : REFUTE a la LECTURE — « aucun ecran ne re-enregistre un
//  Ziel existant ». Ici on tente de PRODUIRE l'etat par le chemin de l'ecran,
//  execute et non recite.
//
//  PORTES ESSAYEES :
//    · le formulaire de ZieleTab, REJOUE tel qu'il est ecrit : le brouillon
//      ne nait que de `setForm({ ...LEER_ZIEL })` (TeamleiterBereich.jsx) et
//      `save()` appelle `ko.zielSpeichern({ ...form, … })` — on rejoue cette
//      composition exacte, en lisant LEER_ZIEL a la source pour que le banc
//      rougisse le jour ou un `id` y entrerait ;
//    · koordinationRepository.zielStatus — le seul geste que la liste offre ;
//    · koordinationRepository.zielLoeschen — la corbeille ;
//    · koordinationRepository.uebersicht — la relecture.
//
//  RESULTAT MESURE : l'etat denonce n'est pas atteignable par le produit — le
//  brouillon ne porte jamais d'id, donc chaque enregistrement CREE. L'objectif
//  atteint garde son statut et son role par tous les chemins offerts.
//  CE QUI RESTE OUVERT (rendu dans `offen`, non repare ici) : `zielSpeichern`
//  n'a toujours pas de repli `uebernehmen`. Le jour ou un ecran d'edition de
//  Ziel naitra, la garde ① ci-dessous rougira — et il faudra reprendre
//  l'existant comme `todoSpeichern` le fait, jamais lever le garde-fou.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { setDemo, MEM } from "../../../lib/storage.js";
import { koordinationRepository } from "../repository.js";

const BEREICH = readFileSync(new URL("../components/TeamleiterBereich.jsx", import.meta.url), "utf8");

/** La ligne LEER_ZIEL, lue A LA SOURCE — c'est elle qui decide si le
 *  formulaire peut porter un id, donc si le scenario a un producteur. */
const LEER_ZIEL_ZEILE = (BEREICH.match(/const LEER_ZIEL = \{[^}]*\}/) || [""])[0];

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
});
afterEach(() => { setDemo(false); });

describe("R20 rejoue · un objectif ATTEINT et les chemins que le produit offre", () => {
  it("① le brouillon de l'ecran ne porte PAS d'id — c'est la garde amont du scenario", () => {
    expect(LEER_ZIEL_ZEILE, "LEER_ZIEL introuvable : la garde ne peut plus etre mesuree").toBeTruthy();
    expect(LEER_ZIEL_ZEILE).not.toMatch(/\bid\s*:/);
    // Et la liste n'offre que statut + corbeille : aucun bouton d'edition.
    // BUGS-947 S141-2 — LE BROUILLON PART DE `LEER_ZIEL`, ET CE BANC N'EXIGE
    // PLUS QU'IL EN SORTE INTACT. `LEER_ZIEL.datum` est calcule une seule
    // fois, au chargement du module : un onglet laisse ouvert la nuit
    // proposait la date de la VEILLE pour un objectif neuf. Le bouton relit
    // donc le jour AU CLIC. Ce que ce banc garde — le brouillon ne porte pas
    // d'id, donc le geste suivant CREE un objectif au lieu d'en reecrire un
    // deja atteint — ne depend pas de la date : il depend de l'absence d'`id`,
    // mesuree a la ligne du dessus et par le scenario qui suit.
    expect(BEREICH, "le brouillon ne part plus de LEER_ZIEL")
      .toMatch(/setForm\(\{ \.\.\.LEER_ZIEL[,\s}]/);
    expect(BEREICH, "et il ne s'invente pas d'id au passage")
      .not.toMatch(/setForm\(\{ \.\.\.LEER_ZIEL[^)]*\bid\s*:/);
  });

  it("SAIN — l'objectif atteint le reste : le seul geste d'ecriture suivant CREE un autre Ziel", async () => {
    // save() de ZieleTab, rejoue : { ...LEER_ZIEL, saisie }.
    const brouillon = { periode: "tag", datum: "2026-09-03", titel: "", beschreibung: "", rolle: "" };
    const z = await koordinationRepository.zielSpeichern({
      ...brouillon, titel: "Alle Bestaetigungen bis 12 Uhr", rolle: "einsatzleiter" });
    await koordinationRepository.zielStatus({ id: z.id, status: "erreicht", wer: "Teamleiter" });

    // Le meme formulaire, une seconde fois : il n'a pas d'id, donc il cree.
    const zwei = await koordinationRepository.zielSpeichern({
      ...brouillon, titel: "Alle Bestaetigungen bis 12 Uhr", rolle: "einsatzleiter" });
    expect(zwei.id, "sans id au brouillon, l'ecran ne peut que creer").not.toBe(z.id);

    const { ziele } = await koordinationRepository.uebersicht();
    const wieder = ziele.find((x) => x.id === z.id);
    expect(wieder.status, "le taux d'atteinte ne recule pas tout seul").toBe("erreicht");
    expect(wieder.rolle).toBe("einsatzleiter");
  });

  it("SAIN — le statut resiste aussi a la suppression d'un VOISIN et a une relecture", async () => {
    const a = await koordinationRepository.zielSpeichern({
      periode: "woche", datum: "2026-09-01", titel: "TUEV-Quote 100 %", rolle: "fuhrpark" });
    const b = await koordinationRepository.zielSpeichern({
      periode: "woche", datum: "2026-09-01", titel: "Null Pannen", rolle: "fuhrpark" });
    await koordinationRepository.zielStatus({ id: a.id, status: "erreicht" });
    await koordinationRepository.zielLoeschen(b.id, "Ziel ist hinfaellig");
    const { ziele } = await koordinationRepository.uebersicht();
    expect(ziele.find((x) => x.id === a.id).status).toBe("erreicht");
    expect(ziele.find((x) => x.id === b.id)).toBeUndefined();
  });
});
