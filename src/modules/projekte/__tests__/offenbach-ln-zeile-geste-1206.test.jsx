// ============================================================
//  M40-W2 (06.12.2026, mission 4 de M3, défaut C4-D6a) — le GESTE « korrigieren / entfernen » d'une ligne LN du Los
//  (TrackerLos.jsx) sous la clé projekte:ln_zeile_korrigieren_1204 : banc de comportement (miniHooks, comme
//  d1-abruf-uebernehmen-1206). La porte reçoit UN patch (lnFeldPatch / lnZeileEntfernenPatch de M10-C5, gardés) qui ne touche
//  que la ligne visée ; une ligne qui a changé entre-temps (autre onglet) n'est pas écrite ; une quantité négative est refusée
//  et nommée ; retirer demande une confirmation. AUS = hier à l'octet : offenbach-ln-zeile-geste-1206-aus. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { miniReact, rendern, finden, text, zuruecksetzen } from "../../anforderungen/__tests__/miniHooks.js";

vi.mock("react", async (orig) => miniReact(await orig()));
const R = await import("react");
const { _readFromFuerBank } = await import("../../../data/backendFlag.js");
const { default: TrackerLos } = await import("../components/TrackerLos.jsx");
const { trackerStand } = await import("../trackerDaten.js");
const { bueroProjektMitLn, HEUTE, LOS_ID, leereDaten } = await import("./fixtures/offenbach-tracker-1204.js");

const PROD = { "projekte:nachtrag_modell_1203": "an", "projekte:nachtrag_tracker": "an" };
const KEY = "projekte:ln_zeile_korrigieren_1204";
const ruhe = async () => { for (let k = 0; k < 20; k++) await Promise.resolve(); };
let patches = [];
let projekt;
const el = (darf = true) => {
  const st = trackerStand(projekt, leereDaten(), { heute: HEUTE });
  return <TrackerLos los={projekt.lose[0]} t={st.lose[0]} rang={0} param={st.param} darf={darf} onSpeichern={async (f) => { patches.push(f); return true; }} />;
};
const knopf = (b, id) => finden(b, "data-testid", id)[0];
const tippen = async (b, id) => { await knopf(b, id).props.onClick(); await ruhe(); };
const anwenden = (f, p = projekt) => ({ ...p, ...f(p) });

beforeEach(() => {
  zuruecksetzen(); patches = []; projekt = bueroProjektMitLn();
  _readFromFuerBank({ ...PROD, [KEY]: "an" });
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2027-03-15T12:00:00Z"));
});
afterEach(() => { vi.useRealTimers(); _readFromFuerBank(null); });

describe("C4-D6a · corriger une ligne LN du Los", () => {
  it("le formulaire s'ouvre sur la ligne, prérempli (LN-Nr., Datum, Rechnungs-Nr., Mengen des 17 positions)", async () => {
    let b = await rendern(el(), R);
    expect(finden(b, "data-testid", "trl-korrektur")).toHaveLength(0);
    await tippen(b, "trl-korrigieren-2");
    b = await rendern(el(), R);
    expect(text(knopf(b, "trl-korrektur"))).toContain("X-2027-0002");
    expect(knopf(b, "trl-korr-ln").props.value).toBe("X-2027-0002");
    expect(knopf(b, "trl-korr-rechnung").props.value).toBe("RE-E-003");
    expect(knopf(b, "trl-korr-menge-01.01.0010").props.value).toBe("100");
    expect(knopf(b, "trl-korr-menge-01.02.0010").props.value).toBe("200");
    expect(finden(b, "data-testid", (v) => typeof v === "string" && v.startsWith("trl-korr-menge-"))).toHaveLength(17);
    for (const id of ["trl-korr-speichern", "trl-korr-abbrechen", "trl-korr-entfernen"]) expect(knopf(b, id).props.style.minHeight).toBe(44);
  });
  it("Mengen et Rechnungs-Nr. corrigées : UN patch à la porte, seule la ligne visée change ; deux fois = pareil", async () => {
    let b = await rendern(el(), R);
    await tippen(b, "trl-korrigieren-2");
    b = await rendern(el(), R);
    knopf(b, "trl-korr-menge-01.01.0010").props.onChange({ target: { value: "90,5" } });
    knopf(b, "trl-korr-rechnung").props.onChange({ target: { value: "RE-E-003b" } });
    b = await rendern(el(), R);
    await tippen(b, "trl-korr-speichern");
    expect(patches).toHaveLength(1);
    const teil = patches[0](projekt);
    expect(Object.keys(teil)).toEqual(["lose"]);
    const neu = { ...projekt, ...teil };
    expect(neu.lose[0].abrufe[2]).toEqual({ ...projekt.lose[0].abrufe[2], rechnungNr: "RE-E-003b", mengen: { "01.01.0010": 90.5, "01.02.0010": 200 } });
    for (const i of [0, 1, 3]) expect(neu.lose[0].abrufe[i]).toEqual(projekt.lose[0].abrufe[i]);
    expect(neu.lose[0].id).toBe(LOS_ID);
    b = await rendern(el(), R);
    expect(finden(b, "data-testid", "trl-korrektur")).toHaveLength(0);   // fermé après l'écriture
  });
  it("la ligne a changé entre-temps (autre onglet) : le patch refuse, rien n'est écrit", async () => {
    let b = await rendern(el(), R);
    await tippen(b, "trl-korrigieren-2");
    b = await rendern(el(), R);
    knopf(b, "trl-korr-menge-01.01.0010").props.onChange({ target: { value: "1" } });
    b = await rendern(el(), R);
    await tippen(b, "trl-korr-speichern");
    const anders = bueroProjektMitLn(); anders.lose[0].abrufe.splice(0, 1);   // la ligne 2 est devenue une autre
    expect(() => patches[0](anders)).toThrow(/inzwischen geändert/);
  });
  it("une quantité négative est refusée et nommée, sans écriture (clé ln_menge_ab_null AN comme AUS)", async () => {
    for (const mengeAbNull of [true, false]) {
      zuruecksetzen(); patches = [];
      _readFromFuerBank({ ...PROD, [KEY]: "an", ...(mengeAbNull ? { "projekte:ln_menge_ab_null_1204": "an" } : {}) });
      let b = await rendern(el(), R);
      await tippen(b, "trl-korrigieren-1");
      b = await rendern(el(), R);
      knopf(b, "trl-korr-menge-01.01.0010").props.onChange({ target: { value: "-180" } });
      b = await rendern(el(), R);
      await tippen(b, "trl-korr-speichern");
      b = await rendern(el(), R);
      expect(patches, String(mengeAbNull)).toHaveLength(0);
      expect(text(knopf(b, "trl-fehler"))).toMatch(/Zahlen ≥ 0/);
      if (mengeAbNull) expect(text(knopf(b, "trl-fehler"))).toContain("01.01.0010");
      expect(finden(b, "data-testid", "trl-korrektur")).toHaveLength(1);   // le formulaire reste ouvert, la saisie aussi
    }
  });
  it("rien de changé : aucune écriture, le formulaire se ferme", async () => {
    let b = await rendern(el(), R);
    await tippen(b, "trl-korrigieren-0");
    b = await rendern(el(), R);
    await tippen(b, "trl-korr-speichern");
    expect(patches).toHaveLength(0);
    b = await rendern(el(), R);
    expect(finden(b, "data-testid", "trl-korrektur")).toHaveLength(0);
  });
});

describe("C4-D6a · retirer une ligne LN du Los", () => {
  it("demande confirmation ; « Nein » n'écrit rien ; « Ja, entfernen » : UN patch qui retire la seule ligne visée", async () => {
    let b = await rendern(el(), R);
    await tippen(b, "trl-korrigieren-3");
    b = await rendern(el(), R);
    await tippen(b, "trl-korr-entfernen");
    b = await rendern(el(), R);
    expect(text(knopf(b, "trl-korr-frage"))).toContain("wirklich");
    expect(patches).toHaveLength(0);
    await tippen(b, "trl-korr-entfernen-nein");
    b = await rendern(el(), R);
    expect(finden(b, "data-testid", "trl-korr-frage")).toHaveLength(0);
    await tippen(b, "trl-korr-entfernen");
    b = await rendern(el(), R);
    await tippen(b, "trl-korr-entfernen-ja");
    expect(patches).toHaveLength(1);
    const neu = anwenden(patches[0]);
    expect(neu.lose[0].abrufe.map((a) => a.ln)).toEqual(["X-2026-0001", "X-2027-0001", "X-2027-0002"]);
    const anders = bueroProjektMitLn(); anders.lose[0].abrufe[3] = { ...anders.lose[0].abrufe[3], ln: "X-2027-0099" };
    expect(() => patches[0](anders)).toThrow(/inzwischen geändert/);   // jamais la mauvaise ligne
  });
});

describe("C4-D6a · sans la clé ou sans droit", () => {
  it("clé AUS : aucun bouton, aucune colonne ; AN sans droit : idem", async () => {
    _readFromFuerBank(PROD);
    let b = await rendern(el(), R);
    expect(finden(b, "data-testid", (v) => typeof v === "string" && v.startsWith("trl-korr"))).toHaveLength(0);
    zuruecksetzen(); _readFromFuerBank({ ...PROD, [KEY]: "an" });
    b = await rendern(el(false), R);
    expect(finden(b, "data-testid", (v) => typeof v === "string" && v.startsWith("trl-korr"))).toHaveLength(0);
  });
});
