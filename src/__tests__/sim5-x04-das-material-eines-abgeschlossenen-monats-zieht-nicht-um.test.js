// ============================================================
//  SIM5 · ABW-X04, VOLET MaterialView — LE MATÉRIEL D'UN MOIS CLOS NE
//  CHANGE PLUS, ET IL NE DÉMÉNAGE PAS. (Campagne SIM5, ligne O1.)
//
//  D'OÙ VIENT CE BANC. Même ordre que les gestes A, B et C : la
//  coordination du 22.10 à 10 h 40 a demandé la CAUSE de X04, « pas ce
//  seul bouton ». Le recensement d'O1 a trouvé neuf chemins de la même
//  famille ; celui-ci est le mieux JUSTIFIÉ des restants, parce que la
//  maison a déjà tranché son intention ailleurs.
//
//  L'ASYMÉTRIE, ET C'EST ELLE QUI PROUVE L'INTENTION. Les `mat[]` d'un
//  Kasten s'éditent sur DEUX écrans — la cellule du Wochenplan et l'écran
//  Material — et le fichier le dit lui-même (clause 220, l.15625 : « LA
//  MÊME PORTE QUE LE WOCHENPLAN »). Côté Wochenplan, `mutMat` (l.8131)
//  demande le mois clos par `matSperrt` (l.8121, fondé sur `monatZu`,
//  donc sur `abschlussRepository.istGeschlossen`) et refuse en nommant le
//  mois. Côté écran Material, `mut` (l.15622) était
//  `(fn)=>updateWeek(wi,fn)` — rien. Deux écrans, le même acte, une seule
//  garde, et elle n'était pas dans celui-là. La maison n'a donc pas à
//  décider si le matériel d'un mois clos est protégé : elle l'a décidé.
//
//  ET LE PIÈGE QUI N'EST PAS DANS LES AUTRES GESTES : l.15694 ne modifie
//  pas une ligne, il la DÉPLACE d'un jour à l'autre (`mat[mi].tag=
//  +e.target.value`). Un seul jugement suffirait à laisser le trou À
//  MOITIÉ : juger le seul jour d'arrivée laisse SORTIR du matériel d'un
//  mois clos, juger le seul jour de départ laisse ENTRER du matériel dans
//  un mois clos. Les DEUX mois doivent être ouverts, et c'est le bloc ①
//  de ce banc qui joue les deux sens pour de vrai.
//
//  LES TROIS POUSSÉES NEUVES ONT UN JOUR, ET CE N'EST PAS « AUCUN » :
//  « + Material » (l.15733), « alle übernehmen » (l.15749) et
//  « + übernehmen » (l.15760) écrivent `{tag:0,…}` — le LUNDI de la
//  semaine affichée. C'est ce lundi-là qu'il faut juger, jamais la semaine
//  en bloc : dans une semaine à cheval, son lundi peut être clos quand
//  son vendredi est ouvert, et l'inverse.
//
//  LA MAILLE EST CELLE DE LA MAISON, ET SA RÉSERVE AUSSI. `mut` reçoit
//  désormais son ou ses jours, comme `mutMat` reçoit son `tagWert`. Un
//  appel qui n'en passerait aucun ne serait pas gardé — c'est la réserve
//  que `mutMat` porte déjà (`tagWert!==undefined`), et ce banc la tient
//  en épinglant NOMMÉMENT les six appels, par leur acte.
//
//  CE QUE CE BANC NE PROUVE PAS : `MaterialView` n'est pas exportée (même
//  doctrine de maison que les gestes A, B et C). Il joue l'autorité pour
//  de vrai et tient le branchement à la source, commentaires ÔTÉS.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { wochenMonate, ersterGesperrterMonat } from "../lib/bugs947/monatsgarde.js";
import { monthKey, dayDate } from "../lib/dates.js";

const SRC = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");

const ohneKommentar = (s) =>
  s.replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");

function corps(nom) {
  const debut = SRC.search(new RegExp(`^function ${nom}\\s*\\(`, "m"));
  if (debut < 0) return "";
  const reste = SRC.slice(debut + 1);
  const suite = reste.search(/^(?:export |function |const [A-Za-z_$])/m);
  return ohneKommentar(suite < 0 ? reste : reste.slice(0, suite));
}

const MATVIEW = corps("MaterialView");
const PLANEDIT = corps("PlanEdit");
/** La ligne du sélecteur de jour — celle qui DÉPLACE la position. */
const UMZUG = (MATVIEW.split("\n").find((z) => z.includes("mat[mi].tag=+e.target.value")) || "");
/** La définition de `mut`, la porte basse de cet écran. */
const MUT = (MATVIEW.split("\n").find((z) => /const mut=\(fn/.test(z)) || "");

const WOCHENPLAN_SATZ = "Monat abgeschlossen: keine Änderung mehr möglich.";

describe("SIM5 · X04/Material — le matériel d'un mois clos ne déménage pas", () => {
  // ---------------------------------------------------------- ①
  describe("① le déménagement, joué pour de vrai dans LES DEUX SENS", () => {
    /** La semaine du lundi 28.09.2026 : lundi-mercredi en septembre,
     *  jeudi-dimanche en octobre. C'est la semaine à cheval du cas. */
    const LUNDI = "2026-09-28T00:00:00.000Z";
    const moisDe = (d) => monthKey(dayDate(LUNDI, d));

    it("la semaine à cheval porte bien ses deux mois, jour par jour", () => {
      expect(moisDe(0)).toBe("2026-09");
      expect(moisDe(4)).toBe("2026-10");
      expect(wochenMonate(LUNDI)).toEqual(["2026-09", "2026-10"]);
    });
    it("SORTIR d'un mois clos est refusé : le jour de DÉPART est jugé", async () => {
      const septembreClos = (mk) => mk === "2026-09";
      // on déplace du lundi (septembre, clos) vers le vendredi (octobre, ouvert)
      expect(await ersterGesperrterMonat([moisDe(0), moisDe(4)], septembreClos)).toBe("2026-09");
    });
    it("ENTRER dans un mois clos est refusé : le jour d'ARRIVÉE est jugé", async () => {
      const octobreClos = (mk) => mk === "2026-10";
      // on déplace du lundi (septembre, ouvert) vers le vendredi (octobre, clos)
      expect(await ersterGesperrterMonat([moisDe(0), moisDe(4)], octobreClos)).toBe("2026-10");
    });
    it("TÉMOIN — les deux mois ouverts : le déménagement passe", async () => {
      expect(await ersterGesperrterMonat([moisDe(0), moisDe(4)], () => false)).toBe("");
    });
    it("et une lecture qui jette ne refuse pas un geste ordinaire", async () => {
      const quiJette = () => { throw new Error("réseau"); };
      expect(await ersterGesperrterMonat([moisDe(0), moisDe(4)], quiJette)).toBe("");
    });
  });

  // ---------------------------------------------------------- ②
  describe("② l'asymétrie que ce geste efface", () => {
    it("le Wochenplan garde DÉJÀ le même acte, et nomme le mois", () => {
      expect(PLANEDIT).toContain("const matSperrt=(v)=>{");
      expect(PLANEDIT).toContain("if(tagWert!==undefined&&matSperrt(tagWert))return;");
    });
    it("et l'écran Material dit lui-même qu'il est « la même porte »", () => {
      expect(SRC).toContain("LA MÊME PORTE QUE LE WOCHENPLAN");
    });
  });

  // ---------------------------------------------------------- ③
  describe("③ le branchement : la porte basse de l'écran juge le mois", () => {
    it("l'écran lit l'autorité unique, pour les mois de SA semaine", () => {
      expect(MATVIEW).toMatch(/useZentraleMonatssperre\(wochenMonate\(/);
    });
    it("`mut` reçoit son ou ses jours, comme `mutMat` reçoit son tagWert", () => {
      expect(MUT).toMatch(/const mut=\(fn,\.\.\.tage\)/);
    });
    it("et il refuse AVANT d'écrire, en ERREUR, au MOT du Wochenplan", () => {
      const refus = MUT.indexOf("matMonatUrteil");
      // PRÉMISSE RÉÉCRITE AVEC SA SOURCE (train 4) : 0c3febb74 (O1) — MaterialView
      // écrit sa semaine par son identité (`weekTag`), plus par sa place `wi`.
      const ecriture = MUT.indexOf("updateWeek(weekTag,fn)");
      expect(refus).toBeGreaterThan(-1);
      expect(ecriture).toBeGreaterThan(refus);
      expect(MUT).toMatch(/toast\([A-Za-z]+,"err"\)/);
      expect(MATVIEW).not.toContain(WOCHENPLAN_SATZ);
      expect(corps("monatsSperrSatz")).toContain(`tt("${WOCHENPLAN_SATZ}")`);
    });
    it("le jugement se fait par JOUR, jamais sur la semaine en bloc", () => {
      expect(MATVIEW).toMatch(/matMonatUrteil=\(tage\)/);
      expect(MATVIEW).toContain("zentralesMonatsUrteil(");
    });
  });

  // ---------------------------------------------------------- ④
  describe("④ les six appels passent leur jour — et le déménagement en passe DEUX", () => {
    it("le DÉPLACEMENT passe le jour de départ ET le jour d'arrivée", () => {
      expect(UMZUG).toMatch(/mut\([\s\S]*m\.tag\?\?0[\s\S]*\+e\.target\.value|mut\([\s\S]*\+e\.target\.value[\s\S]*m\.tag\?\?0/);
    });
    it("la retouche d'une ligne existante passe le jour de CETTE ligne", () => {
      expect(MATVIEW).toContain("matTagVon(bi,mi)");
      expect(MATVIEW).toMatch(/const matTagVon=\(bi,mi\)/);
    });
    it("la suppression d'une position passe son jour", () => {
      const supp = MATVIEW.split("\n").find((z) => z.includes("mat.splice(mi,1)")) || "";
      expect(supp).toMatch(/\},\s*m\.tag\?\?0\)/);
    });
    it("les TROIS poussées neuves passent le lundi qu'elles écrivent", () => {
      const pousse = MATVIEW.split("\n").filter((z) => z.includes('standort:""}')
        && z.includes("mat.push(") || /standort:""\}\)\);\},0\)|standort:""\}\);\},0\)/.test(z));
      expect(pousse.length).toBeGreaterThanOrEqual(1);
      // chacune des trois ferme son `mut` sur le jour 0
      const fermetures = (MATVIEW.match(/\},0\)/g) || []).length;
      expect(fermetures).toBeGreaterThanOrEqual(3);
    });
  });

  // ---------------------------------------------------------- ⑤
  describe("⑤ on AJOUTE, on ne remplace pas", () => {
    it("le droit d'écrire le matériel garde son propre rôle", () => {
      expect(MATVIEW).toContain("kannMaterial");
    });
    it("TÉMOIN — les écritures elles-mêmes sont toutes là", () => {
      expect(MATVIEW).toContain("mat[mi].tag=+e.target.value");
      expect(MATVIEW).toContain("mat.splice(mi,1)");
      expect(MATVIEW).toContain("mat.push({tag:0");
      expect(MATVIEW).toContain("matNormalisieren(m)");
    });
  });
});
