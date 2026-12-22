// ============================================================
//  PLANSPIEL · LES REMPLAÇANTS DES MODELLE V1 ORPHELINS (C2-PS-KONZEPT-T5, mission 4, 22.12.2026, clé planspiel:t5_ersatz_nachtrag_1222).
//   ① la clé : lue « an » (true) seulement ; AUS (ou sans la mission 3) → rien posé ;
//   ② la table : les Modelle v1 « veraltet » sans remplaçant présent au catalogue 1217, moins la fin financière (C2-KONZEPT) ;
//     chaque pas = le pas v1 lu (daten.json), nom = fiche ; geste « nicht gelesen » ; à jour (--pruefen) ;
//   ③ AN : spielAblaeufe complété (T5N.<id> + alias v1), jamais doublé, non énumérable ; spielAblauf dit nom et remplacé ;
//   ④ source : aucun <select>, aucun px, aucun supabase ; spaet.js 7 lignes ; fiche Empfehlung: an.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { NACHTRAG_SCHALTER, nachtragAn, nachtragAnlegen, nachtragListe, nachtragInfo } from "../spielNachtrag1222.js";
import { spielAnlegen } from "../spielAblaeufe1222.js";
import N from "../spielNachtrag1222.gen.json";

const WURZEL = path.resolve(__dirname, "../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
const json = (p) => JSON.parse(lies(p));

describe("① la clé", () => {
  it("lue « an » (true) seulement ; toute erreur : AUS", () => {
    expect(NACHTRAG_SCHALTER).toBe("planspiel:t5_ersatz_nachtrag_1222");
    for (const w of [false, undefined, "an", 1]) expect(nachtragAn((k) => (k === NACHTRAG_SCHALTER ? w : false))).toBe(false);
    expect(nachtragAn(() => { throw new Error("x"); })).toBe(false);
    expect(nachtragAn((k) => k === NACHTRAG_SCHALTER)).toBe(true);
  });
  it("AUS : rien ; AN sans la mission 3 (pas de spielAblaeufe) : rien", () => {
    const app = spielAnlegen({ werte: null }, { an: () => true, schalter: () => false });
    const vorher = Object.getOwnPropertyDescriptors(app);
    expect(nachtragAnlegen(app, { an: () => false })).toBe(app);
    expect(Object.getOwnPropertyDescriptors(app)).toEqual(vorher);
    const leer = { werte: 1 }, d0 = Object.getOwnPropertyDescriptors(leer);
    expect(nachtragAnlegen(leer, { an: () => true })).toBe(leer);
    expect(Object.getOwnPropertyDescriptors(leer)).toEqual(d0);
  });
});

describe("② la table", () => {
  const K = json("docs/ablaeufe-1217/KATALOG.json"), G = json("src/modules/planspiel1215/lesen/ablaeufeKatalog1217.gen.json");
  const V1 = json("docs/planspiel-1215/daten.json").listen.ablaeufe, F = json("src/modules/planspiel1215/lesen/fiche.gen.json");
  it("les orphelins du catalogue, moins la fin financière confiée à C2-KONZEPT", () => {
    const da = new Set(G.ablaeufe.map((a) => a.id));
    const ohne = K.alt.filter((x) => !(x.durch || []).some((n) => da.has(n))).map((x) => x.id);
    expect(Object.keys(N.ausgenommen).sort()).toEqual(["rechnung_verfolgung", "storno_ausgangsrechnung"]);
    expect([...N.ablaeufe.map((a) => a.ersetzt), ...Object.keys(N.ausgenommen), ...Object.keys(N.fehlt)].sort()).toEqual([...ohne].sort());
    expect(N.ablaeufe.map((a) => a.ersetzt).sort()).toEqual(["altfall_klaerung", "auslagen", "ausschreibung_angebot", "eingangsrechnung", "jahresabschluss", "projekt_wochenstatus", "prozess_verbesserung", "qm_jahresbewertung", "steuer_finanzamt", "strafzettel", "ust_bwa"]);
  });
  it("rien d'inventé : chaque pas = le pas v1 lu ; nom = fiche ; geste « nicht gelesen »", () => {
    for (const a of N.ablaeufe) {
      const v = V1.find((x) => x.id === a.ersetzt);
      expect(a.id).toBe(`T5N.${a.ersetzt}`);
      expect(a.name).toBe((F.elemente || F)[`abl.${a.ersetzt}`].name);
      expect(a.schritte.map(({ nr, f, p, titel, frist }) => ({ nr, f, p, titel, frist }))).toEqual(v.schritte.map(({ nr, f, p, titel, frist }) => ({ nr, f, p, titel, frist })));
      for (const s of a.schritte) expect(s.geste).toBe("nicht gelesen");
    }
  });
  it("à jour", () => {
    expect(execFileSync("node", ["scripts/planspiel-t5-trous-1222/nachtrag-bauen.mjs", "--pruefen"], { cwd: WURZEL, encoding: "utf8" })).toContain("aktuell");
  });
});

describe("③ AN : la liste complétée", () => {
  const app = () => nachtragAnlegen(spielAnlegen({ werte: null }, { an: () => true, schalter: () => true }), { an: () => true });
  it("T5N.<id> + alias v1 ; non énumérable ; jamais doublé ; mission 3 intacte", () => {
    const vor = spielAnlegen({ werte: null }, { an: () => true, schalter: () => true }).spielAblaeufe();
    const a = app(), l = a.spielAblaeufe();
    expect(Object.getOwnPropertyDescriptor(a, "spielAblaeufe").enumerable).toBe(false);
    expect(l.slice(0, vor.length)).toEqual(vor);
    expect(l.length).toBe(vor.length + 2 * N.ablaeufe.length);
    expect(new Set(l.map((x) => x.id)).size).toBe(l.length);
    const al = l.find((x) => x.id === "strafzettel");
    expect(al).toMatchObject({ ersetztDurch: "T5N.strafzettel", katalog1217: true });
    expect(al.schritte).toEqual(l.find((x) => x.id === "T5N.strafzettel").schritte);
    expect(a.spielAblaeufe()).toBe(a.spielAblaeufe());
    expect(nachtragAnlegen(a, { an: () => true }).spielAblaeufe().length).toBe(l.length);   // posé deux fois : pas doublé
  });
  it("spielAblauf : nom, remplacé ; la mission 3 répond d'abord ; inconnu : null", () => {
    const a = app();
    expect(a.spielAblauf("strafzettel").name).toBe("Strafzettel bearbeiten (ersetzt „strafzettel“)");
    expect(a.spielAblauf("T5N.ust_bwa").name).toBe("Monatliche Umsatzsteuer und BWA");
    expect(a.spielAblauf("gibt.es.nicht")).toBe(null);
    expect(nachtragInfo(nachtragListe(), "T5N.auslagen").texte[0]).toBe(N.ablaeufe.find((x) => x.ersetzt === "auslagen").schritte[0].titel);
  });
  it("un id que le catalogue joue déjà n'est jamais remplacé par le Nachtrag", () => {
    const base = { spielAblaeufe: () => [{ id: "strafzettel", name: "x", schritte: [] }], spielAblauf: () => null };
    const l = nachtragAnlegen(base, { an: () => true }).spielAblaeufe();
    expect(l.filter((x) => x.id === "strafzettel")).toHaveLength(1);
    expect(l[0].name).toBe("x");
  });
});

describe("④ source, fiche", () => {
  it("aucun <select>, aucun px, aucun supabase, aucune écriture ; spaet.js 7 lignes", () => {
    const s = lies("src/modules/planspiel1215/host/spielNachtrag1222.js");
    expect(s).not.toMatch(/<select/i); expect(s.replace(/\b1px\b/g, "")).not.toMatch(/\dpx/);
    expect(s).not.toMatch(/supabase|fetch\(|\.rpc\(|localStorage/);
    const sp = lies("src/modules/planspiel1215/host/spaet.js");
    expect(sp.trimEnd().split("\n")).toHaveLength(7);
    expect(sp).toContain("const machbarkeitAnlegen = (a) => nachtragAnlegen(spielAnlegen(machbarkeit0(a)));");
  });
  it("la fiche : Empfehlung: an", () => {
    expect(lies("docs/schalter/planspiel-t5-ersatz-nachtrag-1222.md")).toMatch(/Empfehlung: an/);
  });
});
