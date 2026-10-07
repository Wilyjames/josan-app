// ============================================================
//  WORTLAUT 454 · 08.10.2026 — LA PORTE DES DOSSIERS TIENT SES GARDES.
//
//  Le magasin est la mémoire de banc (MEM, mode démo) : aucune base, aucun
//  réseau. Ce que la porte promet, mesuré :
//   ① sans profil, rien n'est écrit, et le refus laisse sa trace ;
//   ② naître, décider, rouvrir : chaque geste a sa ligne au Verlauf, sous une
//     action nommée dans la table des libellés ;
//   ③ décider et fermer passe par la PORTE DE L'HÔTE (le registre des
//     décisions nommées de la Koordination), que la file lit ensuite ;
//   ④ reporter passe par la porte des reports de la Koordination ;
//   ⑤ le relais part par la cloche avant d'être noté ;
//   ⑥ un motif manquant est refusé à la porte même.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { KOORD_KEY } from "../../koordination/repository.js";
import { entscheidungenFuer } from "../../../lib/entscheidungen.js";
import { DOSSIER_AKTION, DOSSIER_STAND } from "../../../lib/smart/dossierBestand.js";
import { dossierRepository, DOSSIER_KEY, DOSSIER_DOMAENE, DOSSIER_RECHT_TEXT } from "../dossierRepository.js";

const SCHICHT = { sid: "s1-tor-erfunden", baustelle: "Flapo (erfunden)", titel: "AC23", tag: "2026-10-09" };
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

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  MEM[DOSSIER_KEY] = [];
  _resetDemo();
});

const anlegen = () => dossierRepository.anlegen({ fakt: FAKT, profil: "master", wer: WER, rolle: "master" });

describe("① le droit se juge avant d'écrire", () => {
  it("sans profil : refus nommé, rien d'écrit, une trace « zugriff_verweigert »", async () => {
    const r = await dossierRepository.anlegen({ fakt: FAKT, wer: WER });
    expect(r.refus).toMatchObject({ code: "kein_recht", text: DOSSIER_RECHT_TEXT });
    expect(MEM[DOSSIER_KEY]).toEqual([]);
    const spur = (await verlaufListe(DOSSIER_DOMAENE)).find((e) => e.aktion === "zugriff_verweigert");
    expect(spur && spur.details.porte).toBe("dossierRepository.anlegen");
  });
});

describe("② chaque geste a sa ligne au Verlauf, nommée", () => {
  it("naître puis décider : deux lignes, deux actions de la table des libellés", async () => {
    const a = await anlegen();
    expect(a.neu).toBe(true);
    const r = await dossierRepository.entscheiden({ id: a.dossier.id, text: "Material direkt geliefert",
      wer: WER, rolle: "master", version: a.dossier.version });
    expect(r.refus).toBeUndefined();
    const aktionen = (await verlaufListe(DOSSIER_DOMAENE)).map((e) => e.aktion);
    expect(aktionen).toEqual(expect.arrayContaining([DOSSIER_AKTION.ANGELEGT, DOSSIER_AKTION.ENTSCHIEDEN]));
    for (const code of Object.values(DOSSIER_AKTION)) expect(AKTION_LABEL[code], code).toBeTruthy();
  });

  it("rouvrir ouvre la porte de retour de la Koordination, et la ligne le dit", async () => {
    const a = await anlegen();
    await dossierRepository.entscheiden({ id: a.dossier.id, text: "Erledigt", wer: WER, rolle: "master" });
    const r = await dossierRepository.wiederOeffnen({ id: a.dossier.id, grund: "Doch nicht", wer: WER, rolle: "master" });
    expect(r.dossier.stand).toBe(DOSSIER_STAND.OFFEN);
    expect((MEM[KOORD_KEY].entscheidungen || []).some((x) => x.id === FAKT.id), "la décision est retirée du registre").toBe(false);
  });
});

describe("③ décider passe par le registre des décisions nommées", () => {
  it("le fait est au registre de la Koordination, avec ses mots et sa main ; la file ne le produit plus", async () => {
    const a = await anlegen();
    await dossierRepository.entscheiden({ id: a.dossier.id, text: "Material direkt geliefert", wer: WER, rolle: "master" });
    const akte = (MEM[KOORD_KEY].entscheidungen || []).find((x) => x.id === FAKT.id);
    expect(akte).toMatchObject({ grund: "Material direkt geliefert", wer: WER });
    const danach = entscheidungenFuer("master", { ...WELT, akten: MEM[KOORD_KEY].entscheidungen });
    expect(danach.some((e) => e.id === FAKT.id)).toBe(false);
    const d = MEM[DOSSIER_KEY][0];
    expect(d.stand).toBe(DOSSIER_STAND.ERLEDIGT);
    expect(d.abschluss).toMatchObject({ art: "entscheidung", wer: WER, text: "Material direkt geliefert" });
  });

  it("une version périmée ne touche ni le dossier ni le registre", async () => {
    const a = await anlegen();
    const r = await dossierRepository.entscheiden({ id: a.dossier.id, text: "x", wer: WER, rolle: "master", version: 99 });
    expect(r.refus.code).toBe("version");
    expect((MEM[KOORD_KEY] && MEM[KOORD_KEY].entscheidungen) || []).toEqual([]);
  });
});

describe("④ reporter passe par la porte des reports", () => {
  it("la Vertagung est au registre de la Koordination, le dossier est aufgeschoben", async () => {
    const a = await anlegen();
    const r = await dossierRepository.aufschieben({ id: a.dossier.id, bis: "2099-01-01T06:00:00.000Z",
      grund: "Rückruf abwarten", wer: WER, rolle: "master" });
    expect(r.dossier.stand).toBe(DOSSIER_STAND.AUFGESCHOBEN);
    const v = (MEM[KOORD_KEY].entscheidungAufschuebe || []).find((x) => x.id === FAKT.id);
    expect(v).toMatchObject({ art: "vertagt", bis: "2099-01-01T06:00:00.000Z", grund: "Rückruf abwarten" });
  });
});

describe("⑤ le relais part par la cloche, puis il est noté", () => {
  it("la Materialwirtschaft reçoit la cloche, qui ouvre le dossier", async () => {
    const a = await anlegen();
    const r = await dossierRepository.weitergeben({ id: a.dossier.id, an: "material", wer: WER, rolle: "master" });
    expect(r.dossier.weitergegebenAn).toEqual(["material"]);
    const glocken = await notificationsRepository.list({ art: "dispo", drole: "material" });
    const g = glocken.find((n) => n.typ === "dossier_weitergegeben");
    expect(g && g.ziel).toMatchObject({ view: "lage", dossierId: a.dossier.id });
  });
});

describe("⑥ un motif manquant est refusé à la porte", () => {
  it("aufschieben et wieder öffnen sans motif : rien n'est écrit", async () => {
    const a = await anlegen();
    expect((await dossierRepository.aufschieben({ id: a.dossier.id, bis: "2099-01-01", grund: " ", wer: WER, rolle: "master" })).refus.code).toBe("grund_fehlt");
    expect((await dossierRepository.wiederOeffnen({ id: a.dossier.id, grund: "", wer: WER, rolle: "master" })).refus.code).toBe("grund_fehlt");
    expect(MEM[DOSSIER_KEY][0].version).toBe(1);
  });

  it("les refus de la porte ont leurs cinq langues", async () => {
    const auto = (await import("../../../i18n.auto.js")).default;
    for (const l of ["fr", "en", "tr", "pl", "ro"]) expect(auto[l][DOSSIER_RECHT_TEXT], l).toBeTruthy();
  });
});
