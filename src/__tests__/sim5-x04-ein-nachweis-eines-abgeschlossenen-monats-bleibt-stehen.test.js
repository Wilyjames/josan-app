// ============================================================
//  SIM5 · ABW-X04-LOHNMONAT-LO-SETZEN, VOLET LNView — UN NACHWEIS D'UN
//  MOIS CLOS NE BOUGE PLUS. (Campagne SIM5, ligne O1, la coque.)
//
//  D'OÙ VIENT CE BANC. L'écart X04 est prouvé à l'écran sur UNE porte
//  (« LO setzen ✓ », App.jsx:16891, ist/x04-mois-clos-ecran.json), et la
//  coordination a tranché le 22.10 à 10 h 40 : « corriger la CAUSE, pas ce
//  seul bouton — chercher tous les chemins qui appellent `updateWeek` pour
//  un jour d'un mois clos sans consulter la clôture centrale, et les faire
//  passer par une seule garde ; un refus dit son motif à l'écran ». Le
//  recensement d'O1 (fix/ABW-X04-LOHNMONAT-LO-SETZEN.md) a trouvé neuf
//  chemins de la même famille. Celui-ci en ferme le plus large.
//
//  CE QUI ÉTAIT FAUX. `LNView` (App.jsx:14339) porte SEPT écritures qui
//  posent ou retirent le haken du Leistungsnachweis d'un jour —
//  `days[d].ln` : « per WhatsApp erhalten », « digital erfasst »,
//  geprüft, abgelehnt, « fehlt », le retour en arrière, et l'écriture
//  basse `setRec`. Elles ne demandaient QUE la lecture seule
//  (`nurLesenStop`). L'ÉCRAN n'avait **aucune** lecture de la clôture du
//  mois : zéro `istGeschlossen`, zéro `monatSperrt` dans ses 477 lignes.
//  Un Nachweis d'un mois dont la paie est partie pouvait donc être
//  retourné, rejeté ou effacé — en silence, sans un mot à l'écran.
//
//  UNE DES SEPT ÉTAIT DÉJÀ GARDÉE, ET AILLEURS QU'À L'ÉCRAN : la reprise
//  d'acceptation (`akzeptanzZurueck`) écrit par sa PORTE, et cette porte
//  lit `lnMonatVerriegelt` (managementRepository.js:202), qui interroge la
//  même autorité centrale. Ce banc ne la compte donc pas comme un trou :
//  il la tient comme TÉMOIN, pour qu'on ne lui ajoute pas une seconde
//  garde par-dessus la sienne. Ce qui reste vrai, et qui n'appartient pas
//  à la coque : la porte dit « Der Monat … ist geschlossen. » là où le
//  Wochenplan dit « Monat abgeschlossen: keine Änderung mehr möglich. » —
//  deux mots pour un seul fait, antérieurs à ce lot, et une question de
//  MOT, donc routée, jamais tranchée ici.
//
//  POURQUOI LA GARDE VA DANS `nurLesenStop` ET PAS DANS LES SEPT GESTES.
//  Le fichier le dit lui-même de son écriture basse : « Elle porte la
//  garde elle-même, et pas seulement ses appelants : une septième porte
//  ajoutée demain passerait par ici sans y penser. » `nurLesenStop` est
//  le refus que les sept portent déjà en tête — c'est le seul point où
//  une HUITIÈME écriture héritera du mois clos sans qu'on y pense. Une
//  garde posée sept fois est sept occasions de l'oublier une huitième.
//
//  UNE SEULE GARDE, JAMAIS UNE SECONDE LISTE. Même autorité que le
//  Wochenplan et que Lohn-Monat : `ersterGesperrterMonat`
//  (src/lib/bugs947/monatsgarde.js), lue par `useZentraleMonatssperre`,
//  et le MOT du refus composé par `zentralesMonatsUrteil` — jamais
//  recopié ici.
//
//  ET LA SEMAINE À CHEVAL EST LA RAISON D'ÊTRE DE `wochenMonate`. Une
//  semaine du LN peut porter DEUX mois (KW 40 porte septembre ET
//  octobre) : la garde demande les deux et juge CHAQUE JOUR par le sien,
//  jamais la semaine en bloc — sinon un jour d'octobre ouvert serait
//  refusé parce que son lundi tombe en septembre clos.
//
//  CE QUE CE BANC NE PROUVE PAS : `LNView` n'est pas exportée (même
//  raison que Lohn-Monat, même doctrine de maison). Il joue l'autorité
//  pour de vrai et tient le branchement à la source, commentaires ÔTÉS.
//  La preuve d'écran appartient à la ligne de mesure.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { wochenMonate, ersterGesperrterMonat } from "../lib/bugs947/monatsgarde.js";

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

const LN = corps("LNView");
const STOP = (LN.split("\n").find((z) => z.includes("const nurLesenStop=")) || "");
/** Les sept écritures du haken du jour, telles que la source les porte. */
// SIM5 T4 : depuis O1 52df8f6bb l'écriture vise la semaine par son TAG (`updateWeek(weekTag,…)`),
// plus par un indice — même geste, même écriture ; la regex suit la source, sans s'élargir.
const LN_SCHREIBT = LN.split("\n").filter((z) => /updateWeek\(weekTag,w=>\{w\.blocks\[/.test(z));

const WOCHENPLAN_SATZ = "Monat abgeschlossen: keine Änderung mehr möglich.";

describe("SIM5 · X04/LNView — un Nachweis d'un mois clos ne bouge plus", () => {
  // ---------------------------------------------------------- ①
  describe("① la semaine à cheval, jouée pour de vrai", () => {
    it("une semaine entière dans un mois rend UN mois", () => {
      expect(wochenMonate("2026-10-05T00:00:00.000Z")).toEqual(["2026-10"]);
    });
    it("une semaine à cheval rend LES DEUX", () => {
      expect(wochenMonate("2026-09-28T00:00:00.000Z")).toEqual(["2026-09", "2026-10"]);
    });
    it("et le mois clos des deux est trouvé, quel qu'il soit", async () => {
      const monate = wochenMonate("2026-09-28T00:00:00.000Z");
      expect(await ersterGesperrterMonat(monate, (mk) => mk === "2026-09")).toBe("2026-09");
      expect(await ersterGesperrterMonat(monate, (mk) => mk === "2026-10")).toBe("2026-10");
    });
    it("TÉMOIN — aucun des deux clos, rien n'est refusé", async () => {
      expect(await ersterGesperrterMonat(wochenMonate("2026-09-28T00:00:00.000Z"), () => false)).toBe("");
    });
  });

  // ---------------------------------------------------------- ②
  describe("② l'écran lit la clôture CENTRALE, et par l'autorité unique", () => {
    it("LNView demande la garde, pour les mois de SA semaine", () => {
      expect(LN).toMatch(/useZentraleMonatssperre\(wochenMonate\(/);
    });
    it("et il juge CHAQUE JOUR par son propre mois, jamais la semaine en bloc", () => {
      expect(LN).toMatch(/lnMonatVonTag\s*=/);
      expect(LN).toContain("zentralesMonatsUrteil(lnMonatVonTag(");
    });
    it("il ne recopie pas la phrase du refus : il la demande", () => {
      expect(LN).not.toContain(WOCHENPLAN_SATZ);
      // Le MOT n'a qu'une maison : `monatsSperrSatz`, à qui le jugement le demande.
      expect(corps("zentralesMonatsUrteil")).toContain("monatsSperrSatz(mk)");
      expect(corps("monatsSperrSatz")).toContain(`tt("${WOCHENPLAN_SATZ}")`);
    });
  });

  // ---------------------------------------------------------- ③
  describe("③ la garde est posée là où une HUITIÈME écriture l'héritera", () => {
    it("le refus que les sept portent en tête juge aussi le mois", () => {
      expect(STOP).toContain("zentralesMonatsUrteil");
    });
    it("et il le dit en ERREUR, pas en avertissement", () => {
      expect(STOP).toMatch(/toast\([A-Za-z]+,"err"\)/);
    });
    it("aucune écriture du haken ne reste sans garde du mois", () => {
      expect(LN_SCHREIBT.length).toBeGreaterThanOrEqual(6);
      // Chaque geste qui écrit `days[d].ln` passe soit par le refus de
      // l'écran (qui juge désormais le mois), soit par une PORTE qui le juge
      // elle-même. `akzeptanzZurueck` est le second cas, et c'est le bon : sa
      // porte `lnManagementRepository.akzeptanzZuruecknehmen` lit
      // `lnMonatVerriegelt` (managementRepository.js:202), qui interroge la
      // MÊME autorité centrale (`abschlussRepository.istGeschlossen`) et dont
      // le message remonte tel quel au toast ; son `updateWeek` n'arrive
      // qu'après que la porte a dit oui.
      const gesten = LN.split(/\n(?=\s{2}const \w+=)/).filter((g) => /updateWeek\(weekTag,w=>\{w\.blocks\[/.test(g));   // SIM5 T4 : la source vise par TAG (O1 52df8f6bb)
      expect(gesten.length).toBeGreaterThanOrEqual(5);
      for (const g of gesten) {
        expect(g).toMatch(/nurLesenStop\(|lnManagementRepository\.akzeptanzZuruecknehmen\(/);
      }
    });
    it("et la porte de la reprise d'acceptation garde bien le mois elle-même", () => {
      const porte = fs.readFileSync(path.resolve(process.cwd(), "src/modules/ln/managementRepository.js"), "utf8");
      expect(porte).toContain("abschlussRepository.istGeschlossen");
      expect(porte).toMatch(/akzeptanzZuruecknehmen/);
    });
  });

  // ---------------------------------------------------------- ④
  describe("④ on AJOUTE, on ne remplace pas", () => {
    it("la lecture seule garde son propre motif, et son avertissement", () => {
      expect(STOP).toContain("tt(lesegrund(r))");
      expect(STOP).toContain('"warn"');
    });
    it("TÉMOIN — le geste d'un mois ouvert est toujours là", () => {
      expect(LN).toContain('days[r.d].ln="X"');
      expect(LN).toContain('days[r.d].ln=""');
    });
  });
});
