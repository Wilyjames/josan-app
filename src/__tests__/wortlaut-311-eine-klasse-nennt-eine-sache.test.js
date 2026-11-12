// ============================================================
//  WORTLAUT 311 · 01.10.2026 — UNE CLASSE NE NOMME QU'UNE SEULE CHOSE.
//
//  CE QUI S'EST PASSÉ, et personne ne l'avait fait exprès. `.sm` existe
//  depuis longtemps comme MODIFICATEUR de taille d'un bouton :
//  `.sm{padding:9px 13px;font-size:var(--fs-sm)}`, employé partout sous la
//  forme `btn-ghost sm`. Le 30.09, le bloc de la Sakra-Mappe a nommé son
//  CONTENEUR D'ÉCRAN `.sm` lui aussi :
//  `.sm{display:flex;flex-direction:column;max-width:var(--lese);
//       margin:0 auto;padding-left:var(--sicher-links);...}`.
//  Même nom, même spécificité, et le bloc neuf vient plus tard dans la
//  feuille : il gagnait.
//
//  CE QUE ÇA COÛTAIT, MESURÉ AU NAVIGATEUR LE 01.10, sur trois écrans :
//   · Datencenter : 16 petits boutons, 16 sans rembourrage horizontal ;
//   · Durchführung (Klärungen) : 51 sur 51 ;
//   · Baustellen-Chat : 18 sur 18.
//  Quatre-vingt-cinq boutons rendus avec `padding-left:0` et
//  `padding-right:0` là où leur propre règle écrit `9px 13px`, tous en
//  `flex-direction:column`, tous bornés à `max-width:666,2px`. Deux d'entre
//  eux tombaient exactement sur le plancher de 44 px du pouce, c'est-à-dire
//  que leur libellé touchait les deux bords. C'est ce que le propriétaire a
//  photographié et appelé une honte.
//
//  POURQUOI AUCUNE SURCHARGE. On pouvait rendre son rembourrage au bouton
//  d'une règle plus forte. La collision serait restée, et la prochaine
//  classe nommée `.sm` l'aurait retrouvée. Le conteneur a donc été RENOMMÉ
//  `.sm-mappe`, dans le préfixe de sa propre famille (`.sm-kopf`,
//  `.sm-titel`, `.sm-fakten`…), et ses sept emplois ont été suivis.
//
//  CE QUE CE BANC GARDE, et ce n'est pas seulement `.sm` :
//   ① aucune règle dont le sélecteur est exactement `.sm` ne pose de mise en
//     page : `.sm` redevient un modificateur, et rien d'autre ;
//   ② dans un bloc NOMMÉ par son ancre, toute classe porte le préfixe du
//     bloc. Un bloc qui emprunte un nom nu emprunte le sort d'un autre ;
//   ③ et la forme générale du défaut : aucune classe de la feuille n'est à la
//     fois un CONTENEUR D'ÉCRAN quelque part et un ATOME ailleurs.
// ============================================================
import { describe, it, expect } from "vitest";
import postcss from "postcss";
import { css } from "../styles.js";
import { ohneKommentare } from "./_kaskade.js";

/** Les règles de la feuille, à plat, sans les requêtes de média. */
const regeln = (quelle) => {
  const out = [];
  postcss.parse(quelle).walkRules((r) => {
    const decls = {};
    r.walkDecls((d) => { decls[d.prop] = d.value; });
    for (const sel of r.selectors) out.push({ sel: sel.trim(), decls });
  });
  return out;
};

/** La signature d'un CONTENEUR D'ÉCRAN : il se place, il se borne, il se centre. */
const istSchirm = (d) => Boolean(d["max-width"]) && (d.display === "flex" || d.display === "grid")
  && /auto/.test(d.margin || "");
/** La signature d'un ATOME : il s'habille, il ne se place pas. */
const istAtom = (d) => Boolean(d.padding) && Boolean(d["font-size"])
  && !d.display && !d["max-width"];
/** Le nom de classe d'un sélecteur fait d'UNE seule classe, sinon null. */
const alleineKlasse = (sel) => {
  const m = /^\.([\w-]+)$/.exec(sel.trim());
  return m ? m[1] : null;
};

const ALLE = regeln(ohneKommentare(css));

describe("Wortlaut 311 ① · `.sm` est un modificateur de bouton, et rien d'autre", () => {
  const seules = ALLE.filter((r) => alleineKlasse(r.sel) === "sm");

  it("il existe, et il s'en tient à l'habillage", () => {
    expect(seules.length, "la règle du petit bouton a disparu").toBeGreaterThan(0);
    for (const r of seules) {
      expect(r.decls.padding, "le petit bouton a perdu son rembourrage").toBeTruthy();
      for (const interdit of ["display", "flex-direction", "max-width", "margin", "padding-left"]) {
        expect(r.decls[interdit], `une règle \`.sm\` pose ${interdit}, donc elle place un écran`)
          .toBeUndefined();
      }
    }
  });

  it("et le conteneur de la Sakra-Mappe porte maintenant le préfixe de sa famille", () => {
    expect(css).toMatch(/\.sm-mappe\{display:flex;flex-direction:column/);
    expect(css).not.toMatch(/\n\.sm\{display:flex/);
  });

  it("aucune surcharge n'a été posée pour contourner la collision", () => {
    // Une règle qui rendrait son rembourrage au bouton PAR-DESSUS le conteneur
    // laisserait la collision en place. On vérifie qu'il n'y en a pas.
    expect(css).not.toMatch(/\.btn[\w-]*\.sm\{[^}]*padding:9px 13px[^}]*!important/);
  });
});

describe("Wortlaut 311 ② · un bloc nommé n'emprunte pas un nom nu", () => {
  const BLOC = (() => {
    // TROIS PIEGES, et je suis tombe dans les trois avant d obtenir une
    // tranche lisible.
    //  · partir de l ancre, et non de l OUVERTURE de son commentaire, laisse
    //    un `*/` orphelin : postcss leve au lieu de juger ;
    //  · s arreter sur l ancre de fin laisse un `/*` sans fin, meme effet ;
    //  · et surtout, le marqueur `---- fin ANKER-D5-MAPPE ----` se trouve
    //    APRES le bloc ANKER-S4-KOMPASS, qui vit entre les deux. Une tranche
    //    posee sur ces deux marqueurs mesure donc DEUX blocs et accuse le
    //    second des choix du premier. On s arrete au premier `== ANKER-`
    //    rencontre, c est a dire a la frontiere reelle.
    const a = css.indexOf("== ANKER-D5-MAPPE ==");
    if (a < 0) return "";
    const debut = css.lastIndexOf("/*", a);
    const suivant = css.indexOf("== ANKER-", a + 10);
    const fin = css.indexOf("---- fin ANKER-D5-MAPPE ----", a);
    const bornes = [suivant, fin].filter((x) => x > a);
    if (!bornes.length) return "";
    const b = Math.min(...bornes);
    const coupe = css.lastIndexOf("/*", b);
    return css.slice(debut > -1 ? debut : a, coupe > debut ? coupe : b);
  })();

  it("le bloc existe encore", () => {
    expect(BLOC.length).toBeGreaterThan(1500);
  });

  it("toutes ses classes commencent par `sm-`", () => {
    const fremd = [];
    for (const r of regeln(ohneKommentare(BLOC))) {
      for (const [, kl] of r.sel.matchAll(/\.([\w-]+)/g)) {
        if (!kl.startsWith("sm-")) fremd.push(`${r.sel} → .${kl}`);
      }
    }
    expect(fremd, "ce bloc nomme une classe hors de sa famille").toEqual([]);
  });
});

describe("Wortlaut 311 ③ · aucune classe n'est un écran ici et un atome là", () => {
  const rollen = new Map();
  for (const r of ALLE) {
    const kl = alleineKlasse(r.sel);
    if (!kl) continue;
    const e = rollen.get(kl) || { schirm: [], atom: [] };
    if (istSchirm(r.decls)) e.schirm.push(r.decls);
    if (istAtom(r.decls)) e.atom.push(r.decls);
    rollen.set(kl, e);
  }

  it("la mesure elle-même n'est pas muette : elle reconnaît les deux rôles dans la feuille", () => {
    // Un garde qui ne trouve NI écran NI atome rendrait vert sans rien lire.
    const schirme = [...rollen.values()].filter((e) => e.schirm.length).length;
    const atome = [...rollen.values()].filter((e) => e.atom.length).length;
    expect(schirme, "aucun conteneur d'écran reconnu : le critère ne lit plus rien").toBeGreaterThan(0);
    expect(atome, "aucun atome reconnu : le critère ne lit plus rien").toBeGreaterThan(0);
  });

  it("et aucune classe ne porte les deux rôles à la fois", () => {
    const doppelt = [...rollen.entries()]
      .filter(([, e]) => e.schirm.length && e.atom.length)
      .map(([kl]) => `.${kl}`);
    expect(doppelt, "une classe nomme un écran ET un atome : c'est la collision du 30.09").toEqual([]);
  });
});

// ============================================================
//  LES DEUX MUTANTS. Le garde doit retrouver la faute quand on la remet,
//  sinon son vert ne distingue pas une feuille saine d'un critère mort.
// ============================================================
describe("Wortlaut 311 · les mutants : le garde voit la collision revenir", () => {
  const roles = (quelle) => {
    const m = new Map();
    for (const r of regeln(ohneKommentare(quelle))) {
      const kl = alleineKlasse(r.sel);
      if (!kl) continue;
      const e = m.get(kl) || { schirm: 0, atom: 0 };
      if (istSchirm(r.decls)) e.schirm++;
      if (istAtom(r.decls)) e.atom++;
      m.set(kl, e);
    }
    return [...m.entries()].filter(([, e]) => e.schirm && e.atom).map(([k]) => k);
  };

  it("MUTANT ① : si le conteneur reprend le nom `.sm`, le garde le nomme", () => {
    const mute = css.replace(".sm-mappe{display:flex;flex-direction:column", ".sm{display:flex;flex-direction:column");
    expect(mute, "la mutation n'a pas pris").not.toBe(css);
    expect(roles(mute)).toContain("sm");
    expect(roles(css)).not.toContain("sm");
  });

  it("MUTANT ② : la même faute sur un AUTRE nom se voit aussi, le garde n'est pas écrit pour `.sm` seul", () => {
    // Le nom du mutant n'est pas choisi à la main : on prend un atome que la
    // feuille porte VRAIMENT, et on lui ajoute une mise en page d'écran. Un
    // nom deviné (j'avais essayé `.lbl`) peut n'être atome nulle part, et le
    // mutant rend alors vert pour une mauvaise raison.
    const atome = ALLE.map((r) => [alleineKlasse(r.sel), r.decls])
      .filter(([kl, d]) => kl && kl !== "sm" && istAtom(d)).map(([kl]) => kl);
    expect(atome.length, "la feuille ne porte plus aucun atome : le mutant n'a rien à viser")
      .toBeGreaterThan(0);
    const cible = atome[0];
    const mute = `${css}
.${cible}{display:flex;max-width:var(--lese);margin:0 auto}`;
    expect(roles(mute), "le garde ne sait voir que le cas du jour").toContain(cible);
    expect(roles(css), "la feuille saine porte déjà la collision").not.toContain(cible);
  });
});
