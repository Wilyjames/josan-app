// ============================================================
//  BUGS-947 · L01 · S018-3 — LA POSITION OTEE N'ETAIT PAS TOUJOURS
//  CELLE QU'ON AVAIT MONTREE.
//
//  Les trois indices `v.wi`, `v.bi`, `v.mi` sont pris au RENDU, puis
//  utilises apres `await frage(...)` pour un `splice(v.mi,1)`. Entre les
//  deux, la boite reste ouverte : une rafale du temps reel, un autre
//  onglet, ou simplement une autre fenetre de la maison peut avoir
//  ajoute ou ote une ligne de materiel dans ce meme bloc. `v.mi` designe
//  alors une AUTRE position, et c'est elle qui partait — sans un mot.
//
//  La position se retrouve donc par son NOM avant d'etre otee. Si elle
//  n'est plus la, ou si une autre a pris sa place, rien ne part et la
//  personne l'apprend.
// ============================================================
import { describe, expect, it } from "vitest";
import { koerperAb } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive (_fenster.js porte la loi)
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("S018-3 · l'indice ne suffit plus a oter une position", () => {
  it("le splice nu a disparu", () => {
    expect(APP).not.toContain("updateWeek(v.wi,w=>{w.blocks[v.bi].mat.splice(v.mi,1);});}}>");
  });

  it("la ligne est reconnue par son nom avant d'etre otee", () => {
    expect(APP).toContain('updateWeek(v.wi,w=>{const z=w.blocks[v.bi]&&w.blocks[v.bi].mat&&w.blocks[v.bi].mat[v.mi];if(!z||clean(z.name)!==clean(v.name)){toast(tt("Der Plan hat sich geändert — bitte erneut versuchen."),"warn");return;}w.blocks[v.bi].mat.splice(v.mi,1);});');
  });

  it("le refus sort AVANT le splice, et il se DIT", () => {
    const i = APP.indexOf("updateWeek(v.wi,w=>{const z=w.blocks[v.bi]&&");
    const bout = koerperAb(APP, i);
    expect(bout.indexOf("return;}")).toBeLessThan(bout.indexOf("mat.splice(v.mi,1)"));
    expect(bout.indexOf("toast(")).toBeLessThan(bout.indexOf("mat.splice(v.mi,1)"));
  });

  it("la verification est faite DANS l'updateur, donc sur le plan du moment", () => {
    // LE CONTRAT de updateWeek, mesure par son INTENTION et non par son
    // texte : il part de l etat COURANT (`setData(d=>...`), il clone la
    // semaine visee, il passe la copie au mutateur, et il la range. Ce
    // banc disait le texte exact ; S022-3 a ajoute la resolution par tag
    // juste a cote, et un banc qui cite ne survit pas a sa voisine.
    const i0 = APP.indexOf("const updateWeek=useCallback(");
    expect(i0).toBeGreaterThan(0);
    const regle = APP.slice(i0, APP.indexOf("},[toast]);", i0));   // n°1051 : le corps entier de updateWeek, plus une fenêtre de 500 caractères
    expect(regle).toContain("setData(d=>{const weeks=d.weeks.slice();");
    // PERF 03.11 : la copie est structurelle (wocheAendern ne copie que le chemin écrit) ; le contrat ne bouge pas.
    // n°1051 (HF 22.11 (5), 98d4283796) : entre la copie et le rangement, la SEULE garde admise est celle du Kontingent,
    // et elle rend `d` tel quel (rien rangé, rien sauvé) ; sinon la copie mutée est rangée et sauvée, comme avant.
    expect(regle).toMatch(/const w=wocheAendern\(weeks\[ix?\],mut\);(\{const ks=kontingentWocheSperre\(\{alt:weeks\[ix?\],neu:w,[^}]*\}\);if\(ks\)\{toast\(ks,"err"\);return d;\}\})?weeks\[ix?\]=w;saveWeekDebounced\(w\);/);
    // La garde lit donc `w`, pas la copie du rendu.
    const i = APP.indexOf("updateWeek(v.wi,w=>{const z=w.blocks[v.bi]&&");
    expect(koerperAb(APP, i)).toContain("w.blocks[v.bi].mat[v.mi]");
  });

  it("un bloc ou une liste absente ne jette pas", () => {
    // `w.blocks[v.bi]&&w.blocks[v.bi].mat&&…` : la chaine est gardee.
    const i = APP.indexOf("updateWeek(v.wi,w=>{const z=");
    expect(koerperAb(APP, i)).toContain("w.blocks[v.bi]&&w.blocks[v.bi].mat&&w.blocks[v.bi].mat[v.mi]");
  });
});
