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
//  plus les règles qui décident d'un trou (R1 à R6 du fichier) : contrôles
//  nommés ou déduits, lectures par ancre, modules, couples, comptes, jours,
//  sources absentes jamais comptées pour zéro, exclusions signées seulement.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  planBerechnen, ausgangsCode, normKey, liensNormalisieren, profileNormalisieren, planText,
  kettenAusKonzept, kettenBauen, fensterTage, KONTEN, FAMILIEN,
} from "../../../scripts/v10/lauf4/deckung-plan.mjs";
import { pruefeGeste } from "../../../scripts/v10/lauf4/geste-schema.mjs";

// ---------------------------------------------------------------- un petit monde
const INVENTAR = {
  elemente: [
    { art: "funktion", id: "BE|mitarbeiter|mitarbeiter-schicht-bestaetigen", titel: "Schicht bestätigen", profile: ["mitarbeiter"], anker: "mitarbeiter-schicht-bestaetigen" },
    { art: "funktion", id: "BE|lohn|lohn-monat", titel: "Lohn-Monat", profile: ["lohn"], anker: "lohn-monat" },
    { art: "ansicht", id: "plan", titel: "Wochenplan", profile: ["einsatzleiter"] },
    { art: "ma-tab", id: "plan", titel: "Mitarbeiter › Plan", profile: ["mitarbeiter"] },
    { art: "schirm-p5", id: "zeiterfassung", titel: "Zeiterfassung", profile: ["lohn"], anker: ["df-volet-zeit"] },
    { art: "komponente", id: "src/modules/x/Karte.jsx", titel: "Karte", anker: ["schicht-karte", "karte.wahl.*"] },
    { art: "klausel", id: "300", titel: "comportement", klasse: "verhalten" },
    { art: "klausel", id: "198", titel: "trois Chrome", klasse: "prozedur", motif: "conduite du test" },
  ],
};
const GATE_SWEEP = {
  tore: [
    { porte: "bestaetigungRepository.antwort", modul: "bestaetigung", datei: "src/modules/bestaetigung/repository.js", zeile: 303, schreibend: true,
      kontrollen: { "GOOD ACTOR": { stand: "gruen" }, "WRONG ACTOR": { stand: "gruen" }, "RÜCKWEG": { stand: "ohne", grund: "R2" } } },
    { porte: "bestaetigungRepository.liste", modul: "bestaetigung", datei: "src/modules/bestaetigung/repository.js", zeile: 120, schreibend: false, kontrollen: {} },
  ],
};
const KETTEN = [{ id: "T1", name: "Une Schicht", konzept: 2, drehbuchV3: 2, glieder: ["pose", "confirme"] }];
const LIENS = { liste: [{ id: "L1", titel: "Bestätigung › Wochenplan", funktionen: ["BE|mitarbeiter|mitarbeiter-schicht-bestaetigen"] }], ohneId: 0 };
// La forme du relevé du lot K10 (PROFILE-LAUF-4.json) : menus, tâches, refus relevés.
const PROFIL = profileNormalisieren({ profile: {
  mitarbeiter: { menue: [{ view: "plan", v3: [] }], aufgaben: [{ id: "mitarbeiter-tag-1", takt: "tag", titel: "confirmer ses Schichten" }] },
  einsatzleiter: { menue: [{ view: "plan", v3: ["DREHBUCH-14-TAGE.json#2026-11-26/einsatzleiter/0"], verweigert: [{ tor: "bestaetigungRepository.antwort" }] }], aufgaben: [] },
} });

const geste = (over = {}) => ({
  id: "2026-11-26|mitarbeiter|schicht-bestaetigen|M01",
  tag: "2026-11-26", uhr: "2026-11-26T12:30",
  akteur: { profil: "mitarbeiter", konto: "p-vt2609-m01" },
  quelle: "v3", tor: "bestaetigungRepository.antwort",
  erwartet: { ergebnis: "ok" },
  lesen: [{ profil: "mitarbeiter", schirm: "plan", anker: "schicht-karte" }],
  kontrollen: ["WRONG ACTOR"],
  deckt: ["funktion:BE|mitarbeiter|mitarbeiter-schicht-bestaetigen"],
  liens: ["L1"], kette: "T1", glied: 1,
  banc: { spielbar: true }, ecran: { spielbar: true },
  text: "M01 confirme sa Schicht",
  ...over,
});
const rechne = (gesten, extra = {}) => planBerechnen({ inventar: INVENTAR, gateSweep: GATE_SWEEP, gesten, liens: LIENS, profile: PROFIL, ketten: KETTEN, ...extra });
const trou = (plan, key) => Object.values(plan.trous.parFamille).flat().find((t) => t.key === key);

describe("LAUF 4 · deckung-plan version 4 (Wortlaut 540)", () => {
  it("le geste d'essai respecte le schéma commun", () => {
    expect(pruefeGeste(geste())).toEqual([]);
  });

  it("① un élément qu'aucun geste ne couvre est un trou, des deux côtés, et le plan reste fermé", () => {
    const plan = rechne([geste()]);
    const t = trou(plan, "funktion:BE|lohn|lohn-monat");
    expect(t).toBeTruthy();
    expect(t.fehlt).toEqual(["banc", "ecran"]);
    expect(t.profile).toEqual(["lohn"]);
    expect(plan.trous.parProfil.lohn).toContain("funktion:BE|lohn|lohn-monat");
    expect(Object.values(plan.trous.parJour).flat()).not.toContain("funktion:BE|lohn|lohn-monat"); // sans geste, sans jour
    expect(plan.trous.ohneTag).toBeGreaterThan(0);
    expect(plan.familien.funktion).toMatchObject({ gesamt: 2, beide: 1, trous: 1 });
    // la fonction couverte n'est pas un trou, et ses deux colonnes nomment le geste
    expect(trou(plan, "funktion:BE|mitarbeiter|mitarbeiter-schicht-bestaetigen")).toBeUndefined();
    expect(plan.deckung["funktion:BE|mitarbeiter|mitarbeiter-schicht-bestaetigen"]).toEqual({ banc: [geste().id], ecran: [geste().id] });
    expect(plan.ok).toBe(false);
    expect(ausgangsCode(plan)).toBe(1);
    expect(ausgangsCode(plan, { rapport: true })).toBe(0);
  });

  it("② un geste non jouable à l'écran ne couvre pas la colonne écran", () => {
    const g = geste({ ecran: { spielbar: false, motif: "feuille JosanWahl" } });
    const plan = rechne([g]);
    const key = "funktion:BE|mitarbeiter|mitarbeiter-schicht-bestaetigen";
    expect(plan.deckung[key]).toEqual({ banc: [g.id], ecran: [] });
    const t = trou(plan, key);
    expect(t.fehlt).toEqual(["ecran"]);
    expect(t.tage).toEqual(["2026-11-26"]);
    expect(plan.trous.parJour["2026-11-26"]).toContain(key);
    expect(plan.gesten.nurBanc).toEqual([{ id: g.id, motif: "feuille JosanWahl" }]);
    // et le banc non jouable laisse la colonne banc vide
    const p2 = rechne([geste({ banc: { spielbar: false, motif: "push" } })]);
    expect(trou(p2, key).fehlt).toEqual(["banc"]);
  });

  it("③ le résultat est déterministe : même octet deux fois, quel que soit l'ordre des gestes", () => {
    const a = geste();
    const b = geste({ id: "2026-11-27|lohn|lohn-monat|L", tag: "2026-11-27", uhr: "2026-11-27T09:00", akteur: { profil: "lohn", konto: "p-vt2609-lohn" }, tor: null, lesen: [{ profil: "lohn", schirm: "zeiterfassung", anker: "df-volet-zeit" }], kontrollen: [], deckt: ["funktion:BE|lohn|lohn-monat"], liens: [], kette: "T1", glied: 2 });
    const eins = JSON.stringify(rechne([a, b]));
    expect(JSON.stringify(rechne([a, b]))).toBe(eins);
    expect(JSON.stringify(rechne([b, a]))).toBe(eins);
    expect(eins).not.toMatch(/erzeugtAm|\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/);
  });

  it("les contrôles : nommés par le geste, GOOD ACTOR déduit d'un « ok », les autres restent des trous", () => {
    const plan = rechne([geste()]);
    expect(trou(plan, "kontrolle:bestaetigungRepository.antwort|GOOD ACTOR")).toBeUndefined();
    expect(trou(plan, "kontrolle:bestaetigungRepository.antwort|WRONG ACTOR")).toBeUndefined();
    expect(trou(plan, "kontrolle:bestaetigungRepository.antwort|RÜCKWEG")).toMatchObject({ grund: "R2", fehlt: ["banc", "ecran"] });
    // un refus attendu ne prouve pas le bon acteur
    const refus = rechne([geste({ erwartet: { ergebnis: "refus", motif: "mauvais acteur" }, kontrollen: [] })]);
    expect(trou(refus, "kontrolle:bestaetigungRepository.antwort|GOOD ACTOR")).toBeTruthy();
    // la forme « kontrolle:<porte>#<contrôle> » du deckt vaut celle à barre
    expect(normKey("kontrolle:a.b#RÜCKWEG")).toBe("kontrolle:a.b|RÜCKWEG");
    const rw = rechne([geste(), geste({ id: "2026-11-26|mitarbeiter|rw|M01", uhr: "2026-11-26T18:00", tor: null, kontrollen: [], deckt: ["kontrolle:bestaetigungRepository.antwort#RÜCKWEG"], liens: [], kette: undefined, glied: undefined })]);
    expect(trou(rw, "kontrolle:bestaetigungRepository.antwort|RÜCKWEG")).toBeUndefined();
  });

  it("un module n'est couvert que quand toutes ses portes le sont", () => {
    const plan = rechne([geste()]);
    expect(trou(plan, "tor:bestaetigungRepository.antwort")).toBeUndefined();
    expect(trou(plan, "tor:bestaetigungRepository.liste")).toBeTruthy();
    expect(trou(plan, "modul:bestaetigung")).toBeTruthy();
    const lecture = geste({ id: "2026-11-26|einsatzleiter|liste|E", uhr: "2026-11-26T13:00", akteur: { profil: "einsatzleiter", konto: "p-vt2609-el" }, tor: null, kontrollen: [], deckt: ["tor:bestaetigungRepository.liste"], lesen: [{ profil: "einsatzleiter", schirm: "plan", anker: "wp-zeile" }], liens: [], kette: undefined, glied: undefined });
    const p2 = rechne([geste(), lecture]);
    expect(trou(p2, "modul:bestaetigung")).toBeUndefined();
    expect(trou(p2, "ansicht:plan")).toBeUndefined();
  });

  it("une lecture couvre l'onglet, la vue, l'écran et le composant par leur ancre, jamais une fonction", () => {
    const plan = rechne([geste()]);
    expect(trou(plan, "ma-tab:plan")).toBeUndefined();
    expect(trou(plan, "ansicht:plan")).toBeTruthy(); // le Mitarbeiter lit son onglet, pas le Wochenplan
    expect(trou(plan, "komponente:src/modules/x/Karte.jsx")).toBeUndefined();
    const prefix = rechne([geste({ lesen: [{ profil: "mitarbeiter", schirm: "plan", anker: "karte.wahl.b05" }] })]);
    expect(trou(prefix, "komponente:src/modules/x/Karte.jsx")).toBeUndefined();
    const nurLesen = rechne([geste({ deckt: ["klausel:300"], lesen: [{ profil: "lohn", schirm: "x", anker: "lohn-monat" }] })]);
    expect(trou(nurLesen, "funktion:BE|lohn|lohn-monat")).toBeTruthy();
  });

  it("liens, maillons, couples et comptes : couverts par le geste qui les joue", () => {
    const plan = rechne([geste()]);
    expect(trou(plan, "lien:L1")).toBeUndefined();
    expect(plan.transversalitaet["BE|mitarbeiter|mitarbeiter-schicht-bestaetigen"]).toEqual({ liens: 1, beide: 1 });
    expect(trou(plan, "kette:T1|1")).toBeUndefined();
    expect(trou(plan, "kette:T1|2")).toBeTruthy();
    expect(trou(plan, "profil-modul:mitarbeiter|plan")).toBeUndefined();
    expect(trou(plan, "konto:M01")).toBeUndefined();
    expect(trou(plan, "konto:M02")).toBeTruthy();
    expect(KONTEN).toHaveLength(15);
  });

  it("les jours : une perturbation par jour sur trois lieux, chaque profil chaque jour ouvré", () => {
    const tage = fensterTage();
    expect(tage).toHaveLength(21);
    expect(tage.filter((t) => t.werktag)).toHaveLength(15);
    const st = (n, lesen) => geste({ id: `2026-11-26|einsatzleiter|stoerung|${n}`, quelle: "stoerung", uhr: `2026-11-26T0${n}:00`, akteur: { profil: "einsatzleiter", konto: "p-vt2609-el" }, tor: null, kontrollen: [], deckt: ["klausel:300"], liens: [], kette: undefined, glied: undefined, lesen });
    const zwei = rechne([st(6, [{ profil: "lohn", schirm: "lohnmonat", anker: "a" }, { profil: "verwaltung", schirm: "dokumente", anker: "b" }])]);
    expect(trou(zwei, "tag-stoerung:2026-11-26")).toMatchObject({ orte: { banc: 2, ecran: 2 } });
    const drei = rechne([st(6, [{ profil: "lohn", schirm: "lohnmonat", anker: "a" }, { profil: "verwaltung", schirm: "dokumente", anker: "b" }]), st(7, [{ profil: "fuhrpark", schirm: "fzliste", anker: "c" }])]);
    expect(trou(drei, "tag-stoerung:2026-11-26")).toBeUndefined();
    expect(trou(drei, "tag-profil:2026-11-26|einsatzleiter")).toBeUndefined();
    expect(trou(drei, "tag-profil:2026-11-26|lohn")).toBeTruthy();
    expect(trou(drei, "tag-profil:2026-11-28|lohn")).toBeUndefined(); // samedi : pas exigé
  });

  it("une source absente n'est pas un zéro, une exclusion ne vaut que signée, un renvoi inconnu se nomme", () => {
    const ohne = planBerechnen({ inventar: INVENTAR, gateSweep: GATE_SWEEP, gesten: [geste()], liens: null, profile: null, ketten: KETTEN });
    expect(ohne.fehlendeQuellen).toEqual(["liens", "profile"]);
    expect(ohne.familien.lien.gesamt).toBe(0);
    expect(ohne.unbekannteVerweise).toEqual([]); // le lien L1 n'est pas « inconnu » tant que la source manque
    // une source lue dont aucun élément ne sort (enveloppe inconnue) est absente, pas zéro
    const leer = rechne([geste()], { liens: liensNormalisieren({ kanten_unbekannt: [{ id: "x" }] }), profile: profileNormalisieren({ irgendwas: 1 }) });
    expect(leer.fehlendeQuellen).toEqual(["liens", "profile"]);
    expect(leer.ok).toBe(false);
    const aus = rechne([geste()], { ausschluesse: [
      { id: "funktion:BE|lohn|lohn-monat", motif: "décision", signiert: { von: "Wilfrid", am: "2026-10-12" } },
      { id: "ansicht:plan", motif: "pas encore signé" },
    ] });
    expect(trou(aus, "funktion:BE|lohn|lohn-monat")).toBeUndefined();
    expect(aus.familien.funktion.ausgeschlossen).toBe(1);
    expect(trou(aus, "ansicht:plan")).toBeTruthy();
    expect(aus.ausschluesse.nichtAngewendet).toEqual([{ id: "ansicht:plan", motif: "pas encore signé", grund: "non signée" }]);
    const faux = rechne([geste({ deckt: ["funktion:n-existe-pas", "klausel:198"] })]);
    expect(faux.unbekannteVerweise).toEqual([{ geste: geste().id, verweis: "funktion:n-existe-pas" }]);
    expect(faux.nichtZuDecken.map((x) => x.key)).toEqual(["klausel:198"]);
  });

  it("le plan se ferme quand tout est couvert des deux côtés", () => {
    const klein = { elemente: [INVENTAR.elemente[0]] };
    const gs = { tore: [{ ...GATE_SWEEP.tore[0], kontrollen: { "GOOD ACTOR": { stand: "gruen" } } }] };
    const tage = fensterTage();
    const gesten = [];
    for (const t of tage) {
      const tag = t.tag;
      for (let n = 0; n < 3; n++) gesten.push({ id: `${tag}|einsatzleiter|stoerung|${n}`, tag, uhr: `${tag}T0${n + 5}:00`, akteur: { profil: "einsatzleiter", konto: "p-vt2609-el" }, quelle: "stoerung", tor: null, erwartet: { ergebnis: "ok" }, lesen: [{ profil: "einsatzleiter", schirm: `ort-${n}`, anker: "x" }], deckt: ["funktion:BE|mitarbeiter|mitarbeiter-schicht-bestaetigen"], text: "perturbation" });
      if (t.werktag) for (const p of ["master", "gf", "teamleiter", "einsatzleiter", "lohn", "verwaltung", "material", "fuhrpark", "kraftstoff", "unterkunft", "fahrgemeinschaft", "statistiker", "lnb", "projektmanager", "qm", "mitarbeiter"])
        gesten.push({ id: `${tag}|${p}|tag`, tag, uhr: `${tag}T09:00`, akteur: { profil: p, konto: p === "mitarbeiter" ? "p-vt2609-m01" : `p-${p}` }, quelle: "deckung", tor: null, erwartet: { ergebnis: "ok" }, lesen: [{ profil: p, schirm: "s", anker: "a" }], deckt: ["funktion:BE|mitarbeiter|mitarbeiter-schicht-bestaetigen"], text: "journée" });
    }
    KONTEN.forEach((m, i) => gesten.push(geste({ id: `2026-11-26|mitarbeiter|schicht-bestaetigen|${m}`, akteur: { profil: "mitarbeiter", konto: `p-vt2609-${m.toLowerCase()}` }, kontrollen: [], liens: ["L1"], kette: "T1", glied: (i % 2) + 1, lesen: [] , tor: "bestaetigungRepository.antwort" })));
    const plan = planBerechnen({ inventar: klein, gateSweep: gs, gesten, liens: LIENS, profile: profileNormalisieren({ paare: [{ profil: "mitarbeiter", modul: "bestaetigung" }] }), ketten: KETTEN });
    expect(Object.values(plan.trous.parFamille).flat().map((t) => t.key)).toEqual([]);
    expect(plan.trous.gesamt).toBe(0);
    expect(plan.ok).toBe(true);
    expect(ausgangsCode(plan)).toBe(0);
    for (const f of FAMILIEN) expect(plan.familien[f].trous).toBe(0);
  });

  it("les sources tolérantes : liens, couples et chaînes lus sous leurs formes probables", () => {
    expect(liensNormalisieren({ liens: [{ id: "a", von: { modul: "kraftstoff", funktion: "F1" }, nach: { modul: "lohn" } }, { von: "x" }] }))
      .toEqual({ liste: [{ id: "a", titel: "kraftstoff › lohn", funktionen: ["F1"] }], ohneId: 1 });
    expect(profileNormalisieren({ paare: [{ profil: "qm", modul: "audit" }] }).paare).toEqual([{ profil: "qm", modul: "audit", ansichten: [], v3: [] }]);
    expect(PROFIL.aufgaben).toEqual([{ id: "mitarbeiter-tag-1", profil: "mitarbeiter", takt: "tag", titel: "confirmer ses Schichten", v3: [] }]);
    expect(PROFIL.verweigert).toEqual([{ profil: "einsatzleiter", tor: "bestaetigungRepository.antwort", modul: "plan" }]);
    const k = kettenAusKonzept("| T17 Une personne arrive | Embauche › documents › première Schicht ; Austritt › dernière paie | mesure |");
    expect(k.T17.glieder).toEqual(["Embauche", "documents", "première Schicht", "Austritt", "dernière paie"]);
    const b = kettenBauen({ konzept3: "| T1 Une Schicht | a › b | m |", drehbuchV3: { tage: [{ profile: { el: [{ kette: "T1", maillon: 3 }] } }] } });
    expect(b).toEqual([{ id: "T1", name: "Une Schicht", konzept: 2, drehbuchV3: 3, glieder: ["a", "b", "maillon 3 (numéroté par le Drehbuch v3)"] }]);
  });

  it("le travail de chaque profil : menu par geste ou renvoi v3, tâche nommée, refus essayé", () => {
    const plan = rechne([geste()]);
    expect(trou(plan, "profil-modul:mitarbeiter|plan")).toBeUndefined();      // le Mitarbeiter joue dans son onglet Plan
    expect(trou(plan, "profil-modul:einsatzleiter|plan")).toBeTruthy();
    expect(trou(plan, "aufgabe:mitarbeiter-tag-1")).toMatchObject({ fehlt: ["banc", "ecran"], profile: ["mitarbeiter"] });
    expect(trou(plan, "profil-refus:einsatzleiter|bestaetigungRepository.antwort")).toBeTruthy();
    const v3 = geste({ id: "2026-11-26|einsatzleiter|plan|0", uhr: "2026-11-26T06:00", herkunft: "DREHBUCH-14-TAGE.json#2026-11-26/einsatzleiter/0", akteur: { profil: "einsatzleiter", konto: "p-rolle-einsatzleiter" }, tor: null, kontrollen: [], deckt: ["klausel:300"], lesen: [{ profil: "lohn", schirm: "x", anker: "y" }], liens: [], kette: undefined, glied: undefined });
    const aufgabe = geste({ id: "2026-11-26|mitarbeiter|tag#deckung", aufgabe: ["mitarbeiter-tag-1"] });
    const refus = geste({ id: "2026-11-26|einsatzleiter|refus#deckung", uhr: "2026-11-26T07:00", akteur: { profil: "einsatzleiter", konto: "p-rolle-einsatzleiter" }, erwartet: { ergebnis: "refus", motif: "Keine Berechtigung" }, kontrollen: ["WRONG ACTOR"], liens: [], kette: undefined, glied: undefined });
    const p2 = rechne([geste(), v3, aufgabe, refus]);
    expect(trou(p2, "profil-modul:einsatzleiter|plan")).toBeUndefined();
    expect(trou(p2, "aufgabe:mitarbeiter-tag-1")).toBeUndefined();
    expect(trou(p2, "profil-refus:einsatzleiter|bestaetigungRepository.antwort")).toBeUndefined();
  });

  it("un nom du LAUF 3 rangé ailleurs aujourd'hui est suivi, et « kette:T1 » seul n'est pas un renvoi inconnu", () => {
    const inv = { elemente: [...INVENTAR.elemente, { art: "ansicht", id: "finanzen/renta", titel: "Kosten & Erlöse › onglet renta", profile: ["statistiker"], onglet: true }] };
    const plan = rechne([geste({ deckt: ["ma-tab:renta", "kette:T1"] })], { inventar: inv });
    expect(plan.aliase).toEqual([{ von: "ma-tab:renta", nach: "ansicht:finanzen/renta" }]);
    expect(trou(plan, "ansicht:finanzen/renta")).toBeUndefined();
    expect(plan.unbekannteVerweise).toEqual([]);
  });

  it("l'écriture : une ligne par élément de liste, et le texte se relit en JSON identique", () => {
    const plan = rechne([geste()]);
    const text = planText(plan);
    expect(JSON.parse(text)).toEqual(JSON.parse(JSON.stringify(plan)));
    const zeile = text.split("\n").find((z) => z.includes('"key":"funktion:BE|lohn|lohn-monat"'));
    expect(zeile && JSON.parse(zeile.trim().replace(/,$/, ""))).toMatchObject({ key: "funktion:BE|lohn|lohn-monat", fehlt: ["banc", "ecran"] });
  });

  it("une porte absente du Gate Sweep n'est ni un trou ni un renvoi inconnu : elle est listée à part, comme un constat", () => {
    const plan = rechne([geste(), geste({ id: "2026-11-26|mitarbeiter|feierabend|M01", uhr: "2026-11-26T19:00", tor: "App.mutiereAnwesen", kontrollen: [], liens: [], kette: undefined, glied: undefined })]);
    expect(plan.toreAusserhalbDesRegisters).toEqual([{ tor: "App.mutiereAnwesen", gesten: 1, beispiel: "2026-11-26|mitarbeiter|feierabend|M01" }]);
    expect(plan.unbekannteVerweise).toEqual([]);
    expect(Object.values(plan.trous.parFamille).flat().some((t) => t.key.includes("mutiereAnwesen"))).toBe(false);
  });
});
