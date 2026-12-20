// K-RACCORDS-C1 (compte 3, 19.12.2026) — raccords C1 n° 19 (echt.js, concept:v2_neuberechnen_1219) et n° 27 (zusatz.js,
// concept:v2_stammqualitaet_1219) : clé AUS = app identique à l'octet. L'« avant » n'est PAS une empreinte figée : il se CALCULE,
// fichier testé moins une liste FERMÉE de blocs (chacun trouvé exactement 1 fois, sinon « NON PROUVÉ »), écrit à côté du
// fichier (mêmes imports relatifs), importé, et comparé au fichier testé : même sortie (JSON) clé AUS ; contre-épreuve clé AN :
// la sortie change (sinon le banc ne prouverait rien). Ne lit que echt.js et zusatz.js (aucun fichier de paie). UTC et Berlin.
import { describe, it, expect, afterAll, afterEach } from "vitest";
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { echtStand } from "./_echtWelt.js";
import { alsProfil } from "./_rechte.js";
import * as JETZT_ECHT from "../echt.js";
import * as JETZT_ZUSATZ from "../zusatz.js";
import { V2_NEUBERECHNEN, letzteNeuBewertung, _neuBewertungLeeren } from "../../zeit/neuBewertung168.js";
import { V2_STAMMQUALITAET } from "../../stammqualitaet/schalter.js";

alsProfil("chefin");
const ANSCHLUSS = join(dirname(fileURLToPath(import.meta.url)), "..");
const BLOECKE = {
  "echt.js": [
    ' import { neuBewertungMerken, neuberechnenEinrichten, V2_NEUBERECHNEN } from "../zeit/neuBewertung168.js"; import * as NEUBERECHNEN_MOTOR from "./neuberechnen.js"; import { schalterAn as schalterAn168 } from "../../../lib/schalterKarte.js"; neuberechnenEinrichten({ an: () => schalterAn168(V2_NEUBERECHNEN) === true, motor: NEUBERECHNEN_MOTOR });   // RACCORD C1 n° 19 (concept:v2_neuberechnen_1219 ; AUS : rien gardé, sortie de `lauf` identique)',
    " neuBewertungMerken(wert);   // n° 19 : chaque calcul NEUF est comparé au précédent (16.8) ; AUS → null, rien gardé",
  ],
  "zusatz.js": [
    '\nimport { stammQualitaetAn } from "../stammqualitaet/schalter.js";   // RACCORD C1 n° 27 = C2-BESOINS 16 : Führerscheine pour « Vom Büro zu erfassen » (concept:v2_stammqualitaet_1219 AUS : rien)',
    ", fuehrerscheineMit = stammQualitaetAn",
    ", ...(fuehrerscheineMit() === true && objekt(fp.fuehrerscheine) ? { fuehrerscheine: fp.fuehrerscheine } : {})",
  ],
};
const vorher = (name) => {
  let s = readFileSync(join(ANSCHLUSS, name), "utf8");
  for (const b of BLOECKE[name]) {
    const n = s.split(b).length - 1;
    if (n !== 1) throw new Error(`NON PROUVÉ : bloc trouvé ${n} fois dans ${name} : ${b.slice(0, 60)}`);
    s = s.replace(b, "");
  }
  return s;
};
const TEMP = [];
const avantLaden = async (name) => {
  const p = join(ANSCHLUSS, `_avant-c3-${process.pid}-${name}`);
  writeFileSync(p, vorher(name)); TEMP.push(p);
  return import(/* @vite-ignore */ p);
};
afterAll(() => { for (const p of TEMP) rmSync(p, { force: true }); });
afterEach(() => { schalterLeserSetzen(null); _neuBewertungLeeren(); });

const MITTWOCH_NEIN = () => { const s = echtStand(); for (const [id, t] of Object.entries(s.verf)) if (id !== "e04") t["2026-12-16"] = "nein"; return s; };
const sicht = (l) => JSON.stringify({ a: l.a, r: l.r, g: l.g, woche: [...l.woche], buero: l.buero, v1: l.v1, von: l.von, bis: l.bis, gelesen: l.gelesen, pruef: l.pruef });
const AUS = [{}, { [V2_NEUBERECHNEN]: "aus", [V2_STAMMQUALITAET]: "aus" }, { [V2_NEUBERECHNEN]: "AN", [V2_STAMMQUALITAET]: "AN" }, { [V2_NEUBERECHNEN]: true, [V2_STAMMQUALITAET]: true }];

describe("n° 19 · echt.js : l'avant calculé", () => {
  it("chaque bloc du raccord est trouvé exactement une fois, et l'avant n'a plus trace du branchement", () => {
    const v = vorher("echt.js");
    expect(v).not.toMatch(/neuBewertung168|neuBewertungMerken|NEUBERECHNEN_MOTOR/);
    expect(() => vorher.call(null, "echt.js")).not.toThrow();
  });
  it("clé AUS (absente, « aus », « AN », true) : `lauf` du fichier testé = `lauf` de l'avant, à l'octet ; rien gardé", async () => {
    const ALT = await avantLaden("echt.js");
    for (const k of AUS) {
      schalterLeserSetzen(() => k); JETZT_ECHT._laufLeeren(); ALT._laufLeeren(); _neuBewertungLeeren();
      const jetzt = [JETZT_ECHT.lauf(echtStand()), JETZT_ECHT.lauf(MITTWOCH_NEIN()), JETZT_ECHT.lauf(null)].map(sicht);
      const alt = [ALT.lauf(echtStand()), ALT.lauf(MITTWOCH_NEIN()), ALT.lauf(null)].map(sicht);
      expect(jetzt).toEqual(alt);
      expect(JETZT_ECHT._laufZaehler()).toBe(ALT._laufZaehler());
      expect(letzteNeuBewertung()).toBeNull();
    }
  });
  it("contre-épreuve clé AN : la comparaison 16.8 est faite (letzteNeuBewertung non nulle), le résultat de `lauf` reste le même", async () => {
    const ALT = await avantLaden("echt.js");
    schalterLeserSetzen(() => ({ [V2_NEUBERECHNEN]: "an" })); JETZT_ECHT._laufLeeren(); ALT._laufLeeren();
    const jetzt = [JETZT_ECHT.lauf(echtStand()), JETZT_ECHT.lauf(MITTWOCH_NEIN())].map(sicht);
    expect(letzteNeuBewertung()).not.toBeNull();
    expect(letzteNeuBewertung().noetig).toBe(true);
    expect([ALT.lauf(echtStand()), ALT.lauf(MITTWOCH_NEIN())].map(sicht)).toEqual(jetzt);
  });
});

describe("n° 27 · zusatz.js : l'avant calculé", () => {
  const FS = { e01: { nummer: "X1", klasse: "" } };
  const DATEN = { "state:fuhrpark": { fahrzeuge: [{ id: "F1" }], zuordnungen: [], fuehrerscheine: FS, kfzKosten: [{ betrag: 1 }] }, "state:material": { inventar: [], bewegungen: [] }, "state:verwaltung": { dokumentTypen: [], schulungen: [] } };
  const lesen = async (k, d) => (k in DATEN ? DATEN[k] : d);
  it("clé AUS : zusatzLesen du fichier testé = celui de l'avant, à l'octet (avec et sans Fuhrpark, porte absente)", async () => {
    const ALT = await avantLaden("zusatz.js");
    expect(vorher("zusatz.js")).not.toMatch(/stammQualitaetAn|fuehrerscheineMit/);
    for (const k of AUS) {
      schalterLeserSetzen(() => k);
      for (const o of [{ lesen }, { lesen: async () => null }, {}, { lesen: async () => { throw new Error("x"); } }]) {
        expect(JSON.stringify(await JETZT_ZUSATZ.zusatzLesen(o))).toBe(JSON.stringify(await ALT.zusatzLesen(o)));
      }
    }
  });
  it("contre-épreuve clé AN : fuhrpark porte les dossiers de permis (même référence), l'avant non", async () => {
    const ALT = await avantLaden("zusatz.js");
    schalterLeserSetzen(() => ({ [V2_STAMMQUALITAET]: "an" }));
    const jetzt = await JETZT_ZUSATZ.zusatzLesen({ lesen });
    expect(jetzt.fuhrpark.fuehrerscheine).toBe(FS);
    expect(JSON.stringify(jetzt)).not.toBe(JSON.stringify(await ALT.zusatzLesen({ lesen })));
    expect("kfzKosten" in jetzt.fuhrpark).toBe(false);
  });
});
