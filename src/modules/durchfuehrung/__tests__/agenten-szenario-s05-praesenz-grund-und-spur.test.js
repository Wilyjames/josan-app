// ============================================================
//  S05 · « Praesenz-Kontrolle : der Mann, der nicht kam »
//  — L'APPEL DU MATIN N'AVAIT NI MOTIF NI TRACE.
//
//  MESURÉ À L'ÉCRAN (mesureur du 05.09.2026, rendu S05) : la Präsenz-Kontrolle
//  répond, elle est fonctionnelle, et les deux boutons 🟢/🔴 écrivent en un
//  clic. Ce que la lecture du code a montré ensuite, ligne à ligne :
//
//      const anwesenSetzen = async (s) => {
//        if (p.anwesend !== s && !await korrekturFreigabe(…)) return;
//        setAnwesen({ ...anwesen, [pk]: { st: s, ts: …, name: … } });
//      };
//
//  · AUCUN motif — ni demandé, ni stocké, ni affiché ;
//  · AUCUNE ligne de Verlauf : `korrekturFreigabe` rendait `true` SANS RIEN
//    ÉCRIRE dès que le mois est ouvert (`if (!imAbschluss(g)) return true;`),
//    et le mois en cours est précisément celui où l'appel du matin se fait.
//    La trace n'existait donc que sur un mois CLOS — c'est-à-dire jamais, au
//    moment où le fait arrive.
//
//  CE QUE LE SCÉNARIO EXIGE, mot pour mot :
//   · 06:02 — « la maison exige un motif » ; l'impact attendu : « motif
//     obligatoire jamais vide » ; la signature d'échec : « un motif accepté
//     vide » ;
//   · 09:34 — le `abwesend unentschuldigt` se CORRIGE en `Krank (AU)` « et le
//     Verlauf doit garder les DEUX états (append-only, garde n158 : avant
//     unentschuldigt, après krank) » ; signature d'échec : « l'état
//     unentschuldigt effacé du Verlauf après correction » ;
//   · bord (3) — « F5 de Kevin entre 06:02 et 09:34 : il revoit
//     unentschuldigt, pas un écran vide ».
//
//  POURQUOI LE MOTIF, ET PAS UN TROISIÈME BOUTON. La présence n'a que deux
//  états ; l'absence, elle, a autant de sens qu'il y a de raisons. C'est le
//  motif — et lui seul — qui sépare l'homme qu'on sanctionne de l'homme qu'on
//  plaint. « abwesend » reste « abwesend » à 09:34 : ce qui change est la
//  QUALIFICATION, et le Wochenplan garde son homme dans le Kasten (« on
//  n'efface pas l'histoire »).
//
//  Famille (iii), la même que le n°239 dix lignes plus haut dans l'écran : une
//  règle écrite (le motif obligatoire d'`ausfallGrundFehler`, le verrou §5.2)
//  qu'aucun déclencheur n'appelle quand le fait arrive par CETTE porte-ci.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { praesenzGrundFehler, praesenzAktion, praesenzWortlaut,
  ausfallGrundFehler } from "../logic.js";

const lies = (rel) =>
  readFileSync(new URL(rel, import.meta.url), "utf8").replace(/\r\n/g, "\n");

describe("S05 ① — une absence sans motif n'est pas un constat", () => {
  it("🔴 abwesend sans motif est REFUSÉ, et la phrase dit pourquoi", () => {
    const f = praesenzGrundFehler("abwesend", "");
    expect(f).toBeTruthy();
    expect(f).toMatch(/Pflicht/);
    // Le motif n'est pas décoratif : la phrase nomme ce qui manque.
    expect(f).toMatch(/Abwesenheit/);
  });

  it("le vide sous toutes ses formes est refusé — jamais un motif blanc", () => {
    for (const rien of [undefined, null, "", "   ", "\t", "\n  \n"])
      expect(praesenzGrundFehler("abwesend", rien)).toBeTruthy();
  });

  it("🟢 anwesend n'accuse personne et n'exige rien", () => {
    expect(praesenzGrundFehler("anwesend", "")).toBe("");
    expect(praesenzGrundFehler("anwesend", null)).toBe("");
    // et un statut inconnu ne se met pas à réclamer un motif de son cru
    expect(praesenzGrundFehler("vorort", "")).toBe("");
    expect(praesenzGrundFehler("", "")).toBe("");
  });

  it("le motif de Kevin passe — « unentschuldigt · nicht erschienen »", () => {
    expect(praesenzGrundFehler("abwesend", "unentschuldigt · nicht erschienen")).toBe("");
  });

  it("MÊME EXIGENCE que le constat voisin : la maison ne demande pas deux poids", () => {
    // `ausfallGrundFehler` refuse déjà « nicht_durchgefuehrt » sans motif
    // (n°A1-7). Une absence est le même genre de fait : elle coûte au
    // Mitarbeiter et elle l'accuse.
    expect(ausfallGrundFehler("nicht_durchgefuehrt", "")).toBeTruthy();
    expect(praesenzGrundFehler("abwesend", "")).toBeTruthy();
  });
});

describe("S05 ② — 06:02 puis 09:34 : DEUX faits, jamais un écrasement", () => {
  it("le premier constat s'appelle `praesenz_gesetzt`", () => {
    expect(praesenzAktion({ vorherStatus: "", vorherGrund: "",
      status: "abwesend", grund: "unentschuldigt · nicht erschienen" }))
      .toBe("praesenz_gesetzt");
  });

  it("09:34 — le MOTIF change, le statut non : c'est une CORRECTION", () => {
    // Le cœur du scénario. `abwesend` → `abwesend`, mais
    // « unentschuldigt » → « Krank (AU) » : sans cette règle, le geste le plus
    // lourd de la journée serait un clic sans effet et sans ligne.
    expect(praesenzAktion({ vorherStatus: "abwesend",
      vorherGrund: "unentschuldigt · nicht erschienen",
      status: "abwesend", grund: "Krank (AU) — 11.09.2026" }))
      .toBe("praesenz_korrigiert");
  });

  it("le statut qui change est aussi une correction", () => {
    expect(praesenzAktion({ vorherStatus: "anwesend", vorherGrund: "",
      status: "abwesend", grund: "nicht erschienen" })).toBe("praesenz_korrigiert");
  });

  it("un clic qui ne change RIEN n'écrit pas de ligne", () => {
    expect(praesenzAktion({ vorherStatus: "abwesend", vorherGrund: "Krank (AU)",
      status: "abwesend", grund: "Krank (AU)" })).toBe("");
    // et un espace surnuméraire n'invente pas une correction (n°319/n°320)
    expect(praesenzAktion({ vorherStatus: "abwesend", vorherGrund: "Krank (AU)",
      status: " abwesend ", grund: "  Krank (AU)  " })).toBe("");
  });

  it("sans statut, aucun geste — la fonction ne devine pas", () => {
    expect(praesenzAktion({ vorherStatus: "abwesend", vorherGrund: "x", status: "" })).toBe("");
    expect(praesenzAktion()).toBe("");
  });

  it("l'avant et l'après se relisent EN CLAIR : statut ET motif", () => {
    // Signature d'échec : « l'état unentschuldigt effacé du Verlauf après
    // correction ». Une ligne qui dirait « abwesend → abwesend » ne prouverait
    // rien trois semaines plus tard.
    const avant = praesenzWortlaut("abwesend", "unentschuldigt · nicht erschienen");
    const apres = praesenzWortlaut("abwesend", "Krank (AU) — 11.09.2026");
    expect(avant).toBe("abwesend · unentschuldigt · nicht erschienen");
    expect(apres).toBe("abwesend · Krank (AU) — 11.09.2026");
    expect(avant).not.toBe(apres);
  });

  it("un statut sans motif se dit nu, et le vide se dit « — »", () => {
    expect(praesenzWortlaut("anwesend", "")).toBe("anwesend");
    expect(praesenzWortlaut("", "")).toBe("—");
    expect(praesenzWortlaut(null, null)).toBe("—");
  });
});

describe("S05 ③ — l'écran appelle bien la règle, et il écrit sa trace", () => {
  const PKX = lies("../components/PraesenzKontrolle.jsx");

  it("la porte du motif est appelée AVANT l'écriture du magasin", () => {
    const iRegel = PKX.indexOf("praesenzGrundFehler(s, grund)");
    // 24.09 : la plume s'appelle `anwesenSchreiben` (file de `state:anwesen`).
    const iSchreiben = PKX.indexOf("anwesenSchreiben(pk, {");
    expect(iRegel).toBeGreaterThan(0);
    expect(iSchreiben).toBeGreaterThan(0);
    expect(iRegel).toBeLessThan(iSchreiben);
  });

  it("le motif est DEMANDÉ par frage(), en Pflicht, hors mois clos", () => {
    const bloc = PKX.slice(PKX.indexOf("const anwesenSetzen"),
      PKX.indexOf("const abw = p.real"));
    expect(bloc).toMatch(/frage\(\{/);
    expect(bloc).toMatch(/pflicht: true/);
    // la maison passe ses libellés par tt() — un Polonais ne lit pas l'allemand
    expect(bloc).toMatch(/titel: tt\(/);
    expect(bloc).toMatch(/okLabel: tt\(/);
  });

  it("le motif est STOCKÉ avec la présence — sans quoi le F5 l'efface", () => {
    // bord (3) du scénario : « F5 de Kevin entre 06:02 et 09:34 : il revoit
    // unentschuldigt, pas un écran vide ».
    expect(PKX).toMatch(/grund: grund \|\| null/);
  });

  it("le motif se LIT sur la ligne, pas seulement au Verlauf", () => {
    expect(PKX).toMatch(/anwGrund &&/);
    // et il se lit sur un OBJET : `state:anwesen` porte encore d'anciennes
    // entrées en chaîne nue (App.jsx l.12110) — `"abwesend".grund` vaudrait
    // undefined sans bruit, mais la garde dit la règle plutôt que d'y compter.
    expect(PKX).toMatch(/typeof anwesen\[pk\] === "object"/);
  });

  it("la ligne de Verlauf porte l'AVANT et l'APRÈS, avec le motif", () => {
    const bloc = PKX.slice(PKX.indexOf("const anwesenSetzen"),
      PKX.indexOf("const abw = p.real"));
    expect(bloc).toMatch(/logEreignis\(\{/);
    expect(bloc).toMatch(/domaene: "durchfuehrung"/);
    expect(bloc).toMatch(/vorher: praesenzWortlaut\(vorherStatus, vorherGrund\)/);
    expect(bloc).toMatch(/nachher: praesenzWortlaut\(s, grund\)/);
    expect(bloc).toMatch(/grund: grund \|\| null/);
    // et elle nomme QUI : `verlaufAkteur().name` (n°159, leçon 5)
    expect(bloc).toMatch(/akteur: akteur \|\| null/);
  });

  it("sur un mois CLOS on n'écrit pas DEUX lignes pour un seul fait", () => {
    // `korrekturFreigabe` pose déjà sa question §5.2 et écrit déjà sa ligne
    // `korrektur_*` (n°239). Une seconde ligne rendrait le journal faux.
    const bloc = PKX.slice(PKX.indexOf("const anwesenSetzen"),
      PKX.indexOf("const abw = p.real"));
    expect(bloc).toMatch(/if \(!zuMon\) \{/);
  });

  it("la garde du mois clos n'a PAS été désarmée en chemin", () => {
    // Elle vaut toujours pour la présence : le n°239 se tient debout.
    expect(PKX).toMatch(/korrekturFreigabe\(g, \{ feld: "anwesenheit"/);
    expect(PKX).toMatch(/if \(!imAbschluss\(g\)\) return true;/);
  });

  it("`korrekturFreigabe` rend son motif SANS casser ses deux appelants", () => {
    // Les deux sites la lisent en booléen (`!await korrekturFreigabe(…)`) :
    // une chaîne non vide est vraie, le contrat d'avant tient au mot près.
    expect(PKX).toMatch(/return grund \|\| true;/);
    expect(PKX).toMatch(/&& !\(frei = await korrekturFreigabe\(g, \{ feld: "ist_" \+ feld/);   // 27.10.2026 : toujours lu en booléen — la phrase est gardée pour la porte (ist-eine-regel-drei-schirme)
  });
});

describe("S05 ④ — le Verlauf sait NOMMER ces deux codes", () => {
  it("la famille `praesenz_` existe déjà dans le dictionnaire des actions", () => {
    // Sans elle, `praesenz_korrigiert` sortirait en repli brut
    // (« praesenz korrigiert ») dans les six langues — K-1676.
    const src = lies("../../verlauf/aktionen.js");
    expect(src).toMatch(/praesenz_: "Präsenz"/);
  });
});
