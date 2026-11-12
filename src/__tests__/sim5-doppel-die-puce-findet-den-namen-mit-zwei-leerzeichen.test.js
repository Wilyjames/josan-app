// ============================================================
//  SIM5 · LA PUCE « Doppel » SE TAISAIT SUR UN DOUBLON RÉEL — LA CLEF
//  N'ÉTAIT NORMALISÉE QUE D'UN CÔTÉ. (Campagne SIM5, ligne O1, la coque.)
//
//  D'OÙ VIENT CE GESTE, ET POURQUOI IL EST ÉTROIT. En mesurant la règle
//  Doppelbelegung j'avais d'abord cru tenir un écart plus large (« la puce
//  ne compte que `gemeldet` quand la porte lit `abgerechnet || gemeldet` ») :
//  c'était FAUX, et je l'ai rétracté — c'est une décision de le propriétaire du
//  09.10, « tout sauf la Doppelschicht se calcule avec abgerechnet als, il
//  n'y a pas d'alternative », et deux bancs l'épinglent. **Ce geste-ci ne
//  touche pas à cette décision** : la puce continue de compter sur
//  `Gemeldet als`, et le bloc ④ le tient négativement.
//
//  CE QUI RESTE EST UN VRAI ÉCART, et la maison l'a déjà fermé DEUX FOIS
//  ailleurs sous le même nom :
//
//   · côté ÉCRITURE, `weekEinsaetze` (`lib/woche.js:792`) range son Einsatz
//     sous `gm = clean(pd.gemeldet)` — les espaces sont RÉDUITS et COUPÉS
//     (`clean`, `format.js:20`), la casse est gardée ;
//   · côté LECTURE, `App.jsx` redemandait la carte avec `pd.gemeldet` BRUT
//     (trois sites), et un quatrième avec `clean(m.name)`.
//
//  Une cellule portant « Adel  Mansour » (deux espaces, champ libre à
//  datalist) range donc son Einsatz sous « Adel Mansour|3 » et le relit sous
//  « Adel  Mansour|3 » : **la puce se tait sur un doublon réel**. C'est le
//  n°321 (« clé de personne des deux côtés — l'avertissement ne peut pas
//  dépendre d'une espace »), et le n°393 l'a fermé MOT POUR MOT pour la
//  carte voisine : « `arbzgMap` posait ses avertissements sous
//  `namensSchluessel(nom)|jour` […] et quatre lecteurs la redemandaient
//  chacun avec sa propre concaténation […] mesuré à l'écran ».
//
//  ET DANS LA MÊME FONCTION, les trois cartes voisines passent TOUTES par
//  `namensSchluessel` (`monthH`, `weekH`, `ruheJeTag`). `dayCount` était le
//  CINQUIÈME lecteur, et le seul resté à la concaténation brute.
//
//  LA CASSE AUSSI, ET CE N'EST PAS DU ZÈLE : `clean` ne replie pas la casse.
//  « adel mansour » et « Adel Mansour » restaient donc deux clefs même du
//  côté de l'écriture. `namensSchluessel` est l'autorité de la maison pour
//  cette question exacte (`format.js:103`), et `gleicherName` n'est qu'elle,
//  appliquée deux fois.
//
//  AUTORISATION ET PORTÉE. Trois regex de deux bancs d'autres lots
//  épinglaient la concaténation LITTÉRALE. Je ne réécris pas l'assertion
//  d'un autre lot de ma propre autorité : la reformulation est autorisée par
//  CONSIGNES-SIM5 §0 bis, 22.10 19 h 05, à une condition écrite — « la
//  nouvelle assertion exige exactement la forme normalisée de la MÊME
//  colonne, elle continue de refuser `abgerechnet`, et elle n'accepte AUCUNE
//  autre forme : une reformulation plus ÉTROITE, jamais plus large ». Le
//  bloc ⑤ vérifie que les trois bancs voisins tiennent bien cette condition.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { weekEinsaetze, emptyBlock } from "../lib/woche.js";
import { namensSchluessel, clean } from "../lib/format.js";

const SRC = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
const APP = SRC.replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");

const MI = 2;
/** Deux Kästen, le même mercredi, le même homme — écrit deux fois avec une
 *  ESPACE de plus d'un côté. C'est le doublon franc du cas A de L05. */
function semaine(nomA, nomB) {
  const kasten = (nom) => {
    const b = emptyBlock();
    b.titles[MI] = "P-BAU-DOPPEL";
    b.days[MI] = { ...b.days[MI], uhrzeit: "07:00-15:00", kunde: "InfraGO" };
    b.pers = [{ perDay: Array.from({ length: 7 }, (_, i) =>
      i === MI ? { funktion: "100 SI", gemeldet: nom, abgerechnet: "", auto: "" }
               : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }) }];
    return b;
  };
  return { tag: "KW43", monday: new Date(2026, 9, 19).toISOString(), blocks: [kasten(nomA), kasten(nomB)] };
}

/** La carte, telle que `App.jsx` la construit : une clef par personne et par
 *  jour. `cle` est la fonction de clef qu'on met à l'épreuve. */
const carte = (week, cle) => {
  const out = {};
  for (const e of weekEinsaetze(week)) { if (!e.gm) continue;
    const k = cle(e.gm) + "|" + e.tag; out[k] = (out[k] || 0) + 1; }
  return out;
};

describe("SIM5 · la puce « Doppel » trouve le nom écrit avec deux espaces", () => {
  // ---------------------------------------------------------- ①
  describe("① L'ÉCART, joué pour de vrai avec les autorités de la maison", () => {
    const W = semaine("Adel  Mansour", "Adel Mansour");

    it("les deux cellules sont bien deux Einsätze du même mercredi", () => {
      const E = weekEinsaetze(W).filter((e) => e.tag === MI);
      expect(E).toHaveLength(2);
    });
    it("et `weekEinsaetze` range les DEUX sous le même nom nettoyé", () => {
      const E = weekEinsaetze(W).filter((e) => e.tag === MI);
      expect(E.map((e) => e.gm)).toEqual(["Adel Mansour", "Adel Mansour"]);
    });
    it("L'ÉCART : lue avec la valeur BRUTE de la cellule, la carte ne trouve rien", () => {
      const brut = carte(W, (x) => x);          // la clef telle qu'elle était rangée
      // le lecteur d'App.jsx interrogeait `pd.gemeldet` — la valeur de la CASE
      expect(brut["Adel  Mansour|" + MI]).toBeUndefined();
      expect(brut["Adel Mansour|" + MI]).toBe(2);
      // donc : un doublon réel, et une puce MUETTE pour la ligne à deux espaces
    });
    it("AVEC la clef de la maison, les deux côtés se rejoignent", () => {
      const k = carte(W, namensSchluessel);
      expect(k[namensSchluessel("Adel  Mansour") + "|" + MI]).toBe(2);
      expect(k[namensSchluessel("Adel Mansour") + "|" + MI]).toBe(2);
    });
    it("LA CASSE AUSSI — `clean` ne la replie pas, `namensSchluessel` si", () => {
      const C = semaine("adel mansour", "Adel Mansour");
      expect(clean("adel mansour")).not.toBe(clean("Adel Mansour"));
      expect(carte(C, clean)["Adel Mansour|" + MI]).toBe(1);       // la puce se tait
      expect(carte(C, namensSchluessel)[namensSchluessel("Adel Mansour") + "|" + MI]).toBe(2);
    });
    it("TÉMOIN — deux personnes DIFFÉRENTES ne deviennent pas un doublon", () => {
      const D = semaine("Adel Mansour", "Sinan Yilmaz");
      const k = carte(D, namensSchluessel);
      expect(k[namensSchluessel("Adel Mansour") + "|" + MI]).toBe(1);
      expect(k[namensSchluessel("Sinan Yilmaz") + "|" + MI]).toBe(1);
    });
  });

  // ---------------------------------------------------------- ②
  describe("② la maison a déjà fermé ce défaut deux fois, sous le même nom", () => {
    it("le n°321 et le n°393 sont écrits dans `format.js`", () => {
      const fmt = fs.readFileSync(path.resolve(process.cwd(), "src/lib/format.js"), "utf8");
      expect(fmt).toContain("n°393");
      // le commentaire du n°393 court sur deux lignes : on cite ses deux moitiés
      expect(fmt).toContain("quatre lecteurs la redemandaient chacun avec sa");
      expect(fmt).toContain("propre concaténation");
      expect(fmt).toMatch(/export const namensSchluessel=\(x\)=>clean\(x\)\.toLowerCase\(\)/);
    });
    it("et les trois cartes VOISINES de la même fonction y passent déjà", () => {
      expect(APP).toMatch(/monthH\[k\]/);
      expect(APP).toMatch(/const k=namensSchluessel\(x\.name\)/);
      expect(APP).toMatch(/weekH\[namensSchluessel\(name\)\]/);
      expect(APP).toMatch(/ruheJeTag\[`\$\{namensSchluessel\(name\)\}/);
    });
  });

  // ---------------------------------------------------------- ③
  describe("③ le branchement : LES CINQ sites passent par l'autorité", () => {
    it("la carte se RANGE sous la clef de personne", () => {
      expect(APP).toMatch(/const k=namensSchluessel\(e\.gm\)\+"\|"\+e\.tag;/);
    });
    it("et les quatre lectures la redemandent de la MÊME façon", () => {
      const lectures = APP.match(/day(?:Count|Wo)\[[^\]]*\]/g) || [];
      // `dayCount[k]` / `dayWo[k]` sont les poses, dans la boucle qui remplit
      const relectures = lectures.filter((l) => !/\[k\]$/.test(l));
      expect(relectures.length).toBeGreaterThanOrEqual(4);
      for (const l of relectures)
        expect(l, `une lecture non normalisée : ${l}`).toMatch(/namensSchluessel\(/);
    });
    it("AUCUNE concaténation brute ne subsiste", () => {
      expect(APP).not.toContain('dayCount[pd.gemeldet+"|"+d]');
      expect(APP).not.toContain('dayWo[pd.gemeldet+"|"+d]');
      expect(APP).not.toContain('dayCount[clean(m.name)+"|"+d]');
    });
  });

  // ---------------------------------------------------------- ④
  describe("④ LA DÉCISION DE LE PROPRIÉTAIRE DU 09.10 EST INTACTE — on reste sur Gemeldet", () => {
    it("la puce ne lit toujours QUE la colonne « Gemeldet als »", () => {
      const lectures = APP.match(/day(?:Count|Wo)\[[^\]]*\]/g) || [];
      for (const l of lectures)
        expect(l, `la Doppelschicht ne se lit pas sur abgerechnet : ${l}`)
          .not.toMatch(/abgerechnet|effektiveZelle/);
    });
    it("et la carte se range toujours sur `e.gm`, jamais sur `e.name`", () => {
      expect(APP).not.toMatch(/namensSchluessel\(e\.name\)\+"\|"\+e\.tag/);
      expect(APP).toMatch(/if\(!e\.gm\)return;/);
    });
    it("TÉMOIN — la phrase de la puce et son compte sont toujours là", () => {
      expect(APP).toContain('tt("Am selben Tag mehrfach eingeplant")');
      expect(APP).toContain('tt("Doppel:")');
    });
  });

  // ---------------------------------------------------------- ⑤
  describe("⑤ les trois regex des bancs voisins sont PLUS ÉTROITES qu'avant", () => {
    const B1 = fs.readFileSync(path.resolve(process.cwd(),
      "src/lib/__tests__/wortlaut-435-436-zeile-loeschen-und-abgerechnet-als.test.js"), "utf8");
    const B2 = fs.readFileSync(path.resolve(process.cwd(),
      "src/__tests__/abgerechnet-traegt-die-zahlen-09-10.test.js"), "utf8");

    it("chacune exige EXACTEMENT la forme normalisée de la même colonne", () => {
      for (const b of [B1, B2])
        expect(b).toMatch(/namensSchluessel\\\(pd\\\.gemeldet\\\)/);
    });
    it("et aucune n'a été élargie : la concaténation brute n'est plus ACCEPTÉE", () => {
      // La forme brute reparaît dans ces deux bancs — mais comme un REFUS, et
      // c'est exactement ce qui les rend plus étroits qu'avant. La propriété
      // juste n'est donc pas « elle a disparu », c'est « elle n'apparaît plus
      // jamais comme une EXIGENCE ».
      for (const b of [B1, B2]) {
        for (const ligne of b.split("\n")) {
          if (!/dayCount\\\[pd\\\.gemeldet\\\+/.test(ligne)) continue;
          expect(ligne, `la forme brute reste exigée : ${ligne.trim()}`).toMatch(/not\.toMatch/);
        }
        expect(b, "le refus explicite doit être là").toMatch(/not\.toMatch\(\/dayCount\\\[pd\\\.gemeldet\\\+/);
      }
    });
    it("le refus d'`abgerechnet` pour la Doppelschicht reste écrit noir sur blanc", () => {
      expect(B1).toContain("sauf la Doppelschicht");
      expect(B2).toContain("tout sauf la Doppelschicht");
    });
  });
});
