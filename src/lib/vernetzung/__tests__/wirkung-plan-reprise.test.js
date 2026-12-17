// ============================================================
//  VERNETZUNG V6.reprise · plan.r1 (17.12.2026) — recadrage de la Chefin : le plafond d'un pas = ce que le code permet.
//  Les pas plan qui passent par une porte de module reçoivent un exécuteur ; on prouve, porte factice par porte factice :
//   ① Koordination : Aufgabe zuweisen (Rückgängig = todoLoeschen), prüfen ↔ Prüfung aufheben, Unteraufgabe (bascule) ; ≤ 4
//   ② Organisation, Ziel, Bericht (archivieren ↔ wiederherstellen), Entscheidung vertagen (Rückgängig par lfd) ; ≤ 4
//   ③ Bestätigung (validieren ↔ zurücknehmen), Anforderung stellen (Rückgängig = zurückziehen) ; ≤ 4
//   ④ sans rückweg (löschen, Status, Woche zurücknehmen, Genehmigung zurücknehmen) : ≤ 3 (Ja), jamais seuls
//   ⑤ les plafonds restants disent une raison technique ou légale (Art. 9, fait vor Ort, Schreiber de la fenêtre)
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
const { R, auf } = vi.hoisted(() => { const R = { rufe: [] };
  const auf = (n) => async (...a) => { R.rufe.push([n, ...a]); return n === "todoSpeichern" ? { id: "t9" } : n === "zielSpeichern" ? { id: "z9" } : n === "entscheidungVertagen" ? { lfd: "L7" } : {}; };
  return { R, auf }; });
vi.mock("../../../modules/koordination/repository.js", async (orig) => { const echt = await orig(); const k = {};
  for (const n of ["todoSpeichern", "todoStatus", "todoLoeschen", "todoNachricht", "todoPruefungAufheben", "todoOrganisation", "todoOrganisationAkzeptieren",
    "todoOrganisationZurueckziehen", "zielSpeichern", "zielStatus", "zielLoeschen", "berichtStatusSetzen", "berichtArchivieren", "berichtWiederherstellen",
    "berichtLoeschen", "entscheidungVertagen", "entscheidungAufschubZuruecknehmen", "entscheidungZuruecknehmen"]) k[n] = auf(n);
  return { ...echt, koordinationRepository: k }; });
vi.mock("../../../modules/bestaetigung/repository.js", async (orig) => ({ ...(await orig()),
  rueckRepository: { validieren: auf("validieren"), zuruecknehmen: auf("rueckZurueck"), fallErledigt: auf("fallErledigt") },
  bestaetigungRepository: { zuruecknehmen: auf("wocheZurueck") } }));
vi.mock("../../../modules/anforderungen/anforderungen.js", async (orig) => ({ ...(await orig()),
  anforderungenRepository: { stellen: auf("stellen"), zurueckziehen: auf("zurueckziehen"), erinnern: auf("erinnern"), lesen: async () => [] } }));
vi.mock("../../../modules/antraege/repository.js", async (orig) => ({ ...(await orig()), sonstigeAntraegeRepository: { genehmigungZuruecknehmen: auf("genZurueck") } }));
vi.mock("../../../modules/einsatzsteuerung/repository.js", async (orig) => ({ ...(await orig()), faelleRepository: { antwortZuruecknehmen: auf("fallZurueck") } }));
import { gesteVon, gesteDeckel, _bancGestenLeeren } from "../gesten.js";
import { registrieren, PLAN_GESTEN } from "../wirkung/plan.js";
import { PLAN_REPRISE, GRUENDE } from "../wirkung/planReprise.js";

const g = (id) => gesteVon(id);
async function lauf(id, ctx) { const x = g(id); const e = x.entwurf(ctx); const erg = await x.ausfuehren(e, {}); return { x, e, erg }; }
const letzter = () => R.rufe.at(-1);
beforeEach(() => { R.rufe = []; _bancGestenLeeren(); registrieren(); });

describe("V6.reprise · plan.r1 · ① Aufgaben", () => {
  it("zuweisen : todoSpeichern puis Rückgängig todoLoeschen ; prüfen ↔ Prüfung aufheben ; Unteraufgabe bascule ; ≤ 4", async () => {
    const z = await lauf("pl.koordination.aufgabeZuweisenUndPruefen.aufgabeZuweisen", { besitzerRolle: "einsatzleitung", titel: "Plan der KW prüfen" });
    expect(letzter()[0]).toBe("todoSpeichern"); expect(letzter()[1]).toMatchObject({ titel: "Plan der KW prüfen", quelle: "zugewiesen", zugewiesenVon: "Zwilling" });
    expect(z.erg).toEqual({ id: "t9" });
    await z.x.rueckgaengig(z.e, {}, z.erg); expect(letzter()).toEqual(["todoLoeschen", "t9", "Rückgängig (Zwilling)"]);
    const p = await lauf("pl.koordination.aufgabeZuweisenUndPruefen.aufgabePruefen", { id: "t1" });
    expect(letzter()).toEqual(["todoStatus", { id: "t1", status: "geprueft", wer: "Zwilling" }]);
    await p.x.rueckgaengig(p.e, {}, p.erg); expect(letzter()[0]).toBe("todoPruefungAufheben");
    const u = await lauf("pl.koordination.aufgabePflegen.aufgabeUnteraufgabeSetzen", { id: "t1", unteraufgabe: "u2" });
    expect(letzter()).toEqual(["todoSpeichern", { id: "t1", unteraufgabe: { id: "u2", erledigt: true } }]);
    await u.x.rueckgaengig(u.e, {}, u.erg); expect(letzter()).toEqual(["todoSpeichern", { id: "t1", unteraufgabe: { id: "u2", erledigt: false } }]);
    for (const id of ["aufgabeZuweisenUndPruefen.aufgabeZuweisen", "aufgabeZuweisenUndPruefen.aufgabePruefen", "aufgabeZuweisenUndPruefen.aufgabePruefungAufheben", "aufgabePflegen.aufgabeUnteraufgabeSetzen"])
      expect(gesteDeckel(g(`pl.koordination.${id}`))).toBe(4);
  });
});

describe("V6.reprise · plan.r1 · ② Organisation, Ziel, Bericht, Entscheidung", () => {
  it("chaque exécution a son retour inverse", async () => {
    const o = await lauf("pl.koordination.organisationAkzeptieren.organisationAkzeptieren", { id: "t2" });
    await o.x.rueckgaengig(o.e, {}, o.erg); expect(letzter()[0]).toBe("todoOrganisationZurueckziehen");
    const z = await lauf("pl.koordination.zielSetzenUndPruefen.zielAnlegen", { titel: "10 Kontrollen", periode: "woche", datum: "2026-12-21", rolle: "qm" });
    expect(R.rufe.at(-1)[1]).toEqual({ titel: "10 Kontrollen", periode: "woche", datum: "2026-12-21", rolle: "qm" });
    await z.x.rueckgaengig(z.e, {}, z.erg); expect(letzter()).toEqual(["zielLoeschen", "z9", "Rückgängig (Zwilling)"]);
    const b = await lauf("pl.koordination.berichtLesenUndBearbeiten.berichtArchivieren", { id: "b1", rolle: "master" });
    expect(letzter()).toEqual(["berichtArchivieren", { id: "b1", akteur: "Zwilling", rolle: "master" }]);
    await b.x.rueckgaengig(b.e, {}, b.erg); expect(letzter()[0]).toBe("berichtWiederherstellen");
    const v = await lauf("pl.koordination.entscheidungKorrigieren.entscheidungVertagen", { id: "e1", bis: "2027-01-08" });
    expect(v.erg).toEqual({ id: "e1", lfd: "L7" });
    await v.x.rueckgaengig(v.e, {}, v.erg); expect(letzter()).toEqual(["entscheidungAufschubZuruecknehmen", { lfd: "L7", grund: "Rückgängig (Zwilling)", wer: "Zwilling" }]);
    R.rufe = []; await v.x.rueckgaengig(v.e, {}, { id: "e1", lfd: "" }); expect(R.rufe).toEqual([]);
  });
});

describe("V6.reprise · plan.r1 · ③ Bestätigung, Anforderung", () => {
  it("validieren ↔ zurücknehmen ; stellen ↔ zurückziehen ; ≤ 4", async () => {
    const r = await lauf("pl.bestaetigung.einsatzleitungNimmtAuf.rueckmeldungValidieren", { id: "r1", week: "2026-12-14" });
    expect(letzter()).toEqual(["validieren", { id: "r1", week: "2026-12-14", entschiedenVon: "Zwilling" }]);
    await r.x.rueckgaengig(r.e, {}, r.erg); expect(letzter()[0]).toBe("rueckZurueck");
    const a = await lauf("pl.anforderungen.anforderungStellen.anforderungStellen", { id: "a1", typ: "nachweis", frist: "2026-12-20", an: "m1" });
    expect(letzter()).toEqual(["stellen", { id: "a1", typ: "nachweis", frist: "2026-12-20", an: "m1" }]);
    await a.x.rueckgaengig(a.e, {}, a.erg); expect(letzter()).toEqual(["zurueckziehen", "a1"]);
    expect([gesteDeckel(r.x), gesteDeckel(a.x)]).toEqual([4, 4]);
  });
});

describe("V6.reprise · plan.r1 · ④ sans rückweg : ≤ 3", () => {
  it("löschen, Status, Woche zurücknehmen, Genehmigung zurücknehmen : exécutent, plafond 3", async () => {
    await lauf("pl.koordination.aufgabePflegen.aufgabeLoeschen", { id: "t3" }); expect(letzter()[0]).toBe("todoLoeschen");
    await lauf("pl.bestaetigung.wocheZuruecknehmen.wocheZuruecknehmen", { tag: "2026-12-14", name: "M. Muster" });
    expect(letzter()).toEqual(["wocheZurueck", "2026-12-14", "M. Muster", "Vorschlag des Zwillings"]);
    await lauf("pl.antraege.antragKorrigieren.genehmigungZuruecknehmen", { id: "x1" }); expect(letzter()[0]).toBe("genZurueck");
    const drei = PLAN_GESTEN.filter((x) => gesteDeckel(x, {}) === 3);
    expect(drei.length).toBe(18);
    expect(drei.every((x) => typeof x.ausfuehren === "function" && !x.rueckgaengig)).toBe(true);
  });
});

describe("V6.reprise · plan.r1 · ⑤ raisons", () => {
  it("les plafonds de la reprise disent une raison technique ou légale ; les 13 à 4 ont un Rückgängig", () => {
    for (const [id, r] of Object.entries(PLAN_REPRISE)) {
      const x = g(id); expect(x, id).toBeTruthy();
      if (gesteDeckel(x) < 4) expect(x.deckelGrund, id).toBeTruthy();
      if (!r.ausfuehren) expect(Object.values(GRUENDE)).toContain(x.deckelGrund);
    }
    expect(g("pl.app.krankmeldung.krankmeldungBestaetigen").deckelGrund).toMatch(/Art\. 9/);
    expect(g("pl.durchfuehrung.praesenzKontrolle.anwesenheitSetzen").deckelGrund).toBe(GRUENDE.VOR_ORT);
    expect(g("pl.app.zwilling.planAnAlleSenden").deckelGrund).toBe(GRUENDE.FENSTER_VERSAND);
    const vier = PLAN_GESTEN.filter((x) => gesteDeckel(x, {}) === 4);
    expect(vier.length).toBe(13); expect(vier.every((x) => typeof x.rueckgaengig === "function")).toBe(true);
  });
});
