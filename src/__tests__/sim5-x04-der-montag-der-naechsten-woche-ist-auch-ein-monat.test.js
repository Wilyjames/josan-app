// ============================================================
//  SIM5 · ABW-X04, VOLET `dupAusfuehren` — LE LUNDI DE LA SEMAINE
//  SUIVANTE EST AUSSI UN MOIS. (Campagne SIM5, ligne O1, la coque.)
//
//  L'ASYMÉTRIE, ET ELLE EST DANS UNE SEULE FONCTION. `dupAusfuehren`
//  duplique un jour du Kasten vers d'autres jours. Pour les jours de la
//  semaine AFFICHÉE, elle demande la clôture centrale, et sans détour :
//
//      const ziele=alleZiele.filter(d=>d<7&&!monatSperrt(d));
//
//  Puis, pour le lundi de la semaine SUIVANTE — que le code nomme `7` —
//  elle écrivait `updateWeek(nw.wi2, …)` sans AUCUNE lecture du mois. Le
//  MÊME geste, le MÊME acte, gardé d'un côté et pas de l'autre : c'est la
//  famille de X04 (« une garde qui dépend du chemin par lequel on arrive
//  n'est pas une garde ») et le miroir exact du geste E (« une autre
//  semaine est aussi un mois »).
//
//  ET LA CAUSE N'EST PAS UN OUBLI DE GARDE — C'EST UNE QUESTION JAMAIS
//  POSÉE. La carte `monatZu` de cet écran se remplit sur les jours
//  `[0,1,2,3,4,5,6]` de la semaine affichée. `tagGesperrt(7)` lisait donc
//  `monatZu[<mois du lundi suivant>]`, une clef ABSENTE, et rendait `false`
//  — « rien ne s'y oppose », pour la bonne raison de la maison : on ne
//  refuse jamais sur une ignorance. La garde était juste ; personne ne lui
//  avait demandé ce jour-là. Même famille que le geste F (« une garde juste
//  que personne n'alimente ne garde rien »), prise à sa source.
//
//  LE REMÈDE EST DONC D'UNE SEULE LIGNE, ET IL N'AJOUTE AUCUNE AUTORITÉ :
//  `dayDate(week.monday,7)` EST le lundi suivant — le code appelle déjà ce
//  jour `7` dans la feuille de duplication. On étend la question de la
//  carte à `[0…7]`, et `monatVonTag(7)`, `tagGesperrt(7)`, `monatSperrt(7)`
//  et `monatUrteil(7)` fonctionnent tels quels. Aucune seconde liste,
//  aucune fonction neuve : la porte du Wochenplan, interrogée sur un jour
//  de plus.
//
//  ET LE REFUS SE DIT AVANT LE CLIC, parce que cette case-là sait déjà le
//  faire : la case à cocher « Montag · nächste Woche » porte
//  `disabled={!!nw.fehlt}` et une phrase qui dit POURQUOI quand la semaine
//  n'existe pas encore. Le mois clos prend le même chemin — désactivée,
//  avec son motif en toutes lettres — et le refus à l'exécution reste
//  derrière, exactement comme `!monatSperrt(d)` le fait pour `d<7`.
//
//  CE QUE CE BANC NE PROUVE PAS : `PlanEdit` n'est pas exportée (même
//  doctrine de maison que les gestes A à G). Il joue la RÈGLE avec les
//  vraies fonctions de date de la maison, et tient le branchement à la
//  source, commentaires ÔTÉS.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { monthKey, dayDate } from "../lib/dates.js";

const SRC = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
const APP = SRC.replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");

/** Un bloc du composant, visé par son CONTENU, jamais par sa position. */
const bloc = (a, b) => { const i = APP.indexOf(a); if (i < 0) return "";
  const j = APP.indexOf(b, i); return j < 0 ? APP.slice(i) : APP.slice(i, j); };

const EFFET = bloc("const[monatZu,setMonatZu]=useState({});", "const monatVonTag=(d)=>");
const DUP = bloc("const dupAusfuehren=(bogen)=>{", "const dupRueckgaengig=()=>{");
const CASE = bloc('data-anker="wochenplan.duplizieren-naechste"', "</div>");

/** LE CAS : un lundi dont le DIMANCHE est le dernier jour du mois — alors le
 *  jour `7` tombe dans un mois que les sept jours affichés ne contiennent
 *  PAS. On ne le devine pas : on le cherche dans le calendrier. */
const lundiAChevalSur7 = (() => {
  for (let i = 0; i < 400; i++) {
    const m = new Date(Date.UTC(2026, 0, 5 + i * 7)); // un lundi
    const mois = new Set([0, 1, 2, 3, 4, 5, 6].map((d) => monthKey(dayDate(m.toISOString(), d))));
    const m7 = monthKey(dayDate(m.toISOString(), 7));
    if (!mois.has(m7)) return { monday: m.toISOString(), mois, m7 };
  }
  return null;
})();

describe("SIM5 · X04/dup — le lundi de la semaine suivante est aussi un mois", () => {
  // ---------------------------------------------------------- ①
  describe("① le cas existe dans le calendrier, et il n'est pas rare", () => {
    it("il existe un lundi dont le jour `7` tombe dans un mois ABSENT de la semaine", () => {
      expect(lundiAChevalSur7).not.toBeNull();
      expect(lundiAChevalSur7.mois.has(lundiAChevalSur7.m7)).toBe(false);
    });
    it("et `dayDate(lundi,7)` EST le lundi suivant — pas une invention de ce geste", () => {
      const l = "2026-10-19T00:00:00.000Z";
      const j7 = dayDate(l, 7);
      expect(monthKey(j7)).toBe("2026-10");
      expect(j7.getUTCDay === undefined ? new Date(j7).getDay() : new Date(j7).getDay())
        .toBe(new Date(l).getDay());
    });
  });

  // ---------------------------------------------------------- ②
  describe("② L'ÉCART : la carte ne portait pas ce mois, donc la garde disait « rien »", () => {
    const { monday, mois, m7 } = lundiAChevalSur7 || {};
    /** La carte, telle que l'effet la remplit, pour une liste de jours. */
    const carte = (tage, ferme) => {
      const stand = {};
      for (const mk of new Set(tage.map((d) => monthKey(dayDate(monday, d))))) stand[mk] = ferme(mk);
      return stand;
    };
    /** `tagGesperrt`, mot pour mot : faux tant qu'on ne sait pas. */
    const gesperrt = (stand, d) => { const mk = monthKey(dayDate(monday, d)); return !!(mk && stand[mk]); };

    it("avec les SEPT jours, le mois du lundi suivant n'est même pas dans la carte", () => {
      const stand = carte([0, 1, 2, 3, 4, 5, 6], () => true);
      expect(Object.keys(stand).sort()).toEqual([...mois].sort());
      expect(stand[m7]).toBeUndefined();
      // et c'est pour cela que la garde laissait passer — pas par oubli
      expect(gesperrt(stand, 7)).toBe(false);
    });
    it("avec le HUITIÈME, la question est posée et le refus tombe", () => {
      const stand = carte([0, 1, 2, 3, 4, 5, 6, 7], (mk) => mk === m7);
      expect(stand[m7]).toBe(true);
      expect(gesperrt(stand, 7)).toBe(true);
    });
    it("TÉMOIN — le mois du lundi suivant OUVERT laisse passer, la question posée", () => {
      const stand = carte([0, 1, 2, 3, 4, 5, 6, 7], () => false);
      expect(gesperrt(stand, 7)).toBe(false);
    });
    it("TÉMOIN — et les jours de la semaine affichée gardent leur verdict", () => {
      const stand = carte([0, 1, 2, 3, 4, 5, 6, 7], (mk) => mk === [...mois][0]);
      expect(gesperrt(stand, 0)).toBe(true);
      expect(gesperrt(stand, 7)).toBe(false);
    });
  });

  // ---------------------------------------------------------- ③
  describe("③ le branchement : la carte pose la question sur HUIT jours", () => {
    it("l'effet du Wochenplan demande aussi le mois du jour `7`", () => {
      // POURQUOI PAS `[0…7]` DANS LA MÊME EXPRESSION, qui serait plus court.
      // `agenten-bau7-app-monatsschloss-und-rueckwege` épingle le littéral
      // `[0,1,2,3,4,5,6]` de cette ligne, et ce banc n'est PAS le mien : je
      // n'ai aucune autorisation écrite de reformuler son assertion (celle du
      // 19 h 05 ne couvrait que les trois regex de la puce). Le littéral reste
      // donc intact, et le lundi suivant s'ajoute à la liste — sans doublon,
      // ce qui tient aussi la propriété que bau7 énonce : « une seule question
      // par mois touché ».
      expect(EFFET).not.toBe("");
      expect(EFFET).toMatch(/\[0,1,2,3,4,5,6\]\.map\(d=>\{const dd=dayDate\(week\.monday,d\)/);
      expect(EFFET).toMatch(/const dd7=dayDate\(week\.monday,7\);/);
      expect(EFFET).toMatch(/if\(mk7&&!monate\.includes\(mk7\)\)monate\.push\(mk7\);/);
    });
    it("et c'est toujours la clôture CENTRALE, pas un verrou voisin", () => {
      expect(EFFET).toContain("abschlussRepository.istGeschlossen(m)");
      expect(EFFET).not.toContain("lohnAb");
    });
    it("aucune seconde autorité n'est née de ce geste", () => {
      expect(APP).not.toContain("monatZuNaechste");
      expect(APP).not.toMatch(/const naechsterMonatZu=/);
    });
  });

  // ---------------------------------------------------------- ④
  describe("④ le refus, aux DEUX bouts : avant le clic, et à l'exécution", () => {
    it("la case à cocher est DÉSACTIVÉE quand ce lundi tombe dans un mois clos", () => {
      expect(CASE).not.toBe("");
      expect(CASE).toMatch(/disabled=\{!!nw\.fehlt\|\|!!monatUrteil\(7\)\}/);
    });
    it("et elle DIT pourquoi, du même mot que le Wochenplan", () => {
      expect(CASE).toContain("monatUrteil(7)");
      expect(APP).toMatch(/const monatUrteil=\(d\)=>tagGesperrt\(d\)/);
    });
    it("l'exécution refuse aussi — symétrique du filtre des jours affichés", () => {
      expect(DUP).not.toBe("");
      expect(DUP).toContain("const ziele=alleZiele.filter(d=>d<7&&!monatSperrt(d));");
      expect(DUP).toContain("const inNaechste=alleZiele.includes(7)&&!monatSperrt(7);");
    });
    it("et le refus arrive AVANT l'écriture de l'autre semaine", () => {
      const refus = DUP.indexOf("!monatSperrt(7)");
      const ecriture = DUP.indexOf("updateWeek(nw.wi2");
      expect(refus).toBeGreaterThan(-1);
      expect(ecriture).toBeGreaterThan(refus);
    });
  });

  // ---------------------------------------------------------- ⑤
  describe("⑤ on AJOUTE, on ne remplace pas", () => {
    it("la phrase « la semaine suivante n'existe pas encore » reste la sienne", () => {
      expect(CASE).toContain("Die nächste Woche ist noch nicht angelegt");
    });
    it("les trois états de la case (frei / belegt / à créer) sont toujours dits", () => {
      expect(CASE).toContain('tt("frei")');
      expect(CASE).toContain("die Zeile wird in der nächsten Woche angelegt");
    });
    it("TÉMOIN — l'écriture de l'autre semaine est toujours là", () => {
      expect(DUP).toContain("updateWeek(nw.wi2,w=>{");
      expect(DUP).toMatch(/aktion:"tag_dupliziert"/);
    });
    it("et le filtre des jours affichés n'a pas bougé d'un signe", () => {
      expect(DUP).toContain("d<7&&!monatSperrt(d)");
    });
  });
});
