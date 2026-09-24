// ------------------------------------------------------------
//  RETEST P0 (22.08) · DÉFAUT n°338 — LA SESSION TOMBAIT, ET L'ÉCRAN
//  SE TAISAIT.
//
//  MESURÉ EN PRODUCTION le 22.08 sur `index-Dg6GTNUJ.js` : le jeton
//  d'accès vit exactement 3600 s (lu dans son propre payload, iat → exp,
//  sans jamais exposer le jeton). Un tick de campagne dure 45 à 75 min :
//  l'expiration tombe DANS le tick. Quand le renouvellement ne passe pas,
//  la bibliothèque émet `SIGNED_OUT` toute seule et l'écran repassait par
//  « Willkommen zurück. » — mot pour mot l'accueil d'une première visite.
//  La personne en pleine saisie n'avait aucun moyen de savoir pourquoi.
//
//  FAMILLE (ii), UNE VALEUR QUE PERSONNE NE LIT : `event` arrivait bien
//  dans le callback et n'était lu que pour `PASSWORD_RECOVERY`.
//
//  CE QUE CE BANC GARDE, ET C'EST LE CŒUR : l'annonce est CONDITIONNELLE.
//  L'annoncer toujours fabriquerait deux mensonges symétriques — au
//  visiteur qui n'a jamais eu de session, et à celui qui vient de cliquer
//  « Abmelden ». Les trois cas sont tenus séparément.
//
//  DEUX ÉTAGES.
//    UNIT  — la règle par sa surface exportée, sans DOM ni Supabase.
//    KETTE — les DEUX sens : l'écran (`AuthGate.jsx`) appelle bien la
//            règle et arme ses deux drapeaux à chaque départ voulu ; et
//            la phrase rendue traverse le VRAI module `i18n` jusqu'aux
//            cinq autres langues. Aucun voisin métier n'est simulé.
// ------------------------------------------------------------
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { abmeldungAnzeige } from "../profil-laden.js";
// VRAIS voisins — le dictionnaire et le traducteur de la maison, pas des doublures.
import { tt, setActiveLang } from "../../i18n.js";

const GATE = readFileSync(new URL("../../AuthGate.jsx", import.meta.url), "utf8");
const MSG = "Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.";

describe("n°338 — UNIT : dire l'expiration, et seulement l'expiration", () => {
  it("① la session est tombée toute seule → l'écran l'annonce", () => {
    expect(abmeldungAnzeige({ gewollt: false, sitzungWarDa: true })).toBe("abgelaufen");
  });

  it("② la personne a cliqué « Abmelden » → l'écran se tait", () => {
    // Elle vient de le demander. Lui expliquer serait du bruit.
    expect(abmeldungAnzeige({ gewollt: true, sitzungWarDa: true })).toBe("nichts");
  });

  it("③ jamais connecté ici → l'écran se tait (le mensonge symétrique)", () => {
    // C'est le défaut qu'on refuse de fabriquer en réparant l'autre : un
    // visiteur qui arrive pour la première fois n'a pas de session à perdre.
    expect(abmeldungAnzeige({ gewollt: false, sitzungWarDa: false })).toBe("nichts");
    expect(abmeldungAnzeige({ gewollt: true, sitzungWarDa: false })).toBe("nichts");
  });

  it("④ sans rien lui donner, la règle ne raconte rien", () => {
    // Le défaut d'origine était une branche par DÉFAUT bavarde. Celle-ci
    // se tait quand elle ne sait pas — même loi que le n°165.
    expect(abmeldungAnzeige()).toBe("nichts");
    expect(abmeldungAnzeige({})).toBe("nichts");
  });

  it("⑤ seuls deux mots sortent d'ici", () => {
    const cas = [true, false].flatMap((g) => [true, false].map((d) => abmeldungAnzeige({ gewollt: g, sitzungWarDa: d })));
    for (const r of cas) expect(["nichts", "abgelaufen"]).toContain(r);
  });
});

describe("n°338 — KETTE (sens 1) : l'écran appelle la règle, il ne la refait pas", () => {
  it("⑥ AuthGate importe la règle et la consulte dans la branche SIGNED_OUT", () => {
    expect(GATE).toMatch(/import\s*\{[^}]*abmeldungAnzeige[^}]*\}\s*from\s*["']\.\/lib\/profil-laden\.js["']/);
    const bloc = (GATE.match(/if \(event === "SIGNED_OUT"\) \{[\s\S]*?\n {6}\}/) || [""])[0];
    expect(bloc, "la branche SIGNED_OUT est introuvable").not.toBe("");
    expect(bloc).toMatch(/abmeldungAnzeige\(\{[^}]*gewollt[^}]*sitzungWarDa[^}]*\}\)/);
    // le motif du défaut : décider l'annonce à la main dans le callback
    expect(bloc).not.toMatch(/if\s*\(\s*warDa\s*&&\s*!gewollt\s*\)/);
  });

  it("⑦ l'écran dit la phrase par le traducteur, jamais en dur", () => {
    expect(GATE).toMatch(new RegExp("setInfo\\(tt\\(\"" + MSG.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\"\\)\\)"));
  });

  it("⑧ CHAQUE départ voulu arme le drapeau — balayage de famille", () => {
    // Il y a DEUX `signOut()` dans cet écran : le bouton « Abmelden » et la
    // sortie du mode recovery. En oublier un rendrait le mensonge n°2.
    // 24.09.2026 — ils portent désormais leur portée (`{ scope: "local" }`
    // pour le bouton, `{ scope: "global" }` pour le mot de passe) : on les
    // compte à la parenthèse ouvrante, quel que soit l'argument.
    const sorties = [...GATE.matchAll(/supabase\.auth\.signOut\(/g)];
    expect(sorties.length, "un nouveau signOut() est apparu : l'armer aussi").toBe(2);
    for (const m of sorties) {
      const avant = GATE.slice(0, m.index);
      expect(avant, "un signOut() part sans armer abmeldungGewollt")
        .toMatch(/abmeldungGewollt\.current = true;[\s\S]{0,700}$/);
    }
  });

  it("⑨ le drapeau « une session a vécu ici » est posé aux DEUX entrées", () => {
    // Sans lui, le cas ③ retombe : la première visite s'entendrait annoncer
    // une expiration. Les deux entrées sont le boot et l'événement.
    expect(GATE).toMatch(/getSession\(\)\.then\([\s\S]{0,200}sitzungWarDa\.current = true/);
    const bloc = (GATE.match(/onAuthStateChange\([\s\S]*?\n\s{2,}\}\);/) || [""])[0];
    expect(bloc).toMatch(/if \(s\) sitzungWarDa\.current = true/);
  });

  it("⑩ les drapeaux sont des ref, lues dans le tour de l'événement", () => {
    // Un state React serait lu en retard d'un rendu : l'écran annoncerait
    // l'expiration PRÉCÉDENTE. Piège déjà payé par la campagne.
    expect(GATE).toMatch(/const abmeldungGewollt = useRef\(false\)/);
    expect(GATE).toMatch(/const sitzungWarDa = useRef\(false\)/);
    expect(GATE).toMatch(/import \{[^}]*useRef[^}]*\} from "react"/);
  });
});

describe("n°338 — KETTE (sens 2) : la phrase traverse le vrai dictionnaire", () => {
  const LANGUES = ["fr", "en", "tr", "pl", "ro"];

  it("⑪ l'allemand est la source : il se rend tel quel", () => {
    setActiveLang("de");
    expect(tt(MSG)).toBe(MSG);
  });

  it("⑫ les cinq autres langues la rendent, traduite et non vide", () => {
    for (const l of LANGUES) {
      setActiveLang(l);
      const rendu = tt(MSG);
      expect(rendu, `${l} : la phrase n'est pas traduite`).not.toBe(MSG);
      expect(rendu.length, `${l} : traduction vide`).toBeGreaterThan(10);
    }
    setActiveLang("de");
  });

  it("⑬ chaque langue garde ses signes — la leçon du n°337", () => {
    // Le n°337 a montré qu'une traduction peut arriver AMPUTÉE de ses
    // diacritiques sans que rien ne rougisse. On l'exige ici, à la source.
    const attendu = { tr: /[şğıçöü]/i, pl: /[ąćęłńóśźż]/i, ro: /[ăâîșțşţ]/i, fr: /[éèêàçô]/i };
    for (const [l, signe] of Object.entries(attendu)) {
      setActiveLang(l);
      expect(tt(MSG), `${l} : traduction sans ses signes`).toMatch(signe);
    }
    setActiveLang("de");
  });
});
