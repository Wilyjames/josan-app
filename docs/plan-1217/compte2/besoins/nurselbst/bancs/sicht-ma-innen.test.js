// C2-SICHT-MA (compte 2, lot interne I26) — la VUE MITARBEITER des lecteurs « intérieurs » du Planspiel (compte 1).
// Règle : un compte Mitarbeiter ne voit QUE lui-même ; jamais de motif d'absence, jamais de ville, jamais de montant.
//
// Monde piégé : m1 = « Anna Selbst » (le compte MA, `selbst: "m1"`), m2 = « Bruno Fremd » (collègue, malade : grund
// « Krankheit », habite « Dresden »), m3 = « Anna Selbst » (HOMONYME de m1, autre id). Chaque ligne porte tous les champs
// d'une personne (ids, nom, motif, ville, montant) ; chaque lecteur est appelé comme le ferait un compte MA qui aurait
// le droit d'ouvrir l'écran (`rechte` = ses ANSICHTEN, sinon il rend « verweigert »).
//
// Déjà prouvé ailleurs (NON refait ici) : mitarbeiter.js (compteurs d'équipe : RELECTURE-PLANSPIEL B1, RELECTURE-C1-POSE-M B3),
// baustelle.js (collègues et leur absence : RELECTURE-PLANSPIEL B2), Ablauf « Krankmeldung bestätigen » dans mitarbeiter.js
// et baustelle.js (RELECTURE-PLANSPIEL B3).
//
// ① `it` (vert) : ce qui est SAIN aujourd'hui — noms (« Du » seulement), motif, ville, montant ne sortent pas ;
// ② `it` « constat » (vert) : la fuite d'aujourd'hui, mesurée ;
// ③ « attendu » : C2-PATCH-NURSELBST (I34) a fermé M1–M9 (aide nurSelbst de _innen.js, par id) : `.fails` retiré, « constat » retiré.
//    Plus de version rouge : chaque « attendu » est un `it` vert, et « siens » prouve que le MA garde ce qui est à lui.
import { describe, it, expect } from "vitest";
import { lesenInnenAntraege, ANSICHTEN as A_ANTR } from "../../modules/planspiel1215/lesen/innen/antraege.js";
import { lesenInnenWochenplan, ANSICHTEN as A_PLAN } from "../../modules/planspiel1215/lesen/innen/wochenplan.js";
import { lesenInnenKraftstoff, ANSICHTEN as A_FUEL } from "../../modules/planspiel1215/lesen/innen/kraftstoff.js";
import { lesenInnenFahrgemeinschaft, ANSICHTEN as A_FG } from "../../modules/planspiel1215/lesen/innen/fahrgemeinschaft.js";
import { lesenInnenQm, ANSICHTEN as A_QM } from "../../modules/planspiel1215/lesen/innen/qm.js";
import { lesenInnenFuhrpark, ANSICHTEN as A_FZ } from "../../modules/planspiel1215/lesen/innen/fuhrpark.js";
import { lesenInnenUnterkunft, ANSICHTEN as A_UK } from "../../modules/planspiel1215/lesen/innen/unterkunft.js";
import { lesenInnenVerwaltung, ANSICHTEN as A_VW } from "../../modules/planspiel1215/lesen/innen/verwaltung.js";
import { lesenInnenMaterial, ANSICHTEN as A_MAT } from "../../modules/planspiel1215/lesen/innen/material.js";

const HEUTE = "2026-12-16";                       // mercredi, KW51 (14.12–20.12)

const LEUTE = [
  { id: "m1", name: "Anna Selbst", wohnort: "Köln", stadt: "Köln" },
  { id: "m2", name: "Bruno Fremd", wohnort: "Dresden", stadt: "Dresden", austritt: "2026-12-17" },
  { id: "m3", name: "Anna Selbst", wohnort: "Erfurt", stadt: "Erfurt" },
];
const zeile = (ma, i) => ({
  id: `x${i}`, ma, maId: ma, mitarbeiterId: ma, mitarbeiter: ma, personId: ma, fahrerId: ma, empfaengerId: ma,
  name: LEUTE.find((p) => p.id === ma).name, empfaenger: LEUTE.find((p) => p.id === ma).name,
  typ: "krankmeldung", grund: "Krankheit", motiv: "Krankheit", status: "beantragt",
  datum: "2026-12-15", tag: "2026-12-15", von: "2026-12-15", bis: "2026-12-16", createdAt: "2026-12-15T08:00:00Z", ts: "2026-12-15T08:00:00Z",
  ort: "Dresden", stadt: "Dresden", wohnort: "Dresden", betrag: 1234.56, stundenlohn: 18.75,
  baustelleId: "b1", baustelle: "Baustelle Eins", fahrzeugId: "f1", kennzeichen: "B-XY 1", teilnehmer: [ma], mitfahrer: [ma],
});
const zeilen = () => ["m1", "m2", "m3"].map((m, i) => zeile(m, i + 1));
const objekt = () => ({ antraege: zeilen(), liste: zeilen(), fahrzeuge: zeilen(), anfragen: zeilen(), tankanfragen: zeilen(), buchungen: zeilen() });

function welt(quellen) {
  const q = {};
  for (const k of quellen) q[k] = k === "mitarbeiter" ? LEUTE : ["uebersicht", "leitstand", "karte"].includes(k) ? objekt() : zeilen();
  q.unterkuenfte = [{ id: "u1", name: "Haus", plaetze: 4, status: "aktiv", belegungen: ["m1", "m2", "m3"].map((m, i) => ({ id: `bel${i + 1}`, maId: m, name: zeile(m, 0).name, von: "2026-12-14", bis: "2026-12-18" })) }];
  q.verwaltung = { typen: [{ id: "t1", name: "Staplerschein", pflicht: true, medizinisch: false }],
    dokumente: ["m1", "m2", "m3"].map((m, i) => ({ id: `d${i + 1}`, mitarbeiterId: m, typId: "t1", status: "vorhanden", ablaufAm: "2026-12-18", ausgestelltAm: "2024-01-01" })) };
  if (quellen.includes("uebersicht") && quellen.includes("verwaltung"))   // material : uebersicht = { inventar, bewegungen, rueckgaben }
    q.uebersicht = { inventar: [{ id: "art1", name: "Helm", bestand: 5, mindest: 1 }],
      bewegungen: ["m1", "m2", "m3"].map((m, i) => ({ id: `bw${i + 1}`, typ: "ausgabe", artikelId: "art1", menge: 1, empfaengerId: m, empfaenger: zeile(m, 0).name, baustelle: "Baustelle Eins", ts: "2026-12-15T08:00:00Z" })),
      rueckgaben: [] };
  return q;
}

const LESER = [
  ["antraege.js", lesenInnenAntraege, A_ANTR, ["antraege", "mitarbeiter", "signale"]],
  ["wochenplan.js", lesenInnenWochenplan, A_PLAN, ["weeks", "sperren", "baustellen", "mitarbeiter", "signale"]],
  ["kraftstoff.js", lesenInnenKraftstoff, A_FUEL, ["leitstand", "fahrzeuge", "baustellen", "mitarbeiter", "signale"]],
  ["fahrgemeinschaft.js", lesenInnenFahrgemeinschaft, A_FG, ["fahrgemeinschaften", "vorschlaege", "probleme", "baustellen", "mitarbeiter", "signale"]],
  ["qm.js", lesenInnenQm, A_QM, ["nichtkonformitaeten", "auditmappen", "schulungen", "einweisungen", "unfaelle", "baustellen", "mitarbeiter", "signale"]],
  ["fuhrpark.js", lesenInnenFuhrpark, A_FZ, ["uebersicht", "mitarbeiter", "signale", "fahrten"]],
  ["unterkunft.js", lesenInnenUnterkunft, A_UK, ["unterkuenfte", "baustellen", "mitarbeiter", "signale"]],
  ["verwaltung.js", lesenInnenVerwaltung, A_VW, ["verwaltung", "mitarbeiter", "signale"]],
  ["material.js", lesenInnenMaterial, A_MAT, ["uebersicht", "verwaltung", "baustellen", "mitarbeiter", "signale"]],
];

const alsMa = (fn, ansichten, quellen) => fn(welt(quellen), { profil: "mitarbeiter", selbst: "m1", heute: HEUTE, rechte: [...ansichten] });
/** Ce qui vise une AUTRE personne que m1 : liens vers mitarbeiter:<id ≠ m1>, objets dont l'id porte m2/m3. */
function fremd(r) {
  const out = new Set();
  for (const l of (r && r.links) || []) { const m = /^mitarbeiter:(.+)$/.exec(String(l.nach || "")); if (m && m[1] !== "m1") out.add(`${l.von} → mitarbeiter:${m[1]}`); }
  for (const o of (r && r.objekte) || []) if (/(^|[:\-])m[23](-|$)/.test(String(o.id))) out.add(`objekt ${o.id}`);
  return [...out].sort();
}

describe("C2-SICHT-MA · lecteurs innen du Planspiel, appelés par un compte Mitarbeiter (m1)", () => {
  for (const [datei, fn, ansichten, quellen] of LESER) {
    describe(datei, () => {
      it("sain : le lecteur s'ouvre et ne rend ni nom d'un autre, ni motif, ni ville, ni montant", () => {
        const r = alsMa(fn, ansichten, quellen);
        expect(r.verweigert).not.toBe(true);
        const s = JSON.stringify(r);
        for (const w of ["Bruno", "Krankheit", "Dresden", "Köln", "Erfurt", "1234", "18.75"]) expect(s).not.toContain(w);
        const namen = r.namen || {};
        for (const [k, v] of Object.entries(namen)) { expect(k).toBe("mitarbeiter:m1"); expect(v).toBe("Du"); }
      });
    });
  }

  // ── Les fuites (contrat `selbst` : seuls les noms sont filtrés, pas les objets ni les liens) ─────────────────────
  const FUITES = {
    "antraege.js": ["x2", "Abwesenheit"],          // l'Antrag « Abwesenheit » du collègue malade, avec son lien
    "wochenplan.js": ["sperre:m2", "gesperrt"],    // la Sperre (indisponibilité) du collègue
    "kraftstoff.js": ["mitarbeiter:m2"],
    "fahrgemeinschaft.js": ["mitarbeiter:m2"],
    "qm.js": ["mitarbeiter:m2"],                   // Schulungen / Einweisungen des collègues
    "fuhrpark.js": ["mitarbeiter:m2"],
    "unterkunft.js": ["belegung:bel2"],            // où dort le collègue, et quand
    "verwaltung.js": ["austritt:m2"],              // le départ (Austritt) d'un collègue, et ses Nachweise
    "material.js": ["mitarbeiter:m2"],
  };
  for (const [datei, fn, ansichten, quellen] of LESER) {
    const [marke] = FUITES[datei];
    it(`attendu ${datei} : un compte Mitarbeiter ne reçoit rien d'une autre personne (fuite d'avant : ${marke})`, () => {
      expect(fremd(alsMa(fn, ansichten, quellen))).toEqual([]);
    });
    it(`attendu ${datei} : un compte Mitarbeiter sans \`selbst\` ne reçoit rien d'aucune personne`, () => {
      const r = fn(welt(quellen), { profil: "mitarbeiter", selbst: null, heute: HEUTE, rechte: [...ansichten] });
      expect((r.links || []).filter((l) => /^mitarbeiter:/.test(String(l.nach)))).toEqual([]);
    });
  }

  // ── « siens » : le filtre est par id, le MA garde ce qui est à lui (et pas l'homonyme m3) ─────────────────────────
  const SIENS = {
    "antraege.js": ["antrag:x1", "beantragt_von"], "wochenplan.js": ["sperre:m1-2026-12-15", "gesperrt"],
    "unterkunft.js": ["belegung:bel1", "fuer"], "verwaltung.js": ["dokument:d1", "von"], "material.js": ["bewegung:bw1", "empfaenger"],
  };
  for (const [datei, fn, ansichten, quellen] of LESER.filter(([d]) => SIENS[d])) {
    const [id, art] = SIENS[datei];
    it(`siens ${datei} : ${id} reste, avec son lien vers mitarbeiter:m1`, () => {
      const r = alsMa(fn, ansichten, quellen);
      expect(r.objekte.map((o) => o.id)).toContain(id);
      expect(r.links).toContainEqual({ von: id, nach: "mitarbeiter:m1", art });
    });
  }
});
