// ============================================================
//  BUGS-947 · L01 · LOT 9 — S012-7, S028-8 et S031-4.
//
//  S012-7 : la clef d'une ligne de km etait `indice + "_" + nom`. Un
//  indice n'est pas une identite, et le nom encore moins : deux
//  homonymes la partagent. Apres une modification du plan, une ligne
//  neuve ou deplacee n'avait plus de km jusqu'a ce qu'un homme clique
//  sur « ↻ ». La clef devient l'identifiant de l'Einsatz.
//
//  S028-8 / S031-4 : meme site, meme racine. `setAbschluss` recevait un
//  etalement de la valeur du RENDU, apres une question posee a l'homme.
// ============================================================
import { describe, it, expect } from "vitest";
import { koerperAb } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive (_fenster.js porte la loi)
import fs from "node:fs";

const APP = fs.readFileSync(
  new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("S012-7 — la clef de la ligne de km est stable", () => {
  it("les trois sites lisent l'identifiant de l'Einsatz", () => {
    expect(APP).toContain("const e=autos[i];const k=e.id;");
    expect(APP).toContain("(z.einsatz?effKm(z.einsatz.id):null)");
    expect(APP).toContain("const k=e?e.id:\"a_\"+(a?a.id:i);");
  });

  it("plus aucune clef fabriquee avec un indice et un nom", () => {
    expect(APP).not.toContain("const k=i+\"_\"+e.name;");
    expect(APP).not.toContain("effKm(i+\"_\"+z.einsatz.name)");
    expect(APP).not.toContain("const k=e?i+\"_\"+e.name:");
  });

  it("une ligne neuve recoit ses km sans qu'on clique sur ↻", () => {
    // 16.10.2026 — CE BANC EPINGLAIT L'OUVERTURE DE L'EFFET, et le n°21 de
    // L16 y a pose l'ouverture d'une generation (`kmLauf.current++`). Je
    // m'applique ma propre regle : on trouve l'effet par SON ROLE — celui
    // qui remet les km a zero — et non par son premier caractere.
    const i = APP.search(/useEffect\(\(\)=>\{[^\n]*setAkm\(\{\}\);setFail\(0\);/);
    expect(i, "l'effet qui remet les km a zero a disparu").toBeGreaterThan(0);
    const bloc = APP.slice(i, APP.indexOf("},[autos]);", i) + 11);
    // Deux effets, et c'est VOULU : le changement de semaine remet tout a
    // zero et recalcule tout ; un changement du plan ne remet RIEN a zero
    // (sinon une saisie manuelle de km serait effacee par une retouche du
    // plan, ce qui serait pire que le defaut) et ne comble que les trous.
    expect(bloc).toContain("if(autos.length)calc(true);");
    expect(bloc).toContain("},[week.tag]);useEffect(()=>{if(autos.length)calc(false,akm);},[autos]);");
  });

  it("et le calcul non force ne recalcule que ce qui manque", () => {
    const i = APP.indexOf("const calc=async(force,schon)=>{");
    expect(i).toBeGreaterThan(0);
    const corps = koerperAb(APP, i);
    expect(corps).toContain("const vorhanden=force?{}:(schon||{});");
    expect(corps).toContain("if(vorhanden[k]!=null)continue;");
    // la borne est bien « deja mesure », y compris une mesure a zero :
    const saute = (vorhanden, k) => vorhanden[k] != null;
    expect(saute({ a: 12 }, "a")).toBe(true);
    expect(saute({ a: 0 }, "a")).toBe(true);
    expect(saute({ a: null }, "a")).toBe(false);
    expect(saute({}, "a")).toBe(false);
  });

  it("deux homonymes ne partagent plus une ligne de km", () => {
    // L'ancienne clef, sur deux Einsaetze du meme nom au meme indice de
    // deux listes differentes (`autos` et `zeilen` ne sont pas le meme
    // tableau — c'etait deja fragile) :
    const ancienne = (i, e) => i + "_" + e.name;
    const a = { id: "e1", name: "Kowalski" }, b = { id: "e2", name: "Kowalski" };
    expect(ancienne(0, a)).toBe(ancienne(0, b));
    expect(a.id).not.toBe(b.id);
  });
});

describe("S028-8 / S031-4 — la cloture d'une semaine n'ecrase plus les autres", () => {
  const i = APP.indexOf("setAbschluss(p=>({...(p||{}),[week.tag]:");
  const bloc = APP.slice(i, APP.indexOf("}}));", i) + 5);

  it("l'ecriture part de la valeur fraiche, pas de celle du rendu", () => {
    expect(i).toBeGreaterThan(0);
    expect(bloc).toContain("{...((p||{})[week.tag]||{}),");
    expect(APP).not.toContain("setAbschluss({...(abschluss||{}),[week.tag]:");
  });

  it("et seule la semaine visee change", () => {
    const poser = (p, tag, v) => ({ ...(p || {}), [tag]: { ...((p || {})[tag] || {}), ...v } });
    const avant = { S1: { abgerechnet: true }, S2: { abgerechnet: false } };
    const apres = poser(avant, "S2", { abgerechnet: true, ts: "t" });
    expect(apres.S1).toEqual({ abgerechnet: true });
    expect(apres.S2).toEqual({ abgerechnet: true, ts: "t" });
  });

  it("CE QUE CECI NE REPARE PAS, et qui appartient au serveur", () => {
    // Le rapport parle aussi de DEUX UTILISATEURS a la fois. Une mise a
    // jour fonctionnelle ne peut rien contre cela : chaque onglet a son
    // propre etat React, le miroir est partage, et le dernier qui ecrit
    // gagne. Il y faudrait une fusion par clef cote serveur, ou un
    // controle de version — hors de mon perimetre. Ce cas garde le fait
    // qu aucune version n'est encore verifiee ici, pour que la
    // coordination sache que la moitie distante reste ouverte.
    const l = (APP.match(/^.*const setAbschluss=.*$/m) || [""])[0];
    expect(l).toContain("spiegelSchreiben(\"state:abschluss\"");
    expect(l).not.toContain("version");
  });
});
