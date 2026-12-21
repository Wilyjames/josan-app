// ============================================================
//  21.08.2026 · DÉFAUT n°320 — SON PROPRE PLAN DISPARAISSAIT DE SON ÉCRAN.
//
//  ORIGINE : RETEST-QUEUE l.188, ouverte le 21.08 en clôturant la l.186. La
//  ligne demandait une MESURE, pas une correction : « Kraftstoff garde-t-il
//  sa propre réponse à *est-ce le même homme ?* ». La mesure a répondu — et
//  a trouvé DEUX AUTRES SITES au passage, dans `lib/woche.js`, sur le chemin
//  le plus visible de l'application : l'écran du salarié.
//
//  ────────────────────────────────────────────────────────────
//  LE FAIT, MESURÉ EN PRODUCTION AVANT TOUT CORRECTIF
//  ────────────────────────────────────────────────────────────
//  Chunk `index-DagRsHRv.js`, `T14-MA-B` (id `3r9br6e`), une seule chose
//  changée par l'écran Stammdaten : UNE ESPACE FINALE dans son nom canonique.
//  Le plan, lui, n'a pas bougé d'un caractère.
//
//                              AVANT              APRÈS L'ESPACE
//      KW 34  compteur ....... 3 Einsätze·15:00 h  0 Einsätze · 0:00 h
//      KW 34  NÄCHSTE SCHICHT  P-TEST48-ZUSCHLAG   (bloc absent)
//      KW 34  Freie Tage ..... 4 (Mo Di Fr Sa)     7 (Mo → So)
//      KW 34  cartes du jour . 3 (19, 20, 23)      0
//      KW 35  ABWESEND ....... 2 (Mo 24, Fr 28)    0
//      KW 35  KRANK .......... 3 (Di 25 → Do 27)   0
//      KW 35  Freie Tage ..... 2 (Sa, So)          7 (Mo → So)
//
//  Et l'écran ne dit RIEN. Il écrit même, en toutes lettres : « Diese Woche
//  hast du keine Einsätze — genieß die freie Zeit. 🌿 » à un homme qui a
//  trois Schichten au plan, et il efface un Urlaub ET une Krankmeldung
//  APPROUVÉS que la Verwaltung, elle, continue d'afficher.
//
//  ────────────────────────────────────────────────────────────
//  DEUX SITES, UNE SEULE QUESTION
//  ────────────────────────────────────────────────────────────
//  ① `nextShifts` (l.630) comparait `e.name === name`, À L'OCTET PRÈS.
//     `e.name` vient de la CELLULE DU PLAN — champ libre à datalist
//     (`App.jsx` l.3618, `input list="k2-manames"`) — et `weekEinsaetze`
//     (l.247) le `clean` DÉJÀ ; `name` vient des Stammdaten et arrive BRUT.
//     L'asymétrie est exactement celle du n°319. Trois lecteurs, tous
//     l'écran du salarié lui-même : la liste de ses prochaines Schichten
//     (`App.jsx` l.8688), le bloc « NÄCHSTE SCHICHT » (l.9027) et `buildICS`
//     — le calendrier qu'il charge sur son téléphone (l.9083).
//
//  ② `buildAbsences`/`isAbsent` (l.536-541) bâtissaient la clé sur des noms
//     BRUTS des DEUX côtés : `${a.name}|<jour>` au dépôt (le nom porté par
//     l'ANTRAG), `${name}|<jour>` à la question (celui de la CELLULE ou des
//     Stammdaten). Trois saisies libres pour un seul homme. Conséquences de
//     sécurité : l'avertissement « X ist krankgemeldet — aber eingeplant »
//     ne se déclenche pas, et un Sakra malade recompte comme présent — le
//     n°341 avait branché la question, c'est la CLÉ qui la faisait mentir.
//
//  FAMILLE (i) — une porte de trop : la comparaison est plus stricte que le
//  fait ne l'exige. Et la convention EXISTAIT : `einsaetzeImZeitraum`
//  (l.389), 240 lignes plus haut, DANS CE FICHIER, sur CETTE donnée,
//  répondait déjà `clean` des deux côtés. Ces sites ne la lisaient pas.
//
//  Invariants : IDENTITY (un homme, une identité d'un module à l'autre),
//  SINGLE_SOURCE (un fait, une autorité) et TIME (des heures planifiées qui
//  cessent d'être visibles par celui qui doit les faire).
//
//  ────────────────────────────────────────────────────────────
//  CE QUE CE CORRECTIF NE FAIT PAS, ET IL FAUT LE LIRE
//  ────────────────────────────────────────────────────────────
//  `gleicherName` est `clean` des deux côtés — donc SENSIBLE À LA CASSE. Une
//  majuscule différente tapée au plan continue d'effacer l'homme ici.
//  L'élargir inventerait une règle métier : c'est la question `Q15`, ouverte
//  à Proprietaire, et `modules/kraftstoff/hooks.js` l.195 y répond déjà
//  autrement (`toLowerCase`). Ce site-là NE BOUGE PAS, et ce banc VÉRIFIE
//  qu'il ne bouge pas et que son gel reste documenté (⑯ ⑰).
//
//  CE QUE CE BANC PROUVE :
//   · ÉTAGE UNIT   — la règle par la surface exportée, ROUGE-AVANT reproduit
//                    (l'ancien prédicat DOIT échouer là où le neuf réussit)
//                    et LIMITE de la correction assertée (la casse reste).
//   · ÉTAGE KETTE  — les VRAIS modules voisins : `einsatzsteuerung` (qui dit
//                    QUI occupe une cellule du plan) en amont ET en aval,
//                    `abwesenheit` (qui liste les absences approuvées pour
//                    la Verwaltung) en amont ET en aval.
//   · ÉTAGE SOURCE — plus aucune égalité stricte de nom dans `woche.js`, et
//                    le recensement des définitions LOCALES — le trou même
//                    par lequel le n°319 avait laissé passer un sixième site.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { emptyBlock, nextShifts, buildAbsences, isAbsent, allEinsaetze,
  einsaetzeImZeitraum, buildICS } from "../woche.js";
import { gleicherName } from "../format.js";
// Les VRAIS modules voisins — étage KETTE.
//  · `einsatzsteuerung` est l'autorité de l'app pour « qui occupe cette
//    cellule du plan ? » (elle a servi la mesure ③ de la Q15) ;
//  · `abwesenheit` est le module qui liste les absences APPROUVÉES à la
//    Verwaltung — il lit les MÊMES Anträge que `buildAbsences`.
import { maSuchen } from "../../modules/einsatzsteuerung/logic.js";
import { abwesenheitsListe, heuteAbwesend } from "../../modules/abwesenheit/logic.js";

// ------------------------------------------------------------
//  LE SUJET, TEL QU'IL EST EN PRODUCTION
// ------------------------------------------------------------
const ZELLE = "T14-MA-B";        // ce qui est écrit dans la cellule du plan
const KANON = "T14-MA-B ";       // ce que portent les Stammdaten — UNE espace
const MI = 2, DO = 3, SO = 6;
const MONTAG = new Date(2026, 7, 17);              // KW 34 · 17.08.2026
// Deux instants, et le choix compte : `nextShifts` ne rend que ce qui est
// ENCORE À VENIR. Au lundi matin les trois journées le sont ; au vendredi
// midi — l'instant exact de la mesure en production — il n'en reste qu'une,
// et c'est précisément le bloc « NÄCHSTE SCHICHT » qui avait disparu.
const MONTAG_FRUEH = new Date(2026, 7, 17, 6, 0, 0);
const JETZT = new Date(2026, 7, 21, 12, 0, 0);     // vendredi 21.08, midi

const SD = { mitarbeiter: [
  { id: "3r9br6e", name: KANON },
  { id: "qj97n7h", name: "T14-MA-C" },
] };

const mkPers = (name, tage) => {
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  tage.forEach((d) => { perDay[d] = { funktion: "100 SI", gemeldet: name, abgerechnet: "", auto: "" }; });
  return { perDay };
};

/** La semaine réelle : trois journées planifiées sous le nom de la CELLULE. */
function mkWoche(zellName = ZELLE) {
  const b = emptyBlock();
  [MI, DO].forEach((d) => {
    b.titles[d] = "P-TEST17-STORNO";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz" };
  });
  b.titles[SO] = "P-TEST48-ZUSCHLAG";
  b.days[SO] = { ...b.days[SO], uhrzeit: "18:00-02:00", kunde: "DB Netz" };
  b.pers = [mkPers(zellName, [MI, DO, SO])];
  return { tag: "17.08-23.08.26", monday: MONTAG.toISOString(), blocks: [b] };
}

const mkData = (zellName = ZELLE) => ({ weeks: [mkWoche(zellName)], stammdaten: SD });

/** Les deux Anträge APPROUVÉS que porte le sujet en production. */
const ANTRAEGE = [
  { id: "a1", name: ZELLE, typ: "urlaub", status: "genehmigt", von: "2026-08-24", bis: "2026-08-28" },
  { id: "a2", name: ZELLE, typ: "krank", status: "genehmigt", von: "2026-08-25", bis: "2026-08-27" },
];

// L'ANCIEN prédicat, reproduit ici et NULLE PART AILLEURS : c'est le
// rouge-avant. Le banc exige qu'il ÉCHOUE là où le neuf réussit.
const altGleich = (a, b) => a === b;
const altKey = (name, iso) => `${name}|${iso}`;

// ============================================================
//  ÉTAGE UNIT ① — `nextShifts` : le plan du salarié
// ============================================================
describe("n°320 · UNIT — le plan du salarié ne dépend plus d'une espace", () => {
  it("① le sol : nom identique des deux côtés, ses TROIS Schichten sont là", () => {
    const s = nextShifts(mkData(), ZELLE, MONTAG_FRUEH);
    expect(s).toHaveLength(3);
    expect(s.map((e) => e.baustelle))
      .toEqual(["P-TEST17-STORNO", "P-TEST17-STORNO", "P-TEST48-ZUSCHLAG"]);
    // …et à l'instant de la mesure en production, la seule encore à venir
    // est celle que l'écran nommait « NÄCHSTE SCHICHT ».
    const s2 = nextShifts(mkData(), ZELLE, JETZT);
    expect(s2).toHaveLength(1);
    expect(s2[0].baustelle).toBe("P-TEST48-ZUSCHLAG");
  });

  it("② LE DÉFAUT, REPRODUIT : l'ancien prédicat efface les trois", () => {
    const E = allEinsaetze(mkData());
    expect(E, "la donnée EXISTE — c'est la comparaison qui la refuse").toHaveLength(3);
    expect(E.filter((e) => altGleich(e.name, KANON)),
      "à l'octet près : plus une seule Schicht").toHaveLength(0);
    expect(E.filter((e) => gleicherName(e.name, KANON)),
      "la même donnée, la bonne question").toHaveLength(3);
  });

  it("③ LE CORRECTIF : le nom canonique porte l'espace, il voit tout de même son plan", () => {
    const s = nextShifts(mkData(), KANON, MONTAG_FRUEH);
    expect(s, "0 Einsätze mesuré en production avant le correctif").toHaveLength(3);
    // La NÄCHSTE SCHICHT mesurée en production : dimanche 23.08 à 18:00.
    const naechste = nextShifts(mkData(), KANON, JETZT);
    expect(naechste, "le bloc « NÄCHSTE SCHICHT » avait disparu").toHaveLength(1);
    expect(naechste[0].baustelle).toBe("P-TEST48-ZUSCHLAG");
    expect(naechste[0].uhrzeit).toBe("18:00-02:00");
  });

  it("④ …et l'espace de l'autre côté (la CELLULE) est traitée pareil", () => {
    const s = nextShifts(mkData(" T14-MA-B"), ZELLE, MONTAG_FRUEH);
    expect(s, "le sens de la divergence ne change pas la réponse").toHaveLength(3);
  });

  it("⑤ L'ANCIENNE LIMITE EST TOMBÉE : la casse ne sépare plus (n°345, Wortlaut 169)", () => {
    // Ce cas assertait la limite « Q15 n'est pas tranchée ». Elle l'est,
    // le 26.08, branche (a) : le salarié retrouve ses Schichten quelle
    // que soit la casse saisie.
    expect(nextShifts(mkData(), "t14-ma-b", MONTAG_FRUEH),
      "la casse ne cache plus son plan").toHaveLength(3);
    expect(gleicherName("Hans Müller", "hans müller"), "169 : même homme").toBe(true);
    expect(gleicherName("Hans  Müller", " Hans Müller ")).toBe(true);
  });

  it("⑥ contre-épreuve NÉGATIVE : un autre homme ne récupère rien", () => {
    expect(nextShifts(mkData(), "T14-MA-C", MONTAG_FRUEH)).toHaveLength(0);
    expect(nextShifts(mkData(), "", MONTAG_FRUEH), "un nom vide ne prend pas tout").toHaveLength(0);
  });

  it("⑦ le calendrier du téléphone suit — `buildICS` naît de `nextShifts`", () => {
    // Signature réelle : `buildICS(name, data, hinweise)`. Le nom qui entre
    // ici est celui des Stammdaten — donc celui qui portait l'espace.
    const ics = buildICS(KANON, mkData(), {});
    expect(ics, "un .ics VIDE : le rendez-vous n'existait plus sur son téléphone")
      .toContain("P-TEST48-ZUSCHLAG");
    expect((ics.match(/BEGIN:VEVENT/g) || []).length,
      "trois Schichten, trois événements").toBe(3);
    // n°345 : la casse ne vide plus le calendrier — même fichier, même homme.
    const gleich = buildICS("t14-ma-b", mkData(), {});
    expect((gleich.match(/BEGIN:VEVENT/g) || []).length, "169 : mêmes trois événements").toBe(3);
  });

  it("⑧ `einsaetzeImZeitraum` répondait DÉJÀ juste — aucune régression sur lui", () => {
    const E = einsaetzeImZeitraum(mkData(), KANON, "2026-08-17", "2026-08-23");
    expect(E, "la convention existait dans ce fichier même").toHaveLength(3);
  });
});

// ============================================================
//  ÉTAGE UNIT ② — `buildAbsences` / `isAbsent` : ses congés
// ============================================================
describe("n°320 · UNIT — un congé approuvé ne se perd plus sur une espace", () => {
  const abs = buildAbsences(ANTRAEGE);
  const j = (iso) => new Date(`${iso}T12:00:00`);

  it("⑨ le sol : le même nom des deux côtés, l'absence est là", () => {
    expect(isAbsent(abs, ZELLE, j("2026-08-24"))).toBe("Abwesend");
    expect(isAbsent(abs, ZELLE, j("2026-08-26"))).toBe("Krank");
  });

  it("⑩ LE DÉFAUT, REPRODUIT : l'ancienne clé ne retrouve rien", () => {
    expect(abs.get(altKey(KANON, "2026-08-24")),
      "clé brute contre clé brute : deux hommes").toBeUndefined();
    expect(isAbsent(abs, KANON, j("2026-08-24")),
      "LE CORRECTIF : le même homme").toBe("Abwesend");
    expect(isAbsent(abs, KANON, j("2026-08-26"))).toBe("Krank");
  });

  it("⑪ l'espace du côté de l'ANTRAG est traitée pareil (les deux bouts de la clé)", () => {
    const a2 = buildAbsences([{ ...ANTRAEGE[0], name: "  T14-MA-B  " }]);
    expect(isAbsent(a2, ZELLE, j("2026-08-25"))).toBe("Abwesend");
    expect(isAbsent(a2, KANON, j("2026-08-25"))).toBe("Abwesend");
  });

  it("⑫ LA LIMITE : la casse ne distingue pas deux hommes — Wortlaut 169 (n°345 ; l-woche 4, 11.11.2026), un autre nom reste un autre homme", () => {
    // Avant le 11.11 ce banc figeait « la casse reste distincte ici aussi » ; 169 tranche l'inverse
    // (« la casse ne distingue JAMAIS deux personnes ») et ⑦ de ce banc l'applique déjà au calendrier.
    expect(isAbsent(abs, "t14-ma-b", j("2026-08-24"))).toBe("Abwesend");
    expect(isAbsent(abs, "t14-ma-c", j("2026-08-24"))).toBeUndefined();
  });

  it("⑬ aucune régression : hors période, autre homme, sans date → rien", () => {
    expect(isAbsent(abs, ZELLE, j("2026-08-31")), "après le congé").toBeUndefined();
    expect(isAbsent(abs, ZELLE, j("2026-08-21")), "avant le congé").toBeUndefined();
    expect(isAbsent(abs, "T14-MA-C", j("2026-08-24"))).toBeUndefined();
    expect(isAbsent(abs, ZELLE, null), "sans date, aucune réponse").toBe(null);
  });

  it("⑭ un Antrag NON approuvé ne retire toujours personne", () => {
    const a3 = buildAbsences([{ ...ANTRAEGE[0], status: "beantragt" }]);
    expect(isAbsent(a3, KANON, j("2026-08-25"))).toBeUndefined();
  });
});

// ============================================================
//  ÉTAGE KETTE — LES VRAIS MODULES VOISINS, DANS LES DEUX SENS
// ============================================================
describe("n°320 · KETTE — le plan, l'homme et ses congés sont le même homme", () => {
  it("⑮ AMONT einsatzsteuerung → woche : l'homme que le PLAN désigne reçoit son plan", () => {
    // `maSuchen` est l'autorité de l'app pour « qui occupe cette cellule ? ».
    // Elle part du nom écrit AU PLAN et rend l'homme des Stammdaten.
    const treffer = maSuchen(SD, ZELLE);
    expect(treffer, "le module du plan reconnaît l'homme").toHaveLength(1);
    expect(treffer[0].id).toBe("3r9br6e");
    // Ce que ce module rend, l'écran du salarié le reçoit tel quel (App.jsx
    // l.1543 `onPick(m.name)`) : c'est le nom CANONIQUE, avec son espace.
    expect(nextShifts(mkData(), treffer[0].name, MONTAG_FRUEH),
      "un module disait « c'est lui », l'autre disait « il n'a rien »").toHaveLength(3);
  });

  it("⑯ AVAL woche → einsatzsteuerung : le nom porté par l'Einsatz redésigne LE MÊME homme", () => {
    const e = allEinsaetze(mkData())[0];
    const treffer = maSuchen(SD, e.name);
    expect(treffer, "une seule identité d'un module à l'autre").toHaveLength(1);
    expect(treffer[0].id).toBe("3r9br6e");
  });

  it("⑰ AMONT abwesenheit → woche : ce que la Verwaltung AFFICHE, le plan le sait aussi", () => {
    // Le VRAI module qui liste les absences approuvées. Il ne compare aucun
    // nom : il PORTE celui de l'Antrag. La Verwaltung voit donc l'absence…
    const liste = abwesenheitsListe({ antraege: ANTRAEGE, verf: {}, mitarbeiter: SD.mitarbeiter,
      heute: "2026-08-26" });
    expect(liste.urlaub).toHaveLength(1);
    expect(liste.krank).toHaveLength(1);
    expect(liste.urlaub[0].name).toBe(ZELLE);
    expect(liste.krank[0].art).toBe("Krank");
    // Le bandeau « qui manque aujourd'hui » le nomme (il ne retient qu'un
    // motif par personne — ici l'Urlaub, qui vient en tête).
    expect(heuteAbwesend(liste).map((x) => x.name),
      "la Verwaltung le voit absent le 26.08").toContain(ZELLE);
    // …et le plan, interrogé avec le nom CANONIQUE du même homme, doit la
    // voir aussi. Avant le correctif : la Verwaltung disait « Krank », son
    // écran disait « genieß die freie Zeit ». Un fait, deux réponses.
    const abs = buildAbsences(ANTRAEGE);
    expect(isAbsent(abs, KANON, new Date("2026-08-26T12:00:00"))).toBe("Krank");
  });

  it("⑱ AVAL woche → abwesenheit : les DEUX modules nomment le même sujet", () => {
    const liste = abwesenheitsListe({ antraege: ANTRAEGE, verf: {}, mitarbeiter: SD.mitarbeiter,
      heute: "2026-08-26" });
    // Le nom que la Verwaltung affiche, rendu au module du plan, désigne
    // l'homme des Stammdaten — et son plan lui revient.
    const treffer = maSuchen(SD, liste.krank[0].name);
    expect(treffer).toHaveLength(1);
    expect(treffer[0].id).toBe("3r9br6e");
    expect(nextShifts(mkData(), treffer[0].name, MONTAG_FRUEH)).toHaveLength(3);
  });
});

// ============================================================
//  ÉTAGE SOURCE — LA FAMILLE EST REFERMÉE, ET LE GEL EST TENU
// ============================================================
describe("n°320 · SOURCE — plus d'égalité stricte, et les définitions LOCALES recensées", () => {
  const WOCHE = readFileSync(new URL("../woche.js", import.meta.url), "utf8");
  const HOOKS = readFileSync(new URL("../../modules/kraftstoff/hooks.js", import.meta.url), "utf8");
  // Les commentaires de ce fichier CITENT l'ancien code pour l'expliquer —
  // c'est voulu, et cela ne doit pas faire passer le garde pour rouge. Le
  // garde ne lit donc que le CODE.
  const nurCode = (src) => src.split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
  const WOCHE_CODE = nurCode(WOCHE);

  it("⑲ `woche.js` ne compare plus aucun nom à l'octet près", () => {
    expect(WOCHE_CODE, "`nextShifts` — le plan du salarié").not.toMatch(/e\.name\s*===\s*name/);
    expect(WOCHE_CODE, "la clé d'absence part du nom BRUT").not.toMatch(/\$\{a\.name\}\|/);
    expect(WOCHE_CODE, "…et la question aussi").not.toMatch(/\$\{name\}\|\$\{isoDay/);
    // Une seule clé, UNE fois définie et lue aux DEUX bouts — le dépôt et la
    // question. C'est cela qui empêche les deux côtés de re-diverger.
    expect(WOCHE_CODE, "la clé est nommée une fois").toMatch(/const\s+absKey\s*=/);
    expect((WOCHE_CODE.match(/absKey\(/g) || []).length,
      "…et lue au dépôt ET à la question").toBe(2);
  });

  it("⑳ les trois sites de ce fichier lisent la MÊME autorité", () => {
    expect(WOCHE).toMatch(/import \{[^}]*gleicherName[^}]*\} from "\.\/format\.js"/);
    expect(WOCHE).toMatch(/gleicherName\(e\.name,\s*name\)/);   // nextShifts
    expect(WOCHE).toMatch(/gleicherName\(x\.name,\s*n\)/);      // einsaetzeImZeitraum
  });

  it("㉑ LE TROU DU n°319, REFERMÉ : les définitions LOCALES sont recensées", () => {
    // Le banc du n°319 épinglait `export const gleicherName` → longueur 1.
    // Exact, et AVEUGLE à un homonyme non exporté : c'est par là que le
    // sixième site est passé. Ici on recense toute DÉCLARATION du nom.
    const alle = [...WOCHE_CODE.matchAll(/(?:const|let|function)\s+gleicherName\s*[=(]/g)];
    expect(alle, "aucune définition locale dans woche.js — il lit l'autorité").toHaveLength(0);
    const lokal = [...nurCode(HOOKS).matchAll(/const\s+gleicherName\s*=/g)];
    // n°345 : le gel Q15 est levé, la définition locale a disparu — le
    // module lit l'autorité, et ce recensement doit rester à ZÉRO.
    expect(lokal, "plus aucune définition locale : l'autorité est seule").toHaveLength(0);
  });

  it("㉒ LA FAMILLE, REFERMÉE SUR SES DIX-NEUF SITES — c'est L'ÉCRAN qui l'a élargie", () => {
    // Le premier correctif n'en voyait que deux. Déployé, rejoué en
    // production : « NÄCHSTE SCHICHT » revenait et la SEMAINE restait vide.
    // Le balayage structurel a alors rendu huit sites de plus, dont deux qui
    // touchent l'argent (`maByName` → matricule et droit aux Zuschläge, et
    // le bulletin de paie). Chacun compare un nom de CELLULE (déjà `clean`é
    // par `weekEinsaetze`) à un nom des STAMMDATEN (brut).
    const SITES = [
      ["../../legacy/App.jsx", 6],                                  // MaPlan, MaStunden, Lohnabrechnung, deep-link, MaAnträge, Quartal
      ["../lohn.js", 1],                                            // maByName — matricule + Zuschläge
      ["../planNachricht.js", 2],                                   // le message du téléphone
      ["../../modules/ln/logic.js", 6],                             // qui répond du Leistungsnachweis
      ["../../modules/chat/logic.js", 1],                           // quels fils de Schicht il voit
      ["../schichtKern.js", 1],                                     // gehoertZu — déplacée de modules/bestaetigung/logic.js par 7c42b5186aa (L9, 21.12), réexportée là-bas
      ["../../modules/bestaetigung/repository.js", 1],
      ["../../modules/bestaetigung/components/UnbestaetigtBoard.jsx", 1],
    ];
    for (const [rel, mindestens] of SITES) {
      const src = nurCode(readFileSync(new URL(rel, import.meta.url), "utf8"));
      expect(src, `${rel} lit l'autorité`).toMatch(/gleicherName/);
      expect((src.match(/gleicherName\(/g) || []).length, `${rel} — sites corrigés`)
        .toBeGreaterThanOrEqual(mindestens);
      // Plus aucune égalité stricte entre un nom d'Einsatz et le nom demandé —
      // ni dans un sens, ni dans l'autre. Le REVERS a été mesuré à l'écran :
      // sous le nom divergent, la ligne « 👥 Mit: » listait l'homme LUI-MÊME
      // parmi ses collègues, parce que l'exclusion `x.name !== name` était
      // elle aussi à l'octet près.
      expect(src, `${rel} — plus d'égalité stricte de nom`)
        .not.toMatch(/\be\.name\s*===\s*name\b/);
      expect(src, `${rel} — ni exclusion stricte`)
        .not.toMatch(/\b[a-z]\.name\s*!==\s*name\b/);
    }
  });

  it("㉓ le gel Q15 est LEVÉ, et le fichier porte la décision (n°345, Wortlaut 169)", () => {
    // L'ancien cas gardait le gel. La décision l'a levé : le fichier doit
    // nommer la loi qui l'a remplacé, et importer l'autorité.
    expect(HOOKS, "la décision est écrite là où vivait le gel").toMatch(/Wortlaut 169|n°345/);
    expect(HOOKS, "le module lit l'autorité").toMatch(/import \{[^}]*gleicherName[^}]*\} from "\.\.\/\.\.\/lib\/format\.js"/);
    const FRAGEN = readFileSync(new URL("../../../docs/TEST-ULTIME/FRAGEN-PROPRIETAIRE.md", import.meta.url), "utf8");
    expect(FRAGEN, "…et la question est TRANCHÉE chez Proprietaire").toMatch(/q15\)a|Wortlaut 169/);
  });
});
