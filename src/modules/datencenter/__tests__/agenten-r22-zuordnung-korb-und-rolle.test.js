// ============================================================
//  R22 · DATENCENTER — TROIS MESURES SUR LA PIÈCE, LA CORBEILLE ET LE PROFIL.
//
//  CE QUI L'A FAIT NAÎTRE. Le dossier R22 (rubriques A9 « l'écran », A10
//  « orphelins et cascades », A1 « les droits du lieu ») demande trois
//  choses au Datencenter : que la Zuordnung affichée DISE quelque chose à
//  un humain (TEST 42 — « chercher par nom, par numéro, par chantier ; la
//  fiche dit tout et sa source »), que le compteur des pièces à traiter
//  compte les pièces à traiter, et que la ligne écrite dans le module lui
//  même — « un arrêt maladie lu par la Materialwirtschaft est une faute »
//  (logic.js l. 55-61) — tienne pour TOUS ceux qui n'ont pas le droit.
//
//  CE QUI EST MESURÉ ICI, jamais supposé : les fonctions pures du module
//  (`sammleDokumente`, `filtereDokumente`, `wendeOverlayAn`,
//  `datencenterBadge`, `bearbBilanz`, `kategorienFuer`), exercées avec les
//  formes que les sources produisent réellement — un `maDokument` porte
//  `mitarbeiterId`, jamais le nom ; un document retiré porte
//  `{geloescht:true}` dans l'overlay ; le hook appelle la logique avec
//  `drole = ""` quand la prop n'arrive pas (hooks.js l. 166).
//
//  CE QUE CE BANC NE TRANCHE PAS : QUI doit voir quoi. Le module écrit que
//  le routage « n'est PAS une restriction de sécurité » (l. 26-28) et pose
//  pourtant une liste VERTRAULICH (l. 49). Laquelle des deux phrases est la
//  règle de la maison est une décision de le propriétaire, pas du banc ; ce qui est
//  mesuré, c'est seulement que les deux ne peuvent pas être vraies en même
//  temps pour un profil vide.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  sammleDokumente, filtereDokumente, wendeOverlayAn, datencenterBadge,
  bearbBilanz, kategorienFuer, zaehleNachKategorie, katMeta,
} from "../logic.js";

// --- Les formes RÉELLES des sources, reprises de repository.js#quellen() ---

/** Une pièce du personnel telle que `verwaltung.maDokumente` la porte :
 *  l'identité de la personne y est une CLÉ (`mitarbeiterId`), jamais un nom. */
const personalakte = () => ({
  verwaltung: {
    dokumentTypen: [{ id: "t1", name: "G25" }],
    maDokumente: [{
      id: "m1", mitarbeiterId: "fv4sfx5", typId: "t1", dateiId: "f9",
      fname: "Zeugnis.pdf", ausgestelltAm: "2026-07-01",
    }],
  },
});

/** RÉPARATION 02.09.2026 (agents) : le NOM de la personne n'est pas dans
 *  `state:verwaltung` — il vit dans `app:stammdaten`. `quellen()` en tire
 *  désormais un annuaire {id, name} et le passe au centre sous `mitarbeiter` ;
 *  c'est cette source-là qui manquait au banc, sans quoi aucune réparation ne
 *  pouvait faire apparaître « Hans Müller » nulle part. Sans annuaire (droits,
 *  clé absente), la clé nue reste le repli — d'où le premier test ci-dessous,
 *  qui garde sa valeur. */
const personalakteMitStamm = () => ({
  ...personalakte(),
  mitarbeiter: [{ id: "fv4sfx5", name: "Hans Müller" }],
});

/** Un Leistungsnachweis, la source la plus banale du centre. */
const einLn = () => ({
  weeks: [{ tag: "KW30", monday: new Date(2026, 6, 20).toISOString(),
    blocks: [{ titles: ["Speyer Bf", "", "", "", "", "", ""], days: [], pers: [], mat: [] }] }],
  lnState: { "KW30|0|0": { st: "hochgeladen", fileId: "f1", fname: "LN_speyer.pdf",
    wer: "Ben", ts: "2026-07-20T08:00:00Z" } },
});

describe("R22 · garde-fou du banc — on mesure bien la bonne source", () => {
  it("les deux formes de source produisent bien un document du centre", () => {
    expect(sammleDokumente(personalakte())).toHaveLength(1);
    expect(sammleDokumente(einLn())).toHaveLength(1);
    expect(zaehleNachKategorie(sammleDokumente(personalakte()))).toEqual({ ma_dokument: 1 });
    expect(katMeta("ma_dokument").label).toBe("Mitarbeiter-Dokumente");
  });
});

// ------------------------------------------------------------
//  ① LA ZUORDNUNG D'UNE PIÈCE DU PERSONNEL EST UNE CLÉ BRUTE.
//
//  logic.js l. 219 :  bezug: d.mitarbeiterId || "",
//  DatencenterView.jsx l. 201 :  <td>{d.bezug || "—"}</td>
//
//  Le geste juste vit VINGT-CINQ LIGNES PLUS HAUT, dans le même fichier :
//  un document de véhicule résout sa clé en plaque lisible
//  (`fzName(d.fahrzeugId)`, l. 187-190 et 195). Le document d'une personne,
//  lui, imprime `fv4sfx5` dans la colonne « Zuordnung » — et comme
//  `filtereDokumente` cherche dans `bezug`, chercher l'homme par son nom ne
//  ramène jamais sa pièce.
//
//  SCÉNARIO : le propriétaire ouvre le Datencenter et tape « Hans Müller » pour
//  retrouver son certificat G25. Le certificat est là, la ligne existe,
//  elle s'appelle « Zeugnis.pdf » et sa Zuordnung dit « fv4sfx5 ».
//  Zéro résultat. TEST 42, clause « chercher par nom » : non tenue.
// ------------------------------------------------------------
describe("R22 · A9/TEST 42 — la pièce d'une personne se cherche par son nom", () => {
  it("la Zuordnung imprimée est aujourd'hui la clé nue (état constaté)", () => {
    // Sans annuaire, la clé nue reste le repli : une pièce du personnel sans
    // Zuordnung du tout serait pire qu'une pièce mal nommée (n°168).
    const d = sammleDokumente(personalakte());
    expect(d[0].bezug).toBe("fv4sfx5");
  });

  it("chercher « Hans Müller » ramène le G25 de Hans Müller", () => {
    const d = sammleDokumente(personalakteMitStamm());
    // La recherche porte sur name/bezug/wer/label — et aucun des quatre ne
    // portait le nom de l'homme : `wer` reste vide pour un maDokument (il n'a
    // pas d'auteur), c'est donc la ZUORDNUNG qui nomme la personne.
    expect(d[0].wer).toBe("");
    expect(filtereDokumente(d, { suche: "Hans Müller" })).toHaveLength(1);
  });

  it("… et la casse ne change rien (Wortlaut 169) une fois le nom là", () => {
    const d = sammleDokumente(personalakteMitStamm());
    expect(filtereDokumente(d, { suche: "hans müller" })).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  ② LA CORBEILLE OUVERTE, LE COMPTEUR COMPTE LA CORBEILLE.
//
//  hooks.js l. 191-194 :
//      const alle = useMemo(() => wendeOverlayAn(roh, einst.dokumente || {},
//        { papierkorb, statusOverlay: statusQ.data || {} }), …)
//  hooks.js l. 196 :  const zahlen = useMemo(() => bearbBilanz(meine), [meine]);
//  hooks.js l. 214 :  bilanz: zahlen, badge: datencenterBadge(alle, drole),
//
//  `papierkorb` est un état d'ÉCRAN (un bouton, DatencenterView l. 100-101).
//  Il entre dans `alle`, et `alle` nourrit le badge de navigation et le
//  bandeau KPI. Quand la corbeille est ouverte, `wendeOverlayAn` ne rend
//  QUE les pièces retirées — le badge « à traiter » et les quatre chiffres
//  du bandeau se mettent donc à décrire la corbeille.
//
//  SCÉNARIO : une pièce, retirée hier. Le Datencenter affiche « 0 à
//  traiter ». le propriétaire clique sur 🗑 pour vérifier ce qu'il y a dedans : le
//  bandeau passe à « Neu 1 » et le badge à 1. Rien n'est arrivé, aucune
//  pièce n'attend — le chiffre décrit une poubelle.
// ------------------------------------------------------------
describe("R22 · A9 — la corbeille ne fabrique pas du travail à faire", () => {
  const retire = () => {
    const roh = sammleDokumente(einLn());
    return { roh, overlay: { [roh[0].id]: { geloescht: true } } };
  };

  it("corbeille fermée : la pièce retirée ne compte pour rien (état sain)", () => {
    const { roh, overlay } = retire();
    const alle = wendeOverlayAn(roh, overlay, { papierkorb: false, statusOverlay: {} });
    expect(alle).toHaveLength(0);
    expect(datencenterBadge(alle, "master")).toBe(0);
    expect(bearbBilanz(alle).offen).toBe(0);
  });

  it("corbeille ouverte : le badge et le bilan ne comptent toujours rien", () => {
    const { roh, overlay } = retire();
    // Exactement ce que le hook calcule quand `papierkorb` vaut true.
    const alle = wendeOverlayAn(roh, overlay, { papierkorb: true, statusOverlay: {} });
    expect(alle).toHaveLength(1);          // la corbeille montre bien la pièce
    expect(alle[0].geloescht).toBe(true);  // elle est bien marquée retirée
    expect(datencenterBadge(alle, "master"), "badge nourri par la corbeille").toBe(0);
    expect(bearbBilanz(alle).offen, "bandeau KPI nourri par la corbeille").toBe(0);
  });
});

// ------------------------------------------------------------
//  ③ UN PROFIL VIDE OUVRE LA SANTÉ ET LA PAIE.
//
//  logic.js l. 51-52 :
//      export function kategorienFuer(drole) {
//        if (!drole || ALLES_ROLLEN.includes(drole)) return KATEGORIEN.map((k) => k.id);
//
//  Le repli du bas de la fonction (l. 55-61) refuse `au`, `ma_dokument` et
//  `lohn` à un profil sans domaine propre, et son commentaire dit pourquoi :
//  « un arrêt maladie lu par la Materialwirtschaft […] c'est une faute ».
//  Le `!drole` de la première ligne, lui, ouvre TOUT — et hooks.js l. 166
//  déclare précisément `{ drole = "" } = {}` : la valeur par défaut du hook
//  est celle qui donne tous les droits.
//
//  SCÉNARIO : DatencenterView est monté sans sa prop `drole` (elle vaut ""
//  par défaut, DatencenterView.jsx l. 30) — un rendu avant que la session
//  ait posé le profil suffit. `nurMeineKategorien` laisse alors passer les
//  Lohnabrechnungen et les Krankmeldungen de tout le monde, et le bandeau
//  les compte.
//
//  RÈGLE MÉTIER : ce banc ne décide pas si un profil vide doit tout voir ou
//  rien voir. Il mesure que la maison ne peut pas dire les deux.
// ------------------------------------------------------------
describe("R22 · A1 — les droits du lieu ne dépendent pas d'une prop absente", () => {
  it("le repli nommé tient sa promesse pour un profil sans domaine (état sain)", () => {
    const erlaubt = kategorienFuer("material");
    for (const heikel of ["au", "ma_dokument", "lohn"]) expect(erlaubt).not.toContain(heikel);
  });

  it("un profil VIDE n'en obtient pas davantage qu'un profil sans domaine", () => {
    // "" est la valeur par défaut de hooks.js l. 166 et de la vue l. 30.
    const leer = kategorienFuer("");
    for (const heikel of ["au", "ma_dokument", "lohn"])
      expect(leer, `${heikel} ouvert à un profil vide`).not.toContain(heikel);
  });

  it("… et un profil absent (undefined) non plus", () => {
    const ohne = kategorienFuer(undefined);
    expect(ohne).not.toContain("lohn");
  });
});
