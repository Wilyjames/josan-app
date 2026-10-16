// ============================================================
//  BUGS-947 / L11 · C-SUR — JOSAN-V2-F19 et JOSAN-V2-F21, les deux defauts
//  de `TodoEcke` ou l'ecran se contredisait lui-meme.
//
//  F19. Trois `useMemo` portaient le commentaire « recalculée à chaque
//  affichage, jamais mémorisée — sinon "aujourd'hui" resterait celui de
//  l'ouverture de l'onglet », et memorisaient pourtant `new Date()` sous les
//  seules deps `[td.meine]`. Un onglet laisse ouvert la nuit gardait la
//  journee de son ouverture : `bereichZaehler`, `meinArbeitstag` et
//  `offeneFristen` rendaient les comptes de la veille. La correction ajoute
//  LE JOUR aux deps (`tagKey`).
//
//  F21 / S194-5. Les trois zones (heute / mitFrist / ohneFrist) triaient sur
//  `t.deadline`, la date du DEMANDEUR, alors que la grille, les compteurs et
//  la pastille rouge lisent tous la Frist OPPOSABLE (decision 22 :
//  l'organisationDeadline ACCEPTEE gagne). Une tache demandee pour le 22 et
//  engagee au 21 tombait dans « MIT FRIST » le 21, pendant que sa propre
//  carte la disait du jour. Meme famille que S194-4 (la case du calendrier
//  cliquee, qui ne rendait rien) : une seule autorite du jour, `deadlineTag`.
//
//  Le depot n'a ni jsdom ni testing-library (constat du banc S42) : on mesure
//  ① ce que la fonction de rangement rend vraiment, et ② la source de
//  l'ecran, pour que les trois filtres et les trois deps restent lus.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { deadlineTag, todosKalender } from "../../../modules/todo/logic.js";
import { istUeberfaellig, meinArbeitstag } from "../../../modules/koordination/logic.js";

const lis = (rel) => readFileSync(
  new URL(rel, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"), "utf8");
const ECKE = lis("../../../modules/todo/components/TodoEcke.jsx");

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setActiveLang("de");
});

// La tache du defaut : demandee pour le 22, ENGAGEE au 21 et acceptee.
const ENGAGEE = {
  id: "t1", status: "in_arbeit", quelle: "zugewiesen", titel: "Kabel ziehen",
  deadline: new Date("2026-10-22").toISOString(),
  organisationStatus: "akzeptiert",
  organisationDeadline: new Date("2026-10-21").toISOString(),
};

describe("BUGS-947 L11 · F21 / S194-5 — les trois zones lisent la Frist OPPOSABLE", () => {
  it("la Frist opposable d'une tache engagee est celle qui a ete acceptee", () => {
    expect(deadlineTag(ENGAGEE)).toBe("2026-10-21");
    // Et pas celle du demandeur, qui est le jour d'apres.
    expect(deadlineTag({ ...ENGAGEE, organisationStatus: "vorgeschlagen" })).toBe("2026-10-22");
  });

  it("le 21, elle est du JOUR — la zone « heute » doit la prendre", () => {
    const heuteIso = "2026-10-21";
    // Ce que fait desormais l'ecran : deadlineTag(t) <= heuteIso.
    expect(deadlineTag(ENGAGEE) <= heuteIso).toBe(true);
    // Ce que faisait l'ancien code : t.deadline, donc le 22 > le 21, donc
    // « MIT FRIST » — pendant que la pastille la disait du jour.
    const ancien = new Date(ENGAGEE.deadline);
    expect(`${ancien.getFullYear()}-10-22` <= heuteIso,
      "l'ancienne lecture la rangeait dans la mauvaise zone").toBe(false);
  });

  it("la grille et les zones s'accordent enfin sur la MEME case", () => {
    const k = todosKalender([ENGAGEE], { jahr: 2026, monat: 9,
      now: new Date("2026-10-21T08:00:00.000Z") });
    const cases = k.wochen.flat().filter((c) => c.todos.length);
    expect(cases).toHaveLength(1);
    expect(cases[0].iso, "la grille range sur la Frist opposable").toBe("2026-10-21");
    // La zone cliquee (S194-4) filtre maintenant sur deadlineTag : la meme
    // tache y est, alors qu'elle en etait absente.
    expect(deadlineTag(ENGAGEE)).toBe(cases[0].iso);
  });

  it("une tache sans aucune Frist reste « ohne Frist » et non du jour", () => {
    const t = { id: "x", status: "offen" };
    expect(deadlineTag(t)).toBeNull();
    expect(istUeberfaellig(t, new Date("2026-10-21T08:00:00.000Z"))).toBe(false);
  });

  it("la SOURCE : les trois filtres de zone lisent deadlineTag, plus t.deadline", () => {
    expect(ECKE).toContain("const heute = offen.filter((t) => deadlineTag(t) && deadlineTag(t) <= heuteIso);");
    expect(ECKE).toContain("const mitFrist = offen.filter((t) => deadlineTag(t) && deadlineTag(t) > heuteIso);");
    expect(ECKE).toContain("const ohneFrist = offen.filter((t) => !deadlineTag(t));");
  });

  it("la SOURCE : S194-4 — la case cliquee filtre elle aussi sur deadlineTag", () => {
    expect(ECKE).toContain("td.meine.filter((t) => deadlineTag(t) === selIso)");
    // Plus AUCUN filtre de rangement sur `t.deadline` : ni dans la case
    // cliquee, ni dans les trois zones. (Le prefill du champ de date, l.516,
    // lit bien `t.deadline` — c'est la date du demandeur qu'on propose a
    // l'ecran, pas un rangement ; il reste donc hors de ce compte.)
    const code = ECKE.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^[ \t]*\/\/.*$/gm, "");
    expect(code.match(/filter\(\(t\) => [^)]*t\.deadline/g) || [],
      "un filtre de rangement sur t.deadline est revenu").toEqual([]);
  });
});

describe("BUGS-947 L11 · F19 — « aujourd'hui » n'est plus celui de l'ouverture", () => {
  it("la SOURCE : les trois calculs du jour ne sont plus memorises du tout", () => {
    // La promesse ecrite au-dessus d'eux est « recalculée à chaque affichage,
    // jamais mémorisée ». Elle est tenue par la forme la plus simple : on
    // appelle. Un memo qu'il faudrait casser a chaque minuit n'en est pas un.
    for (const f of ["bereichZaehler", "meinArbeitstag", "offeneFristen"])
      expect(ECKE, f).toContain(`= ${f}(td.meine, new Date());`);
  });

  it("la SOURCE : plus aucun de ces trois calculs ne gele son `new Date()`", () => {
    const code = ECKE.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^[ \t]*\/\/.*$/gm, "");
    for (const f of ["bereichZaehler", "meinArbeitstag", "offeneFristen"]) {
      expect(code, f).not.toContain(`useMemo(() => ${f}(`);
      // et la forme exacte du defaut ne revient pas.
      expect(code, f).not.toContain(`${f}(td.meine, new Date()), [td.meine])`);
    }
  });

  it("et la fonction memorisee change bien de reponse au changement de jour", () => {
    // Ce que le memo gelait : `meinArbeitstag` ne rend pas la meme chose le
    // 21 et le 22. Sans le jour dans les deps, l'onglet gardait la premiere.
    const le21 = meinArbeitstag([ENGAGEE], new Date("2026-10-21T08:00:00.000Z"));
    const le22 = meinArbeitstag([ENGAGEE], new Date("2026-10-22T08:00:00.000Z"));
    expect(le21.heute.map((t) => t.id)).toEqual(["t1"]);
    expect(le21.ueberfaellig).toEqual([]);
    expect(le22.ueberfaellig.map((t) => t.id)).toEqual(["t1"]);
    expect(le22.heute).toEqual([]);
  });
});
