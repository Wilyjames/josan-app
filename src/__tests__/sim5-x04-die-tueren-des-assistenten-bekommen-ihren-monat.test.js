// ============================================================
//  SIM5 · ABW-X04, VOLET ASSISTANT — LES DEUX PORTES DU PLAN DE JOSAN
//  REÇOIVENT LEUR MOIS. (Campagne SIM5, ligne O1, la coque.)
//
//  D'OÙ VIENT CE BANC, ET POURQUOI IL EST LA MOITIÉ D'UN GESTE.
//  En recensant X04, O1 a trouvé deux portes de la même famille montées
//  dans `App.jsx` mais vivant dans `src/lib` : `planSchreibenTuer` écrit
//  une personne sur une Schicht, `planZuruecknehmenTuer` vide la cellule,
//  et aucune des deux ne demandait le mois clos. Hors de mon périmètre :
//  routé (ROUTAGE.jsonl → O2). La coordination cloud l'a pris et l'a
//  corrigé côté `src/lib` (`aefc7ae4d`, fiche `fix/ABW-X04-ASSISTENT.md`,
//  banc `src/lib/assistent/__tests__/sim5-x04-die-tuer-des-assistenten-
//  nimmt-keinen-geschlossenen-monat.test.js`) — les deux portes refusent
//  désormais un mois clos, par la MÊME autorité que la coque
//  (`ersterGesperrterMonat`) et avec le MÊME mot que `App.jsx:7634`.
//
//  MAIS SA MOITIÉ NE GARDE RIEN SANS LA MIENNE, et c'est tout l'objet de
//  ce banc. Les deux portes lisent `h.istGeschlossen` — ce que l'HÔTE
//  leur passe au montage. Or `ersterGesperrterMonat` commence par
//  `if (typeof istGeschlossen !== "function") return "";` : sans cette
//  clef dans l'objet de montage, la garde neuve rend toujours « rien ne
//  s'y oppose » et **la porte écrit dans un mois clos comme avant**. Une
//  garde juste que personne n'alimente ne garde rien — le pendant exact
//  du blanc BLANC-O1-01 (« une autorité juste que personne n'appelle ne
//  cloisonne rien »), dans l'autre sens.
//
//  Le bloc ① JOUE cette nécessité pour de vrai, sur le vrai
//  `ersterGesperrterMonat` : avec une fonction, le mois clos est trouvé ;
//  sans, il ne l'est pas. C'est la raison d'être de la ligne que ce geste
//  ajoute, et ce n'est pas une question de style.
//
//  LES QUATRE MONTAGES, pas deux : l'assistant est monté DEUX fois dans
//  `App.jsx` — une fois dans le corps (l.6012 et 6016) et une fois dans
//  le tiroir Josan (l.6196 et 6197). Deux portes × deux montages = quatre
//  objets d'hôte, et il suffit d'en oublier un pour que le chemin par
//  l'autre reste ouvert. Le bloc ③ les compte.
//
//  CE QUE CE BANC NE PROUVE PAS : le comportement des portes elles-mêmes
//  — il appartient au banc de la coordination, qui les joue en isolation.
//  Ici on tient le BRANCHEMENT, à la source, commentaires ÔTÉS, comme le
//  lot X14 d'O1 tenait ses deux appelants.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { ersterGesperrterMonat } from "../lib/bugs947/monatsgarde.js";

const SRC = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");

const ohneKommentar = (s) =>
  s.replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");

const APP = ohneKommentar(SRC);

/** Les appels de montage des deux portes, tels que la source les porte. */
const MONTAGES_SCHREIBEN = APP.split("planSchreibenTuer({").slice(1);
const MONTAGES_ZURUECK = APP.split("planZuruecknehmenTuer({").slice(1);
/** La fenêtre d'un objet de montage : jusqu'à sa fermeture `}),` ou `})}}`. */
const objet = (s) => s.slice(0, 400);

describe("SIM5 · X04/assistant — les deux portes du plan reçoivent leur mois", () => {
  // ---------------------------------------------------------- ①
  describe("① pourquoi cette ligne n'est pas du style : sans elle, la garde est MORTE", () => {
    it("avec une fonction, le mois clos est trouvé", async () => {
      expect(await ersterGesperrterMonat(["2026-10"], (mk) => mk === "2026-10")).toBe("2026-10");
    });
    it("SANS fonction, l'autorité rend « rien ne s'y oppose » — la porte écrirait", async () => {
      expect(await ersterGesperrterMonat(["2026-10"], undefined)).toBe("");
      expect(await ersterGesperrterMonat(["2026-10"], null)).toBe("");
    });
    it("et ce n'est pas un défaut de l'autorité : on ne refuse pas sur une ignorance", async () => {
      // La même clause protège le cas « la lecture a jeté » : un réseau muet
      // ne doit pas bloquer un geste ordinaire. C'est à l'HÔTE de fournir la
      // lecture, pas à l'autorité de la deviner.
      const quiJette = () => { throw new Error("réseau"); };
      expect(await ersterGesperrterMonat(["2026-10"], quiJette)).toBe("");
    });
  });

  // ---------------------------------------------------------- ②
  describe("② la moitié de src/lib est bien là, et elle attend sa clef", () => {
    it("les deux portes lisent ce que l'hôte leur passe", () => {
      const tuer = fs.readFileSync(path.resolve(process.cwd(), "src/lib/assistent/planTuer.js"), "utf8");
      const zurueck = fs.readFileSync(path.resolve(process.cwd(), "src/lib/assistent/planZurueck.js"), "utf8");
      for (const f of [tuer, zurueck]) {
        expect(f).toContain("ersterGesperrterMonat");
        expect(f).toMatch(/h\.istGeschlossen/);
      }
    });
  });

  // ---------------------------------------------------------- ③
  describe("③ LES QUATRE montages passent la clef — pas trois", () => {
    it("l'assistant est bien monté deux fois, donc quatre objets d'hôte", () => {
      expect(MONTAGES_SCHREIBEN.length).toBe(2);
      expect(MONTAGES_ZURUECK.length).toBe(2);
    });
    it("chaque montage de `planSchreiben` donne la lecture du mois", () => {
      for (const m of MONTAGES_SCHREIBEN) {
        expect(objet(m)).toMatch(/istGeschlossen:\s*mk=>abschlussRepository\.istGeschlossen\(mk\)/);
      }
    });
    it("chaque montage de `planZuruecknehmen` la donne aussi", () => {
      for (const m of MONTAGES_ZURUECK) {
        expect(objet(m)).toMatch(/istGeschlossen:\s*mk=>abschlussRepository\.istGeschlossen\(mk\)/);
      }
    });
    it("et c'est la clôture CENTRALE, pas un verrou voisin", () => {
      for (const m of [...MONTAGES_SCHREIBEN, ...MONTAGES_ZURUECK]) {
        expect(objet(m)).not.toMatch(/istGeschlossen:\s*mk=>lohnAb/);
      }
    });
  });

  // ---------------------------------------------------------- ④
  describe("④ on AJOUTE, on ne remplace pas", () => {
    it("les montages gardent tout ce qu'ils portaient", () => {
      for (const m of MONTAGES_SCHREIBEN) {
        expect(objet(m)).toContain("darf:planTuerDarf");
        expect(objet(m)).toContain("updateWeek:props.updateWeek");
        expect(objet(m)).toContain("logEreignis");
      }
      for (const m of MONTAGES_ZURUECK) {
        expect(objet(m)).toContain("weeks:()=>data.weeks");
        expect(objet(m)).toContain("updateWeek:props.updateWeek");
      }
    });
  });
});
