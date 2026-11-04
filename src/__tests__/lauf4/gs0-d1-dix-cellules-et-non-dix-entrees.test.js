// ============================================================
//  LAUF 4 · GS-0 · D1 EST CLOS — ET LA PREUVE QUE « D1 ⑧ ⑨ ⑩ » N'EXISTE PAS.
//
//  POURQUOI CE BANC EXISTE. La coordination a repris ce lot en me demandant
//  d'instruire « D1 ⑧, ⑨, ⑩ — c'est tout ». Ces trois cellules N'EXISTENT PAS,
//  et la confusion est de comptage, pas de mesure : **D1 porte 10 CELLULES, et
//  elles tiennent en 7 ENTRÉES de rendu**, parce que deux entrées en couvrent
//  deux chacune. Compter les entrées fait croire qu'il en manque trois.
//
//  CE QUE CE BANC MESURE, et il ne lit aucun compte écrit en prose :
//   ① les cellules rouges du registre commis, comptées, et rangées par le
//      partage signé (`PARTAGE_S3`) : 49 = D1 10 · D2 10 · D3 28 · 1 orpheline ;
//   ② les 10 cellules de D1, nommées une à une ;
//   ③ chacune des 10 porte un verdict, et le banc qui le tient EXISTE.
//
//  31.10.2026 · FEHLER 73 (K1-F7173) — LE REGISTRE A BOUGÉ, LE BANC LE SUIT,
//  CELLULE PAR CELLULE. Le rejeu des sept jours 12-10 … 12-16 (zweig
//  `fix/urlaubverw-sieben-tage`, sur le code d'aujourd'hui) rend 51 rouges au
//  lieu de 49 (`ERZEUGEN=1` gate-sweep sur le montage avec le Zugkopf
//  4e04d8064, mesure K1-TRAIN-4 #43 6538892724, décomposée par FEHLER-1
//  6539269414). Deux cellules NOUVELLES, aucune ligne de produit :
//   · `planungRepository.praesenzSetzen` | AUDIT (module data → **D1**) : la
//     trace est DIFFÉRÉE depuis R3.5 (ouvrir un Kasten n'est pas le prendre en
//     main) — instruite par son banc, `gs0-d1-ouvrir-un-kasten-…` ; c'est la
//     11e cellule de D1 et le 9e banc ;
//   · `abwesenheitTor.erfassen` | AUDIT (module abwesenheit, **sans lot**) :
//     instruite dans `gs0-la-copie-du-rejeu-…` ⑥, sœur de l'orpheline d'avant.
//  ⑧ ⑨ ⑩ restent inexistants comme ENTRÉES du tableau : la 11e cellule a son
//  banc, pas une entrée numérotée.
//
//  LE COMPTE, POSÉ :
//   · les sept entrées numérotées D1 ①-⑦ portent HUIT cellules, parce que
//     D1 ③ en couvre DEUX — les deux de `kraftstoffRepository.einreichen`
//     (AUDIT et NOTIFICATION), une seule cause (`motiv` contre `grund`), un
//     seul banc ;
//   · le banc d'OUVERTURE du lot en porte DEUX de plus — les deux de
//     `dokumentAblage.korrekturAnfordern` (WRONG ACTOR et LIVE RIGHT REMOVED),
//     instruites avant que la numérotation D1 ne commence.
//  8 + 2 = 10 cellules, tenues par 8 bancs et 7 entrées. Il n'y a pas de ⑧.
//
//  CE BANC NE JUGE AUCUNE PORTE et ne touche à rien : il compte, il nomme, et
//  il vérifie que chaque nom a son banc. **Aucune ligne de produit ne change.**
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { PARTAGE_S3 } from "../../../scripts/v10/lauf4/k12-fail-banc-fuer-m4.mjs";

const REGISTRE = JSON.parse(readFileSync("src/diagnose/gate-sweep.json", "utf8"));
const TABLEAU = "docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/GATE-SWEEP-0.md";
const BANCS = "src/__tests__/lauf4/";

/** Les cellules FAIL du registre commis, rangées par le partage signé. */
const rouges = () => {
  const out = [];
  for (const t of REGISTRE.tore)
    for (const [k, c] of Object.entries(t.kontrollen))
      if (c.banc && c.banc.stand === "FAIL")
        out.push({ porte: t.porte, kontrolle: k, modul: t.modul, lot: PARTAGE_S3[t.modul] || "" });
  return out;
};

//  LES 10 CELLULES DE D1, chacune avec le banc qui porte son verdict. La
//  clause ② vérifie que cette liste EST celle du registre — elle n'est donc
//  pas une seconde vérité, mais la table de correspondance vers les bancs.
const D1 = [
  ["dokumentAblage.papierLnAnlegen", "DOUBLE CLICK",
    "gs0-d1-un-caractere-de-moins-et-l-identifiant-nest-plus-un-identifiant.test.js"],
  ["backup.backupWiederherstellen", "GOOD ACTOR",
    "gs0-d1-le-droit-se-demande-a-la-porte-et-l-adaptateur-ne-le-passe-pas.test.js"],
  ["kraftstoffRepository.einreichen", "AUDIT",
    "gs0-d1-le-motif-sappelle-motiv-et-le-verrou-tuev-veut-un-fahrzeugid.test.js"],
  ["kraftstoffRepository.einreichen", "NOTIFICATION",
    "gs0-d1-le-motif-sappelle-motiv-et-le-verrou-tuev-veut-un-fahrzeugid.test.js"],
  ["planungRepository.writeWeekZusammengefuehrt", "AUDIT",
    "gs0-d1-une-trace-conditionnelle-nest-pas-une-trace-absente.test.js"],
  ["lohnExportRepository.hinterlegen", "IDEMPOTENCE",
    "gs0-d1-une-porte-qui-versionne-na-pas-de-code-pour-l-idempotence.test.js"],
  ["nichtkonformitaetenRepository.erklaerungZurueckziehen", "NOTIFICATION",
    "gs0-d1-la-quatrieme-porte-dont-la-cloche-se-retire.test.js"],
  ["dokumentAblage.nachfuehren", "IDEMPOTENCE",
    "gs0-d1-un-dossier-nomme-seulement-en-prose-ne-retrouve-pas-sa-chaine.test.js"],
  ["dokumentAblage.korrekturAnfordern", "WRONG ACTOR",
    "gs0-la-garde-ecartee-ne-juge-rien.test.js"],
  ["dokumentAblage.korrekturAnfordern", "LIVE RIGHT REMOVED",
    "gs0-la-garde-ecartee-ne-juge-rien.test.js"],
  // 31.10.2026 · FEHLER 73 — née du rejeu du 12-12 sur le code d'aujourd'hui
  ["planungRepository.praesenzSetzen", "AUDIT",
    "gs0-d1-ouvrir-un-kasten-nest-pas-le-prendre-en-main.test.js"],
];

const clef = (p, k) => `${p}#${k}`;

describe("LAUF 4 · GS-0 · D1 : dix cellules, et non dix entrées", () => {
  // 31.10.2026 · GS-0 (K4-ABWESENHEIT-BAU) — LES DEUX ORPHELINES SONT FERMÉES,
  //  ET LE TOTAL NE BOUGE PAS. Le remède d'INSTRUMENT des deux cellules
  //  `abwesenheitTor.erfassen` (#AUDIT et #IDEMPOTENCE, les seules SANS LOT) est
  //  posé — `banc/sandkasten.mjs` (`kopieDerArgumente`), `banc/pruefer.mjs` (le
  //  rejeu copie les ARGUMENTS, pas un monde) et `banc/aufrufer.mjs` (l'écrivain
  //  que l'écran donne laisse la trace de l'appelant). Aucune ligne de produit
  //  n'a changé. Elles sont PASS au registre, donc « (sans) » disparaît.
  //
  //  ET D3 PASSE DE 28 À 30, POUR UNE RAISON ÉTRANGÈRE À CE REMÈDE, qu'il faut
  //  écrire ici pour que personne ne la lui attribue : le rejeu des sept jours
  //  (10. au 16.12), que le registre attendait depuis plusieurs montages, fait
  //  enfin jouer `2026-12-10|verwaltung|mitarbeiter-anlegen|M16#woche3`. M16
  //  EXISTE donc dans le monde, et quinze de ses gestes passent de MONDE (rien à
  //  mesurer) à un verdict réel ; deux cellules de
  //  `koordinationRepository.todoStatus` (DOUBLE CLICK, IDEMPOTENCE, lot D3) en
  //  rougissent, et BLOCKED tombe de 2777 à 2775. MESURÉ : des dix-neuf gestes
  //  dont le verdict change au rejeu, AUCUN ne touche `abwesenheit`, `antraege`
  //  ni le journal — tous nomment M16.
  it("① le registre commis rend 51 rouges, rangés 11 · 10 · 30 et plus aucune orpheline", () => {
    const r = rouges();
    // 31.10.2026 · FEHLER 73 : 49 → 51, les deux cellules nommées en tête ;
    // GS-0 : les deux mêmes cellules sont réparées, et deux autres rougissent
    // au rejeu — le total reste 51.
    expect(r.length).toBe(52); // AUD-GATE-SWEEP (lot C, 04.11.2026) : 51 → 52, D3 30 → 31. `projekteRepository.anlegen#MISSING REASON` était vert sur une garde EMPRUNTÉE (« Grund angeben — die Löschung… », la porte voisine) ; mesurée sur son propre corps elle est « ohne G0 », le Drehbuch du 27.11 y joue donc le geste « passage », qui échoue sur NOTIFICATION — la même cause que la cellule NOTIFICATION déjà rouge, aucun défaut neuf.
    const parLot = {};
    for (const z of r) parLot[z.lot || "(sans)"] = (parLot[z.lot || "(sans)"] || 0) + 1;
    expect(parLot).toEqual({ D1: 11, D2: 10, D3: 31 });   // AUD-GATE-SWEEP (04.11.2026) : +1 D3, voir ci-dessus
  });

  it("② les 11 cellules de D1 sont EXACTEMENT celles que ce lot a instruites", () => {
    const duRegistre = rouges().filter((z) => z.lot === "D1").map((z) => clef(z.porte, z.kontrolle));
    const duLot = D1.map(([p, k]) => clef(p, k));
    expect(duRegistre.slice().sort()).toEqual(duLot.slice().sort());
    expect(new Set(duLot).size).toBe(11);          // onze cellules distinctes (31.10 : +praesenzSetzen AUDIT)
  });

  it("③ chacune des 11 a un banc, et il existe sur le disque", () => {
    const manquants = D1.filter(([, , f]) => !existsSync(BANCS + f));
    expect(manquants).toEqual([]);
    // HUIT bancs pour DIX cellules — sept entrées numérotées (dont une qui en
    // couvre deux) plus le banc d'ouverture du lot : c'est tout l'écart de
    // comptage qui a fait croire à un ⑧. 31.10.2026 · FEHLER 73 : NEUF bancs
    // pour ONZE cellules — la 11e (praesenzSetzen AUDIT) apporte le sien.
    expect(new Set(D1.map(([, , f]) => f)).size).toBe(9);
  });

  it("④ les deux entrées qui couvrent deux cellules chacune", () => {
    const parPorte = {};
    for (const [p] of D1) parPorte[p] = (parPorte[p] || 0) + 1;
    expect(parPorte["kraftstoffRepository.einreichen"]).toBe(2);
    expect(parPorte["dokumentAblage.korrekturAnfordern"]).toBe(2);
    // et le tableau le dit, à sa ligne d'état
    const t = readFileSync(TABLEAU, "utf8");
    expect(t).toContain("**État D1 : 10 des 10 cellules ont un verdict. D1 TERMINÉ.**");
    expect(t).toContain("## 25.10, D1 ③ — les deux cellules de `kraftstoffRepository.einreichen`");
    // aucune entrée ⑧, ⑨ ou ⑩ n'a jamais été ouverte pour D1
    expect(t).not.toMatch(/^## .*D1 ⑧/m);
    expect(t).not.toMatch(/^## .*D1 ⑨/m);
    expect(t).not.toMatch(/^## .*D1 ⑩/m);
  });
});
