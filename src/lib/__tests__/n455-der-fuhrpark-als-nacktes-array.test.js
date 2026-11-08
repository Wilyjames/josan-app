// ============================================================
//  n°455 — « LES VÉHICULES RESTENT » : LE PARC ENTIER TENAIT DANS UN SPREAD,
//          ET C'EST UNE ÉCRITURE DU CHARGEMENT QUI POUVAIT LE PERDRE.
//
//  LE FAIT, lu dans le code et reproduit ici. `state:fuhrpark` a DEUX formes
//  vivantes : l'objet du module, et le TABLEAU NU de véhicules que posaient
//  les seeds d'avant P3. Le module le DIT et le rattrape à chaque lecture
//  (`norm`, src/modules/fuhrpark/repository.js l.200 :
//  `Array.isArray(s) ? { ...LEER, fahrzeuge: s } : …`) ; Kraftstoff le
//  rattrape aussi (src/modules/kraftstoff/repository.js l.447-448) ; et la
//  cascade de suppression sait le faire quatre-vingts lignes plus haut, pour
//  les clefs de Fahrgemeinschaft (`Array.isArray(alt)`).
//  La branche Fuhrpark de la cascade, elle, ne le faisait pas :
//  `{ ...tableau }` fabrique un objet à clefs NUMÉRIQUES `{0:…,1:…}`. `norm()`
//  n'y trouve plus `fahrzeuge` et repart à `[]` depuis `LEER` : TOUS les
//  véhicules disparaissent de l'écran, avec leurs Führerscheine, leurs
//  Versicherungen et leurs Dokumente.
//
//  POURQUOI LE GARDE-FOU DU K-1690 NE RETENAIT PAS LE COUP : `unveraendertBleibt`
//  ne retient que ce qui est IDENTIQUE. Ici la valeur AVAIT changé — elle avait
//  changé de FORME — donc elle partait sur le réseau.
//
//  ET POURQUOI C'EST GRAVE : cette branche est rejouée AU CHARGEMENT par la
//  reprise des cascades restées ouvertes (`baustelleKaskadenWiederaufnehmen`,
//  appelée dans l'effet de montage du bandeau). La perte serait arrivée sans
//  que personne n'ait cliqué, sous le seul constat « une écriture au
//  chargement ». Voir le banc voisin n°454.
//
//  CE QUE LE CORRECTIF NE FAIT PAS : il ne saute pas l'écriture. Le magasin est
//  posé dans le lot INCHANGÉ, pour que `bereiche` ne baisse pas d'un cran et
//  que l'audit continue de NOMMER la clef dans `unveraendert` — K-1690 :
//  « nommées dans l'audit, pas effacées du récit ».
// ============================================================
import { beforeEach, describe, expect, it, vi } from "vitest";

const konstrukteur = (wert) => ({
  then: (aufloesen) => { aufloesen(wert); return Promise.resolve(wert); },
});
vi.mock("../../supabase.js", () => ({
  supabase: {
    // HOTFIX 06.11.2026 : le faux serveur répond comme le vrai — le verrou des mois clos une
    //  LISTE, la sonde un TEXTE, le passage de suppression s'ouvre. Un `null` y est désormais une
    //  lecture tombée (ou un refus des tables), qui arrête la cascade avant le lot.
    rpc: (nom) => konstrukteur(nom === "baustelle_lohnmonate_gesperrt" ? { data: [], error: null }
      : nom === "app_state_probe" ? { data: "ok", error: null }
        : nom === "baustellen_loeschlauf_oeffnen" ? { data: "00000000-0000-4000-8000-000000000455", error: null }
          : nom === "baustelle_tabellen_loeschen" ? { data: { zeilen: 0 }, error: null }
            : { data: null, error: null }),
    from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
  },
}));

const { MEM, sGet, sSet, setDemo, setGlobalDemo } = await import("../storage.js");
const { baustellenLoeschplan, baustelleSidecarsLoeschen, kaskadeWiederaufnahmeVorschau,
  baustelleKaskadeWiederaufnehmen, kaskadePlanAbdruck, KASKADE_ART_BAUSTELLE } = await import("../baustelleCascade.js");
const { setVerlaufAkteur } = await import("../verlauf.js");
const { absichtSchreiben, kaskadeId } = await import("../kaskade-journal.js");
const { fuhrparkRepository } = await import("../../modules/fuhrpark/repository.js");

const ZIEL = "P-4102";
const block = (t) => ({ titles: [t, "", "", "", "", "", ""], days: [{ anr: "A-1" }], pers: [], mat: [] });
const wochen = () => [{ tag: "KW38", blocks: [block(ZIEL)] }];
const plan = () => baustellenLoeschplan(wochen(), { weekTag: "KW38", bi: 0, baustelle: ZIEL });

/** LA FORME D'AVANT P3, telle que les seeds la posaient : un tableau NU de
 *  véhicules. Ce n'est pas une invention du banc — c'est la forme que `norm()`
 *  rattrape encore aujourd'hui, et c'est pour cela qu'elle est vivante. */
const NACKT = [{ id: "f1", kennzeichen: "KL-JS-1" }, { id: "f2", kennzeichen: "KL-JS-2" }];

describe("n°455 · la cascade lisait le Fuhrpark sous sa forme d'objet, et jamais sous l'autre", () => {
  beforeEach(() => {
    setDemo(false); setGlobalDemo(false);
    Object.keys(MEM).forEach((k) => delete MEM[k]);
    setVerlaufAkteur({ name: "Nina Brandt", drole: "master" });   // HOTFIX 06.11.2026 (H1.1)
  });

  // ------------------ ① UNIT : la forme, et ce qu'on en lit ------------------
  it("① UNIT — un tableau nu étalé devient un objet à clefs numériques, et le parc est perdu", async () => {
    // La faute, isolée : c'est exactement ce que la branche faisait.
    const etale = { ...NACKT };
    expect(Object.keys(etale), "le spread fabrique des clefs NUMÉRIQUES").toEqual(["0", "1"]);
    expect(etale.fahrzeuge, "et `fahrzeuge` n'existe plus").toBeUndefined();

    // Et ce que le module en lit ensuite, par sa propre porte — pas par une
    // arithmétique recopiée ici (leçon du n°121 : un banc qui recopie
    // l'hypothèse au lieu de lire la donnée ne prouve rien).
    await sSet("state:fuhrpark", etale);
    expect((await fuhrparkRepository.uebersicht()).fahrzeuge,
      "le parc entier a disparu de l'écran").toEqual([]);
    await sSet("state:fuhrpark", NACKT);
    expect((await fuhrparkRepository.uebersicht()).fahrzeuge,
      "alors que la forme NUE est parfaitement lisible par le module").toHaveLength(2);
  });

  // ---------- ② KETTE : la vraie cascade, sur le vrai magasin ----------
  it("② KETTE — supprimer une Baustelle ne touche pas à un Fuhrpark au format tableau", async () => {
    await sSet("state:fuhrpark", NACKT);
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "storniert" });

    const nachher = await sGet("state:fuhrpark", null);
    expect(Array.isArray(nachher), "la forme est RESPECTÉE, pas convertie dans le dos du module").toBe(true);
    expect(nachher, "et pas un véhicule n'a bougé").toEqual(NACKT);
    expect((await fuhrparkRepository.uebersicht()).fahrzeuge,
      "l'écran Fuhrpark montre toujours ses deux véhicules").toHaveLength(2);
  });

  // ---------- ③ KETTE : le récit de l'audit ne perd pas la clef ----------
  it("③ KETTE — la clef reste NOMMÉE dans l'audit : traversée, inchangée, jamais envoyée", async () => {
    await sSet("state:fuhrpark", NACKT);
    const audit = await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "storniert" });
    expect(audit.unveraendert,
      "K-1690 : « nommées dans l'audit, pas effacées du récit »").toContain("state:fuhrpark");
    expect(audit.unvollstaendig, "et rien n'a échoué").toEqual([]);
  });

  // ---------- ④ KETTE : la forme OBJET purge toujours, elle ----------
  it("④ KETTE — la forme objet continue de perdre ses Zuordnungen et ses Ereignisse", async () => {
    // La garde ne doit pas avoir été affaiblie pour le cas nominal : ce qui
    // NOMME le chantier supprimé doit toujours partir.
    await sSet("state:fuhrpark", { fahrzeuge: [{ id: "f1" }], einstellungen: { verbrauchAuto: 7 },
      zuordnungen: [{ id: "z1", baustelle: ZIEL }, { id: "z2", baustelle: "P-9999" }],
      ereignisse: [{ id: "e1", baustelle: ZIEL }], kfzKosten: [{ id: "k1", baustelle: ZIEL }] });
    await baustelleSidecarsLoeschen(plan(), { wer: "Nina Brandt", grund: "storniert" });

    const S = await sGet("state:fuhrpark", {});
    expect(S.fahrzeuge, "les véhicules RESTENT").toHaveLength(1);
    expect(S.einstellungen, "et les réglages aussi").toEqual({ verbrauchAuto: 7 });
    expect(S.zuordnungen.map((x) => x.id), "seule l'affectation du chantier supprimé part").toEqual(["z2"]);
    expect(S.ereignisse, "les événements du chantier supprimé partent").toEqual([]);
    expect(S.kfzKosten, "les coûts du chantier supprimé aussi").toEqual([]);
  });

  // ---------- ⑤ KETTE : la porte du CHARGEMENT, celle qui rendait grave ----------
  it("⑤ KETTE — la REPRISE (demandée, après son aperçu) ne perd pas le parc non plus", async () => {
    // C'est ce chemin-là qui rendait le défaut dangereux : la branche était
    // rejouée sans que personne n'ait cliqué. HOTFIX 06.11.2026 : plus aucune
    // reprise ne part seule ; celle qu'on demande rejoue `speicher` ici parce
    // que le Kasten n'est plus planifié (2 bis) et que le plan est celui noté.
    await sSet("state:fuhrpark", NACKT);
    const leer = [{ tag: "KW38", blocks: [] }];
    const kid = kaskadeId(KASKADE_ART_BAUSTELLE, [ZIEL]);
    await absichtSchreiben({ id: kid, art: KASKADE_ART_BAUSTELLE, ziele: [ZIEL], zweige: ["speicher"], wer: "Nina Brandt",
      planAbdruck: kaskadePlanAbdruck(baustellenLoeschplan(leer, { baustellen: [ZIEL] })) });

    const akteur = { name: "Nina Brandt", drole: "master" };
    const vorschau = await kaskadeWiederaufnahmeVorschau(kid, { weeks: leer, akteur });
    expect(vorschau.nurZweige, "l'aperçu nomme ce qui repart").toEqual(["speicher"]);
    const raus = await baustelleKaskadeWiederaufnehmen(kid, { vorschau, weeks: leer, akteur });
    expect(raus.kaskadeGeschlossen, "la reprise a bien rejoué la cascade, et l'a fermée").toBe(true);

    const nachher = await sGet("state:fuhrpark", null);
    expect(Array.isArray(nachher), "et le parc a gardé sa forme").toBe(true);
    expect((await fuhrparkRepository.uebersicht()).fahrzeuge,
      "personne n'a rien perdu").toHaveLength(2);
  });
});
