// ============================================================
//  V10 · CLAUSE 310 — LES TROIS SEMOIRS TOMBES LE 01.10, ET LA DIGUE.
//
//  CE QUI A ETE MESURE (tour du 01.10, 15 h 17, paquet index-FVMdxoLn.js,
//  docs/AUTOPILOT/SEITENABDECKUNG-310/tour-a-2026-10-01-15h17.txt).
//   ① einsatzleiter:be-hub FAIL « l onglet Unterkünfte ne rend ni carte ni
//     etat vide ». Le cockpit Unterkunft portait quatre onglets vises par leur
//     RANG ; le 30.09 la F2 a pose « 🧭 Entscheidung » en tete : le rang 1
//     ouvrait l Übersicht.
//   ② einsatzleiter:lnb-boxen FAIL « le champ Baustellen-Name du Kasten neuf
//     a disparu avant d etre ecrit », deux boxes sur dix. `delB` retire les
//     blocs PUIS attend deux lectures et les cloches avant `setOpenBi(null)` :
//     la pose suivante, lancee des que la carte quittait la mosaique, voyait
//     son Kasten neuf referme par ce reste.
//   ③ mitarbeiter:kraftstoff-saat BLOCKED « la grille des Anträge n est pas
//     revenue ». Le tabbar du Mitarbeiter etait vise par RANG ; le 30.09
//     « Heute » est entre en tete : le rang 4 ouvrait « Mein Material ».
//
//  CE QUE CE BANC TIENT, SANS NAVIGATEUR : la recette et l ecran parlent de
//  la MEME barre. Si l app ajoute, retire ou deplace un onglet, ce banc rougit
//  ici, avant qu un tour de trois heures ne le decouvre au staging.
// ============================================================
import { describe, it, expect } from "vitest";
import { bisMarke } from "./_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { MA_TAB_IDS, MA_TAB_ANTRAEGE, maTabZiel } from "../../scripts/v10/schirm/proben/_vt2609-antraege-gemeinsam.mjs";
import { MA_TAB } from "../../scripts/v10/schirm/proben/_vt2609-frei-gemeinsam.mjs";
import { MA_TAB_PROFIL } from "../../scripts/v10/schirm/proben/_rz-fg-gemeinsam.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..");
const lies = (...p) => readFileSync(join(RACINE, ...p), "utf8");
const LOTS = ["scripts", "v10", "schirm", "proben", "be"];

const APP = lies("src", "legacy", "App.jsx");
const UK = lies("src", "modules", "unterkunft", "components", "UnterkunftBereich.jsx");

describe("③ le tabbar du Mitarbeiter : la recette suit la barre de l app", () => {
  // La barre telle que l app la rend : `[["heute",tt("Heute"),I.check],…]`
  // juste sous `<nav className="tabbar" data-anker="ma-tabbar">`.
  const nav = APP.indexOf('data-anker="ma-tabbar"');
  const zeile = APP.slice(nav, APP.indexOf("</nav>", nav));
  const ids = [...zeile.matchAll(/\["([a-z]+)",tt\(/g)].map((m) => m[1]);

  it("la barre de l app porte son ancre, et chaque bouton la sienne (ma-tab-<id>)", () => {
    expect(nav).toBeGreaterThan(0);
    expect(zeile).toContain('data-anker={"ma-tab-"+id}');
    expect(ids.length).toBeGreaterThanOrEqual(6);
  });

  it("MA_TAB_IDS est l ordre exact de la barre (le rang ne sert que de repli)", () => {
    // 07.11 T2-a v20 (recalage nommé) : la barre, puis les deux onglets sortis de la barre qui
    // gardent leur écran et leur adresse (antr, profil) — ouverts par l'adresse, pas par un rang.
    expect(MA_TAB_IDS).toEqual([...ids, "antr", "profil"]);
    expect(ids).not.toContain("antr");
    expect(ids).not.toContain("profil");
  });

  it("les constantes partagees designent les bons onglets", () => {
    expect(MA_TAB_IDS[MA_TAB_ANTRAEGE]).toBe("antr");
    expect(MA_TAB_IDS[MA_TAB.antr]).toBe("antr");
    expect(MA_TAB_IDS[MA_TAB.plan]).toBe("plan");
    expect(MA_TAB_IDS[MA_TAB.chat]).toBe("chat");
    // 07.11 T2-a v20 (recalage nommé) : antr/profil n'ont plus de bouton ; leur rang suit MA_TAB_IDS.
    expect(maTabZiel(MA_TAB_PROFIL)).toEqual({ id: "profil", idx: MA_TAB_IDS.indexOf("profil") });
    expect(maTabZiel(MA_TAB.antr)).toEqual({ id: "antr", idx: MA_TAB_IDS.indexOf("antr") });
    expect(ids[MA_TAB_IDS.indexOf("profil")]).toBeUndefined();
  });

  it("aucun lot BE ne vise plus un onglet du Mitarbeiter par un rang ecrit en dur, hors l onglet d arrivee", () => {
    const lots = ["mitarbeiter-1.mjs", "mitarbeiter-2.mjs", "mitarbeiter-4.mjs", "mitarbeiter-5.mjs",
      "gf-4.mjs", "fuhrpark-4.mjs", "material-4.mjs"];
    for (const f of lots) {
      const src = lies(...LOTS, f);
      // Un rang litteral entre crochets apres la barre : [1] a [9]. Le [0]
      // reste permis : c est l onglet d ARRIVEE (`useState("heute")`), lu
      // comme tel par mitarbeiter-5 pour rendre l ecran tel qu il etait.
      const hart = [...src.matchAll(/querySelectorAll\("nav\.tabbar button"\)\]?\[([1-9])\]/g)].map((m) => m[1]);
      expect({ f, hart }).toEqual({ f, hart: [] });
    }
  });
});

describe("③ bis : mitarbeiter-3 ouvre ses onglets par l ancre, jamais par un rang", () => {
  it("tabOeffnen vise data-anker=ma-tab-<id>, et chaque appel passe un id connu de la barre", () => {
    const src = lies(...LOTS, "mitarbeiter-3.mjs");
    expect(src).toContain('nav.tabbar button[data-anker="ma-tab-${id}"]');
    const appels = [...src.matchAll(/await tabOeffnen\(page, ([^),]+)/g)].map((m) => m[1].trim());
    expect(appels.length).toBeGreaterThanOrEqual(8);
    for (const a of appels) {
      expect(a).toMatch(/^"[a-z]+"$/);
      expect(MA_TAB_IDS).toContain(JSON.parse(a));
    }
  });
});

describe("PLAN-42 : trois defauts de recette du lot master (fiches 24, 27, 40)", () => {
  it("fiche 24 : les deux cotes du compte « werksreset » filtrent le domaine system", () => {
    const m1 = lies(...LOTS, "master-1.mjs");
    expect(m1).toMatch(/codeZaehlen\(page, "werksreset", [^;]*\{ bereich: WERKSRESET_BEREICH \}\)/);
    expect(m1).toContain('logZaehlen(keysA, "werksreset", { bereich: WERKSRESET_BEREICH })');
    expect(m1).not.toMatch(/logZaehlen\(keysA, "werksreset"\)/);
    // l app ecrit bien l acte sous « system » et la cloche sous son type
    const global = lies("src", "modules", "demo", "global.js");
    expect(global).toMatch(/domaene: "system", aktion: "werksreset"/);
    expect(global).toMatch(/typ: "werksreset"/);
  });

  it("fiche 27 : la barre d outils se lit APRES la carte, et elle est attendue", () => {
    const m2 = lies(...LOTS, "master-2.mjs");
    for (const anker of ['"master-backup-rueckgaengig": async', '"master-backup-mois-reouvert": async']) {
      const i = m2.indexOf(anker);
      expect(i).toBeGreaterThan(0);
      const corps = bisMarke(m2, i, '\n  "');
      // 01.10.2026 (point 3, BE-RECETTES) : la carte se lit par
      // `sicherungKarteMitFakt`, qui appelle `sicherungKarteLesen` et attend,
      // arme, la ligne que le fichier d etat exige ; l ordre carte puis barre tient.
      const k1 = corps.indexOf("await sicherungKarteLesen(page)");
      const k2 = corps.indexOf("await sicherungKarteMitFakt(page");
      const karte = [k1, k2].filter((x) => x > 0).sort((a, b) => a - b)[0] ?? -1;
      const barre = corps.indexOf("await werkzeugeLesen(page, SEK.sicherung)");
      expect(karte).toBeGreaterThan(0);
      expect(barre).toBeGreaterThan(karte);
      expect(corps).toMatch(/for \(let i = 0; i < 40 && werkzeuge/);
    }
  });

  it("fiche 40 : une ligne de semaine « 05.10-11.10.26 » est reconnue, un libelle non", () => {
    const m3 = lies(...LOTS, "master-3.mjs");
    const def = m3.match(/const istWoche = \(z\) => (\/.*\/)\.test/);
    expect(def).toBeTruthy();
    const re = new RegExp(def[1].slice(1, -1));
    expect(re.test("05.10-11.10.26")).toBe(true);
    expect(re.test("2026-10-05")).toBe(true);
    expect(re.test("AU-Bescheinigungen")).toBe(false);
    expect(m3).not.toMatch(/filter\(\(z\) => \/\^\\d\{4\}-\\d\{2\}-\\d\{2\}\$\/\.test\(z\.was\)\)/);
  });
});

describe("① le cockpit Unterkunft : les onglets se visent par leur pictogramme", () => {
  const leiste = UK.slice(UK.indexOf('className="seg2 wide no-print"'), UK.indexOf("</div>", UK.indexOf('className="seg2 wide no-print"')));
  // `…}>🧭 {tt("Entscheidung")}` : le pictogramme suit la fin de l `onClick`.
  const bilder = [...leiste.matchAll(/\}>([^\s<{]+) \{tt\(/gu)].map((m) => [...m[1]][0]);

  it("la barre de l app rend les cinq onglets, Entscheidung en tete", () => {
    // K1 30.10.2026 : deux onglets de plus, EN QUEUE (les cinq gardent leur rang) — 📅 Woche, 📍 Baustellen-Adressen.
    // r363.6 (31.10, K1-UNTERKUNFT-NAVI) : 🛏 Bedarf, lui aussi EN QUEUE.
    // M2.reste-non-fait (12.11, Wortlaut 525) : 📥 Postfach, EN QUEUE (les rangs d'avant inchangés ; onglet rendu seulement si postfach:unterkunft = an).
    expect(bilder).toEqual(["\u{1F9ED}", "\u{1F4CA}", "\u{1F3E0}", "\u{1F3D7}", "\u{1F4C4}", "\u{1F4C5}", "\u{1F4CD}", "\u{1F6CF}", "\u{1F4E5}"]);
  });

  it("unterkunft-1 vise chaque onglet par un pictogramme que la barre rend, et plus par un rang", () => {
    const src = lies(...LOTS, "unterkunft-1.mjs");
    const debut = src.indexOf("const REITER = {");
    expect(debut).toBeGreaterThan(0);
    const corps = src.slice(debut, src.indexOf("};", debut));
    // Les valeurs sont ecrites en points de code (« \u{1F3E0} ») : on les
    // evalue comme le ferait le module.
    const werte = [...corps.matchAll(/"((?:\\u\{[0-9A-Fa-f]+\})+)"/g)]
      .map((x) => x[1].replace(/\\u\{([0-9A-Fa-f]+)\}/g, (_, h) => String.fromCodePoint(parseInt(h, 16))));
    expect(werte.length).toBeGreaterThanOrEqual(4);
    for (const w of werte) expect(bilder).toContain(w);
    expect(corps).not.toMatch(/:\s*\d/);
  });

  it("einsatzleiter-4 et verwaltung-4 ne visent plus le cockpit par une position", () => {
    const el4 = lies(...LOTS, "einsatzleiter-4.mjs");
    expect(el4).not.toMatch(/onglet\(page, [13]\);\s*\/\/ [②④]/);
    expect(el4).toContain('ukOnglet(page, "\\u{1F3E0}")');
    expect(el4).toContain('ukOnglet(page, "\\u{1F4C4}")');
    const vw4 = lies(...LOTS, "verwaltung-4.mjs");
    expect(vw4).not.toMatch(/const b = bs\[3\];/);
  });
});

describe("② la suppression d une box attend la FIN de la cascade avant la pose suivante", () => {
  const el2 = lies(...LOTS, "einsatzleiter-2.mjs");
  const loeschen = el2.slice(el2.indexOf("export async function beKastenLoeschen"), el2.indexOf("export async function beHubAbbauen"));

  it("l app ferme le detail APRES ses attentes : c est pour cela que la recette attend le toast de fin", () => {
    const delB = APP.slice(APP.indexOf("const delB=async(bi,{nurZeile=false}={})=>{"), APP.indexOf("const setTitle=(bi,val)=>{"));
    // PRÉMISSE RÉÉCRITE AVEC SA SOURCE (train 4) : 0c3febb74 (O1, « les treize
    // écritures visent l'identité de la semaine ») a fait viser la boucle de
    // PlanEdit (App.jsx:8723) par `w.tag` au lieu de la place `i`.
    const filtre = delB.indexOf("updateWeek(w.tag,nw=>{nw.blocks=nw.blocks.filter(");
    const zu = delB.indexOf("setOpenBi(null);setPostfachBi(null);");
    const fin = delB.indexOf("Kasten vollständig gelöscht");
    expect(filtre).toBeGreaterThan(0);
    // Si un jour l app ferme le detail AVANT d attendre (correction proposee
    // dans le rapport de la clause 310), ce banc le dira : l attente de la
    // recette reste juste, elle devient seulement une precaution.
    expect(zu).toBeGreaterThan(0);
    expect(fin).toBeGreaterThan(zu);
  });

  it("beKastenLoeschen arme le guetteur avant le « × » et attend le toast de fin ou d echec", () => {
    expect(loeschen.indexOf("await toastsHorchen(page);")).toBeGreaterThan(0);
    expect(loeschen.indexOf("await toastsHorchen(page);")).toBeLessThan(loeschen.indexOf("b.click();"));
    expect(loeschen).toMatch(/x\.typ === "err"/);
    expect(loeschen).toMatch(/norm\(x\.text\)\.includes\(norm\(titel\)\)/);
    expect(loeschen).toMatch(/return \{ ok: true, weg_nach_s: weg\.s, ende_nach_s: ende\.s/);
  });

  it("le Kunde et le Material du Kasten se visent par les ancres de leur NamensWahl, et le blur ecrit", () => {
    // L ecran : plus aucune datalist, des NamensWahl ancrees (W5, 30.09).
    expect(APP).toContain('<NamensWahl anker="k2-kunde"');
    expect(APP).toContain('<NamensWahl anker="k2-material"');
    expect(APP).toContain('<NamensWahl anker="k2-einheit"');
    expect(APP).toContain('ankerName="mat-menge"');
    expect(APP).not.toMatch(/id="k2-kunden"|id="k2-matnames"/);
    // La recette : les ancres d abord, et un blur apres chaque saisie de Material.
    expect(el2).toContain('input[data-anker="k2-kunde-feld"]');
    expect(el2).toContain('input[data-anker="k2-material-feld"]');
    const setzen = el2.slice(el2.indexOf("const matSetzen ="), el2.indexOf("const stellungnahmeSicht ="));
    expect(setzen).toMatch(/el\.blur\(\);\s*return \{ ok: true \};/);
    expect(el2).not.toContain('querySelectorAll("#k2-kunden option")');
  });

  it("la pose nomme le Kasten par neuenKastenBenennen, qui ne rouvre que le Kasten prouve neuf", () => {
    const benennen = el2.slice(el2.indexOf("async function neuenKastenBenennen"), el2.indexOf("export async function beKastenPosieren"));
    expect(benennen).toMatch(/gelegt\.id && det\.id !== gelegt\.id/);
    expect(benennen).toMatch(/det\.name !== ""/);
    expect(benennen).toMatch(/det\.tag_an !== true/);
    const posieren = el2.slice(el2.indexOf("export async function beKastenPosieren"), el2.indexOf("export async function bePersonImTag"));
    expect(posieren).toContain("await neuenKastenBenennen(page, o, d, gelegt, titel)");
    const arbeit = el2.slice(el2.indexOf("async function arbeitsKasten"), el2.indexOf("let karte = karten.find"));
    expect(arbeit).toContain("await neuenKastenBenennen(page, o, d, gelegt, titel)");
  });
});
