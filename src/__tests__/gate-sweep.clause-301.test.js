// ============================================================
//  01.10.2026 · clause 301 ④ — CE QUE LE BALAYAGE APPREND À VOIR.
//
//  BANC DE SOURCE (il lit des textes et le dépôt, il n'ouvre aucun écran).
//
//  Quatre leçons, chacune tenue par un témoin écrit ici ET, quand elle existe,
//  par la porte réelle qui l'a révélée :
//   ① le nom ne fait plus le magasin : un objet construit par
//      `seriellesRepository` ou `mitWache` est balayé quel que soit son nom
//      (`dokumentAblage`, vingt-cinq portes jamais vues avant) ; un objet nu,
//      lui, garde l'exigence du nom ;
//   ② la carte des appelants lit les noms exportés de ces magasins ;
//   ③ un lecteur local (`await lies()`) compte comme relecture quand SA
//      définition relit l'état sans rien écrire — et seulement en second,
//      derrière le vocabulaire de la maison ;
//   ④ `"unveraendert"` rendu comme VALEUR nomme le second clic, et le
//      participe `geoeffnet` n'est plus lu comme le verbe `oeffnen`.
//
//  Mutants montrés au rapport de B1 : rendre au filtre sa seule condition de
//  nom fait tomber ①, retirer le lecteur local fait tomber ③.
// ============================================================
import { describe, it, expect } from "vitest";
import { repositoriesVon, nacktAlle } from "../../scripts/v10/gardes/g8-bildschirm-je-tuer.mjs";
import {
  balayen, ruferVon, istMagasinKonstruiert,
  hilfsObjekte, hilfsFunktionen, korpusVon, signaturVon, kontrollenVon,
} from "../../scripts/v10/gardes/gate-sweep.mjs";

const TORE = balayen();

/** Les onze contrôles d'une porte d'un témoin. */
function pruefe(text, nom) {
  const zeilen = text.split("\n");
  const nz = nacktAlle(zeilen);
  const repo = repositoriesVon(text, "src/modules/demo/repository.js")[0];
  const m = repo.methoden.find((x) => x.name === nom);
  const korpus = korpusVon(m, zeilen, nz, hilfsObjekte(zeilen, nz), hilfsFunktionen(zeilen, nz));
  return kontrollenVon({
    korpus, signatur: signaturVon(korpus), schreibend: true, name: nom,
    geschwister: new Set(repo.methoden.map((x) => x.name)),
  });
}

describe("GATE SWEEP · clause 301 — le balayage voit dokumentAblage", () => {
  it("① un magasin construit est reconnu par sa construction, pas par son nom", () => {
    expect(istMagasinKonstruiert("export const dokumentAblage = seriellesRepository(K, _roh, {});", "dokumentAblage")).toBe(true);
    expect(istMagasinKonstruiert("export const plan = mitWache(_roh, torWache(\"x\"));", "plan")).toBe(true);
    expect(istMagasinKonstruiert("export const hilfen = { a() {} };", "hilfen")).toBe(false);
    expect(istMagasinKonstruiert("export const $x = seriellesRepository(K, _roh);", "$x")).toBe(true);
    const ablage = TORE.filter((t) => t.repository === "dokumentAblage");
    // 26 et 20 depuis la décision 26 : `archivieren` est la vingt-sixième
    // porte, la vingtième qui écrit (compté le 01.10 par B1b).
    // AUD-D08-403 (04.11.2026) : `akzeptanzZuruecknehmen` est la vingt-septième
    // porte ; elle DÉLÈGUE à `korrekturAnfordern` (qui écrit et trace), donc le
    // balayage ne la compte pas parmi les écrivantes — toujours vingt.
    // 05.11.2026 · lot L1 (`schreibHuelle`) : le balayage traverse désormais
    // cette délégation — `akzeptanzZuruecknehmen` écrit par
    // `this.korrekturAnfordern(…)`, vingt et une écrivantes.
    expect(ablage.length, "les portes de dokumentAblage ne sont pas balayées").toBe(27);
    expect(ablage.some((t) => t.porte === "dokumentAblage.akzeptanzZuruecknehmen")).toBe(true);
    expect(ablage.filter((t) => t.schreibend).length).toBe(21);
    // La garde de l'export est LUE : chaque porte gardée la cite.
    const akz = ablage.find((t) => t.porte === "dokumentAblage.akzeptieren");
    expect(akz.kontrollen["WRONG ACTOR"].stand).toBe("gruen");
    expect(akz.kontrollen["WRONG ACTOR"].beleg).toMatch(/torWache\("dateien"/);
    // Les cinq portes sans domaine restent hors de la garde de l'export.
    const ohne = ablage.find((t) => t.porte === "dokumentAblage.geoeffnet");
    expect(ohne.kontrollen["WRONG ACTOR"].stand).not.toBe("gruen");
  });

  it("② la carte des appelants connaît dokumentAblage, et le fichier qui le définit n'y compte pas", () => {
    const rufer = ruferVon();
    const qui = [...(rufer.get("dokumentAblage.unterschreiben") || [])];
    expect(qui).toContain("src/components/MaDokument.jsx");
    expect(qui).not.toContain("src/lib/dokument/ablage.js");
  });

  it("③ le lecteur local compte quand sa définition relit sans écrire ; un helper qui écrit ne compte pas", () => {
    const mit = (koerper) => [
      'import { sSet, sGet, seriellesRepository } from "../../lib/storage.js";',
      ...koerper,
      "const kv = {",
      "  async annehmen(id) {",
      "    const liste = await lies();",
      "    const alt = liste.find((d) => d.id === id);",
      "    if (alt && alt.angenommen) return { refus: \"schon_angenommen\" };",
      "    await sSet(KEY, liste.map((d) => (d.id === id ? { ...d, angenommen: true } : d)));",
      "  },",
      "};",
      "export const demoAblage = seriellesRepository(KEY, kv);",
      "",
    ].join("\n");
    const lesend = mit(["const lies = async () => {", "  const roh = await sGet(KEY, []);", "  return roh;", "};"]);
    expect(pruefe(lesend, "annehmen")["DOUBLE CLICK"].stand, "le refus de second clic n'est pas vu").toBe("gruen");
    const schreibend = mit(["const lies = async () => {", "  const roh = await sGet(KEY, []);",
      "  await sSet(KEY, roh);", "  return roh;", "};"]);
    expect(pruefe(schreibend, "annehmen")["DOUBLE CLICK"].stand, "un helper qui écrit n'est pas un lecteur").toBe("rot");
  });

  it("④ « unveraendert » rendu en valeur nomme le second clic ; `geoeffnet` ne décide rien, `kwOeffnen` décide encore", () => {
    const T = [
      'import { sSet, sGet, seriellesRepository } from "../../lib/storage.js";',
      "const kv = {",
      "  async nachziehen(id, wert) {",
      "    const S = await sGet(KEY, []);",
      "    if (!S.length) { await sSet(KEY, [...S, { id, wert }]); return { art: \"angelegt\" }; }",
      "    if (S[0].wert === wert) return { art: \"unveraendert\" };",
      "    await sSet(KEY, [...S, { id, wert }]);",
      "  },",
      "  async geoeffnet(id) { const S = await sGet(KEY, []); await sSet(KEY, [...S, { id }]); },",
      "  async kwOeffnen(id) { const S = await sGet(KEY, []); await sSet(KEY, [...S, { id }]); },",
      "};",
      "export const demoAblage = seriellesRepository(KEY, kv);",
      "",
    ].join("\n");
    expect(pruefe(T, "nachziehen")["DOUBLE CLICK"].grund).toBe("D2");
    expect(pruefe(T, "geoeffnet")["NOTIFICATION"].grund, "un constat lu comme une décision").toBe("N0");
    expect(pruefe(T, "kwOeffnen")["NOTIFICATION"].grund, "rouvrir reste une décision").toBe("N1");
  });
});
