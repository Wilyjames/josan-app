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
const { R, auf } = vi.hoisted(() => { const R = { rufe: [], geladen: true, rollen: ["master", "chefin", "einsatzleiter"], historie: [{ nach: { strategie: "fair", gewichte: { a: 1 } } }] };
  const auf = (n) => async (...a) => { R.rufe.push([n, ...a]); return n === "todoSpeichern" ? { id: "t9" } : n === "zielSpeichern" ? { id: "z9" } : n === "entscheidungVertagen" ? { lfd: "L7" } : {}; };
  return { R, auf }; });
vi.mock("../../../modules/koordination/repository.js", async (orig) => { const echt = await orig(); const k = {};
  for (const n of ["todoSpeichern", "todoStatus", "todoLoeschen", "todoNachricht", "todoPruefungAufheben", "todoOrganisation", "todoOrganisationAkzeptieren",
    "todoOrganisationZurueckziehen", "zielSpeichern", "zielStatus", "zielLoeschen", "berichtStatusSetzen", "berichtArchivieren", "berichtWiederherstellen",
    "berichtLoeschen", "entscheidungVertagen", "entscheidungAufschubZuruecknehmen", "entscheidungZuruecknehmen"]) k[n] = auf(n);
  k.mitRueckweg = async ({ tuer, args }) => { await k[tuer](...args); return { bild: { alt: {}, neu: { x: 1 } } }; }; k.mitRueckwegZiel = k.mitRueckweg; k.zurueckstellen = auf("zurueckstellen"); k.zielZurueckstellen = auf("zielZurueckstellen");   // rueckweg1224.js : prouvé par les vraies portes dans plan-komm-rueckweg-1224.test.js
  return { ...echt, koordinationRepository: k }; });
vi.mock("../../../modules/bestaetigung/repository.js", async (orig) => ({ ...(await orig()),
  rueckRepository: { validieren: auf("validieren"), zuruecknehmen: auf("rueckZurueck"), fallErledigt: auf("fallErledigt") },
  bestaetigungRepository: { zuruecknehmen: auf("wocheZurueck") } }));
vi.mock("../../../modules/bestaetigung/rueckweg1224.js", () => ({ bestaetigungRueckweg: { wocheZuruecknehmen: async (...a) => { R.rufe.push(["wocheZurueck", ...a]); return { k: "x", bild: { weg: {} } }; }, rueckmeldungZuruecknehmen: auf("rueckZurueck"), fallErledigt: auf("fallErledigt") } }));
vi.mock("../../../modules/anforderungen/anforderungen.js", async (orig) => ({ ...(await orig()),
  anforderungenRepository: { stellen: auf("stellen"), zurueckziehen: auf("zurueckziehen"), erinnern: auf("erinnern"), lesen: async () => [] } }));
vi.mock("../../../modules/antraege/repository.js", async (orig) => ({ ...(await orig()), sonstigeAntraegeRepository: { genehmigungZuruecknehmen: auf("genZurueck") } }));
vi.mock("../../../modules/einsatzsteuerung/repository.js", async (orig) => ({ ...(await orig()), faelleRepository: { antwortZuruecknehmen: auf("fallZurueck") },
  baremRepository: { lesen: async () => R.historie, wechseln: async (a, ak) => { R.rufe.push(["wechseln", a.nach, a.wer, ak]); return { ok: true }; } } }));
vi.mock("../../../modules/ln/dossierRepository.js", async (orig) => ({ ...(await orig()), lnDossierRepository: { phaseSetzen: auf("phaseSetzen"), phaseZuruecknehmen: auf("phaseZurueck") } }));
vi.mock("../../../data/repositories/planung.js", async (orig) => ({ ...(await orig()), planungRepository: { planKonfliktWahlSetzen: auf("konflikt"), offeneKonflikte: () => [{ pfad: "b0.p1", meins: "a", server: "b" }], readWeek: async (tag) => ({ tag, monday: "2026-12-14", blocks: [] }) } }));
vi.mock("../../befehle.metier.js", async (orig) => ({ ...(await orig()), nachtragEinreichen: auf("nachtrag") }));
vi.mock("../../rechte.js", async (orig) => ({ ...(await orig()), rechteGeladen: () => R.geladen, schreibListeSetzen: async (_sb, b, alt, neu) => { R.rufe.push(["liste", b, alt, neu]); return true; } }));
vi.mock("../../roles.js", async (orig) => ({ ...(await orig()), schreibRollen: () => [...R.rollen] }));
vi.mock("../../../supabase.js", () => ({ supabase: {} }));
import { gesteVon, gesteDeckel, _bancGestenLeeren } from "../gesten.js";
import { registrieren, PLAN_GESTEN } from "../wirkung/plan.js";
import { PLAN_REPRISE, PLAN_REPRISE_R2, GRUENDE } from "../wirkung/planReprise.js";

const g = (id) => gesteVon(id);
async function lauf(id, ctx) { const x = g(id); const e = x.entwurf(ctx); const erg = await x.ausfuehren(e, {}); return { x, e, erg }; }
const letzter = () => R.rufe.at(-1);
beforeEach(() => { R.rufe = []; R.geladen = true; R.rollen = ["master", "chefin", "einsatzleiter"]; _bancGestenLeeren(); registrieren(); });

describe("V6.reprise · plan.r1 · ① Aufgaben", () => {
  it("zuweisen : todoSpeichern puis Rückgängig todoLoeschen ; prüfen ↔ Prüfung aufheben ; Unteraufgabe bascule ; ≤ 4", async () => {
    const z = await lauf("pl.koordination.aufgabeZuweisenUndPruefen.aufgabeZuweisen", { besitzerRolle: "einsatzleiter", titel: "Plan der KW prüfen" });
    expect(letzter()[0]).toBe("todoSpeichern"); expect(letzter()[1]).toMatchObject({ titel: "Plan der KW prüfen", quelle: "zugewiesen", zugewiesenVon: "Zwilling" }); expect(letzter()[1].deadline).toMatch(/^\d{4}-\d{2}-\d{2}$/);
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
    await o.x.rueckgaengig(o.e, {}, o.erg); expect(letzter()[0]).toBe("zurueckstellen");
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
    expect(letzter()).toEqual(["validieren", { id: "r1", week: { tag: "2026-12-14", monday: "2026-12-14", blocks: [] }, entschiedenVon: "Zwilling" }]);   // la semaine, pas son nom
    await r.x.rueckgaengig(r.e, {}, r.erg); expect(letzter()[0]).toBe("rueckZurueck");
    const a = await lauf("pl.anforderungen.anforderungStellen.anforderungStellen", { id: "a1", typ: "nachweis", frist: "2026-12-20", an: "m1" });
    expect(letzter()).toEqual(["stellen", { id: "a1", typ: "nachweis", frist: "2026-12-20", an: "m1" }]);
    await a.x.rueckgaengig(a.e, {}, a.erg); expect(letzter()).toEqual(["zurueckziehen", "a1"]);
    expect([gesteDeckel(r.x), gesteDeckel(a.x)]).toEqual([4, 4]);
  });
});

describe("V6.reprise · plan.r1 · ④ avec retour depuis le 24.12. ; restent deux pas après Ja", () => {
  it("löschen, Status, Woche zurücknehmen, Genehmigung zurücknehmen : exécutent, plafond 4", async () => {
    await lauf("pl.koordination.aufgabePflegen.aufgabeLoeschen", { id: "t3" }); expect(letzter()[0]).toBe("todoLoeschen");
    await lauf("pl.bestaetigung.wocheZuruecknehmen.wocheZuruecknehmen", { tag: "2026-12-14", name: "M. Muster" });
    expect(letzter()).toEqual(["wocheZurueck", "2026-12-14", "M. Muster", "Vorschlag des Zwillings"]);
    await lauf("pl.antraege.antragKorrigieren.genehmigungZuruecknehmen", { id: "x1" }); expect(letzter()[0]).toBe("genZurueck");
    const drei = PLAN_GESTEN.filter((x) => gesteDeckel(x, {}) === 3);
    expect(drei.map((x) => x.schritt).sort()).toEqual(["anforderungen.anforderungErinnern", "koordination.aufgabeKommentieren"]);
    expect(drei.every((x) => typeof x.ausfuehren === "function" && !x.rueckgaengig)).toBe(true);
  });
});

describe("V6.reprise · plan.r1 · ⑤ raisons", () => {
  it("les plafonds de la reprise disent une raison technique ou légale ; les 37 à 4 ont un Rückgängig", () => {
    for (const [id, r] of [...Object.entries(PLAN_REPRISE), ...Object.entries(PLAN_REPRISE_R2)]) {
      const x = g(id); expect(x, id).toBeTruthy();
      if (gesteDeckel(x) < 4) expect(x.deckelGrund, id).toBeTruthy();
      if (!r.ausfuehren) expect(Object.values(GRUENDE)).toContain(x.deckelGrund);
    }
    expect(g("pl.app.krankmeldung.krankmeldungBestaetigen").deckelGrund).toMatch(/Art\. 9/);
    expect(g("pl.durchfuehrung.praesenzKontrolle.anwesenheitSetzen").deckelGrund).toBe(GRUENDE.VOR_ORT);
    expect(g("pl.app.zwilling.planAnAlleSenden").deckelGrund).toBe(GRUENDE.FENSTER_VERSAND);
    const vier = PLAN_GESTEN.filter((x) => gesteDeckel(x, {}) === 4);
    expect(vier.length).toBe(37); expect(vier.every((x) => typeof x.rueckgaengig === "function")).toBe(true);
  });
});

describe("V6.reprise · plan.r2 · ⑥ App.jsx : les pas à porte de module", () => {
  it("Strategie : relue avant, la précédente revient ; « benutzerdefiniert » et l'inconnu refusés, rien d'écrit ; ≤ 4 (deux écrans, même porte)", async () => {
    const s1 = await lauf("pl.app.planMitAssistent.baremStrategieWaehlen", { strategie: "erfahrung" });
    expect(letzter()[0]).toBe("wechseln"); expect(letzter()[1].strategie).toBe("erfahrung"); expect(letzter()[2]).toBe("Zwilling");
    expect(s1.erg).toEqual({ vorher: { strategie: "fair", gewichte: { a: 1 } } });
    await s1.x.rueckgaengig(s1.e, {}, s1.erg); expect(letzter()[1]).toEqual({ strategie: "fair", gewichte: { a: 1 } });
    R.rufe = [];
    for (const st of ["benutzerdefiniert", "irgendwas"]) await expect(lauf("pl.einsatzsteuerung.planungsregelnEinstellen.strategieWaehlen", { strategie: st })).rejects.toThrow();
    expect(R.rufe).toEqual([]);
    expect([gesteDeckel(g("pl.app.planMitAssistent.baremStrategieWaehlen")), gesteDeckel(g("pl.einsatzsteuerung.planungsregelnEinstellen.strategieWaehlen"))]).toEqual([4, 4]);
  });
  it("LN-Dossier : Phase setzen ↔ zurücknehmen ; Plankonflikt : 4 ; Nachtrag genehmigen : 3 (une personne décide de l'argent)", async () => {
    const p = await lauf("pl.app.lnDossier.lnDossierPhaseSetzen", { key: "2026-12-14|0|1", phase: "geprueft", rolle: "einsatzleiter" });
    expect(letzter()).toEqual(["phaseSetzen", { key: "2026-12-14|0|1", phase: "geprueft", akteur: "Zwilling", rolle: "einsatzleiter" }]);
    await p.x.rueckgaengig(p.e, {}, p.erg); expect(letzter()[0]).toBe("phaseZurueck");
    await lauf("pl.app.planKonflikt.planKonfliktEntscheiden", { tag: "2026-12-14", pfad: "b0.p1", wahl: "meins" });
    expect(letzter()).toEqual(["konflikt", "2026-12-14", "b0.p1", "meins", "Vorschlag des Zwillings"]);
    await lauf("pl.befehle.nachtragEntscheiden.nachtragEntscheiden", { id: "n1", status: "genehmigt", drole: "chefin" });
    expect(letzter()[1]).toMatchObject({ nachtrag: { id: "n1" }, status: "genehmigt", drole: "chefin", akteur: "Zwilling" });
    expect([gesteDeckel(g("pl.app.planKonflikt.planKonfliktEntscheiden")), gesteDeckel(g("pl.befehle.nachtragEntscheiden.nachtragEntscheiden"), { status: "genehmigt" })]).toEqual([4, 3]);
  });
  it("Schreibrecht : une case, master toujours dedans, la liste d'avant revient ; droits hors table ou master retiré : refus", async () => {
    const r = await lauf("pl.app.schreibrechte.schreibrechtUmschalten", { bereich: "plan", drole: "qm", an: true });
    expect(letzter()).toEqual(["liste", "plan", ["master", "chefin", "einsatzleiter"], ["master", "chefin", "einsatzleiter", "qm"]]);
    R.rollen = ["master", "chefin", "einsatzleiter", "qm"];
    await r.x.rueckgaengig(r.e, {}, r.erg); expect(letzter()).toEqual(["liste", "plan", ["master", "chefin", "einsatzleiter", "qm"], ["master", "chefin", "einsatzleiter"]]);
    R.rufe = [];
    await expect(lauf("pl.app.schreibrechte.schreibrechtUmschalten", { bereich: "plan", drole: "master", an: false })).rejects.toThrow();
    await expect(lauf("pl.app.schreibrechte.schreibrechtUmschalten", { bereich: "plan", drole: "chefin", an: false })).rejects.toThrow(/behalten/);
    R.geladen = false;
    await expect(lauf("pl.app.schreibrechte.schreibrechtUmschalten", { bereich: "plan", drole: "qm", an: true })).rejects.toThrow(/Stammdaten/);
    expect(R.rufe).toEqual([]);
    expect(gesteDeckel(g("pl.app.schreibrechte.schreibrechtUmschalten"))).toBe(4);
  });
  it("les pas d'App.jsx sans porte disent leur raison technique (setter, Versand, Assistent, admin-accounts) ou légale", () => {
    expect(g("pl.app.kostenmodell.pauschaleAnlegen").deckelGrund).toBe(GRUENDE.FENSTER_SETTER);
    expect(g("pl.app.planVersand.waPlanAnAlleSenden").deckelGrund).toBe(GRUENDE.FENSTER_VERSAND);
    expect(g("pl.app.assistentPlan.assistentPlanSchreiben").deckelGrund).toBe(GRUENDE.FENSTER_ASSISTENT);
    expect(g("pl.app.zugangEntziehen.zugangAktivUmschalten").deckelGrund).toBe(GRUENDE.KONTO_DEMO);
    expect(g("pl.app.zugangVergeben.passwortZuruecksetzen").deckelGrund).toBe(GRUENDE.PASSWORT);
    // Toute raison sous 4 est l'une des raisons techniques ou légales nommées (aucune « nur von Hand » par simple prudence).
    const erlaubt = new Set([...Object.values(GRUENDE), "Der Kommentar ist dann schon bei den Beteiligten und lässt sich nicht zurückholen: nur nach Ja", "Eine weitere Erinnerung schickt der Zwilling nur nach Ja",
      "Lebt im Zustand des Planfensters; der Zwilling schreibt dort nie", "Handlung des Mitarbeiters selbst", "Läuft schon selbst; der Zwilling stellt hier nichts zusätzlich an",
      "Den Tausch entscheidet ein Mensch (automatischer Tausch von der Eigentümerin nicht freigegeben)"]);
    expect(PLAN_GESTEN.filter((x) => gesteDeckel(x, {}) < 4 && !erlaubt.has(x.deckelGrund)).map((x) => [x.id, x.deckelGrund])).toEqual([]);
  });
});
