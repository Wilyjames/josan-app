// ============================================================
//  LAUF 4 · GS-0 · D2 ⑤ — UN TIRAGE SANS CHIFFRE, ET LE GROUPE DES
//  ARTEFACTS SE DÉFAIT : `abschlussRepository.schliessen` DOUBLE CLICK.
//
//  CE QUE LA PREUVE DIT (BEWEIS-BANC-2026-12-06.jsonl:109, geste
//  `t8-9-monat-schliessen|2026-11`) :
//    DOUBLE CLICK  FAIL  « deux appels en vol n'égalent pas un appel :
//      file:doku-hiavqdv : absent → {"data":"data:application/pdf;…
//      file:doku-qbekysg : {"data":"data:application/pdf;… → absent »
//    mesure : { erste: "ok", zweite: "refus",
//              motif: "Monat ist bereits geschlossen",
//              abweichung: ["file:<ids>", "file:doku-hiavqdv",
//                "file:doku-qbekysg", "file:doku-qgjesgm",
//                "file:doku-tygdbcg", "state:dokumentationen",
//                "state:fileindex"] }
//
//  LA PORTE EST GARDÉE, ET LA MESURE LE DIT ELLE-MÊME. `erste: "ok"`,
//  `zweite: "refus"`, « Monat ist bereits geschlossen » : deux appels en vol
//  ne ferment pas deux fois. Le banc le joue ici. Il n'y a **aucun doublon à
//  réparer** — l'écart annoncé n'est pas un second verrou, ce sont **des
//  noms de fichiers tirés au sort**.
//
//  LE GROUPE DES ARTEFACTS EXISTE DÉJÀ, ET SA PORTE EXIGE UN CHIFFRE. Le
//  train 4 (18.10.2026) avait vu le problème et posé le remède : les clefs
//  frappées à l'exécution se comparent PAR GROUPE (`fussabdruck`,
//  `sandkasten.mjs:281`), « seule la loterie du nom s'éteint ». Mais la porte
//  du groupe est `istIdSchluessel` (`:193`), donc `ID_WERT`, et `ID_WERT`
//  exige **un chiffre** : `(?=.*\d)`. Or la maison frappe ses artefacts avec
//  `"doku-" + uid()` et `uid()` est du base-36 (`format.js:308`) : un tirage
//  sur dix ne porte aucun chiffre. Les quatre clefs de la preuve —
//  `doku-hiavqdv`, `doku-qbekysg`, `doku-qgjesgm`, `doku-tygdbcg` — n'en ont
//  pas une seule. Elles manquent le groupe, et deux exécutions se lisent
//  comme un écart.
//
//  ET UNE SEULE CLEF SANS CHIFFRE EMPOISONNE LA TABLE ENTIÈRE. `kanonisch`
//  ne range une table par id que si `keys.every(istIdSchluessel)` (`:200`).
//  Un seul nom sans chiffre parmi vingt, et la table entière se compare nom
//  par nom : c'est pourquoi `state:fileindex` et `state:dokumentationen`
//  figurent eux aussi dans l'écart, alors que leur contenu est le même.
//
//  MÊME RACINE QUE D1 ①, SECONDE SORTIE — CETTE FOIS JOUÉE. En D1 ① le faux
//  rouge venait de la LONGUEUR (`"dok-" + uid()` = onze caractères, le seuil
//  en exige douze) et j'avais nommé l'autre sortie sans la jouer : « `uid()`
//  est du base-36 et peut ne porter AUCUN chiffre ». La voici, sur une autre
//  porte, un autre préfixe (`doku-`, douze caractères, la longueur passe) et
//  un autre niveau (une CLEF de magasin, pas une valeur).
//
//  PROPRIÉTAIRE DU REMÈDE : M4/K12, `banc/sandkasten.mjs` — que la porte du
//  groupe reconnaisse un nom d'artefact sans exiger un chiffre (un préfixe
//  connu suivi d'un tirage), ou que `kanonisch` range une table dès que la
//  MAJORITÉ de ses clefs sont des ids au lieu de les exiger toutes.
//  **AUCUNE LIGNE DE PRODUIT NE CHANGE**, et surtout pas `uid()` : la maison
//  frappe des milliers d'identifiants avec, et l'allonger pour plaire à une
//  expression régulière de l'instrument serait la faute inverse.
//
//  CE QUE CE BANC NE DIT PAS : combien de cellules DOUBLE CLICK tombent sur
//  ce tirage. Il n'en joue qu'une, et le compte dépend du hasard — c'est
//  précisément le défaut : la même porte est rouge ou verte selon le tirage.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { uid } = await import("../../lib/format.js");
const { abschlussRepository } = await import("../../modules/abschluss/repository.js");
const { kanonisch, fussabdruck, unterschiede } = await import("../../../scripts/v10/lauf4/banc/sandkasten.mjs");

const SANDKASTEN = "scripts/v10/lauf4/banc/sandkasten.mjs";
const FORMAT = "src/lib/format.js";

/** Les quatre noms de la preuve, et un cinquième qui, lui, porte un chiffre. */
const SANS_CHIFFRE = ["doku-hiavqdv", "doku-qbekysg", "doku-qgjesgm", "doku-tygdbcg"];
const AVEC_CHIFFRE = "doku-4cfhgqw";
const PDF = { data: "data:application/pdf;filename=generated.pdf;base64,JVBERi0xLjMKJbrfrOAK" };

const essaie = async (f) => { try { return { ok: await f() }; } catch (e) { return { err: String(e && e.message || e) }; } };

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  vi.useFakeTimers({ toFake: ["Date"] });   // 24.12.2026 : la date seule — le livre du Lohn rend la main à l’écran entre deux mois (7b0b7f07743), une minuterie figée ne finirait jamais
  setVerlaufAkteur({ name: "VT2609 Master · Proprietaire", drole: "master" });
});
afterEach(() => vi.useRealTimers());

describe("LAUF 4 · GS-0 · D2 ⑤ un tirage sans chiffre et le groupe des artefacts se défait", () => {
  it("① LA PORTE EST GARDÉE : deux appels EN VOL ne ferment pas deux fois", async () => {
    vi.setSystemTime(new Date(2026, 11, 6, 9, 0));
    const geste = { monat: "2026-11", schnappschuss: {}, akteur: "Proprietaire", rolle: "master", notiz: "LAUF 4" };
    const [a, b] = await Promise.all([
      essaie(() => abschlussRepository.schliessen({ ...geste })),
      essaie(() => abschlussRepository.schliessen({ ...geste })),
    ]);
    const oks = [a, b].filter((x) => x.ok);
    const refus = [a, b].filter((x) => x.err);
    expect(oks.length).toBe(1);                       // UN seul verrou
    expect(refus.length).toBe(1);
    expect(refus[0].err).toContain("bereits geschlossen");  // le motif de la preuve
    expect(oks[0].ok.status).toBe("geschlossen");
  });

  it("② LA PORTE DU GROUPE EXIGE UN CHIFFRE — et les quatre noms de la preuve n'en ont pas", () => {
    // le remède du train 4, à sa ligne, et sa porte
    const s = readFileSync(SANDKASTEN, "utf8");
    expect(s).toContain("if (m && istIdSchluessel(m[2])) {");
    expect(s).toContain("for (const [präfix, liste] of gruppen) out[`${präfix}:<ids>`] = JSON.stringify(liste.sort());");
    expect(s).toContain("(?=.*\\d)");
    // joué : le même contenu sous deux noms SANS chiffre se lit comme un écart
    const mondeA = { mem: { [`file:${SANS_CHIFFRE[0]}`]: PDF }, meldungen: [] };
    const mondeB = { mem: { [`file:${SANS_CHIFFRE[1]}`]: PDF }, meldungen: [] };
    const ecart = unterschiede(fussabdruck(mondeA), fussabdruck(mondeB));
    expect(ecart).toContain(`file:${SANS_CHIFFRE[0]}`);
    expect(ecart).toContain(`file:${SANS_CHIFFRE[1]}`);
    // et le même contenu sous deux noms AVEC chiffre ne se lit pas comme un écart
    const avecA = { mem: { [`file:${AVEC_CHIFFRE}`]: PDF }, meldungen: [] };
    const avecB = { mem: { "file:doku-9xk2m4q": PDF }, meldungen: [] };
    expect(unterschiede(fussabdruck(avecA), fussabdruck(avecB))).toEqual([]);
    expect(Object.keys(fussabdruck(avecA))).toContain("file:<ids>");   // le groupe a joué
  });

  it("③ UNE SEULE CLEF SANS CHIFFRE EMPOISONNE LA TABLE ENTIÈRE", () => {
    expect(readFileSync(SANDKASTEN, "utf8")).toContain("if (keys.length && keys.every(istIdSchluessel)) {");
    // toutes avec chiffre : la table est rangée sous <ids>
    const propre = kanonisch({ [AVEC_CHIFFRE]: 1, "doku-9xk2m4q": 2 });
    expect(Object.keys(propre)).toEqual(["<ids>"]);
    // une seule sans chiffre, et plus rien n'est rangé : la table se compare nom par nom
    const sale = kanonisch({ [AVEC_CHIFFRE]: 1, [SANS_CHIFFRE[0]]: 2 });
    expect(Object.keys(sale)).toEqual(["<id>", SANS_CHIFFRE[0]]);
  });

  it("④ LE COMPTE DU TIRAGE : base-36 sur sept caractères, un sur dix sans aucun chiffre", () => {
    expect(readFileSync(FORMAT, "utf8")).toContain("export const uid=()=>Math.random().toString(36).slice(2,9);");
    expect(uid().length).toBe(7);
    // les quatre noms de la preuve : douze caractères (la longueur PASSE), zéro chiffre
    for (const n of SANS_CHIFFRE) {
      expect(n.length).toBe(12);
      expect(/\d/.test(n)).toBe(false);
    }
    expect(/\d/.test(AVEC_CHIFFRE)).toBe(true);
    // la part des tirages sans chiffre, mesurée (théorie : (26/36)^7 ≈ 10,3 %)
    let sans = 0;
    const N = 20000;
    for (let i = 0; i < N; i++) if (!/\d/.test(uid())) sans++;
    const part = sans / N;
    expect(part).toBeGreaterThan(0.05);
    expect(part).toBeLessThan(0.16);
  });
});
