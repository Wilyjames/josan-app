// ============================================================
//  LAUF 4 · D-IDEM ⑦ · PORTE `verwaltungRepository.kostenSpeichern`
//  GARDE INERTE : `src/modules/verwaltung/repository.js:2615`
//  CE QUE LE SECOND GESTE DOUBLE : 2 positions de coût, **240 € au lieu de 120 €**.
//  LE GESTE QUI LES DOUBLE : la même position de coût saisie deux fois —
//  double clic sur « Kosten speichern » de la Verwaltung, F5 pendant l'envoi,
//  rejeu de la file hors-ligne. Aucun de ces envois ne porte d'`id`.
//
//  LA CAUSE, ÉCRITE À LA LIGNE 2615 :
//      const alt = k.id && S.kostenPositionen.find((x) => x.id === k.id);
//  Le patron des douze portes : inerte sur une création, qui n'a pas d'id.
//
//  CE QUE LE DOUBLON COÛTE ICI : une position de coût porte une règle de
//  ventilation (`verteilungsregel` : directe, par tête et par jour, par part
//  de chiffre d'affaires). Doublée, elle ne se trompe pas de 120 € sur une
//  ligne : elle répartit 120 € de trop sur tous les hommes ou tous les
//  chantiers que sa règle touche.
//
//  CE BANC ÉTAIT ROUGE ; LA CORRECTION EST POSÉE. le propriétaire a tranché la FORME
//  (a) le 14.10.2026 : « un `clientRequestId` par envoi, le second ignoré ».
//  La porte prend la clef de l'envoi (`src/modules/verwaltung/repository.js:2624`) et rend
//  l'écriture déjà faite quand la clef a déjà été vue — sans erreur rendue à
//  l'appelant, sans second effet. Le premier envoi fait foi.
//
//  CE BANC MESURE L'AVANT ET L'APRÈS SUR LE MÊME MONTANT : l'APRÈS (un envoi
//  = 120 €), le témoin qui prouve qu'aucune saisie légitime n'est refusée
//  (deux envois distincts = 240 €, et c'est juste), et l'AVANT qui
//  SUBSISTE tant que l'émetteur ne frappe pas sa clef.
//
//  À blanc : MEM, mode démo, aucun réseau, aucune base.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { sGet } from "../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../../modules/verwaltung/repository.js";
import { monde, registreDitVert, journalTous, somme, deuxFois } from "./_didem-banc.js";

const PORTE = "verwaltungRepository.kostenSpeichern";
const LIGNE = "src/modules/verwaltung/repository.js:2624";

/** 120 € d'Unterkunft, le 26.11, ventilés par tête et par jour. Aucun `id`. */
const COUT = { kategorie: "unterkunft", bezeichnung: "Monteurzimmer Darmstadt",
  betrag: 120, datum: "2026-11-26", verteilungsregel: "pro_kopf_tag" };
/** LA CLEF DE L'ENVOI, frappée par l'émetteur. Elle ne se dérive JAMAIS d'une
 *  horloge ni d'un contenu qui peut se répéter (garde ④ de la coordination) :
 *  c'est une valeur opaque, propre à cet envoi-là. */
const RUF = "ruf-verwkosten-2026-11-26-zimmer-01";

const lignes = async () => ((await sGet(VERWALTUNG_KEY, {})).kostenPositionen) || [];

describe(`LAUF 4 · D-IDEM ⑦ · ${PORTE} — 120 € saisis deux fois font 240 €`, () => {
  beforeEach(() => monde());

  it("① LE REGISTRE déclare cette porte VERTE sur DOUBLE CLICK et sur IDEMPOTENCE", () => {
    const r = registreDitVert(PORTE);
    expect(r.doubleClick, "DOUBLE CLICK au registre").toBe("gruen");
    expect(r.idempotence, "IDEMPOTENCE au registre").toBe("gruen");
  });

  it("② LA GARDE TIENT SUR UNE MODIFICATION — le témoin contraire", async () => {
    const un = await verwaltungRepository.kostenSpeichern({ ...COUT });
    await verwaltungRepository.kostenSpeichern({ ...COUT, id: un.id });
    const l = await lignes();
    expect(l, `${LIGNE} : avec l'id, la même position ne double pas`).toHaveLength(1);
    expect(somme(l, "betrag")).toBe(120);
  });

  it("③ LA CORRECTION : le MÊME ENVOI livré deux fois n'est QU'UNE ligne de 120 €", async () => {
    // L'écran bâtit UN envoi et le frappe d'une clef ; le double clic, le F5
    // et le rejeu hors-ligne livrent CE MÊME envoi deux fois.
    await deuxFois(verwaltungRepository.kostenSpeichern, { ...COUT, clientRequestId: RUF });
    const l = await lignes();
    expect(somme(l, "betrag"), `${PORTE} (${LIGNE}) : deux envois d'une position de 120 € font ${somme(l, "betrag")} € sur ${l.length} ligne(s), ventilés par tête et par jour`).toBe(120);
    expect(l.length, `${PORTE} (${LIGNE}) : ${l.length} position(s) pour une seule saisie`).toBe(1);
  });

  it("④ ET LA TRACE NE DOUBLE PAS : un seul « kosten_erfasst » pour une position", async () => {
    await deuxFois(verwaltungRepository.kostenSpeichern, { ...COUT, clientRequestId: RUF });
    const j = await journalTous("kosten_erfasst");
    expect(j.length, `${PORTE} : ${j.length} lignes « kosten_erfasst » pour une seule position saisie`).toBe(1);
  });

  it("⑤ ET RIEN DE LÉGITIME N'EST REFUSÉ : deux saisies distinctes font bien 240 €", async () => {
    // Ce que la forme (a) garantit et que la forme (c) n'aurait pas pu
    // garantir : deux positions de coût identiques sont parfois DEUX vrais faits.
    await verwaltungRepository.kostenSpeichern({ ...COUT, clientRequestId: `${RUF}-a` });
    await verwaltungRepository.kostenSpeichern({ ...COUT, clientRequestId: `${RUF}-b` });
    const l = await lignes();
    expect(l.length, `${PORTE} : deux saisies distinctes doivent rester deux écritures`).toBe(2);
    expect(somme(l, "betrag"), `${PORTE} : ${somme(l, "betrag")} pour deux saisies`).toBe(240);
  });

  it("⑥ L'AVANT SUBSISTE TANT QUE L'ÉMETTEUR NE FRAPPE PAS SA CLEF — mesuré, pas supposé", async () => {
    // LA FORME (a) EST PAR CONSTRUCTION PILOTÉE PAR L'ÉMETTEUR : la porte ne
    // dédoublonne que ce qu'elle peut RECONNAÎTRE. Un envoi sans clef double
    // donc encore, et ce banc le mesure au lieu de le taire. Les écrans
    // émetteurs sont nommés dans `TABLEAU/D-IDEM.md` ; ceux qui sont sur la
    // liste des lots ANC attendent leur jeton. Cette clause TOMBERA quand ils
    // frapperont leur clef — elle devra alors être relue, pas supprimée.
    await deuxFois(verwaltungRepository.kostenSpeichern, COUT);
    const l = await lignes();
    expect(somme(l, "betrag"), `${PORTE} : sans clef d'émetteur, deux envois font encore ${somme(l, "betrag")}`).toBe(240);
  });
});
