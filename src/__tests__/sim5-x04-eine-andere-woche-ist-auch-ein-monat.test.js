// ============================================================
//  SIM5 · ABW-X04, VOLET « UNE AUTRE SEMAINE EST AUSSI UN MOIS » —
//  LES TROIS ÉCRITURES DE MATÉRIEL QUI NE VISENT PAS LA SEMAINE
//  AFFICHÉE. (Campagne SIM5, ligne O1, la coque.)
//
//  D'OÙ VIENT CE BANC. Le geste D a fermé l'écran Material pour la
//  semaine AFFICHÉE (`mut`, l.15622, et ses six appelants). Il ne pouvait
//  pas fermer les trois autres, et le fix le disait : `matMonatUrteil`
//  dérive le jour de `week.monday` — il ne connaît QUE la semaine qu'on
//  regarde. Or trois écritures du même domaine visent `v.wi`, c'est-à-dire
//  N'IMPORTE QUELLE semaine :
//
//    · App.jsx:15980  « Position entfernen » — SUPPRIME une position de
//                      plan (MaterialView, bande des stornos)
//    · App.jsx:15796  onPlanMengeAendern — change la QUANTITÉ de plan
//                      (MaterialView, onglet Verfolgung)
//    · App.jsx:15444  onPlanMengeAendern — la même, depuis
//                      MatVerfolgungStandalone (l'écran monté seul)
//
//  C'est la même famille que X04, et le geste D en est la preuve par
//  contraste : le MÊME acte, sur le MÊME `mat[]`, était gardé dès qu'on
//  passait par la table de la semaine et pas gardé dès qu'on passait par
//  la Verfolgung. Une garde qui dépend de l'écran par lequel on arrive
//  n'est pas une garde.
//
//  LE MOIS SE LIT DANS LE PLAN, PAS DANS L'OBJET TRANSMIS. `v` arrive de
//  deux sources différentes (MaterialVerfolgung.jsx:1661 :
//  `vorschlagAktion ? {...vorschlagAktion.aktion,…} :
//  geplanteAusgabe(…)`), et seule la seconde porte à coup sûr un
//  `dateIso`. Se fier à un champ qui peut manquer, c'est se fier à une
//  garde qui s'évapore. `matMonatVonRef(weeks,wi,bi,mi)` part donc du
//  PLAN : la semaine `weeks[wi]`, puis le `tag` de la position elle-même.
//  Même raisonnement que `matTagVon` au geste D — et c'est aussi plus
//  juste, puisque la position a pu bouger entre l'affichage et le clic
//  (le code le vérifie déjà par `clean(z.name)!==clean(v.name)`).
//
//  POURQUOI UNE PORTE ASYNCHRONE ET PAS LE HOOK. La carte du hook
//  (`useZentraleMonatssperre`) ne porte que les mois d'UNE semaine. Pour
//  une semaine quelconque, la lecture se fait par un `await` franc —
//  exactement ce que `delB` fait au geste C, et ces trois sites le
//  permettent : l.15980 est déjà `async`, les deux autres sont des
//  rappels dont personne ne lit le retour.
//
//  ET LE MUR SE DIT AVANT LA QUESTION, à l.15980 comme pour `delB` :
//  refuser après qu'on a confirmé « Position entfernen? » serait un mur
//  découvert trop tard.
//
//  CE QUE CE BANC NE PROUVE PAS : ni `MaterialView` ni
//  `MatVerfolgungStandalone` ne sont exportées (même doctrine de maison
//  que les gestes A à D). Il joue la RÈGLE du mois d'une autre semaine
//  avec les vraies fonctions de date de la maison, joue l'autorité pour
//  de vrai, et tient le branchement à la source, commentaires ÔTÉS.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { ersterGesperrterMonat } from "../lib/bugs947/monatsgarde.js";
import { monthKey, dayDate } from "../lib/dates.js";

const SRC = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");

const ohneKommentar = (s) =>
  s.replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");

/** Le corps d'une fonction de premier niveau. `async function` compte :
 *  la porte des autres semaines en est une, et la chercher sans son
 *  préfixe rendait une chaîne VIDE — donc un vert à vide, le piège même
 *  que ce banc est censé fermer. */
function corps(nom) {
  const debut = SRC.search(new RegExp(`^(?:async )?function ${nom}\\s*\\(`, "m"));
  if (debut < 0) return "";
  const reste = SRC.slice(debut + 1);
  const suite = reste.search(/^(?:export |(?:async )?function |const [A-Za-z_$])/m);
  return ohneKommentar(suite < 0 ? reste : reste.slice(0, suite));
}

const MATVIEW = corps("MaterialView");
const STANDALONE = corps("MatVerfolgungStandalone");
/** Les trois lignes visées, repérées par leur acte. */
const ENTFERNEN = (MATVIEW.split("\n").find((z) => z.includes('tt("Position entfernen?")')) || "");
const MENGE_VIEW = (MATVIEW.split("\n").find((z) => z.includes("onPlanMengeAendern=")) || "");
const MENGE_SOLO = (STANDALONE.split("\n").find((z) => z.includes("onPlanMengeAendern=")) || "");

const WOCHENPLAN_SATZ = "Monat abgeschlossen: keine Änderung mehr möglich.";

describe("SIM5 · X04 — une autre semaine est aussi un mois", () => {
  // ---------------------------------------------------------- ①
  describe("① la règle du mois d'une AUTRE semaine, jouée pour de vrai", () => {
    /** Deux semaines du plan : l'une en octobre (clos), l'autre en novembre. */
    const SEMAINES = [
      { monday: "2026-10-05T00:00:00.000Z", blocks: [{ mat: [{ tag: 2, name: "Sh2" }] }] },
      { monday: "2026-11-02T00:00:00.000Z", blocks: [{ mat: [{ tag: 4, name: "Sh2" }] }] },
    ];
    /** La règle que la coque doit tenir : le mois vient du PLAN — la semaine
     *  de la référence, puis le `tag` de la position elle-même. */
    const moisDeLaRef = (wi, bi, mi) => {
      const w = SEMAINES[wi];
      const z = w && w.blocks[bi] && w.blocks[bi].mat[mi];
      const dd = w && z ? dayDate(w.monday, z.tag ?? 0) : null;
      return dd ? monthKey(dd) : "";
    };

    it("une référence vers la semaine 0 tombe en octobre", () => {
      expect(moisDeLaRef(0, 0, 0)).toBe("2026-10");
    });
    it("et la même référence vers la semaine 1 tombe en novembre", () => {
      expect(moisDeLaRef(1, 0, 0)).toBe("2026-11");
    });
    it("octobre clos : la position de l'AUTRE semaine est refusée, et nommée", async () => {
      const octobreClos = (mk) => mk === "2026-10";
      expect(await ersterGesperrterMonat([moisDeLaRef(0, 0, 0)], octobreClos)).toBe("2026-10");
    });
    it("TÉMOIN — la position de novembre passe, le même octobre clos", async () => {
      const octobreClos = (mk) => mk === "2026-10";
      expect(await ersterGesperrterMonat([moisDeLaRef(1, 0, 0)], octobreClos)).toBe("");
    });
    it("une référence illisible ne ferme rien : on ne refuse pas sur une ignorance", async () => {
      expect(moisDeLaRef(7, 0, 0)).toBe("");
      expect(await ersterGesperrterMonat([""], () => true)).toBe("");
    });
  });

  // ---------------------------------------------------------- ②
  describe("② le mois se lit dans LE PLAN, jamais dans l'objet transmis", () => {
    it("la coque porte une seule lecture du mois d'une référence", () => {
      expect(corps("matMonatVonRef")).toMatch(/\.mat\[|mat\s*\[/);
      expect(corps("matMonatVonRef")).toContain("dayDate(");
      expect(corps("matMonatVonRef")).toContain("monthKey(");
    });
    it("et elle ne se fie à aucun dateIso venu de l'appelant", () => {
      expect(corps("matMonatVonRef")).not.toBe("");
      expect(corps("matMonatVonRef")).not.toContain("dateIso");
    });
    it("les trois sites l'appellent avec les semaines du plan", () => {
      for (const l of [ENTFERNEN, MENGE_VIEW, MENGE_SOLO]) {
        expect(l).toMatch(/matMonatVonRef\(data\.weeks,\s*v\.wi,\s*v\.bi,\s*v\.mi\)/);
      }
    });
  });

  // ---------------------------------------------------------- ③
  describe("③ la porte asynchrone, et le mot qu'elle rend", () => {
    it("elle lit l'autorité unique de la maison", () => {
      expect(corps("zentralerMonatsStopp")).toContain("ersterGesperrterMonat");
      expect(corps("zentralerMonatsStopp")).toContain("abschlussRepository.istGeschlossen");
    });
    it("et elle rend LE MOT du Wochenplan, par sa maison unique", () => {
      expect(corps("zentralerMonatsStopp")).toContain("monatsSperrSatz(");
      expect(corps("monatsSperrSatz")).toContain(`tt("${WOCHENPLAN_SATZ}")`);
      expect(MATVIEW).not.toContain(WOCHENPLAN_SATZ);
      expect(STANDALONE).not.toContain(WOCHENPLAN_SATZ);
    });
    it("les trois sites la passent, en ERREUR", () => {
      for (const l of [ENTFERNEN, MENGE_VIEW, MENGE_SOLO]) {
        expect(l).toContain("await zentralerMonatsStopp(");
        expect(l).toMatch(/toast\([A-Za-z]+,"err"\)/);
      }
    });
    it("et les deux rappels de quantité sont devenus asynchrones pour cela", () => {
      expect(MENGE_VIEW).toMatch(/onPlanMengeAendern=\{async\s*\(v,menge\)/);
      expect(MENGE_SOLO).toMatch(/onPlanMengeAendern=\{async\s*\(v,menge\)/);
    });
  });

  // ---------------------------------------------------------- ④
  describe("④ le refus vient AVANT l'écriture — et avant la question", () => {
    it("« Position entfernen » refuse avant de DEMANDER", () => {
      const refus = ENTFERNEN.indexOf("zentralerMonatsStopp(");
      const question = ENTFERNEN.indexOf("await frage(");
      expect(refus).toBeGreaterThan(-1);
      expect(question).toBeGreaterThan(refus);
    });
    it("et les deux rappels de quantité refusent avant updateWeek", () => {
      for (const l of [MENGE_VIEW, MENGE_SOLO]) {
        const refus = l.indexOf("zentralerMonatsStopp(");
        const ecriture = l.indexOf("updateWeek(v.wi");
        expect(refus).toBeGreaterThan(-1);
        expect(ecriture).toBeGreaterThan(refus);
      }
    });
  });

  // ---------------------------------------------------------- ⑤
  describe("⑤ on AJOUTE, on ne remplace pas", () => {
    it("la garde de référence nulle reste la première", () => {
      expect(MENGE_VIEW).toContain("v?.wi==null");
      expect(MENGE_SOLO).toContain("v?.wi==null");
    });
    it("le contrôle « le plan a changé » reste en place", () => {
      expect(ENTFERNEN + MATVIEW).toContain("Der Plan hat sich geändert");
    });
    it("TÉMOIN — les trois écritures elles-mêmes sont toujours là", () => {
      expect(MATVIEW).toContain("m.menge=Math.max(0,(Number(m.menge)||0)+(Number(menge)||0)-(Number(v.menge)||0))");   // transposé (u-app3, audit material E1) : l écriture garde le TOTAL du plan
      expect(STANDALONE).toContain("m.menge=Math.max(0,(Number(m.menge)||0)+(Number(menge)||0)-(Number(v.menge)||0))");
      expect(MATVIEW).toMatch(/mat\.splice\(v\.mi,1\)/);
    });
  });
});
