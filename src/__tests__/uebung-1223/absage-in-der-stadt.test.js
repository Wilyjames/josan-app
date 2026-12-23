// C2-UEBUNG 23.12.2026 (audit 11.6), 06:10 : le cas « Absage gemeldet » était là, mais la Baustelle disait encore « Ja, mit … », en vert.
import { describe, expect, it } from "vitest";
import { absageSicht, baustellenRot, roteSchichten, ABSAGE_GRUND } from "../../modules/planspielFassung/direkt/form/absage.js";
import { teil } from "../../modules/planspielFassung/direkt/bauer/haeuser.js";
import { haeuserForm } from "../../modules/planspielFassung/direkt/form/haeuser.js";
import { HAUS_LISTE } from "../../modules/planspielFassung/direkt/form/hausListe.js";

const HEUTE = "2027-01-12", BAU = "Übungsheim Abzweig";
const schicht = (o = {}) => ({ id: "schicht:2027-01-11:6-1", art: "schicht", name: BAU, unter: "Dienstag, 12.01.2027", stufe: "s0", zustand: "ok", grund: null, stunden: 15, fuenf: { geplant: "08:00–16:00 Uhr · zwei Personen" }, weg: [{ zustand: "ja" }], bedingungen: [], links: ["baustelle:" + BAU, "mitarbeiter:p1", "mitarbeiter:p2"], ...o });
const m = (o = {}) => ({ id: "n1", personId: "p2", baustelle: BAU, tag: HEUTE, ts: "2027-01-12T05:10:00Z", ...o });
const eins = (o, meldung = m(), uhr = "06:10") => absageSicht([meldung], { heute: HEUTE, uhr }).liste([o])[0];

describe("eine gemeldete Absage: die Schicht wartet", () => {
  it("grün wird wartend, mit Grund, Einsatzleitung und Tag; kein Name, kein Motiv", () => {
    const o = eins(schicht()); expect(o).toMatchObject({ zustand: "offen", grund: ABSAGE_GRUND, verantwortlich: "Einsatzleitung", frist: "12.01.2027" });
    expect(eins(schicht({ name: "Schicht 12.01.2027", unter: "12.01.2027, 08:00–16:00" })).zustand).toBe("offen");
  });
  it("was schon rot ist oder wartet, behält seinen Grund", () => {
    for (const zustand of ["blockiert", "offen", "ohne"]) { const o = schicht({ zustand, grund: "x" }); expect(eins(o)).toBe(o); }
  });
  it("andere Baustelle, anderer Tag, ersetzte Person, beendete Schicht: nichts ändert sich", () => {
    const o = schicht(); expect(eins(o, m({ baustelle: "Testdorf" }))).toBe(o); expect(eins(o, m({ tag: "2027-01-13" }))).toBe(o); expect(eins(o, m({ personId: "p9" }))).toBe(o); expect(eins(o, m(), "16:00")).toBe(o); expect(eins(o, m(), "15:59")).not.toBe(o);
    expect(eins(schicht({ fuenf: { geplant: "22:00–06:00 Uhr" } }), m(), "23:00").zustand).toBe("offen");
  });
  it("06:16, Einsatzleitung : la Schicht du lendemain cite le 12.01. dans son texte ; elle ne prend pas l'Absage de la veille", () => {
    const o = schicht({ id: "schicht:2027-01-11:6-2", unter: "Mittwoch, 13.01.2027", fuenf: { geplant: "08:00–16:00 Uhr · zugesagt bis 12.01.2027" } }); expect(eins(o)).toBe(o);
  });
  it("la Baustelle comme objet d'une maison : attend avec sa Schicht ; une autre Baustelle, ou une Schicht finie : inchangée", () => {
    const b = { id: "baustelle:" + BAU, art: "baustelle", name: BAU, zustand: "ok", kurz: "in Ordnung", links: [] }, sag = (uhr, name = BAU) => absageSicht([m()], { heute: HEUTE, uhr, schichten: [schicht()] }).liste([{ ...b, name }])[0];
    expect(sag("06:16")).toMatchObject({ zustand: "offen", grund: ABSAGE_GRUND, frist: "12.01.2027", kurz: "Absage gemeldet" }); expect(sag("16:30").zustand).toBe("ok"); expect(sag("06:16", "Testdorf").zustand).toBe("ok");
    const rot = [{ name: BAU, grund: "TÜV abgelaufen", tag: "12.01.2027" }]; expect(baustellenRot([b], rot)[0]).toMatchObject({ zustand: "blockiert", grund: "TÜV abgelaufen" }); const l = [{ ...b, name: "x" }]; expect(baustellenRot(l, rot)).toBe(l); expect(baustellenRot(null, rot)).toBe(null);
  });
  it("nicht gelesen oder keine Meldung: dasselbe Haus", () => {
    const h = { antwort: "Ja, mit zwei.", objekte: [schicht()] }; for (const l of [null, []]) expect(absageSicht(l, { heute: HEUTE }).haus(h)).toBe(h);
  });
  it("die Baustelle in der Stadt: wartet, statt « Ja, mit … »", () => {
    const stufen = (n) => Array.from({ length: n }, (_, i) => ({ id: "s" + i, name: "R" + i, text: "", leer: "" })), haus = (h, objekte = []) => ({ m: { frage: "?", antwort: "A.", kw: "2027-W02", achse: { stufen: stufen(HAUS_LISTE[h].r.length) }, objekte, inhalte: [] } });
    const P = { einsatzleitung: "profil/einsatzleiter", projektmanager: "profil/projektmanager", statistiker: "profil/statistiker", chefin: "profil/chefin", administrator: "profil/master", teamleiter: "profil/teamleiter" }, B = {};
    for (const h of Object.keys(HAUS_LISTE)) if (!["sakra", "unterkunft"].includes(h)) B[P[h] || h] = haus(h, h === "einsatzleitung" ? [schicht()] : []);
    const e = { BAU: B, EINZEL: { bs: { [BAU]: { achse: { stufen: stufen(8) }, kw: "2027-W02", antwort: "Ja, mit Ada, Ben.", objekte: [schicht()] } }, ma: {} }, STAMM: { baustellen: [{ id: BAU, name: BAU }], mitarbeiter: [{ id: "p1", name: "Ada" }, { id: "p2", name: "Ben" }] }, heute: HEUTE, uhr: "06:10" };
    expect(haeuserForm(e).D1.bs[0].z).toBe("ok");
    const b = haeuserForm({ ...e, absagen: [m()] }).D1.bs[0]; expect(b.z).toBe("w"); expect(b.a).toMatch(/Noch nicht sicher.*12\.01\.2027.*Absage gemeldet/);
    expect(e.BAU[P.einsatzleitung].m.objekte[0].zustand).toBe("ok");   // die gelesenen Daten bleiben, wie sie sind
    e.BAU[P.einsatzleitung].m.objekte = [schicht({ zustand: "blockiert", grund: "XX-UE 101: TÜV abgelaufen" })];
    const r = haeuserForm(e).D1.bs[0]; expect(r.z).toBe("x"); expect(r.a).toMatch(/^Nein.*TÜV abgelaufen, am 12\.01\.2027/);   // 07:10 : die Schicht war rot, die Baustelle sagte « Ja »
    expect(haeuserForm({ ...e, uhr: "16:05" }).D1.bs[0].z).toBe("ok");
  });
  it("rote Schichten: heute noch nicht zu Ende und später, die nächste zuerst", () => {
    const rot = (o) => schicht({ zustand: "blockiert", grund: "g", ...o }), l = [rot({ unter: "Mittwoch, 13.01.2027" }), rot(), rot({ unter: "Montag, 11.01.2027" }), schicht()];
    expect(roteSchichten(l, { heute: HEUTE, uhr: "07:10" }).map((x) => x.tag)).toEqual(["12.01.2027", "13.01.2027"]); expect(roteSchichten(l, { heute: HEUTE, uhr: "17:00" }).map((x) => x.tag)).toEqual(["13.01.2027"]);
  });
  it("der Bauer nimmt die Meldungen, wenn sie da sind", () => expect(teil.gern).toEqual(expect.arrayContaining(["ABSAGEMSG", "CHECKIN"])));
});
