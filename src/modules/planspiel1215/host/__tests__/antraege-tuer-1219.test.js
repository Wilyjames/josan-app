// ============================================================
//  PLANSPIEL-3 · 19.12.2026 — « chaque domaine a une porte au clic » (PLANSPIEL-2 → COORD → PLANSPIEL-3).
//  Relevé : l'intérieur Anträge n'avait AUCUN lieu peint dans la ville (ses 16 éléments habitent d'autres lieux) : le clic
//  n'y menait pas. Correctif (scripts/planspiel-1218/zuordnung.py § 2c, table « tueren ») sous fix:planspiel_antraege_tuer_1219
//  (AUS) : la gare g3 (« Hier bestätigt der Mitarbeiter seine Schicht ») ouvre les Anträge ; le Wochenplan garde g2 et bed.gleis.
//   ① AUS : chaque ligne de la table rend exactement ce qu'elle rendait sans « tueren » (à l'objet près) ; g3 → Wochenplan ;
//   ② AN (moteur + intérieurs + porte) : chaque domaine des intérieurs a au moins un lieu peint qui l'ouvre au clic —
//      sauf « mitarbeiter », dit ici : c'est la personne qu'on ouvre (depuis une Baustelle ou le Wochenplan), aucun lieu
//      de la ville n'est une personne (« Personen werden gezählt, nie genannt ») ;
//   ③ la porte ne s'ouvre qu'avec SA clé exactement « an » ET le domaine Anträge AN (sinon g3 garde le Wochenplan) ;
//   ④ g3 ouvert : l'avertissement d'absence (« nie der Grund ») accompagne l'intérieur.
//  Lieux peints : ORTE de docs/planspiel-1215/plan/p1-daten.js, les sept gares g1…g7, les ponts bed.* et les profils des ponts
//  (BED_PROFIL) — exactement ce que p1-daten.js pose dans ORT. Aucune donnée réelle, rien n'est écrit.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
// la source Baustellen de l'hôte (et la chaîne Leitstand qu'elle charge) n'entre pas dans la table des portes : bouchonnée
vi.mock("../baustellenQuelle.js", () => ({ STAMMDATEN_SCHLUESSEL: "app:stammdaten" }));
import { innenWas, innenEintrag, INNEN_SCHALTER, INNEN_MOTOR_SCHALTER } from "../innen.js";
import ZUORDNUNG from "../../lesen/innen/zuordnung.gen.json";

const TUER = "fix:planspiel_antraege_tuer_1219";
const DATEN = fs.readFileSync(path.resolve(__dirname, "../../../../../docs/planspiel-1215/plan/p1-daten.js"), "utf8");
const orteBlock = DATEN.slice(DATEN.indexOf("const ORTE = ["), DATEN.indexOf("];", DATEN.indexOf("const ORTE = [")));
const ORTE = [...orteBlock.matchAll(/\{ id: "([^"]+)"/g)].map((m) => m[1]);
const BED_PROFIL = JSON.parse(/const BED_PROFIL = (\[[^\]]*\])/.exec(DATEN)[1]);
const BAHNHOEFE = [1, 2, 3, 4, 5, 6, 7].map((n) => `g${n}`);
const BRUECKEN = Object.keys(ZUORDNUNG.elemente).filter((k) => /^bed\./.test(k));
const GEMALT = [...new Set([...ORTE, ...BAHNHOEFE, ...BRUECKEN, ...BED_PROFIL.map((p) => `prof.${p}`)])];

const alleAn = (aus = []) => (k) => !aus.includes(k) && (k === INNEN_MOTOR_SCHALTER || Object.values(INNEN_SCHALTER).includes(k) || k === TUER);
const ohneTueren = { ...ZUORDNUNG, tueren: undefined };
const domaeneVon = (id, an) => {
  const w = innenWas(id, { an });
  if (!w || w.art !== "innen") return null;
  if (typeof w.ref === "object") return w.ref.domaene;
  const e = innenEintrag(w.ref, ZUORDNUNG, an);
  return e && e.art === "innen" ? e.domaene : null;
};
const tueren = (an) => {
  const m = new Map();
  for (const id of GEMALT) { const d = domaeneVon(id, an); if (d) m.set(d, [...(m.get(d) || []), id]); }
  return m;
};

describe("Anträge : une porte peinte dans la ville (fix:planspiel_antraege_tuer_1219)", () => {
  it("les lieux peints sont relevés (ORTE, 7 gares, ponts, profils des ponts)", () => {
    expect(ORTE.length).toBeGreaterThan(25);
    expect(ORTE).toContain("prof.mitarbeiter");
    expect(BRUECKEN.length).toBeGreaterThanOrEqual(8);
    expect(BED_PROFIL.length).toBe(8);
  });

  it("① AUS : chaque ligne rend ce qu'elle rendait sans « tueren » ; g3 → Wochenplan", () => {
    const an = alleAn([TUER]);
    for (const id of Object.keys(ZUORDNUNG.elemente)) expect(innenEintrag(id, ZUORDNUNG, an), id).toEqual(innenEintrag(id, ohneTueren, an));
    expect(innenEintrag("g3", ZUORDNUNG, an).domaene).toBe("wochenplan");
    expect(innenEintrag("g3").domaene).toBe("wochenplan");   // la carte du banc : aucune clé → AUS
    expect(tueren(an).has("antraege")).toBe(false);          // le relevé de PLANSPIEL-2, reproduit
  });

  it("② AN : chaque domaine a au moins un lieu peint qui l'ouvre (sauf la personne : mitarbeiter)", () => {
    const t = tueren(alleAn());
    const ohne = Object.keys(INNEN_SCHALTER).filter((d) => !t.has(d));
    expect(ohne).toEqual(["ablauf", "mitarbeiter"]);   // fusion prod → essai (SELBST 19.12) : « ablauf » (planspiel:ablauf_innen_1218, essai) s'ouvre par la Liste et les liens « Danach », jamais par un lieu peint
    expect(t.get("antraege")).toEqual(["g3"]);
    expect(t.get("wochenplan")).toEqual(expect.arrayContaining(["g2", "bed.gleis"]));
  });

  it("③ la porte s'ouvre seulement avec SA clé exactement AN, et le domaine Anträge AN", () => {
    expect(domaeneVon("g3", alleAn())).toBe("antraege");
    expect(domaeneVon("g3", alleAn([TUER]))).toBe("wochenplan");
    expect(domaeneVon("g3", alleAn([INNEN_SCHALTER.antraege]))).toBe("wochenplan");   // Anträge AUS : la porte d'avant reste
    expect(domaeneVon("g3", (k) => { if (k === TUER) throw new Error("carte illisible"); return alleAn([TUER])(k); })).toBe("wochenplan");
  });

  it("④ g3 ouvert sur Anträge : l'absence ne dit jamais son motif", () => {
    const e = innenEintrag("g3", ZUORDNUNG, alleAn());
    expect(e).toMatchObject({ art: "innen", domaene: "antraege", leser: "lesenInnenAntraege", anker: "objekte" });
    expect(e.hinweis).toBe("nur der Zustand « abwesend », nie der Grund");
  });
});
