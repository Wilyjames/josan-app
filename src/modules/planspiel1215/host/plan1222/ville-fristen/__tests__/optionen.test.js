import { describe, it, expect } from "vitest";
import { optionenAus, dienstFrist, annahmenSauber } from "../optionen.js";
import { berlinMinuten } from "../../../../../v2/kern/zeit.js";
import { JETZT, stand, dienst, posten } from "./_welt.js";

const leer = posten({ person: "", maId: "", besetzt: false, bestaetigt: false });
const eine = (x) => optionenAus(stand(x)).zeilen[0];

describe("ville-fristen · options qui expirent (8.4)", () => {
  it("l'exemple du concept : Beginn 22:00, Fahrt 75 Min., Vorbereitung 30 Min., Freigabe 30 Min. → décider 19:45, partir 20:15", () => {
    const z = eine({ dienste: [dienst({ posten: [leer] })], annahmen: { freigabeMin: 30, vorbereitungMin: 30, fahrtMin: 75 } });
    expect(z.entscheidenBis.minute).toBe(berlinMinuten("2026-12-22", "19:45"));
    expect(z.losgehen.minute).toBe(berlinMinuten("2026-12-22", "20:15"));
    expect(z.losgehen.abfahrt).toBe("heute, 20:45 Uhr"); expect(z.gleich).toBe(false); expect(z.zustand).toBe("dringend");
  });
  it("l'Abfahrt lue l'emporte sur l'hypothèse ; la veille compte", () => {
    const f = [{ datum: "2026-12-23", baustelle: "musterstadt gbf", abfahrtZeit: "23:00", tageVorher: 1 }];
    const r = dienstFrist(dienst({ iso: "2026-12-23", von: "06:00" }), { fahrten: f, annahmen: { fahrtMin: 10 }, jetzt: JETZT });
    expect(r.lm.abfahrt).toBe(berlinMinuten("2026-12-22", "23:00")); expect(r.lm.entscheidungBis).toBe(berlinMinuten("2026-12-22", "22:30"));
  });
  it("Fahrt non lue : dite et non déduite ; lue mais absente : dite autrement", () => {
    expect(dienstFrist(dienst(), { fahrten: null, jetzt: JETZT }).saetze.join()).toContain("Fahrt nicht gelesen, nicht abgezogen");
    expect(dienstFrist(dienst(), { fahrten: [], jetzt: JETZT }).saetze.join()).toContain("keine Fahrt eingetragen, nicht abgezogen");
  });
  it("service commencé : plus une option ; limite passée avant le début : « Zu spät »", () => {
    expect(optionenAus(stand({ dienste: [dienst({ von: "09:00", posten: [leer] })] })).zeilen).toHaveLength(0);
    const o = optionenAus(stand({ dienste: [dienst({ von: "10:15", posten: [leer] })] }));
    expect(o.zeilen).toHaveLength(0); expect(o.abgelaufen).toHaveLength(1);
  });
  it("sans Uhrzeit : aucune heure inventée", () => {
    const o = optionenAus(stand({ dienste: [dienst({ von: "", posten: [leer] })] }));
    expect(o.ohneUhrzeit[0].entscheidenBis).toMatchObject({ minute: null, text: "nicht gelesen" });
  });
  it("personne absente : un remplaçant, jamais le motif ; sans droit aux noms, aucun nom", () => {
    const d = [dienst({ posten: [posten({ fehlt: true })] })];
    expect(eine({ dienste: d }).warum).toBe("Falk Demowski fehlt an diesem Tag");
    const z = eine({ dienste: d, namen: false }); expect(z.warum).toBe("1 eingeplante Person fehlt an diesem Tag"); expect(JSON.stringify({ ...z, objekte: 0, betroffen: 0 })).not.toContain("Falk");
  });
  it("équipe pourvue et confirmée : rien n'expire ; la plus urgente d'abord, à limite égale les plus grosses heures", () => {
    expect(optionenAus(stand({ dienste: [dienst()] })).zeilen).toHaveLength(0);
    const o = optionenAus(stand({ dienste: [dienst({ id: "c", iso: "2026-12-23", posten: [leer] }), dienst({ id: "a", posten: [leer] }), dienst({ id: "b", posten: [leer, posten()] })] }));
    expect(o.zeilen.map((z) => z.id)).toEqual(["ersatz|b", "ersatz|a", "ersatz|c"]);
  });
  it("lit qui se termine avant le dernier service : le geste prolonge jusqu'à ce jour ; fin de contrat = fin du jour", () => {
    const o = optionenAus(stand({ dienste: [dienst({ iso: "2026-12-26" })], haeuser: [{ id: "h", name: "Pension Probe", baustelle: "Musterstadt Gbf", ende: "2026-12-24", kuendbarBis: null, belegungen: [{ id: "b1", maId: "m1", name: "Falk Demowski", bis: "2026-12-23" }] }] }));
    const bett = o.zeilen.find((z) => z.art === "bett"), v = o.zeilen.find((z) => z.art === "vertrag");
    expect(bett.gesten[0].aktion.werte).toEqual({ unterkunftId: "h", belegungId: "b1", bis: "2026-12-26" });
    expect(bett.entscheidenBis.minute).toBe(berlinMinuten("2026-12-24", "00:00") - 1); expect(v.entscheidenBis.text).toBe("Do 24.12.2026");
  });
  it("source non lue : nommée, jamais une liste vide rassurante", () => {
    const o = optionenAus(stand({ gelesen: { plan: false } })); expect(o.gelesen).toBe(false);
    expect(o.nichtGelesen).toEqual(["Wochenplan", "Abwesenheiten", "Fahrten", "Unterkunft", "Nachweise", "Fuhrpark"]);
  });
  it("nuit du changement d'heure : les vraies minutes", () => {
    const d = dienst({ iso: "2027-03-28", von: "06:00", posten: [leer] });
    expect(dienstFrist(d, { annahmen: { vorbereitungMin: 0, fahrtMin: 300 }, jetzt: JETZT }).lm.abfahrt).toBe(berlinMinuten("2027-03-28", "00:00"));
  });
  it("hypothèses illisibles → les valeurs de base", () => { expect(annahmenSauber({ freigabeMin: -1, vorbereitungMin: "x", reserveMin: 15 })).toEqual({ freigabeMin: 0, vorbereitungMin: 30, fahrtMin: null, reserveMin: 15 }); });
});
