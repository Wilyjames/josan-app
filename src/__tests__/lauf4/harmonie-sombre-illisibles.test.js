// ============================================================
//  LAUF 4 · PHASE D · LE SOMBRE — LES ILLISIBLES.
//
//  M3 : six éléments dont le texte était de la couleur de son fond, ou
//  presque. Un ratio de 1,00 n'est pas « peu lisible », c'est invisible.
//  Cinq sont corrigés ici ; les deux derniers (span.mono et
//  ln-postfach.referenz-waehlen) sont au fichier des verdicts, faute de
//  pouvoir établir d'où leur couleur vient.
//
//  DEUX CAUSES, ET UNE SEULE FAÇON DE LES FERMER.
//   · Trois règles (`.mp-l`, `.chat-abt-h b`, `.antrag-d`) posaient une
//     couleur très foncée (C.ink, C.ink2) SANS aucune reprise sombre : en
//     sombre, un texte presque noir sur un fond presque noir.
//   · `button.on` avait perdu son FOND, pas sa couleur. En clair il est doré
//     avec un texte presque noir, et c'est juste (5,32). En sombre, la
//     reprise de `.td-seg button` repeint TOUS les boutons du segment en
//     #151B24 — même spécificité que la règle du bouton actif et posée plus
//     bas, donc elle gagne le fond — pendant qu'une seconde reprise
//     réaffirmait le texte noir par-dessus. Résultat : 1,00.
//
//  AUCUNE COULEUR NEUVE : tout passe par des jetons qui existaient déjà, et
//  le plafond des couleurs en dur DESCEND (une interpolation de palette en
//  moins sur `.td-seg button.on`).
//
//  L'ANCRE EST FIGÉE : 1b6c54fec, la base sur laquelle je corrige.
// ============================================================
import { describe, it, expect } from "vitest";
import { kontrast } from "../_kaskade.js";
import { avantApres, vorkommen, el, pile, BREITEN, feuilleJetzt } from "./_harmonie.js";

const AVANT = "1b6c54fec";
const AA = 4.5;

const e = (t, c) => el(t, c || []);
// Les fonds réellement peints, remontés à la feuille (dernier cas du fichier).
const CAS = {
  "button.on": {
    els: [e("div", ["kf-lt"]), e("section", ["sec"]), e("div", ["sec-h"]),
      e("div", ["td-seg", "no-print"]), e("button", ["on"])],
    // Ce bouton est le seul dont le FOND bouge : avant, la reprise du
    // segment l'avait repeint en #151B24 ; après, le jeton lui rend son doré.
    fond: { hell: "#B0893C", dunkel: "#D4BC85" },
    fondAvant: { hell: "#B0893C", dunkel: "#151B24" }, ratioM3: 1.00,
  },
  "span.mp-l": {
    els: [e("div", ["plan-toolbar"]), e("div", ["mp"]), e("span", ["mp-l"])],
    fond: { hell: "#FAF8F4", dunkel: "#1B222D" }, ratioM3: 1.17,
  },
  "b sous .chat-abt-h": {
    els: [e("div", ["chatwrap"]), e("div", ["chat-abt-h"]), e("b", [])],
    fond: { hell: "#FAF8F4", dunkel: "#1B222D" }, ratioM3: 1.17,
  },
  "div.antrag-d": {
    els: [e("section", ["sec"]), e("div", ["sec-b"]), e("div", ["antrag-row"]),
      e("div", ["antrag-body"]), e("div", ["antrag-d"])],
    fond: { hell: "#FFFFFF", dunkel: "#1B222D" }, ratioM3: 1.34,
  },
  "button.linkbtn.del": {
    els: [e("section", ["sec"]), e("div", ["sec-b"]), e("button", ["linkbtn", "del"])],
    fond: { hell: "#FFFFFF", dunkel: "#1B222D" }, ratioM3: 2.32,
  },
};

describe("M3 · les illisibles du sombre — cinq fermés", () => {
  it("chacun passe AA en SOMBRE, là où il était sous le seuil", async () => {
    for (const [nom, c] of Object.entries(CAS)) {
      const [l] = await avantApres({
        pile: pile("dunkel", ...c.els), props: ["color"],
        ctx: { thema: "dunkel", breite: 1366 }, ref: AVANT,
      });
      const avant = kontrast(l.vorher.wert, (c.fondAvant || c.fond).dunkel);
      const apres = kontrast(l.nachher.wert, c.fond.dunkel);
      // L'ÉCART AVEC M3 EST TOLÉRÉ, ET VOICI POURQUOI. Son champ `fond` vaut
      // rgba(0, 0, 0, 0) sur chacun de ces défauts : le fond exact derrière
      // `.plan-toolbar` ou `.chat-abt-h` n'est donc pas établi, et le mien
      // est celui de la carte sombre. Les deux chiffres disent le même fait
      // (le texte est de la couleur de son fond) sans tomber au centième.
      // Prétendre les faire coïncider serait un faux vert de ma part.
      expect(Math.abs(avant - c.ratioM3), `${nom} : mon ratio (${avant.toFixed(2)}) `
        + `et celui de M3 (${c.ratioM3}) ne parlent pas du même fait`).toBeLessThan(0.3);
      expect(avant, `${nom} : l'ancien passait AA`).toBeLessThan(AA);
      expect(apres, `${nom} : le neuf ne passe pas AA`).toBeGreaterThanOrEqual(AA);
    }
  });

  it("LE CLAIR NE RÉGRESSE PAS : il passait AA, il le passe encore", async () => {
    for (const [nom, c] of Object.entries(CAS)) {
      const [l] = await avantApres({
        pile: pile("hell", ...c.els), props: ["color"],
        ctx: { thema: "hell", breite: 1366 }, ref: AVANT,
      });
      expect(kontrast(l.vorher.wert, (c.fondAvant || c.fond).hell), `${nom} : le clair d'avant`)
        .toBeGreaterThanOrEqual(AA);
      expect(kontrast(l.nachher.wert, c.fond.hell), `${nom} : le clair d'après`)
        .toBeGreaterThanOrEqual(AA);
    }
  });

  it("le bouton actif retrouve son FOND doré en sombre, pas une couleur de texte", async () => {
    const c = CAS["button.on"];
    const [f] = await avantApres({
      pile: pile("dunkel", ...c.els), props: ["background"],
      ctx: { thema: "dunkel", breite: 1366 }, ref: AVANT,
    });
    // Avant : le fond du segment avait écrasé le doré. Après : le jeton le rend.
    expect(f.vorher.wert).toBe("#151B24");
    expect(f.nachher.wert).toBe("#D4BC85");
    // Et la couleur du TEXTE n'a pas bougé : c'est le fond qui était en faute.
    const [t] = await avantApres({
      pile: pile("dunkel", ...c.els), props: ["color"],
      ctx: { thema: "dunkel", breite: 1366 }, ref: AVANT,
    });
    expect(t.geaendert).toBe(false);
    expect(t.nachher.wert).toBe("#221A08");
  });

  it("la distinction actif / inactif tient toujours, dans les deux thèmes", async () => {
    const actif = CAS["button.on"].els;
    const inactif = [...actif.slice(0, -1), e("button", [])];
    for (const thema of ["hell", "dunkel"]) {
      const a = await avantApres({ pile: pile(thema, ...actif), props: ["background"],
        ctx: { thema, breite: 1366 }, ref: AVANT });
      const i = await avantApres({ pile: pile(thema, ...inactif), props: ["background"],
        ctx: { thema, breite: 1366 }, ref: AVANT });
      expect(a[0].nachher.wert, `${thema} : actif et inactif ont le même fond`)
        .not.toBe(i[0].nachher.wert);
    }
  });

  it("aux QUATRE largeurs, rien ne dépend de la largeur", async () => {
    for (const breite of BREITEN) {
      for (const nom of ["span.mp-l", "div.antrag-d"]) {
        const c = CAS[nom];
        const [l] = await avantApres({
          pile: pile("dunkel", ...c.els), props: ["color"],
          ctx: { thema: "dunkel", breite }, ref: AVANT,
        });
        expect(kontrast(l.nachher.wert, c.fond.dunkel), `${nom} à ${breite}px`)
          .toBeGreaterThanOrEqual(AA);
      }
    }
  });

  // 12.10.2026, PLUS TARD : ces deux règles citent désormais --auf-akzent au
  // lieu du littéral #221A08, le jour où cette encre a reçu son jeton. Ce cas
  // épinglait une FORME, donc il s'est périmé à la première amélioration de
  // cette forme ([[un-banc-qui-garde-un-chiffre-perime]]) ; le cas du haut, qui
  // mesure la VALEUR résolue, n'a pas bougé. La leçon : épingler la valeur
  // quand on peut, la forme seulement quand c'est la forme qu'on garde.
  it("AUCUNE COULEUR NEUVE : cinq jetons cités, et une couleur en dur de moins", async () => {
    const css = await feuilleJetzt();
    for (const r of [
      ".td-seg button.on{background:var(--akzent);color:var(--auf-akzent)}",
      "[data-theme=dark] .td-seg button.on{background:var(--akzent);color:var(--auf-akzent)}",
      ".antrag-d{font-size:var(--fs-md);color:var(--tx-body);margin-top:3px}",
      ".kfs-umweg .linkbtn.del,.linkbtn.del{color:var(--st-gefahr)}",
      ".chat-abt-h b{font-size:var(--fs-lg);color:var(--tx-body)}",
    ]) expect(css, `règle absente : ${r.slice(0, 40)}`).toContain(r);
    expect(css).toContain("color:var(--tx-body);min-width:160px");
  });

  it("les fonds sont ceux que j'ai dits : remontés à la feuille", async () => {
    const seg = await vorkommen("[data-theme=dark] .td-seg button");
    expect(seg.length).toBe(1);
    const d = Object.fromEntries(seg[0].decls.map((x) => [x.prop, x.wert]));
    // C'est CE fond qui avait écrasé le doré du bouton actif.
    expect(d.background).toBe("#151B24");
  });
});
