// ============================================================
//  SIM5 · ABW-X04, VOLET delB — UNE BAUSTELLE SUPPRIMÉE N'EMPORTE PAS UN
//  MOIS CLOS AVEC ELLE. (Campagne SIM5, ligne O1, la coque.)
//
//  D'OÙ VIENT CE BANC. Même ordre que les gestes A et B : la coordination
//  du 22.10 à 10 h 40 a demandé la CAUSE de X04, « pas ce seul bouton »,
//  et le recensement d'O1 a trouvé neuf chemins de la même famille. Celui
//  qui suit est le plus GRAVE des restants — le seul qui DÉTRUIT.
//
//  LE MOTIF ⑫ DE LA MAISON, ICI À L'ENVERS. `delSchicht` (App.jsx:8457),
//  qui retire UNE Schicht d'UN jour, demande le mois clos (l.8451,
//  `monatSperrt(d)`) et refuse en nommant le mois. `delB` (l.8650), qui
//  supprime une Baustelle ENTIÈRE — « Cascade sur toute l'application,
//  réparable seulement par un backup » — ne le demande jamais. Le petit
//  geste est gardé, le grand ne l'est pas.
//
//  ET IL NE TOUCHE PAS QUE LA SEMAINE AFFICHÉE. `baustellenLoeschplan`
//  parcourt `data.weeks` et rend des `refs` dans TOUTES les semaines ;
//  l.8723 boucle dessus et filtre les blocs de chacune. Une Baustelle qui
//  court sur octobre clos et novembre ouvert perdait donc AUSSI ses jours
//  d'octobre — c'est-à-dire des jours dont la paie est partie, effacés
//  sans un mot. C'est aussi pourquoi le `monatZu` du Wochenplan ne suffit
//  pas ici : il ne connaît que les mois de la semaine AFFICHÉE.
//
//  POURQUOI LE REFUS ARRIVE AVANT LA QUESTION. `delB` fait TAPER le mot
//  « LÖSCHEN » avant d'agir. Refuser après qu'on l'a tapé serait un mur
//  découvert trop tard — et la maison a déjà tranché l'inverse : « Une
//  porte qu'on ne peut pas satisfaire est un mur : l'écran doit le dire
//  avant le clic, pas après » (CONSIGNES-SIM5.md §0 bis, 22.10 07 h). Le
//  refus se pose donc après le PLAN (il faut savoir quelles semaines sont
//  touchées) et avant la QUESTION.
//
//  CE QU'ON NE FAIT PAS, ET C'EST UNE DÉCISION. On ne supprime PAS « la
//  part ouverte » en laissant la part close : découper une cascade que
//  personne n'a demandé de découper serait un comportement neuf, et un
//  demi-effacement silencieux. La cascade est refusée ENTIÈRE, avec le
//  nom du mois qui l'arrête — le mois rouvert, le geste repasse.
//
//  TÉMOIN QUI DOIT RESTER VERT : une Baustelle dont toutes les semaines
//  tombent dans des mois OUVERTS se supprime exactement comme avant.
//
//  CE QUE CE BANC NE PROUVE PAS : `PlanEdit` n'est pas exportée (même
//  doctrine de maison que les gestes A et B). Il joue l'autorité pour de
//  vrai et tient le branchement à la source, commentaires ÔTÉS.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { wochenMonate, ersterGesperrterMonat } from "../lib/bugs947/monatsgarde.js";

const SRC = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");

const ohneKommentar = (s) =>
  s.replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");

/** `async function` compte : la chercher sans son préfixe rendait une chaîne
 *  VIDE, donc un vert à vide — le piège même que ce banc est censé fermer.
 *  Et un corps vide est désormais un ROUGE explicite, pas un silence. */
function corps(nom) {
  const debut = SRC.search(new RegExp(`^(?:async )?function ${nom}\\s*\\(`, "m"));
  if (debut < 0) return "";
  const reste = SRC.slice(debut + 1);
  const suite = reste.search(/^(?:export |(?:async )?function |const [A-Za-z_$])/m);
  return ohneKommentar(suite < 0 ? reste : reste.slice(0, suite));
}

const PLANEDIT = corps("PlanEdit");
/** Le corps de `delB`, de sa déclaration à la déclaration de même rang
 *  suivante (`  const <nom>=`), commentaires déjà ôtés. */
const DELB = (() => {
  const i = PLANEDIT.indexOf("const delB=");
  if (i < 0) return "";
  const reste = PLANEDIT.slice(i + 1);
  const suite = reste.search(/\n {2}const [A-Za-z_$]/);
  return suite < 0 ? reste : reste.slice(0, suite);
})();

const WOCHENPLAN_SATZ = "Monat abgeschlossen: keine Änderung mehr möglich.";

describe("SIM5 · X04/delB — une Baustelle n'emporte pas un mois clos", () => {
  // ---------------------------------------------------------- ①
  describe("① l'autorité sur PLUSIEURS semaines, jouée pour de vrai", () => {
    it("les mois de deux semaines distinctes se cumulent", () => {
      const monate = [...new Set([
        ...wochenMonate("2026-09-28T00:00:00.000Z"),
        ...wochenMonate("2026-11-02T00:00:00.000Z"),
      ])];
      expect(monate).toEqual(["2026-09", "2026-10", "2026-11"]);
    });
    it("un seul mois clos dans le lot arrête le lot entier, et se nomme", async () => {
      const monate = ["2026-09", "2026-10", "2026-11"];
      expect(await ersterGesperrterMonat(monate, (mk) => mk === "2026-10")).toBe("2026-10");
    });
    it("TÉMOIN — toutes les semaines dans des mois ouverts : rien n'est refusé", async () => {
      expect(await ersterGesperrterMonat(["2026-11", "2026-12"], () => false)).toBe("");
    });
    it("et une lecture qui jette ne détruit ni ne refuse rien", async () => {
      const quiJette = () => { throw new Error("réseau"); };
      expect(await ersterGesperrterMonat(["2026-10"], quiJette)).toBe("");
    });
  });

  // ---------------------------------------------------------- ②
  describe("② le motif ⑫ : le petit geste était gardé, le grand non", () => {
    it("delSchicht, qui retire UN jour, demande le mois clos", () => {
      const del = PLANEDIT.slice(PLANEDIT.indexOf("const delSchicht="));
      expect(del.slice(0, 400)).toContain("monatSperrt(");
    });
    it("delB existe bien, et sa cascade touche TOUTES les semaines", () => {
      expect(DELB).toContain("baustellenLoeschplan(data.weeks");
      expect(DELB).toContain("data.weeks.forEach");
    });
  });

  // ---------------------------------------------------------- ③
  describe("③ le branchement : delB demande le mois de CHAQUE semaine touchée", () => {
    it("il interroge l'autorité unique de la maison", () => {
      // 22.10, 18 h 50 — LA REGLE A DEMENAGE, ET POUR UNE RAISON MESUREE.
      // Posée EN LIGNE, elle tenait 267 signes dans `delB` et poussait le
      // toast « wird gelöscht » de 3238 à 3505 — hors de la fenêtre FIXE de
      // 3500 que lit `agenten-axe-r08-a4-…`. Le fait gardé était intact ;
      // c'était la MESURE du voisin que j'avais cassée. Le banc n'a pas été
      // élargi : mon code est redevenu court. Aucune assertion n'est
      // retirée — elles visent la maison de la règle au lieu de la boîte.
      expect(corps("planMonatsStopp")).not.toBe("");
      expect(corps("planMonatsStopp")).toContain("ersterGesperrterMonat");
      expect(corps("planMonatsStopp")).toContain("abschlussRepository.istGeschlossen");
      // R3.4 P1 : le plan nomme TOUTES les semaines (écran + hors écran), et le mois se lit sur elles.
      expect(DELB).toContain("await planMonatsStopp(plan.quellWochen,plan.refs)");
    });
    it("sur les mois des semaines que son PLAN nomme, pas la seule affichée", () => {
      expect(corps("planMonatsStopp")).toMatch(/refs[\s\S]{0,200}wochenMonate\(/);
    });
    it("et le refus parle, en ERREUR, au MOT du Wochenplan", () => {
      expect(DELB).toMatch(/toast\(zuMonat,"err"\)/);
      expect(corps("planMonatsStopp")).toContain("monatsSperrSatz(");
      expect(corps("monatsSperrSatz")).toContain(`tt("${WOCHENPLAN_SATZ}")`);
      expect(DELB).not.toContain(WOCHENPLAN_SATZ);
    });
  });

  // ---------------------------------------------------------- ④
  describe("④ le mur se dit AVANT qu'on tape « LÖSCHEN »", () => {
    it("le refus vient après le plan et avant la question", () => {
      const plan = DELB.indexOf("baustellenLoeschplan(data.weeks");
      const refus = DELB.indexOf("planMonatsStopp(");
      const frage = DELB.indexOf("await frage(");
      expect(plan).toBeGreaterThan(-1);
      expect(refus).toBeGreaterThan(plan);
      expect(frage).toBeGreaterThan(refus);
    });
    it("et donc avant toute destruction", () => {
      const refus = DELB.indexOf("planMonatsStopp(");
      expect(DELB.indexOf("baustelleSidecarsLoeschen(")).toBeGreaterThan(refus);
      expect(DELB.indexOf("updateWeek(")).toBeGreaterThan(refus);
    });
  });

  // ---------------------------------------------------------- ⑤
  describe("⑤ on AJOUTE, on ne remplace pas", () => {
    it("la lecture seule garde son propre retour", () => {
      expect(DELB).toContain("if(nurLesen)return;");
    });
    it("le mot tapé reste exigé, et le verrou de cascade reste armé", () => {
      expect(DELB).toContain('wort:tt("LÖSCHEN")');
      expect(DELB).toContain("loeschLaeuft.current.add(");
    });
    it("TÉMOIN — la suppression elle-même est toujours là", () => {
      expect(DELB).toContain("nw.blocks=nw.blocks.filter((_,idx)=>!ids.has(idx))");
    });
  });

  // ---------------------------------------------------------- ⑦
  describe("⑦ et le banc VOISIN reste mesurable — la leçon, épinglée", () => {
    it("« wird gelöscht » reste dans la fenêtre d'`agenten-axe-r08-a4` : le CORPS de `delB`, plus un nombre", () => {
      // Deux fois le même jour j'ai cassé la MESURE d'un voisin sans toucher
      // son fait : `agenten-bau7` (fenêtre 2200) le matin, celui-ci (3500) le
      // soir. Un banc dont le fenêtrage est trop court ne mesure plus la règle
      // qu'il garde — il mesure la longueur de ce qu'on écrit à côté. Alors
      // la marge est désormais GARDÉE ici, du côté de celui qui écrit.
      //
      // 20.11.2026 — LA BORNE SUIT L'INSTRUMENT DU VOISIN. Ce test date du
      // 22.10 à 18 h 03 (5114c36abe) : le voisin lisait alors
      // `APP.slice(tête, tête + 3500)`. À 18 h 38 (f1477d0540) le voisin a
      // quitté le nombre : il lit le corps de `delB` jusqu'à son accolade
      // fermante (`korpusVon`). Le 3500 d'ici gardait donc une fenêtre qui
      // n'existait plus. Il a rougi le 19.11 : 8f5491bb67 (hf-1119
      // schicht-schutz, AUS) a posé deux `schutzZusatzP` dans les boîtes de
      // `delB`, et le mot est passé de 3495 à 3705 — voisin toujours vert. On
      // ne raccourcit pas le code et on ne déplace pas le toast pour un compte
      // d'octets (refusé par f1477d0540). La garde lit la VRAIE fenêtre du
      // voisin, et épingle qu'il lit bien par le corps : s'il revenait à un
      // nombre, ce test rougirait.
      const KOPF = "const delB=async(bi,{nurZeile=false}={})=>{";
      const voisin = fs.readFileSync(path.resolve(process.cwd(),
        "src/modules/einsatzsteuerung/__tests__/agenten-axe-r08-a4-a7-a8-a14-a15-melder-panne-sprachen-wortlaut.test.js"), "utf8");
      expect(voisin, "le voisin lit delB par son corps").toContain(`korpusVon("${KOPF}")`);
      expect(voisin, "le voisin ne lit plus delB par une fenêtre FIXE").not.toMatch(/indexOf\("const delB=async[^"]*"\)\s*\+\s*\d/);
      const brut = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
      const ancre = brut.indexOf(KOPF);
      expect(ancre).toBeGreaterThan(-1);
      // Même lecture que `korpusVon` du voisin : jusqu'à l'accolade fermante, par équilibre.
      let prof = 0; let fin = -1;
      for (let j = ancre + KOPF.length - 1; j < brut.length && fin < 0; j += 1) {
        if (brut[j] === "{") prof += 1;
        else if (brut[j] === "}") { prof -= 1; if (prof === 0) fin = j + 1; }
      }
      expect(fin).toBeGreaterThan(ancre);
      const ecart = brut.indexOf("wird gelöscht", ancre) - ancre;
      expect(ecart).toBeGreaterThan(0);
      expect(ecart, "le mot doit rester DANS le corps de delB que lit le voisin").toBeLessThan(fin - ancre);
    });
  });
});
