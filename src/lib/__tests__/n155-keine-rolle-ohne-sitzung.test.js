// ============================================================
//  15.08 · CAMPAGNE TEST-ULTIME · TEST 2 · DÉFAUT n°155 — UN PARAMÈTRE
//  D'URL ACCORDAIT LE RÔLE `master`, SANS SESSION, EN PRODUCTION.
//
//  SOLL (docs/TEST-ULTIME-COMPLET.md, TEST 2, verbatim) :
//      « Vérifie qu'aucun écran n'est accessible sans session. »
//
//  IST mesuré en production le 15.08 sur https://josan-cockpit.de/?demo=dispo :
//  le cockpit COMPLET s'ouvre — GESCHÄFTSFÜHRUNG · KOORDINATION · STEUERUNG ·
//  STATISTIK · PLANUNG —, aucun champ mot de passe, et l'écran « Profil
//  wählen » (que la session en place IMPOSE) est sauté : la branche prise
//  n'est donc pas celle d'AuthGate.
//
//  FAMILLE DE LA CAUSE : (ii) UNE VALEUR QUE PERSONNE NE LIT.
//  `import.meta.env.DEV` existait, gardait `?dev=` — et n'était pas lu pour
//  `?demo=`, son jumeau, deux lignes plus bas.
//
//  DEUX ÉTAGES, TOUJOURS (exigence de Wilfrid, 15.08) :
//    UNIT   la règle du module, seule, par sa surface exportée ;
//    KETTE  l'interaction RÉELLE avec les voisins — qui l'appelle, qui lit
//           sa sortie, où la valeur atterrit. Les trois familles de défauts
//           vivent ENTRE les modules, là où un banc unitaire ne voit rien :
//           ce défaut-ci n'était pas dans une fonction fausse, il était dans
//           une valeur (`DEV`) que le voisin d'à côté ne lisait pas.
//  La mesure est STRUCTURELLE ou JOUÉE, jamais une distance entre caractères
//  — et les commentaires sont retirés avant toute mesure sur source (leçon
//  n°16 : un banc qui casse quand on documente apprend à ne plus documenter).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { harnischKonto } from "../dev-harnisch.js";
import { saatSichtbar } from "../../modules/einsatzsteuerung/saat.js";
import { setDemo, sGet, sSet, MEM } from "../storage.js";

const lireSansCommentaires = (url) => readFileSync(new URL(url, import.meta.url), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const MAIN = lireSansCommentaires("../../main.jsx");
const HARNISCH = lireSansCommentaires("../dev-harnisch.js");
const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

// ------------------------------------------------------------ étage UNIT
describe("n°155 · UNIT — le module refuse seul", () => {
  it("① en production, AUCUN paramètre d'URL n'ouvre de compte", () => {
    const portes = [
      "?demo=dispo", "?demo=ma", "?demo=ma&mid=mesut-akbas",
      "?dev=dispo", "?dev=ma",
      "?demo=dispo&saat=1",          // le semis se garde sur le rôle `master`
      "?x=1&demo=dispo", "?DEMO=dispo", "",
    ];
    for (const suche of portes)
      expect(harnischKonto(suche, false), `« ${suche} » en production`).toBeNull();
  });

  it("② en développement le harnais existe encore — sinon ① serait tenu par un refus aveugle", () => {
    expect(harnischKonto("?demo=dispo", true)).toMatchObject({ role: "disposition", drole: "master" });
    expect(harnischKonto("?dev=dispo", true)).toMatchObject({ drole: "master" });
    expect(harnischKonto("?dev=ma&mid=mesut-akbas", true)).toMatchObject({
      role: "mitarbeiter", mitarbeiter_id: "mesut-akbas",
    });
    expect(harnischKonto("?demo=unbekannt", true)).toBeNull();
  });

  it("③ le compte fabriqué reste marqué — jamais celui d'une personne réelle", () => {
    const k = harnischKonto("?dev=dispo", true);
    expect(k.__devDemo, "sans cette marque, l'étage KETTE ⑦ n'aurait rien à brancher").toBe(true);
    expect(k.email).toMatch(/\.local$/);
  });

  it("④ la garde prend l'environnement en ARGUMENT — une garde qui exige un navigateur ne se vérifie pas", () => {
    expect(harnischKonto.length, "(suche, istEntwicklung)").toBe(2);
    expect(HARNISCH).not.toMatch(/import\.meta\.env|window\./);
  });
});

// ------------------------------------------------------------ étage KETTE
describe("n°155 · KETTE — la chaîne réelle, dans les deux sens", () => {
  it("⑤ APPELANT → module : le démarrage n'a plus qu'UNE porte, et elle est gardée", () => {
    expect(MAIN, "un compte littéral dans main.jsx recréerait la porte")
      .not.toMatch(/account=\{\{/);
    expect(MAIN, "la décision passe par le module gardé, environnement lu au même endroit")
      .toMatch(/harnischKonto\(\s*location\.search\s*,\s*import\.meta\.env\.DEV\s*\)/);
    expect(MAIN, "sans harnais, la seule branche restante est AuthGate")
      .toMatch(/<AuthGate\s*\/>/);
    const lectures = MAIN.match(/params\.get\(|searchParams\.get\(|URLSearchParams\(/g) || [];
    expect(lectures, `main.jsx lit encore l'URL hors du module gardé : ${lectures.join(" ")}`)
      .toHaveLength(0);
  });

  it("⑥ module → SEMIS : le refus du harnais ferme AUSSI la porte de saatSichtbar", () => {
    // En développement, la chaîne complète s'ouvre : compte master + ?saat=1.
    const dev = harnischKonto("?dev=dispo&saat=1", true);
    expect(saatSichtbar(dev.drole, "?dev=dispo&saat=1")).toBe(true);
    // En production, harnischKonto refuse → il n'existe AUCUN rôle à présenter
    // au semis. C'est la portée réelle du défaut : `?demo=dispo&saat=1` armait
    // un outil qui écrit dans le plan de la semaine.
    const prod = harnischKonto("?demo=dispo&saat=1", false);
    expect(prod).toBeNull();
    expect(saatSichtbar(prod && prod.drole, "?demo=dispo&saat=1")).toBe(false);
  });

  it("⑦ module → APP → STOCKAGE : la marque __devDemo est LUE, et elle coupe du vrai KV", async () => {
    // Le maillon App : c'est bien `account.__devDemo` qui arme setDemo —
    // structurel, car App.jsx ne s'importe pas sans DOM.
    expect(APP, "App.jsx doit brancher la marque du harnais sur setDemo")
      .toMatch(/setDemo\([^)]*__devDemo/);
    // Le maillon stockage, JOUÉ : une fois la marque armée, une écriture du
    // harnais vit en mémoire et n'atteint jamais window.storage (le vrai KV).
    setDemo(true);
    try {
      globalThis.window = globalThis.window || {};
      let kvBeruehrt = false;
      const vorher = globalThis.window.storage;
      globalThis.window.storage = { get: async () => { kvBeruehrt = true; return null; },
                                    set: async () => { kvBeruehrt = true; } };
      await sSet("state:n155-sonde", { sonde: 155 });
      expect(await sGet("state:n155-sonde")).toEqual({ sonde: 155 });
      expect(kvBeruehrt, "en démo, PAS UN OCTET ne part vers le stockage d'équipe").toBe(false);
      globalThis.window.storage = vorher;
    } finally {
      setDemo(false);
      delete MEM["state:n155-sonde"];
    }
  });
});
