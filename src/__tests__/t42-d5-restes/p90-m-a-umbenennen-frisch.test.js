// ============================================================
//  LAUF 4 · P3 P90 (train 42) · m-a — AU RENOMMAGE, L'HEURE D'ENVOI ÉTAIT
//  RÉÉCRITE DEPUIS UNE CARTE CALCULÉE AVANT L'ATTENTE.
//
//  LA PREUVE (audit mae tour 4, PREUVE-T10.md:30, ORDRES-LOT-18) :
//    « m-a : au renommage hors ligne, setWaState part sur une valeur calculée
//      avant l'attente. »
//
//  LE CHEMIN. `mitarbeiterUmbenennen` appelle d'abord `umbenennenPlan({… wa:
//  waState …})`, qui rend `p.wa` : la carte des heures d'envoi, renommée, telle
//  qu'elle était À CET INSTANT. Puis, sous mae:client, il ATTEND
//  `waOhneUmhaengen(alt,neu,mid)` — une lecture-écriture serveur — et c'est
//  seulement dans le `.then` qu'il écrit `setWaState(p.wa)`.
//
//  CE QUE ÇA COÛTE. Entre les deux, il y a un aller-retour réseau. Le temps
//  réel ou un second onglet a pu poser l'heure d'envoi d'une AUTRE cellule :
//  `p.wa` ne la contient pas, et l'écrire efface cette heure-là. La cellule
//  repasse alors pour « jamais envoyée » — donc un plan renvoyé à quelqu'un qui
//  l'a déjà reçu.
//
//  LA RÈGLE DE LA MAISON (BUGS-947 L01) : on écrit sur la valeur FRAÎCHE. Ici,
//  cela veut dire rejouer le renommage sur la carte du moment — `karteUmhaengen`
//  est justement la fonction pure que `umbenennenPlan` emploie pour `wa`
//  (umbenennen.js:136), donc la règle reste UNE, au même endroit.
//
//  Ce banc lit la source : App.jsx ne s'importe pas dans un banc (famille L01).
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { karteUmhaengen } from "../../lib/bugs947/umbenennen.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const GESTE = () => {
  const i = APP.indexOf("const mitarbeiterUmbenennen=(mid,alt,neu)=>{");
  expect(i, "le geste existe").toBeGreaterThan(-1);
  return APP.slice(i, APP.indexOf("\n", i));
};

describe("P90 · m-a — le renommage écrit l'heure d'envoi sur la carte fraîche", () => {
  it("① dans le `.then` de waOhneUmhaengen, plus de `setWaState(p.wa)`", () => {
    const l = GESTE();   //  la voie synchrone (sans mae:client) n'est pas visée : voir ⑤
    const ap = l.indexOf("waOhneUmhaengen(alt,neu,mid)");
    expect(ap, "l'attente existe").toBeGreaterThan(-1);
    //  On ne lit QUE le `.then` de l'attente, jusqu'au `else` : la voie hors
    //  mae:client, elle, est synchrone (rien ne s'écrit entre le calcul et
    //  l'écriture), et elle garde `p.wa` à juste titre.
    const dansLeThen = l.slice(ap, l.indexOf("}else", ap));
    expect(dansLeThen, "la carte calculée avant l'attente n'est plus écrite telle quelle")
      .not.toMatch(/setWaState\(p\.wa\)/);
  });

  it("② il rejoue le renommage sur la valeur du moment", () => {
    const l = GESTE();
    const ap = l.indexOf("waOhneUmhaengen(alt,neu,mid)");
    const apres = l.slice(ap, l.indexOf("}else", ap));
    expect(apres, "forme fonctionnelle + karteUmhaengen (la fonction d'umbenennenPlan)")
      .toMatch(/setWaState\(\s*\(\s*\w+\s*\)\s*=>\s*karteUmhaengen\(/);
  });

  it("③ karteUmhaengen est importée dans App.jsx", () => {
    expect(APP, "l'import existe, posé sur la ligne qui porte déjà umbenennenPlan")
      .toMatch(/import \{[^}]*karteUmhaengen[^}]*\} from "\.\.\/lib\/bugs947\/umbenennen\.js"/);
  });

  it("⑤ la voie SYNCHRONE garde p.wa — rien ne s'écrit entre le calcul et l'écriture", () => {
    const l = GESTE();
    const sansMae = l.slice(l.indexOf("}else", l.indexOf("waOhneUmhaengen(alt,neu,mid)")));
    expect(sansMae, "hors mae:client, la carte déjà calculée reste la bonne")
      .toMatch(/else if\(p\.zahlen\.wa\)setWaState\(p\.wa\)/);
  });

  it("④ et la fonction pure fait bien le travail attendu (hors écran)", () => {
    const karte = { "2026-W47_marek wolf": "2026-11-10T08:00:00.000Z" };
    const r = karteUmhaengen(karte, "Marek Wolf", "Marek Wolff");
    expect(r.zahl, "une clef déplacée").toBe(1);
    expect(r.karte["2026-W47_marek wolff"], "l'heure suit le nom neuf").toBe("2026-11-10T08:00:00.000Z");
  });
});
