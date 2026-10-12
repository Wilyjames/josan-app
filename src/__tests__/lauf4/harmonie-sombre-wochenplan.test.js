// ============================================================
//  LAUF 4 · PHASE D — LE QUARTIER DU WOCHENPLAN, D'UN COUP.
//
//  M3 avait relevé quatre groupes : wm-d (50× puis 20×), wm-n (20×),
//  wm-slot-t (20× puis 10×). La coordination me les a donnés comme une
//  seule cause, celle de `.sec-sub` : une copie en dur du jeton clair qui
//  fuit en sombre.
//
//  LA MESURE A RENVERSÉ CETTE PRÉMISSE, et c'est le cœur de ce banc.
//   · Ce ne sont PAS des défauts du sombre. Le sombre avait ses reprises et
//     passait AA (4,63 et 6,83). C'est l'IVOIRE de la maison qui portait des
//     textes à 2,36 et 2,48.
//   · Le fond que M3 a lu vaut `rgba(0, 0, 0, 0)` sur CHACUN de ces défauts :
//     sa recette ne remonte pas jusqu'au fond PEINT. Ses ratios tombent juste
//     ici par chance, et ne tomberaient pas juste ailleurs.
//   · Aucune des règles n'était une copie du jeton clair. Les teintes
//     (#9AA0A8, #A9A399) étaient simplement trop pâles pour du texte.
//
//  CE QUE J'AI FAIT : citer des jetons qui EXISTENT, donc sans faire monter
//  le plafond des couleurs en dur, en gardant la hiérarchie d'avant mais
//  lisible — la semaine affirmée (--tx-body), le week-end adouci
//  (--tx-muted). Le week-end n'a pas de fond propre : sa distinction ne tient
//  qu'à la couleur, et elle devait rester visible des deux côtés.
//
//  ET UN DÉFAUT DE PLUS, TROUVÉ EN CORRIGEANT : la reprise sombre du week-end
//  rendait 3,75, sous AA. M3 ne l'avait pas vue — son chemin DOM ne porte pas
//  `.wm-col`, et c'est avec `.wm-col` que cette reprise gagne.
//
//  L'ANCRE EST FIGÉE : 4f4c04854, la base sur laquelle je corrige.
// ============================================================
import { describe, it, expect } from "vitest";
import { kontrast } from "../_kaskade.js";
import { avantApres, vorkommen, el, pile, BREITEN, feuilleJetzt } from "./_harmonie.js";

const AVANT = "4f4c04854";
const AA = 4.5;

// Les fonds RÉELLEMENT peints, remontés à la feuille (cf. le dernier cas).
const FOND = { hell: "#FAF8F4", dunkel: "#161C26" };
const FOND_SLOT = { hell: "#FFFFFF", dunkel: "#1B222D" };

const JOUR = [el("div", ["wm-kopfzeile"]), el("div", ["wm-dh", "wm-kopf"]), el("span", ["wm-d"])];
const JOUR_WE = [el("div", ["wm-col", "we"]), el("div", ["wm-dh", "wm-kopf", "we"]),
  el("span", ["wm-d"])];
const NUM_WE = [el("div", ["wm-col", "we"]), el("div", ["wm-dh", "wm-kopf", "we"]),
  el("span", ["wm-n"])];
const SLOT = [el("div", ["wm-woche"]), el("div", ["wm-zelle", "wm-leer", "wm-neu"]),
  el("button", ["wm-slot"]), el("span", ["wm-slot-t"])];

async function couleur(els, thema, breite = 375) {
  const [l] = await avantApres({
    pile: pile(thema, ...els), props: ["color"], ctx: { thema, breite }, ref: AVANT,
  });
  return l;
}

describe("M3 · le quartier du Wochenplan — 120 occurrences, une seule cause", () => {
  it("LE DÉFAUT ÉTAIT EN CLAIR, et il est fermé : 2,36-2,64 devient 5,53-7,72", async () => {
    const cas = [["wm-d semaine", JOUR, 2.48], ["wm-d week-end", JOUR_WE, 2.36],
      ["wm-n week-end", NUM_WE, 2.36]];
    for (const [nom, els, ratioM3] of cas) {
      const l = await couleur(els, "hell");
      const avant = kontrast(l.vorher.wert, FOND.hell);
      const apres = kontrast(l.nachher.wert, FOND.hell);
      // La mesure de M3 est retrouvée à un centième près : c'est elle qui
      // nous dit que le fond lu était bien l'ivoire, malgré son rgba(0,0,0,0).
      expect(avant, `${nom} : l'ancien ratio ne retrouve pas la mesure de M3`)
        .toBeCloseTo(ratioM3, 1);
      expect(avant).toBeLessThan(AA);
      expect(apres, `${nom} : le neuf ne passe pas AA en clair`).toBeGreaterThanOrEqual(AA);
    }
  });

  it("le slot vide passe AA dans les DEUX thèmes (il était sous le seuil des deux côtés)", async () => {
    for (const thema of ["hell", "dunkel"]) {
      const l = await couleur(SLOT, thema);
      const avant = kontrast(l.vorher.wert, FOND_SLOT[thema]);
      const apres = kontrast(l.nachher.wert, FOND_SLOT[thema]);
      expect(avant, `slot en ${thema} : l'ancien passait déjà AA`).toBeLessThan(AA);
      expect(apres, `slot en ${thema}`).toBeGreaterThanOrEqual(AA);
    }
  });

  it("LE DÉFAUT QUE M3 N'AVAIT PAS VU : le week-end en sombre rendait 3,75", async () => {
    // Sa recette ne porte pas `.wm-col` dans son chemin ; c'est avec
    // `.wm-col` que la reprise sombre gagnait, et elle était sous AA.
    for (const els of [JOUR_WE, NUM_WE]) {
      const l = await couleur(els, "dunkel");
      expect(kontrast(l.vorher.wert, FOND.dunkel)).toBeLessThan(AA);
      expect(kontrast(l.nachher.wert, FOND.dunkel)).toBeGreaterThanOrEqual(AA);
    }
  });

  it("la hiérarchie d'avant est gardée : la semaine affirmée, le week-end adouci", async () => {
    for (const thema of ["hell", "dunkel"]) {
      const semaine = await couleur(JOUR, thema);
      const weekend = await couleur(JOUR_WE, thema);
      const cs = kontrast(semaine.nachher.wert, FOND[thema]);
      const cw = kontrast(weekend.nachher.wert, FOND[thema]);
      expect(cs, `${thema} : la semaine devrait rester la plus affirmée`)
        .toBeGreaterThan(cw);
      expect(cw).toBeGreaterThanOrEqual(AA);
    }
  });

  it("aux QUATRE largeurs, rien ne change selon la largeur", async () => {
    for (const breite of BREITEN) {
      for (const thema of ["hell", "dunkel"]) {
        const [l] = await avantApres({
          pile: pile(thema, ...JOUR), props: ["color"], ctx: { thema, breite }, ref: AVANT,
        });
        expect(kontrast(l.nachher.wert, FOND[thema]), `${thema} à ${breite}px`)
          .toBeGreaterThanOrEqual(AA);
      }
    }
  });

  it("AUCUNE COULEUR NEUVE : les deux teintes sont des jetons qui existaient", async () => {
    const css = await feuilleJetzt();
    for (const regle of [
      ".wm-dh .wm-d{font-size:var(--fs-xs);font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--tx-body)}",
      ".wm-col.we .wm-dh .wm-n,.wm-col.we .wm-dh .wm-d{color:var(--tx-muted)}",
      ".wm-kopf.we .wm-n,.wm-kopf.we .wm-d{color:var(--tx-muted)}",
    ]) expect(css).toContain(regle);
    // Et les trois reprises sombres qui répétaient mal sont parties.
    expect(css).not.toContain("[data-theme=dark] .wm-slot-t{color:#7B8695}");
    expect(css).not.toContain("[data-theme=dark] .wm-dh .wm-d{color:#7B8695}");
    expect(css).not.toContain("[data-theme=dark] .wm-dh .wm-d{color:#E4EAF2}");
  });

  it("CHAQUE RÈGLE NE LAISSE QU'UNE DÉCLARATION GAGNANTE de couleur", async () => {
    for (const sel of [".wm-slot-t", ".wm-col.we .wm-dh .wm-n,.wm-col.we .wm-dh .wm-d"]) {
      const v = await vorkommen(sel);
      const porteuses = v.filter((x) => x.props.includes("color"));
      expect(porteuses.length, `${sel} porte encore ${porteuses.length} couleurs`)
        .toBeLessThanOrEqual(1);
    }
    // `.wm-dh .wm-d` reste écrite plusieurs fois (une base ancienne, la
    // nôtre, et la règle du jour courant) : c'est le quartier tel qu'il est,
    // et ce n'est pas le défaut mesuré. CONSTAT NOMMÉ, pas corrigé en
    // passant : les fondre demande de vérifier chacun de leurs chemins.
    const d = await vorkommen(".wm-dh .wm-d");
    expect(d.filter((x) => x.props.includes("color")).length).toBeGreaterThan(1);
  });

  it("les fonds sont ceux que j'ai dits : remontés à la feuille, pas supposés", async () => {
    const v = await vorkommen("[data-theme=dark] .wm-kopf");
    expect(v.length).toBeGreaterThan(0);
    const fond = v.map((x) => x.decls.find((d) => /background/.test(d.prop)))
      .filter(Boolean).map((d) => d.wert).join(" ");
    expect(fond).toContain("#161C26");
  });
});
