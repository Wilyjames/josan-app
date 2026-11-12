// ============================================================
//  LAUF 4 · D-IDEM ⑤ · PORTE `statistikRepository.eigeneKostenSpeichern`
//  GARDE INERTE : `src/modules/statistik/repository.js:597`
//  CE QUE LE SECOND GESTE DOUBLE : 2 lignes de coût, **500 € au lieu de 250 €**.
//  LE GESTE QUI LES DOUBLE : la même dépense propre saisie deux fois — double
//  clic sur « Kosten speichern » du Statistiker, F5 pendant l'envoi, rejeu de
//  la file hors-ligne. Aucun de ces envois ne porte d'`id`.
//
//  LA CAUSE, ÉCRITE À LA LIGNE 597 :
//      const alt = k.id && S.eigeneKosten.find((x) => x.id === k.id);
//  Le patron des douze portes : inerte sur une création, qui n'a pas d'id.
//
//  CE QUE LE DOUBLON COÛTE ICI : ces lignes sont les coûts PROPRES de la
//  maison, ventilés par le modèle de la catégorie dans TOUT le tableau du
//  Statistiker. 250 € de trop ne se voient pas sur une ligne : ils se voient
//  sur une marge.
//
//  CE BANC ÉTAIT ROUGE ; LA CORRECTION EST POSÉE. le propriétaire a tranché la FORME
//  (a) le 14.10.2026 : « un `clientRequestId` par envoi, le second ignoré ».
//  La porte prend la clef de l'envoi (`src/modules/statistik/repository.js:606`) et rend
//  l'écriture déjà faite quand la clef a déjà été vue — sans erreur rendue à
//  l'appelant, sans second effet. Le premier envoi fait foi.
//
//  CE BANC MESURE L'AVANT ET L'APRÈS SUR LE MÊME MONTANT : l'APRÈS (un envoi
//  = 250 €), le témoin qui prouve qu'aucune saisie légitime n'est refusée
//  (deux envois distincts = 500 €, et c'est juste), et l'AVANT qui
//  SUBSISTE tant que l'émetteur ne frappe pas sa clef.
//
//  À blanc : MEM, mode démo, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet } from "../../lib/storage.js";
import { statistikRepository, STATISTIK_KEY } from "../../modules/statistik/repository.js";
import { monde, registreDitVert, somme, deuxFois } from "./_didem-banc.js";

const PORTE = "statistikRepository.eigeneKostenSpeichern";
const LIGNE = "src/modules/statistik/repository.js:606";

/** 250 € de matériel, le 26.11. Aucun `id` : une CRÉATION. */
const COUT = { kategorie: "material", bezeichnung: "Schalungsplatten",
  betrag: 250, datum: "2026-11-26" };
/** LA CLEF DE L'ENVOI, frappée par l'émetteur. Elle ne se dérive JAMAIS d'une
 *  horloge ni d'un contenu qui peut se répéter (garde ④ de la coordination) :
 *  c'est une valeur opaque, propre à cet envoi-là. */
const RUF = "ruf-eigenekosten-2026-11-26-schalung-01";

const lignes = async () => ((await sGet(STATISTIK_KEY, {})).eigeneKosten) || [];

describe(`LAUF 4 · D-IDEM ⑤ · ${PORTE} — 250 € saisis deux fois font 500 €`, () => {
  beforeEach(() => monde());

  it("① LE REGISTRE déclare cette porte VERTE sur DOUBLE CLICK et sur IDEMPOTENCE", () => {
    const r = registreDitVert(PORTE);
    expect(r.doubleClick, "DOUBLE CLICK au registre").toBe("gruen");
    expect(r.idempotence, "IDEMPOTENCE au registre").toBe("gruen");
  });

  it("② LA GARDE TIENT SUR UNE MODIFICATION — le témoin contraire", async () => {
    const un = await statistikRepository.eigeneKostenSpeichern({ ...COUT });
    await statistikRepository.eigeneKostenSpeichern({ ...COUT, id: un.id });
    const l = await lignes();
    expect(l, `${LIGNE} : avec l'id, la même dépense ne double pas`).toHaveLength(1);
    expect(somme(l, "betrag")).toBe(250);
  });

  it("③ LA CORRECTION : le MÊME ENVOI livré deux fois n'est QU'UNE ligne de 250 €", async () => {
    // L'écran bâtit UN envoi et le frappe d'une clef ; le double clic, le F5
    // et le rejeu hors-ligne livrent CE MÊME envoi deux fois.
    await deuxFois(statistikRepository.eigeneKostenSpeichern, { ...COUT, clientRequestId: RUF });
    const l = await lignes();
    expect(somme(l, "betrag"), `${PORTE} (${LIGNE}) : deux envois d'une dépense de 250 € font ${somme(l, "betrag")} € sur ${l.length} ligne(s) dans les coûts propres`).toBe(250);
    expect(l.length, `${PORTE} (${LIGNE}) : ${l.length} ligne(s) pour une seule dépense`).toBe(1);
  });

  it("⑤ ET RIEN DE LÉGITIME N'EST REFUSÉ : deux saisies distinctes font bien 500 €", async () => {
    // Ce que la forme (a) garantit et que la forme (c) n'aurait pas pu
    // garantir : deux dépenses identiques sont parfois DEUX vrais faits.
    await statistikRepository.eigeneKostenSpeichern({ ...COUT, clientRequestId: `${RUF}-a` });
    await statistikRepository.eigeneKostenSpeichern({ ...COUT, clientRequestId: `${RUF}-b` });
    const l = await lignes();
    expect(l.length, `${PORTE} : deux saisies distinctes doivent rester deux écritures`).toBe(2);
    expect(somme(l, "betrag"), `${PORTE} : ${somme(l, "betrag")} pour deux saisies`).toBe(500);
  });

  it("⑥ L'AVANT SUBSISTE TANT QUE L'ÉMETTEUR NE FRAPPE PAS SA CLEF — mesuré, pas supposé", async () => {
    // LA FORME (a) EST PAR CONSTRUCTION PILOTÉE PAR L'ÉMETTEUR : la porte ne
    // dédoublonne que ce qu'elle peut RECONNAÎTRE. Un envoi sans clef double
    // donc encore, et ce banc le mesure au lieu de le taire. Les écrans
    // émetteurs sont nommés dans `TABLEAU/D-IDEM.md` ; ceux qui sont sur la
    // liste des lots ANC attendent leur jeton. Cette clause TOMBERA quand ils
    // frapperont leur clef — elle devra alors être relue, pas supprimée.
    await deuxFois(statistikRepository.eigeneKostenSpeichern, COUT);
    const l = await lignes();
    expect(somme(l, "betrag"), `${PORTE} : sans clef d'émetteur, deux envois font encore ${somme(l, "betrag")}`).toBe(500);
  });
});
