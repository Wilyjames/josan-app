// ============================================================
//  SIM5 · OPT-01 (suite) — POURQUOI LA LIGNE 266 DE `VerlaufView.jsx` NE SE
//  BORNE PAS EN UNE LIGNE, ET CE QU'IL FAUDRAIT POUR LA BORNER.
//
//  LE PAS M'EST ÉCRIT : CONSIGNES §0 bis, 77162aeb3 (23.10, 06 h 16, décision
//  déléguée) — « O4 reçoit src/modules/verlauf/components/VerlaufView.jsx pour
//  UNE ligne, la 266, remplacée 1:1 par l'appel borné [...] ; rien d'autre dans
//  ce fichier. Banc ROUGE D'ABORD. » Vérifié à la source avant d'agir.
//
//  LE BANC ROUGE EST DANS L'ORDRE LUI-MÊME, et c'est ce que ce fichier
//  démontre : le remplacement 1:1 tel qu'il est demandé ne gagne RIEN à
//  l'ouverture, et il AMPUTE le journal en silence dès que l'effet se rejoue.
//  Je ne l'écris donc pas, et je ne me contente pas de le dire : je le mesure.
//
//  TROIS FAITS, lus au dépôt et joués ici :
//
//   ① L'EFFET DE CHARGEMENT NE DÉPEND PAS DE LA PÉRIODE. Il se déclare
//      `useEffect(() => { ... }, [nurKey])` : la période choisie n'y est pas.
//      Changer de mois ne relit donc RIEN — le filtre est entièrement client
//      (`verlaufSuchen`, dans un `useMemo` qui, lui, dépend de la période).
//
//   ② À L'OUVERTURE, AUCUNE PÉRIODE N'EST POSÉE. `fPeriode` vaut « alle » —
//      « tout le journal, comme avant », dit le code — et les quatre champs de
//      date sont vides ; ils ne sont semés qu'À L'INTÉRIEUR de l'effet, APRÈS
//      la lecture. Donc `verlaufSpanne("alle", {vides})` rend `{}`, et
//      `spanneWeit({})` rend `null` : la lecture reste ENTIÈRE. Le
//      remplacement 1:1 est INERTE à l'ouverture — zéro octet gagné.
//
//   ③ ET IL EST DANGEREUX AU REJEU. Le commentaire de l'écran le dit lui-même
//      (l.271) : « l'effet se rejoue si `nurDomaenen` change » — et
//      `nurDomaenen` vaut `EIGENE_VERLAUF_DOMAENEN[drole]` (App.jsx:6052),
//      donc il change avec le rôle. Si l'effet se rejoue alors qu'un mois est
//      choisi, une lecture bornée ne rendrait QUE ce mois ; `setAlle` le
//      garderait, et l'écran remis sur « alle » montrerait un journal AMPUTÉ
//      SANS LE DIRE. Le drapeau `fensterVoll` se prononcerait lui aussi sur
//      une liste amputée.
//
//  CE QU'IL FAUDRAIT, et ce n'est pas « une ligne » : que l'effet DÉPENDE de
//  la période (et relise à chaque changement), ou qu'il garde la lecture
//  entière. C'est un choix qui appartient à qui tient l'écran — et c'est un
//  ARBITRAGE, pas une évidence : aujourd'hui l'écran paie UNE grosse lecture
//  puis filtre en mémoire, donc changer de mois est instantané. Le borner
//  échangerait cela contre un aller-retour par changement de période, SANS
//  alléger l'ouverture, puisque l'ouverture montre « alle ».
//
//  LÀ OÙ LE GAIN EST RÉEL, ET IL EST DÉJÀ RENDU : `dokumentation/
//  repository.js:557` (`verlaufFuer`), qui TIENT sa période et filtrait après
//  avoir tout lu — 11,9 × moins d'octets, lot OPT-01 (cfd7b76dc).
//
//  LA CLAUSE ⑥ N'EST PAS UN GEL. Elle ne dit pas « que la ligne 266 reste
//  entière » : elle dit « si elle se borne, alors l'effet doit dépendre de la
//  période ». Elle autorise le bon correctif et interdit le dangereux.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { verlaufSpanne } from "../modules/verlauf/zeitraum.js";
import { spanneWeit, EVENTLOG_ARCHIV_STAND_KEY } from "../lib/verlauf.js";

const CR = String.fromCharCode(13), LF = String.fromCharCode(10);
const VUE = readFileSync(new URL("../modules/verlauf/components/VerlaufView.jsx", import.meta.url),
  "utf8").split(CR + LF).join(LF);

/** Le bloc de l'effet de chargement : de son `useEffect` au tableau de
 *  dépendances qui le ferme. On le DÉCOUPE au lieu de citer un numéro de
 *  ligne, pour que ce banc ne rougisse pas le jour où l'écran bouge ailleurs. */
const EFFET = (() => {
  const i = VUE.search(/const \[live, arch[^\]]*\] = await Promise\.all\(/);   // OPT-02 : la FORME du destructurage n'est pas gelée — l'écran peut tirer un troisième fil (le compte de l'archive) sans éteindre ce banc
  if (i < 0) return "";
  const debut = VUE.lastIndexOf("useEffect(() => {", i);
  const fin = VUE.indexOf("}, [", i);
  return VUE.slice(debut, VUE.indexOf("]);", fin) + 3);
})();
const DEPS = EFFET.slice(EFFET.lastIndexOf("}, [") + 4, EFFET.lastIndexOf("]"));

/** LA LECTURE EST-ELLE BORNÉE AUJOURD'HUI ? Tout ce banc en dépend, et c'est
 *  VOULU : il ne gèle pas l'état actuel, il garde le LIEN entre la lecture et
 *  la période. Les deux formes sont permises ; ce qui est interdit, c'est de
 *  borner sans se rejouer — la seule qui ampute. */
const BORNE = /verlauf(Liste|Archiv)\(\s*null\s*,/.test(EFFET)
  || /verlauf(Liste|Archiv)\([^)]*spanne/.test(EFFET)
  || /verlauf(Liste|Archiv)\([^)]*\bsp\b/.test(EFFET);

describe("① LA LOI : la lecture et la période sont liées, dans un sens ou l'autre", () => {
  it("l'effet de chargement existe, et il lit le journal", () => {
    expect(EFFET, "l'effet de chargement du Verlauf").toMatch(/verlaufListe\(/);
    expect(EFFET, "et l'archive avec lui").toMatch(/verlaufArchiv\(/);
  });

  it("lecture ENTIÈRE sans la période aux dépendances, ou BORNÉE avec elle", () => {
    if (!BORNE) {
      // La forme d'aujourd'hui, MESURÉE : la lecture est entière, donc elle
      // n'a aucune raison de se rejouer quand la période change — le filtre
      // est en mémoire.
      for (const champ of ["fPeriode", "fTag", "fWoche", "fMonat", "fJahr"]) {
        expect(DEPS, "lecture entière : " + champ + " n'a rien à faire aux dépendances")
          .not.toContain(champ);
      }
      const iEffet = VUE.search(/const \[live, arch[^\]]*\] = await Promise\.all\(/);   // OPT-02 : idem, et `search` rend -1 comme `indexOf` quand rien ne colle
      const iSpanne = VUE.indexOf("verlaufSpanne(fPeriode");
      expect(iSpanne, "et la spanne se lit plus bas, pour le filtre de mémoire")
        .toBeGreaterThan(iEffet);
      expect(VUE.slice(iSpanne, iSpanne + 400), "qui est `verlaufSuchen`")
        .toContain("verlaufSuchen(quelle");
      return;
    }
    // L'autre forme, permise elle aussi : bornée ET rejouée. C'est la clause ⑥
    // qui en détaille l'exigence ; ici on dit seulement que les deux se
    // tiennent, et qu'aucune troisième n'est admise.
    expect(DEPS, "lecture bornée : elle DOIT se rejouer quand la période change")
      .toMatch(/fPeriode/);
  });
});

describe("② à l'ouverture, aucune période n'est posée — la borne serait INERTE", () => {
  it("l'écran s'ouvre sur « alle » et les quatre champs de date sont vides", () => {
    expect(VUE).toContain('const [fPeriode, setFPeriode] = useState("alle")');
    for (const champ of ["fTag", "fWoche", "fMonat", "fJahr"]) {
      expect(VUE, champ + " part vide").toMatch(
        new RegExp("const \\[" + champ + ", set[A-Za-z]+\\] = useState\\(\"\"\\)"));
    }
    // Les champs ne sont semés qu'À L'INTÉRIEUR de l'effet, donc après la lecture.
    expect(EFFET, "le semis des champs vit dans l'effet, APRÈS la lecture")
      .toContain("setFTag((v) => v || hf.tag)");   // rot-g 10.12 (PIN) : audit-fix modB B13 (ca7f274b13) sème le jour de BERLIN (verlaufHeuteFelder), plus isoDay(d) de l'appareil — même semis, même place, sans écraser un choix
    expect(EFFET, "le jour semé est calculé dans l'effet, après la lecture").toContain("const hf = verlaufHeuteFelder(nun)");
    const iLecture = EFFET.indexOf("await Promise.all(");
    expect(EFFET.indexOf("setFTag("), "et il vient bien après").toBeGreaterThan(iLecture);
  });

  it("donc la spanne de l'ouverture est vide, et la lecture reste ENTIÈRE", () => {
    // JOUÉ sur les vraies fonctions de la maison, pas supposé.
    const spanne = verlaufSpanne("alle", { tag: "", woche: "", monat: "", jahr: "" });
    expect(spanne, "« alle » ne porte aucune borne").toEqual({});
    expect(spanneWeit(spanne), "et une spanne vide fait lire comme avant").toBeNull();
  });
});

describe("③ et au rejeu de l'effet, la borne AMPUTERAIT en silence", () => {
  it("l'écran dit lui-même que l'effet se rejoue, et le rôle le fait changer", () => {
    expect(VUE, "le code nomme son propre rejeu")
      .toContain("l'effet se rejoue si `nurDomaenen` change");
    expect(VUE).toContain("export default function VerlaufView({ toast, nurDomaenen = null })");
  });

  it("une spanne POSÉE borne pour de vrai : c'est là que l'amputation naît", () => {
    // Si l'effet se rejouait avec 09/2026 choisi, la lecture ne rendrait que
    // ce mois (± un jour) — et `setAlle` garderait cette liste amputée, que
    // l'écran remis sur « alle » montrerait comme si c'était tout le journal.
    const spanne = verlaufSpanne("monat", { monat: "2026-09" });
    expect(spanne).toEqual({ von: "2026-09-01", bis: "2026-09-30" });
    expect(spanneWeit(spanne), "bornes élargies d'un jour (piège UTC/local)")
      .toEqual({ von: "2026-08-31", bis: "2026-10-01" });
    // Et c'est `alle` — la liste amputée — que le drapeau de fenêtre pleine lit.
    expect(EFFET, "fensterVoll se prononce sur la liste lue").toContain("setVoll(fensterVoll(live");
  });
});

describe("⑥ la règle, et elle AUTORISE le bon correctif", () => {
  it("si la lecture se borne, l'effet doit dépendre de la période", () => {
    if (!BORNE) {
      // L'état d'aujourd'hui : lecture entière, et c'est cohérent avec un
      // écran qui s'ouvre sur « alle ».
      expect(EFFET, "l'état d'aujourd'hui : lecture entière").toContain("verlaufListe()");
      expect(EFFET).toContain("verlaufArchiv()");
      return;
    }
    // La borne est posée : cette clause exige l'autre moitié du correctif,
    // celle sans laquelle la borne ampute.
    expect(DEPS, "une lecture bornée doit se rejouer quand la période change")
      .toMatch(/fPeriode/);
    for (const champ of ["fTag", "fWoche", "fMonat", "fJahr"]) {
      expect(DEPS, "il manque " + champ + " aux dépendances de la lecture bornée")
        .toContain(champ);
    }
    // ⚠ ET LA SECONDE MOITIÉ DE LA MOITIÉ, celle qu'on ne voit qu'en comptant
    // les lectures : L'EFFET SÈME LUI-MÊME fTag/fWoche/fMonat/fJahr
    // (`setFTag((v) => v || isoDay(d))`, l.273-276). Si ces champs figuraient
    // À L'ÉTAT BRUT dans les dépendances, le semis du premier passage les
    // ferait changer et L'EFFET SE REJOUERAIT — donc DEUX lectures ENTIÈRES à
    // chaque ouverture, puisque « alle » ne porte aucune borne. On doublerait
    // le coût qu'on vient de diviser. Les dépendances doivent donc porter les
    // BORNES (`verlaufSpanne(...).von` / `.bis`, qui valent `undefined` pour
    // « alle » quoi que portent les champs), et non les champs eux-mêmes.
    const semes = [];
    for (const champ of ["fTag", "fWoche", "fMonat", "fJahr"]) {
      const setter = "set" + champ[0].toUpperCase() + champ.slice(1);
      if (EFFET.includes(setter + "((v) => v ||")) semes.push(champ);
    }
    expect(semes, "l'effet sème bien ces quatre champs").toEqual(["fTag", "fWoche", "fMonat", "fJahr"]);
    const depsNues = DEPS.replace(/verlaufSpanne\([^)]*\)[^,\]]*/g, "");
    for (const champ of semes) {
      expect(depsNues, champ + " est semé par l'effet : à l'état BRUT dans les"
        + " dépendances, il ferait relire TOUT le journal une seconde fois à"
        + " chaque ouverture").not.toContain(champ);
    }
  });
});

// ============================================================
//  BLANC-O4-OPT-02 — CE QUE J'AI TROUVÉ EN MESURANT LA 266, ET QUE JE NOMME
//  SANS LE CORRIGER.
//
//  En cherchant où cet écran paie vraiment, je suis tombé sur plus gros que la
//  ligne qu'on me demandait de borner : À L'OUVERTURE, L'ÉCRAN LIT L'ARCHIVE
//  ENTIÈRE — toutes les entrées, avec leurs valeurs — ALORS QU'ELLE EST
//  MASQUÉE PAR DÉFAUT (`mitArchiv` part à `false`, et il faut un clic sur
//  « Archiv einblenden » pour la voir).
//
//  CE QU'ELLE EN MONTRE AVANT CE CLIC N'EST QU'UN COMPTE : la tuile
//  « im Archiv » affiche `{archiv.length}`, et le libellé du bouton le répète.
//  Or LA MAISON TIENT DÉJÀ CE COMPTE À PART : `state:eventlog_archiv_stand`
//  (`EVENTLOG_ARCHIV_STAND_KEY`, verlauf.js:79) — « quelques dizaines
//  d'octets », dit son propre commentaire, et il existe précisément pour ne
//  plus relire les entrées afin de les compter.
//
//  CE QUE JE NE FAIS PAS, ET POURQUOI. (1) L'écran est à O7
//  (PERIMETRES-SIM5.md:98) et mon extension n'y couvre QU'UNE ligne, la 266.
//  (2) Le lecteur du compteur (`archivStandLesen`) n'est pas exporté de
//  `verlauf.js` — qui est, lui, dans mon périmètre : je POURRAIS l'exporter,
//  mais un export sans appelant est du code mort, et je n'écris pas de code
//  mort en espérant un appelant. (3) Et le gain est un REPORT, pas une
//  économie : au clic, les entrées devront être lues de toute façon. C'est la
//  bonne forme pour un écran dont l'archive est masquée par défaut, mais il
//  faut le dire comme ça.
//
//  ⚠ ET UN PIÈGE À NE PAS OUBLIER SI QUELQU'UN LE PREND : le compteur rend
//  `null` quand il ne sait pas, et la règle de la maison est que `null` NE SE
//  LIT JAMAIS COMME ZÉRO. Un écran qui afficherait « 0 im Archiv » sur un
//  compteur inconnu mentirait — c'est exactement la famille de défauts que
//  cette campagne poursuit.
//
//  Ces deux clauses MESURENT l'état ; elles n'exigent rien et ne gèlent rien. — DEPUIS OPT-02 (23.10, autorité 9d9c78d54) le blanc est FERMÉ : le compte vient du compteur, et le drapeau `DUCOMPTEUR` fait lire les DEUX formes à la clause, sans geler ni l'une ni l'autre.
// ============================================================
describe("⑦ BLANC-O4-OPT-02 — l'archive est masquée, et son compte se dit sans la lire", () => {
  it("l'effet charge l'archive, et le panneau part fermé", () => {
    expect(EFFET, "l'archive est chargée à l'ouverture").toContain("setArchiv(nur(arch))");
    expect(VUE, "et elle est masquée par défaut")
      .toContain("const [mitArchiv, setMitArchiv] = useState(false)");
    expect(VUE, "il faut un clic pour la voir").toMatch(/mitArchiv \? \[\.\.\.alle, \.\.\.archiv\] : alle/);
  });

  it("avant le clic, l'écran n'en montre qu'un COMPTE — et la maison tient ce compte à part", () => {
    const DUCOMPTEUR = VUE.includes('{archivStand == null ? tt("unbekannt") : archivStand}');   // OPT-02 : le compte vient-il du COMPTEUR (fermé) ou des entrées chargées (mesuré) ? Les deux formes se lisent ici.
    expect(VUE, "la tuile « im Archiv » montre un nombre").toContain(DUCOMPTEUR ? '{archivStand == null ? tt("unbekannt") : archivStand}</div></div><div className="kl">{tt("im Archiv")}' : '{archiv.length}</div></div><div className="kl">{tt("im Archiv")}');
    expect(VUE, "et le bouton le répète").toContain(DUCOMPTEUR ? "${tt(\"Archiv einblenden\")} (${archivStand})" : "${tt(\"Archiv einblenden\")} (${archiv.length})");
    if (DUCOMPTEUR) expect(VUE, "et un compte INCONNU SE DIT inconnu, jamais 0 — la règle de la maison, au bouton comme à la tuile").toContain('archivStand == null ? tt("Archiv einblenden")');
    // Le compteur existe, il est nommé, et il ne pèse que quelques dizaines
    // d'octets : c'est de LÀ que le compte pourrait venir.
    expect(EVENTLOG_ARCHIV_STAND_KEY).toBe("state:eventlog_archiv_stand");
  });
});
