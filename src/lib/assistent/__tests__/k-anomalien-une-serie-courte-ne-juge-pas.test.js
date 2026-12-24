// ============================================================
//  LOT K · LE BANC DE « NOMMER UNE ANOMALIE ».
//
//  CE QU'IL GARDE, dans l'ordre d'importance :
//   ① PLUS DE MINIMUM INVENTÉ (ordre du Chef, 24.12.2026 ; hier cinq points). Le
//     calcul se fait dès le premier point et dit sur combien il s'appuie ; un
//     appelant peut encore demander plus, et la série courte rend son motif.
//   ② L'ANOMALIE NE DÉPLACE PAS LA RÈGLE QUI LA JUGE. Avec une moyenne, un
//     point énorme tire la règle vers lui et finit par ne plus dépasser. Avec
//     la médiane, non. Ce banc le montre par le cas qui l'a décidé.
//   ③ UNE SÉRIE PLATE N'A PAS D'ANOMALIE, et son écart nul ne sert pas de
//     diviseur.
//   ④ LE SEUIL EST PORTÉ PAR LA RÉPONSE. Qui lit voit le seuil qui l'a
//     produite ; l'étalon interdit le seuil invisible autant que le seuil
//     inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { anomalien, reiheMessen, satzSchluessel, GRUND, MINDEST_PUNKTE, SCHWELLE }
  from "../anomalien.js";

/** Un point lu, à la forme d'un côté de `vergleichen.js`. */
const pt = (titel, wert, quelle = "planung/wochenLots.stundenJePerson") =>
  ({ titel, wert, gemessen: true, quelle });
/** Un point NON lu, avec son motif. */
const trou = (titel, grund = "plan_ungelesen") =>
  ({ titel, gemessen: false, grund, quelle: "planung/wochenLots.stundenJePerson" });

describe("K · une série courte juge aussi, et dit sur combien de points", () => {
  it("quatre points lus : le verdict, avec son compte ; l’appelant qui en demande cinq reçoit le motif", () => {
    const r = anomalien({ punkte: [pt("KW 36", 100), pt("KW 37", 102), pt("KW 38", 98), pt("KW 39", 400)] });
    expect(r.gemessen).toBe(true);
    expect(r.gelesene).toBe(4);
    expect(r.ausreisser.map((a) => a.titel)).toEqual(["KW 39"]);
    expect(r.mindestens).toBe(MINDEST_PUNKTE);
    const fuenf = reiheMessen([pt("KW 36", 100), pt("KW 37", 102), pt("KW 38", 98), pt("KW 39", 400)], { mindestens: 5 });
    expect(fuenf.grund).toBe(GRUND.ZU_KURZ);
    expect(satzSchluessel(fuenf)).toBe("anomalie.reihe_zu_kurz");
  });

  it("deux points : aucun ne sort, chacun est aussi loin du milieu que l’autre ; sans aucun point, le motif", () => {
    const r = reiheMessen([pt("a", 1), pt("b", 99)]);
    expect(r.mindestens).toBe(1);
    expect(r.ausreisser).toHaveLength(0);
    expect(reiheMessen([])).toMatchObject({ gemessen: false, grund: "nichts_gelesen" });
  });

  it("« je ne trouve rien » et « je ne peux pas chercher » ne se disent pas pareil", () => {
    const courte = anomalien({ punkte: [] });
    const plate = anomalien({ punkte: [pt("a", 5), pt("b", 5), pt("c", 5), pt("d", 5), pt("e", 5)] });
    const sage = anomalien({ punkte: [pt("a", 10), pt("b", 11), pt("c", 9), pt("d", 10), pt("e", 11)] });
    expect(new Set([satzSchluessel(courte), satzSchluessel(plate), satzSchluessel(sage)]).size).toBe(3);
  });
});

describe("K · l'anomalie ne déplace pas la règle qui la juge", () => {
  // LE CAS QUI A DÉCIDÉ LE CHOIX. Huit semaines à cent heures, une à mille.
  // Avec la MOYENNE (200) et l'écart-type, le point à 1000 dépasse de deux
  // écarts environ et peut passer sous un seuil de trois ; plus il est gros,
  // plus il gonfle la règle qui doit le juger. Avec la médiane, la règle ne
  // bouge pas.
  const serie = [pt("1", 100), pt("2", 101), pt("3", 99), pt("4", 100),
    pt("5", 102), pt("6", 98), pt("7", 100), pt("8", 1000)];

  it("le point énorme est nommé, et la médiane n'a pas bougé", () => {
    const r = anomalien({ punkte: serie });
    expect(r.gemessen).toBe(true);
    expect(r.median, "la médiane a été tirée par l'anomalie").toBeLessThan(110);
    expect(r.ausreisser).toHaveLength(1);
    expect(r.ausreisser[0].titel).toBe("8");
    expect(r.ausreisser[0].richtung).toBe("hoch");
  });

  it("et il dit DE COMBIEN, pas seulement « il sort »", () => {
    const r = anomalien({ punkte: serie });
    const a = r.ausreisser[0];
    // « trois fois l'écart habituel » ne dit rien à qui veut agir ;
    // « 900 au-dessus de la médiane » si.
    expect(a.ueberMedian).toBeGreaterThan(800);
    expect(a.abstand).toBeGreaterThan(SCHWELLE);
    expect(a.quelle, "une anomalie sans sa source ne se vérifie pas").toBeTruthy();
  });

  it("une série sage ne produit aucune anomalie", () => {
    const r = anomalien({ punkte: [pt("1", 100), pt("2", 101), pt("3", 99), pt("4", 100), pt("5", 102)] });
    expect(r.gemessen).toBe(true);
    expect(r.ausreisser).toHaveLength(0);
    expect(satzSchluessel(r)).toBe("anomalie.keine");
  });
});

describe("K · une série plate n'a pas d'anomalie, et ne divise pas par zéro", () => {
  it("cinq points égaux : aucun verdict, et le motif le nomme", () => {
    const r = anomalien({ punkte: [pt("a", 7), pt("b", 7), pt("c", 7), pt("d", 7), pt("e", 7)] });
    expect(r.streuung).toBe(0);
    expect(r.ausreisser).toHaveLength(0);
    expect(r.grund).toBe(GRUND.KEINE_STREUUNG);
    expect(satzSchluessel(r)).toBe("anomalie.reihe_flach");
  });

  it("aucun écart rendu n'est infini ni NaN", () => {
    const r = anomalien({ punkte: [pt("a", 7), pt("b", 7), pt("c", 7), pt("d", 7), pt("e", 99)] });
    for (const a of r.ausreisser) {
      expect(Number.isFinite(a.abstand), "un écart infini est sorti du module").toBe(true);
      expect(Number.isFinite(a.ueberMedian)).toBe(true);
    }
  });
});

describe("K · les trous de la série sont nommés, jamais comblés", () => {
  it("un point non lu ne vaut pas zéro et ne tire pas la médiane", () => {
    const avec = anomalien({ punkte: [pt("1", 100), pt("2", 101), trou("3"), pt("4", 99), pt("5", 100), pt("6", 102)] });
    expect(avec.gelesene).toBe(5);
    expect(avec.punkte).toBe(6);
    expect(avec.ungelesen).toHaveLength(1);
    expect(avec.ungelesen[0].titel).toBe("3");
    expect(avec.ungelesen[0].grund).toBe("plan_ungelesen");
    expect(avec.median, "un trou compté comme zéro aurait effondré la médiane").toBeGreaterThan(90);
  });

  it("une anomalie trouvée sur une série trouée le DIT dans sa clé", () => {
    const r = anomalien({ punkte: [pt("1", 100), pt("2", 101), trou("3"), pt("4", 99),
      pt("5", 100), pt("6", 900)] });
    expect(r.ausreisser.length).toBeGreaterThan(0);
    expect(satzSchluessel(r)).toBe("anomalie.gefunden.mit_luecke");
  });

  it("aucun point lu : le module ne mesure pas, il le nomme", () => {
    const r = anomalien({ punkte: [trou("1"), trou("2"), trou("3")] });
    expect(r.gemessen).toBe(false);
    expect(r.grund).toBe(GRUND.NICHTS_GELESEN);
    expect(satzSchluessel(r)).toBe("anomalie.nichts_gelesen");
  });
});

describe("K · le seuil est porté par la réponse, jamais caché", () => {
  it("la réponse dit le seuil qui l'a produite et le minimum exigé", () => {
    const r = anomalien({ punkte: [pt("a", 1), pt("b", 1), pt("c", 1), pt("d", 1), pt("e", 9)] });
    expect(r.schwelle).toBe(SCHWELLE);
    expect(r.mindestens).toBe(MINDEST_PUNKTE);
  });

  it("un autre seuil change le verdict, et la réponse le dit aussi", () => {
    const serie = [pt("1", 100), pt("2", 101), pt("3", 99), pt("4", 100), pt("5", 106)];
    const strict = anomalien({ punkte: serie, schwelle: 20 });
    const large = anomalien({ punkte: serie, schwelle: 2 });
    expect(strict.schwelle).toBe(20);
    expect(large.schwelle).toBe(2);
    expect(large.ausreisser.length).toBeGreaterThanOrEqual(strict.ausreisser.length);
  });
});

describe("K · le droit, et ce que le module ne fait pas", () => {
  it("sans droit, rien n'est mesuré", () => {
    const r = anomalien({ darf: false, punkte: [pt("a", 1), pt("b", 2), pt("c", 3), pt("d", 4), pt("e", 99)] });
    expect(r.gemessen).toBe(false);
    expect(r.grund).toBe(GRUND.KEIN_RECHT);
    expect(r.ausreisser).toHaveLength(0);
    expect(r.gesten).toHaveLength(0);
  });

  it("aucun geste n'écrit, et aucun geste n'est proposé sans rien à voir", () => {
    const rien = anomalien({ punkte: [pt("a", 1), pt("b", 1), pt("c", 1), pt("d", 1), pt("e", 1)] });
    expect(rien.gesten).toHaveLength(0);
    const quelque = anomalien({ punkte: [pt("a", 1), pt("b", 1), pt("c", 1), pt("d", 1), pt("e", 90)] });
    for (const g of quelque.gesten) expect(g.art).toBe("navigation");
  });
});

// ============================================================
//  LE GARDE QUI AURAIT PRIS LES DEUX. Un geste de navigation vise une VUE.
//  J'avais ecrit `view: "statistik"`, qui ne designe aucun ecran : c'est un
//  nom de GROUPE dans la navigation, pas une vue. Aucun banc de logique ne
//  pouvait le voir, parce qu'une chaine vaut une chaine ; c'est la chaine
//  entiere de la fenetre 1 qui a rougi. On lit donc la liste CHEZ SON
//  PRODUCTEUR, et un geste qui vise une vue inexistante rougit ici.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

/** Les identifiants de vue declares par la navigation de la coque. */
function vuesDeLaMaison() {
  const src = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
  const d = src.indexOf("const NAVG=[");
  const f = src.indexOf(String.fromCharCode(10) + "];", d);
  if (d < 0 || f < 0) return null;
  return new Set([...src.slice(d, f).matchAll(/\[\s*"([\w-]+)"\s*,/g)].map((m) => m[1]));
}

describe("K · un geste vise une vue QUI EXISTE", () => {
  const vues = vuesDeLaMaison();

  it("la liste des vues se lit chez son producteur", () => {
    expect(vues, "la navigation ne se lit plus : ce garde ne prouverait rien").toBeTruthy();
    expect(vues.size).toBeGreaterThan(20);
  });

  it("chaque geste rendu designe une vue declaree", () => {
    for (const r of [anomalien({ punkte: [pt('a', 1), pt('b', 1), pt('c', 1), pt('d', 1), pt('e', 90)] })]) {
      for (const g of r.gesten) {
        expect(g.ziel && g.ziel.view, "un geste sans cible").toBeTruthy();
        expect(vues.has(g.ziel.view), `vue inconnue : ${g.ziel.view}`).toBe(true);
      }
    }
  });
});
