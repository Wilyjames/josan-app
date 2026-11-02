// ============================================================
//  03.09.2026 (soir · CORRECTEUR R01) — LES TROIS ROUGES DE LA RONDE 4
//  ÉTAIENT UN SEUL DÉFAUT, TROIS FOIS : L'INSTRUMENT FIGEAIT UN ÉTAT.
//
//  K-1545, K-1393, K-1569 sont arrivés ce soir comme trois défauts
//  d'application. Les trois bancs de mesure du couloir (messung-r01-k1545,
//  messung-r01-k1393, messung-r01-k1569) ont rendu le même verdict :
//  nicht_reproduziert. Ce banc-ci ne remesure rien : il PROUVE LA
//  RÉPARATION, en rejouant les jugements sortis des `page.evaluate` vers
//  scripts/v10/schirm/proben/_lohn-urteil.mjs — le seul endroit où un
//  jugement de sonde peut être exécuté sans navigateur, donc prouvé.
//
//  CHAQUE it() REJOUE LE CHIFFRE LU À L'ÉCRAN, pas un cas inventé :
//   · K-1545 · SCHIRM-COULOIR-A-RONDE4.json > sondes[lohn-a1-freigabe-
//     gesperrt] : état de départ true → lu false après le clic, toast null,
//     langue de-DE — ROUGE 30/33.
//   · K-1569 · SCHIRM-COULOIR-A-RONDE4-KATALOG.json : P-R01-GERING36 lu
//     ["","1","","","","","","","","","","",""] et title « 150 SA » sur le
//     code 150 — ROUGE 11/13.
//   · K-1393 · SCHIRM-COULOIR-A-RONDE4.json > sondes[lohn-etalon-sechs-
//     flaechen] : ligne T14-MA-B d'août 2026, les neuf colonnes telles
//     quelles — ROUGE 28/29.
//
//  AUCUN it.fails ici : un défaut réparé se prouve en VERT.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  planFreigabeProbe, jugeRefusFreigabe,
  jugeKatalogTemoin, estHeritee,
  jugeEtalonZeile, euroLu,
} from "../../../../scripts/v10/schirm/proben/_lohn-urteil.mjs";

const CANDIDAT = "P-R01-WERKSTUDENT";
const TYP_DOK = "Arbeitserlaubnis";

// ------------------------------------------------------------------
//  K-1545 — LE VERROU A UN SENS
// ------------------------------------------------------------------
describe("K-1545 · le refus de Lohn-Freigabe se mesure dans le sens VERROUILLÉ", () => {
  it("case trouvée COCHÉE (l'état réel du lauf de 23h07) : la sonde ramène au sol AVANT de mesurer", () => {
    const plan = planFreigabeProbe(true);
    expect(plan.lisible).toBe(true);
    expect(plan.normaliserAvantBlocage, "trouvée cochée → on décoche d'abord (retirer est permis)").toBe(true);
    // Le sens mesuré ne dépend JAMAIS de l'état trouvé : c'est toujours
    // celui que le blocage documentaire interdit — accorder la Freigabe.
    expect(plan.sensMesure).toEqual({ depuis: false, vers: true });
  });

  it("case trouvée décochée : même sens mesuré, aucune normalisation", () => {
    const plan = planFreigabeProbe(false);
    expect(plan.normaliserAvantBlocage).toBe(false);
    expect(plan.sensMesure).toEqual({ depuis: false, vers: true });
  });

  it("case ILLISIBLE : échec d'INSTRUMENT nommé, jamais un défaut d'application", () => {
    const plan = planFreigabeProbe(null);
    expect(plan.lisible).toBe(false);
    expect(plan.mesurerRefus).toBe(false);
    expect(plan.motif).toMatch(/instrument, pas application/);
  });

  it("LE ROUGE DE 23h07 REJOUÉ : décocher sous blocage passe, et n'est PAS un refus manqué", () => {
    // Ce que l'ancienne sonde faisait : partir de true, cliquer, lire false,
    // et appeler cela « la case BOUGE malgré le blocage ». Le geste joué
    // était une RÉVOCATION, que rien n'interdit — donc aucun toast.
    const ancien = jugeRefusFreigabe({
      avantClic: true, apresClic: false, toast: null,
      aufDeutsch: true, candidat: CANDIDAT, typDok: TYP_DOK,
    });
    expect(ancien.ok, "l'ancienne mesure était rouge — exactement le rouge lu").toBe(false);
    expect(ancien.refusReel).toBe(false);
    expect(ancien.refusNomme).toBe(false);
  });

  it("APRÈS RÉPARATION : le sens accordé est refusé, case immobile et toast qui NOMME", () => {
    const neuf = jugeRefusFreigabe({
      avantClic: false, apresClic: false,
      toast: { classe: "toast err", texte: `Lohn-Freigabe gesperrt: ${CANDIDAT} — ${TYP_DOK} (abgelaufen)` },
      aufDeutsch: true, candidat: CANDIDAT, typDok: TYP_DOK,
    });
    expect(neuf.refusReel, "la case n'a pas bougé : le refus est RÉEL").toBe(true);
    expect(neuf.refusNomme, "le toast nomme l'homme ET le document").toBe(true);
    expect(neuf.ok).toBe(true);
  });

  it("un toast qui ne nomme PAS reste rouge — la réparation n'a rien relâché", () => {
    const muet = jugeRefusFreigabe({
      avantClic: false, apresClic: false,
      toast: { classe: "toast err", texte: "Lohn-Freigabe gesperrt" },
      aufDeutsch: true, candidat: CANDIDAT, typDok: TYP_DOK,
    });
    expect(muet.refusReel).toBe(true);
    expect(muet.refusNomme, "sans le nom du salarié ni du document, le toast ne vaut rien").toBe(false);
    expect(muet.ok).toBe(false);
    // Et une case qui bouge VRAIMENT dans le sens verrouillé reste rouge.
    const perce = jugeRefusFreigabe({
      avantClic: false, apresClic: true,
      toast: { classe: "toast err", texte: `${CANDIDAT} ${TYP_DOK} gesperrt` },
      aufDeutsch: true, candidat: CANDIDAT, typDok: TYP_DOK,
    });
    expect(perce.refusReel, "accorder la Freigabe sous blocage DOIT rester rouge").toBe(false);
  });
});

// ------------------------------------------------------------------
//  K-1569 — LE TITLE D'UNE CELLULE REMPLIE N'EST PAS UNE TRONCATURE
// ------------------------------------------------------------------
const LIBELLES = ["100 SI", "150 SA", "175 SA W", "200 ARB", "225 ARB W", "250 BE",
  "275 MO LF", "300 SAS", "325 BÜP", "350 HBÜP", "375 HIB", "400 ATWS B", "425 WS HFE"];
const CODES = LIBELLES.map((l) => l.split(" ")[0]);

/** La cellule telle que l'app la rend (src/legacy/App.jsx l.6744-6749) :
 *  remplie → title = libellé, placeholder = « · » ; vide → décomposition. */
const celluleApp = ({ code, libelle, valeur, std, zusatz }) => {
  const gesetzt = valeur != null && valeur !== "";
  if (gesetzt) return { code, valeur, placeholder: "·", title: libelle };
  const erbt = Math.round((std + zusatz) * 100) / 100;
  const eur = (n) => (n % 1 === 0 ? String(n) : n.toFixed(2).replace(/0$/, "")).replace(".", ",");
  return {
    code, valeur: "", placeholder: eur(erbt),
    title: `${eur(std)} € ${zusatz < 0 ? "−" : "+"} ${eur(Math.abs(zusatz))} € = ${eur(erbt)} €/h`,
  };
};

describe("K-1569 · les deux rouges du catalogue n'en font qu'UN, et il est d'instrument", () => {
  const STD = 16.5;
  const treizeSalies = LIBELLES.map((libelle, i) => celluleApp({
    code: CODES[i], libelle, std: STD, zusatz: 0,
    // LE FAIT LU À L'ÉCRAN : « 1 » sur le 2e des 13 codes, et lui seul.
    valeur: i === 1 ? "1" : "",
  }));

  it("le témoin sali reproduit LES DEUX ROUGES lus — et le second découle du premier", () => {
    // La cellule du code 150 porte « 1 » : elle n'hérite plus…
    expect(estHeritee(treizeSalies[1])).toBe(false);
    // …donc l'app y rend le libellé de la fonction, « 150 SA ». Ce n'est
    // pas une troncature : c'est le title que l'app promet à cet état.
    expect(treizeSalies[1].title).toBe("150 SA");
    const v = jugeKatalogTemoin(treizeSalies, STD, LIBELLES);
    expect(v.temoinPur, "rouge (a) : le témoin d'héritage pur porte un taux explicite").toBe(false);
    expect(v.salies).toEqual([{ code: "150", valeur: "1" }]);
  });

  it("APRÈS RÉPARATION : l'arithmétique se juge sur les HÉRITÉES et tient — l'app n'est plus accusée", () => {
    const v = jugeKatalogTemoin(treizeSalies, STD, LIBELLES);
    expect(v.arithmetiqueOk, "les 12 cellules héritées sont cohérentes").toBe(true);
    // La cellule explicite n'est pas comptée en échec : elle est NOMMÉE.
    expect(v.echecs).toEqual([]);
    const explicite = v.juges.find((j) => j.genre === "explicite");
    expect(explicite.titleConforme, "l'app tient sa parole même là : title = libellé").toBe(true);
    expect(explicite.motif).toMatch(/taux explicite/);
  });

  it("témoin PROPRE (le sol rendu) : pur, cohérent, aucun échec", () => {
    const propres = LIBELLES.map((libelle, i) => celluleApp({ code: CODES[i], libelle, std: STD, zusatz: i === 0 ? 2 : 0, valeur: "" }));
    const v = jugeKatalogTemoin(propres, STD, LIBELLES);
    expect(v.temoinPur).toBe(true);
    expect(v.arithmetiqueOk).toBe(true);
    expect(v.salies).toEqual([]);
    // Et le Zusatz de 2 €/h est bien lu : 16,5 + 2 = 18,5.
    expect(v.juges[0]).toMatchObject({ base: 16.5, zu: 2, total: 18.5 });
  });

  it("LA RÉPARATION N'AVEUGLE PAS : une décomposition FAUSSE sur une héritée reste rouge", () => {
    const menteuses = LIBELLES.map((libelle, i) => celluleApp({ code: CODES[i], libelle, std: STD, zusatz: 0, valeur: "" }));
    menteuses[3] = { code: "200", valeur: "", placeholder: "18,5", title: "16,5 € + 0 € = 16,5 €/h" };
    const v = jugeKatalogTemoin(menteuses, STD, LIBELLES);
    expect(v.arithmetiqueOk, "placeholder qui contredit le title : rouge").toBe(false);
    expect(v.echecs.map((e) => e.code)).toEqual(["200"]);
  });

  it("un témoin ENTIÈREMENT sali ne prouve plus rien, et le banc le DIT", () => {
    const toutes = LIBELLES.map((libelle, i) => celluleApp({ code: CODES[i], libelle, std: STD, zusatz: 0, valeur: "9" }));
    const v = jugeKatalogTemoin(toutes, STD, LIBELLES);
    expect(v.arithmetiqueOk, "zéro cellule héritée = zéro preuve").toBe(false);
    expect(v.salies).toHaveLength(13);
  });
});

// ------------------------------------------------------------------
//  K-1393 — L'IDENTITÉ, JAMAIS UN EURO GRAVÉ SUR UN HOMME VIVANT
// ------------------------------------------------------------------
describe("K-1393 · l'étalon des six surfaces se juge par identité", () => {
  // La ligne LUE À L'ÉCRAN le 03.09 (RONDE4), telle quelle.
  const LIGNE_LUE = ["T14-MA-B🤒 3 KRANK🏖 2 URLAUBABW. BEZ. 288,00 €", "2", "15:00",
    "270,00 €", "63,29 €", "621,29 €", "–", "621,29 €", "▾"];

  it("« 270,00 € » se lit 270 ; « – » se lit 0 ; l'illisible se dit null", () => {
    expect(euroLu("270,00 €")).toBe(270);
    expect(euroLu("–")).toBe(0);
    expect(euroLu("1.234,56 €")).toBe(1234.56);
    expect(euroLu("kein Satz")).toBe(null);
  });

  it("LA LIGNE LUE À L'ÉCRAN PASSE : 270 + 63,29 + 288 = 621,29 et 621,29 − 0 = 621,29", () => {
    const v = jugeEtalonZeile(LIGNE_LUE);
    expect(v.grund).toBe(270);
    expect(v.abwBez, "les absences payées vivent dans la cellule du nom").toBe(288);
    expect(v.identiteBrutto, "logic.js l.335, retrouvée à l'écran").toBe(true);
    expect(v.identiteAuszahlung).toBe(true);
    expect(v.ok, "l'app n'a pas bronché — c'est la sonde qui figeait 0,00 €").toBe(true);
  });

  it("LE CAS DU 27.08 PASSE AUSSI : Grundlohn 0,00 € quand le trou est NOMMÉ", () => {
    const nomme = ["T14-MA-B 1× OHNE SATZ", "1", "8:30", "0,00 €", "0,00 €", "0,00 €", "–", "0,00 €", "▾"];
    const v = jugeEtalonZeile(nomme);
    expect(v.grundlohnActif).toBe(false);
    expect(v.trouLicite, "« ohne Satz » nomme le trou : licite").toBe(true);
    expect(v.ok).toBe(true);
  });

  it("UN TROU MUET RESTE ROUGE — la réparation n'a rien relâché", () => {
    const muet = ["T14-MA-B", "1", "8:30", "0,00 €", "0,00 €", "0,00 €", "–", "0,00 €", "▾"];
    const v = jugeEtalonZeile(muet);
    expect(v.trouLicite, "zéro sans un mot : rouge").toBe(false);
    expect(v.ok).toBe(false);
  });

  it("UNE IDENTITÉ ROMPUE RESTE ROUGE — un euro perdu entre Brutto et Auszahlung", () => {
    const faux = [...LIGNE_LUE];
    faux[7] = "620,29 €"; // Auszahlung amputée d'un euro
    const v = jugeEtalonZeile(faux);
    expect(v.identiteBrutto).toBe(true);
    expect(v.identiteAuszahlung, "621,29 − 0 ≠ 620,29").toBe(false);
    expect(v.ok).toBe(false);
    // Et un Brutto qui ne fait pas la somme de ses parts : rouge aussi.
    const faux2 = [...LIGNE_LUE];
    faux2[4] = "60,00 €";
    expect(jugeEtalonZeile(faux2).identiteBrutto).toBe(false);
  });

  it("une ligne tronquée est un échec d'INSTRUMENT nommé, pas un verdict sur l'app", () => {
    const v = jugeEtalonZeile(["T14-MA-B", "2"]);
    expect(v.ok).toBe(false);
    expect(v.motif).toMatch(/ligne illisible/);
  });
});
