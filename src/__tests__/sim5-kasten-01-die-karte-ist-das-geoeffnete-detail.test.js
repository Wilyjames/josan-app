// ===========================================================================
//  KASTEN-01 · 23.10.2026 — « bcard_count = 0 » NE MESURE PAS UN KASTEN
//  MANQUANT : il mesure un Kasten FERMÉ, et il vaut zéro dans TOUTE semaine.
//
//  CE QUI ÉTAIT MESURÉ. Le train Unterkunft lit `bcard_count = 0` dans le DOM
//  de /plan sous KW45, pendant que le corps brut de `plan_woche_lesen` rend 31
//  blocs pour le même tag (02.11–08.11.26), et en conclut que la donnée
//  n'atteint jamais l'écran de ce compte. O6 propose l'autre hypothèse : une
//  fixture sans Schicht en KW45. Mesure faite ici, dans la coque, qui est mon
//  fichier : AUCUNE DES DEUX N'EST ÉTABLIE PAR CE CHIFFRE.
//
//  POURQUOI. `.bcard` n'est émis qu'à UN endroit de tout `src`, dans
//  `renderKasten`, qui n'est appelé qu'une fois, sous la garde
//  `openBi != null && week.blocks[openBi]` — et `openBi` naît à `null`. Sur un
//  /plan fraîchement chargé, `bcard_count` vaut donc 0 en KW44, en KW45, en
//  KW46, partout : le Kasten EST le détail OUVERT. La même leçon a déjà été
//  payée sur le même écran pour le repère ⛽ (« il fallait ouvrir une
//  Baustelle », commit 04640a7a1).
//
//  CE QUE CETTE GARDE NE DIT PAS. Elle ne disculpe pas `tabellenAbgleichen` :
//  le 403 observé pour un rôle qui n'a que `plan.select` tient sur sa propre
//  preuve (capture S058-CREATION), et l'écart reste routé à O3. Elle retire
//  seulement `bcard_count` de la liste des preuves, et elle dit où cliquer.
// ===========================================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const APP = fs.readFileSync(path.resolve("src/legacy/App.jsx"), "utf8");
const L = APP.split("\n");

// Le corps d'une déclaration, borné par la DÉCLARATION SUIVANTE de même
// indentation — jamais par une fenêtre de taille fixe (le chantier des
// fenêtres du 17.10 : la forme malade est `SRC.slice(i, i + 900)`).
const corpsDe = (entete) => {
  const debut = L.findIndex((l) => l.startsWith(entete));
  if (debut < 0) return null;
  let fin = L.length;
  for (let i = debut + 1; i < L.length; i++) {
    if (/^ {2}(const|function|return|let) /.test(L[i])) { fin = i; break; }
  }
  return { debut: debut + 1, fin, texte: L.slice(debut, fin).join("\n") };
};

describe("KASTEN-01 · la carte est le détail ouvert, pas la semaine", () => {
  it("① `.bcard` n'est émis qu'à UN endroit dans toute la coque", () => {
    const emetteurs = L.map((l, i) => ({ l, n: i + 1 }))
      .filter((x) => /className="bcard/.test(x.l) || /className=\{`bcard/.test(x.l));
    expect(emetteurs.length, JSON.stringify(emetteurs.map((x) => x.n))).toBe(1);
    expect(emetteurs[0].l).toContain('id={`kasten-${wi}-${bi}`}');
  });

  it("② cet endroit est dans `renderKasten`, et `renderKasten` n'est appelé qu'une fois", () => {
    const rk = corpsDe("  const renderKasten=");
    expect(rk, "renderKasten a disparu de la coque").not.toBeNull();
    const emetteur = L.findIndex((l) => /className="bcard/.test(l)) + 1;
    expect(emetteur).toBeGreaterThan(rk.debut);
    expect(emetteur).toBeLessThan(rk.fin + 1);
    // MESURÉ, PAS SUPPOSÉ : la définition s'écrit `renderKasten=(b,bi)=>` et ne
    // contient donc pas `renderKasten(`. Ce motif ne compte QUE les appels, et
    // il y en a UN. (Ma première écriture attendait 2 en croyant y voir la
    // définition : la garde est partie au rouge et avait raison contre moi.)
    const appels = [...APP.matchAll(/renderKasten\(/g)].length;
    expect(appels, "un second appel changerait la conclusion de cette garde").toBe(1);
  });

  it("③ l'appel est sous la garde de l'ouverture, et `openBi` naît à `null`", () => {
    expect(APP).toContain("{openBi!=null&&week.blocks[openBi]&&<div className=\"k2-detail\" id=\"k2-detail\">{konflikteImKasten(true)&&karte(true)}{renderKasten(week.blocks[openBi],openBi)}</div>}");   // 24.12 K7 : au téléphone, la carte des choix s'ouvre dans la feuille du Kasten
    expect(APP).toContain("const[openBi,setOpenBi]=useState(null);");
  });

  it("④ TOUTE ancre `kasten.*` est derrière cette même ouverture", () => {
    const rk = corpsDe("  const renderKasten=");
    const ancres = [];
    L.forEach((l, i) => {
      const m = l.match(/data-anker="(kasten\.[^"]*)"/g);
      if (m) m.forEach((a) => ancres.push({ n: i + 1, a }));
    });
    expect(ancres.length).toBeGreaterThan(10);
    const dehors = ancres.filter((x) => !(x.n > rk.debut && x.n < rk.fin + 1));
    // Les deux qui tombent dehors sont la FEUILLE DE TRANSFERT (`uebBogen`),
    // une modale qui ne s'ouvre QUE depuis un Kasten ouvert : elles sont donc
    // derrière la même porte, d'un cran plus loin.
    for (const x of dehors) {
      expect(x.a, "ancre hors du Kasten et hors de la feuille de transfert").toMatch(/uebertragen/);
    }
    expect(dehors.length).toBeLessThanOrEqual(2);
  });

  it("⑤ et il existe un chemin NOMMÉ pour ouvrir un Kasten — c'est là qu'une sonde doit cliquer", () => {
    expect(APP).toContain("onKastenOeffnen={(bi)=>openKasten(bi)}");
    expect(APP).toMatch(/const openKasten=\(bi,d\)=>\{setOpenBi\(bi\);/);
    const panneau = fs.readFileSync(
      path.resolve("src/modules/einsatzsteuerung/components/PlanungsPanel.jsx"), "utf8");
    expect(panneau).toContain("onKastenOeffnen(z.bi)");
    // Après ce clic, l'élément à compter porte un id STABLE : kasten-<wi>-<bi>.
    expect(APP).toContain('id={`kasten-${wi}-${bi}`}');
  });
});
