// ============================================================
//  LAUF 4 · GS-0 · D3 ③ — LES DEUX RÜCKWEG D'`unterkunft` : DEUX REFUS QUE
//  LE BANC FABRIQUE, ET AUCUN DES DEUX N'EST LA GARDE `clientRequestId`.
//
//  CE QUE LA COORDINATION A DEMANDÉ : décrire les deux interactions ①×③ avec
//  précision, SANS toucher à la garde `clientRequestId`. Les voici, jouées :
//    · `unterkunftRepository.belegen`        RÜCKWEG FAIL
//      « unterkunftRepository.freigeben refuse : Belegung nicht gefunden. »
//      (BEWEIS-BANC-2026-11-28.jsonl, geste `…|ohne-r2|…belegen#kontrolle`)
//    · `unterkunftVertragRepository.anlegen` RÜCKWEG FAIL
//      « unterkunftVertragRepository.beenden refuse : Vertrag nicht gefunden. »
//      (BEWEIS-BANC-2026-11-30.jsonl, même forme de geste)
//  LES DEUX ÉTAIENT **PASS** DANS LA PREUVE DU 23.10 (registre d'avant, cellule
//  banc PASS avec sa ligne de preuve) : ce sont deux des quatre reculs du rejeu.
//  LA GARDE N'Y EST POUR RIEN, et la preuve le dit elle-même : le geste aller
//  rend `clientRequestId: "lauf4:2026-11-28|unterkunft|ohne-r2|…"` — la clef est
//  frappée, elle arrive, elle marche. Le refus vient de l'ALLER-RETOUR, deux
//  étages plus haut, dans la construction des arguments de l'inverse.
//
//  ① BELEGEN → FREIGEBEN : LE BANC CHOISIT LA BELEGUNG D'UNE AUTRE MAISON.
//  La recette de l'inverse (`kontrollen.mjs`, `ohne.RÜCKWEG.eingabe`) écrit
//      { id: "vt2609-uk-02", belegungId: "<id de la Belegung de m05 posée>", … }
//  `beschreibungenAufloesen` résout la phrase AVANT que l'adaptateur de la porte
//  ne la voie, et `satzWaehlen` met à plat la collection `belegungen` de TOUTES
//  les maisons du parc (`sammlungAus`). L'indice que la phrase porte (« m05 »)
//  n'écarte que ce qui peut lui répondre — c'est la règle écrite du fichier, et
//  elle est juste. Or le monde du rejeu porte UNE Belegung sans `maId` du tout
//  (27.11, sans lit), et elle est **chez le voisin** : elle survit au filtre,
//  elle est la DERNIÈRE du pool, donc `pool[pool.length - 1]` la prend. L'appel
//  part alors avec la maison de la recette et la Belegung d'une autre :
//  « Belegung nicht gefunden » — un refus du BANC, pas de la porte.
//  POURQUOI C'ÉTAIT VERT LE 23.10, MESURÉ DANS LES DEUX MONDES : la même
//  Belegung sans `maId` existait, mais elle était DANS vt2609-uk-02, donc le
//  dernier candidat était bien la Belegung de m05 — et la porte a accepté
//  (`belegungen[3].bis : "2026-12-04" → "2026-11-30"`, preuve du 23.10).
//  **Le verdict de cette cellule dépend de la maison où tombe un enregistrement
//  qui ne sait pas répondre à l'indice.** Le vert était un coup de dé, le rouge
//  en est un autre : c'est cela qu'il faut réparer, pas la porte.
//
//  ② VERTRAG.ANLEGEN → BEENDEN : L'ENTRÉE PART EN BLOC À LA PLACE DE `id`.
//  Mesuré : `argumenteBauen` tombe en `modus: "objet"` et passe UN objet là où
//  la porte déclare quatre positions — `beenden` reçoit donc l'objet entier
//  comme `id`, et `alt.find((x) => x.id === id)` ne trouve rien.
//  LA CAUSE, LIGNE À LIGNE : la maison expose ses portes par l'enveloppe
//  sérialisée (`(...a) => sSeriell(key, …)`), dont `parameterNamen` décline à
//  bon droit (un reste n'est pas un nom). Le repli lit alors la DÉCLARATION du
//  fichier — et `namenAusDeklaration` rend `null` quand un même nom de méthode
//  est déclaré deux fois avec des arités DIFFÉRENTES, par la prudence que le
//  fichier écrit lui-même (« deviner y serait pire que se replier »).
//  `src/modules/unterkunft/repository.js` déclare `beenden` DEUX fois :
//      :1272  async beenden(id, bis, akteur, grund)                        (Zuordnung)
//      :1515  async beenden(id, bis, akteur, grund, clientRequestId = null) (Vertrag)
//  et la cinquième position est **celle que le lot GS① a posée le 24.10**
//  (a821eae5, « la clef de l'émetteur sur les six portes du groupe qui ne
//  l'avaient pas »). VOILÀ l'interaction ①×③ : la garde est juste, la porte est
//  juste, et c'est le LECTEUR DE SIGNATURE du banc qui ne sait plus lire un
//  fichier où deux portes sœurs portent le même nom de méthode avec deux arités.
//
//  CE QUE CE BANC NE FAIT PAS, ET POURQUOI. Aucune ligne de produit ne change.
//  Retirer `clientRequestId = null` de la ligne 1515 verdirait la cellule et
//  **rouvrirait le défaut du groupe ①** que GS① a fermé — on n'éteint pas une
//  clause pour verdir. Renommer une des deux portes sœurs pour arranger
//  l'instrument serait la même faute dans l'autre sens.
//  PROPRIÉTAIRE DU REMÈDE : K2, `scripts/v10/lauf4/banc/aufrufer.mjs`,
//  classe C du §2 (bruit d'instrument), aux deux endroits nommés —
//    · ① `satzWaehlen` / `beschreibungenAufloesen` : honorer l'hôte que la MÊME
//      eingabe nomme (`id: "vt2609-uk-02"`), ou laisser l'adaptateur de la porte
//      choisir quand il en a un (il lit déjà les Belegungen de LA maison) ;
//    · ② `namenAusDeklaration` : départager deux déclarations homonymes par
//      l'objet qui porte la méthode, et non rendre `null` pour tout le fichier.
//  Pour ① le monde a sa part (K3) : la Belegung du 27.11 n'a ni `maId` ni lit.
//  Rien de tout cela n'est à D3, et la décision reste à la coordination.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const U = await import("../../modules/unterkunft/repository.js");
const { unterkunftRepository, unterkunftVertragRepository,
  UNTERKUNFT_KEY, UNTERKUNFT_VERTRAG_KEY } = U;
const { argumenteBauen, parameterNamen, namenAusDeklaration } =
  await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
const { torAufloesen } = await import("../../../scripts/v10/lauf4/banc/tore.mjs");

const DATEI = "src/modules/unterkunft/repository.js";
// Les identifiants du parc sont tirés au sort à chaque construction du monde
// (`rid()`), jamais la clef du cahier : on en pose donc de faux, et c'est le
// NOM qui porte la traduction, comme le banc la fait (`SCHLUESSEL_HAUS`).
const H2 = "gs0-haus-u02"; const H3 = "gs0-haus-u03";
const BEL = (o) => ({ von: "2026-11-26", bis: "2026-12-09", ...o });
// La Belegung de m05 que le geste aller a posée, et le doublon de lit qui la
// précède : les deux sont dans la preuve du 28.11 (`bettKonflikte`).
const M05_VIEUX = BEL({ id: "gs0-bel-m05-a", maId: "m05", name: "Lukas Brandt", von: "2026-11-30", bis: "2026-12-04", bett: "B7" });
const M05_POSEE = BEL({ id: "gs0-bel-m05-b", maId: "m05", name: "Lukas Brandt", von: "2026-11-30", bis: "2026-12-04", bett: "B7" });
const M04 = BEL({ id: "gs0-bel-m04", maId: "m04", name: "Marie Dubois", von: "2026-11-30", bis: "2026-12-04", bett: "B6" });
/** CELLE QUI NE SAIT PAS RÉPONDRE : ni `maId`, ni lit. Le monde du rejeu la
 *  porte au 27.11 ; c'est son HÔTE qui décide du verdict de la cellule. */
const MUETTE = BEL({ id: "gs0-bel-muette", von: "2026-11-27", bis: "2026-11-27" });

/** Le parc à trois maisons, la Belegung muette posée chez `chez` (H2 ou H3). */
async function parc(chez) {
  const u02 = { id: H2, name: "VT2609-U02 Karlsruhe", adresse: "", aktiv: true, betten: ["B6", "B7", "M08"],
    belegungen: [BEL({ id: "gs0-bel-m08", maId: "m08", name: "Léa Martin", bett: "M08" }),
      ...(chez === H2 ? [MUETTE] : []), M05_VIEUX, M04, M05_POSEE] };
  const u03 = { id: H3, name: "VT2609-U03 Saarbrücken", adresse: "", aktiv: true, betten: ["M12"],
    belegungen: [BEL({ id: "gs0-bel-m12", maId: "m12", name: "Tom Keller", bett: "M12" }),
      ...(chez === H3 ? [MUETTE] : [])] };
  await S.sSet(UNTERKUNFT_KEY, { unterkuenfte: [u02, u03] });
}

/** Les trois contrats du 30.11, le dernier étant celui que `anlegen` a posé.
 *  LES DATES VIENNENT DE LA PREUVE DU 23.10, et il faut les prendre telles
 *  quelles : son relevé dit `beendetVorherBis : absent → "2026-11-30"`, donc le
 *  terme d'avant était le 30.11 et le début lui est antérieur. Un contrat qui
 *  commencerait le 01.12 ferait refuser `beenden` pour une TOUTE AUTRE raison,
 *  juste elle aussi (« Vertragsende liegt vor dem Beginn ») — et la clause ⑥
 *  mesurerait alors ce troisième garde au lieu de la porte qu'elle juge. */
async function vertraege() {
  const v = (id, haus, betrag) => ({ id, unterkunftId: haus, partner: "Hausverwaltung Saar",
    betrag, status: "Aktiv", von: "2026-11-01", bis: "2026-11-30", clientRequestId: null });
  await S.sSet(UNTERKUNFT_VERTRAG_KEY, { vertraege: [v("gs0-v-1", H3, 740), v("gs0-v-2", H2, 1000), v("gs0-v-3", H3, 700)] });
}

const CTX = { tag: "2026-11-30", akteur: { name: "Rita Falk", drole: "unterkunft" } };
// Les deux recettes, recopiées de `kontrollen.mjs` (`ohne.RÜCKWEG.eingabe`).
const RECETTE_FREIGEBEN = { id: "vt2609-uk-02", belegungId: "<id de la Belegung de m05 posée>", bis: "2026-11-30", akteur: "Rita Falk" };
const RECETTE_BEENDEN = { id: "<id du contrat posé>", bis: "2026-11-30", akteur: "Rita Falk", grund: "LAUF 4, essai : Vertrag de test clos" };

const bauen = async (porte, eingabe) => {
  const tor = await torAufloesen(porte, {});
  return { tor, b: await argumenteBauen(porte, eingabe, { ...CTX, tor }) };
};
const refus = async (fn, args) => {
  try { await fn(...args); return null; } catch (e) { return e.message; }
};

beforeEach(async () => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });

describe("LAUF 4 · GS-0 · D3 ③ le Rückweg qui choisit sa donnée chez le voisin", () => {
  // ----------------------------------------------------------
  // 05.11.2026 (banc, 0c639d356) — RÉPARÉ DANS L'ADAPTATEUR :
  // `unterkunft.freigeben` prend la Belegung de l'homme NOMMÉ, dans la maison
  // de la recette. La muette du voisin n'est plus choisie, et la porte accepte.
  it("① RÉPARÉ : belegen → freigeben, la Belegung est choisie DANS LA MAISON de la recette, et la porte accepte", async () => {
    await parc(H3);                                   // la muette est à Saarbrücken
    const { b } = await bauen("unterkunftRepository.freigeben", RECETTE_FREIGEBEN);
    expect(Array.isArray(b.args)).toBe(true);
    // la maison passée en première position est celle de la recette
    expect(b.args[0]).toBe(H2);
    // et la Belegung passée est celle que l'aller a posée, pas la muette du voisin
    expect(JSON.stringify(b.args)).not.toContain(MUETTE.id);
    expect(JSON.stringify(b.args)).toContain(M05_POSEE.id);
    expect(await refus(unterkunftRepository.freigeben.bind(unterkunftRepository), b.args)).toBe(null);
  });

  // ----------------------------------------------------------
  //  SI CETTE CLAUSE ROUGIT, LIS-LA AVANT DE LA RÉPARER : elle tient le TÉMOIN
  //  du 23.10. Son rouge voudrait dire que `satzWaehlen` a changé d'avis sur un
  //  monde où il avait raison — c'est alors l'instrument qu'il faut relire.
  it("② le MÊME appel, la MÊME recette, la muette chez l'hôte de la recette : la porte ACCEPTE", async () => {
    await parc(H2);                                   // la muette est à Karlsruhe
    const { b } = await bauen("unterkunftRepository.freigeben", RECETTE_FREIGEBEN);
    const trace = (b.aufgeloest || []).find((x) => x.feld === "belegungId");
    expect(trace.gewaehlt).toBe(M05_POSEE.id);         // la Belegung que l'aller a posée
    expect(await refus(unterkunftRepository.freigeben.bind(unterkunftRepository), b.args)).toBe(null);
    // et la porte a bien borné CE séjour-là, comme la preuve du 23.10 le disait
    const u = (await unterkunftRepository.liste()).find((x) => x.id === H2);
    expect((u.belegungen.find((x) => x.id === M05_POSEE.id) || {}).bis).toBe("2026-11-30");
  });

  // ----------------------------------------------------------
  it("③ ni la clef du cahier ni l'adaptateur ne sont en cause : les deux font leur part", async () => {
    await parc(H3);
    const { b } = await bauen("unterkunftRepository.freigeben", RECETTE_FREIGEBEN);
    // la clef « vt2609-uk-02 » est traduite par le NOM que le cahier déclare
    const clef = (b.aufgeloest || []).find((x) => x.feld === "id");
    expect(clef.gewaehlt).toBe(H2);
    expect(clef.phrase).toMatch(/vt2609-uk-02/);
    // et l'adaptateur de la porte existe : il n'a simplement plus de phrase à
    // résoudre quand il reçoit l'entrée (`modus: "adaptateur"`).
    expect(b.modus).toBe("adaptateur");
  });

  // ----------------------------------------------------------
  it("④ Vertrag.anlegen → beenden : l'entrée part EN BLOC là où la porte déclare quatre positions", async () => {
    await parc(H2); await vertraege();
    const { b } = await bauen("unterkunftVertragRepository.beenden", RECETTE_BEENDEN);
    expect(b.modus).toBe("objet");                    // le lecteur de signature a décliné
    expect(b.args.length).toBe(1);
    expect(typeof b.args[0]).toBe("object");
    // l'identifiant, lui, était JUSTE : le dernier contrat, celui que l'aller a posé
    expect(b.args[0].id).toBe("gs0-v-3");
    // et la porte reçoit cet objet à la place de son `id`
    expect(await refus(unterkunftVertragRepository.beenden.bind(unterkunftVertragRepository), b.args))
      .toBe("Vertrag nicht gefunden.");
  });

  // ----------------------------------------------------------
  it("⑤ la cause est le lecteur de signature devant DEUX portes sœurs homonymes d'arités différentes", async () => {
    const { tor } = await bauen("unterkunftVertragRepository.beenden", RECETTE_BEENDEN);
    // ① l'enveloppe sérialisée de la maison ne nomme pas ses paramètres
    expect(parameterNamen(tor.objekt[tor.methode])).toBe(null);
    // ② et la déclaration du fichier ne tranche pas : deux `beenden`, deux arités
    expect(namenAusDeklaration(DATEI, "beenden")).toBe(null);
    // le témoin, à côté : une porte déclarée UNE fois se lit très bien
    expect(namenAusDeklaration(DATEI, "freigeben")).toEqual(["id", "belegungId", "bis", "akteur"]);
    // et la cinquième position est bien la clef que le groupe ① a posée
    const src = (await import("node:fs")).readFileSync(DATEI, "utf8");
    expect(src).toContain("async beenden(id, bis, akteur, grund, clientRequestId = null)");
    expect(src).toContain("async beenden(id, bis, akteur, grund)");
  });

  // ----------------------------------------------------------
  it("⑥ la porte et la garde sont justes : aux POSITIONS que la signature déclare, le contrat se clôt", async () => {
    await parc(H2); await vertraege();
    const { b } = await bauen("unterkunftVertragRepository.beenden", RECETTE_BEENDEN);
    const e = b.args[0];
    // mêmes valeurs, rangées aux quatre positions de `beenden(id, bis, akteur, grund)`
    await unterkunftVertragRepository.beenden(e.id, e.bis, e.akteur, e.grund);
    const v = (await unterkunftVertragRepository.liste()).find((x) => x.id === "gs0-v-3");
    expect(v.status).toBe("Beendet");
    expect(v.beendetVorherBis).toBe("2026-11-30");
    // et la cinquième position, la garde, reste disponible sans rien exiger
    expect(typeof unterkunftVertragRepository.beenden).toBe("function");
  });
});
