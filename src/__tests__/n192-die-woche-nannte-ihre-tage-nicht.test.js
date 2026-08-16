// ============================================================
//  16.08 · TEST 27 · DÉFAUT n°192 — « TOUTE LA SEMAINE » NE DISAIT PAS
//  QUELS JOURS ELLE AVAIT SIGNÉS.
//
//  Le TEST 27, mot pour mot : « Confirme la semaine entière d'un coup. Chaque
//  jour est traité **individuellement dans le Verlauf** ; les jours
//  inconfirmables sont nommés. »
//
//  Joué en production, vue MA de `T4-MA-STORNO`, semaine **KW 53 ·
//  28.12-03.01.27** — deux Schichten futures et non confirmées :
//
//      « 2 Schichten warten auf deine Antwort »  [✓✓ Ganze Woche bestätigen]
//      30 Mi  P-TEST22-JAHRESWECHSEL  07:00-15:00  NICHT BESTÄTIGT · offen
//      01 Fr  P-TEST22-JAHRESWECHSEL  07:00-15:00  NICHT BESTÄTIGT · offen
//
//  UN clic : les deux jours passent à « ✓ bestätigt ». Puis le Verlauf —
//  et la preuve tient dans un compteur :
//
//      AVANT : 381 EINTRÄGE      APRÈS : 382 EINTRÄGE      (+1 pour DEUX jours)
//
//      🟢 Bestätigung · woche bestaetigt · 16.08.2026, 15:39
//         👤 T4-MA-STORNO · — → bestaetigt
//         tag: 28.12-03.01.27 · name: T4-MA-STORNO
//
//  Ni `schichtKey`, ni date, ni jour. Deux lignes plus bas, une confirmation
//  par la CARTE montre pourtant « schichtKey: b2:t3:p0 » : l'app SAIT nommer
//  une Schicht, elle ne le faisait pas ici. Si chaque jour était traité
//  individuellement, le compteur serait passé de 381 à 383.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit. `wocheBestaetigen`
//  (`bestaetigung/repository.js`) marque chaque Schicht individuellement dans
//  l'ÉTAT, puis écrit `details:{anzahl, schichten:[schichtKey…]}` sous un
//  commentaire qui dit mot pour mot « CE QUE LE CLIC A COUVERT, écrit noir sur
//  blanc ». Côté écran, `betroffenText` ne lit que `geloescht`, `kaesten`,
//  `bereiche`, `dateien` — jamais `schichten`. La liste était produite,
//  complète, et jamais montrée : **le dixième défaut d'adressage** de cette
//  campagne (n°177, 180, 182, 183, 185, 186, 188, 189, 190).
//
//  Et c'est le même geste qu'au n°129, dont ce correctif est la sœur : là,
//  `details.geloescht` portait les noms des objets détruits et personne ne les
//  lisait ; son commentaire dit « cette fonction est ce qui manquait pour les
//  lire ». Il en manquait une seconde.
//
//  DÉCISION — on ne touche NI au repository (l'entrée reste unique, ce que le
//  Wortlaut n'interdit pas : il exige que chaque jour soit *traité
//  individuellement*, pas qu'il y ait N lignes), NI au format du journal, qui
//  est append-only. On LIT ce qui y est déjà écrit. Les jours s'affichent par
//  leur nom — un humain lit « Mittwoch », pas « b2:t3:p0 ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { gedeckteTage } from "../lib/verlauf.js";
import { DAYS } from "../lib/dates.js";

const VUE = readFileSync(new URL("../modules/verlauf/components/VerlaufView.jsx",
  import.meta.url), "utf8");
const REPO = readFileSync(new URL("../modules/bestaetigung/repository.js",
  import.meta.url), "utf8");
const jour = (i) => DAYS[i];

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : la lecture des jours couverts, seule.
// ------------------------------------------------------------
describe("n°192 · UNIT — nommer les jours d'une confirmation de semaine", () => {
  it("① ⭐ le cas mesuré : deux Schichten, deux jours nommés", () => {
    // `b0:t2:p0` = mercredi, `b0:t4:p0` = vendredi — les deux jours de KW 53.
    const g = gedeckteTage({ anzahl: 2, schichten: ["b0:t2:p0", "b0:t4:p0"] }, jour);
    expect(g.tage).toEqual(["Mittwoch", "Freitag"]);
    expect(g.anzahl).toBe(2);
  });

  it("② ⭐ le défaut d'origine, REJOUÉ : sans lecteur, l'entrée ne dit rien", () => {
    // Ce que l'écran montrait : `ref` seul — tag + name, aucun jour.
    const ref = { tag: "28.12-03.01.27", name: "T4-MA-STORNO" };
    expect(Object.keys(ref)).not.toContain("schichten");
    expect(gedeckteTage(ref, jour), "un `ref` ne porte aucun jour").toBe(null);
  });

  it("③ l'ordre d'écriture est conservé — le lundi avant le vendredi", () => {
    const g = gedeckteTage({ schichten: ["b1:t0:p0", "b1:t4:p1"] }, jour);
    expect(g.tage).toEqual(["Montag", "Freitag"]);
  });

  it("④ deux Schichten le MÊME jour ne nomment ce jour qu'une fois, "
    + "mais le compte reste juste", () => {
    const g = gedeckteTage({ anzahl: 2, schichten: ["b0:t2:p0", "b1:t2:p0"] }, jour);
    expect(g.tage, "un seul nom").toEqual(["Mittwoch"]);
    expect(g.anzahl, "deux Schichten tout de même").toBe(2);
  });

  it("⑤ une clé illisible tombe sur elle-même, jamais sur une exception", () => {
    // Le journal est append-only : il contiendra toujours ce que d'anciennes
    // versions y ont écrit.
    const g = gedeckteTage({ schichten: ["kaputt", "b0:t3:p0"] }, jour);
    expect(g.tage).toEqual(["kaputt", "Donnerstag"]);
  });

  it("⑥ rien à nommer → null, et jamais une levée", () => {
    for (const d of [null, undefined, {}, "texte", 42, { schichten: [] },
      { schichten: "pas un tableau" }, { schichten: [null, "", 7] }])
      expect(gedeckteTage(d, jour), `entrée : ${JSON.stringify(d)}`).toBe(null);
  });

  it("⑦ `anzahl` absent ou absurde retombe sur le nombre de clés", () => {
    for (const a of [undefined, 0, -3, "x", NaN])
      expect(gedeckteTage({ anzahl: a, schichten: ["b0:t1:p0"] }, jour).anzahl).toBe(1);
  });

  it("⑧ un jour hors 0..6 n'est pas inventé — la clé brute reste", () => {
    expect(gedeckteTage({ schichten: ["b0:t9:p0"] }, jour).tage).toEqual(["b0:t9:p0"]);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : l'émetteur réel, et l'écran qui le lit.
//  Sens 1 (repository → lecture) : le payload que `wocheBestaetigen` écrit
//    VRAIMENT — relu dans son source, pas inventé — doit être lisible.
//  Sens 2 (lecture → écran) : la vue doit appeler ce lecteur là où elle
//    affiche déjà sa sœur `betroffenText`, sinon la valeur reste muette.
// ------------------------------------------------------------
describe("n°192 · KETTE — du repository jusqu'à la ligne du journal", () => {
  it("⑨ ⭐ le repository écrit bien `anzahl` + `schichten` — relu dans SON source", () => {
    // Le piège du n°187 : fabriquer un payload de sa propre invention. On lit
    // donc la forme chez l'émetteur.
    expect(REPO).toMatch(/aktion:\s*"woche_bestaetigt"/);
    expect(REPO).toMatch(/details:\s*\{\s*anzahl:\s*faellige\.length/);
    expect(REPO).toMatch(/schichten:\s*faellige\.map\(\(f\)\s*=>\s*f\.schichtKey\)/);
  });

  it("⑩ ⭐ et il marque CHAQUE Schicht individuellement dans l'état — "
    + "le défaut n'était jamais dans le traitement, seulement dans le récit", () => {
    expect(REPO).toMatch(/schichten\[f\.schichtKey\]\s*=\s*\{\s*st:\s*"bestaetigt"/);
  });

  it("⑪ ⭐ la vue lit ce que le repository écrit, à côté de sa sœur du n°129", () => {
    expect(VUE).toMatch(/import \{ verlaufListe, verlaufArchiv, gedeckteTage \}/);
    expect(VUE).toMatch(/\{betroffenText\(e\.details\)\}/);
    expect(VUE).toMatch(/\{gedeckteSchichtenText\(e\.details\)\}/);
  });

  it("⑫ ⭐ les jours sont TRADUITS pour l'écran — pas des index nus", () => {
    // La vue passe `(i) => tt(DAYS[i])` ; la logique, elle, ne connaît pas i18n.
    expect(VUE).toMatch(/gedeckteTage\(details,\s*\(i\)\s*=>\s*tt\(DAYS\[i\]\)\)/);
    // et sans traducteur, la fonction reste utilisable et ne ment pas
    expect(gedeckteTage({ schichten: ["b0:t2:p0"] }).tage).toEqual(["2"]);
  });

  it("⑬ ⭐ une entrée d'UNE SEULE Schicht (confirmée par la carte) reste "
    + "inchangée — on n'a pas bavardé sur ce qui parlait déjà", () => {
    // Le Verlauf montre déjà « schichtKey: b2:t3:p0 » pour ces entrées-là :
    // elles n'ont pas de `details.schichten`, donc rien de neuf ne s'affiche.
    expect(gedeckteTage({ tag: "17.08-23.08.26", schichtKey: "b2:t3:p0" }, jour)).toBe(null);
  });

  it("⑭ ⭐ une suppression garde SA ligne à elle — les deux sœurs ne se "
    + "marchent pas dessus", () => {
    // `betroffenText` lit `geloescht/kaesten/bereiche/dateien` ; le nouveau
    // lecteur ne doit rien renvoyer sur ce payload-là.
    expect(gedeckteTage({ geloescht: ["T5-BAU-DELETE"], kaesten: 1 }, jour)).toBe(null);
  });
});
