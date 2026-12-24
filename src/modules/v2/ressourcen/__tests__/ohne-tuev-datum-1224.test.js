// Un véhicule sans date de TÜV n'est plus proposé (clé fix:fahrzeug_ohne_tuev_datum_1224, livrée AUS). Données inventées, vraie règle de l'app.
import { describe, it, expect, afterEach } from "vitest";
import { anschlussLesen } from "../../anschluss/lesen.js";
import { fahrzeugEignung, fahrzeugePruefen } from "../fahrzeug.js";
import { OHNE_TUEV_DATUM_SCHALTER, OHNE_TUEV_DATUM_TEXT } from "../ohneTuevDatum1224.js";
import { berlinMinuten } from "../../kern/zeit.js";
import { fahrzeugNutzungssperre, fuehrerscheinStatus } from "../../../fuhrpark/logic.js";
import { fahrzeugVorschlaege } from "../../../fuhrpark/planBedarf.js";
import { sitzplaetze } from "../../../fahrgemeinschaft/logic.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

const AN = { [OHNE_TUEV_DATUM_SCHALTER]: "an" }, karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const wagen = (id, tuevBis, o = {}) => ({ id, kennzeichen: `XX-${id}`, status: "verfuegbar", sitze: 5, tuevBis, ...o });
const welt = (fahrzeuge) => anschlussLesen({ weeks: [], fuhrpark: { fahrzeuge, zuordnungen: [] } }, { von: "2026-12-21", bis: "2026-12-27", werkzeuge: { fahrzeugNutzungssperre, fuehrerscheinStatus, sitzplaetze } }).welt.fahrzeug;
const segment = { von: berlinMinuten("2026-12-22", "06:00"), bis: berlinMinuten("2026-12-22", "14:00") };
const bedarf = (o = {}) => ({ engagementId: "E", baustelle: "A", segment, personen: 1, fahrer: [{ personId: "p", fuehrerschein: "gueltig" }], personIds: ["p"], geschuetzt: false, ...o });
const ohne = () => welt([wagen("1", null)]).fahrzeuge[0];

describe("véhicule sans date de TÜV", () => {
  it("clé éteinte, absente ou illisible : comme avant, à l'octet", () => {
    const l = [{}, { [OHNE_TUEV_DATUM_SCHALTER]: "aus" }, null].map((k) => { karte(k); return welt([wagen("1", null), wagen("2", "2027-05-01")]); });
    for (const F of l) { expect(F).toEqual(l[0]); expect(F.fahrzeuge[0].eigenschaften).not.toHaveProperty("ohneTuevDatum"); expect(fahrzeugEignung(F.fahrzeuge[0], bedarf()).ok).toBe(true); }
  });
  it("allumée : pas donné à une équipe qui ne l'a pas, avec le motif ; un TÜV valable passe ; une date vide compte comme absente", () => {
    karte(AN); const F = welt([wagen("1", null), wagen("2", "2027-05-01"), wagen("3", "  ")]);
    expect(F.fahrzeuge.map((f) => fahrzeugEignung(f, bedarf()).ok)).toEqual([false, true, false]);
    expect(fahrzeugEignung(F.fahrzeuge[0], bedarf()).gruende).toMatchObject([{ code: "FZ_OHNE_TUEV_DATUM", text: `XX-1: ${OHNE_TUEV_DATUM_TEXT}` }]);
    expect(fahrzeugePruefen({ bedarfe: [bedarf()], fahrzeuge: F.fahrzeuge, belegt: [] }).zuteilungen.map((z) => z.ressourceId)).toEqual(["2"]);
  });
  it("allumée : l'équipe qui le conduit déjà le garde — par la personne, par la Schicht, ou par la remise", () => {
    karte(AN); const f = ohne(), b = { ressourceId: "1", segment };
    expect(fahrzeugEignung(f, bedarf(), { belegt: [{ ...b, personId: "p", engagementId: "X" }] }).ok).toBe(true);
    expect(fahrzeugEignung(f, bedarf({ personIds: undefined }), { belegt: [{ ...b, engagementId: "E" }] }).ok).toBe(true);
    expect(fahrzeugEignung(f, bedarf({ eigeneFz: new Set(["1"]) })).ok).toBe(true);
    expect(fahrzeugEignung(f, bedarf(), { belegt: [{ ...b, personId: "q", engagementId: "X" }] }).ok).toBe(false);
  });
  it("Fuhrpark « Bedarf » : plus dans les propositions, sauf pour qui le conduit", () => {
    const l = [wagen("1", null, { mitarbeiterId: "" }), wagen("2", "2027-05-01")], frage = (o = {}, f = l) => fahrzeugVorschlaege({ bedarf: { von: "2026-12-22", bis: "2026-12-22", maId: "p", plaetzeNoetig: 1, ...o }, fahrzeuge: f }).map((v) => v.fahrzeugId).sort();
    karte({}); expect(frage()).toEqual(["1", "2"]); karte(AN); expect(frage()).toEqual(["2"]);
    expect(frage({}, [wagen("1", null, { mitarbeiterId: "p" }), l[1]])).toEqual(["1", "2"]);
  });
});
