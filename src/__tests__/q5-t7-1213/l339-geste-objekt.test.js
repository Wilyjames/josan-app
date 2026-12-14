// ============================================================
//  t7 · Q5 (13.12.2026) — ligne 339 : chaque geste du Verlauf relié à l'objet du Zwilling (q5t7/gesteObjekt.js, PUR).
//   ① LN : le geste « ln_akzeptiert » (ref = lnKey) tombe sur le MÊME objet que le fait « LN abgelehnt » du Zwilling
//   ② Schicht : Planung et Durchführung, deux formes de ref, un même objet ; le nom du ref ne sort jamais
//   ③ projet, document, véhicule, logement : relié ; les formes ambiguës ne le sont pas
//   ④ jamais relié : paie, absences, Zeitbefund, accident, maladie — rien de ce qui touche la santé ou la paie
//   ⑤ la trace d'un objet (plus récent d'abord) et la couverture mesurée
//  Formes de ref : celles des appels de production (relevé du 13.12). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { gesteZuObjekt, gesteEreignis, spurFuerObjekt, abdeckung } from "../../modules/zwillingRegler/q5t7/gesteObjekt.js";
import { lnKey } from "../../modules/ln/logic.js";
import { lnAbgelehntEreignisse, kurzHash } from "../../modules/zwillingZustand/assistenten.js";

const KEY = lnKey("KW50-erfunden", 1, 3);

describe("Q5 · 339 — le geste et son objet", () => {
  it("① LN : le geste et le fait du Zwilling partagent l'objet", () => {
    const fakt = lnAbgelehntEreignisse([{ key: KEY, lnStatus: "abgelehnt", title: "Baustelle (erfunden)" }])[0];
    const g = gesteZuObjekt({ domaene: "ln", aktion: "ln_akzeptiert", ref: KEY, details: { baustelle: "x", wer: "Person (erfunden)" } });
    expect(g).toEqual({ objekt_art: fakt.objektArt, objekt_ref: fakt.objektRef });
    expect(gesteZuObjekt({ domaene: "ln", aktion: "ln_sammel", ref: "sammel" })).toBeNull();
    expect(gesteZuObjekt({ domaene: "ln", aktion: "x", ref: "KW1|0|1,KW1|0|2" })).toBeNull();   // liste jointe : pas un objet
  });

  it("② Schicht : Planung { weekTag, bi, tag } et Durchführung { tag, bi, d } → le même objet ; aucun nom", () => {
    const a = gesteZuObjekt({ domaene: "planung", aktion: "plan_zuweisen", ref: { weekTag: "KW50-erfunden", bi: 1, tag: 3, baustelle: "Nord" } });
    const b = gesteEreignis({ domaene: "durchfuehrung", aktion: "praesenz", ref: { tag: "KW50-erfunden", bi: 1, d: 3, name: "Person (erfunden)" }, akteur: "Person (erfunden)", grund: "x", ts: "2026-12-10T08:00:00Z" });
    expect(a).toEqual({ objekt_art: "schicht", objekt_ref: kurzHash("schicht:KW50-erfunden|1|3") });
    expect(b).toEqual({ ...a, domaene: "durchfuehrung", aktion: "praesenz", ts: "2026-12-10T08:00:00Z" });
    expect(JSON.stringify(b)).not.toMatch(/erfunden\)|Person|grund/);
    expect(gesteZuObjekt({ domaene: "planung", aktion: "kaskade_abgelehnt", ref: null })).toBeNull();
  });

  it("③ projet, document, véhicule, logement ; formes ambiguës : non", () => {
    expect(gesteZuObjekt({ domaene: "projekte", aktion: "projekt_angelegt", ref: { projektId: "p1", kunde: "K" } })).toEqual({ objekt_art: "projekt", objekt_ref: kurzHash("projekt:p1") });
    expect(gesteZuObjekt({ domaene: "projekte", aktion: "nachtrag", ref: { nachtragId: "n1" } })).toBeNull();
    expect(gesteZuObjekt({ domaene: "dateien", aktion: "quittung", ref: { typ: "dokument", id: "d1", version: 2 } })).toMatchObject({ objekt_art: "dokument" });
    expect(gesteZuObjekt({ domaene: "dateien", aktion: "export", ref: { modul: "lohn", monat: "2026-11" } })).toBeNull();
    expect(gesteZuObjekt({ domaene: "fuhrpark", aktion: "fahrzeug_geaendert", ref: "fz-7" })).toEqual({ objekt_art: "fahrzeug", objekt_ref: kurzHash("fahrzeug-id:fz-7") });
    expect(gesteZuObjekt({ domaene: "fuhrpark", aktion: "einstellungen", ref: "fuhrpark:einstellungen" })).toBeNull();
    expect(gesteZuObjekt({ domaene: "fuhrpark", aktion: "mitarbeiter_zugeordnet", ref: "ma-3" })).toBeNull();
    expect(gesteZuObjekt({ domaene: "unterkunft", aktion: "unterkunft_angelegt", ref: "u-1" })).toMatchObject({ objekt_art: "unterkunft" });
    expect(gesteZuObjekt({ domaene: "material", aktion: "bewegung", ref: "b1" })).toBeNull();   // pas une sorte d'objet du Zwilling
  });

  it("④ santé, paie, personne : jamais relié", () => {
    for (const e of [
      { domaene: "lohn", aktion: "lohn_freigabe", ref: KEY },
      { domaene: "lohnklaerung", aktion: "x", ref: KEY },
      { domaene: "zeitbefund", aktion: "abwesenheit", ref: { id: 1, sid: "s", name: "Person (erfunden)" }, details: { art: "krank" } },
      { domaene: "antraege", aktion: "antrag", ref: { antragId: "a", name: "Person (erfunden)" } },
      { domaene: "personalakte", aktion: "x", ref: "p" },
      { domaene: "arbeitsunfall", aktion: "gemeldet", ref: "u" },
      { domaene: "durchfuehrung", aktion: "krank_gemeldet", ref: { tag: "KW50-erfunden", bi: 1, d: 3 } },
      { domaene: "planung", aktion: "unfall_ausfall", ref: { weekTag: "KW50-erfunden", bi: 1, tag: 3 } },
    ]) expect(gesteZuObjekt(e), JSON.stringify(e)).toBeNull();
  });

  it("⑤ la trace d'un objet, la couverture", () => {
    const L = [
      { domaene: "ln", aktion: "ln_eingereicht", ref: KEY, ts: "2026-12-09T10:00:00Z" },
      { domaene: "ln", aktion: "ln_akzeptiert", ref: KEY, ts: "2026-12-11T10:00:00Z", akteur: "Person (erfunden)" },
      { domaene: "ln", aktion: "ln_akzeptiert", ref: lnKey("KW50-erfunden", 0, 1), ts: "2026-12-12T10:00:00Z" },
      { domaene: "lohn", aktion: "lohn", ref: KEY, ts: "2026-12-13T10:00:00Z" },
    ];
    const s = spurFuerObjekt(L, { objekt_art: "ln", objekt_ref: kurzHash(KEY) });
    expect(s.map((x) => x.aktion)).toEqual(["ln_akzeptiert", "ln_eingereicht"]);
    expect(s.every((x) => !("akteur" in x))).toBe(true);
    expect(spurFuerObjekt(L, null)).toEqual([]);
    expect(abdeckung(L)).toEqual({ gesamt: 4, verknuepft: 3, anteil: 0.75 });
    expect(abdeckung([])).toEqual({ gesamt: 0, verknuepft: 0, anteil: null });
  });
});
