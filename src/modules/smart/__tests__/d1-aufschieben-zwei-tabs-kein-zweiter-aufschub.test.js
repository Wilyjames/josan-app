// ============================================================
//  LOT D1 · LAUF 4 — DEUX ONGLETS REPORTENT LE MÊME DOSSIER.
//  Le rouge : le second onglet, périmé, est refusé sur la version
//  (« Das Dossier wurde inzwischen geändert » · code `version`) — mais SON
//  report restait écrit dans state:koordination.entscheidungAufschuebe, car
//  `entscheidungVertagen` passait AVANT l'écriture du dossier : la collision
//  de `sSet(DOSSIER_KEY)` relançait le geste (mitWiederholung), la relecture
//  refusait sur la version, et le report de la première passe demeurait.
//  Ce que la porte promet maintenant : refus ET aucun report de plus.
//  Le magasin est la mémoire de banc (MEM, mode démo). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

// L'AUTRE ONGLET, simulé à l'endroit exact où il se fait sentir : la
// prochaine écriture de state:dossiers trouve le magasin déjà avancé par
// lui (on y remet sa liste) et lève une collision, comme le magasin réel.
const autreOnglet = { liste: null };
vi.mock("../../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sSet: (k, v, ...r) => {
    if (k === "state:dossiers" && autreOnglet.liste) {
      echt.MEM[k] = autreOnglet.liste; autreOnglet.liste = null;
      const e = new Error("Kollision: state:dossiers (anderes Gerät)"); e.kollision = true;
      return Promise.reject(e);
    }
    return echt.sSet(k, v, ...r);
  } };
});

const { MEM, setDemo } = await import("../../../lib/storage.js");
const { _resetDemo } = await import("../../notifications/repository.js");
const { KOORD_KEY, koordinationRepository } = await import("../../koordination/repository.js");
const { entscheidungenFuer } = await import("../../../lib/entscheidungen.js");
const { DOSSIER_STAND } = await import("../../../lib/smart/dossierBestand.js");
const { dossierRepository, DOSSIER_KEY } = await import("../dossierRepository.js");

const SCHICHT = { sid: "s1-d1-erfunden", baustelle: "Flapo (erfunden)", titel: "AC23", tag: "2026-10-09" };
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
const kopie = (x) => JSON.parse(JSON.stringify(x));
const aufschuebe = () => ((MEM[KOORD_KEY] && MEM[KOORD_KEY].entscheidungAufschuebe) || []).filter((x) => x && x.id === FAKT.id);

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  MEM[DOSSIER_KEY] = [];
  autreOnglet.liste = null;
  _resetDemo();
});

describe("D1 · aufschieben : l'onglet périmé est refusé et n'écrit aucun report", () => {
  it("deux onglets, version 1 tous deux : le second est refusé sur la version, un seul report à la Koordination", async () => {
    const a = await dossierRepository.anlegen({ fakt: FAKT, profil: "master", wer: WER, rolle: "master" });
    const v1 = Number(a.dossier.version);
    const vuParB = kopie(MEM[DOSSIER_KEY]);              // l'onglet B a lu le dossier en version 1

    // Onglet A reporte au 10.10.
    const rA = await dossierRepository.aufschieben({ id: a.dossier.id, bis: "2099-10-10", grund: "Material kommt Freitag",
      wer: WER, rolle: "master", version: v1 });
    expect(rA.refus ?? null, "l'onglet A a été refusé").toBe(null);
    expect(aufschuebe().length).toBe(1);
    const chezA = kopie(MEM[DOSSIER_KEY]);

    // Onglet B, sur sa lecture d'avant, reporte au 20.10 : son écriture du
    // dossier rencontre celle de A.
    MEM[DOSSIER_KEY] = vuParB;
    autreOnglet.liste = chezA;
    const rB = await dossierRepository.aufschieben({ id: a.dossier.id, bis: "2099-10-20", grund: "Lieber später",
      wer: WER, rolle: "master", version: v1 });

    expect(rB.refus && rB.refus.code, "l'onglet B n'est pas refusé sur la version").toBe("version");
    expect(rB.refus.text).toMatch(/inzwischen geändert/);
    expect(aufschuebe().map((x) => x.bis), "le report de l'onglet refusé est resté écrit").toEqual(["2099-10-10"]);
    const d = MEM[DOSSIER_KEY].find((x) => x.id === a.dossier.id);
    expect(d.stand).toBe(DOSSIER_STAND.AUFGESCHOBEN);
    expect(d.aufschub.bis, "le dossier n'est plus celui de A").toBe("2099-10-10");
  });

  it("un seul onglet : le report passe, à la Koordination comme au dossier (rien ne change)", async () => {
    const a = await dossierRepository.anlegen({ fakt: FAKT, profil: "master", wer: WER, rolle: "master" });
    const r = await dossierRepository.aufschieben({ id: a.dossier.id, bis: "2099-10-10", grund: "Material kommt Freitag",
      wer: WER, rolle: "master", version: Number(a.dossier.version) });
    expect(r.dossier.stand).toBe(DOSSIER_STAND.AUFGESCHOBEN);
    expect(aufschuebe().map((x) => x.bis)).toEqual(["2099-10-10"]);
  });

  it("la porte des reports refuse après l'écriture du dossier : son mot est rendu, le dossier reste tel qu'il était lu", async () => {
    const a = await dossierRepository.anlegen({ fakt: FAKT, profil: "master", wer: WER, rolle: "master" });
    const avant = kopie(MEM[DOSSIER_KEY]);
    const spy = vi.spyOn(koordinationRepository, "entscheidungVertagen").mockRejectedValueOnce(new Error("Die Tür sagt nein (erfunden)"));
    try {
      const r = await dossierRepository.aufschieben({ id: a.dossier.id, bis: "2099-10-10", grund: "Material kommt Freitag",
        wer: WER, rolle: "master", version: Number(a.dossier.version) });
      expect(r.refus).toMatchObject({ code: "tuer", text: "Die Tür sagt nein (erfunden)" });
    } finally { spy.mockRestore(); }
    expect(aufschuebe()).toEqual([]);
    expect(MEM[DOSSIER_KEY]).toEqual(avant);
  });
});
