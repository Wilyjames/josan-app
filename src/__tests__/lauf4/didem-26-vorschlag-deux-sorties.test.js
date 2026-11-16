// ============================================================
//  LAUF 4 · D-IDEM ㉖ · PORTE `materialRepository.vorschlagEntscheiden`
//  (fiche confiée par A, venue de K4)
//  GARDE : `src/modules/material/repository.js:1085` (relecture AVANT de
//  booker : la même décision reposée rend sa réponse sans rien écrire).
//  CE QUE LE SECOND GESTE POURRAIT DOUBLER : la SORTIE DE STOCK qu'une
//  proposition acceptée exécute (`bewegungBuchen`) — 3 unités deviendraient 6
//  — plus la ligne « vorschlag_entschieden » et la cloche de l'Einsatzplanung.
//
//  MESURÉ À LA POSE DE CE BANC (tête 39f14f7cc) : VERT. La décision a une
//  identité naturelle, la clef du Vorschlag : le second envoi de la même
//  décision est IGNORÉ (forme (a), tenue par `vorschlag.key`). Aucun
//  correctif posé. Mutant : retirer la ligne 1085 → ③ rougit (deux lignes au
//  Verlauf). La sortie de stock, elle, reste tenue par un SECOND garde, le
//  fait `gebucht` (l.1112) : deux gardes pour l'argent du dépôt.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { materialRepository } from "../../modules/material/repository.js";
import { artikelStand } from "../../modules/material/logic.js";
import { monde, journal, deuxFois } from "./_didem-banc.js";

const PORTE = "materialRepository.vorschlagEntscheiden";
const WER = "Material-Manager";

async function welt() {
  const art = await materialRepository.inventarSpeichern({ rolle: "material",
    name: "ATWS-Signalgeber", bestand: 20, kategorie: "ATWS", minBestand: 2 });
  const vorschlag = { key: "radar:v-atws-speyer", titel: "ATWS nach Speyer",
    aktion: { typ: "ausgabe", artikelId: art.id, baustelle: "Speyer Bf", menge: 3 } };
  return { art, args: { vorschlag, status: "akzeptiert", wer: WER, empfaenger: "Anna", empfaengerId: "m1" } };
}
const lager = async (id) => {
  const u = await materialRepository.uebersicht();
  return artikelStand(u.inventar.find((x) => x.id === id), u.bewegungen).imLager;
};
const sorties = async (id) => ((await materialRepository.uebersicht()).bewegungen || [])
  .filter((b) => b.artikelId === id && b.typ === "ausgabe").length;

describe(`LAUF 4 · D-IDEM ㉖ · ${PORTE} — accepter deux fois ne sort pas deux fois`, () => {
  beforeEach(() => monde());

  it("① un seul envoi sort 3 unités : 20 → 17", async () => {
    const { art, args } = await welt();
    await materialRepository.vorschlagEntscheiden(args);
    expect(await lager(art.id)).toBe(17);
  });

  it("② le MÊME envoi deux fois : UNE sortie, 17 au dépôt et pas 14", async () => {
    const { art, args } = await welt();
    await deuxFois(materialRepository.vorschlagEntscheiden, args);
    expect(await sorties(art.id), `${PORTE} : ${await sorties(art.id)} sorties pour une décision`).toBe(1);
    expect(await lager(art.id), `${PORTE} : le dépôt compte ${await lager(art.id)}`).toBe(17);
  });

  it("③ et UNE ligne « vorschlag_entschieden » au Verlauf", async () => {
    const { args } = await welt();
    await deuxFois(materialRepository.vorschlagEntscheiden, args);
    expect((await journal("material", "vorschlag_entschieden")).length).toBe(1);
  });

  it("④ RIEN DE LÉGITIME N'EST REFUSÉ : une AUTRE proposition sort encore", async () => {
    const { art, args } = await welt();
    await materialRepository.vorschlagEntscheiden(args);
    await materialRepository.vorschlagEntscheiden({ ...args,
      vorschlag: { ...args.vorschlag, key: "radar:v-atws-homburg",
        aktion: { ...args.vorschlag.aktion, baustelle: "Homburg" } } });
    // NOTE : même article, même Baustelle et même quantité dans la même
    // minute, `bewegungBuchen` refuse (« Doppelter Scan erkannt ») — une
    // fenêtre de temps d'une AUTRE porte, hors de ce lot ; le témoin prend
    // donc une autre Baustelle.
    expect(await lager(art.id)).toBe(14);
  });
});
