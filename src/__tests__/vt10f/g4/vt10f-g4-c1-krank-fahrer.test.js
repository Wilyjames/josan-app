// ============================================================
//  VT10F · G4 · CHAÎNE C1 — KRANK FAHRER (§4 du CONTRAT)
//
//  « Krank → Abwesenheit → Plan → Ersatz → FG → Fahrzeug → Fuel →
//    Durchführung → LN → Lohn → Statistik (aucune ancienne Zuordnung
//    Fahrer/Fuel active). »
//
//  T02 (FR, Fahrer) est l'homme de cette chaîne (cahier §2). Krank →
//  Abwesenheit → Plan → Ersatz appartiennent à d'autres groupes (modules 3,
//  1, 5) ; ce banc exerce la PART DE G4 : à partir du fait « T02 ne roule
//  pas aujourd'hui », la Fahrgemeinschaft, le Fuhrpark et le Kraftstoff
//  doivent réagir visiblement (T5-Regel), et surtout, à la fin de la
//  chaîne, PLUS AUCUNE Zuordnung Fahrer/Fuel active ne doit pointer sur
//  T02 pour ce jour-là — exactement le critère nommé par le §4.
//
//  NOTE D'ADAPTATION (10.09, étape 1) : voir vt10f-g4-fuhrpark.test.js.
// ============================================================
import "../../_kasten-ohne-paie/alle.js";   // K-WELT-OHNE-PAIE : monde sans module de paie (doit rester le PREMIER import)
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { verlaufListe } from "../../../lib/verlauf.js";
import { fuhrparkRepository } from "../../../modules/fuhrpark/repository.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { fahrgemeinschaftRepository } from "../../../modules/fahrgemeinschaft/repository.js";
import { alsAkteur, DATENSATZ } from "../welt/welt.js";
import { weltAufbauenG4 } from "./_weltAufbauen.js";

const AKT_FUHRPARK = { name: "VT10F-G4-C1 Fuhrpark-Manager", drole: "fuhrpark" };
const AKT_EINSATZ = { name: "VT10F-G4-C1 Einsatzleitung", drole: "einsatzleiter" };
const AKT_KRAFTSTOFF = { name: "VT10F-G4-C1 Kraftstoff-Manager", drole: "kraftstoff" };

const t02 = () => (DATENSATZ.mitarbeiter || [])
  .find((m) => m && (m.testRolle === "T02" || m.rolle === "T02" || m.code === "T02"
    || /t02/i.test(m.id))) || { id: "t02", name: "VT10F-T02" };
/** L'Ersatz — un second homme du monde, sinon une fixture propre. */
const ersatz = () => (DATENSATZ.mitarbeiter || []).find((m) => m && m.id !== t02().id)
  || { id: "vt10f-g4-c1-ersatz", name: "VT10F-G4-C1 Ersatz" };

const DATUM = "2026-10-01";
const BAUSTELLE = "VT10F-G4-C1-Baustelle";

let FZ = null;

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 25, 8, 0, 0), toFake: ["Date"] });
  await weltAufbauenG4();
  await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.fuehrerscheinSetzen(t02().id, {
    nummer: "VT10F-C1-FS-T02", klasse: "B", gueltigBis: "2027-12-31", geprueftVon: AKT_FUHRPARK.name,
  }));
  await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.fuehrerscheinSetzen(ersatz().id, {
    nummer: "VT10F-C1-FS-Ersatz", klasse: "B", gueltigBis: "2027-12-31", geprueftVon: AKT_FUHRPARK.name,
  }));
  FZ = await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.speichern({
    kennzeichen: "VT10F-G4-C1", typ: "auto", verbrauch: 7.2, tuevBis: "2027-06-30", status: "verfuegbar",
  }));
}, 120000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① AVANT — T02 conduit, une Fahrgemeinschaft roule, une Anfrage est ouverte.
// ============================================================
describe("① C1 · avant Krank — T02 tient le véhicule, la FG et le Fuel", () => {
  let fahrtId = null;
  let anfrageId = null;

  it("le monde tenait T02 comme Fahrer avant l'incident", async () => {
    await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.zuordnen({
      fahrzeugId: FZ.id, grund: "VT10F: zweites Fahrzeug der Bank (R33, Entscheid 27.10)", mitarbeiterId: t02().id, mitarbeiterName: t02().name, akteur: AKT_FUHRPARK.name,
    }));
    const f = await alsAkteur(AKT_EINSATZ, () => fahrgemeinschaftRepository.anlegen({
      datum: DATUM, baustelle: BAUSTELLE, abfahrtOrt: "VT10F-G4-C1 Betrieb",
      abfahrtZeit: "06:15", fahrzeugId: FZ.id, fahrerId: t02().id, fahrerName: t02().name, plaetze: 2,
    }, AKT_EINSATZ.name));
    fahrtId = f.id;
    const a = await alsAkteur(t02(), () => kraftstoffRepository.einreichen({
      maId: t02().id, maName: t02().name, name: t02().name,
      betragVorschlag: 30, schichtId: null, besonderheit: true,
    }));
    anfrageId = a.id;
    const S = await fuhrparkRepository.uebersicht();
    expect(S.fahrzeuge.find((f2) => f2.id === FZ.id).mitarbeiterId).toBe(t02().id);
    const fgs = await fahrgemeinschaftRepository.liste();
    expect(fgs.find((x) => x.id === fahrtId).fahrerId).toBe(t02().id);
    const leit = await kraftstoffRepository.leitstand();
    expect(leit.anfragen.find((x) => x.id === anfrageId).status).toBe("eingereicht");
  });

  // ============================================================
  //  ② KRANK → EFFET — T02 devient indisponible : la part de G4 réagit.
  //  (Krank/Abwesenheit/Plan appartiennent à d'autres groupes — ce banc
  //  reprend la chaîne exactement là où le Fuhrpark/Fahrgemeinschaft/
  //  Kraftstoff en sont saisis.)
  // ============================================================
  describe("② C1 · Krank → FG → Fahrzeug → Fuel — la part de G4 réagit visiblement", () => {
    it("fahrerAusgefallen coupe le lien Fahrgemeinschaft du jour", async () => {
      const r = await alsAkteur(AKT_EINSATZ, () => fahrgemeinschaftRepository.fahrerAusgefallen(
        t02().id, DATUM, { grund: "VT10F-G4-C1 Krank", akteur: AKT_EINSATZ.name }));
      expect(r.fahrten).toBe(1);
      const fgs = await fahrgemeinschaftRepository.liste();
      const f = fgs.find((x) => x.id === fahrtId);
      expect(f.fahrerId).toBeNull();
      expect(f.fahrerFehlt).toBe(true);
    });

    it("le Fuhrpark ré-assigne le véhicule à l'Ersatz — l'ancienne Zuordnung se ferme", async () => {
      const S0 = await fuhrparkRepository.uebersicht();
      const offenAvant = S0.zuordnungen.find((z) => z.fahrzeugId === FZ.id && !z.bis);
      expect(offenAvant.mitarbeiterId, "avant l'Ersatz, T02 tenait encore le véhicule").toBe(t02().id);
      await alsAkteur(AKT_FUHRPARK, () => fuhrparkRepository.zuordnen({
        fahrzeugId: FZ.id, grund: "VT10F: zweites Fahrzeug der Bank (R33, Entscheid 27.10)", mitarbeiterId: ersatz().id, mitarbeiterName: ersatz().name,
        akteur: AKT_FUHRPARK.name, erwartetMaId: t02().id,
      }));
      const S = await fuhrparkRepository.uebersicht();
      expect(S.fahrzeuge.find((f) => f.id === FZ.id).mitarbeiterId).toBe(ersatz().id);
      // §4, T5 : AUCUNE ancienne Zuordnung Fahrer active pour T02 sur ce véhicule.
      expect(S.zuordnungen.some((z) => z.fahrzeugId === FZ.id && !z.bis && z.mitarbeiterId === t02().id),
        "aucune ancienne Zuordnung Fahrer active").toBe(false);
      const offen = S.zuordnungen.find((z) => z.fahrzeugId === FZ.id && !z.bis);
      expect(offen.mitarbeiterId).toBe(ersatz().id);
    });

    it("la Fahrgemeinschaft reprend avec l'Ersatz comme conducteur", async () => {
      // `aendern` ne remet PAS `fahrerFehlt`/`fahrerFehltGrund` à zéro tout
      // seul quand on lui donne un nouveau `fahrerId` (voir le BEFUND juste
      // après) : l'appelant les efface lui-même, comme le ferait l'écran.
      await alsAkteur(AKT_EINSATZ, () => fahrgemeinschaftRepository.aendern(fahrtId, {
        fahrerId: ersatz().id, fahrerName: ersatz().name, fahrzeugId: FZ.id,
        fahrerFehlt: false, fahrerFehltGrund: null,
      }, AKT_EINSATZ.name));
      const fgs = await fahrgemeinschaftRepository.liste();
      const f = fgs.find((x) => x.id === fahrtId);
      expect(f.fahrerId).toBe(ersatz().id);
      expect(f.fahrerFehlt).toBeFalsy();
    });

    // ============================================================
    //  BEFUND — `aendern` ne démord pas `fahrerFehlt` tout seul.
    //
    //  §4, T5 : une Fahrt réassignée à un Ersatz ne doit plus porter AUCUNE
    //  trace d'une ancienne Zuordnung défaillante. Or `aendern`
    //  (fahrgemeinschaft/repository.js, `const neu = {...f, ...patch, id:f.id,
    //  mitfahrer:f.mitfahrer}`) ne fait qu'un MERGE superficiel : donner un
    //  nouveau `fahrerId` dans `patch` ne touche ni `fahrerFehlt` ni
    //  `fahrerFehltGrund` — contrairement à `fahrerZurueck`, qui les efface
    //  explicitement pour SON cas (le même conducteur revient). Un appelant
    //  qui oublie de les effacer laisse donc une Fahrt avec un conducteur
    //  VALIDE et le drapeau « conducteur manquant » toujours levé — état
    //  contradictoire, exactement ce que le §4 interdit.
    // ============================================================
    it("BEFUND VT10F-G4-003 — aendern DEVRAIT effacer fahrerFehlt quand un nouveau fahrerId arrive", async () => {
      const f2 = await alsAkteur(AKT_EINSATZ, () => fahrgemeinschaftRepository.anlegen({
        datum: "2026-10-03", baustelle: BAUSTELLE, abfahrtOrt: "VT10F-G4-C1-BEFUND",
        abfahrtZeit: "06:00", fahrerId: t02().id, fahrerName: t02().name, plaetze: 1,
      }, AKT_EINSATZ.name));
      await alsAkteur(AKT_EINSATZ, () => fahrgemeinschaftRepository.fahrerAusgefallen(
        t02().id, "2026-10-03", { grund: "VT10F-G4-C1-BEFUND Krank", akteur: AKT_EINSATZ.name }));
      // SANS effacer `fahrerFehlt` explicitement — le geste nu de l'écran.
      const reassigne = await alsAkteur(AKT_EINSATZ, () => fahrgemeinschaftRepository.aendern(f2.id, {
        fahrerId: ersatz().id, fahrerName: ersatz().name,
      }, AKT_EINSATZ.name));
      expect(reassigne.fahrerId, "l'Ersatz est bien le nouveau conducteur").toBe(ersatz().id);
      expect(reassigne.fahrerFehlt, "attendu : plus aucune trace de la défaillance une fois réassigné").toBeFalsy();
    });

    it("l'ancienne Anfrage Fuel de T02 ne reste PAS « active » sans motif — elle se referme", async () => {
      // §4, T5 : aucune ancienne Zuordnung Fuel active. L'Anfrage ouverte par
      // T02 pour CETTE Schicht n'a plus lieu d'être — le Kraftstoff-Manager
      // la referme avec un motif daté, plutôt que de la laisser trainer.
      await alsAkteur(AKT_KRAFTSTOFF, () => kraftstoffRepository.ablehnen({
        anfrageId, grund: "VT10F-G4-C1 Fahrer ausgefallen — Ersatz stellt neue Anfrage",
        bearbeiter: AKT_KRAFTSTOFF.name,
      }));
      const leit = await kraftstoffRepository.leitstand();
      expect(leit.anfragen.find((x) => x.id === anfrageId).status).toBe("abgelehnt");

      const neu = await alsAkteur(ersatz(), () => kraftstoffRepository.einreichen({
        maId: ersatz().id, maName: ersatz().name, name: ersatz().name,
        betragVorschlag: 30, schichtId: null, besonderheit: true,
      }));
      const leit2 = await kraftstoffRepository.leitstand();
      expect(leit2.anfragen.find((x) => x.id === neu.id).status).toBe("eingereicht");
      expect(leit2.anfragen.find((x) => x.id === neu.id).maId).toBe(ersatz().id);

      const verlaufFp = await verlaufListe("fuhrpark");
      const verlaufFg = await verlaufListe("fahrgemeinschaft");
      const verlaufKs = await verlaufListe("kraftstoff");
      expect(verlaufFp.some((e) => e.aktion === "zuordnung_angelegt" && e.ref === FZ.id)).toBe(true);
      expect(verlaufFg.some((e) => e.aktion === "fahrer_entfallen" && e.ref === fahrtId)).toBe(true);
      expect(verlaufKs.some((e) => e.aktion === "anfrage_abgelehnt" && e.ref === anfrageId)).toBe(true);
    });
  });
});
