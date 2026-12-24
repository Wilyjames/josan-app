// 24.12.2026 — mois payé puis rouvert : « Export für DATEV » et « Auszahlung » restent faits, mais le disent. Sans avis seulement après un export plus récent
//  que la nouvelle clôture. Aucun montant ne change. Personnes et montants inventés.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { lohnKette, monatDran } from "../kette.js";
import { ohneBetraege } from "../ohneBetraege.js";
import { auszahlungenLesen } from "../../auszahlung1224.js";
import { LohnZeile } from "../../../zwillingNeu/ablaeufe/LohnMonat.jsx";

const M = "2026-11", VOR = "Vor dem Wiederöffnen gemacht, nach dem Schließen neu prüfen", NACH = "Der Monat wurde wieder geöffnet, nach dem Schließen neu prüfen";
const T = { export: "2026-12-10T08:00:00.000Z", zahlung: "2026-12-11T09:00:00.123456+00:00", auf: "2026-12-12T10:00:00.000Z", zwischen: "2026-12-12T11:00:00.000Z", zu: "2026-12-12T12:00:00.000Z", danach: "2026-12-13T08:00:00.000Z" };
const OFFEN = { [M]: { monat: M, status: "offen", geschlossenAm: null, wiedergeoeffnetAm: T.auf } }, ZU = { [M]: { monat: M, status: "geschlossen", geschlossenAm: T.zu, wiedergeoeffnetAm: T.auf } };
const datev = (ts, x = {}) => ({ monat: M, typ: "DATEV", status: "aktuell", ts, ...x }), zahlung = (n, ts = T.zahlung) => ({ monat: M, person: `m${n}`, bezahltAm: "2026-12-11", von: "Admin Erfunden", ts, zurueck: null });
const P = [1, 2], zeile = (n) => ({ name: `Muster ${n}`, maId: `m${n}`, brutto: 100 * n, auszahlung: 90 * n });
const welt = (x = {}) => ({ darf: true, jePerson: true, monat: M, sd: { mitarbeiter: P.map((n) => ({ id: `m${n}`, name: `Muster ${n}` })) }, abschluss: OFFEN, antraege: [], vorschussBeantragt: [], zeilen: [], kraftstoffOffen: [], fuhrparkOffen: [], azk: [], klaerungen: [],
  freigaben: Object.fromEntries(P.map((n) => [`${M}|m${n}`, { status: "freigegeben", brutto: 100 * n }])), exporte: [datev(T.export)], auszahlungen: P.map((n) => zahlung(n)), abrechnungen: P.map((n) => ({ maId: `m${n}`, monat: M })),
  res: { rows: P.map(zeile) }, blocker: { gesamt: 0, ohneSatz: 0, anomalienHoch: 0, namen: [] }, offen: { bestaetigung: [], istOffen: [], istFehlt: [] }, pruefung: { punkte: [] }, ...x });
const kette = (x, heute = "2026-12-20") => lohnKette(welt(x), { monat: M, heute, profil: "master" }), s = (x, id) => kette(x).schritte.find((v) => v.id === id);

describe("Lohn-Kette, Monat wieder geöffnet", () => {
  it("rouvert : l'Abschluss hängt ; Export et Auszahlung restent Fertig, avec l'avis", () => {
    expect(s({}, "abschluss").stand).toBe("haengt");
    for (const id of ["datev", "auszahlung"]) expect(s({}, id), id).toMatchObject({ stand: "fertig", wort: "Fertig", zahl: 0, grund: [VOR] });
  });
  it("refermé, sans nouvel export : l'avis reste, et la ligne ne dit pas « alles erledigt »", () => {
    for (const id of ["datev", "auszahlung"]) expect(s({ abschluss: ZU }, id), id).toMatchObject({ stand: "fertig", grund: [VOR] });
    const k = kette({ abschluss: ZU }); expect(k).toMatchObject({ fertig: true, neuPruefen: ["Export für DATEV", "Auszahlung"] });
    const h = renderToStaticMarkup(<LohnZeile z={{ kette: k }} onOeffnen={() => {}} />); expect(h).toContain("neu prüfen: Export für DATEV, Auszahlung"); expect(h).not.toContain("alles erledigt"); expect(h).toContain('data-ton="gelb"');
  });
  it("un export plus récent que la nouvelle clôture : plus d'avis, aux deux étapes", () => {
    const x = { abschluss: ZU, exporte: [datev(T.export, { status: "archiviert" }), datev(T.danach)] };
    for (const id of ["datev", "auszahlung"]) expect(s(x, id), id).toMatchObject({ stand: "fertig", grund: [] }); expect(kette(x).neuPruefen).toEqual([]);
    expect(renderToStaticMarkup(<LohnZeile z={{ kette: kette(x) }} onOeffnen={() => {}} />)).toContain("alles erledigt");
  });
  it("un export fait pendant que le mois était rouvert ne suffit pas, et l'avis ne dit pas « avant » ; date inconnue : pareil", () => {
    for (const abschluss of [OFFEN, ZU]) for (const ts of [T.zwischen, undefined]) expect(s({ abschluss, exporte: [datev(ts)] }, "datev").grund).toEqual([NACH]);
  });
  it("Auszahlung bestätigt après la nouvelle clôture : pas d'avis chez elle, l'export garde le sien ; une seule d'avant suffit pour l'avis", () => {
    const x = { abschluss: ZU, auszahlungen: P.map((n) => zahlung(n, T.danach)) }; expect(s(x, "auszahlung").grund).toEqual([]); expect(s(x, "datev").grund).toEqual([VOR]);
    expect(s({ abschluss: ZU, auszahlungen: [zahlung(1), zahlung(2, T.danach)] }, "auszahlung").grund).toEqual([VOR]);
  });
  it("jamais rouvert, ou encore rien de fait : pas d'avis", () => {
    for (const abschluss of [{}, { [M]: { status: "geschlossen", geschlossenAm: T.zu } }]) for (const id of ["datev", "auszahlung"]) expect(s({ abschluss }, id).grund, id).toEqual([]);
    expect(s({ exporte: [] }, "datev").grund).toEqual(["Es gibt noch keine DATEV-Datei für diesen Monat"]); expect(s({ auszahlungen: [] }, "auszahlung").grund.join()).not.toMatch(/prüfen/);
  });
  it("sans « Beträge je Person », le même avis ; la porte du serveur rend l'heure de la confirmation", async () => {
    const D = ohneBetraege(welt({ jePerson: false })); for (const id of ["datev", "auszahlung"]) expect(lohnKette(D, { monat: M, heute: "2026-12-20" }).schritte.find((v) => v.id === id).grund, id).toEqual([VOR]);
    expect((await auszahlungenLesen(async () => ({ data: [{ monat: M, person: "m1", bezahlt_am: "2026-12-11", von: "A", ts: T.zahlung, zurueck_ts: null }] })))[0].ts).toBe(T.zahlung);
  });
  it("lohn:wieder_offen_zeigen_1224 : refermé avec un vieil export, le mois reste montré tant que la clôture est récente ; clé éteinte, comme hier", () => {
    const W = welt(), dran = (heute, x, wiederOffen) => monatDran(ZU, heute, { exporte: W.exporte, abrechnungen: W.abrechnungen, auszahlungen: W.auszahlungen, freigaben: W.freigaben, wiederOffen, ...x });
    expect(dran("2026-12-20", {}, false)).toBe("2026-12"); expect(dran("2026-12-20", {}, true)).toBe(M);
    expect(dran("2026-12-20", { exporte: [datev(T.danach)] }, true)).toBe("2026-12"); expect(dran("2026-12-28", {}, true)).toBe("2026-12"); expect(dran("2026-12-20", { exporte: null }, true)).toBe("2026-12");
    expect(monatDran({ [M]: { status: "geschlossen", geschlossenAm: T.zu } }, "2026-12-20", { exporte: W.exporte, abrechnungen: W.abrechnungen, auszahlungen: W.auszahlungen, freigaben: W.freigaben, wiederOffen: true })).toBe("2026-12");
  });
});
