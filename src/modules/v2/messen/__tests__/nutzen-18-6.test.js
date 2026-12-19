// C2-NUTZEN (compte 2, lot 14) — banc « concept 18.6 » : mesurer l'intérêt pour Josan. Les six indicateurs que la mémoire
// laissait « nicht gemessen », le tableau complet, et les cinq conditions de sortie. Données INVENTÉES, aucun nom réel.
// concept 18.2 : non refait ici — R15–R25 sont prouvés par la recette (geprueft.gen.js), lus par ausgangPruefen.
import { describe, it, expect, vi } from "vitest";
import { readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { falschBereit, nichtErbrachteStd, reaktionszeit, vorlauf, planstabilitaet, entscheidungsaufwand, gegenReferenz, perzentil, median, VORGABEN } from "../indikatoren.js";
import { nutzenVoll } from "../nutzenVoll.js";
import { nutzenMessen } from "../../gedaechtnis/nutzen.js";
import { ausgangPruefen, AUSGANGSBEDINGUNGEN } from "../ausgang.js";
import { GEPRUEFT } from "../../recette/geprueft.gen.js";
import { V2_MESSEN, v2MessenAn } from "../schalter.js";
import { readdirSync as __readdir } from "node:fs";   // PAIE (V2-RECETTE 19.12, ordre COORD) : chaque parcours de ce banc passe par __ohnePaie
import __fsStandard from "node:fs";   // I170e : espionné par la contre-épreuve PAIE (0 lecture)
import { join as __join, relative as __relativ } from "node:path";
import { PAIE_NAME as __PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
const __paieWurzel = new URL("../../../../../", import.meta.url).pathname;
// un fichier de paie (PAIE_NAME, plus tout chemin contenant « lohn », casse ignorée : LohnAusgleichHinweis.jsx, app-audit-lohn-*) est
// retiré de la liste par son NOM, AVANT stat et lecture : aucun parcours de ce banc ne peut l'ouvrir.
const __istPaie = (p) => { const r = (String(p).startsWith("/") ? __relativ(__paieWurzel, String(p)) : String(p)).split("\\").join("/"); return /lohn/i.test(r) || __PAIE_NAME.test(r) || __PAIE_NAME.test(`${r}/`); };
const __ohnePaie = (d, o) => __readdir(d, o).filter((e) => !__istPaie(__join(d instanceof URL ? d.pathname : String(d), typeof e === "string" ? e : e.name)));
const readdirSync = __ohnePaie;

const H = 3600000, T0 = Date.UTC(2026, 11, 14, 6, 0);   // lundi 14.12.2026 07:00 Berlin

describe("concept 18.6 · faux résultats « prêts »", () => {
  it("compte seulement l'obstacle connu AVANT la déclaration ; non lu / vide → nicht gemessen", () => {
    const r = falschBereit([
      { id: "a", pruefbar: true, bereitAm: T0, hindernisse: [{ bekanntSeit: T0 - H }] },
      { id: "b", pruefbar: true, bereitAm: T0, hindernisse: [{ bekanntSeit: T0 + H }] },
      { id: "c", pruefbar: true, bereitAm: T0, hindernisse: [] },
      { id: "d", pruefbar: true, bereitAm: T0, hindernisse: [] },
      { id: "x", pruefbar: false, bereitAm: T0, hindernisse: [{ bekanntSeit: T0 - H }] },
    ]);
    expect(r.wert).toMatchObject({ falsch: 1, pruefbar: 4, ids: ["a"], soll: 0 });
    expect(r.signal).toBe(true);
    expect(r.text).toContain("25 %");
    expect(falschBereit(null).stand).toBe("nicht gemessen");
    expect(falschBereit([]).wert).toBe("nicht gemessen");
    expect(VORGABEN.falschBereitSoll).toBe(0);
  });
});

describe("concept 18.6 · heures non assurées", () => {
  it("pertes établies et dossiers ouverts séparés, seulement commandes fermes, en Std.", () => {
    const r = nichtErbrachteStd([
      { id: 1, fest: true, ausfall: "endgueltig", minuten: 480 },
      { id: 2, fest: true, ausfall: "offen", minuten: 240 },
      { id: 3, fest: false, ausfall: "endgueltig", minuten: 600 },
      { id: 4, fest: true, ausfall: null, minuten: 480 },
    ]);
    expect(r.wert).toEqual({ endgueltigMin: 480, offenMin: 240, festeSchichten: 3 });
    expect(r.text).toBe("Endgültig nicht erbracht: 8 Std. · noch offen: 4 Std. · getrennt, nie addiert");
    expect(r.text).not.toMatch(/\bh\b/);
    expect(nichtErbrachteStd([{ fest: false, minuten: 60 }]).stand).toBe("nicht gemessen");
  });
});

describe("concept 18.6 · délai de réaction et anticipation", () => {
  it("médiane et P90 au rang le plus proche ; P90 seulement à partir de 10 cas ; ventilé par domaine et gravité", () => {
    expect(perzentil([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 0.9)).toBe(9);
    expect(median([4, 1, 3, 2])).toBe(2.5);
    const faelle = Array.from({ length: 10 }, (_, i) => ({ id: i, domaene: i < 6 ? "personal" : "unterkunft", schwere: "hoch", erkanntAm: T0, uebernommenAm: T0 + (i + 1) * 6 * 60000 }));
    faelle.push({ id: "offen", domaene: "personal", schwere: "hoch", erkanntAm: T0, uebernommenAm: null });
    const r = reaktionszeit(faelle);
    expect(r.stand).toBe("gemessen");
    expect(r.wert).toMatchObject({ n: 10, medianMin: 33, p90Min: 54, offen: 1 });
    expect(r.wert.je["personal · hoch"]).toEqual({ n: 6, medianMin: 21, p90Min: "nicht gemessen" });
    expect(r.text).toContain("1 offen");
    const wenig = reaktionszeit(faelle.slice(0, 4));
    expect(wenig).toMatchObject({ stand: "teilweise", fehlt: ["90. Perzentil erst ab 10 Fällen"] });
    expect(reaktionszeit(faelle.slice(0, 2)).stand).toBe("nicht gemessen");
  });
  it("anticipation : une alerte reçue après l'échéance est « zu spät », jamais un vorlauf positif", () => {
    const r = vorlauf([
      { id: "a", ersteWarnungAm: T0, fristLetzteLoesungAm: T0 + 10 * H },
      { id: "b", ersteWarnungAm: T0, fristLetzteLoesungAm: T0 + 4 * H },
      { id: "c", ersteWarnungAm: T0, fristLetzteLoesungAm: T0 - H },
      { id: "d", ersteWarnungAm: null, fristLetzteLoesungAm: T0 },
    ]);
    expect(r.wert).toMatchObject({ n: 3, medianMin: 240, zuSpaet: 1, zuSpaetIds: ["c"], ohneDaten: 1 });
    expect(r.text).toBe("Median-Vorlauf 4 Std. · 1 von 3 Warnungen kamen zu spät zum Handeln");
  });
});

describe("concept 18.6 · stabilité du plan et facilité de décision", () => {
  it("changements après publication ÷ confirmés, expliqués par motif ; motif manquant dit", () => {
    const r = planstabilitaet([
      { id: 1, bestaetigt: true, veroeffentlichtAm: T0, geaendertAm: T0 + H, grund: "kunde" },
      { id: 2, bestaetigt: true, veroeffentlichtAm: T0, geaendertAm: T0 + H, grund: "vorfall" },
      { id: 3, bestaetigt: true, veroeffentlichtAm: T0, geaendertAm: T0 - H, grund: "sonst" },
      { id: 4, bestaetigt: true, veroeffentlichtAm: T0, geaendertAm: T0 + 2 * H, grund: null },
      { id: 5, bestaetigt: false, veroeffentlichtAm: T0, geaendertAm: T0 + H, grund: "kunde" },
    ]);
    expect(r.wert).toEqual({ geaendert: 3, bestaetigt: 4, nachGrund: { kunde: 1, vorfall: 1, sonst: 0, ungenannt: 1 } });
    expect(r.fehlt).toEqual(["Änderungsgrund nicht angegeben"]);
    expect(r.text).toContain("75 %");
  });
  it("même exercice avant ET après le pilote, plusieurs profils ; une seule phase → pas de comparaison", () => {
    const vor = [{ profil: "teamleiter", phase: "vor", sekunden: 300, schritte: 9 }, { profil: "einsatzleiter", phase: "vor", sekunden: 420, schritte: 11 }];
    const nach = [{ profil: "teamleiter", phase: "nach", sekunden: 120, schritte: 4 }, { profil: "einsatzleiter", phase: "nach", sekunden: 180, schritte: 5 }];
    const r = entscheidungsaufwand([...vor, ...nach]);
    expect(r.stand).toBe("gemessen");
    expect(r.wert).toMatchObject({ vor: { n: 2, profile: 2, medianSek: 360, medianSchritte: 10 }, nach: { medianSek: 150, medianSchritte: 4.5 }, differenzSek: -210, differenzSchritte: -5.5 });
    expect(entscheidungsaufwand(vor)).toMatchObject({ stand: "teilweise", fehlt: ["Übung nach dem Pilot"], wert: { differenzSek: "nicht gemessen" } });
  });
  it("Soll par défaut = période de référence ; population différente → aucune amélioration déduite", () => {
    expect(gegenReferenz(3, 5, { population: "KW40-47", referenzPopulation: "KW40-47" })).toMatchObject({ stand: "gemessen", soll: 5, differenz: -2 });
    expect(gegenReferenz(3, 5, { population: "2 Sites", referenzPopulation: "1 Site" }).stand).toBe("nicht vergleichbar");
    expect(gegenReferenz(null, 5).stand).toBe("nicht gemessen");
  });
});

describe("concept 18.6 · tableau complet (nutzenVoll)", () => {
  it("sans fait nouveau : sortie identique à gedaechtnis/nutzenMessen (aucun changement de résultat)", () => {
    for (const e of [{}, { dossiers: [] }, { referenz: { von: 0, bis: 1, beschrieben: "KW 40" }, prognoseFaelle: [{ prognose: 100, ist: 96, referenz: 90 }] }]) {
      const { zusammenfassung, ...rest } = nutzenVoll(e);
      expect(rest).toEqual(nutzenMessen(e));
      expect(zusammenfassung).toMatch(/von 10 Indikatoren/);
    }
  });
  it("les six calculs prennent la place de « nicht gemessen » quand leur fait est fourni ; null reste nicht gemessen", () => {
    const n = nutzenVoll({ zusagen: [{ id: "a", pruefbar: true, bereitAm: T0, hindernisse: [] }], schichten: null, uebungen: [] });
    const i = Object.fromEntries(n.indikatoren.map((x) => [x.key, x]));
    expect(i.falsch_bereit).toMatchObject({ stand: "gemessen", signal: false, wert: { falsch: 0, pruefbar: 1 } });
    expect(i.nicht_erbrachte_std).toMatchObject({ stand: "nicht gemessen", fehlt: ["Feste Aufträge mit Ausfallstatus nicht gelesen"] });
    expect(i.entscheidungsaufwand.wert).toBe("nicht gemessen");
    expect(i.reaktionszeit.wert).toBe("nicht gemessen");
    expect(n.zusammenfassung).toBe("1 von 10 Indikatoren mit Messung · Rest „nicht gemessen“");
  });
});

describe("concept 18.6 · conditions de sortie (lues sur la recette, rien relancé)", () => {
  it("cinq conditions ; chaque cas cité existe dans la recette", () => {
    expect(AUSGANGSBEDINGUNGEN).toHaveLength(5);
    for (const b of AUSGANGSBEDINGUNGEN) for (const id of b.faelle) expect(GEPRUEFT[id], id).toBeTruthy();
    const a = ausgangPruefen();
    expect(a.bedingungen.map((b) => b.stand)).toEqual(AUSGANGSBEDINGUNGEN.map((b) => (b.faelle.every((id) => GEPRUEFT[id].ergebnis === "vert") ? "erfüllt" : "offen")));
  });
  it("un cas absent ou rouge laisse la condition « offen », jamais verte par défaut", () => {
    const g = { ...GEPRUEFT, R18: { ...GEPRUEFT.R18, ergebnis: "rouge" } };
    delete g.R31;
    const a = ausgangPruefen(g);
    const b = Object.fromEntries(a.bedingungen.map((x) => [x.key, x]));
    expect(b.keine_doppelten).toMatchObject({ stand: "offen", offen: ["R18"] });
    expect(b.kein_datenleck.faelle.find((f) => f.id === "R31").ergebnis).toBe("nicht geprüft");
    expect(a.alleErfuellt).toBe(false);
    expect(ausgangPruefen({}).text).toBe("5 von 5 Ausgangsbedingungen offen");
  });
});

describe("clé concept:v2_messen_1219 AUS → app identique", () => {
  it("la clé est AUS par défaut et aucun fichier hors messen/ n'importe le module", () => {
    expect(V2_MESSEN).toBe("concept:v2_messen_1219");
    expect(v2MessenAn()).toBe(false);
    const racine = resolve(__dirname, "../../../..");
    const treffer = [];
    const lauf = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) { if (!p.includes(join("v2", "messen"))) lauf(p); } else if (/\.(js|jsx|mjs)$/.test(f) && !p.includes(join("v2", "ansicht", "nutzen")) && /(from|import\()\s*["'][^"']*\/messen\//.test(readFileSync(p, "utf8"))) treffer.push(p); } };   // C2-INTEGRATION : un IMPORT compte (pas une citation dans un texte, cf. propagation/signalEintraege.js) ; seul consommateur admis : ansicht/nutzen/ (clé AUS concept:v2_ecran_nutzen_1219)
    lauf(racine);
    expect(treffer).toEqual([]);
  });
  it("fiche présente avec Profil, Empfehlung an, Rückweg et Lohn/Projekte manuell", () => {
    const t = readFileSync(resolve(__dirname, "../../../../../docs/schalter/concept-v2-messen-1219.md"), "utf8");
    expect(t).toMatch(/\*\*Profil\*\* :/);
    expect(t).toMatch(/Empfehlung: an/);
    expect(t).toMatch(/Rückweg/);
    expect(t).toMatch(/Lohn\/Projekte : manuell, auf Wunsch des Chefs/);
  });
});

// C2-MUTATION-BANCS (I44) : Math.round → Math.floor dans std() et pct() restait vert. Cas où l'arrondi compte.
describe("C2-MUTATION-BANCS · concept 18.6 · arrondis au plus proche", () => {
  it("2 sur 3 = 66,7 % (pas 66,6 %)", () => {
    const z = (id, h) => ({ id, bereitAm: 100, pruefbar: true, hindernisse: h ? [{ bekanntSeit: 50 }] : [] });
    expect(falschBereit([z("a", true), z("b", true), z("c", false)]).text).toContain("(66,7 %)");
  });
  it("57 min = 1 Std. (0,95 arrondi au plus proche), 51 min = 0,9 Std.", () => {
    const t = nichtErbrachteStd([{ id: "s1", fest: true, ausfall: "endgueltig", minuten: 57 }, { id: "s2", fest: true, ausfall: "offen", minuten: 51 }]).text;
    expect(t).toBe("Endgültig nicht erbracht: 1 Std. · noch offen: 0,9 Std. · getrennt, nie addiert");
  });
});

describe("PAIE (V2-RECETTE 19.12, ordre COORD) : les parcours de ce banc ne voient aucun fichier de paie", () => {
  it("le filtre retire, AVANT toute lecture, les fichiers de paie présents (des NOMS seulement, rien n'est ouvert)", () => {
    const vus = ["src/components", "src/lib", "src/__tests__"].flatMap((d) => __ohnePaie(__join(__paieWurzel, d)).map((n) => `${d}/${n}`));
    expect(vus.filter((f) => __istPaie(f))).toEqual([]);
    // I170e (COORD2 10:41Z) : la PREUVE devient prouvable sous le surveillant (qui cache les vrais noms de paie) — des NOMS
    // fabriqués passés au même prédicat que __ohnePaie (__istPaie), AVANT toute lecture : fs espionné, 0 appel. La garde reste.
    { const __spione = ["readFileSync", "openSync", "statSync", "readdirSync"].map((m) => vi.spyOn(__fsStandard, m));
      try {
        const __namen = ["LohnX.jsx", "lohnY.js", "AbwesenheitenView.jsx", "Normal.jsx"];
        expect(__namen.filter((n) => !__istPaie(__join(__paieWurzel, "src/components", n)))).toEqual(["Normal.jsx"]);
        expect(__spione.map((s) => s.mock.calls.length)).toEqual([0, 0, 0, 0]);
      } finally { __spione.forEach((s) => s.mockRestore()); } }
    expect(vus.length).toBeGreaterThan(50);
    for (const f of ["src/lib/woche.js", "src/modules/abwesenheit/components/AbwesenheitenView.jsx", "src/modules/tagesbericht/vertretungQuelle.js", "src/modules/zeitbefund/maLohnSicht.js", "src/components/LohnAusgleichHinweis.jsx", "src/__tests__/app-audit-lohn-1128/x.test.js", "src/lib/lohn.js"]) expect(__istPaie(f), f).toBe(true);
  });
});
