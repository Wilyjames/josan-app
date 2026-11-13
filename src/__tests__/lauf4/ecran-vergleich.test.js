// ============================================================
//  LAUF 4 · K9 · MA PREUVE EST-ELLE LUE PAR LE COMPARATEUR ? (Wortlaut 540, 541).
//
//  DEMANDE DE LA COORDINATION, 13.10 : le PASS de la campagne vaut zéro parce
//  qu'aucune ligne de preuve d'écran ne porte LA VALEUR RELUE. Mesuré ici
//  plutôt que cru : mon BEWEIS portait bien les lectures, mais sous `gelesen`,
//  et le comparateur ne lit que `werte` (`wertVon(ecran.werte, w.was)`,
//  vergleich.mjs). Une preuve écrite sous une autre clef est une preuve
//  INVISIBLE, et personne ne l'aurait vue avant le jour J.
//
//  CE BANC NE DÉCRIT PAS LE FORMAT, IL LE FAIT LIRE : il importe le VRAI
//  comparateur du socle et lui donne ma ligne. Si un champ diffère d'un mot,
//  il rougit ici et non le 26.11.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ECRAN = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "scripts", "v10", "lauf4", "ecran");
import { beweisZeile, werteVonGelesen, ergebnisVon, herkunftBlock, ausfuehrerHash, pruefeBeweisZeile, aufrufVon } from "../../../scripts/v10/lauf4/ecran/beweis.mjs";
import { vergleicheGeste } from "../../../scripts/v10/lauf4/vergleich.mjs";
import { liesDrehbuch } from "../../../scripts/v10/lauf4/geste-schema.mjs";

// Le geste réel qui porte déjà le lien déclaré entre une valeur attendue et la
// lecture qui la mesure : `was: "présence M01"` des deux côtés.
const GESTE_REEL = "2026-12-03|mitarbeiter|feierabend|M01#v3";

const bancZeile = (extra = {}) => ({
  id: GESTE_REEL, statut: "PASS", verdict: "PASS", werte: [{ was: "présence M01", wert: "feierabend" }], ...extra,
});

describe("LAUF 4 · K9 · la preuve d'écran, lue par le comparateur du socle", () => {
  it("① la valeur relue arrive sous le `was` du geste, et le comparateur la trouve", () => {
    const { gesten } = liesDrehbuch();
    const g = gesten.find((x) => x.id === GESTE_REEL);
    expect(g, GESTE_REEL).toBeTruthy();
    expect(g.erwartet.werte[0].was).toBe("présence M01");
    expect(g.lesen[0]).toMatchObject({ anker: "ze-chip-praesenz", was: "présence M01" });

    // ce que le joueur a mesuré : la lecture a réussi, et elle porte son `was`
    const gelesen = [
      { profil: "einsatzleiter", schirm: "durchfuehrung › Zeiterfassung", anker: "ze-chip-praesenz", was: "présence M01", ok: true, gelesen: { text: "feierabend" } },
      { profil: "mitarbeiter", schirm: "ma-tab:plan", anker: "mitarbeiter-anwesenheit", was: null, ok: true, gelesen: { text: "x" } },
    ];
    expect(werteVonGelesen(g, gelesen)).toEqual([
      { was: "présence M01", wert: "feierabend", anker: "ze-chip-praesenz", schirm: "durchfuehrung › Zeiterfassung", profil: "einsatzleiter" },
    ]);

    // ET LE COMPARATEUR DU SOCLE LE LIT : banc et écran d'accord, donc PASS.
    const zeile = beweisZeile(g, { statut: "PASS", gelesen, spieler: "p-vt2609-m01", dauer_s: 1 });
    expect(pruefeBeweisZeile(zeile)).toEqual([]);
    const v = vergleicheGeste(g, bancZeile(), zeile, null, null);
    expect(v.klasse).toBe("PASS");
    expect(v.motif).toBe("oracle, banc et écran égaux");
  });

  it("② une valeur que l'écran lit AUTREMENT est une classe B, et non un vert", () => {
    const { gesten } = liesDrehbuch();
    const g = gesten.find((x) => x.id === GESTE_REEL);
    const zeile = beweisZeile(g, {
      statut: "PASS", spieler: "p-vt2609-m01",
      gelesen: [{ anker: "ze-chip-praesenz", was: "présence M01", ok: true, gelesen: { text: "im einsatz" } }],
    });
    const v = vergleicheGeste(g, bancZeile(), zeile, null, null);
    expect(v.klasse).toBe("B");
    expect(v.motif).toMatch(/« présence M01 » : banc "feierabend", écran "im einsatz"/);
  });

  it("③ une valeur qu'aucun lecteur ne nomme est ABSENTE de `werte`, et jamais `fuerEcran`", () => {
    const { gesten } = liesDrehbuch();
    const g = gesten.find((x) => x.id === GESTE_REEL);
    // le même geste, mais dont la lecture ne porte PAS de `was` : rien à chiffrer
    const zeile = beweisZeile(g, {
      statut: "PASS", spieler: "p-vt2609-m01",
      gelesen: [{ anker: "ze-chip-praesenz", was: null, ok: true, gelesen: { text: "feierabend" } }],
    });
    // MESURÉ EN FAISANT LIRE MA LIGNE AU COMPARATEUR, et mon premier essai
    // était faux : `{ was, fuerEcran: true }` du côté écran rend
    // `gefunden: true` avec `wert: undefined`, donc le comparateur compare
    // undefined à la valeur du banc et rend une classe B. `fuerEcran` est un
    // marqueur du BANC. Ce qui n'est pas mesuré est donc ABSENT de `werte`.
    expect(zeile.werte).toEqual([]);
    expect(zeile.werteOffen).toEqual([{ was: "présence M01", grund: "sans-lecteur" }]);
    const v = vergleicheGeste(g, bancZeile(), zeile, null, null);
    expect(v.klasse).toBe("PASS");          // rien ne contredit ; la valeur reste à mesurer
  });

  it("④ une lecture qui a ÉCHOUÉ n'écrit aucune valeur : on ne compare pas ce qu'on n'a pas lu", () => {
    const { gesten } = liesDrehbuch();
    const g = gesten.find((x) => x.id === GESTE_REEL);
    const zeile = beweisZeile(g, {
      statut: "FAIL", ursache: "ecran", grund: "ze-chip-praesenz : ancre absente", spieler: "p-vt2609-m01",
      gelesen: [{ anker: "ze-chip-praesenz", was: "présence M01", ok: false, gelesen: null }],
    });
    expect(zeile.werte).toEqual([]);
    expect(zeile.werteOffen).toEqual([{ was: "présence M01", grund: "lecture-echouee", anker: "ze-chip-praesenz" }]);
    const v = vergleicheGeste(g, bancZeile(), zeile, null, null);
    expect(v.klasse).toBe("I");                                  // cause d'outil nommée, pas un défaut de l'app
    expect(v.motif).toMatch(/la recette n'a pas pu lire \(FAIL, cause ecran\)/);
  });

  it("⑤ le résultat est MESURÉ, pas recopié de l'attendu, et la base passe devant l'interface", () => {
    expect(ergebnisVon({ statut: "PASS" })).toEqual({ ergebnis: "ok" });
    expect(ergebnisVon({ statut: "FAIL" })).toEqual({ ergebnis: null });     // un échec d'outil n'est pas un refus de l'app
    expect(ergebnisVon({ statut: "PASS", verbot: { ui: { verweigert: true, art: "aktion-deaktiviert" } } })).toEqual({ ergebnis: "refus" });
    expect(ergebnisVon({ statut: "PASS", verbot: { ui: { verweigert: null, art: "aktion-da" } } })).toEqual({ ergebnis: null });
    expect(ergebnisVon({
      statut: "PASS",
      verbot: { ui: { verweigert: true, art: "aktion-fehlt" }, basis: { verweigert: false, art: "http-200", motif: "" } },
    })).toEqual({ ergebnis: "refus", basis: { ergebnis: "ok", art: "http-200", motif: "" } });

    // et la classe C du comparateur s'allume sur la FUITE : le banc refuse, la base accepte
    const { gesten } = liesDrehbuch();
    const g = gesten.find((x) => x.erwartet && x.erwartet.ergebnis === "refus" && (x.erwartet.werte || []).length);
    const zeile = beweisZeile(g, {
      statut: "PASS", spieler: "p-rolle-chefin", gelesen: [],
      verbot: { ui: { verweigert: true, art: "aktion-fehlt" }, basis: { verweigert: false, art: "http-201" } },
    });
    expect(zeile.ergebnis).toBe("refus");
    expect(zeile.basis).toEqual({ ergebnis: "ok", art: "http-201", motif: null });
    // le banc porte les MÊMES valeurs que l'oracle, sinon le comparateur
    // s'arrête avant sur une classe A (oracle contre banc) et jamais sur le
    // serveur : mesuré en lui faisant lire la ligne, mon premier essai le
    // faisait, parce que mon banc d'épreuve ne chiffrait rien.
    const bancRefus = {
      // LES DEUX CÔTÉS N'ONT PAS LA MÊME FORME, et c'est mesuré ici : au BANC
      // l'issue est imbriquée (`banc.ergebnis.erhalten`, vergleich.mjs:224),
      // à l'ÉCRAN c'est une chaîne nue (`ecran.ergebnis`, l. 189-192). Ma
      // ligne écrit donc la chaîne nue, et ce banc le tient des deux côtés.
      id: g.id, statut: "PASS", verdict: "PASS", ergebnis: { erhalten: "refus" },
      werte: (g.erwartet.werte || []).map((w) => ({ was: w.was, wert: w.wert })),
    };
    const v = vergleicheGeste(g, bancRefus, zeile, null, null);
    expect(v.klasse).toBe("C");
    expect(v.motif).toMatch(/refusé au banc, accepté à l'écran par la base : le serveur laisse passer/);
  });

  it("⑦ COMMENT la porte a été atteinte, écrit dans la preuve, et pourquoi l'écran n'a pas le défaut de l'adaptateur", () => {
    // LE DÉFAUT DU BANC, prouvé le 13.10 : une porte sans entrée dédiée dans
    // `AUFRUFER` et dont un paramètre est déstructuré reçoit UN SEUL OBJET
    // FUSIONNÉ, donc `konvId` devient l'objet entier, les tests de PRÉFIXE ne
    // le reconnaissent pas, et la porte tombe sur son dernier verrou. Le refus
    // n'a alors rien à voir avec le droit. Il a été reconnu SANS DEVINER grâce
    // à `aufruf.modus` de la preuve du banc.
    //
    // L'ÉCRAN N'A PAS CE DÉFAUT, et pas par prudence : il ne construit AUCUN
    // argument de porte. Il clique, il remplit, il lit, et c'est l'app qui
    // appelle sa porte avec ce qu'elle a dans ses champs. Ce banc le tient en
    // relisant la source : rien de `banc/`, et de `src/` seulement des
    // déclarations pures.
    const fichiers = readdirSync(ECRAN).filter((n) => n.endsWith(".mjs"));
    expect(fichiers.length).toBeGreaterThan(15);
    const ausSrc = new Set();
    for (const f of fichiers) {
      const code = readFileSync(join(ECRAN, f), "utf8");
      expect(code, f).not.toMatch(/from\s+"[^"]*\/banc\//);
      expect(code, f).not.toMatch(/\baufrufer\b/);
      for (const m of code.matchAll(/from\s+"((?:\.\.\/)+src\/[^"]+)"/g)) ausSrc.add(m[1].replace(/^(\.\.\/)+/, ""));
    }
    // src/lib/leseAufrufe.js (relecture de 90a3900d3) : la liste de la maison des POST
    // qui ne font que lire (sans import, que des tables et deux prédicats) — verbot.mjs
    // s'en sert pour ne pas compter une lecture comme écriture du clic.
    expect([...ausSrc].sort()).toEqual([
      "src/lib/leseAufrufe.js", "src/lib/navigation/adresse.js", "src/lib/umgebung.js", "src/modules/todo/aufgabe.js",
    ]);

    // ET LA RÈGLE VAUT QUAND MÊME : ce qui a agi sur le verdict est lisible
    // dans le verdict. La preuve dit par quel CHEMIN la porte a été atteinte.
    expect(aufrufVon({ tor: null }, { statut: "PASS" })).toEqual({ modus: "lecture", quelle: null });
    expect(aufrufVon({ tor: "x.y" }, { statut: "PASS", gespielt: true, quelle: "katalog:rz-ma-schicht" }))
      .toEqual({ modus: "interface", quelle: "katalog:rz-ma-schicht" });
    expect(aufrufVon({ tor: "x.y", eingabe: { basis: { art: "rest" } } },
      { statut: "PASS", anker: "a.b", verbot: { basis: { verweigert: true, art: "rls-42501" } } }))
      .toEqual({ modus: "basis-rest", quelle: null, anker: "a.b", basisArt: "rls-42501" });
    expect(aufrufVon({ tor: "x.y", eingabe: { basis: { art: "rpc" } } },
      { statut: "PASS", verbot: { basis: { verweigert: true, art: "rpc-P0001" } } }).modus).toBe("basis-rpc");
    // à blanc l'essai n'est pas envoyé : le chemin n'est donc pas « basis »
    expect(aufrufVon({ tor: "x.y", eingabe: { basis: { art: "rest" } } },
      { statut: "ANKER_OK", verbot: { basis: { art: "trocken" } } }).modus).toBe("aucun");
    // et un geste écarté ne prétend pas avoir atteint quoi que ce soit
    expect(aufrufVon({ tor: "x.y" }, { statut: "SKIP" }).modus).toBe("aucun");

    // la ligne entière le porte
    const { gesten } = liesDrehbuch();
    const g = gesten.find((x) => x.id === GESTE_REEL);
    const zeile = beweisZeile(g, { statut: "PASS", spieler: "p-vt2609-m01", gespielt: true, quelle: "geste", gelesen: [] });
    expect(zeile.aufruf).toEqual({ modus: "interface", quelle: "geste" });
    expect(pruefeBeweisZeile(zeile)).toEqual([]);
  });

  it("⑥ d'où vient la preuve : la tête, la propreté, l'exécuteur, le paquet SERVI, et le silence de git se dit", () => {
    const h = herkunftBlock({ lauf: (cmd) => (cmd[0] === "rev-parse" ? "abc123def456\n" : ""), paket: { eintritt: "index-A1b2.js", sha256Servi: "ff00" }, maschine: "pc-proprietaire" });
    expect(h).toMatchObject({ kopf: "abc123def456", schmutzig: false, gitStumm: null, maschine: "pc-proprietaire" });
    expect(h.paket).toEqual({ eintritt: "index-A1b2.js", sha256Servi: "ff00" });
    expect(h.ausfuehrer).toMatch(/^[0-9a-f]{16}$/);
    expect(h.zeit).toMatch(/^\d{4}-\d{2}-\d{2}T/);

    // un arbre sale le DIT
    expect(herkunftBlock({ lauf: (c) => (c[0] === "rev-parse" ? "abc\n" : " M src/x.js\n") }).schmutzig).toBe(true);
    // ET QUAND GIT EST MUET, LE CHAMP LE DIT AU LIEU DE MENTIR (règle de K2)
    const muet = herkunftBlock({ lauf: () => { throw new Error("not a git repository"); } });
    expect(muet.kopf).toBe(null);
    expect(muet.gitStumm).toMatch(/git muet : not a git repository/);
    // l'empreinte de l'exécuteur change quand l'exécuteur change
    expect(ausfuehrerHash({ liste: () => ["a.mjs"], lesen: () => "x" }))
      .not.toBe(ausfuehrerHash({ liste: () => ["a.mjs"], lesen: () => "y" }));
  });
});
