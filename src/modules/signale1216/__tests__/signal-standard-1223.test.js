// C2-STUFE4 (23.12.2026) : les délais standard vivent à UN endroit ; l'Administrator les change ; le plan des signaux (relances, escalade) ne bouge pas.
import { describe, it, expect, afterEach } from "vitest";
import { SIGNALE, signalVon } from "../signalPlan.js";
import { PLAN_KLASSE, KLASSEN, SIGNAL_FRISTEN, SIGNAL_FRISTEN_SCHALTER, WEITERE, einordnung, fristElement } from "../signalStandard.js";
import { fristName } from "../../planspiel1215/host/plan1222/regler/namen.js";
import { fristenKatalog, FRISTEN_KATALOG } from "../../zwillingRegler/leitstand/fristenWirken.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";

afterEach(() => _readFromFuerBank({}));
const F = (element, wert, einheit, mehr = {}) => ({ art: "relance", element, wert, einheit, portee: "firma", aktiv: true, ...mehr });
describe("les délais standard", () => {
  it("les 66 signaux du plan sans délai en ont un ; le plan lui-même n'est pas touché", () => {
    const ohne = SIGNALE.filter((s) => !s.frist); expect(ohne).toHaveLength(66); for (const s of ohne) expect(KLASSEN[PLAN_KLASSE[s.typ]], s.typ).toBeTruthy();
    expect(Object.keys(PLAN_KLASSE).filter((t) => signalVon(t).frist).sort()).toEqual(["ma_absage", "ma_notfall"]);   // la règle dit 2 heures et tout de suite
    expect(einordnung("fz_panne", signalVon("fz_panne"))).toMatchObject({ klasse: null, mass: { std: 4 }, standard: false });
  });
  it("la règle de COORD2, ligne par ligne", () => {
    const w = (t) => einordnung(t, signalVon(t)).wort;
    expect([w("ma_notfall"), w("ma_absage"), w("schicht_zuweisung"), w("antrag_neu"), w("nachricht"), w("tagesbericht_erinnerung"), w("ln_unterschrift_fehlt"), w("fz_tuev"), w("statistik_daten_unvollstaendig"), w("rechnung_ueberfaellig"), w("kraftstoff_freigabe")]).toEqual(["sofort", "innerhalb von 2 Stunden", "am Vortag bis 16:00 Uhr", "innerhalb von 1 Arbeitstag", "innerhalb von 1 Arbeitstag",
      "am nächsten Tag bis 10:00 Uhr", "3 Arbeitstage nach dem Einsatz", "60, 30, 14 und 7 Tage vor dem Ablauf", "innerhalb von 7 Tagen", "innerhalb von 5 Arbeitstagen", "ohne Frist, nur zur Kenntnis"]);
    expect(einordnung("etwas_neues_storniert").auskunft).toBe(true); expect(einordnung("etwas_neues").klasse).toBe("person");
  });
  it("une Frist réglée : la classe, ou un seul signal d'abord ; une valeur sans sens, éteinte ou d'une autre portée : le standard", () => {
    const l = [F("signal:person", 2, "werktage"), F("signal:person:antrag_neu", 1, "stunden"), F("signal:geld", 9, "werktage", { aktiv: false }), F("signal:ln", 1, "werktage"), F("signal:vortag", 2, "tage"), F("signal:bericht", 5, "stunden"), F("signal:absage", 4, "stunden", { portee: "profil" })];
    expect(einordnung("antrag_neu", null, l)).toMatchObject({ mass: { std: 1 }, wort: "innerhalb von 1 Stunde", standard: false }); expect(einordnung("tausch", null, l)).toMatchObject({ mass: { wt: 2 }, wort: "innerhalb von 2 Arbeitstagen" });
    expect(einordnung("ln_abgelehnt_neu", null, l).klasse).toBe("person"); expect(einordnung("ln_korrigiert", null, l)).toMatchObject({ mass: { wt: 1, abEnde: true }, wort: "1 Arbeitstag nach dem Einsatz" });
    expect(einordnung("schicht_kritisch", null, l)).toMatchObject({ mass: { vortag: 2, uhr: 16 }, wort: "2 Tage vorher bis 16:00 Uhr" });
    for (const t of ["kraftstoff_belegverlust"]) expect(einordnung(t, null, l).standard).toBe(true);
    expect(einordnung("tagesbericht_erinnerung", signalVon("tagesbericht_erinnerung"), l).standard).toBe(true); expect(einordnung("ma_absage", signalVon("ma_absage"), l).standard).toBe(true);
  });
  it("le Regler : sous la clé, une ligne par classe réglable, avec un nom ; clé AUS : le catalogue d'hier", () => {
    expect(fristenKatalog()).toBe(FRISTEN_KATALOG); _readFromFuerBank({ [SIGNAL_FRISTEN_SCHALTER]: "an" }); expect(fristenKatalog().slice(FRISTEN_KATALOG.length)).toEqual([...SIGNAL_FRISTEN]);
    expect(SIGNAL_FRISTEN.map((f) => f.element)).toEqual(["absage", "vortag", "person", "bericht", "ln", "daten", "geld"].map((k) => fristElement(k))); for (const f of SIGNAL_FRISTEN) expect(fristName(f.art, f.element), f.element).toBeTruthy();
    for (const t of Object.keys(WEITERE)) expect(fristElement(WEITERE[t].klasse, t).length).toBeLessThanOrEqual(120);   // zwilling_frist.element
  });
});
