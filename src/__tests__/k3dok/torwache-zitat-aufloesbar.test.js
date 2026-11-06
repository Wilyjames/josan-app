// ============================================================
//  K3-DOK-KETTE · R3 (#36) — UNE CITATION DE `torWache` DOIT SE RÉSOUDRE EN
//  UN DOMAINE, SINON LE REGISTRE MENT SUR LES DROITS.
//
//  CE QUI EST ARRIVÉ, mesuré sur ce dépôt. `lauf4/profile.test.js` ⑦ juge le
//  motif d'un refus en recalculant `torWache(domaine)` depuis LA SOURCE : il
//  part du numéro de ligne que `src/diagnose/gate-sweep.json` a enregistré
//  pour « WRONG ACTOR », cherche tous les `torWache(` du fichier et retient
//  CELUI DONT L'OFFSET EST LE PLUS PROCHE de ce numéro.
//
//  `src/lib/dokument/ablage.js` porte, SEPT LIGNES au-dessus de sa garde,
//  un commentaire qui cite `torWache(` en toutes lettres (clause 301, qui
//  explique précisément pourquoi la garde est posée en littéral). Tant que le
//  registre pointait la garde, le plus proche était la garde. DOK-SCHLANK A a
//  inséré 66 lignes au-dessus d'elle SANS régénérer le registre : la garde est
//  passée de 2075 à 2141, le numéro enregistré est resté 2075, et le plus
//  proche de 2075 est devenu LE COMMENTAIRE. Le balayage y lit alors un appel
//  qui n'existe pas, `bereich` sort `undefined`, et ⑦ rougit sur 15 portes de
//  `dokumentAblage` avec « darf im Bereich „undefined" nicht schreiben ».
//
//  AUCUN DROIT N'AVAIT BOUGÉ. C'est la CITATION qui avait vieilli. Le registre
//  est régénéré par son générateur (`ERZEUGEN=1 vitest run
//  src/__tests__/gate-sweep.test.js`) ; les verdicts sont identiques au
//  trait près (`summe` : 696 portes, 4360 verts, 1 rouge, 3295 sans), seuls
//  les numéros de ligne ont bougé.
//
//  CE BANC PÈSE L'INVARIANT, pour TOUTE la maison et pas seulement pour mes
//  portes : une porte écrivante qui cite `torWache(` doit se résoudre en un
//  domaine NOMMÉ — ou être explicitement dans `ohneWache`. Jamais
//  `undefined`.
//  MUTATION : remettre `WRONG ACTOR.zeile` à 2075 pour les portes de
//  `dokumentAblage` (l'état d'avant la régénération) → 15 rouges, et ce sont
//  exactement les 15 de ⑦.
//
//  UNE OBSERVATION QUE JE NE CORRIGE PAS, ET QUE JE NOMME. Le balayage lit la
//  carte `je:` avec `"([a-z_]+)"` — un domaine À TRAIT D'UNION n'y entre pas.
//  `versenden` et `geteilt` sont gardés par `dokument-senden` dans la source,
//  mais le balayage retombe sur le premier littéral et lit `dateien`. ⑦ est
//  vert avec cela, parce que le Drehbuch attend le même `dateien` — les deux
//  se trompent donc ENSEMBLE, et le banc ne le verrait pas. C'est ANTÉRIEUR à
//  mon travail (la même lecture sur la base `6d694684f`), hors de mon mandat,
//  et je ne l'encode pas ici comme juste : ce banc n'affirme QUE ce qui est
//  mesuré, et laisse la question à FEHLER-1.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const RACINE = new URL("../../../", import.meta.url);
const lies = (p) => readFileSync(new URL(p, RACINE), "utf8");
const REGISTER = JSON.parse(lies("src/diagnose/gate-sweep.json"));

const cache = {};
const txtVon = (f) => (cache[f] ??= lies(f));

/** La MÊME résolution que `lauf4/profile.test.js#rechtVon`, réduite à ce
 *  qu'on mesure ici : le domaine qu'un refus nommera. `null` = la porte est
 *  dans `ohneWache`, donc aucun domaine n'est attendu. */
function bereichVon(porte, datei, zeile) {
  const txt = txtVon(datei);
  const methode = porte.split(".").slice(1).join(".");
  const toutes = [...txt.matchAll(/torWache\(/g)].map((m) => m.index);
  if (!toutes.length) return undefined;
  const depart = txt.split("\n").slice(0, Math.max(0, zeile - 1)).join("\n").length;
  const i = toutes.reduce((a, b) => (Math.abs(b - depart) < Math.abs(a - depart) ? b : a));
  let p = 0, j = i + 8;
  for (; j < txt.length; j++) { if (txt[j] === "(") p += 1; else if (txt[j] === ")" && --p === 0) break; }
  const call = txt.slice(i, j + 1);
  const ohne = (call.match(/ohneWache:\s*\[([^\]]*)\]/) || [null, ""])[1];
  if ([...ohne.matchAll(/"([A-Za-z0-9_]+)"/g)].some((x) => x[1] === methode)) return null;
  const je = Object.fromEntries([...((call.match(/je:\s*\{([^}]*)\}/) || [null, ""])[1])
    .matchAll(/"?([A-Za-z0-9_]+)"?\s*:\s*"([a-z_]+)"/g)].map((x) => [x[1], x[2]]));
  return je[methode] || (call.match(/torWache\(\s*"([a-z_]+)"/) || [])[1];
}

/** Les portes écrivantes dont la preuve « WRONG ACTOR » cite `torWache(`. */
const ZITATE = REGISTER.tore
  .filter((t) => t.schreibend && (t.kontrollen || {})["WRONG ACTOR"]
    && /torWache\(/.test(((t.kontrollen || {})["WRONG ACTOR"] || {}).beleg || ""))
  .map((t) => ({ porte: t.porte, datei: t.datei, zeile: t.kontrollen["WRONG ACTOR"].zeile }));

describe("K3-DOK-KETTE · la citation de torWache se résout en un domaine", () => {
  it("il y a bien un corpus à mesurer, et il est large", () => {
    expect(ZITATE.length).toBeGreaterThan(400);
    expect(ZITATE.every((z) => typeof z.zeile === "number" && z.zeile > 0)).toBe(true);
  });

  it("AUCUNE porte de la maison ne tombe sur `undefined` — ni les miennes, ni les autres", () => {
    const kaputt = ZITATE
      .filter((z) => bereichVon(z.porte, z.datei, z.zeile) === undefined)
      .map((z) => `${z.porte} (${z.datei}:${z.zeile})`);
    expect(kaputt, "une citation qui ne se résout plus = le registre a vieilli").toEqual([]);
  });

  // 06.11.2026, train 21 — SEIZE, PAS QUINZE. f8145e19c (AUD-D08-403, déjà
  // dans la cible bc9717c47) a posé `dokumentAblage.akzeptanzZuruecknehmen`
  // derrière la même `wache` (src/lib/dokument/ablage.js:1612) ; le
  // gate-sweep.json de la cible ne la listait pas encore, celui régénéré par
  // la branche gate-sweep (2ef9f47f8, fusion 82a4d6d6b) la liste : 16 portes
  // mesurées (bc9717c47 : 15, 2ef9f47f8 et la tête : 16, la seizième étant
  // celle-là). La seizième nomme le même domaine que ses sœurs de `wache`.
  it("les 16 portes de `dokumentAblage` nomment leur domaine, et ce sont les bons", () => {
    const d = Object.fromEntries(ZITATE.filter((z) => z.porte.startsWith("dokumentAblage."))
      .map((z) => [z.porte, bereichVon(z.porte, z.datei, z.zeile)]));
    expect(Object.keys(d).length).toBe(16);
    expect(d["dokumentAblage.akzeptanzZuruecknehmen"]).toBe(d["dokumentAblage.akzeptieren"]);
    // Le domaine ÉTROIT de l'archivage, celui que ⑦ recalcule et que la
    // clause 301 pose en littéral (`je: { archivieren: "dokument_archivieren" }`).
    expect(d["dokumentAblage.archivieren"]).toBe("dokument_archivieren");
    expect(d["dokumentAblage.speichern"]).toBe("dateien");
    expect(d["dokumentAblage.zuordnen"]).toBe("dateien");
    // et AUCUNE de ces portes ne reste sans domaine : c'est l'invariant.
    expect(Object.entries(d).filter(([, v]) => !v)).toEqual([]);
    expect(Object.values(d).every((v) => typeof v === "string" && v.length > 0)).toBe(true);
  });

  it("LE PIÈGE, nommé : la ligne citée doit porter la GARDE, pas le commentaire qui la décrit", () => {
    const datei = "src/lib/dokument/ablage.js";
    const zeilen = txtVon(datei).split("\n");
    const garde = ZITATE.find((z) => z.porte === "dokumentAblage.archivieren");
    expect(garde.datei).toBe(datei);
    // La ligne enregistrée porte un `torWache(` qui est un APPEL.
    const zeile = zeilen[garde.zeile - 1];
    expect(zeile, `${datei}:${garde.zeile}`).toContain("torWache(");
    expect(zeile.trimStart().startsWith("//"), "le registre ne doit PAS pointer un commentaire").toBe(false);
    // Et le commentaire piégeux existe toujours, au-dessus : c'est lui qui rend
    // la fraîcheur du registre nécessaire, et il n'est pas à supprimer — il
    // explique la clause 301.
    const komm = zeilen.findIndex((z) => z.trimStart().startsWith("//") && z.includes("torWache("));
    expect(komm, "le commentaire de la clause 301 est toujours là").toBeGreaterThan(-1);
    expect(komm + 1).toBeLessThan(garde.zeile);
  });
});
