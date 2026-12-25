// V2 · K-RELEVES (compte 3, 19.12.2026) — banc de l'écart entre deux relevés datés de la Lage (concept §2.2 l.145, E1-073).
// ① clé AUS : la porte rend null ; seuls des fichiers NEUFS (dossier ablesung1219, fiche, index des fiches) → app identique à l'octet ;
// ② recette §2.2 : 205 → 211,5 Std. confirmées = +6,5 Std., offen 75,5 → 69 Std., ventilé par Schicht (somme = 6,5) ;
// ③ version du plan : Schicht annulée / ajoutée / heures planifiées changées rangées à part ; ④ « nicht gelesen », jamais 0 ;
// ⑤ textes : « Std. » jamais « h », TT.MM.JJJJ Berlin, aucun id ; ⑥ pureté : ni woche.js ni paie ni réseau (tous imports suivis).
// Données INVENTÉES. TZ=UTC et TZ=Europe/Berlin, sous surveillant.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { ablesungDiff, ablesungVergleich, ablesungDiffAn, std, stdZahl, V2_ABLESUNG_DIFF_1219, ABL_TEXT } from "../ablesungDiff.js";
import { berlinMinuten } from "../../../kern/zeit.js";
import { reinheit } from "../../../kern/__tests__/reinheit.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
/** La ligne exacte du lot dans la liste pilote (plan.js, SCHLUESSEL). */
const PLAN_LIGNE = "  { key: \"concept:v2_ablesung_diff_1219\", phase: \"vorbereitung\", sieht: MOTOR, was: \"Unterschied zwischen zwei Ablesungen (Motor)\" },   // compte 3 (pilot-173-174 ①)";
/** Liste FERMÉE des fichiers de l'app qui ont le droit d'importer le moteur du lot : aucun. */
const IMPORTEURE_ERLAUBT = ["src/modules/v2/ansicht/zwilling/StundenSeit1225.jsx", "src/modules/v2/ansicht/zwilling/__tests__/stunden-seit-1225.test.jsx"];   // JUMEAU-3, 25.12. : « Bestätigte Stunden dieser Woche »

const T1 = berlinMinuten("2026-12-14", "16:00"), T2 = berlinMinuten("2026-12-15", "09:30");
const S = (id, baustelle, zeit, geplant, bestaetigt) => ({ id, baustelle, tag: "2026-12-14", zeit, geplant, bestaetigt });
// lundi 14.12 : 280,5 Std. planifiées ; 205 confirmées au 1er relevé, 211,5 au 2e (même plan)
const BASIS_SCH = [S("s1", "Nord", "06–14 Uhr", 64, 64), S("s2", "Nord", "14–22 Uhr", 64, 48), S("s3", "Süd", "22–06 Uhr", 72.5, 45),
  S("s4", "Ost", "06–14 Uhr", 40, 24), S("s5", "West", "08–16 Uhr", 40, 24)];
const ALT = { am: T1, planVersion: "v12", schichten: BASIS_SCH };
const NEU = { am: T2, planVersion: "v12", schichten: BASIS_SCH.map((x) => (x.id === "s2" ? { ...x, bestaetigt: 52 } : x.id === "s3" ? { ...x, bestaetigt: 47.5 } : x)) };

describe("① clé AUS : rien", () => {
  it("carte absente, sans la clé, « aus », « ja », carte qui lève → null, rien calculé ; « an » → le calcul", () => {
    for (const k of [undefined, null, {}, { [V2_ABLESUNG_DIFF_1219]: "aus" }, { [V2_ABLESUNG_DIFF_1219]: "ja" },
      { get [V2_ABLESUNG_DIFF_1219]() { throw new Error("kaputt"); } }]) {
      expect(ablesungDiffAn(k)).toBe(false);
      expect(ablesungVergleich(ALT, NEU, k)).toBe(null);
    }
    expect(ablesungVergleich(ALT, NEU, { [V2_ABLESUNG_DIFF_1219]: "an" })).toEqual(ablesungDiff(ALT, NEU));
  });
  it("fichiers du lot seulement (sans sha figé) : dossier fermé, une ligne exacte dans plan.js ; aucun fichier de l'app n'importe le moteur", () => {
    const PAIE = /lohn|AbwesenheitenView|vertretungQuelle|maLohnSicht|(^|\/)woche\.js$/i;   // par le NOM, avant toute lecture
    // REFUS A9 (12:41Z) : plus AUCUN diff contre un sha figé (l'essai avance : un fichier neuf de l'essai faisait rougir ①).
    // On vérifie les SEULS fichiers du lot : le dossier du lot = liste fermée ; plan.js = exactement UNE ligne portant la clé, à l'identique.
    const PLAN_JS = "src/modules/v2/pilot/plan.js";
    expect(lies(PLAN_JS).split("\n").filter((l) => l.includes(`"${V2_ABLESUNG_DIFF_1219}"`))).toEqual([PLAN_LIGNE]);
    const dossier = (d) => fs.readdirSync(path.join(WURZEL, d), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? dossier(`${d}/${e.name}`) : [`${d}/${e.name}`]));
    expect(dossier("src/modules/v2/zeit/ablesung1219").sort()).toEqual(["src/modules/v2/zeit/ablesung1219/__tests__/ablesung-diff-1219.test.js", "src/modules/v2/zeit/ablesung1219/ablesungDiff.js"]);
    const alle = (d) => fs.readdirSync(path.join(WURZEL, d), { withFileTypes: true }).flatMap((e) => {
      const r = `${d}/${e.name}`;
      if (PAIE.test(r) || r === "src/modules/v2/zeit/ablesung1219") return [];
      return e.isDirectory() ? alle(r) : (/\.(js|jsx|mjs)$/.test(e.name) ? [r] : []);
    });
    const importeure = alle("src").filter((f) => lies(f).includes("ablesung1219/"));
    expect(importeure).toEqual(IMPORTEURE_ERLAUBT);
  });
});

describe("② recette §2.2 : 205 → 211,5 Std. = +6,5 Std., ventilé par Schicht", () => {
  const d = ablesungDiff(ALT, NEU);
  it("totaux : planifié 280,5 inchangé ; confirmé 205 → 211,5 (+6,5) ; offen 75,5 → 69", () => {
    expect(d.gesamt.geplant).toEqual({ alt: 280.5, neu: 280.5, diff: 0 });
    expect(d.gesamt.bestaetigt).toEqual({ alt: 205, neu: 211.5, diff: 6.5 });
    expect(d.gesamt.offen).toEqual({ alt: 75.5, neu: 69, diff: -6.5 });
    expect(d.versionGleich).toBe(true);
    expect(d.saetze[0]).toBe("Zwischen 14.12.2026, 16:00 und 15.12.2026, 09:30: bestätigt 205 Std. → 211,5 Std. (+6,5 Std.), offen 75,5 Std. → 69 Std.");
    expect(d.saetze).toContain("Planversion unverändert.");
    expect(d.saetze).toContain(ABL_TEXT.KEIN_BEWEIS);
  });
  it("ventilation : deux Schichten « Bestätigung geändert » (+4 et +2,5), la somme fait 6,5 ; les autres unverändert", () => {
    expect(d.jeArt.bestaetigt).toEqual({ anzahl: 2, bestaetigt: 6.5 });
    expect(d.jeArt.gleich.anzahl).toBe(3);
    expect(d.zeilen.slice(0, 2).map((z) => z.text)).toEqual([
      "Nord · 14.12.2026, 14–22 Uhr: Bestätigung geändert — bestätigt +4 Std.",
      "Süd · 14.12.2026, 22–06 Uhr: Bestätigung geändert — bestätigt +2,5 Std.",
    ]);
    expect(d.saetze).toContain("Bestätigung geändert: 2 Schichten (+6,5 Std.)");
  });
});

describe("③ par version du plan", () => {
  it("v12 → v13 : une Schicht annulée, une ajoutée, une raccourcie ; chacune dite à part", () => {
    const neu = { am: T2, planVersion: "v13", schichten: [...BASIS_SCH.filter((x) => x.id !== "s5").map((x) => (x.id === "s4" ? { ...x, geplant: 32, bestaetigt: 24 } : x)),
      S("s6", "Nord", "22–06 Uhr", 8, 0)] };
    const d = ablesungDiff(ALT, neu);
    expect(d.versionGleich).toBe(false);
    expect(d.saetze).toContain("Planversion geändert.");
    expect(d.zeilen.map((z) => z.art).slice(0, 3)).toEqual(["plan", "neu", "weg"]);
    expect(d.zeilen.find((z) => z.art === "weg").text).toBe("West · 14.12.2026, 08–16 Uhr: Schicht nicht mehr im Plan — bestätigt −24 Std., geplant −40 Std.");
    expect(d.zeilen.find((z) => z.art === "plan").text).toBe("Ost · 14.12.2026, 06–14 Uhr: Plan geändert — bestätigt 0 Std., geplant −8 Std.");
    expect(d.gesamt.geplant.diff).toBe(-40);
    expect(d.gesamt.bestaetigt.diff).toBe(-24);
  });
  it("sans version lue : « Planversion: nicht gelesen. »", () => {
    expect(ablesungDiff({ ...ALT, planVersion: "" }, NEU).saetze).toContain("Planversion: nicht gelesen.");
  });
});

describe("④ « nicht gelesen », jamais 0", () => {
  it("une heure confirmée non lue : la Schicht « nicht gelesen », les totaux « nicht gelesen » (pas 0)", () => {
    const neu = { ...NEU, schichten: NEU.schichten.map((x) => (x.id === "s3" ? { ...x, bestaetigt: null } : x)) };
    const d = ablesungDiff(ALT, neu);
    expect(d.gesamt.bestaetigt).toEqual({ alt: 205, neu: null, diff: null });
    expect(d.saetze[0]).toContain("bestätigt 205 Std. → nicht gelesen (nicht gelesen)");
    expect(d.zeilen.find((z) => z.art === "nicht_gelesen").text).toBe("Süd · 14.12.2026, 22–06 Uhr: nicht gelesen");
    expect(d.jeArt.nicht_gelesen).toEqual({ anzahl: 1, bestaetigt: null });
    expect(d.saetze).toContain("nicht gelesen: 1 Schicht");
    expect(JSON.stringify(d.saetze)).not.toMatch(/\b0 Std\.\)/);
  });
  it("relevé absent ou sans Schichten → « Ablesungen: nicht gelesen »", () => {
    for (const [a, b] of [[null, NEU], [ALT, null], [{ am: T1 }, NEU], [undefined, undefined]]) {
      expect(ablesungDiff(a, b)).toMatchObject({ gelesen: false, gesamt: null, saetze: ["Ablesungen: nicht gelesen"] });
    }
  });
  it("lecture des heures : virgule admise, négatif / texte / vide / booléen = non lu ; 0 lu = 0", () => {
    expect([stdZahl("6,5"), stdZahl(0), stdZahl("0"), stdZahl(-1), stdZahl("x"), stdZahl(""), stdZahl(true), stdZahl(null)]).toEqual([6.5, 0, 0, null, null, null, null, null]);
    expect([std(6.5), std(-2, { vorzeichen: true }), std(0, { vorzeichen: true }), std(null)]).toEqual(["6,5 Std.", "−2 Std.", "0 Std.", "nicht gelesen"]);
  });
});

describe("⑤ textes et ⑥ pureté", () => {
  it("« Std. » partout, jamais « h » ; aucun id technique ; Baustelle sans nom → « eine Baustelle »", () => {
    const d = ablesungDiff({ ...ALT, schichten: [S("v2-1234abcd", "", "06–14 Uhr", 8, 4)] }, { ...NEU, schichten: [S("v2-1234abcd", "plan:9:1", "06–14 Uhr", 8, 8)] });
    const alles = JSON.stringify([d.saetze, d.zeilen.map((z) => z.text)]);
    expect(alles).not.toMatch(/\d\s?h\b/);
    expect(alles).not.toMatch(/v2-1234|plan:9/);
    expect(d.zeilen[0].text).toBe("eine Baustelle · 14.12.2026, 06–14 Uhr: Bestätigung geändert — bestätigt +4 Std.");
    for (const r of [ablesungDiff(ALT, NEU)]) expect(JSON.stringify(r.saetze)).toMatch(/Std\./);
  });
  it("pureté : en suivant tous les imports, ni woche.js, ni paie, ni supabase, ni réseau, ni paquet externe", () => {
    const r = reinheit(path.join(WURZEL, "src/modules/v2/zeit/ablesung1219/ablesungDiff.js"));
    expect(r.verboten).toEqual([]);
    const erreicht = r.dateien.map((x) => path.relative(WURZEL, x));
    expect(erreicht.filter((x) => /lohn|AbwesenheitenView|vertretungQuelle|(^|\/)woche\.js$|(^|\/)supabase\.js$/i.test(x))).toEqual([]);
    const s = lies("src/modules/v2/zeit/ablesung1219/ablesungDiff.js");
    expect(s).not.toMatch(/\(\?<[!=]/);
    expect(s).not.toMatch(/Date\.now|new Date\(\)/);
  });
  it("fiche : titre de la clé, Profil, Empfehlung: an, Rückweg, Standardwerte, Lohn/Projekte", () => {
    const f = lies("docs/schalter/concept-v2-ablesung-diff-1219.md");
    expect(f.startsWith(`# ${V2_ABLESUNG_DIFF_1219} `)).toBe(true);
    for (const x of ["**Profil**", "Empfehlung: an", "## Rückweg", "## Standardwerte", "Lohn/Projekte : manuell, auf Wunsch des Chefs"]) expect(f).toContain(x);
  });
});
