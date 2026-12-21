// Compte 2 · F29 C2-168-APPELANT · concept 16.8 : UN seul moteur « quand recalculer, quand redemander un accord ».
// zeit est aktiviert : clé concept:v2_neuberechnen_1219 AUS → même sortie qu'avant (cas réels + 600 cas tirés au hasard).
import { describe, it, expect, afterEach, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { schalterLeserSetzen, schalterAn } from "../../../../lib/schalterKarte.js";
import * as NEUBERECHNEN from "../../anschluss/neuberechnen.js";
import { neuBewerten, AENDERUNGEN } from "../vertraege.js";
import {
  V2_NEUBERECHNEN, neuberechnenAn, neuberechnenEinrichten, neuBewerten168, ZEILE_VON_ALT, neuBewertungLauf, neuBewertungMerken, letzteNeuBewertung, _neuBewertungLeeren,
} from "../neuBewertung168.js";
import { anschlussLesen, ZEILEN_168, aenderungenErkennen, invalidierung, neuRechnenNoetig } from "../../anschluss/index.js";
import { app, woche, OPT } from "../../anschluss/__tests__/_welt.js";
import { readdirSync as __readdir } from "node:fs";   // PAIE (V2-RECETTE 19.12, ordre COORD) : chaque parcours de ce banc passe par __ohnePaie
import __fsStandard from "node:fs";   // I170e : espionné par la contre-épreuve PAIE (0 lecture)
import { join as __join, relative as __relativ } from "node:path";
import { PAIE_NAME as __PAIE_NAME } from "../../../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs";
const __paieWurzel = new URL("../../../../../", import.meta.url).pathname;
// un fichier de paie (PAIE_NAME, plus tout chemin contenant « lohn », casse ignorée : LohnAusgleichHinweis.jsx, app-audit-lohn-*) est
// retiré de la liste par son NOM, AVANT stat et lecture : aucun parcours de ce banc ne peut l'ouvrir.
const __istPaie = (p) => { const r = (String(p).startsWith("/") ? __relativ(__paieWurzel, String(p)) : String(p)).split("\\").join("/"); return /lohn/i.test(r) || __PAIE_NAME.test(r) || __PAIE_NAME.test(`${r}/`); };
const __ohnePaie = (d, o) => __readdir(d, o).filter((e) => !__istPaie(__join(d instanceof URL ? d.pathname : String(d), typeof e === "string" ? e : e.name)));

// C2-168-PURETE : comme anschluss/echt.js à son chargement (raccord n° 19), le banc pose la clé et le moteur.
neuberechnenEinrichten({ an: () => schalterAn(V2_NEUBERECHNEN), motor: NEUBERECHNEN });
afterEach(() => { schalterLeserSetzen(null); _neuBewertungLeeren(); });
const karte = (wert) => schalterLeserSetzen(() => (wert === undefined ? {} : { [V2_NEUBERECHNEN]: wert }));

// les cas réels du banc d'origine (zeit.test.js:248-256)
const DOSSIER = { abhaengig: { s1: ["v2", "v1"], bett1: ["v3"] }, operationenOffen: ["op2", "op1"] };
const REEL = [
  [{ art: "zeit_oder_quali", objektId: "s1" }, DOSSIER], [{ art: "zeit_oder_quali", objektId: "s1" }, { ...DOSSIER, folgenGeaendert: true }],
  [{ art: "bett_oder_bestand", objektId: "bett1" }, DOSSIER], [{ art: "nachweis_korrigiert", objektId: "x" }, DOSSIER],
  [{ art: "recht_oder_mandat", objektId: "x" }, DOSSIER], [{ art: "nur_bezeichnung", objektId: "s1" }, DOSSIER],
  [{ art: "zeit_oder_quali", objektId: "s1" }, undefined], [{ art: "recht_oder_mandat", objektId: "s1" }, {}],
];
// tirage reproductible (graine fixe)
function zufall(seed) { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32); }
function zufallsFaelle(n, seed = 1219) {
  const r = zufall(seed), pick = (l) => l[Math.floor(r() * l.length)];
  const ids = ["s1", "s2", "bett1", "fz1", "a1", "x"];
  return Array.from({ length: n }, () => {
    const abhaengig = {};
    for (const id of ids) if (r() < 0.6) abhaengig[id] = Array.from({ length: Math.floor(r() * 4) }, () => `v${Math.floor(r() * 9)}`);
    const dossier = { abhaengig, ...(r() < 0.5 ? { folgenGeaendert: r() < 0.5 } : {}), ...(r() < 0.7 ? { operationenOffen: Array.from({ length: Math.floor(r() * 3) }, () => `op${Math.floor(r() * 5)}`) } : {}) };
    return [{ art: pick(AENDERUNGEN), objektId: pick(ids) }, r() < 0.1 ? undefined : dossier];
  });
}
const ZUFALL = zufallsFaelle(600);

describe("concept 16.8 · clé AUS : le moteur aktiviert zeit rend la même sortie qu'avant", () => {
  for (const [name, wert] of [["absente", undefined], ["aus", "aus"], ["ja", "ja"], ["AN (majuscules)", "AN"], ["true", true]]) {
    it(`clé ${name} : ${REEL.length} cas réels + ${ZUFALL.length} cas tirés au hasard, objet identique`, () => {
      karte(wert);
      expect(neuberechnenAn()).toBe(false);
      for (const [ae, d] of [...REEL, ...ZUFALL]) expect(JSON.stringify(neuBewerten168(ae, d))).toBe(JSON.stringify(neuBewerten(ae, d)));
      expect(() => neuBewerten168({ art: "quatsch" }, {})).toThrow(/Änderung unbekannt: quatsch/);
    });
  }
  it("clé AUS : la lecture réelle n'est ni comparée ni gardée (null partout)", () => {
    const a = anschlussLesen(app(), OPT);
    expect(neuBewertungLauf(null, a)).toBeNull();
    expect(neuBewertungLauf(a, a)).toBeNull();
    expect(neuBewertungMerken({ a })).toBeNull();
    expect(letzteNeuBewertung()).toBeNull();
    karte("an");   // allumée APRÈS : rien n'a été gardé pendant AUS → première lecture
    expect(neuBewertungMerken({ a }).aenderungen).toEqual([]);
    expect(neuBewertungMerken({ a }).noetig).toBe(false);
  });
  it("le moteur aktiviert zeit/vertraege.js n'est pas modifié (empreinte du fichier de la pose l)", () => {
    const t = fs.readFileSync(path.resolve(__dirname, "../vertraege.js"), "utf8");
    expect(crypto.createHash("sha256").update(t).digest("hex").slice(0, 16)).toBe(VERTRAEGE_SHA);
  });
});

describe("concept 16.8 · clé AN : un seul tableau (ZEILEN_168 d'anschluss/neuberechnen.js)", () => {
  it("les 5 noms de l'ancien moteur tombent sur les 5 lignes du tableau, une à une", () => {
    expect(Object.keys(ZEILE_VON_ALT).sort()).toEqual([...AENDERUNGEN].sort());
    expect(Object.values(ZEILE_VON_ALT).sort()).toEqual(Object.keys(ZEILEN_168).sort());
  });
  it("mêmes invalidations et mêmes décisions qu'avant ; textes et ligne du tableau unique", () => {
    karte("an");
    expect(neuberechnenAn()).toBe(true);
    for (const [ae, d] of [...REEL, ...ZUFALL]) {
      const alt = neuBewerten(ae, d), neu = neuBewerten168(ae, d), z = ZEILEN_168[ZEILE_VON_ALT[ae.art]];
      expect(neu.ungueltig).toEqual(alt.ungueltig);
      expect(neu.entscheidung).toBe(alt.entscheidung);
      expect(neu).toMatchObject({ zeile: ZEILE_VON_ALT[ae.art], text: z.entscheidung, aenderung: z.aenderung, invalidierungText: z.invalidierung });
    }
  });
});

// la lecture réelle : deux semaines lues par anschlussLesen (forme de `lauf(...).a`)
const mitUhr = (uhr) => { const w = woche(); w.blocks[0].days[0] = { uhrzeit: uhr }; return w; };
const lesen = (w = woche()) => anschlussLesen(app({ weeks: [w] }), OPT);

describe("concept 16.8 · la fonction prête pour la lecture réelle (clé AN)", () => {
  it("horaire de A changé : recalculer, la ligne zeit_quali, exactement le calcul du moteur anschluss", () => {
    karte("an");
    const a = lesen(), b = lesen(mitUhr("21:00-05:00"));
    const r = neuBewertungLauf({ a }, { a: b });
    expect(r.noetig).toBe(true);
    expect(r.grund).toBe("Neue Version: Wochenplan");
    const ae = aenderungenErkennen(a, b);
    expect(ae.length).toBeGreaterThan(0);
    expect(r.aenderungen).toEqual(ae);
    const inv = invalidierung(a, b, ae);
    expect({ n: r.neuRechnen, s: r.stabil, z: r.zeilen, g: r.gesten }).toEqual({ n: inv.neuRechnen, s: inv.stabil, z: inv.zeilen, g: inv.gesten });
    expect(r.zeilen.map((z) => z.zeile)).toEqual(["zeit_quali"]);
    expect(r.freigabe).toBeNull();
  });
  it("même lecture : rien à recalculer, tout reste stable ; pas de lecture précédente : tout est à calculer", () => {
    karte("an");
    const a = lesen();
    const r = neuBewertungLauf(a, lesen());
    expect(neuRechnenNoetig(a.basis, lesen().basis).noetig).toBe(false);
    expect({ n: r.noetig, ae: r.aenderungen, nr: r.neuRechnen }).toEqual({ n: false, ae: [], nr: [] });
    expect(r.stabil).toEqual(a.eingabe.bedarfe.map((x) => String(x.engagementId)).sort());
    const erst = neuBewertungLauf(null, a);
    expect(erst.noetig).toBe(true);
    expect(erst.neuRechnen).toEqual(r.stabil);
  });
  it("branchement `lauf` : neuBewertungMerken garde la lecture précédente, letzteNeuBewertung la donne", () => {
    karte("an");
    expect(neuBewertungMerken({ a: lesen() }).grund).toBe("keine frühere Lesung");
    const r = neuBewertungMerken({ a: lesen(mitUhr("21:00-05:00")) });
    expect(r.noetig).toBe(true);
    expect(letzteNeuBewertung()).toBe(r);
    karte("aus");
    expect(letzteNeuBewertung()).toBeNull();
    expect(neuBewertungMerken({ a: lesen() })).toBeNull();
  });
});

describe("concept 16.8 · clé AUS = app identique (aucun fichier de l'app n'importe ce module)", () => {
  it("seuls des bancs, et plus tard le point de branchement prévu (anschluss/echt.js), importent neuBewertung168.js", () => {
    const racine = path.resolve(__dirname, "../../../../");
    const treffer = [];
    const lauf = (d) => { for (const f of __ohnePaie(d, { withFileTypes: true })) {
      const p = path.join(d, f.name);
      if (f.isDirectory()) { if (f.name !== "__tests__" && f.name !== "node_modules") lauf(p); }
      else if (/\.(jsx?|mjs)$/.test(f.name) && !p.endsWith("neuBewertung168.js") && /neuBewertung168/.test(fs.readFileSync(p, "utf8"))) treffer.push(path.relative(racine, p));
    } };
    lauf(racine);
    expect(treffer).toEqual(["modules/v2/anschluss/echt.js"]);   // RACCORD C1 n° 19 : le seul point de branchement (racine = src/)
  });
});

const VERTRAEGE_SHA = "ccac2d1fbfad4a77";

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
