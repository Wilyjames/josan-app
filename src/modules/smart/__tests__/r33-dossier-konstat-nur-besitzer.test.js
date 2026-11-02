// ============================================================
//  R3.3 · PERF P2 (27.10.2026, décision de coordination « i ») — LE CONSTAT
//  D'UN DOSSIER NE S'ÉCRIT QUE DANS LA SESSION DE SON PROFIL.
//  Avant : chaque Disposition qui regardait un dossier (sa file, son temps)
//  pouvait écrire `state:dossiers` et une ligne au journal. Maintenant :
//   ① une autre rôle voit le dossier → 0 écriture, 0 ligne ; son écran
//     montre le constat (dossierAnzeige), version du magasin intacte ;
//   ② le propriétaire sans transition → 0 ;
//   ③ le propriétaire avec transition (report échu) → 1 écriture + la ligne
//     « dossier_aufschub_abgelaufen » ; recharger → 0 ;
//   ④ un dossier sans profil (ancien) : comme avant, qui le voit le constate.
//  Le magasin est la mémoire de banc (MEM, mode démo). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const zaehler = { dossiers: 0 };
vi.mock("../../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sSet: (k, v, ...r) => { if (k === "state:dossiers") zaehler.dossiers += 1; return echt.sSet(k, v, ...r); } };
});

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { verlaufListe } = await import("../../../lib/verlauf.js");
const { _resetDemo } = await import("../../notifications/repository.js");
const { entscheidungenFuer } = await import("../../../lib/entscheidungen.js");
const { DOSSIER_STAND, dossierAnzeige } = await import("../../../lib/smart/dossierBestand.js");
const { dossierRepository, DOSSIER_KEY, DOSSIER_DOMAENE } = await import("../dossierRepository.js");

const SCHICHT = { sid: "s1-r33-erfunden", baustelle: "Flapo (erfunden)", titel: "AC23", tag: "2026-10-09" };
const WELT = {
  jetzt: "2026-10-08T08:00:00.000Z",
  problemSchichten: [], lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [],
  kraftstoffOffen: 0, belegeFehlen: 0, maNichtPlanbar: 0, todosUeberfaellig: 0,
  einweisungFehlt: [], kontrolleOffen: [], abwesenheitOffen: 0,
  materialNichtBereit: [SCHICHT], unterkunftFehlt: [], fahrtNachPlanaenderung: [],
  lohnIstAbweichung: [], fahrzeugTuevLaeuftAb: [], fuehrerscheinLaeuftAb: [],
  materialRueckgabeUeberfaellig: [], monatNichtAbschliessbar: [],
  berichtKritisch: [], todosBlockiert: [], lohnAbrechnungUngesehen: [],
};
const FAKT = entscheidungenFuer("master", WELT).find((e) => !e.nichtGemessen && e.sid === SCHICHT.sid);
const WER = "Disposition (erfunden)";
const VOR = "2026-10-08T08:00:00.000Z";
const NACH = "2026-10-12T08:00:00.000Z";
const zeilen = async () => (await verlaufListe(DOSSIER_DOMAENE)).filter((e) => e && e.aktion === "dossier_aufschub_abgelaufen").length;
const liste = () => MEM[DOSSIER_KEY];

let dossierId;
beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  MEM[DOSSIER_KEY] = [];
  _resetDemo();
  const a = await dossierRepository.anlegen({ fakt: FAKT, profil: "master", wer: WER, rolle: "master", jetzt: "2026-10-07T08:00:00.000Z" });
  dossierId = a.dossier.id;
  const r = await dossierRepository.aufschieben({ id: dossierId, bis: "2026-10-10", grund: "Material kommt Freitag", wer: WER, rolle: "master", jetzt: "2026-10-07T09:00:00.000Z" });
  expect(r.refus).toBeUndefined();
  expect(liste()[0].stand).toBe(DOSSIER_STAND.AUFGESCHOBEN);
  zaehler.dossiers = 0;
});

describe("R3.3 P2 · le constat d'un dossier, seulement chez son profil", () => {
  it("① une autre rôle le voit (report échu) : 0 écriture, 0 ligne ; l'écran montre le constat", async () => {
    const z0 = await zeilen();
    const r = await dossierRepository.abgleichen({ welt: WELT, profil: "einsatzleiter", jetzt: NACH });
    expect(r.geaendert).toBe(false);
    expect(zaehler.dossiers).toBe(0);
    expect(await zeilen()).toBe(z0);
    const gespeichert = liste()[0];
    const sicht = dossierAnzeige(liste(), { welt: WELT, profil: "einsatzleiter", jetzt: NACH })[0];
    expect(sicht.stand, "l'écran voit le dossier revenu").toBe(DOSSIER_STAND.OFFEN);
    expect(sicht.version, "la version reste celle du magasin (CAS des gestes)").toBe(gespeichert.version);
    expect(gespeichert.stand).toBe(DOSSIER_STAND.AUFGESCHOBEN);
  });

  it("② le propriétaire, sans transition : 0", async () => {
    const z0 = await zeilen();
    await dossierRepository.abgleichen({ welt: WELT, profil: "master", jetzt: VOR });
    expect(zaehler.dossiers).toBe(0);
    expect(await zeilen()).toBe(z0);
  });

  it("③ le propriétaire, report échu : 1 écriture + la ligne ; recharger : 0", async () => {
    const z0 = await zeilen();
    const r = await dossierRepository.abgleichen({ welt: WELT, profil: "master", jetzt: NACH });
    expect(r.geaendert).toBe(true);
    expect(zaehler.dossiers).toBe(1);
    expect(await zeilen()).toBe(z0 + 1);
    expect(liste()[0].stand).toBe(DOSSIER_STAND.OFFEN);
    zaehler.dossiers = 0;
    await dossierRepository.abgleichen({ welt: WELT, profil: "master", jetzt: NACH });
    expect(zaehler.dossiers).toBe(0);
    expect(await zeilen()).toBe(z0 + 1);
  });

  it("④ un dossier sans profil (ancien) : qui le voit le constate, comme avant", async () => {
    MEM[DOSSIER_KEY] = liste().map((d) => ({ ...d, profil: null }));
    zaehler.dossiers = 0;
    await dossierRepository.abgleichen({ welt: WELT, profil: "einsatzleiter", jetzt: NACH });
    expect(zaehler.dossiers).toBe(1);
  });
});
