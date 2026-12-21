// ============================================================
//  TANKANFRAGEN · LA BILANZ MONTRE LA FILE QUE L'ÉCRAN MONTRE
//
//  Le 22.10 au soir j'ai séparé VOIR d'AGIR dans `KraftstoffFuelView` : la
//  file se charge sur la matrice (`ansichtenVon(drole).includes("fuel")`), les
//  gestes restent sur `kann`. **Ce geste a manqué un écran**, et c'est O6 qui
//  l'a mesuré : `App.jsx:4376` porte DEUX listes recopiées, dont
//
//      const bilanzLt=useLeitstand({enabled:["master","chefin","kraftstoff"]
//        .includes(drole||"")});
//
//  et c'est elle qui alimente `<Bilanz … anfragen={bilanzLt.anfragen}/>`
//  (l. 5755). Or la matrice donne « bilanz » aux QUINZE profils et « fuel » à
//  six : un QM qui ouvrait la Bilanz recevait donc une file VIDE — le même
//  défaut que celui que je venais de corriger, dans un autre écran.
//
//  ── CE QUE CE BANC NE DEMANDE PAS, ET POURQUOI ──
//  Le BADGE (`kfBadge`, même ligne) garde sa règle étroite, et ce banc la
//  PINNE avec sa raison : `useLeitstandBadge` (kraftstoff/hooks.js:267-275)
//  compte les `eingereicht`, c'est-à-dire **ce qui attend une décision**. Sa
//  note le dit — « seulement pour les rôles qui traitent la file ». L'ouvrir
//  au QM ferait annoncer par l'écran un travail que la porte lui refuse :
//  exactement la faute que la clause ⑮ de `be-2409` interdit. La question
//  « un lecteur doit-il voir un compteur de décisions ? » est routée, pas
//  tranchée ici.
//
//  ── LA CONSÉQUENCE QUE JE DOIS DIRE ──
//  Lire la matrice plutôt qu'une liste n'ouvre pas la file « au QM » : elle
//  l'ouvre à QUI LA MATRICE DÉSIGNE — aujourd'hui master, chefin, teamleiter,
//  kraftstoff, lohn et qm, soit SIX et non quatre. C'est le but de la doctrine
//  (roles.js:571-580 : « on la LIT à la matrice… sans qu'une ligne change »),
//  et c'est une conséquence de mon geste que l'ordre reçu ne nommait pas.
//  Ce banc la mesure À LA MATRICE, sans jamais écrire la liste.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { DISPO_ALLOW, ansichtenVon, darfSchreiben, ALLE_PROFILE } from "../lib/roles.js";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const PROFILS = Object.keys(DISPO_ALLOW);
const VOIT_FUEL = PROFILS.filter((p) => ansichtenVon(p).includes("fuel"));

describe("Tankanfragen · la Bilanz charge la file sur la matrice", () => {
  it("① la file de la Bilanz ne se charge plus sur une liste recopiée", () => {
    const m = /const bilanzLt=useLeitstand\(\{enabled:([^}]*)\}\)/.exec(APP);
    expect(m, "la ligne de bilanzLt est lisible").toBeTruthy();
    expect(m[1], "une liste de profils recopiée décide encore du chargement")
      .not.toMatch(/\["master"/);
    // QCM LOS-R1 C6 (Inhaber a, 30.10.2026) : la règle vit dans src/lib/bilanzKraftstoff.js
    // — elle LIT toujours la matrice (« fuel »), et en plus le bloc 04 de la Bilanz.
    const regel = m[1].includes("bilanzBrauchtKraftstoff(") ? readFileSync("src/lib/bilanzKraftstoff.js", "utf8") : m[1];
    expect(regel, "elle doit LIRE la matrice").toMatch(/ansichtenVon\(/);
    expect(regel, "et la vue qu'elle lit est celle de la file de carburant")
      .toMatch(/"fuel"/);
  });

  it("② la Bilanz reçoit la file de ceux à qui la matrice ouvre « fuel »", () => {
    // Mesuré À LA MATRICE : si demain un profil gagne ou perd « fuel », cette
    // clause suit sans qu'une ligne de banc change.
    expect(VOIT_FUEL.length).toBeGreaterThan(0);
    for (const p of VOIT_FUEL) expect(ansichtenVon(p)).toContain("fuel");
    // et le QM en fait partie — c'est l'ordre reçu.
    expect(VOIT_FUEL).toContain("qm");
    // la conséquence que je dois dire : ils sont SIX, pas quatre.
    expect(VOIT_FUEL.length).toBeGreaterThanOrEqual(5);
  });

  it("③ `anfragen` de la Bilanz vient bien de cette file, et d'elle seule", () => {
    expect(APP).toMatch(/<Bilanz week=\{week\}[^>]*anfragen=\{bilanzLt\.anfragen\}/);
    // et UNE SEULE porte pour la Bilanz : on compte `bilanzLt`, pas tous les
    // `useLeitstand` du fichier — la vue Kraftstoff a le sien (l. 15024), et
    // la premiere ecriture de cette clause les comptait ensemble.
    expect(APP.match(/const bilanzLt=/g) || [],
      "une seule porte de chargement pour la Bilanz").toHaveLength(1);
  });
});

describe("Tankanfragen · ce qui NE bouge pas, et sa raison", () => {
  it("④ le badge reste lié au DROIT DE TRAITER, pas au droit de voir", () => {
    // `useLeitstandBadge` compte les `eingereicht` : un compteur de DÉCISIONS
    // à prendre. Le QM lit la file, il ne la décide pas — lui montrer ce
    // chiffre serait promettre un travail que la porte refuse.
    const m = /const kfBadge=useLeitstandBadge\(([^;]*)\);/.exec(APP);
    expect(m, "la ligne du badge est lisible").toBeTruthy();
    expect(m[1], "le badge consulte la matrice pour la VUE").toMatch(/allow\.includes\("fuel"\)/);
    expect(m[1], "et le droit de traiter, nommément").toMatch(/\["master","chefin","kraftstoff"\]/);
  });

  it("⑤ aucun droit d'écriture neuf — la réserve de Proprietaire", () => {
    const vue = APP.slice(APP.indexOf("function KraftstoffFuelView(props){"));
    // 29.10.2026 · Koordinator #36 6493013719 (Rechte-Regel ③ des Inhabers geht vor) : `kann` fragt schreiben.tankbeleg_zuordnung UND schreiben.dateien über darfSchreiben (Rückfall = Schreibmatrix = Katalog, Bank w4-rechte-listen-gleich-katalog) ; Standard daher master, chefin, kraftstoff UND lnb — wie Prod 85caef48e.
    //  « aucun droit neuf » vaut désormais pour le STANDARD : le Inhaber règle le reste dans l'app.
    // 10.12 — bd391de374 (constat n°8, app:fix_tranche3_1208, AUS = null comme hier) : sous AN, `kann` lit AUSSI la surcharge de la maison (stammdaten.schreibrechte), comme le Leitstand. Les deux droits et le STANDARD (null → Schreibmatrix) ne bougent pas : la réserve vaut pour le standard.
    expect(vue.slice(0, 600), "`kann` de la vue est lisible").toContain('const kann=darfSchreiben("tankbeleg_zuordnung",drole||"",ft3()?((props.data.stammdaten||{}).schreibrechte||null):null)&&darfSchreiben("dateien",drole||"",ft3()?((props.data.stammdaten||{}).schreibrechte||null):null);');
    const kann = ALLE_PROFILE.filter((p) => darfSchreiben("tankbeleg_zuordnung", p, null) && darfSchreiben("dateien", p, null));
    expect(kann.sort()).toEqual(["chefin", "kraftstoff", "lnb", "master"]);
    expect(kann, "le QM ne gagne aucun droit de geste").not.toContain("qm");
  });

  it("⑥ et la vue de la file lit toujours la matrice, pas une liste", () => {
    expect(APP).toMatch(/const siehtLeitstand=ansichtenVon\(drole\|\|""\)\.includes\("fuel"\)/);
  });
});
