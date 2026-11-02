// ============================================================
//  03.09.2026 — REJEU FONCTIONNEL D'UN « REFUTE A LA MESURE » (R11).
//
//  LE CAS REJOUE (bilan du 02.09, « les 39 graves refutes ») :
//    « R11 — Deux nombres pour un seul disponible : le tableau du Lager
//      annonce un stock negatif (bestand 2 − draussen 8 = −6, quand le
//      comptoir `artikelStand.imLager` dit 0). »
//  MOTIF DU REFUS D'ALORS : « le negatif est ANTICIPE ET RENDU, pas un
//  oubli » — un verdict rendu en LISANT le code et la couleur ambre de
//  l'ancien tableau, jamais en JOUANT la sequence par les portes.
//
//  CE QUE CE BANC FAIT DE PLUS. Il ne lit rien : il PRODUIT l'etat par les
//  portes reelles du magasin, dans l'ordre ou un depot le produit vraiment :
//    1. l'article est cree avec bestand 10 (`inventarSpeichern`) ;
//    2. huit pieces sortent sur un chantier (`bewegungBuchen`, typ ausgabe)
//       — le comptoir accepte, car dix sont au Lager ;
//    3. l'inventaire physique corrige le bestand a 2 (`inventarFeld`), le
//       geste rapide de la table « INVENTAR — LAGERBESTAND ».
//  A cet instant precis, la soustraction naive `bestand − draussen` vaut −6
//  et le comptoir dit 0. On demande alors aux TROIS lecteurs de la maison
//  ce qu'ils annoncent.
//
//  PORTES REELLES EMPRUNTEES : `materialRepository.inventarSpeichern`,
//  `.bewegungBuchen`, `.inventarFeld`, `.uebersicht` (magasin MEM de
//  src/lib/storage.js), puis les lecteurs de production `lagerInventar`,
//  `inventarRadar`, `inventarKennzahlen` et `artikelStand`.
//
//  VERDICT RENDU ICI : SAIN — aucune des portes essayees ne produit un
//  disponible negatif ni un « fehlt » gonfle par un negatif. Le banc reste
//  comme garde-fou : il rougira le jour ou un des trois lecteurs
//  recommencera la soustraction pour son compte.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository } from "../repository.js";
import { lagerInventar, inventarRadar, inventarKennzahlen, artikelStand } from "../logic.js";

const BAUSTELLE = "P-R11-BAU";
const WER = "P-R11-LAGERIST";
const leereDenSpeicher = () => { for (const k of Object.keys(MEM)) delete MEM[k]; };

/** La sequence, jouee par les portes — jamais un objet ecrit a la main. */
async function lagerMitLuecke() {
  const a = await materialRepository.inventarSpeichern({ rolle: "material",
    name: "P-R11-HELM", kategorie: "psa", einheit: "Stück",
    bestand: 10, mindest: 5, preis: 20 });
  await materialRepository.bewegungBuchen({ artikelId: a.id, typ: "ausgabe",
    baustelle: BAUSTELLE, menge: 8, wer: WER, empfaenger: "P-R11-MA-A" });
  // L'inventaire physique : il n'en reste que deux au Lager.
  await materialRepository.inventarFeld(a.id, "bestand", 2);
  const S = await materialRepository.uebersicht();
  return { id: a.id, S };
}

describe("R11 rejoue · le tableau du Lager et le stock negatif", () => {
  beforeEach(() => { leereDenSpeicher(); setDemo(false); });

  it("LE FAIT — la sequence est bien celle de la mesure : bestand 2, huit dehors", async () => {
    const { id, S } = await lagerMitLuecke();
    const artikel = S.inventar.find((x) => x.id === id);
    expect(artikel.bestand, "l'inventaire physique a corrige a 2").toBe(2);
    const stand = artikelStand(artikel, S.bewegungen);
    expect(stand.draussen, "huit sont sortis par le comptoir").toBe(8);
    // La soustraction naive que le tableau faisait autrefois pour son compte.
    expect(artikel.bestand - stand.draussen, "la soustraction naive vaut bien −6").toBe(-6);
    expect(stand.imLager, "le comptoir, lui, ne descend pas sous zero").toBe(0);
  });

  it("SAIN — le tableau du Lager n'annonce plus un disponible negatif", async () => {
    const { id, S } = await lagerMitLuecke();
    const zeile = lagerInventar(S.inventar, [], { bewegungen: S.bewegungen })
      .find((x) => x.id === id);
    expect(zeile.draussen, "il dit toujours la verite sur ce qui est dehors").toBe(8);
    expect(zeile.verfuegbar, "et le disponible est celui du comptoir, pas une seconde arithmetique")
      .toBe(artikelStand(S.inventar.find((x) => x.id === id), S.bewegungen).imLager);
    expect(zeile.verfuegbar).toBe(0);
    expect(zeile.verfuegbar, "un depot n'a pas de stock negatif").toBeGreaterThanOrEqual(0);
    expect(zeile.wertVerfuegbar, "et sa valeur ne part pas en negatif non plus").toBe(0);
  });

  it("SAIN — le Nachbestell-Radar n'herite plus du negatif : « fehlt » reste le vrai manque", async () => {
    const { id, S } = await lagerMitLuecke();
    const inv = lagerInventar(S.inventar, [], { bewegungen: S.bewegungen });
    const r = inventarRadar(inv).find((x) => x.id === id);
    expect(r, "sous le seuil de 5, l'article est bien au radar").toBeTruthy();
    // Avec −6, `fehlt = mindest − verfuegbar` valait 11 : la commande
    // proposee etait plus grosse que le manque reel.
    expect(r.fehlt, "5 − 0, pas 5 − (−6)").toBe(5);
  });

  it("SAIN — le chemin SANS bewegungen (Verlauf seul) applique le meme plancher", async () => {
    const { id, S } = await lagerMitLuecke();
    // Deuxieme lecteur du meme tableau : celui qui derive « draussen » du
    // Verlauf au lieu des mouvements. Une seule notion, un seul nombre.
    const verlauf = [{ name: "P-R11-HELM", menge: 8, status: "auf Baustelle" }];
    const zeile = lagerInventar(S.inventar, verlauf).find((x) => x.id === id);
    expect(zeile.draussen).toBe(8);
    expect(zeile.verfuegbar, "meme plancher sur l'autre chemin").toBe(0);
  });

  it("SAIN — les Kennzahlen du cockpit ne sont pas creusees par un negatif", async () => {
    const { S } = await lagerMitLuecke();
    const k = inventarKennzahlen(lagerInventar(S.inventar, [], { bewegungen: S.bewegungen }));
    expect(k.draussen, "ce qui est dehors reste dit").toBe(8);
    expect(k.unterMindest, "et l'alerte de seuil se leve bien").toBe(1);
    expect(k.wert, "la valeur du patrimoine suit le bestand, pas la soustraction").toBe(40);
  });

  it("SAIN — le comptoir refuse encore de sortir ce qui n'est pas la (la porte n'a pas ete relachee)", async () => {
    const { id } = await lagerMitLuecke();
    await expect(materialRepository.bewegungBuchen({ artikelId: id, typ: "ausgabe",
      baustelle: BAUSTELLE, menge: 1, wer: WER, empfaenger: "P-R11-MA-B" }))
      .rejects.toThrow(/nicht im Lager verfügbar/);
  });
});
