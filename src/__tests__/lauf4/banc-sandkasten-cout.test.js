// ============================================================
//  LAUF 4 · LE BAC À SABLE DU BANC : CE QUI A ÉTÉ RENDU MOINS CHER
//  DOIT RENDRE EXACTEMENT LA MÊME CHOSE (15.10.2026).
//
//  POURQUOI CE BANC EXISTE. La porte de sortie de la phase A est « la suite
//  complète verte ». Elle ne pouvait pas être JUGÉE : la suite de
//  `src/__tests__/lauf4/` ne finissait pas. La cause mesurée est dans le
//  GABARIT du banc, pas dans le produit — trois dépenses du bac à sable, payées
//  jusqu'à vingt fois par geste sur un monde de 30 à 65 Mo :
//    ① `kopie` recopiait octet par octet des chaînes immuables ;
//    ② `fussabdruck` recalculait l'empreinte du MÊME état d'avant et du MÊME
//       état d'après à chaque essai du Gate Sweep ;
//    ③ `kanonisch` lançait sur une URL de données de 1,68 Mo une anticipation
//       (`(?=[^\s]{12,}$)`) qui parcourt la chaîne entière pour une réponse
//       connue au quatrième caractère.
//
//  Les trois sont des remèdes de COÛT. Un remède de coût qui change un jugement
//  n'est pas un remède, c'est un défaut : ce banc est la contre-épreuve. Il ne
//  mesure AUCUNE durée — une durée dépend de la machine, et un banc qui juge
//  une durée rougit selon la charge (défauts n°271 et n°285). Il mesure
//  l'ÉGALITÉ DU RÉSULTAT.
// ============================================================
import { describe, it, expect } from "vitest";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { tiefeKopie, kanonisch, fussabdruck, unterschiede } from "../../../scripts/v10/lauf4/banc/sandkasten.mjs";
import { fichierSammeln, tranchen } from "../../../scripts/v10/lauf4/suite.mjs";
import { RACINE } from "../../../scripts/v10/lauf4/geste-schema.mjs";

// ------------------------------------------------------------
//  ① LA COPIE : MÊME RÉSULTAT QUE `structuredClone`, SANS PARTAGE DE MUTABLE
// ------------------------------------------------------------
describe("① la copie en profondeur", () => {
  const corpus = () => ({
    rien: null, nombre: 42, texte: "data:application/pdf;base64,JVBERi0xLjQ=", vrai: true,
    tableau: [1, "deux", { trois: [4, { cinq: null }] }],
    profond: { a: { b: { c: { d: [{ e: "f" }] } } } },
    date: new Date("2026-11-26T12:30:00Z"),
    carte: new Map([["x", { y: 1 }], [2, ["z"]]]),
    jeu: new Set([1, "deux", { trois: 3 }]),
    vide: {}, videTab: [],
  });

  it("rend le même objet que `structuredClone`, forme pour forme", () => {
    const x = corpus();
    expect(tiefeKopie(x)).toEqual(structuredClone(x));
  });

  it("ne partage AUCUN objet ni tableau avec sa source (ni en surface, ni au fond)", () => {
    const x = corpus();
    const c = tiefeKopie(x);
    const paires = [];
    const marcher = (a, b, ou) => {
      if (a === null || typeof a !== "object") return;
      paires.push([a, b, ou]);
      if (Array.isArray(a)) { a.forEach((v, i) => marcher(v, b[i], `${ou}[${i}]`)); return; }
      if (a instanceof Map || a instanceof Set) return;   // comparés par toEqual
      for (const k of Object.keys(a)) marcher(a[k], b[k], `${ou}.${k}`);
    };
    marcher(x, c, "<racine>");
    expect(paires.length).toBeGreaterThan(10);
    const partages = paires.filter(([a, b]) => a === b).map(([, , ou]) => ou);
    expect(partages, "objets partagés entre la source et sa copie").toEqual([]);
  });

  it("PARTAGE les chaînes : c'est là que le coût était, et une chaîne est immuable", () => {
    const grosse = "data:application/pdf;base64," + "JVBERi0".repeat(5000);
    const x = { piece: { data: grosse } };
    expect(tiefeKopie(x).piece.data).toBe(grosse);
  });

  it("une écriture dans la copie ne touche pas la source, et réciproquement", () => {
    const x = corpus();
    const c = tiefeKopie(x);
    c.tableau[2].trois[1].cinq = "changé";
    c.profond.a.b.c.d[0].e = "changé";
    expect(x.tableau[2].trois[1].cinq).toBe(null);
    expect(x.profond.a.b.c.d[0].e).toBe("f");
  });

  it("garde les cycles, comme `structuredClone` les gardait", () => {
    const a = { nom: "a" }; const b = { nom: "b", a }; a.b = b;
    const c = tiefeKopie({ a, b });
    expect(c.a.b.a).toBe(c.a);          // le cycle est refermé sur la COPIE
    expect(c.a).not.toBe(a);
    expect(c.b).toBe(c.a.b);            // un objet vu deux fois reste un seul objet
  });

  it("une fonction ou un symbole LÈVE, comme `structuredClone` levait", () => {
    // La garde ne se contourne pas : un monde qui porterait une fonction se
    // disait tout de suite, et doit continuer de se dire.
    expect(() => tiefeKopie(() => 1)).toThrow();
    expect(() => tiefeKopie({ mem: { "state:x": { rappel: () => 1 } } })).toThrow();
    expect(() => tiefeKopie([Symbol("x")])).toThrow();
    for (const mauvais of [() => 1, { a: () => 1 }, [Symbol("y")]])
      expect(() => structuredClone(mauvais), "le témoin : l'ancienne copie levait aussi").toThrow();
  });

  it("`undefined` reste `undefined`, et une valeur primitive se rend telle quelle", () => {
    expect(tiefeKopie(undefined)).toBeUndefined();
    expect(tiefeKopie(null)).toBeNull();
    expect(tiefeKopie(7)).toBe(7);
    expect(tiefeKopie("x")).toBe("x");
  });
});

// ------------------------------------------------------------
//  ③ LE PRÉ-CONTRÔLE D'ID : EXACTEMENT LES MÊMES TEXTES QU'AVANT
// ------------------------------------------------------------
describe("③ le pré-contrôle d'id dit la même chose que la règle seule", () => {
  // La règle d'origine, recopiée ICI et nulle part ailleurs : c'est le témoin
  // contre lequel le pré-contrôle se juge.
  const REGLE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$|^(?=[^\s]{12,}$)(?=.*\d)(?=.*[a-z])[0-9a-z]+([-_][0-9a-z]+)+$/i;
  const TEXTES = [
    // ce que la règle doit reconnaître
    "3f2b1a0c-9d8e-4f7a-b6c5-d4e3f2a1b0c9", "s1-mwx32u80-8-oeucvl",
    "nx-1764140700000-ab12cd", "rid-1764140700000-xy9", "p_vt2609_lnb_8831",
    "AB12CD-ef34-5678", "doku-y2ucblv-1764140700000",
    // ce qu'elle ne doit pas reconnaître
    "VT2609-B01", "lnb", "2026-11-26", "2026-11-26T12:30:00Z", "dispo:chefin",
    "abcdefghijkl", "12345678-9012", "a-b", "", " ", "x y-z1",
    "Frankfurt am Main", "state:eventlog_tag_2026-11-25",
    // les textes longs qui coûtaient cher : la réponse ne doit pas changer
    "data:application/pdf;filename=generated.pdf;base64," + "JVBERi0xLjQK".repeat(2000),
    "data:image/png;base64," + "iVBORw0KGgo".repeat(2000),
    "a1" + "-b2".repeat(5000),                    // long ET conforme : <id> des deux côtés
    "A1" + "_b2".repeat(5000),
    "x".repeat(40000),                            // long, sans chiffre : ni l'un ni l'autre
    "0".repeat(40000),                            // long, sans lettre : ni l'un ni l'autre
  ];

  it("sur chaque texte du corpus, `kanonisch` rend « <id> » exactement quand la règle le dit", () => {
    const ecarts = [];
    for (const t of TEXTES) {
      const parLaRegle = REGLE.test(t);
      const parKanonisch = kanonisch(t) === "<id>";
      // Une date ISO est jugée AVANT l'id et rend « <zeit> » : ce texte-là est
      // hors du périmètre de cette comparaison, et la règle ne le voit pas non
      // plus comme un id.
      if (kanonisch(t) === "<zeit>") { expect(parLaRegle, `${t} : <zeit> et id ?`).toBe(false); continue; }
      if (parLaRegle !== parKanonisch) ecarts.push(`${t.slice(0, 48)} : règle ${parLaRegle}, kanonisch ${parKanonisch}`);
    }
    expect(ecarts, "textes où le pré-contrôle change la réponse").toEqual([]);
  });

  it("une pièce de 1,68 Mo garde la forme canonique qu'elle avait", () => {
    const data = "data:application/pdf;filename=generated.pdf;base64," + "JVBERi0xLjQK".repeat(140000);
    const piece = { name: "Nachweis.pdf", type: "application/pdf", data, sha256: "f".repeat(64) };
    const k = kanonisch(piece);
    expect(k.name).toBe("Nachweis.pdf");
    expect(k.type).toBe("application/pdf");
    expect(k.data).toBe(data);            // la donnée n'est PAS un id : elle se compare telle quelle
    expect(k.sha256).toBe("f".repeat(64));
    // Et la garde qui compte : une pièce dont la donnée change n'est pas la même.
    expect(kanonisch({ ...piece, data: data + "A" }).data).not.toBe(k.data);
  });
});

// ------------------------------------------------------------
//  ② L'EMPREINTE MÉMORISÉE : MÊME ÉTAT, MÊME EMPREINTE ; AUTRE ÉTAT, AUTRE
// ------------------------------------------------------------
describe("② l'empreinte d'un état se mémorise sans mentir", () => {
  const etat = () => ({
    mem: {
      "state:buero": [{ id: "a1-b2c3d4e5f6", tag: "2026-11-26", stunden: 8 }],
      "state:verwaltung": { rows: [{ nr: "R-001", betrag: 1000 }] },
      "state:eventlog": [{ id: "e1", was: "ignoré : c'est un journal" }],
      "file:doku-x": { name: "a.pdf", data: "data:application/pdf;base64," + "JVBERi0".repeat(3000) },
    },
    meldungen: [{ id: "n1", typ: "ln", an: "dispo:lohn" }],
  });

  it("deux appels sur le MÊME objet rendent la même empreinte", () => {
    const z = etat();
    expect(unterschiede(fussabdruck(z), fussabdruck(z))).toEqual([]);
  });

  it("un état RECONSTRUIT à l'identique rend la même empreinte qu'un autre", () => {
    expect(unterschiede(fussabdruck(etat()), fussabdruck(etat()))).toEqual([]);
  });

  it("un monde MODIFIÉ est un objet neuf, et son empreinte diffère sur la clef modifiée", () => {
    const z = etat();
    const avant = fussabdruck(z);
    const apres = fussabdruck({ ...z, mem: { ...z.mem, "state:buero": [] } });
    expect(unterschiede(avant, apres)).toEqual(["state:buero"]);
  });

  it("une pièce dont la donnée change fait bouger l'empreinte de SA clef, et d'elle seule", () => {
    const z = etat();
    const piece = z.mem["file:doku-x"];
    const apres = fussabdruck({ ...z, mem: { ...z.mem, "file:doku-x": { ...piece, data: piece.data + "A" } } });
    expect(unterschiede(fussabdruck(z), apres)).toEqual(["file:doku-x"]);
  });

  it("le journal reste hors de l'empreinte, mémorisée ou non", () => {
    const z = etat();
    const avant = fussabdruck(z);
    expect(Object.keys(avant)).not.toContain("state:eventlog");
    const apres = fussabdruck({ ...z, mem: { ...z.mem, "state:eventlog": [{ id: "e2" }] } });
    expect(unterschiede(avant, apres)).toEqual([]);
  });

  it("un appelant qui RETIRE une clef du résultat n'empoisonne pas l'empreinte suivante", () => {
    // `abweichung()` (pruefer.mjs) fait exactement cela : `delete f["<meldungen>"]`
    // quand les avis ne sont pas du jugement. La mémoire doit survivre.
    const z = etat();
    const premier = fussabdruck(z);
    delete premier["<meldungen>"];
    delete premier["state:buero"];
    const second = fussabdruck(z);
    expect(Object.keys(second)).toContain("<meldungen>");
    expect(Object.keys(second)).toContain("state:buero");
    expect(unterschiede(second, fussabdruck(etat()))).toEqual([]);
  });

  it("les avis comptent dans l'empreinte, et un avis de plus la fait bouger", () => {
    const z = etat();
    const apres = fussabdruck({ ...z, meldungen: [...z.meldungen, { id: "n2", typ: "lohn", an: "dispo:chefin" }] });
    expect(unterschiede(fussabdruck(z), apres)).toEqual(["<meldungen>"]);
  });
});

// ------------------------------------------------------------
//  ④ LE JOUEUR DE LA SUITE NE PERD AUCUN FICHIER
// ------------------------------------------------------------
//  L ANGLE MORT QUI A TENU LA PORTE DE LA PHASE A OUVERTE DIX TRAINS n etait
//  pas un rouge cache : c etait une LISTE ECRITE A LA MAIN. Le banc du train
//  (`.claude/skills/lauf4-train/SKILL.md`, le geste 6) nomme onze fichiers de
//  `src/__tests__/lauf4/` ; les autres n etaient joues par personne, et c est
//  ainsi qu `imports-pass.test.js` est reste rouge depuis avant le train 78.
//
//  `suite.mjs` COMPTE les fichiers au lieu de les nommer. Ce banc garde cette
//  promesse-la : si le ramassage ou le decoupage en tranches en laissait un de
//  cote, l angle mort reviendrait sans que personne le voie, exactement comme
//  la premiere fois.
// ------------------------------------------------------------
describe("④ le joueur de la suite compte les fichiers au lieu de les nommer", () => {
  const DOSSIER = "src/__tests__/lauf4";

  /** Le temoin : le meme balayage, ecrit ici et nulle part ailleurs. */
  const temoin = (dir) => {
    const out = [];
    const marcher = (d) => {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        if (e.isDirectory()) { if (e.name !== "node_modules") marcher(join(d, e.name)); continue; }
        if (/\.test\.(js|jsx|mjs)$/.test(e.name)) out.push(e.name);
      }
    };
    marcher(join(RACINE, dir));
    return out.sort();
  };

  it("ramasse exactement les fichiers d essai du dossier, sous-dossiers compris", () => {
    const vus = fichierSammeln(DOSSIER).map((f) => f.replace(/.*\//, "")).sort();
    expect(vus).toEqual(temoin(DOSSIER));
    expect(vus.length).toBeGreaterThan(100);
    // Et le fichier qui a prouve l angle mort doit en faire partie.
    expect(vus).toContain("imports-pass.test.js");
    expect(vus).toContain("m4-avis-les-six.test.js");
  });

  it("ne ramasse PAS l instrument de mesure, qui mesurerait alors sa propre mesure", () => {
    expect(fichierSammeln(DOSSIER).some((f) => /\.mesure\.mjs$/.test(f))).toBe(false);
    expect(fichierSammeln("scripts/v10/lauf4/banc/mesure").length).toBe(0);
  });

  it("les tranches rendent la liste entiere, chaque fichier UNE fois, dans l ordre", () => {
    const f = fichierSammeln(DOSSIER);
    for (const n of [1, 2, 7, 15, 40, f.length, f.length + 5]) {
      const t = tranchen(f, n);
      expect(t.flat(), `tranches de ${n}`).toEqual(f);
      expect(t.every((p) => p.length <= n && p.length > 0), `tranches de ${n} : taille`).toBe(true);
      expect(t.length, `tranches de ${n} : nombre`).toBe(Math.ceil(f.length / n));
    }
  });

  it("une liste vide ne rend aucune tranche, et aucun fichier ne se perd en route", () => {
    expect(tranchen([], 15)).toEqual([]);
    const dix = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"];
    expect(tranchen(dix, 3)).toEqual([["a", "b", "c"], ["d", "e", "f"], ["g", "h", "i"], ["j"]]);
  });
});
