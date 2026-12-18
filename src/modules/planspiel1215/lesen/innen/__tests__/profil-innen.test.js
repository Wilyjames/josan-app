// PLANSPIEL-3 · 18.12.2026 — banc des lecteurs d'intérieur de PROFIL (lesen/innen/profil/**).
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { PROFIL_INNEN, PROFILE, lesenProfilInnen, darfProfilInnen } from "../profil/index.js";
import { katalogFuer, NICHT_GELESEN } from "../profil/kern.js";
import { kwGrenzen, kwVon, kwPlus, inKw } from "../kw.js";
import { BUERO } from "../../signale.js";
import KATALOG from "../../ablaeufeV2_1216.gen.json";

const kette = (id, modell, schritte, lage) => ({ kette: { id, kontext: { folge: { modell, schritte } } }, lage });
const DOSSIERS = { ketten: [
  kette("k1", { id: "d1_app_woche_anlegen", name: "Woche anlegen" }, [{ nr: 1, profil: "einsatzleiter" }, { nr: 2, profil: "verwaltung" }],
    [{ nr: 1, titel: "Woche anlegen", stand: "offen", aufgabe: { deadline: "2026-12-17" } }, { nr: 2, titel: "Nachführen", stand: "spaeter" }]),
  kette("k2", { id: "x_ablauf", name: "Altes" }, [{ nr: 1, profil: "einsatzleiter" }, { nr: 2, profil: "chefin" }],
    [{ nr: 1, titel: "Erster", stand: "erledigt", aufgabe: { erledigtAm: "2026-12-15T09:00:00Z" } }, { nr: 2, titel: "Zweiter", stand: "offen", aufgabe: { deadline: "2026-12-30" } }]),
  kette("k3", { id: "personal_lohn_monat", name: "Monat" }, [{ nr: 1, profil: "lohn" }], [{ nr: 1, titel: "Prüfen", stand: "offen", aufgabe: { deadline: "2026-12-16" } }]),
] };
const Q = { dossiers: DOSSIERS, schalter: {}, ansichtenVon: (p) => (p === "einsatzleiter" ? ["plan", "lage"] : []) };
const OPT = { kw: "2026-W51", heute: "2026-12-18" };

describe("KW", () => {
  it("ISO 8601, identique en UTC et Berlin", () => {
    expect(kwVon("2026-12-18")).toBe("2026-W51");
    expect(kwVon("2027-01-01")).toBe("2026-W53");
    expect(kwVon("2025-12-29")).toBe("2026-W01");
    expect(kwGrenzen("2026-W51")).toMatchObject({ von: "2026-12-14", bis: "2026-12-20" });
    expect(kwGrenzen("2026-12-18").kw).toBe("2026-W51");
    expect(kwGrenzen("2025-W53")).toBeNull();
    expect(kwGrenzen("quatsch")).toBeNull();
    expect(kwPlus("2026-W51", -12)).toBe("2026-W39");
    expect(kwPlus("2026-W51", 4)).toBe("2027-W02");
    expect(inKw("2026-12-20T23:00:00Z", kwGrenzen("2026-W51"))).toBe(true);
  });
});

describe("les 16 profils", () => {
  it("la liste exacte : les 15 du bureau + Mitarbeiter, tous présents au catalogue V2", () => {
    expect(PROFILE).toEqual([...BUERO, "mitarbeiter"]);
    expect(PROFILE.length).toBe(16);
    const imKatalog = new Set(KATALOG.ablaeufe.flatMap((a) => [a.profil, ...a.schritte.flatMap((s) => [s.profil, ...(s.auch || [])])]));
    for (const p of PROFILE) expect(imKatalog.has(p), p).toBe(true);
    expect(Object.keys(PROFIL_INNEN).sort()).toEqual([...PROFILE].sort());
  });
  it("chaque lecteur rend un intérieur pour la Leitung", () => {
    for (const p of PROFILE) {
      const r = PROFIL_INNEN[p](Q, { ...OPT, profil: "chefin" });
      expect(r.verweigert, p).toBeUndefined();
      expect(r.ziel).toBe(p);
      expect(r.domaene).toBe("profil");
      expect(r.kw).toBe("2026-W51");
      expect(typeof r.objekte.schwerpunkt).toBe("string");
      for (const k of ["domaene", "titel", "stand", "objekte", "links", "ablaeufe", "signale", "gesten", "nichtGelesen"]) expect(r, k).toHaveProperty(k);
      expect(r.ablaeufe.eigen.length + r.ablaeufe.beteiligt.length, p).toBeGreaterThan(0);
    }
  });
});

describe("droits", () => {
  it("Leitung tout, un profil le sien, sinon verweigert", () => {
    expect(darfProfilInnen("master", "qm")).toBe(true);
    expect(darfProfilInnen("qm", "qm")).toBe(true);
    expect(darfProfilInnen("qm", "einsatzleiter")).toBe(false);
    expect(darfProfilInnen(null, "qm")).toBe(false);
    expect(PROFIL_INNEN.einsatzleiter(Q, { ...OPT, profil: "qm" })).toMatchObject({ verweigert: true });
    expect(lesenProfilInnen(Q, { ...OPT, ziel: "erfunden", profil: "chefin" })).toMatchObject({ verweigert: true });
  });
});

describe("contrat PLANSPIEL : KW déduite de heute, rechte restreint", () => {
  it("heute 23.12 → KW 52 ; rechte { innen: false } → verweigert", () => {
    expect(PROFIL_INNEN.einsatzleiter(Q, { heute: "2026-12-23", profil: "chefin" }).kw).toBe("2026-W52");
    expect(PROFIL_INNEN.einsatzleiter(Q, { ...OPT, profil: "chefin", rechte: { innen: false } })).toMatchObject({ verweigert: true });
    expect(PROFIL_INNEN.einsatzleiter(Q, { ...OPT, profil: "einsatzleiter" }).links.length).toBeGreaterThan(0);
  });
});

describe("la KW pilote ce qu'on lit", () => {
  it("Einsatzleitung, KW 51 : k1 dran, k2 pas 1 erledigt", () => {
    const r = PROFIL_INNEN.einsatzleiter(Q, { ...OPT, profil: "einsatzleiter" });
    expect(r.ablaeufe.laufend.map((e) => e.ketteId)).toEqual(["k1"]);
    expect(r.objekte.arbeit).toHaveLength(1);
    expect(r.ablaeufe.erledigt.map((e) => e.ketteId)).toEqual(["k2"]);
    expect(r.objekte.schirme).toEqual(["plan", "lage"]);
    expect(r.stand.gelesen).toContain("dossiers");
  });
  it("KW 1 de 2027 : rien de dran (Frist du 17.12 hors semaine), Geschäftsführung voit k2 (Frist 30.12)", () => {
    const r = PROFIL_INNEN.einsatzleiter(Q, { kw: "2026-W52", heute: "2026-12-18", profil: "chefin" });
    expect(r.ablaeufe.laufend).toEqual([]);
    expect(r.ablaeufe.erledigt).toEqual([]);
    const c = PROFIL_INNEN.chefin(Q, { kw: "2026-W53", heute: "2026-12-18", profil: "chefin" });
    expect(c.ablaeufe.laufend.map((e) => e.ketteId)).toEqual(["k2"]);
  });
  it("sans dossiers ni schalter ni KW : « nicht gelesen », jamais 0", () => {
    const r = PROFIL_INNEN.verwaltung({}, { profil: "verwaltung" });
    expect(r.kw).toBe(NICHT_GELESEN);
    for (const k of ["laufend", "kommend", "erledigt"]) expect(r.ablaeufe[k]).toBe(NICHT_GELESEN);
    expect(r.signale).toBe(NICHT_GELESEN);
    expect(r.objekte.arbeit).toBe(NICHT_GELESEN);
    expect(r.objekte.schirme).toBe(NICHT_GELESEN);
    expect(r.stand.zahlen.laufend).toBe(NICHT_GELESEN);
    expect(r.nichtGelesen.map((x) => x.id)).toEqual(expect.arrayContaining(["kw", "schalter", "schirme"]));
  });
});

describe("catalogue : échanges et gestes", () => {
  it("Einsatzleitung échange avec plusieurs profils ; gestes = gesteId du catalogue, aucun neuf", () => {
    const K = katalogFuer("einsatzleiter");
    expect(K.austausch.length).toBeGreaterThan(2);
    const ids = new Set(KATALOG.ablaeufe.flatMap((a) => a.schritte.map((s) => s.gesteId)).filter(Boolean));
    expect(K.gesten.length).toBeGreaterThan(0);
    for (const g of K.gesten) { expect(ids.has(g.id), g.id).toBe(true); expect(g.link === "nicht gelesen" || /^\/\?/.test(g.link), g.id).toBe(true); }
  });
  it("Mitarbeiter : profil du terrain, échanges avec le bureau", () => {
    const r = PROFIL_INNEN.mitarbeiter(Q, { ...OPT, profil: "master" });
    expect(r.objekte.austausch.length).toBeGreaterThan(0);
  });
});

describe("paie et vie privée", () => {
  it("Lohnbuchhaltung : aucun geste de paie, mention « bleibt bei der Lohnbuchhaltung », dossier marqué lohn", () => {
    const r = PROFIL_INNEN.lohn(Q, { ...OPT, profil: "chefin" });
    expect(r.gesten.every((g) => !/lohn/i.test(g.ablauf))).toBe(true);
    expect(r.objekte.lohn).toMatch(/Lohnbuchhaltung/);
    expect(r.ablaeufe.laufend.every((e) => e.lohn === true)).toBe(true);
  });
  it("aucun montant, aucun motif d'absence dans la sortie", () => {
    for (const p of PROFILE) {
      const s = JSON.stringify(PROFIL_INNEN[p](Q, { ...OPT, profil: "chefin" }));
      expect(s).not.toMatch(/\d+[,.]\d{2}\s*€|stundensatz|lohnsatz|krankheit|urlaubsgrund/i);
    }
  });
  it("sources pures : ni react, ni supabase, ni backendFlag, ni fichier de paie importé", () => {
    const dir = path.resolve(__dirname, "../profil");
    for (const f of [...fs.readdirSync(dir).map((x) => path.join(dir, x)), path.resolve(__dirname, "../kw.js")]) {
      const src = fs.readFileSync(f, "utf8");
      const imp = [...src.matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]);
      for (const i of imp) expect(i, `${f} → ${i}`).not.toMatch(/react|supabase|backendFlag|(^|\/)lohn|AbwesenheitenView|vertretungQuelle|woche\.js/i);
      expect(src).not.toMatch(/\bfetch\(|localStorage|new Date\(\)|Date\.now\(/);
    }
  });
});
