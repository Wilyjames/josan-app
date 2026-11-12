// ============================================================
//  gs0-d1 · DÉCISION DU PROPRIÉTAIRE (12.11.2026 14:30Z, relayée par M2) — M2.fautes-serveur.
//  LA PORTE DE L'APP (kraftstoffRepository.einreichen) et L'ÉCRAN (stufeFehler, étape ①).
//  AUJOURD'HUI (ed7fbec01e) : motivFehler tolère une demande hors planning sans `motiv`
//  (« le doute ne refuse pas ») : elle entre. CORRECTIF : src/modules/kraftstoff/motivPflicht.js,
//  sous read_from["kraftstoff:motiv_pflicht"] = "ein" (AUS par défaut), appelé à la porte APRÈS
//  l'idempotence (un rejeu rend l'existant, il n'est pas jugé) et à l'étape ① de l'écran.
//  Sans le correctif, ① ③ ⑤ sont ROUGES ; avec, tout est vert. Le serveur : le banc voisin
//  motiv-pflicht-server-pglite.test.js. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");
const { kraftstoffRepository, FUELREQ_KEY } = await import("../../modules/kraftstoff/repository.js");
const { stufeFehler } = await import("../../modules/kraftstoff/stufeFehler.js");
const { motivFehler } = await import("../../modules/kraftstoff/verbrauchSchaetzung.js");
const { schrittFehler } = await import("../../modules/kraftstoff/logic.js");
const { tt } = await import("../../i18n.js");

const SCHALTER = "kraftstoff:motiv_pflicht";
const demande = (o = {}) => ({ maId: "m-1", name: "Anna Muster", maName: "Anna Muster",
  besonderheit: true, besonderheitGrund: "Fahrt", schichtId: null, schichtInfo: null,
  startAdresse: "A", zielAdresse: "B", ...o });
const motif = async (a) => {
  try { await kraftstoffRepository.einreichen(a); return null; }
  catch (e) { return e.message; }
};
const anfragen = async () => (((await S.sGet(FUELREQ_KEY, {})) || {}).anfragen) || [];
const schalter = (w) => _readFromFuerBank(w == null ? {} : { [SCHALTER]: w });

beforeEach(() => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  setVerlaufAkteur({ name: "Anna Muster", drole: "mitarbeiter" });
});
afterAll(() => _readFromFuerBank(null));

describe("gs0-d1 · une demande Kraftstoff NEUVE hors planning sans motif est refusée (porte de l'app, kraftstoff:motiv_pflicht)", () => {
  it("① EIN : sans motif (absent, vide, null), la porte refuse en allemand ; rien n'entre", async () => {
    schalter("ein");
    for (const [titel, a] of Object.entries({ absent: demande(), vide: demande({ motiv: "" }), null: demande({ motiv: null }) })) {
      const m = await motif(a);
      expect(m, titel).toMatch(/^Kraftstoff-Anfrage ohne Grund: bitte einen Grund aus der Liste wählen/);
      expect(await anfragen(), titel).toEqual([]);
    }
    // un motif BLANC était déjà refusé avant (motivFehler : « Unbekannter Grund ») : il le reste
    expect(await motif(demande({ motiv: "   " }))).toBeTruthy();
    expect(await anfragen()).toEqual([]);
  });

  it("② EIN : avec un motif, ou liée à une Schicht, la demande passe", async () => {
    schalter("ein");
    expect(await motif(demande({ motiv: "materialabholung" }))).toBeNull();
    expect(await motif(demande({ besonderheit: false, schichtId: null, motiv: undefined }))).toBeNull();
    expect((await anfragen()).length).toBe(2);
  });

  it("③ EIN : un REJEU (même clientRequestId) d'une demande ancienne sans motif rend l'existant, il n'est pas jugé", async () => {
    schalter(null);
    expect(await motif(demande({ clientRequestId: "crid-alt" }))).toBeNull();     // déposée avant la bascule
    schalter("ein");
    expect(await motif(demande({ clientRequestId: "crid-alt" }))).toBeNull();     // le rejeu passe
    expect((await anfragen()).length).toBe(1);
    // mais une NOUVELLE demande sans motif, même MA, est refusée
    expect(await motif(demande({ clientRequestId: "crid-neu" }))).toMatch(/Kraftstoff-Anfrage ohne Grund/);
  });

  it("④ AUS (absent, « an », « true », « EIN ») : la demande sans motif passe, comme en prod aujourd'hui", async () => {
    for (const w of [null, "an", "true", "EIN"]) {
      for (const k of Object.keys(S.MEM)) delete S.MEM[k];
      schalter(w);
      expect(await motif(demande()), String(w)).toBeNull();
      expect((await anfragen()).length, String(w)).toBe(1);
      expect(stufeFehler(1, demande()), String(w)).toBe(stufeVorher(1, demande()));
    }
  });

  it("⑤ EIN : l'écran le dit dès l'étape ① (même message), et se tait avec un motif", () => {
    schalter("ein");
    expect(String(stufeFehler(1, demande()))).toMatch(/Kraftstoff-Anfrage ohne Grund/);
    expect(String(stufeFehler(1, demande({ motiv: "werkstatt" })))).not.toMatch(/ohne Grund/);
  });
});

/** L'étape ① d'avant (ed7fbec01e) : motivFehler, puis schrittFehler — AUS doit la rendre à l'identique. */
function stufeVorher(s, e) {
  const m = s === 1 ? motivFehler(e) : null;
  return m ? tt(m) : schrittFehler(s, e);
}
