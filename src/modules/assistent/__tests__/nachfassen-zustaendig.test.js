// ============================================================
//  BANC · JA6 — la relance va au responsable (PLAN-SMART-1112 §5.c).
//
//  FIN (plan) : 100 % des relances ont un destinataire tiré de la matrice
//  (`zustaendigkeitLesen`) ou la mention « niemand zuständig ».
//  PROFILS : les quinze de bureau.
//  INTERRUPTEUR : `josan.zustaendig` (AUS par défaut) ; AUS = au bit près.
//
//  ROUGE AVANT : `src/modules/assistent/zustaendig.js` n'existait pas ; le
//  relais ne portait que le profil (`dispo:<profil>`), jamais la personne de
//  la matrice ni le manque. Le banc retombe sur ce chemin et échoue.
//  Lecture seule : rien n'est envoyé (le relais attend son oui).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { frageStellen, ansichtFuerFrage } from "../../../lib/assistent/faktenraum.js";
import { relaisVorschlagen } from "../../../lib/assistent/staffelstab.js";
import { welt as basisWelt } from "../../../lib/assistent/__tests__/s8-welt.js";

const modul = await import("../zustaendig.js").catch(() => null);
const schalter = await import("../josanSchalter.js").catch(() => null);
const mitZustaendig = modul ? modul.mitZustaendig : (v) => v;
const an = (on) => { if (schalter) schalter.setJosanSchalterLeser(() => (on ? { "josan.zustaendig": "ein" } : {})); };
afterEach(() => { if (schalter) schalter.setJosanSchalterLeser(null); });

const BUERO = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark",
  "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];
const FRAGEN_BANC = [
  "Wer arbeitet am 2. Oktober?",
  "Wer kann am 2. Oktober von 22 bis 6 Uhr in Musterstadt die SA machen?",
  "Bereite den LN der KW 40 für Musterbahn vor",
  "Welche Abweichungen sind offen?",
  "Vergleiche Oktober mit September",
];
//  La matrice du banc : Planung a sa personne qui exécute (et celle qui
//  décide) ; Leistungsnachweis est VIDE (le manque) ; Kontrolle n'a que la
//  personne qui décide.
const MATRIX = {
  planung: { fuehrtAus: { personId: "p-ja6-1", name: "Erika Muster" }, entscheidet: { personId: "p-ja6-2", name: "Paul Beispiel" } },
  kontrolle: { entscheidet: { personId: "p-ja6-3", name: "Lena Beispiel" } },
};
const NAMEN = ["Erika Muster", "Paul Beispiel", "Lena Beispiel"];

/** Le relais tel que l'écran le fabrique (`relaisFuer`, AssistentFrage.jsx). */
function relaisAlle(matrixRoh = MATRIX) {
  const out = [];
  for (const drole of BUERO) {
    const kontext = { drole, person: { name: "Ira Muster", maId: "ma-ira" }, sprache: "de" };
    for (const q of FRAGEN_BANC) {
      const e = frageStellen(q, kontext, basisWelt({ jetzt: new Date(2026, 8, 30, 9) }));
      if (!e.refus) continue;
      const ansicht = ansichtFuerFrage(e.frage);
      const roh = relaisVorschlagen(null, { profil: drole, refus: e.refus, ansicht, frage: q, fakten: [] });
      if (!roh) continue;
      out.push({ drole, q, ansicht, roh, v: mitZustaendig(roh, { ansicht, matrixRoh }) });
    }
  }
  return out;
}
const hatZiel = (v) => !!v && !!v.zustaendig && (
  (v.zustaendig.person && NAMEN.includes(v.zustaendig.person.name)) || v.zustaendig.niemand === true);

describe("JA6 · EIN : chaque relance a son destinataire de la matrice, ou « niemand zuständig »", () => {
  it("le banc rencontre des relances chez plusieurs profils de bureau", () => {
    an(true);
    const r = relaisAlle();
    expect(r.length).toBeGreaterThan(5);
    expect(new Set(r.map((x) => x.drole)).size).toBeGreaterThan(5);
  });
  it("100 % des relances ont un destinataire tiré de la matrice ou la mention du manque", () => {
    an(true);
    const r = relaisAlle();
    const ohne = r.filter((x) => !hatZiel(x.v)).map((x) => `${x.drole} · ${x.q}`);
    console.info(`[JA6] relances avec destinataire : ${r.length - ohne.length}/${r.length}`);
    expect(ohne).toEqual([]);
  });
  it("Planung → la personne qui EXÉCUTE (avant celle qui décide)", () => {
    an(true);
    const plan = relaisAlle().filter((x) => x.ansicht === "plan");
    expect(plan.length).toBeGreaterThan(0);
    for (const x of plan) {
      expect(x.v.zustaendig?.person).toMatchObject({ name: "Erika Muster", rolle: "fuehrtAus" });
      if (x.v.meldung) expect(x.v.meldung.zustaendig).toMatchObject({ personId: "p-ja6-1", prozess: "planung" });
    }
  });
  it("un processus sans exécutant → la personne qui DÉCIDE", () => {
    expect(modul).not.toBeNull();
    const z = modul.zustaendigFuer({ ansicht: "dokumentation", matrixRoh: MATRIX });
    expect(z.person).toMatchObject({ name: "Lena Beispiel", rolle: "entscheidet" });
  });
  it("Leistungsnachweis vide → « niemand zuständig », dit comme un manque", () => {
    an(true);
    const ln = relaisAlle().filter((x) => x.ansicht === "ln");
    expect(ln.length).toBeGreaterThan(0);
    for (const x of ln) {
      expect(x.v.zustaendig?.niemand).toBe(true);
      expect(modul && modul.zustaendigZeile(x.v.zustaendig)).toMatch(/^Niemand zuständig \(Leistungsnachweis\)/);
      if (x.v.meldung) expect(x.v.meldung.zustaendig?.niemand).toBe(true);
    }
  });
  it("sans matrice lue : chaque relance dit « niemand zuständig », aucune personne inventée", () => {
    an(true);
    for (const x of relaisAlle(null)) {
      expect(x.v.zustaendig?.niemand).toBe(true);
      expect(x.v.zustaendig?.person).toBeNull();
    }
  });
  it("la porte d'envoi ne change pas : même destinataire de profil, même porte", () => {
    an(true);
    for (const x of relaisAlle()) {
      expect(x.v.an).toEqual(x.roh.an);
      if (x.roh.meldung) expect(x.v.meldung.an).toBe(x.roh.meldung.an);
    }
  });
});

describe("JA6 · AUS : le relais est au bit près celui d'avant", () => {
  it("interrupteur absent : même référence, aucun champ zustaendig", () => {
    an(false);
    expect(modul).not.toBeNull();
    for (const x of relaisAlle()) { expect(x.v).toBe(x.roh); expect(x.v.zustaendig).toBeUndefined(); }
  });
});

describe("JA6 · l'écran montre la ligne", () => {
  it("AssistentFrage passe le relais par mitZustaendig et rend la ligne (personne ou manque)", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/assistent/components/AssistentFrage.jsx"), "utf8");
    expect(src).toMatch(/mitZustaendig\(relaisVorschlagen\(/);
    expect(src).toContain('"assistent.niemand-zustaendig"');
    expect(src).toContain('"assistent.zustaendig-person"');
  });
  it("la ligne d'une personne nomme le rôle et le processus", () => {
    expect(modul).not.toBeNull();
    const z = modul.zustaendigFuer({ ansicht: "plan", matrixRoh: MATRIX });
    expect(modul.zustaendigZeile(z)).toBe("Zuständig laut Matrix: Erika Muster (Führt aus · Planung)");
  });
});
