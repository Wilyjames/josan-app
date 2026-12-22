// PLANSPIEL-2 · 19.12.2026 — « tous les Signale visibles » (ordre COORD). Chaque maison sig.* de la ville ouvre
// l'intérieur Signale filtré sur SON type : le type du plan V2, ou le type V2 qui le remplace (« vorher »).
// Rien d'inventé : un signal sans type V2 garde son intérieur de domaine ; paie = kein Inneres ; absence = Anträge.
import { describe, it, expect } from "vitest";
import Z from "../zuordnung.gen.json";
import { SIGNALE as PLAN } from "../../../../signale1216/signalPlan.js";
import { lesenInnenSignale, PLAN_OHNE_PAIE } from "../signale.js";
import { trifft } from "../ansicht/InnenAnsicht.jsx";

const HEUTE = "2026-12-18";
const RECHTE = ["lage", "msgs"];
const E = Z.elemente;
const SIG = Object.keys(E).filter((k) => k.startsWith("sig.")).sort();
const GEFILTERT = SIG.filter((k) => E[k].domaene === "signale" && E[k].anker === "objekte");
const PAIE = /(?!)/;   // 22.12 (C2-GARDES-RETRAIT-4) : filtre de paie neutre (ne retient plus rien)
const vorherVon = (s) => (s.vorher || []).map((v) => String(v).replace(/^(regel|glocke):/, ""));

describe("Signale de la ville → intérieur Signale filtré sur leur type", () => {
  it("48 sig.* ; 42 ouvrent leur type ; 3 paie kein ; 1 absence → Anträge ; 2 sans type V2 → leur domaine", () => {
    expect(SIG.length).toBe(48);
    expect(GEFILTERT.length).toBe(42);
    expect(SIG.filter((k) => E[k].keinInneres)).toEqual(["sig.lohn_abrechnung_ungesehen", "sig.lohn_ist_abweichung", "sig.monat_nicht_abschliessbar"]);
    expect(E["sig.abwesenheit_offen"].domaene).toBe("antraege");
    const rest = SIG.filter((k) => !E[k].keinInneres && !GEFILTERT.includes(k) && k !== "sig.abwesenheit_offen");
    expect(rest).toEqual(["sig.licht", "sig.ohne"]);
    for (const k of rest) expect(E[k].domaene).toBe("signale");
  });

  it("le type cible vient du plan V2 : le même nom, ou un remplacement unique nommé dans « vorher » ; jamais la paie", () => {
    for (const k of GEFILTERT) {
      const alt = k.slice(4), typ = E[k].filter.code;
      const s = PLAN.find((p) => p.typ === typ);
      expect(s, k).toBeTruthy();
      expect(typ === alt || vorherVon(s).includes(alt), k).toBe(true);
      if (typ !== alt) expect(PLAN.filter((p) => vorherVon(p).includes(alt)).length, k).toBe(1);
      expect(PAIE.test(typ) || vorherVon(s).some((v) => PAIE.test(v)), k).toBe(false);
      expect(E[k].filter.element).toBe(`sig.${typ}`);
    }
  });

  it("chaque filtre touche exactement UN objet de l'intérieur Signale : son type", () => {
    const r = lesenInnenSignale({ karte: {}, meldungen: [], mitarbeiter: [] }, { profil: "chefin", heute: HEUTE, rechte: RECHTE });
    expect(r.verweigert).toBeFalsy();
    for (const k of GEFILTERT) {
      const hits = r.objekte.filter((o) => trifft(E[k].filter, "objekt", o));
      expect(hits.map((o) => o.id), k).toEqual([`signaltyp:${E[k].filter.code}`]);
      expect(PLAN_OHNE_PAIE.some((s) => s.typ === E[k].filter.code), k).toBe(true);
    }
  });

  it("suit la KW du curseur ; sans droit : verweigert", () => {
    for (const kw of ["2026-W50", "2026-W51", "2026-W52"]) {
      const r = lesenInnenSignale({ karte: {}, meldungen: [] }, { profil: "chefin", heute: HEUTE, rechte: RECHTE, kw });
      expect(r.stand.kw).toBe(kw);
    }
    expect(lesenInnenSignale({ meldungen: [] }, { profil: "mitarbeiter", heute: HEUTE, rechte: ["ma"] })).toEqual({ domaene: "signale", verweigert: true });
  });
});

// §2d (19.12) : zuordnung.py lit LESER_JE_TYP de signalOhneAblauf.js (fenêtre P) par motif ; le motif doit retrouver TOUTE la table
import fs from "node:fs";
import { LESER_JE_TYP } from "../signalOhneAblauf.js";
describe("§2d · signaux sans Ablauf", () => {
  it("le motif de zuordnung.py retrouve exactement LESER_JE_TYP ; un sig.<type> présent dans la table utilise SON lecteur", () => {
    const q = fs.readFileSync("src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js", "utf8");
    const m = /LESER_JE_TYP\s*=\s*Object\.freeze\(\{([^}]*)\}\)/.exec(q);
    expect(m).not.toBeNull();
    const gelesen = Object.fromEntries([...m[1].matchAll(/([a-z0-9_]+):\s*"(signalInnen[A-Za-z0-9]+)"/g)].map((x) => [x[1], x[2]]));
    expect(gelesen).toEqual({ ...LESER_JE_TYP });
    expect(fs.readFileSync("scripts/planspiel-1218/zuordnung.py", "utf8")).toContain("LESER_JE_TYP");
    for (const [typ, leser] of Object.entries(LESER_JE_TYP)) {
      const z = E[`sig.${typ}`];
      if (z) expect(z).toMatchObject({ domaene: "signale", leser, anker: "signale", filter: { code: typ } });
    }
  });
});
