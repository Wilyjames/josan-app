// Abschnitt 1 FA et Lf : toutes les lignes ouvertes à la saisie (20.11.2026, le propriétaire : « Rien ne doit être fermé,
// tout doit être ouvert et réglable par l'usager »). Clé projektierung:abschnitt1_offen ; AUS = l'écran d'avant.
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { FA1_FELDER, FA1_FELDER_MIT_DATUM, faAbschnitt1, faAbschnitt1Setzen } from "../faAbschnitt1.js";
import { lfAbschnitt1, lfAbschnitt1Setzen } from "../lfAbschnitt1.js";
import { SCHALTER_ABSCHNITT1_OFFEN, abschnitt1OffenAn } from "../schalter.js";
import FaAbschnitt1 from "../components/FaAbschnitt1.jsx";
import { LfAbschnitt1Formular } from "../components/LfAbschnitt1.jsx";
import { agl, ngl, rechnen } from "./szenarienFixture.js";

afterEach(() => _readFromFuerBank(null));
const AN = { "projektierung:modul": "an", [SCHALTER_ABSCHNITT1_OFFEN]: "an" };
const BETRA = { nummer: "Q12 3456 27", langsamfahrstellen: [{ kmVon: 5.3, kmBis: 6.12, vKmh: 120, gleisText: "Gleis 2", bahnhof: "Bf Musterstadt", vonDatum: "2027-02-22", bisDatum: "2027-03-01", signale: [{ signal: "Lf 1", km: 4.3 }, { signal: "Lf 2", km: 5.3 }, { signal: "Lf 3", km: 6.12 }] }] };
function faFall() {
  const r = rechnen({ gleise: [
    agl({ name: "XMS / Bf Musterstadt, Gleis 302", km: [71.44, 72.043] }),
    ngl({ nr: 1, name: "XMS / Bf Musterstadt, Gleis 303", km: [71.44, 72.043], massnahme: 1, v: 0 }),
    ngl({ nr: 2, name: "XMS / Bf Musterstadt, Gleis 101", km: [71.44, 72.043], massnahme: 2, v: 60 }),
  ] });
  return { ...r, modell: { ...r.modell, kopf: { ...r.modell.kopf, nummer: "XX1-26-00001", inKraft: { datum: "19.10.2026", uhrzeit: "00:00" }, ausserKraft: { datum: "12.12.2026", uhrzeit: "23:59" } }, abschnitte1: [{ arbeiten: "Kabelarbeiten", ort: "bahnhof", betriebsstelle: "XMS / Bf Musterstadt", gleis: "Gleis 302", kmVon: 71.44, kmBis: 72.043 }] } };
}
const lfHtml = () => renderToStaticMarkup(createElement(LfAbschnitt1Formular, { betra: BETRA, eingaben: {}, onEingaben: () => true, heute: "2026-11-20" }));
const faHtml = (f) => renderToStaticMarkup(createElement(FaAbschnitt1, { plan: f.plan, modell: f.modell, optionen: {}, setzen: () => true, heute: "2026-11-20" }));
/** Une ligne est ouverte si elle porte un champ de texte ou des boutons de choix (pas les cases en lecture). */
const offen = (html, wurzel, id) => new RegExp(`data-anker="${wurzel}-zeile-${id}"[^>]*>(?:(?!data-anker="${wurzel}-zeile-).)*?(<textarea|class="pj-fa1-wahl")`, "s").test(html);

describe("la clé projektierung:abschnitt1_offen", () => {
  it("éteinte sans carte, allumée seulement avec le module", () => {
    expect(SCHALTER_ABSCHNITT1_OFFEN).toBe("projektierung:abschnitt1_offen");
    expect(abschnitt1OffenAn()).toBe(false);
    _readFromFuerBank({ [SCHALTER_ABSCHNITT1_OFFEN]: "an" });
    expect(abschnitt1OffenAn()).toBe(false);
    _readFromFuerBank(AN);
    expect(abschnitt1OffenAn()).toBe(true);
  });
});

describe("Lf : tout est ouvert", () => {
  // Les huit valeurs que le propriétaire veut réglables selon la situation, et toutes les autres.
  const ACHT = ["dauer", "weitere", "arbeiten", "breiteLinksM", "breiteRechtsM", "beschaeftigte", "inKraft", "ausserKraft"];
  it("allumée : CHAQUE ligne se saisit directement, les points aussi, et « Angaben ändern » disparaît", () => {
    _readFromFuerBank(AN);
    const h = lfHtml();
    for (const f of FA1_FELDER_MIT_DATUM) expect(offen(h, "projektierung-lf1", f.id), f.id).toBe(true);
    for (const k of ["km", "laengeM", "dauerMin", "weg"]) expect(h, k).toMatch(new RegExp(`<input[^>]*data-anker="projektierung-lf1-punkt-0-${k}"`));
    expect(h).toContain('data-anker="projektierung-lf1-punkt-neu"');
    expect(h).not.toContain('data-anker="projektierung-lf1-aendern"');
    expect(h).toContain('data-anker="projektierung-lf1-offen-satz"');
  });
  it("éteinte : l'écran d'avant — les valeurs proposées se lisent, le bouton « Angaben ändern » est là", () => {
    const h = lfHtml();
    for (const id of ACHT) expect(offen(h, "projektierung-lf1", id), id).toBe(false);
    expect(h).not.toMatch(/<input[^>]*data-anker="projektierung-lf1-punkt-0-km"/);
    expect(h).toContain('data-anker="projektierung-lf1-aendern"');
    expect(h).not.toContain("projektierung-lf1-offen-satz");
  });
  it("chaque valeur proposée se remplace par celle de la situation (durée, longueur, 1.7, largeur, 1.2)", () => {
    let e = {};
    for (const [id, wert] of [["dauer", "22.02.2027 / 23:00 Uhr - 01.03.2027 / 05:00 Uhr"], ["weitere", "nicht zutreffend"], ["breiteLinksM", "0,50"], ["arbeiten", "Auf- und Abbau Lf-Signale"], ["beschaeftigte", "2"]]) e = lfAbschnitt1Setzen(e, id, wert, "x").eingaben;
    const a1 = lfAbschnitt1(BETRA, e);
    const w = (id) => a1.felder.find((f) => f.id === id).wert;
    expect([w("dauer"), w("weitere"), w("breiteLinksM"), w("arbeiten"), w("beschaeftigte")]).toEqual(["22.02.2027 / 23:00 Uhr - 01.03.2027 / 05:00 Uhr", "nicht zutreffend", "0,50", "Auf- und Abbau Lf-Signale", "2"]);
  });
});

describe("FA : tout est ouvert", () => {
  it("allumée : chaque ligne se saisit directement, « Angaben ändern » disparaît", () => {
    _readFromFuerBank(AN);
    const h = faHtml(faFall());
    for (const f of FA1_FELDER) expect(offen(h, "projektierung-fa1", f.id), f.id).toBe(true);
    expect(h).not.toContain('data-anker="projektierung-fa1-aendern"');
    expect(h).toContain('data-anker="projektierung-fa1-offen-satz"');
  });
  it("éteinte : l'écran d'avant", () => {
    const h = faHtml(faFall());
    for (const id of ["arbeitsgleis", "beschaeftigte", "dauer"]) expect(offen(h, "projektierung-fa1", id), id).toBe(false);
    expect(h).toContain('data-anker="projektierung-fa1-aendern"');
  });
  it("la voie de la FA, les Beschäftigte et la fin de la durée se remplacent par ceux de la situation", () => {
    const f = faFall();
    const gleis = faAbschnitt1(f.modell, f.plan).gleis;
    let e = {};
    for (const [id, wert] of [["arbeitsgleis", "Gleis 303"], ["beschaeftigte", "3"], ["dauer", "19.10.2026 / 00:00 Uhr - 16.12.2026 / 23:59 Uhr"]]) e = faAbschnitt1Setzen(e, gleis, id, wert, "x").eingaben;
    const a1 = faAbschnitt1(f.modell, f.plan, e);
    const w = (id) => a1.felder.find((x) => x.id === id).wert;
    expect([w("arbeitsgleis"), w("beschaeftigte"), w("dauer")]).toEqual(["Gleis 303", "3", "19.10.2026 / 00:00 Uhr - 16.12.2026 / 23:59 Uhr"]);
    expect(a1.geaendert).toBe(3);
  });
});

describe("sans valeurs de la maison : le document ou l'usager (20.11.2026, « c'est l'usager qui doit mettre ça, ou bien ça doit être pris du document »)", () => {
  const w = (a1, id) => a1.felder.find((f) => f.id === id).wert;
  const h = (a1, id) => a1.felder.find((f) => f.id === id).herkunft;
  const MIT_ZEIT = { ...BETRA, langsamfahrstellen: [{ ...BETRA.langsamfahrstellen[0], vonZeit: "23:00", bisZeit: "05:00" }] };
  it("Lf : la durée est la période EXACTE du document, avec ses heures ; 1.7 reste le numéro de la Betra", () => {
    const a1 = lfAbschnitt1(MIT_ZEIT, {}, { ohneVorgaben: true });
    expect([w(a1, "inKraft"), w(a1, "ausserKraft")]).toEqual(["22.02.2027 um 23:00", "01.03.2027 um 05:00"]);
    expect(w(a1, "dauer")).toBe("22.02.2027 / 23:00 Uhr - 01.03.2027 / 05:00 Uhr");
    expect([h(a1, "inKraft"), h(a1, "dauer"), h(a1, "weitere")]).toEqual(["betra", "betra", "betra"]);
    expect(w(a1, "weitere")).toBe("Q12 3456 27");
    // Sans heure au document : les dates seules, aucune heure inventée.
    expect(w(lfAbschnitt1(BETRA, {}, { ohneVorgaben: true }), "dauer")).toBe("22.02.2027 - 01.03.2027");
  });
  it("Lf : Beschäftigte, Arbeitsbreite et la longueur de chaque point restent VIDES et sont réclamés", () => {
    const a1 = lfAbschnitt1(MIT_ZEIT, {}, { ohneVorgaben: true });
    expect(w(a1, "arbeiten")).toBe("Auf-, Abbau und Wartung Lf-Signale");
    for (const id of ["beschaeftigte", "breiteLinksM", "breiteRechtsM"]) { expect(w(a1, id), id).toBe(""); expect(h(a1, id), id).toBe("eingabe"); }
    expect(a1.punkte.map((p) => p.laengeM)).toEqual(["", "", ""]);
    expect(a1.punkte.map((p) => p.km)).toEqual(["4,300", "5,300", "6,120"]);
    expect(a1.offen).toEqual(expect.arrayContaining(["beschaeftigte", "breiteLinksM", "breiteRechtsM", "punkte"]));
    // Ce que l'usager tape tient.
    let e = lfAbschnitt1Setzen({}, "arbeiten", "Auf- und Abbau Lf-Signale", "").eingaben;
    e = lfAbschnitt1Setzen(e, "beschaeftigte", "2", "").eingaben;
    const b = lfAbschnitt1(MIT_ZEIT, e, { ohneVorgaben: true });
    expect([w(b, "arbeiten"), w(b, "beschaeftigte")]).toEqual(["Auf- und Abbau Lf-Signale", "2"]);
    expect(b.offen).not.toContain("beschaeftigte");
  });
  it("Lf : sans l'option, les valeurs de la maison d'avant (un jour de chaque côté, 10 m, 3, 1,50)", () => {
    const a1 = lfAbschnitt1(MIT_ZEIT);
    expect(w(a1, "dauer")).toBe("21.02.2027 / 00:00 Uhr - 02.03.2027 / 00:00 Uhr, zu jeder Zeit im angegebenen Zeitraum");
    expect([w(a1, "beschaeftigte"), w(a1, "breiteLinksM"), a1.punkte[0].laengeM, w(a1, "arbeiten")]).toEqual(["3", "1,50", "10", "Auf-, Abbau und Wartung Lf-Signale"]);
  });
  it("FA : la durée du plan d'origine telle quelle (aucun jour ajouté), Beschäftigte et Räumzeit du plan, la voie de la FA vient du plan", () => {
    const f = faFall();
    const a1 = faAbschnitt1(f.modell, f.plan, {}, { ohneVorgaben: true });
    expect(w(a1, "dauer")).toBe("19.10.2026 / 00:00 Uhr - 12.12.2026 / 23:59 Uhr");
    expect(h(a1, "dauer")).toBe("sipla");
    // Le plan d'origine ne porte pas de Beschäftigte : le champ reste vide et réclamé.
    expect([w(a1, "beschaeftigte"), h(a1, "beschaeftigte")]).toEqual(["", "eingabe"]);
    expect(a1.offen).toContain("beschaeftigte");
    // Il les porte (1.5.1), avec sa Räumzeit : pris du document, automatiquement.
    const m2 = { ...f.modell, abschnitte1: [{ ...f.modell.abschnitte1[0], beschaeftigte: "4", raeumzeitText: "25 s" }] };
    const a2 = faAbschnitt1(m2, f.plan, {}, { ohneVorgaben: true });
    expect([w(a2, "beschaeftigte"), h(a2, "beschaeftigte"), w(a2, "raeumzeit"), h(a2, "raeumzeit")]).toEqual(["4", "sipla", "25 s", "sipla"]);
    expect(a2.offen).not.toContain("beschaeftigte");
    expect(w(faAbschnitt1(m2, f.plan), "raeumzeit")).toBe("gesperrt");
    expect([w(a1, "arbeitsgleis"), h(a1, "arbeitsgleis")]).toEqual(["Gleis 101", "sipla"]);
    // Sans l'option : + 5 jours et 6, comme avant.
    const alt = faAbschnitt1(f.modell, f.plan);
    expect([w(alt, "dauer"), w(alt, "beschaeftigte")]).toEqual(["19.10.2026 / 00:00 Uhr - 17.12.2026 / 23:59 Uhr", "6"]);
  });
  it("à l'écran, clé allumée : les champs sans valeur sont vides et dits « bitte eintragen »", () => {
    _readFromFuerBank(AN);
    const html = lfHtml();
    expect(html).toMatch(/data-anker="projektierung-lf1-zeile-beschaeftigte"[^>]*data-leer="ja"/);
    expect(html).toMatch(/Angaben fehlen noch/);
  });
});
