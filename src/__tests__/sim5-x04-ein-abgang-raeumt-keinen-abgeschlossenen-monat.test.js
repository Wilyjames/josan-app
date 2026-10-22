// ============================================================
//  SIM5 · ABW-X04, VOLET AUSTRITT — UN DÉPART S'ENREGISTRE TOUJOURS,
//  MAIS IL NE VIDE PLUS LES CASES D'UN MOIS CLOS.
//  (Campagne SIM5, ligne O1, la coque.)
//
//  D'OÙ VIENT CE BANC, ET POURQUOI IL N'EST PAS UN GESTE DE PLUS. Les six
//  premiers gestes de X04 fermaient des portes qui n'avaient AUCUNE raison
//  d'être ouvertes. Celle-ci en avait une, écrite noir sur blanc dans le
//  fichier lui-même (App.jsx:18636) :
//
//    « LE MOIS CLOS N'A PAS BESOIN DE GARDE ICI, et c'est une raison, pas
//      un oubli : seules les cases STRICTEMENT APRÈS le jour du départ
//      sont vidées, et un Monatsabschluss ne ferme que des mois passés. »
//
//  LA PRÉMISSE EST FAUSSE DANS LE MONDE DE SIM5, et c'est le bloc ① qui le
//  joue : le staging porte OCTOBRE 2026 CLOS alors que T0 est le
//  22.10.2026. Les cases du 23 au 31 octobre sont donc À LA FOIS
//  strictement après le jour du départ ET dans un mois clos. « Un
//  Monatsabschluss ne ferme que des mois passés » est un raisonnement sur
//  le calendrier ; la clôture, elle, est une DONNÉE que quelqu'un pose. Le
//  commentaire ne mentait pas : il déduisait. Et un candidat déduit n'est
//  pas un fait — la leçon que ce lot a déjà payée une fois (rétractation
//  LagerAbgleich, ROUTAGE.jsonl).
//
//  CE QUI EST REFUSÉ, ET CE QUI N'EST PAS REFUSÉ. CONSIGNES-SIM5 §0 bis,
//  22.10 14 h 45, point 6 : « le départ RESTE enregistrable — c'est un
//  fait de personne, pas une retouche de plan. Ce qui est refusé, c'est le
//  VIDAGE des cellules d'un mois clos : elles restent telles quelles, les
//  cellules des mois ouverts se vident, et l'écran DIT lesquelles il a
//  gardées et pourquoi. » Le bloc ⑥ tient cette moitié-là : rien de ce que
//  le retrait emportait ne disparaît de ce geste.
//
//  LA PORTE ÉTAIT DÉJÀ PRÊTE, ET C'EST LA MOITIÉ DE L'HISTOIRE.
//  `austrittSchichten` (einsatzsteuerung/logic.js:1743) accepte un juge
//  `gesperrt = () => false` et range les cases jugées closes dans une
//  TROISIÈME liste. Le même motif qu'au geste F : une garde juste que
//  personne n'alimente ne garde rien. Le défaut inerte fait que la porte
//  se comportait exactement comme avant tant que l'hôte se taisait — donc
//  le bloc ① joue AUSSI le témoin de l'écart, avec le défaut.
//
//  LE JUGE EST SYNCHRONE, DONC LA CARTE SE LIT AVANT. La porte juge un
//  jour (`gesperrt(datum)`) sans attendre. La coque demande donc d'abord
//  la clôture des mois des cases CANDIDATES — un appel pur, sans juge —
//  puis rappelle la porte avec le juge. Et il FAUT que ce soit avant la
//  boîte : elle annonce `planFolgen.entfernen.length` avant le clic, et
//  une boîte qui promet cinq cases pour n'en vider que trois est un
//  mensonge signé d'un mot tapé à la main.
//
//  CE QUE CE BANC NE PROUVE PAS : l'écran du Datencenter n'est pas
//  exportable (même doctrine de maison que les gestes A à F). Il joue la
//  RÈGLE avec la VRAIE porte de la maison, joue l'autorité pour de vrai,
//  et tient le branchement à la source, commentaires ÔTÉS.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { austrittSchichten } from "../modules/einsatzsteuerung/logic.js";
import { ersterGesperrterMonat } from "../lib/bugs947/monatsgarde.js";

const SRC = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");

const ohneKommentar = (s) =>
  s.replace(/^\s*\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");

const APP = ohneKommentar(SRC);

/** Le `del` du Datencenter, désigné par son CONTENU — jamais par sa
 *  position. App.jsx porte plusieurs `const del=async(i)=>` (règles de
 *  Zuschlag, etc.) ; c'est la leçon que `n168-was-ein-abgang-mitnimmt` a
 *  déjà payée, et on emprunte sa façon de viser. */
function maDel() {
  const anker = APP.indexOf("Mitarbeiter entfernen?");
  expect(anker, "la boîte « Mitarbeiter entfernen? » doit exister").toBeGreaterThan(-1);
  const start = APP.lastIndexOf("const del=async", anker);
  expect(start, "le retrait doit vivre dans un `del`").toBeGreaterThan(-1);
  return APP.slice(start, APP.indexOf("};", anker) + 2);
}

/** Le corps d'une fonction de premier niveau. `async function` compte. */
function corps(nom) {
  const debut = SRC.search(new RegExp(`^(?:async )?function ${nom}\\s*\\(`, "m"));
  if (debut < 0) return "";
  const reste = SRC.slice(debut + 1);
  const suite = reste.search(/^(?:export |(?:async )?function |const [A-Za-z_$])/m);
  return ohneKommentar(suite < 0 ? reste : reste.slice(0, suite));
}

const WOCHENPLAN_SATZ = "Monat abgeschlossen: keine Änderung mehr möglich.";

/** LE PLAN DU CAS. Une seule semaine, celle du lundi 19.10.2026, et une
 *  seule du lundi 02.11.2026. Le départ est au jeudi 22.10 — T0 de SIM5. */
const WEEKS = [
  { tag: "w43", monday: "2026-10-19T00:00:00.000Z",
    blocks: [{ titles: ["Nord", "Nord", "Nord", "Nord", "Nord", "Nord", "Nord"],
      pers: [{ perDay: [
        null,
        null,
        { gemeldet: "Hans Ott", maId: "ma1", funktion: "Maurer" }, // mer 21.10 — avant
        { gemeldet: "Hans Ott", maId: "ma1", funktion: "Maurer" }, // jeu 22.10 — le jour même
        { gemeldet: "Hans Ott", maId: "ma1", funktion: "Maurer" }, // ven 23.10 — APRÈS, octobre
        { gemeldet: "Hans Ott", maId: "ma1", funktion: "Maurer" }, // sam 24.10 — APRÈS, octobre
        null,
      ] }] }] },
  { tag: "w45", monday: "2026-11-02T00:00:00.000Z",
    blocks: [{ titles: ["Süd", "Süd", "Süd", "Süd", "Süd", "Süd", "Süd"],
      pers: [{ perDay: [
        { gemeldet: "Hans Ott", maId: "ma1", funktion: "Maurer" }, // lun 02.11 — APRÈS, novembre
        null, null, null, null, null, null,
      ] }] }] },
];
const STICHTAG = "2026-10-22";
const OKTOBER_CLOS = (mk) => mk === "2026-10";

describe("SIM5 · X04/Austritt — un départ ne vide pas un mois clos", () => {
  // ---------------------------------------------------------- ①
  describe("① la prémisse écrite dans le fichier, mise à l'épreuve", () => {
    it("un jour APRÈS le départ peut tomber dans un mois CLOS — la prémisse tombe", () => {
      // « un Monatsabschluss ne ferme que des mois passés » : pas ici.
      expect("2026-10-23" > STICHTAG).toBe(true);
      expect(OKTOBER_CLOS("2026-10-23".slice(0, 7))).toBe(true);
    });

    it("L'ÉCART, joué avec le défaut de la porte : les cases d'octobre PARTENT", () => {
      const sans = austrittSchichten(WEEKS, { name: "Hans Ott", maId: "ma1", stichtag: STICHTAG });
      // 23.10 + 24.10 (octobre, CLOS) et 02.11 (novembre, ouvert)
      expect(sans.entfernen.map((e) => e.datum).sort())
        .toEqual(["2026-10-23", "2026-10-24", "2026-11-02"]);
      expect(sans.gesperrt).toEqual([]);
    });

    it("AVEC le juge : les cases d'octobre RESTENT, et elles sont nommées", () => {
      const avec = austrittSchichten(WEEKS, { name: "Hans Ott", maId: "ma1", stichtag: STICHTAG,
        gesperrt: (d) => OKTOBER_CLOS(String(d).slice(0, 7)) });
      expect(avec.gesperrt.map((e) => e.datum).sort()).toEqual(["2026-10-23", "2026-10-24"]);
      // chaque case gardée sait DIRE laquelle elle est
      for (const e of avec.gesperrt) {
        expect(e.weekTag).toBe("w43");
        expect(e.baustelle).toBe("Nord");
        expect(typeof e.tag).toBe("number");
      }
    });

    it("TÉMOIN — la case du mois OUVERT se vide quand même : le départ fait son travail", () => {
      const avec = austrittSchichten(WEEKS, { name: "Hans Ott", maId: "ma1", stichtag: STICHTAG,
        gesperrt: (d) => OKTOBER_CLOS(String(d).slice(0, 7)) });
      expect(avec.entfernen.map((e) => e.datum)).toEqual(["2026-11-02"]);
    });

    it("TÉMOIN — et le passé reste le passé, comme avant ce geste", () => {
      const avec = austrittSchichten(WEEKS, { name: "Hans Ott", maId: "ma1", stichtag: STICHTAG,
        gesperrt: (d) => OKTOBER_CLOS(String(d).slice(0, 7)) });
      expect(avec.behalten.map((e) => e.datum).sort()).toEqual(["2026-10-21", "2026-10-22"]);
    });

    it("et aucun mois clos ne ferme rien quand la lecture jette", async () => {
      const quiJette = () => { throw new Error("réseau"); };
      expect(await ersterGesperrterMonat(["2026-10"], quiJette)).toBe("");
    });
  });

  // ---------------------------------------------------------- ②
  describe("② la carte des mois, par l'autorité unique et par LE PLAN", () => {
    it("la coque porte une seule lecture, et elle est asynchrone", () => {
      expect(corps("austrittMonatsKarte")).not.toBe("");
      expect(SRC).toMatch(/async function austrittMonatsKarte\s*\(/);
    });
    it("elle demande la clôture CENTRALE à l'autorité de la maison", () => {
      expect(corps("austrittMonatsKarte")).toContain("ersterGesperrterMonat");
      expect(corps("austrittMonatsKarte")).toContain("abschlussRepository.istGeschlossen");
    });
    it("et jamais au verrou de la paie, qui est un autre fait", () => {
      expect(corps("austrittMonatsKarte")).not.toContain("lohnAb");
    });
    it("les mois jugés sont ceux des cases CANDIDATES, lues par la porte pure", () => {
      expect(corps("austrittMonatsKarte")).toContain("austrittSchichten(");
      expect(corps("austrittMonatsKarte")).toContain(".entfernen");
    });
    it("le jour se lit dans le `datum` que la PORTE calcule, jamais recalculé", () => {
      // La porte rend déjà un `datum` corrigé du décalage horaire
      // (einsatzsteuerung/logic.js). Le rejouer avec `new Date(...)` serait
      // une seconde vérité de calendrier — la faute même que le geste E a
      // écartée pour le matériel (« le mois se lit dans LE PLAN »).
      const juge = corps("austrittMonatGesperrt");
      expect(juge).not.toBe("");
      expect(juge).toContain("slice(0,7)");
      expect(juge).not.toContain("new Date");
      expect(juge).not.toContain("monthKey");
      expect(juge).not.toContain("dayDate");
    });
    it("une carte vide ne ferme rien : on ne refuse pas sur une ignorance", () => {
      expect(corps("austrittMonatGesperrt")).toMatch(/return\s*!!/);
    });
  });

  // ---------------------------------------------------------- ③
  describe("③ le branchement : l'hôte passe son juge à la porte", () => {
    it("l'appel de la porte porte son `gesperrt`", () => {
      expect(maDel()).toMatch(/austrittSchichten\([\s\S]*?gesperrt:/);
    });
    it("et ce juge est celui de la carte, pas un juge improvisé", () => {
      expect(maDel()).toMatch(/gesperrt:\(d\)=>austrittMonatGesperrt\(austrittMonate,d\)/);
    });
    it("la carte est demandée AVANT la boîte — sinon la boîte mentirait", () => {
      const del = maDel();
      const carte = del.indexOf("austrittMonatsKarte(");
      const boite = del.indexOf('titel:tt("Mitarbeiter entfernen?")');
      expect(carte).toBeGreaterThan(-1);
      expect(boite).toBeGreaterThan(carte);
    });
    it("et son compte reste celui qui sera vraiment vidé", () => {
      expect(maDel()).toContain("${planFolgen.entfernen.length} ${tt(\"geplante Schicht(en) betroffen\")}");
    });
  });

  // ---------------------------------------------------------- ④
  describe("④ l'écran DIT lesquelles il a gardées, et POURQUOI", () => {
    it("le geste appelle le rapport des cases gardées", () => {
      expect(maDel()).toMatch(/austrittGesperrteMelden\(planFolgen\.gesperrt/);
    });
    it("le rapport parle à l'écran, en AVERTISSEMENT, comme ses deux voisins", () => {
      expect(corps("austrittGesperrteMelden")).toMatch(/toast\([\s\S]{0,200}"warn"\)/);
    });
    it("et le motif est LE MOT du Wochenplan, par sa maison unique", () => {
      expect(corps("austrittGesperrteMelden")).toContain("monatsSperrSatz(");
      expect(corps("monatsSperrSatz")).toContain(`tt("${WOCHENPLAN_SATZ}")`);
      expect(corps("austrittGesperrteMelden")).not.toContain(WOCHENPLAN_SATZ);
    });
    it("UNE CASE, UNE LIGNE DE VERLAUF — le motif S33, appliqué à l'inverse du vidage", () => {
      const rapport = corps("austrittGesperrteMelden");
      expect(rapport).toMatch(/for\s*\(const \w+ of/);
      expect(rapport).toContain("logEreignis({");
      expect(rapport).toContain('domaene:"plan"');
      expect(rapport).toMatch(/aktion:"aus_schicht_behalten"/);
    });
    it("et la ligne nomme la case : sa semaine, son Kasten, son jour, sa Baustelle", () => {
      const rapport = corps("austrittGesperrteMelden");
      for (const champ of ["woche:", "block:", "tag:", "datum:", "baustelle:", "funktion:"]) {
        expect(rapport, `la trace doit porter ${champ}`).toContain(champ);
      }
    });
    it("rien à dire ne dit rien : un rapport à zéro n'est pas du bruit", () => {
      expect(corps("austrittGesperrteMelden")).toMatch(/if\(!\w+\.length\)return;/);
    });
  });

  // ---------------------------------------------------------- ⑤
  describe("⑤ LE DÉPART RESTE ENREGISTRABLE — c'est un fait de personne", () => {
    it("le retrait de la fiche passe toujours par la règle, sans condition de mois", () => {
      const del = maDel();
      expect(del).toMatch(/mitarbeiterSchreiben\(frisch=>\{[\s\S]*?return mitarbeiterEntfernen\(frisch,fi,stichtag\);/);
      // aucune garde de mois ne s'interpose entre la boîte et l'écriture
      const ecriture = del.indexOf("mitarbeiterSchreiben(");
      const apres = del.slice(del.indexOf('titel:tt("Mitarbeiter entfernen?")'), ecriture);
      expect(apres).not.toContain("austrittMonatGesperrt");
      expect(apres).not.toContain("monatsSperrSatz");
    });
  });

  // ---------------------------------------------------------- ⑥
  describe("⑥ on AJOUTE, on ne remplace pas", () => {
    it("la boîte garde son mot à taper et son irréversibilité", () => {
      const del = maDel();
      expect(del).toMatch(/wort:tt\("LÖSCHEN"\)/);
      expect(del).toContain("unwiderruflich");
    });
    it("le vidage lui-même est toujours là, par la porte pure", () => {
      const del = maDel();
      expect(del).toContain("austrittZelleLeeren(w,e)");
      expect(del).toMatch(/for\(const e of planFolgen\.entfernen\)/);
      expect(del).toMatch(/aktion:"aus_schicht_entfernt"/);
    });
    it("les deux comptes de la paire S34 restent dits", () => {
      const del = maDel();
      expect(del).toContain('tt("geplante Schicht(en) betroffen")');
      expect(del).toContain('tt("Schichten nicht bestätigt — Lohn vorläufig")');
    });
    it("et aucun mot NEUF n'a été inventé : chaque phrase est déjà traduite", () => {
      // `src/i18n.auto.js` est hors de mon périmètre, et une phrase
      // allemande sans ses cinq traductions est un demi-écran. Le rapport
      // ne compose donc QUE des unités déjà traduites — même règle que la
      // boîte du Wochenplan s'est donnée le 04.09 (« on réutilise un motif
      // traduit au lieu d'en inventer un »).
      const TABLE = fs.readFileSync(path.resolve(process.cwd(), "src/i18n.auto.js"), "utf8");
      const rapport = corps("austrittGesperrteMelden");
      const phrases = [...rapport.matchAll(/tt\("([^"]+)"\)/g)].map((m) => m[1]);
      for (const ph of phrases) {
        expect(TABLE, `phrase non traduite : ${ph}`).toContain(`"${ph}":`);
      }
      // et le motif ne se réécrit pas ici : il vient de sa maison unique
      expect(rapport).not.toContain(WOCHENPLAN_SATZ);
    });
  });

  // ---------------------------------------------------------- ⑦
  describe("⑦ et le banc voisin reste vrai — la fenêtre de 900 signes", () => {
    it("`unwiderruflich` reste à portée de l'ancre d'`agenten-bauD`", () => {
      const anker = APP.indexOf('titel:tt("Mitarbeiter entfernen?")');
      expect(anker).toBeGreaterThan(-1);
      const ecart = APP.indexOf("unwiderruflich", anker) - anker;
      expect(ecart).toBeGreaterThan(0);
      expect(ecart, "ce geste ne doit pas pousser le mot hors de la fenêtre").toBeLessThan(900);
    });
  });
});
