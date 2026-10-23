// ============================================================
//  BUGS-947 · L02 · JOSAN-V2-F22 (C-SUR)
//  DEUX GESTES COUP SUR COUP MANGEAIENT LA QUESTION SUIVANTE.
//
//  LE FAIT. `FrageHost` répondait ainsi :
//
//      const antworten = (ja, freitext) => {
//        setListe((l) => l.slice(1));
//        try { aktuelle.aufloesen(ja, freitext); } catch {}
//      };
//
//  Un double clic sur « OK », ou Échap pendant que le doigt touche encore le
//  bouton, appelle `antworten` DEUX fois avec la MÊME question de tête :
//  React n'a pas encore rendu, `aktuelle` n'a donc pas bougé. Le réducteur,
//  lui, tourne deux fois et `l.slice(1)` retire DEUX entrées. La seconde
//  question part sans que personne ne l'ait lue, et sa promesse n'est jamais
//  résolue — l'appelant qui écrit `if (!await frage({…})) return;` reste
//  suspendu pour de bon.
//
//  POURQUOI CE BANC MESURE LA RÈGLE ET NON LE COMPOSANT. Ce dépôt n'a ni
//  jsdom ni testing-library : personne ne peut cliquer deux fois sur un
//  bouton React ici (`lib/sessionMeldungen.js` le dit en tête, et c'est la
//  raison de son existence). La règle vit donc dans son propre fichier,
//  `components/frageHostWarteschlange.js`, et le banc la joue directement —
//  en rejouant à la main le double appel que React laisse passer. Le
//  TÉMOIN ① rejoue l'ancien code et montre la question perdue : sans lui,
//  ce banc ne prouverait rien.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { warteschlangeOhne, einmalAufloesen } from "../../../components/frageHostWarteschlange.js";
import { frage, frageHostSetzen, _frageZuruecksetzen } from "../../../lib/frage.js";

/** Une entrée de file, comme `lib/frage.js` la fabrique. */
const eintrag = (nom, journal) => ({ titel: nom, aufloesen: (ja, texte) => journal.push([nom, ja, texte]) });

// ------------------------------------------------------------
//  ① TÉMOIN — L'ANCIEN CODE, REJOUÉ : LA SECONDE QUESTION DISPARAÎT.
// ------------------------------------------------------------
describe("① TÉMOIN — l'ancien `l.slice(1)` perd la question suivante", () => {
  it("deux appels sur la même tête retirent DEUX entrées, et la seconde n'est jamais répondue", () => {
    const journal = [];
    const a = eintrag("A", journal), b = eintrag("B", journal);
    let liste = [a, b];
    // L'ANCIEN corps de `antworten`, mot pour mot, appelé deux fois avec la
    // même `aktuelle` — ce que fait un double clic avant le rendu suivant.
    const alt = (aktuelle, ja, texte) => { liste = liste.slice(1); aktuelle.aufloesen(ja, texte); };
    alt(a, true, "mon texte");
    alt(a, true, "mon texte");

    expect(liste, "DEUX entrées retirées pour un seul geste utile").toEqual([]);
    expect(journal.map((x) => x[0]), "A répond deux fois, B jamais").toEqual(["A", "A"]);
    expect(journal.some((x) => x[0] === "B"),
      "la promesse de B reste suspendue : l'appelant ne repart jamais").toBe(false);
  });
});

// ------------------------------------------------------------
//  ② LA RÈGLE CORRIGÉE — PAR IDENTITÉ, ET UNE SEULE RÉPONSE.
// ------------------------------------------------------------
describe("② `warteschlangeOhne` retire par IDENTITÉ, jamais par position", () => {
  it("⭐ le double geste ne retire qu'une entrée — B reste en tête et attend sa réponse", () => {
    const journal = [];
    const a = eintrag("A", journal), b = eintrag("B", journal);
    let liste = [a, b];
    const antworten = (aktuelle, ja, texte) => {
      liste = warteschlangeOhne(liste, aktuelle);
      einmalAufloesen(aktuelle, ja, texte);
    };
    antworten(a, true, "mon texte");
    antworten(a, true, "mon texte");   // le second clic

    expect(liste, "B est toujours là").toEqual([b]);
    expect(journal, "A n'a répondu qu'une fois, avec son propre texte").toEqual([["A", true, "mon texte"]]);

    antworten(b, false, undefined);
    expect(liste).toEqual([]);
    expect(journal.map((x) => x[0]), "B finit par répondre, à son tour").toEqual(["A", "B"]);
  });

  it("une entrée qui n'est plus en tête ne retire rien, et la file garde sa référence", () => {
    const a = {}, b = {};
    const liste = [a, b];
    expect(warteschlangeOhne(liste, b), "b n'est pas la tête").toBe(liste);
    expect(warteschlangeOhne(liste, {}), "une entrée étrangère non plus").toBe(liste);
  });

  it("une file vide, nulle ou abîmée ne lève jamais", () => {
    for (const l of [null, undefined, [], "x", 3]) expect(warteschlangeOhne(l, {})).toEqual([]);
  });
});

describe("③ `einmalAufloesen` ne répond QU'UNE fois par question", () => {
  it("⭐ le second appel rend false et ne rappelle pas l'appelant", () => {
    const journal = [];
    const a = eintrag("A", journal);
    expect(einmalAufloesen(a, true, "x")).toBe(true);
    expect(einmalAufloesen(a, false, "y")).toBe(false);
    expect(einmalAufloesen(a, true, "z")).toBe(false);
    expect(journal).toEqual([["A", true, "x"]]);
  });

  it("le drapeau vit sur l'ENTRÉE : deux questions distinctes répondent chacune", () => {
    const journal = [];
    const a = eintrag("A", journal), b = eintrag("B", journal);
    expect(einmalAufloesen(a, true)).toBe(true);
    expect(einmalAufloesen(b, true)).toBe(true);
    expect(journal.map((x) => x[0])).toEqual(["A", "B"]);
  });

  it("un appelant disparu ne fait pas tomber l'hôte — et la question reste honorée", () => {
    const casse = { aufloesen: () => { throw new Error("l'appelant est parti"); } };
    expect(() => einmalAufloesen(casse, true)).not.toThrow();
    expect(casse.beantwortet, "elle ne sera pas reposée").toBe(true);
  });

  it("une entrée absente ne répond rien", () => {
    expect(einmalAufloesen(null, true)).toBe(false);
    expect(einmalAufloesen(undefined, true)).toBe(false);
  });
});

// ------------------------------------------------------------
//  ④ CHAÎNE — LE VRAI CONTRAT DE `lib/frage.js` PASSE PAR LA RÈGLE.
//  Le composant n'est pas montable ici ; son hôte, lui, est une fonction.
//  On branche donc un hôte qui applique EXACTEMENT la règle corrigée, et on
//  vérifie que les deux promesses de `frage()` se résolvent bel et bien,
//  chacune avec sa propre réponse, malgré le double geste.
// ------------------------------------------------------------
describe("④ CHAÎNE — deux `frage()` et un double clic : les deux promesses repartent", () => {
  it("⭐ aucune des deux ne reste suspendue, et aucun texte ne change de question", async () => {
    _frageZuruecksetzen();
    let liste = [];
    const nummern = [];
    let nr = 0;
    frageHostSetzen((e) => { nr += 1; nummern.push(nr); liste = [...liste, { ...e, __nr: nr }]; });

    const p1 = frage({ titel: "Erste", eingabe: { label: "Grund" } });
    const p2 = frage({ titel: "Zweite", eingabe: { label: "Grund" } });
    expect(liste.map((e) => e.titel)).toEqual(["Erste", "Zweite"]);

    const antworten = (aktuelle, ja, texte) => {
      liste = warteschlangeOhne(liste, aktuelle);
      einmalAufloesen(aktuelle, ja, texte);
    };
    const tete = liste[0];
    antworten(tete, true, "Kabel defekt");
    antworten(tete, true, "Kabel defekt");          // le second clic

    expect(liste.map((e) => e.titel), "la seconde question est toujours posée").toEqual(["Zweite"]);
    antworten(liste[0], false);

    expect(await p1).toEqual({ ok: true, text: "Kabel defekt" });
    expect(await p2, "annulée : le texte de la PREMIÈRE ne part pas avec elle")
      .toEqual({ ok: false, text: "" });
    expect(nummern, "chaque question reçoit son numéro, pour sa `key`").toEqual([1, 2]);
    _frageZuruecksetzen();
  });
});

// ------------------------------------------------------------
//  ⑤ L'HÔTE LIVRÉ APPELLE BIEN LA RÈGLE — et ne retombe pas sur `slice(1)`.
//  Un garde armé sur la règle seule laisserait le composant repartir de son
//  côté : c'est la leçon du n°340 (« une règle juste, sur un seul appelant »).
// ------------------------------------------------------------
describe("⑤ `FrageHost.jsx` passe par la règle, et donne une `key` par question", () => {
  const src = fs.readFileSync(path.resolve(process.cwd(), "src/components/FrageHost.jsx"), "utf8");

  it("il importe la règle et l'emploie", () => {
    expect(src).toContain('from "./frageHostWarteschlange.js"');
    expect(src).toContain("warteschlangeOhne(l, aktuelle)");
    expect(src).toContain("einmalAufloesen(aktuelle, ja, freitext)");
  });

  it("⭐ plus un seul `l.slice(1)` : c'était tout le défaut", () => {
    expect(src).not.toMatch(/setListe\(\(l\)\s*=>\s*l\.slice\(1\)\)/);
  });

  it("S007-3 / S008-4 — la boîte reçoit une `key` par question", () => {
    // Sans elle, React réutilise l'instance de `Bestaetigen` et garde son
    // `freitext` et son `wortEingabe` pour la question suivante.
    expect(src).toMatch(/<Bestaetigen\s+key=\{aktuelle\.__nr\}/);
  });
});
