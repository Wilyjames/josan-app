// ============================================================
//  C2-A54 — banc des quatre fermetures de l'audit §00-§11 (rapport C) : 5.3, A06-5, A06-6, 7.5 n° 2.
//  Clé concept:v2_audit54_1219 AUS : chaque entrée de la porte rend null, aucun fichier de l'app n'importe le module,
//  les moteurs aktiviert (zeit, dossier, kern) rendent la même sortie qu'avant (rien n'y est modifié).
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { BINDUNGEN } from "../../dossier/beziehung.js";
import { RELATION_ARTEN, pruefeRelation } from "../../zeit/vertraege.js";
import { fristStand, angleichen } from "../../zeit/zahlen.js";
import { pruefeBedarf } from "../../kern/vertrag.js";
import {
  VOKABULAR, bindungEinheitlich, relationEinheitlich, relationFuerVertraege, NACH_VERTRAEGE,
  fristStandMitDatum, gleicherUmfang, PRIORITAET_FELD, pruefeBedarfPrioritaet, nachPrioritaet,
} from "../audit54.js";
import * as tor from "../audit54Tor.js";
import { PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";   // PAIE (COORD 19.12 06:55) : la liste complète, appliquée AVANT toute lecture
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

const M = (iso) => Date.UTC(...iso.split("-").map((x, i) => (i === 1 ? +x - 1 : +x)), 12) / 60000; // midi UTC du jour

describe("5.3 · un seul vocabulaire de la relation", () => {
  it("le vocabulaire unique est celui du dossier, et chaque mot de zeit/vertraege y a sa place, une seule", () => {
    expect(VOKABULAR).toEqual(BINDUNGEN);
    const bild = RELATION_ARTEN.map(bindungEinheitlich);
    expect(bild).toEqual(["pflicht", "alternativ", "fakultativ", "provisorisch"]);
    expect(new Set(bild).size).toBe(RELATION_ARTEN.length);
    for (const w of BINDUNGEN) expect(bindungEinheitlich(w)).toBe(w);
    expect(bindungEinheitlich("irgendwas")).toBeNull();
    expect(bindungEinheitlich("")).toBeNull();
  });
  it("une relation de zeit/vertraege se lit dans le vocabulaire unique ; mot inconnu → dit", () => {
    const r = { von: "a", nach: "b", art: "optional", quelle: "q", version: 1, beginn: 0 };
    expect(relationEinheitlich(r)).toEqual({ ...r, bindung: "fakultativ", fehler: [] });
    expect(relationEinheitlich({ ...r, art: "xyz" }).fehler).toEqual(["Relation: Bindung unbekannt (xyz)"]);
    expect(relationEinheitlich({ ...r, art: undefined, bindung: "alternativ" }).bindung).toBe("alternativ");
  });
  it("le mot unique passe le contrôle aktiviert de zeit/vertraege (passage) ; mot inconnu → inchangé, toujours refusé", () => {
    expect(NACH_VERTRAEGE).toEqual({ pflicht: "pflicht", alternativ: "alternative", fakultativ: "optional", provisorisch: "vorlaeufig" });
    const r = { von: "a", nach: "b", art: "fakultativ", quelle: "q", version: 1, beginn: 0 };
    expect(pruefeRelation(r).fehler).toEqual(["Relation: art unbekannt"]);
    expect(pruefeRelation(relationFuerVertraege(r))).toEqual({ ok: true, fehler: [] });
    expect(relationFuerVertraege({ ...r, art: "xyz" })).toEqual({ ...r, art: "xyz" });
    for (const w of RELATION_ARTEN) expect(relationFuerVertraege({ ...r, art: w }).art).toBe(w);
  });
});

describe("A06-5 · le rouge porte une date et un responsable", () => {
  const jetzt = M("2026-12-19");
  it("rouge : la date d'échéance est écrite (Berlin), avec le responsable", () => {
    const r = fristStandMitDatum({ faelligAm: M("2026-12-14"), verantwortlich: "Disposition" }, jetzt);
    expect(r).toEqual({ stand: "ueberfaellig", ton: "gefahr", text: "überfällig seit 14.12.2026 · zuständig: Disposition", faelligAm: "14.12.2026", verantwortlich: "Disposition" });
  });
  it("sans responsable : jamais rouge, la date reste dite", () => {
    const r = fristStandMitDatum({ faelligAm: M("2026-12-14") }, jetzt);
    expect(r.ton).toBe("warnung");
    expect(r.text).toBe("überfällig seit 14.12.2026 · zuständig unbekannt");
  });
  it("sans date : jamais rouge, même avec un responsable", () => {
    const r = fristStandMitDatum({ verantwortlich: "Disposition" }, jetzt);
    expect(r.ton).not.toBe("gefahr");
  });
  it("les autres états restent ceux du moteur (même sortie)", () => {
    for (const o of [{ eingegangen: true }, { abgelehnt: true }, { beobachtbar: false }, { faelligAm: M("2026-12-24"), verantwortlich: "X" }]) {
      expect(fristStandMitDatum(o, jetzt)).toEqual(fristStand(o, jetzt));
    }
  });
  it("minuit Berlin : la date est celle de Berlin, pas d'UTC", () => {
    const m = Date.UTC(2026, 11, 13, 23, 30) / 60000; // 14.12. 00:30 à Berlin
    expect(fristStandMitDatum({ faelligAm: m, verantwortlich: "X" }, jetzt).faelligAm).toBe("14.12.2026");
  });
});

describe("A06-6 · « même périmètre » : dates, sites, annulations, version, dernier maillon", () => {
  const s = (id, tag, ort, stunden, zaehlt, storniert = false) => ({ id, segment: { von: M(tag), bis: M(tag) + 480 }, ort, stunden, zaehlt, storniert });
  const a = { name: "Bereitschaft", fenster: { von: M("2026-12-01"), bis: M("2026-12-20") }, planVersion: "v7", letztesGlied: "nachgewiesen",
    schichten: [s("1", "2026-12-02", "Köln", 8, true), s("2", "2026-12-03", "Bonn", 8, false), s("3", "2026-12-04", "Köln", 8, true, true), s("4", "2026-12-18", "Köln", 8, true)] };
  const b = { name: "Erfüllung", fenster: { von: M("2026-12-01"), bis: M("2026-12-10") }, planVersion: "v7", letztesGlied: "bestaetigt",
    schichten: [s("1", "2026-12-02", "Köln", 8, false), s("2", "2026-12-03", "Düsseldorf", 8, true), s("3", "2026-12-04", "Köln", 8, true, false), s("5", "2026-12-05", "Köln", 8, true)] };
  it("recoupe dates communes, sites communs, mêmes annulations, même version, dernier maillon commun", () => {
    const r = gleicherUmfang(a, b);
    expect(r.umfang.fenster).toEqual({ von: M("2026-12-01"), bis: M("2026-12-10") });
    expect(r.umfang.orte).toEqual(["Köln"]);
    expect(r.umfang.planVersion).toBe("v7");
    expect(r.umfang.letztesGlied).toBe("bestaetigt");
    expect(r.umfang.schichten).toEqual(["1"]);                 // 2 : site différent (Bonn / Düsseldorf) ; 3 : annulation différente ; 4 : hors dates ; 5 : absent de a
    expect(r.ausgeschlossen).toEqual({ "2": "Ort", "3": "Stornierung", "4": "Zeitraum", "5": "nur Erfüllung" });
    expect(r.fehlt).toEqual([]);
    expect(r.start).toEqual(angleichen(a, b));                  // les deux chiffres de départ sont gardés
  });
  it("versions différentes : pas de chiffre commun, la raison est dite", () => {
    const r = gleicherUmfang(a, { ...b, planVersion: "v8" });
    expect(r.vergleichbar).toBe(false);
    expect(r.fehlt).toEqual(["Planversion verschieden (v7 / v8)"]);
  });
  it("source absente : dire ce qui manque, jamais 0", () => {
    const r = gleicherUmfang({ ...a, planVersion: null, letztesGlied: null, schichten: a.schichten.map(({ ort, ...x }) => x) }, b);
    expect(r.vergleichbar).toBe(false);
    expect(r.fehlt).toEqual(["Bereitschaft: Planversion nicht gelesen", "Bereitschaft: letztes Glied nicht gelesen", "Bereitschaft: Ort nicht gelesen (4 Schichten)"]);
  });
});

describe("7.5 n° 2 · priorité contractuelle par poste", () => {
  const bedarf = (posten) => ({ engagementId: "E1", baustelle: "B1", segment: { von: 0, bis: 600 }, posten });
  it("un poste sans priorité contractuelle est signalé, le contrôle du kern reste le même", () => {
    const b = bedarf([{ funktion: "SI", anzahl: 3, pflicht: true }]);
    expect(PRIORITAET_FELD).toBe("prioritaet");
    expect(pruefeBedarfPrioritaet(b)).toEqual({ ok: false, fehler: ["Bedarf.posten[0]: vertragliche Priorität fehlt"] });
    expect(pruefeBedarfPrioritaet(bedarf([{ funktion: "SI", anzahl: 3, pflicht: true, prioritaet: 0 }])).fehler).toEqual(["Bedarf.posten[0]: vertragliche Priorität muss eine ganze Zahl ≥ 1 sein"]);
    expect(pruefeBedarfPrioritaet(bedarf([{ funktion: "SI", anzahl: 3, pflicht: true, prioritaet: 1 }]))).toEqual({ ok: true, fehler: [] });
    expect(pruefeBedarf(b)).toEqual({ ok: true, fehler: [] });
  });
  it("l'ordre suit la priorité contractuelle ; sans priorité → à la fin, dit", () => {
    const l = nachPrioritaet([
      { engagementId: "A", posten: [{ funktion: "SI", anzahl: 1, pflicht: true }] },
      { engagementId: "B", posten: [{ funktion: "SI", anzahl: 1, pflicht: true, prioritaet: 2 }, { funktion: "SAK", anzahl: 1, pflicht: true, prioritaet: 1 }] },
    ]);
    expect(l.map((x) => `${x.engagementId}/${x.funktion}`)).toEqual(["B/SAK", "B/SI", "A/SI"]);
    expect(l.map((x) => x.regel)).toEqual(["vertragliche Priorität 1", "vertragliche Priorität 2", "vertragliche Priorität nicht gelesen"]);
  });
});

describe("clé concept:v2_audit54_1219 AUS = app identique", () => {
  afterEach(() => schalterLeserSetzen(null));
  it("AUS → null partout ; an → même résultat que le module", () => {
    expect(tor.V2_AUDIT54_SCHALTER).toBe("concept:v2_audit54_1219");
    for (const f of [tor.bindung, tor.relation, tor.relationVertraege, tor.frist, tor.umfang, tor.bedarfPruefen, tor.reihenfolge]) expect(f({})).toBeNull();
    schalterLeserSetzen(() => ({ [tor.V2_AUDIT54_SCHALTER]: "an" }));
    expect(tor.bindung("optional")).toBe("fakultativ");
    expect(tor.frist({ faelligAm: M("2026-12-14"), verantwortlich: "X" }, M("2026-12-19"))).toEqual(fristStandMitDatum({ faelligAm: M("2026-12-14"), verantwortlich: "X" }, M("2026-12-19")));
  });
  it("les moteurs aktiviert sont intacts : même sortie qu'avant", () => {
    expect(fristStand({ faelligAm: 0, verantwortlich: "X" }, 10)).toEqual({ stand: "ueberfaellig", ton: "gefahr", text: "überfällig · zuständig: X" });
    expect(pruefeRelation({ von: "a", nach: "b", art: "alternativ", quelle: "q", version: 1, beginn: 0 }).fehler).toEqual(["Relation: art unbekannt"]);
  });
  // V2-RECETTE 19.12 (ordre COORD) : un APPELANT importe le module (import statique, import() ou require), il ne se contente pas
  // de nommer la clé — v2/pilot/plan.js (6ead50f9bf, I149) nomme concept:v2_audit54_1219 dans le plan pilote sans rien appeler.
  const APPEL54 = /(?:\bfrom\s*|\bimport\s*\(\s*|\brequire\s*\(\s*|^\s*import\s*)["'][^"']*\baudit54(?:Tor)?(?:\.js)?["']/m;
  const ohneKommentar = (t) => String(t).replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'])\/\/[^\n]*/g, "$1");
  const appelanten = (dateien) => dateien.filter(([, t]) => APPEL54.test(ohneKommentar(t))).map(([p]) => p).sort();
  const quelltexte = () => {
    const out = [];
    const lauf = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      const rel = p.split(path.sep).join("/");
      if (/^lohn/i.test(e.name) || PAIE_NAME.test(rel) || PAIE_NAME.test(`${rel}/`)) continue;   // la paie n'est jamais OUVERTE, même par un banc
      if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") lauf(p); }
      else if (/\.(js|jsx)$/.test(e.name) && !/modell[\\/]audit54(Tor)?\.js$/.test(p)) out.push([p, fs.readFileSync(p, "utf8")]);
    } };
    lauf("src");
    return out;
  };
  // C3 n°70 (fix:v2_rot_datum_1220) : + la marque de la Lage, qui appelle le moteur pur sous sa clé neuve (audit54Tor et sa clé ne sont PAS appelés)
  // TRAIN-PRET-7 : union des deux têtes (beziehungWortTor + UeberfaelligMarke)
  const ERWARTET = ["src/modules/v2/ansicht/lage/UeberfaelligMarke.jsx", "src/modules/v2/ansicht/tafel/V2Tafel.jsx", "src/modules/v2/ansicht/tafel/tafelWelt.js", "src/modules/v2/dossier/beziehungWortTor.js", ["src/modules/v2/szenario", "anfrageTor.js"].join("/")];
  it("PAIE : aucun fichier de paie n'est jamais ouvert par le parcours (fs espionné) ; la liste exclut bien des fichiers présents", () => {
    for (const f of ["src/lib/woche.js", "src/lib/lohnPruefung.js"]) if (fs.existsSync(f)) expect(PAIE_NAME.test(f), f).toBe(true);   // existsSync : aucune lecture
    for (const f of ["src/x/lohnsaetze.js", "src/modules/lohn/a.js", "src/a/AbwesenheitenView.jsx", "src/a/vertretungQuelle.js", "src/a/maLohnSicht.js"]) expect(PAIE_NAME.test(f), f).toBe(true);
    const spion = vi.spyOn(fs, "readFileSync");
    try {
      quelltexte();
      const gelesen = spion.mock.calls.map(([f]) => String(f).split(path.sep).join("/"));
      expect(gelesen.length).toBeGreaterThan(100);
      expect(gelesen.filter((f) => PAIE_NAME.test(f) || /(^|\/)lohn/i.test(f))).toEqual([]);
    } finally { spion.mockRestore(); }
  });
  it("contre-épreuves du garde : un vrai 4e appelant le rend rouge ; nommer la clé ne compte pas", () => {
    const echt = quelltexte();
    expect(appelanten(echt)).toEqual(ERWARTET);
    for (const neu of ['import { reihenfolge } from "../modell/audit54Tor.js";', "const m = await import('../../modell/audit54.js');",
      'const t = require("./audit54Tor");', 'import "../modell/audit54Tor.js";']) {
      expect(appelanten([...echt, ["src/modules/v2/x/vierter.js", neu]]), neu).not.toEqual(ERWARTET);
      expect(appelanten([["src/modules/v2/x/vierter.js", neu]]), neu).toEqual(["src/modules/v2/x/vierter.js"]);
    }
    for (const nur of ['{ key: "concept:v2_audit54_1219", sieht: MOTOR }', "// voir modell/audit54Tor.js", "/* from \"../modell/audit54Tor.js\" */", "const audit54 = 1;"])
      expect(appelanten([["src/modules/v2/x/nennt.js", nur]]), nur).toEqual([]);
    expect(echt.some(([p, t]) => p === "src/modules/v2/pilot/plan.js" && /audit54/.test(t))).toBe(true);   // le cas qui avait trompé le garde : présent, non compté
  });
  it("seule la porte anfrageTor appelle audit54Tor ; fiche avec Profil et Empfehlung", () => {
    const treffer = appelanten(quelltexte());
    // C2-A54-APPELANTS : seule la porte c2 anfrageTor appelle la porte A54 (les moteurs purs ne lisent aucune clé) ; AUS = sortie identique
    // (chemin coupé en deux : le banc faisable-1219 cherche ce nom dans tout src)
    // C2-SEUL-A06-6 : + l'écran V2Tafel (porte) et son monde pur tafelWelt (le module nu, option passée par l'écran)
    expect(treffer).toEqual(ERWARTET);
    for (const f of treffer) expect(fs.readFileSync(f, "utf8")).toMatch(/tafelWelt|UeberfaelligMarke/.test(f) ? /from "\.\.\/\.\.\/modell\/audit54\.js"/ : /beziehungWortTor/.test(f) ? /from "\.\.\/modell\/audit54\.js"/ : /from "(\.\.\/)+modell\/audit54Tor\.js"/);
    const fiche = fs.readFileSync("docs/schalter/concept-v2-audit54-1219.md", "utf8");
    expect(fiche).toMatch(/\*\*Profil\*\* :/);
    expect(fiche).toMatch(/Empfehlung: an/);
    expect(fiche).toMatch(/Rückweg/);
    expect(fiche).toMatch(/Lohn\/Projekte : manuell, auf Wunsch des Chefs/);
  });
  it("aucun lookbehind dans le module", () => {
    for (const f of ["audit54.js", "audit54Tor.js"]) expect(fs.readFileSync(`src/modules/v2/modell/${f}`, "utf8")).not.toMatch(/\(\?<[!=]/);
  });
});
