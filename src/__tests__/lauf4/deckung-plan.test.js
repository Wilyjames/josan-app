// ============================================================
//  LAUF 4 · LE PLAN DE COUVERTURE, VERSION 4 (Wortlaut 540 : « tout est
//  rejoué deux fois, au banc et à l'écran, du premier au dernier jour »).
//
//  Concept : docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md, §2, §3,
//  §8 (porte de sortie de la phase B : « zéro élément sans geste »).
//  scripts/v10/lauf4/deckung-plan.mjs lit tout ce qui doit être couvert et
//  tous les gestes du Drehbuch. Ce banc le juge sur des gestes d'essai, sans
//  lire le Drehbuch réel ni écrire un fichier :
//    ① un élément qu'aucun geste ne nomme est un trou, et le plan reste fermé ;
//    ② un geste non jouable à l'écran ne couvre pas la colonne écran ;
//    ③ le résultat est déterministe : même octet deux fois, et quel que soit
//       l'ordre des gestes ;
//  puis les règles R1 à R6 du fichier, chacune dans le sens dangereux (ce qui
//  serait compté couvert à tort) : un contrôle se prouve par l'appel de sa
//  porte et par l'attendu juste, une porte nommée par deckt exige que le
//  geste l'appelle, un couple profil et menu ne se couvre pas par la lecture
//  d'un autre profil, une perturbation ne compte que des lieux réels, une
//  exclusion ne vaut que signée par le propriétaire, une source absente ou illisible
//  n'est jamais un zéro, une forme de geste inattendue est une faute nommée
//  et jamais une chute du plan. Relu le 11.10 par une relecture critique qui
//  avait trouvé quatorze défauts ; chacun a ici son essai.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  planBerechnen, ausgangsCode, normKey, liensNormalisieren, profileNormalisieren, planText,
  kettenAusKonzept, kettenBauen, fensterTage, spielbar, KONTEN, FAMILIEN, ausschluesseAusPorte6,
} from "../../../scripts/v10/lauf4/deckung-plan.mjs";
import { ankerAus, appKomponenten } from "../../../scripts/v10/lauf4/app-struktur-4.mjs";
import { pruefeGeste, FENSTER, WINTERTAGE } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { VT2609_KONTEN } from "../../../scripts/v10/oeil/rollen-konten.mjs";

// ---------------------------------------------------------------- un petit monde
const ANTWORT = "bestaetigungRepository.antwort";
const INVENTAR = {
  elemente: [
    { art: "funktion", id: "BE|mitarbeiter|mitarbeiter-schicht-bestaetigen", titel: "Schicht bestätigen", profile: ["mitarbeiter"], anker: "mitarbeiter-schicht-bestaetigen" },
    { art: "funktion", id: "BE|lohn|lohn-monat", titel: "Lohn-Monat", profile: ["lohn"], anker: "lohn-monat" },
    { art: "ansicht", id: "plan", titel: "Wochenplan", profile: ["einsatzleiter"] },
    { art: "ansicht", id: "lohnmonat", titel: "Lohn-Monat", profile: ["lohn"] },
    { art: "ma-tab", id: "plan", titel: "Mitarbeiter › Plan", profile: ["mitarbeiter"] },
    { art: "schirm-p5", id: "zeiterfassung", titel: "Zeiterfassung", profile: ["lohn"], anker: ["df-volet-zeit"] },
    { art: "komponente", id: "src/modules/x/Karte.jsx", titel: "Karte", anker: ["schicht-karte", "karte.wahl.*"] },
    { art: "klausel", id: "300", titel: "comportement", klasse: "verhalten" },
    { art: "klausel", id: "198", titel: "trois Chrome", klasse: "prozedur", motif: "conduite du test" },
  ],
};
const GATE_SWEEP = {
  tore: [
    { porte: ANTWORT, modul: "bestaetigung", datei: "src/modules/bestaetigung/repository.js", zeile: 303, schreibend: true,
      kontrollen: { "GOOD ACTOR": { stand: "gruen" }, "WRONG ACTOR": { stand: "gruen" }, "DOUBLE CLICK": { stand: "gruen" }, "MISSING REASON": { stand: "ohne", grund: "G0" }, "RÜCKWEG": { stand: "ohne", grund: "R2" } } },
    { porte: "bestaetigungRepository.liste", modul: "bestaetigung", datei: "src/modules/bestaetigung/repository.js", zeile: 120, schreibend: false, kontrollen: {} },
  ],
};
const KETTEN = [{ id: "T1", name: "Une Schicht", konzept: 2, drehbuchV3: 2, glieder: ["pose", "confirme"] }];
const LIENS = { liste: [{ id: "L1", titel: "Bestätigung › Wochenplan", funktionen: ["BE|mitarbeiter|mitarbeiter-schicht-bestaetigen"] }], ohneId: 0 };
// La forme du relevé du lot K10 (PROFILE-LAUF-4.json) : menus, tâches, refus relevés.
const PROFIL = profileNormalisieren({ profile: {
  mitarbeiter: { menue: [{ view: "plan", v3: [] }], aufgaben: [{ id: "tag-1", takt: "tag", titel: "confirmer ses Schichten" }] },
  einsatzleiter: { menue: [{ view: "plan", v3: ["DREHBUCH-14-TAGE.json#2026-11-26/einsatzleiter/0"], verweigert: [{ tor: ANTWORT }] }], aufgaben: [{ id: "tag-1", takt: "tag", titel: "relire le plan" }] },
  lohn: { menue: [{ view: "plan", v3: [] }], aufgaben: [] },
} });

const geste = (over = {}) => ({
  id: "2026-11-26|mitarbeiter|schicht-bestaetigen|M01",
  tag: "2026-11-26", uhr: "2026-11-26T12:30",
  akteur: { profil: "mitarbeiter", konto: "p-vt2609-m01" },
  quelle: "v3", tor: ANTWORT,
  erwartet: { ergebnis: "ok" },
  lesen: [{ profil: "mitarbeiter", schirm: "plan", anker: "schicht-karte" }],
  kontrollen: ["DOUBLE CLICK"],
  deckt: ["funktion:BE|mitarbeiter|mitarbeiter-schicht-bestaetigen"],
  liens: ["L1"], kette: "T1", glied: 1,
  banc: { spielbar: true }, ecran: { spielbar: true },
  text: "M01 confirme sa Schicht",
  ...over,
});
/** Un geste nu, sans porte ni chaîne, à compléter. */
const nu = (id, over = {}) => ({ id, tag: id.slice(0, 10), uhr: `${id.slice(0, 10)}T08:00`, akteur: { profil: "einsatzleiter", konto: "p-rolle-einsatzleiter" }, quelle: "v3", tor: null, erwartet: { ergebnis: "ok" }, lesen: [], deckt: ["klausel:300"], text: "essai", ...over });
const rechne = (gesten, extra = {}) => planBerechnen({ inventar: INVENTAR, gateSweep: GATE_SWEEP, gesten, liens: LIENS, profile: PROFIL, ketten: KETTEN, ...extra });
const trou = (plan, key) => Object.values(plan.trous.parFamille).flat().find((t) => t.key === key);
const fautes = (plan) => plan.unbekannteVerweise.map((u) => u.verweis).join("\n");

describe("LAUF 4 · deckung-plan version 4 (Wortlaut 540)", () => {
  it("le geste d'essai respecte le schéma commun", () => {
    expect(pruefeGeste(geste())).toEqual([]);
  });

  it("① un élément qu'aucun geste ne couvre est un trou, des deux côtés, et le plan reste fermé", () => {
    const plan = rechne([geste()]);
    const t = trou(plan, "funktion:BE|lohn|lohn-monat");
    expect(t).toMatchObject({ fehlt: ["banc", "ecran"], profile: ["lohn"] });
    expect(plan.trous.parProfil.lohn).toContain("funktion:BE|lohn|lohn-monat");
    expect(Object.values(plan.trous.parJour).flat()).not.toContain("funktion:BE|lohn|lohn-monat"); // sans geste, sans jour
    expect(plan.trous.ohneTag).toBeGreaterThan(0);
    expect(plan.familien.funktion).toMatchObject({ gesamt: 2, beide: 1, trous: 1 });
    expect(trou(plan, "funktion:BE|mitarbeiter|mitarbeiter-schicht-bestaetigen")).toBeUndefined();
    expect(plan.deckung["funktion:BE|mitarbeiter|mitarbeiter-schicht-bestaetigen"]).toEqual({ banc: [geste().id], ecran: [geste().id] });
    expect(plan.ok).toBe(false);
    expect(ausgangsCode(plan)).toBe(1);
    expect(ausgangsCode(plan, { rapport: true })).toBe(0);
  });

  it("② un geste non jouable à l'écran ne couvre pas la colonne écran, quelle que soit la forme de la déclaration", () => {
    const key = "funktion:BE|mitarbeiter|mitarbeiter-schicht-bestaetigen";
    const g = geste({ ecran: { spielbar: false, motif: "feuille JosanWahl" } });
    const plan = rechne([g]);
    expect(plan.deckung[key]).toEqual({ banc: [g.id], ecran: [] });
    expect(trou(plan, key)).toMatchObject({ fehlt: ["ecran"], tage: ["2026-11-26"] });
    expect(plan.trous.parJour["2026-11-26"]).toContain(key);
    expect(plan.gesten.nurBanc).toEqual([{ id: g.id, motif: "feuille JosanWahl" }]);
    expect(trou(rechne([geste({ banc: { spielbar: false, motif: "push" } })]), key).fehlt).toEqual(["banc"]);
    // une déclaration qui n'est pas { spielbar: booléen } ne couvre pas, et se nomme
    for (const ecran of [false, { spielbar: "false", motif: "push" }, { spielbar: 0 }, {}]) {
      expect(spielbar({ ecran }, "ecran")).toBe(false);
      const p = rechne([geste({ ecran })]);
      expect(trou(p, key).fehlt).toEqual(["ecran"]);
      expect(fautes(p)).toMatch(/ecran illisible/);
    }
    expect(spielbar({}, "ecran")).toBe(true);
  });

  it("③ le résultat est déterministe : même octet deux fois, quel que soit l'ordre des gestes", () => {
    const a = geste();
    const b = nu("2026-11-27|lohn|lohn-monat|L", { akteur: { profil: "lohn", konto: "p-rolle-lohn" }, lesen: [{ profil: "lohn", schirm: "zeiterfassung", anker: "df-volet-zeit" }], deckt: ["funktion:BE|lohn|lohn-monat"], kette: "T1", glied: 2 });
    const eins = JSON.stringify(rechne([a, b]));
    expect(JSON.stringify(rechne([a, b]))).toBe(eins);
    expect(JSON.stringify(rechne([b, a]))).toBe(eins);
    expect(eins).not.toMatch(/erzeugtAm|\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  });

  it("R2 · un contrôle se prouve par l'appel de sa porte et par l'attendu juste", () => {
    const k = (c) => `kontrolle:${ANTWORT}|${c}`;
    const plan = rechne([geste()]);
    expect(trou(plan, k("GOOD ACTOR"))).toBeUndefined();           // déduit d'un « ok »
    expect(trou(plan, k("DOUBLE CLICK"))).toBeUndefined();         // nommé, « ok »
    expect(trou(plan, k("WRONG ACTOR"))).toBeTruthy();
    expect(trou(plan, k("RÜCKWEG"))).toMatchObject({ grund: "R2", fehlt: ["banc", "ecran"] });
    // un « ok » ne prouve pas le mauvais acteur que le code refuse
    const okFaux = rechne([geste({ kontrollen: ["WRONG ACTOR"] })]);
    expect(trou(okFaux, k("WRONG ACTOR"))).toBeTruthy();
    expect(fautes(okFaux)).toMatch(/WRONG ACTOR .* « refus »/);
    // le refus le prouve, et ne prouve pas le bon acteur
    const refus = rechne([geste({ erwartet: { ergebnis: "refus", motif: "Keine Berechtigung" }, kontrollen: ["WRONG ACTOR"] })]);
    expect(trou(refus, k("WRONG ACTOR"))).toBeUndefined();
    expect(trou(refus, k("GOOD ACTOR"))).toBeTruthy();
    expect(fautes(rechne([geste({ erwartet: { ergebnis: "refus", motif: "x" }, kontrollen: ["GOOD ACTOR"] })]))).toMatch(/GOOD ACTOR .* « ok »/);
    // « sans objet » (G0) : la porte écrit sans motif, l'essai attend « ok »
    expect(trou(rechne([geste({ kontrollen: ["MISSING REASON"] })]), k("MISSING REASON"))).toBeUndefined();
    // le Rückweg se prouve par un autre geste, nommé dans deckt ; la forme « # » vaut la barre
    expect(normKey(`kontrolle:${ANTWORT}#RÜCKWEG`)).toBe(k("RÜCKWEG"));
    const rw = rechne([geste(), nu("2026-11-26|mitarbeiter|rw|M01", { deckt: [`kontrolle:${ANTWORT}#RÜCKWEG`] })]);
    expect(trou(rw, k("RÜCKWEG"))).toBeUndefined();
    // un contrôle lié à la porte ne se prouve pas par un geste qui ne l'appelle pas
    const fremd = rechne([nu("2026-11-26|einsatzleiter|x|E", { deckt: [k("DOUBLE CLICK")] })]);
    expect(trou(fremd, k("DOUBLE CLICK"))).toBeTruthy();
    expect(fautes(fremd)).toMatch(/DOUBLE CLICK .* appelle aucune porte/);
  });

  it("R1 · une porte nommée par deckt exige que le geste l'appelle ; une faute de frappe ne couvre rien", () => {
    const tippfehler = rechne([geste({ tor: "bestaetigungRepository.antwrot", kontrollen: [], deckt: [`tor:${ANTWORT}`, `kontrolle:${ANTWORT}#GOOD ACTOR`, "funktion:BE|mitarbeiter|mitarbeiter-schicht-bestaetigen"] })]);
    expect(trou(tippfehler, `tor:${ANTWORT}`)).toBeTruthy();
    expect(trou(tippfehler, `kontrolle:${ANTWORT}|GOOD ACTOR`)).toBeTruthy();
    expect(tippfehler.toreAusserhalbDesRegisters.map((t) => t.tor)).toEqual(["bestaetigungRepository.antwrot"]);
    expect(tippfehler.ok).toBe(false);
    expect(fautes(tippfehler)).toMatch(/absente du Gate Sweep/);
    // une lecture ne couvre pas une porte d'écriture, mais couvre une porte de lecture
    const lecture = rechne([nu("2026-11-26|einsatzleiter|l|E", { deckt: [`tor:${ANTWORT}`, "tor:bestaetigungRepository.liste"] })]);
    expect(trou(lecture, `tor:${ANTWORT}`)).toBeTruthy();
    expect(trou(lecture, "tor:bestaetigungRepository.liste")).toBeUndefined();
    // des contrôles nommés sans porte appelée, ou sur une porte de lecture, sont des fautes nommées
    expect(fautes(rechne([nu("2026-11-26|einsatzleiter|k|E", { kontrollen: ["AUDIT"] })]))).toMatch(/sans porte appelée/);
    expect(fautes(rechne([nu("2026-11-26|einsatzleiter|k|E", { tor: "bestaetigungRepository.liste", kontrollen: ["AUDIT"], lesen: [{ profil: "einsatzleiter", schirm: "plan", anker: "a" }] })]))).toMatch(/porte de lecture/);
  });

  it("R5 · un module n'est couvert que par toutes ses portes non exclues", () => {
    const plan = rechne([geste()]);
    expect(trou(plan, `tor:${ANTWORT}`)).toBeUndefined();
    expect(trou(plan, "tor:bestaetigungRepository.liste")).toBeTruthy();
    expect(trou(plan, "modul:bestaetigung")).toBeTruthy();
    const lecture = nu("2026-11-26|einsatzleiter|liste|E", { deckt: ["tor:bestaetigungRepository.liste"], lesen: [{ profil: "einsatzleiter", schirm: "plan", anker: "wp-zeile" }] });
    const p2 = rechne([geste(), lecture]);
    expect(trou(p2, "modul:bestaetigung")).toBeUndefined();
    expect(trou(p2, "ansicht:plan")).toBeUndefined();
    // une porte exclue (signée) ne laisse pas son module trou pour toujours
    const p3 = rechne([geste()], { ausschluesse: [{ id: "tor:bestaetigungRepository.liste", motif: "essai", signiert: { von: "le propriétaire", am: "2026-10-12" } }] });
    expect(trou(p3, "modul:bestaetigung")).toBeUndefined();
  });

  it("ausschluesseAusPorte6 · convertit le registre réel (signature unique, `element` pas `id`) sans y toucher", () => {
    const registre = {
      summe: { elemente: 2 },
      unterschrift_proprietaire: { am: "2026-10-12", wortlaut: "le reste tu decides selon ton vorschlag" },
      elemente: [
        { element: "ansicht:navigation", gesten: ["x"], motif: "le presse-papiers est un geste du navigateur" },
        { element: "tor:x.y", gesten: ["y"], motif: "m" },
      ],
    };
    const { lignes, ecarts } = ausschluesseAusPorte6(registre);
    expect(ecarts).toEqual([]);
    expect(lignes).toEqual([
      { id: "ansicht:navigation", motif: "le presse-papiers est un geste du navigateur", signiert: { von: "le propriétaire", am: "2026-10-12" } },
      { id: "tor:x.y", motif: "m", signiert: { von: "le propriétaire", am: "2026-10-12" } },
    ]);
    // la signature n'est JAMAIS inventée : absente ou mal formée, aucune ligne n'est signée, et c'est un écart nommé, pas une correction.
    const sansSignature = ausschluesseAusPorte6({ summe: { elemente: 1 }, elemente: [{ element: "a:b", motif: "m" }] });
    expect(sansSignature.lignes).toEqual([{ id: "a:b", motif: "m", signiert: {} }]);
    expect(sansSignature.ecarts[0]).toMatch(/unterschrift_proprietaire\.am/);
    // un compte annoncé qui ne colle pas au registre réel est un écart, jamais réparé en silence.
    const compteFaux = ausschluesseAusPorte6({ summe: { elemente: 226 }, unterschrift_proprietaire: { am: "2026-10-12" }, elemente: [{ element: "a:b", motif: "m" }] });
    expect(compteFaux.ecarts[0]).toMatch(/226.*\b1\b/);
    expect(compteFaux.lignes).toHaveLength(1); // l'écart se signale, il ne change pas ce qui est appliqué
    // absent ou mal formé (tableau au lieu de l'objet attendu) : rien à appliquer, rien à inventer.
    expect(ausschluesseAusPorte6(null)).toEqual({ lignes: [], ecarts: [] });
    expect(ausschluesseAusPorte6([])).toEqual({ lignes: [], ecarts: [] });
  });

  it("R3 · une lecture couvre l'onglet, la vue, l'écran et le composant par leur ancre, jamais une fonction", () => {
    const plan = rechne([geste()]);
    expect(trou(plan, "ma-tab:plan")).toBeUndefined();
    expect(trou(plan, "ansicht:plan")).toBeTruthy(); // le Mitarbeiter lit son onglet, pas le Wochenplan
    expect(trou(plan, "komponente:src/modules/x/Karte.jsx")).toBeUndefined();
    const prefix = rechne([geste({ lesen: [{ profil: "mitarbeiter", schirm: "plan", anker: "karte.wahl.b05" }] })]);
    expect(trou(prefix, "komponente:src/modules/x/Karte.jsx")).toBeUndefined();
    const nurLesen = rechne([nu("2026-11-26|lohn|l|L", { lesen: [{ profil: "lohn", schirm: "x", anker: "lohn-monat" }] })]);
    expect(trou(nurLesen, "funktion:BE|lohn|lohn-monat")).toBeTruthy();
    expect(nurLesen.schirmeAusserhalbDesInventars).toEqual([{ schirm: "x", lesungen: 1 }]);
    // une précision après l'id, ou la sorte devant, se lit ; un nom qui n'est pas un id, non
    const deko = rechne([nu("2026-11-26|lohn|d|L", { lesen: [{ profil: "lohn", schirm: "lohnmonat › Zuschläge", anker: "a" }, { profil: "lohn", schirm: "zeiterfassung (Klärung)", anker: "b" }, { profil: "lohn", schirm: "ma-tab:plan", anker: "c" }, { profil: "lohn", schirm: "cloche", anker: "d" }] })]);
    expect(trou(deko, "ansicht:lohnmonat")).toBeUndefined();
    expect(trou(deko, "schirm-p5:zeiterfassung")).toBeUndefined();
    expect(trou(deko, "ma-tab:plan")).toBeUndefined();
    expect(deko.schirmeAusserhalbDesInventars).toEqual([{ schirm: "cloche", lesungen: 1 }]);
  });

  it("liens, maillons et comptes : couverts par le geste qui les joue", () => {
    const plan = rechne([geste()]);
    expect(trou(plan, "lien:L1")).toBeUndefined();
    expect(plan.transversalitaet["BE|mitarbeiter|mitarbeiter-schicht-bestaetigen"]).toEqual({ liens: 1, beide: 1 });
    expect(trou(plan, "kette:T1|1")).toBeUndefined();
    expect(trou(plan, "kette:T1|2")).toBeTruthy();
    expect(trou(plan, "konto:M01")).toBeUndefined();
    expect(trou(plan, "konto:M02")).toBeTruthy();
    // Ensemble contre ensemble, jamais un compte en dur : KONTEN (ce que CE plan exige comme
    // comptes Mitarbeiter) doit nommer exactement les mêmes comptes que VT2609_KONTEN
    // (scripts/v10/oeil/rollen-konten.mjs, la source réelle qui les crée). Si cette source
    // changeait de nombre, ce banc le dirait sans qu'on ait à retoucher un chiffre ici.
    expect(new Set(KONTEN.map((m) => m.toLowerCase()))).toEqual(new Set(VT2609_KONTEN.map((k) => k.mitarbeiterId)));
  });

  it("R5 · le travail de chaque profil : son menu, ses tâches, ses refus, jamais par la lecture d'un autre", () => {
    const plan = rechne([geste()]);
    expect(trou(plan, "profil-modul:mitarbeiter|plan")).toBeUndefined();      // il lit son onglet Plan
    expect(trou(plan, "profil-modul:einsatzleiter|plan")).toBeTruthy();
    // un « ok » de Lohn pendant que l'Einsatzleiter lit le plan ne couvre pas « lohn dans plan »
    const autre = rechne([geste({ id: "2026-11-26|lohn|x|L", akteur: { profil: "lohn", konto: "p-rolle-lohn" }, lesen: [{ profil: "einsatzleiter", schirm: "plan", anker: "a" }], liens: [], kette: undefined, glied: undefined })]);
    expect(trou(autre, "profil-modul:lohn|plan")).toBeTruthy();
    expect(trou(autre, "profil-modul:einsatzleiter|plan")).toBeUndefined(); // sa propre lecture le couvre
    // les tâches de deux profils au même id restent deux tâches
    expect(PROFIL.aufgaben.map((a) => `${a.profil}|${a.id}`)).toEqual(["einsatzleiter|tag-1", "mitarbeiter|tag-1"]);
    expect(trou(plan, "aufgabe:mitarbeiter|tag-1")).toMatchObject({ fehlt: ["banc", "ecran"], profile: ["mitarbeiter"] });
    const v3 = nu("2026-11-26|einsatzleiter|plan|0", { uhr: "2026-11-26T06:00", herkunft: "DREHBUCH-14-TAGE.json#2026-11-26/einsatzleiter/0" });
    const aufgabe = geste({ id: "2026-11-26|mitarbeiter|tag#deckung", aufgabe: ["tag-1"] });
    const refusOhne = geste({ id: "2026-11-26|einsatzleiter|refus#deckung", uhr: "2026-11-26T07:00", akteur: { profil: "einsatzleiter", konto: "p-rolle-einsatzleiter" }, erwartet: { ergebnis: "refus", motif: "Monat geschlossen" }, kontrollen: [], liens: [], kette: undefined, glied: undefined });
    const p2 = rechne([geste(), v3, aufgabe, refusOhne]);
    expect(trou(p2, "profil-modul:einsatzleiter|plan")).toBeUndefined();
    expect(trou(p2, "aufgabe:mitarbeiter|tag-1")).toBeUndefined();
    expect(trou(p2, "aufgabe:einsatzleiter|tag-1")).toBeTruthy();
    expect(trou(p2, `profil-refus:einsatzleiter|${ANTWORT}`)).toBeTruthy(); // un refus qui ne dit pas « mauvais acteur »
    const p3 = rechne([{ ...refusOhne, erwartet: { ergebnis: "refus", motif: "Keine Berechtigung" }, kontrollen: ["WRONG ACTOR"] }]);
    expect(trou(p3, `profil-refus:einsatzleiter|${ANTWORT}`)).toBeUndefined();
  });

  it("R5 · les jours : une perturbation sur trois lieux réels, chaque profil chaque jour ouvré", () => {
    const tage = fensterTage();
    // Ensemble contre ensemble, jamais un compte en dur : l'attendu se dérive de FENSTER et
    // WINTERTAGE (geste-schema.mjs, la source réelle), pas d'un chiffre figé ici — si WINTERTAGE
    // gagne ou perd un jour, ce banc suit sans qu'on ait à le retoucher.
    const joursFenster = [];
    for (let t = new Date(`${FENSTER.von}T12:00:00Z`); t <= new Date(`${FENSTER.bis}T12:00:00Z`); t = new Date(t.getTime() + 864e5)) joursFenster.push(t.toISOString().slice(0, 10));
    const attendu = new Set([...joursFenster, ...WINTERTAGE]);
    expect(new Set(tage.map((t) => t.tag))).toEqual(attendu);
    const estOuvre = (d) => { const wt = new Date(`${d}T12:00:00Z`).getUTCDay(); return wt >= 1 && wt <= 5; };
    expect(new Set(tage.filter((t) => t.werktag).map((t) => t.tag))).toEqual(new Set([...attendu].filter(estOuvre)));
    const st = (n, over) => nu(`2026-11-26|einsatzleiter|stoerung|${n}`, { quelle: "stoerung", uhr: `2026-11-26T0${n}:00`, ...over });
    // des noms d'écran inventés ne sont pas des lieux
    const faux = rechne([st(6, { lesen: [{ profil: "lohn", schirm: "xx", anker: "a" }, { profil: "lohn", schirm: "yy", anker: "b" }, { profil: "lohn", schirm: "zz", anker: "c" }] })]);
    expect(trou(faux, "tag-stoerung:2026-11-26")).toMatchObject({ orte: { banc: 0, ecran: 0 } });
    const zwei = rechne([st(6, { lesen: [{ profil: "lohn", schirm: "lohnmonat", anker: "a" }, { profil: "lohn", schirm: "zeiterfassung", anker: "df-volet-zeit" }] })]);
    expect(trou(zwei, "tag-stoerung:2026-11-26")).toMatchObject({ orte: { banc: 2, ecran: 2 } });
    const drei = rechne([
      st(6, { lesen: [{ profil: "lohn", schirm: "lohnmonat", anker: "a" }, { profil: "lohn", schirm: "zeiterfassung", anker: "b" }] }),
      st(7, { tor: "bestaetigungRepository.liste", deckt: ["tor:bestaetigungRepository.liste"], lesen: [{ profil: "einsatzleiter", schirm: "plan", anker: "c" }] }),
    ]);
    expect(trou(drei, "tag-stoerung:2026-11-26")).toBeUndefined(); // lohnmonat, zeiterfassung, plan, module bestaetigung
    expect(trou(drei, "tag-profil:2026-11-26|einsatzleiter")).toBeUndefined();
    expect(trou(drei, "tag-profil:2026-11-26|lohn")).toBeTruthy();
    expect(trou(drei, "tag-profil:2026-11-28|lohn")).toBeUndefined(); // samedi : pas exigé
  });

  it("R6 · une source absente ou illisible n'est pas un zéro ; une exclusion ne vaut que signée par le propriétaire ; un renvoi inconnu se nomme", () => {
    const ohne = planBerechnen({ inventar: INVENTAR, gateSweep: GATE_SWEEP, gesten: [geste()], liens: null, profile: null, ketten: KETTEN });
    expect(ohne.fehlendeQuellen).toEqual(["liens", "profile"]);
    expect(ohne.familien.lien.gesamt).toBe(0);
    expect(ohne.unbekannteVerweise).toEqual([]); // le lien L1 n'est pas « inconnu » tant que la source manque
    const leer = rechne([geste()], { liens: liensNormalisieren({ kanten_unbekannt: [{ id: "x" }] }), profile: profileNormalisieren({ irgendwas: 1 }) });
    expect(leer.fehlendeQuellen).toEqual(["liens", "profile"]);
    expect(leer.ok).toBe(false);
    expect(planBerechnen({ inventar: INVENTAR, gateSweep: GATE_SWEEP, gesten: [], liens: LIENS, profile: PROFIL, ketten: [] }).fehlendeQuellen).toEqual(["ketten"]);
    const aus = rechne([geste()], { ausschluesse: [
      { id: "funktion:BE|lohn|lohn-monat", motif: "décision", signiert: { von: "le propriétaire", am: "2026-10-12" } },
      { id: "ansicht:plan", motif: "pas encore signé" },
      { id: "ansicht:lohnmonat", motif: "signé par un autre", signiert: { von: "agent K11", am: "demain" } },
    ] });
    expect(trou(aus, "funktion:BE|lohn|lohn-monat")).toBeUndefined();
    expect(aus.familien.funktion.ausgeschlossen).toBe(1);
    expect(trou(aus, "ansicht:plan")).toBeTruthy();
    expect(trou(aus, "ansicht:lohnmonat")).toBeTruthy();
    expect(aus.ausschluesse.nichtAngewendet.map((x) => x.id)).toEqual(["ansicht:plan", "ansicht:lohnmonat"]);
    expect(aus.ausschluesse.nichtAngewendet[1].grund).toMatch(/le propriétaire/);
    const faux = rechne([geste({ deckt: ["funktion:n-existe-pas", "klausel:198"] })]);
    expect(faux.unbekannteVerweise).toEqual([{ geste: geste().id, verweis: "funktion:n-existe-pas" }]);
    expect(faux.nichtZuDecken.map((x) => x.key)).toEqual(["klausel:198"]);
  });

  it("une forme inattendue d'un geste est une faute nommée, jamais une chute du plan", () => {
    const plan = rechne([geste({ lesen: { profil: "x" }, kontrollen: "DOUBLE CLICK", liens: { a: 1 } })]);
    expect(fautes(plan)).toMatch(/lesen n'est pas une liste/);
    expect(fautes(plan)).toMatch(/kontrollen n'est pas une liste/);
    expect(fautes(plan)).toMatch(/liens n'est pas une liste/);
    expect(plan.ok).toBe(false);
  });

  it("le plan se ferme quand tout est couvert des deux côtés", () => {
    const klein = { elemente: [INVENTAR.elemente[0], ...["a", "b", "c"].map((id) => ({ art: "ansicht", id, titel: id, profile: ["einsatzleiter"] }))] };
    const gs = { tore: [{ ...GATE_SWEEP.tore[0], kontrollen: { "GOOD ACTOR": { stand: "gruen" } } }] };
    const gesten = [];
    const F = "funktion:BE|mitarbeiter|mitarbeiter-schicht-bestaetigen";
    for (const t of fensterTage()) {
      const tag = t.tag;
      ["a", "b", "c"].forEach((ort, n) => gesten.push(nu(`${tag}|einsatzleiter|stoerung|${n}`, { uhr: `${tag}T0${n + 5}:00`, quelle: "stoerung", lesen: [{ profil: "einsatzleiter", schirm: ort, anker: "x" }], deckt: [F] })));
      if (t.werktag) for (const p of ["master", "gf", "teamleiter", "einsatzleiter", "lohn", "verwaltung", "material", "fuhrpark", "kraftstoff", "unterkunft", "fahrgemeinschaft", "statistiker", "lnb", "projektmanager", "qm", "mitarbeiter"])
        gesten.push(nu(`${tag}|${p}|tag`, { uhr: `${tag}T09:00`, quelle: "deckung", akteur: { profil: p, konto: p === "mitarbeiter" ? "p-vt2609-m01" : `p-rolle-${p}` }, deckt: [F] }));
    }
    KONTEN.forEach((m, i) => gesten.push(geste({ id: `2026-11-26|mitarbeiter|schicht-bestaetigen|${m}`, akteur: { profil: "mitarbeiter", konto: `p-vt2609-${m.toLowerCase()}` }, kontrollen: [], kette: "T1", glied: (i % 2) + 1, lesen: [] })));
    const plan = planBerechnen({ inventar: klein, gateSweep: gs, gesten, liens: LIENS, profile: profileNormalisieren({ paare: [{ profil: "mitarbeiter", modul: "bestaetigung" }] }), ketten: KETTEN });
    expect(Object.values(plan.trous.parFamille).flat().map((t) => t.key)).toEqual([]);
    expect(plan.unbekannteVerweise).toEqual([]);
    expect(plan.trous.gesamt).toBe(0);
    expect(plan.ok).toBe(true);
    expect(ausgangsCode(plan)).toBe(0);
    for (const f of FAMILIEN) expect(plan.familien[f].trous).toBe(0);
  });

  it("les sources tolérantes : liens, profils et chaînes lus sous leurs formes probables", () => {
    expect(liensNormalisieren({ liens: [{ id: "a", von: { modul: "kraftstoff", funktion: "F1" }, nach: { modul: "lohn" } }, { von: "x" }] }))
      .toEqual({ liste: [{ id: "a", titel: "kraftstoff › lohn", funktionen: ["F1"] }], ohneId: 1 });
    expect(profileNormalisieren({ paare: [{ profil: "qm", modul: "audit" }] }).paare).toEqual([{ profil: "qm", modul: "audit", ansichten: [], v3: [] }]);
    expect(PROFIL.verweigert).toEqual([{ profil: "einsatzleiter", tor: ANTWORT, modul: "plan" }]);
    const k = kettenAusKonzept("| T17 Une personne arrive | Embauche › documents › première Schicht ; Austritt › dernière paie | mesure |");
    expect(k.T17.glieder).toEqual(["Embauche", "documents", "première Schicht", "Austritt", "dernière paie"]);
    const b = kettenBauen({ konzept3: "| T1 Une Schicht | a › b | m |", drehbuchV3: { tage: [{ profile: { el: [{ kette: "T1", maillon: 3 }] } }] } });
    expect(b).toEqual([{ id: "T1", name: "Une Schicht", konzept: 2, drehbuchV3: 3, glieder: ["a", "b", "maillon 3 (numéroté par le Drehbuch v3)"] }]);
  });

  it("la forme réelle de K1 (LIENS-LAUF-4.json, 11.10) : ecrivain, lecteurs, et la fonction tenue à part dans « fonctions »", () => {
    const reel = {
      liens: [{ id: "a>kv:x", fait: "kv:x", ecrivain: { modul: "kraftstoff", porte: "a" }, lecteurs: [{ modul: "lohn" }, { modul: "lohn" }, { modul: "statistik" }] }],
      fonctions: { "BE|kraftstoff|f1": { amont: [], aval: ["a>kv:x"] }, "BE|lohn|f2": { amont: ["a>kv:x"], aval: [] } },
    };
    const r = liensNormalisieren(reel);
    expect(r).toEqual({ liste: [{ id: "a>kv:x", titel: "kraftstoff › kv:x › lohn, statistik", funktionen: ["BE|kraftstoff|f1", "BE|lohn|f2"] }], ohneId: 0 });
  });

  it("un nom du LAUF 3 rangé ailleurs aujourd'hui est suivi, et « kette:T1 » seul n'est pas un renvoi inconnu", () => {
    const inv = { elemente: [...INVENTAR.elemente, { art: "ansicht", id: "finanzen/renta", titel: "Kosten & Erlöse › onglet renta", profile: ["statistiker"], onglet: true }] };
    const plan = rechne([geste({ deckt: ["ma-tab:renta", "kette:T1"] })], { inventar: inv });
    expect(plan.aliase).toEqual([{ von: "ma-tab:renta", nach: "ansicht:finanzen/renta" }]);
    expect(trou(plan, "ansicht:finanzen/renta")).toBeUndefined();
    expect(plan.unbekannteVerweise).toEqual([]);
  });

  it("une porte absente du Gate Sweep, appelée par le geste, est un constat à part et pas un trou", () => {
    const plan = rechne([geste(), geste({ id: "2026-11-26|mitarbeiter|feierabend|M01", uhr: "2026-11-26T19:00", tor: "App.mutiereAnwesen", deckt: ["tor:App.mutiereAnwesen", "funktion:BE|mitarbeiter|mitarbeiter-schicht-bestaetigen"], kontrollen: [], liens: [], kette: undefined, glied: undefined })]);
    expect(plan.toreAusserhalbDesRegisters).toEqual([{ tor: "App.mutiereAnwesen", gesten: 1, beispiel: "2026-11-26|mitarbeiter|feierabend|M01" }]);
    expect(plan.unbekannteVerweise).toEqual([]);
    expect(Object.values(plan.trous.parFamille).flat().some((t) => t.key.includes("mutiereAnwesen"))).toBe(false);
  });

  it("l'écriture : une ligne par élément de liste, et le texte se relit en JSON identique", () => {
    const plan = rechne([geste()]);
    const text = planText(plan);
    expect(JSON.parse(text)).toEqual(JSON.parse(JSON.stringify(plan)));
    const zeile = text.split("\n").find((z) => z.includes('"key":"funktion:BE|lohn|lohn-monat"'));
    expect(zeile && JSON.parse(zeile.trim().replace(/,$/, ""))).toMatchObject({ key: "funktion:BE|lohn|lohn-monat", fehlt: ["banc", "ecran"] });
  });

  it("l'inventaire : le composant racine « export default function App » et ses ancres sont à lui, pas au voisin", () => {
    const app = [
      "function WelcomeSplash({name}){",
      '  return <div data-anker="splash.tor"/>;',
      "}",
      "export default function App(){",
      '  return <div data-anker="plan.import-vorschau"/>;',
      "}",
      "async function Lade(){ return 1; }",
    ].join("\n");
    const k = appKomponenten(app);
    expect(k.map((x) => x.name)).toEqual(["WelcomeSplash", "App", "Lade"]);
    expect(ankerAus(k[0].code)).toEqual(["splash.tor"]);
    expect(ankerAus(k[1].code)).toEqual(["plan.import-vorschau"]);
    // un sélecteur n'est pas une ancre ; les deux branches d'un ternaire en sont
    expect(ankerAus('q(`[data-anker="${a}"]`); x(\'[data-anker="\' + anker + \'"]\'); <p data-anker={ok ? "a.ja" : "a.nein"}/>')).toEqual(["a.ja", "a.nein"]);
  });
});
