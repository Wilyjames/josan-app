// ════════════════════════════════════════════════════════════════════
//  LAUF 4 · liens-format : le registre des liens reste PETIT, et il dit
//  la MÊME chose qu'avant (dette « LIENS-LAUF-4.json > 50 Mo »,
//  UEBERGABE-A-1111 §5 ; poste A.q-liens).
//
//  Mesure du 11.11.2026 (candidate du train 30, 2a8b95bc09) :
//    forme 1 (un lien par ligne, lecteurs répétés)   59 764 427 octets
//    forme 2 (tables, scripts/v10/lauf4/liens-format.mjs)  7 854 449 octets
//  GitHub avertit à 50 Mo et refuse le push à 100 Mo.
//
//  ① la taille du registre posé reste sous la BORNE. Elle est fixée une
//    fois, sous la mesure de la forme 1 ; on ne la remonte jamais. Si ce
//    banc rougit, la réponse est de retirer une redondance du registre,
//    pas de toucher au chiffre.
//  ② la croissance est bornée PAR CONSTRUCTION : aucun lecteur et aucune
//    liste de lecteurs n'est écrit deux fois.
//  ③ l'équivalence : le registre posé, décodé, recodé, redécodé, est le
//    même JSON octet pour octet ; mêmes clefs, même nombre de liens et de
//    lecteurs que sa propre somme.
//  ④ le codec sur des cas construits (ids en double, listes vides,
//    formats inconnus, tables abîmées).
//  ⑤ aucun lecteur ne lit le registre par JSON.parse nu.
// ════════════════════════════════════════════════════════════════════

import { describe, it, expect, beforeAll } from "vitest";
import { readFileSync, existsSync, statSync, readdirSync } from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { setFlagsFromString } from "node:v8";
import { runInNewContext } from "node:vm";
import {
  FORMAT, kodieren, dekodieren, registreAusText, registreLesen, alsTextKompakt,
} from "../../../scripts/v10/lauf4/liens-format.mjs";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const ZIEL_REL = "docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json";
const ZIEL = join(RACINE, ZIEL_REL);
const J = JSON.stringify;
/** Node ne rend la mémoire d'une copie morte que très tard : la série montait à 6,7 Go et le système tuait ce processus. Ici elle est rendue après chaque copie. */
setFlagsFromString("--expose-gc"); const rendre = runInNewContext("gc");
/** 24.12 : le registre déplié fait 640 Mo, plus que la plus longue chaîne de Node. Le même texte, octet pour octet, en morceaux :
 *  chaque clef dans son ordre, puis chaque élément d'une liste. Deux suites de morceaux égales = deux JSON égaux. */
function* morceaux(r) {
  for (const [k, v] of Object.entries(r)) {
    yield `${J(k)}:${Array.isArray(v) ? `[${v.length}` : "="}`;
    if (Array.isArray(v)) for (const x of v) yield J(x); else yield J(v);
  }
}
const memeJson = (a, b) => {
  const x = morceaux(a), y = morceaux(b);
  for (;;) { const m = x.next(), n = y.next(); if (m.done || n.done) return m.done === n.done; if (m.value !== n.value) return false; }
};

/** LA BORNE, en octets. Fixée le 11.11.2026 ; on ne la remonte jamais. */
const BORNE_OCTETS = 20_000_000;

let text, brut, registre;
beforeAll(() => {
  text = existsSync(ZIEL) ? readFileSync(ZIEL, "utf8") : null;
  brut = text ? JSON.parse(text) : null;
  registre = text ? registreAusText(text) : null; rendre();
});

describe("LAUF 4 · le registre des liens posé : petit, et le même qu'avant", () => {
  it("① le registre posé pèse moins que la borne (20 000 000 octets)", () => {
    expect(text, `${ZIEL_REL} absent : lancer node scripts/v10/lauf4/liens.mjs`).not.toBeNull();
    expect(statSync(ZIEL).size).toBeLessThan(BORNE_OCTETS);
  });

  it("② il est écrit en forme 2, et rien n'y est écrit deux fois : la taille suit liens + lecteurs distincts", () => {
    expect(brut.format).toBe(FORMAT);
    const { lecteur, lecteurs } = brut.tables;
    expect(new Set(lecteur.map((x) => J(x))).size, "un lecteur écrit deux fois dans tables.lecteur").toBe(lecteur.length);
    expect(new Set(lecteurs.map((x) => x.join(","))).size, "une liste écrite deux fois dans tables.lecteurs").toBe(lecteurs.length);
    expect(brut.liens.filter((l) => !Number.isInteger(l.lecteurs)).map((l) => l.id).slice(0, 5), "liens qui portent encore leurs lecteurs en clair").toEqual([]);
    expect(brut.liensSansEcran.filter((l) => !Number.isInteger(l.lecteurs)).length, "liens sans écran qui portent encore leurs lecteurs en clair").toBe(0);
    // chaque entrée des tables sert : pas de table morte
    const listesCitees = new Set([...brut.liens, ...brut.liensSansEcran].map((l) => l.lecteurs));
    expect(listesCitees.size).toBe(lecteurs.length);
    expect(new Set(lecteurs.flat()).size).toBe(lecteur.length);
    // les ids de liens ne sont plus recopiés sous les fonctions et les portes
    const enClair = [
      ...Object.entries(brut.fonctions).flatMap(([k, f]) => [...(f.amont || []), ...(f.aval || [])].some((x) => typeof x === "string") ? [`fonction ${k}`] : []),
      ...Object.entries(brut.portes).flatMap(([k, p]) => (p.liens || []).some((x) => typeof x === "string") ? [`porte ${k}`] : []),
    ];
    expect(enClair.slice(0, 5)).toEqual([]);
  });

  it("③ équivalence : décodé, recodé, redécodé, c'est le même registre, octet pour octet", () => {
    const r = registre;
    // la forme de toujours : les lecteurs sont des objets, les ids des chaînes
    expect(Object.keys(r)).not.toContain("format");
    expect(Object.keys(r)).not.toContain("tables");
    expect(r.liens.every((l) => Array.isArray(l.lecteurs) && l.lecteurs.every((x) => x && typeof x === "object"))).toBe(true);
    expect(Object.values(r.fonctions).every((f) => [...f.amont, ...f.aval].every((x) => typeof x === "string"))).toBe(true);
    expect(Object.values(r.portes).every((p) => (p.liens || []).every((x) => typeof x === "string"))).toBe(true);
    // le registre se compte lui-même : mêmes nombres que sa somme
    expect(r.liens.length).toBe(r.summe.liens);
    expect(r.liens.reduce((n, l) => n + l.lecteurs.length, 0)).toBe(r.summe.lecteurs);
    expect(Object.keys(r.portes).length).toBe(r.summe.portesEcriture);
    expect(Object.keys(r.fonctions).length).toBe(r.summe.fonctions);
    // chaque id cité sous une fonction ou une porte est celui d'un lien du registre
    const ids = new Set(r.liens.map((l) => l.id));
    const inconnus = [
      ...Object.values(r.fonctions).flatMap((f) => [...f.amont, ...f.aval]),
      ...Object.values(r.portes).flatMap((p) => p.liens || []),
    ].filter((id) => !ids.has(id));
    expect(inconnus.slice(0, 5)).toEqual([]);
    // forme 1 -> forme 2 -> forme 1 : identique, clefs et ordre compris
    const forme2 = alsTextKompakt(r); rendre();
    // relu par tranches : deux registres dépliés à la fois ne tiennent pas dans la mémoire ordinaire de Node (le processus mourait sans un mot)
    const f2 = JSON.parse(forme2), hors = { ...dekodieren({ ...f2, liens: f2.liens.map((l) => ({ ...l, lecteurs: [] })) }), liens: [] };
    expect(memeJson(hors, { ...r, liens: [] }), "le registre recodé puis relu diffère (hors liens)").toBe(true);
    expect(f2.liens.length).toBe(r.liens.length);
    for (let i = 0; i < f2.liens.length; i += 500) {
      const relu = dekodieren({ format: f2.format, tables: f2.tables, liens: f2.liens.slice(i, i + 500) });
      expect(memeJson(relu, { liens: r.liens.slice(i, i + 500) }), `le registre recodé puis relu diffère (liens ${i} et suivants)`).toBe(true);
    }
    rendre();
    // la forme 1 se relit : le reste du registre une fois, les liens par tranches de 500
    const reste = { ...r, liens: [] };
    expect(memeJson(registreAusText(J(reste)), reste), "la forme 1 ne se relit plus (hors liens)").toBe(true);
    for (let i = 0; i < r.liens.length; i += 500) {
      const teil = { liens: r.liens.slice(i, i + 500) };
      expect(memeJson(registreAusText(J(teil)), teil), `la forme 1 ne se relit plus (liens ${i} et suivants)`).toBe(true);
    }
    // l'écriture est déterministe : recoder le registre posé rend le fichier posé
    if (brut.format === FORMAT) expect(forme2 === text, "recoder le registre posé ne rend pas le fichier posé").toBe(true);
    // et la forme 2 de ce registre tient sous la borne, que le fichier posé soit ancien ou neuf
    expect(Buffer.byteLength(forme2)).toBeLessThan(BORNE_OCTETS);
  }, 90000);   // 605 000 lecteurs recodés quatre fois : 22 s mesurées dans la série ; le délai, pas la mesure

  it("③ ter la comparaison en morceaux voit ce que le texte entier verrait : une valeur, un ordre de clefs, un élément de moins", () => {
    const r = { a: 1, liens: [{ id: "x", l: [1, 2] }, { id: "y", l: [] }] };
    expect(memeJson(r, JSON.parse(J(r)))).toBe(true);
    for (const s of [{ ...r, a: 2 }, { liens: r.liens, a: 1 }, { ...r, liens: r.liens.slice(1) }, { ...r, liens: [r.liens[0], { l: [], id: "y" }] }, { ...r, b: 0 }]) expect(memeJson(r, s), J(s)).toBe(false);
  });

  it("③ bis registreLesen lit le fichier posé et rend la forme de toujours", () => {
    const n = registre.liens.length; registre = null; rendre();   // dernier usage : une seule copie dépliée (1,4 Go) à la fois
    const r = registreLesen(ZIEL);
    expect(r.liens.length).toBe(n);
    expect(Array.isArray(r.liens[0].lecteurs)).toBe(true);
    expect(() => registreLesen(join(RACINE, "docs", "absent-de-ce-depot.json"))).toThrow();
  });
});

describe("LAUF 4 · liens-format : le codec, sur des cas construits", () => {
  const lec = (n, extra = {}) => ({ modul: "m" + n, ecran: "e" + n, datei: `src/m${n}.js`, zeile: n, profile: ["gf", "lohn"], weg: "aufruf", ...extra });
  const klein = () => ({
    erzeugtAm: "2026-11-11T00:00:00.000Z",
    quellen: { relevé: "x" },
    summe: { liens: 4 },
    liens: [
      { id: "a>f1", fait: "f1", art: "metier", ecrivain: { porte: "a" }, domaene: "d", lecteurs: [lec(1), lec(2)], provenance: "p" },
      { id: "b>f1", fait: "f1", art: "metier", ecrivain: { porte: "b" }, domaene: "d", lecteurs: [lec(1), lec(2)], provenance: "p" },
      { id: "b>f2", fait: "f2", art: "journal", ecrivain: { porte: "b" }, domaene: "d", lecteurs: [lec(2), lec(1)], provenance: "p" },
      { id: "c>f3", fait: "f3", art: "cloche", ecrivain: { porte: "c" }, domaene: "d", lecteurs: [], provenance: "p" },
    ],
    portes: { a: { modul: "x", liens: ["a>f1"] }, b: { modul: "x", liens: ["b>f1", "b>f2"] }, c: { modul: "x", liens: [] }, d: { modul: "x" } },
    fonctions: { F1: { amont: ["a>f1", "b>f1"], aval: [], orte: [1, 2] }, F2: { amont: [], aval: ["c>f3"] } },
    rayes: [{ id: "z" }],
  });

  it("les lecteurs partagés sont écrits une fois, l'ordre des listes est gardé", () => {
    const r = klein(), d = kodieren(r);
    expect(d.format).toBe(FORMAT);
    expect(d.tables.lecteur).toEqual([lec(1), lec(2)]);
    expect(d.tables.lecteurs).toEqual([[0, 1], [1, 0], []]);
    expect(d.liens.map((l) => l.lecteurs)).toEqual([0, 0, 1, 2]);
    expect(d.portes.b.liens).toEqual([1, 2]);
    expect(d.portes.c.liens).toEqual([]);
    expect(d.portes.d).toEqual({ modul: "x" });
    expect(d.fonctions.F1).toEqual({ amont: [0, 1], aval: [], orte: [1, 2] });
    expect(J(dekodieren(d))).toBe(J(r));
    expect(J(registreAusText(alsTextKompakt(r)))).toBe(J(r));
    expect(J(r)).toBe(J(klein()));   // kodieren n'a pas modifié son entrée
  });

  it("un lecteur rendu est un objet neuf : le modifier ne touche pas l'autre lien", () => {
    const r = registreAusText(alsTextKompakt(klein()));
    r.liens[0].lecteurs[0].modul = "CHANGÉ";
    expect(r.liens[1].lecteurs[0].modul).toBe("m1");
  });

  it("deux lecteurs qui ne diffèrent que par l'ordre de leurs clefs restent deux lecteurs", () => {
    const r = klein();
    r.liens[1].lecteurs = [{ ecran: "e1", modul: "m1" }, { modul: "m1", ecran: "e1" }];
    expect(kodieren(r).tables.lecteur.length).toBe(4);
    expect(J(registreAusText(alsTextKompakt(r)))).toBe(J(r));
  });

  it("un id porté par deux liens, ou cité sans exister : les ids restent en clair, rien ne se perd", () => {
    const doublon = klein(); doublon.liens[1].id = "a>f1";
    expect(kodieren(doublon).portes.b.liens).toEqual(["b>f1", "b>f2"]);
    expect(J(registreAusText(alsTextKompakt(doublon)))).toBe(J(doublon));
    const inconnu = klein(); inconnu.fonctions.F1.amont = ["a>f1", "absent>f9"];
    const d = kodieren(inconnu);
    expect(d.fonctions.F1.amont).toEqual(["a>f1", "absent>f9"]);
    expect(d.fonctions.F2.aval).toEqual([3]);
    expect(J(registreAusText(alsTextKompakt(inconnu)))).toBe(J(inconnu));
  });

  it("la forme 1 se relit telle quelle ; un format inconnu, une table abîmée, une clef réservée sont refusés", () => {
    const r = klein();
    expect(dekodieren(r)).toBe(r);
    expect(J(registreAusText(J(r)))).toBe(J(r));
    expect(() => dekodieren({ ...kodieren(r), format: "liens-lauf-4/9" })).toThrow(/inconnu/);
    expect(() => dekodieren({ ...kodieren(r), tables: {} })).toThrow(/tables/);
    const troue = kodieren(r); troue.tables = { lecteur: troue.tables.lecteur.slice(0, 1), lecteurs: troue.tables.lecteurs };
    expect(() => dekodieren(troue)).toThrow(/absent des tables/);
    const horsRang = kodieren(r); horsRang.portes = { ...horsRang.portes, a: { modul: "x", liens: [99] } };
    expect(() => dekodieren(horsRang)).toThrow(/hors du registre/);
    expect(() => kodieren({ ...r, tables: {} })).toThrow(/réservée/);
    expect(() => kodieren({ quellen: {} })).toThrow(/sans tableau/);
  });
});

describe("LAUF 4 · liens-format : personne ne lit le registre par JSON.parse nu", () => {
  /** Ceux qui LISENT le registre posé : chacun passe par liens-format.mjs. */
  const LECTEURS = [
    "scripts/v10/lauf4/liens.mjs",
    "scripts/v10/lauf4/basis-kandidaten.mjs",
    "scripts/v10/lauf4/bilan.mjs",
    "scripts/v10/lauf4/deckung-plan.mjs",
    "scripts/v10/lauf4/ordres-par-jour.mjs",
    "scripts/v10/lauf4/schirm-deckung-tore.mjs",
    "src/__tests__/lauf4/liens.test.js",
    "src/__tests__/lauf4/liens-format.test.js",
  ];
  /** Ceux qui le NOMMENT sans le lire (un commentaire de code, un texte, un jeu d'essai écrit en forme 1, une liste de chemins). */
  const NOMMENT = [
    "scripts/v10/lauf4/liens-format.mjs",
    "scripts/v10/lauf4/geste-schema.mjs",
    "src/__tests__/datenschutz/noms-3g-generes-hors-depot.test.js",   // NOMS-3g : liste de chemins gardés, lus en TEXTE pour y chercher des noms, jamais JSON.parse
    "src/__tests__/lauf4/bilan.test.js",
    "src/__tests__/lauf4/deckung-plan.test.js",
    "src/__tests__/qcm-f8-prod-sicherungen-ausserhalb.test.js",
    "src/data/repositories/planung.js",
    "src/modules/demo/global.js",
    "src/modules/papierkorb/components/PapierkorbAnsicht.jsx",
  ];
  const tous = (dir, out = []) => {
    for (const e of readdirSync(join(RACINE, dir), { withFileTypes: true })) {
      if (e.name === "node_modules") continue;
      const rel = dir + "/" + e.name;
      if (e.isDirectory()) tous(rel, out);
      else if (/\.(?:mjs|cjs|js|jsx|ts|tsx|sh)$/.test(e.name)) out.push(rel);
    }
    return out;
  };

  it("⑤ chaque lecteur connu importe liens-format.mjs ; tout fichier qui nomme le registre est classé", () => {
    const sansCodec = LECTEURS.filter((f) => !/liens-format\.mjs["']/.test(readFileSync(join(RACINE, f), "utf8")));
    expect(sansCodec, "lecteurs du registre qui n'importent pas liens-format.mjs").toEqual([]);
    const nomment = [...tous("scripts"), ...tous("src")].filter((f) => readFileSync(join(RACINE, f), "utf8").includes("LIENS-LAUF-4.json"));
    const nonClasses = nomment.filter((f) => !LECTEURS.includes(f) && !NOMMENT.includes(f));
    expect(nonClasses, "fichier qui nomme LIENS-LAUF-4.json sans être classé : s'il le LIT, il passe par registreLesen (liens-format.mjs) et rejoint LECTEURS ; sinon NOMMENT").toEqual([]);
  });
});
