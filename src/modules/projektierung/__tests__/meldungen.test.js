// ============================================================
//  PROJEKTIERUNG · BANC DES ERINNERUNGEN (meldungen.js).
//  Plans, Baustellen et personnes inventés.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  ABLAUF_TAGE, MELDUNG_ART, MELDUNG_PRAEFIX, MELDUNG_TYP, VORLAUF_TAGE, meldungEmpfaenger, projektierungMeldungen, tagDe, tagPlus,
} from "../meldungen.js";
import { VERBINDUNG_TEXT } from "../hinweisTextVerbindung.js";

const N1 = "XX9-26-00001";
const N2 = "XX9-26-00002";
const HEUTE = "2026-03-09";   // lundi
const AN = ["dispo:chefin", "dispo:einsatzleiter"];
/** Une semaine : lundi local à minuit, comme la maison la range. `tage` : { indexDuJour: texte du SiPla }. */
const woche = (jahr, monat, tag, weekTag, bloecke) => ({
  tag: weekTag, monday: new Date(jahr, monat - 1, tag).toISOString(),
  blocks: bloecke.map(([addr, tage]) => ({ addr, days: Array.from({ length: 7 }, (_, d) => (tage[d] ? { sid: `s-${weekTag}-${d}`, z: { sipla: tage[d] } } : {})) })),
});
const W1 = (bloecke) => woche(2026, 3, 9, "09.03-15.03.26", bloecke);
const W2 = (bloecke) => woche(2026, 3, 16, "16.03-22.03.26", bloecke);
const W3 = (bloecke) => woche(2026, 3, 23, "23.03-29.03.26", bloecke);
const zeile = (id, nummer, zustand, extra = {}) => ({ id, nummer, zustand, version: 1, geaendert: "2026-03-06T09:00:00.000Z", planer: { id: "u-1", name: "A. Planer" }, ...extra });
const G = { von: "2026-03-09", bis: "2026-03-13" };
const rechne = (weeks, eintraege, extra = {}) => projektierungMeldungen({ weeks, eintraege, heute: HEUTE, empfaenger: AN, ...extra });
const arten = (r) => [...new Set(r.meldungen.map((m) => m.id.split(":")[1]))];

describe("les outils de date", () => {
  it("tagPlus passe les mois, tagDe écrit à l'allemande", () => {
    expect(tagPlus("2026-02-27", 3)).toBe("2026-03-02");
    expect(tagPlus("pas un jour", 1)).toBeNull();
    expect(tagDe("2026-03-09")).toBe("09.03.2026");
    expect(VORLAUF_TAGE).toBe(7);
    expect(ABLAUF_TAGE).toBe(7);
  });
});

describe("les destinataires", () => {
  const profile = ["master", "chefin", "einsatzleiter", "lohn"];
  it("les profils qui écrivent le Wochenplan ; l'Administrator lit déjà toutes les adresses", () => {
    expect(meldungEmpfaenger(profile, (p) => p !== "lohn")).toEqual(["dispo:chefin", "dispo:einsatzleiter"]);
    expect(meldungEmpfaenger(profile, (p) => p === "master")).toEqual(["dispo:master"]);
    expect(meldungEmpfaenger(profile, () => false)).toEqual([]);
  });
});

describe("① une Schicht approche, son plan n'a pas de dossier", () => {
  it("une Erinnerung par plan et par profil, vers le Kasten de la première Schicht", () => {
    const r = rechne([W1([["Musterstadt Nord", { 2: `SiPla ${N1}`, 4: N1 }]])], []);
    expect(r.meldungen).toHaveLength(2);
    expect(r.soll).toEqual([`${MELDUNG_PRAEFIX}fehlt:${N1}:chefin`, `${MELDUNG_PRAEFIX}fehlt:${N1}:einsatzleiter`]);
    expect(r.meldungen[0]).toMatchObject({
      id: `projektierung:fehlt:${N1}:chefin`, an: "dispo:chefin", typ: MELDUNG_TYP, prioritaet: "wichtig",
      titel: `Projektierung fehlt: Sicherungsplan ${N1}`,
      ziel: { view: "plan", weekTag: "09.03-15.03.26", bi: 0, nummer: N1 },
    });
    expect(r.meldungen[0].text).toContain("2 Schichten");
    expect(r.meldungen[0].text).toContain("11.03.2026 (Musterstadt Nord)");
  });
  it("au-delà du délai, ou dans le passé : rien ; le délai se règle", () => {
    const weeks = [W1([["A", {}]]), W2([["B", { 1: N1 }]])];   // mardi 17.03 = J+8
    expect(rechne(weeks, []).meldungen).toEqual([]);
    expect(rechne(weeks, [], { vorlaufTage: 8 }).meldungen).toHaveLength(2);
    expect(projektierungMeldungen({ weeks: [W1([["A", { 0: N1 }]])], eintraege: [], heute: "2026-03-10", empfaenger: AN }).meldungen).toEqual([]);
  });
  it("un plan qui a un dossier n'est pas « fehlt »", () => {
    expect(arten(rechne([W1([["A", { 2: N1 }]])], [zeile("d-1", N1, "geprueft", { geltung: G })]))).toEqual([]);
  });
});

describe("② ③ le dossier n'est pas prêt", () => {
  it("Entwurf et une Schicht approche : Erinnerung ; sans Schicht proche : rien", () => {
    const r = rechne([W1([["A", { 3: N1 }]])], [zeile("d-1", N1, "entwurf", { geltung: G })]);
    expect(arten(r)).toEqual([MELDUNG_ART.ENTWURF]);
    expect(r.meldungen[0]).toMatchObject({ id: "projektierung:entwurf:d-1:chefin", ziel: { view: "plan", bi: 0, nummer: N1, dossierId: "d-1" } });
    expect(rechne([W1([["A", {}]])], [zeile("d-1", N1, "entwurf")]).meldungen).toEqual([]);
  });
  it("« zur Prüfung » attend le Planprüfer, même sans Schicht ; le texte nomme le Planer et la deuxième personne", () => {
    const r = rechne([W1([["A", {}]])], [zeile("d-1", N1, "zur_pruefung")]);
    expect(arten(r)).toEqual([MELDUNG_ART.PRUEFUNG]);
    expect(r.meldungen[0].text).toBe("Zur Planprüfung gegeben am 06.03.2026 von A. Planer. Die Planprüfung führt eine zweite Person durch.");
    expect(r.meldungen[0].ziel).toEqual({ view: "plan", nummer: N1, dossierId: "d-1" });
    const mit = rechne([W1([["Musterstadt Nord", { 1: N1 }]])], [zeile("d-1", N1, "zur_pruefung", { geltung: G })]);
    expect(mit.meldungen[0].text).toContain("Nächste Schicht am 10.03.2026 (Musterstadt Nord).");
  });
});

describe("④ ⑤ la validité du plan", () => {
  it("le plan expire dans le délai et des Schichten suivent : « ablauf », pas en double « ausserhalb »", () => {
    const r = rechne([W1([["A", { 1: N1, 6: N1 }]]), W2([["A", { 0: N1 }]])], [zeile("d-1", N1, "geprueft", { geltung: G })]);
    expect(arten(r)).toEqual([MELDUNG_ART.ABLAUF]);
    expect(r.meldungen[0].titel).toBe(`Sicherungsplan ${N1} tritt am 13.03.2026 außer Kraft`);
    expect(r.meldungen[0].text).toContain("2 Schichten danach");
    expect(r.meldungen[0].text).toContain("15.03.2026");
  });
  it("Schicht hors validité quand le plan n'expire pas dans le délai : « ausserhalb »", () => {
    const g = { von: "2026-03-16", bis: "2026-03-20" };
    const r = rechne([W1([["A", { 2: N1 }]]), W2([["A", { 1: N1 }]]), W3([["A", { 0: N1 }]])], [zeile("d-1", N1, "geprueft", { geltung: g })]);
    expect(arten(r)).toEqual([MELDUNG_ART.AUSSERHALB]);
    expect(r.meldungen[0].text).toContain("2 Schichten liegen außerhalb der Gültigkeit des Sicherungsplans (16.03.2026 – 20.03.2026), die erste am 11.03.2026");
  });
  it("plan déjà expiré : les Schichten à venir sont « ausserhalb » ; celles du passé ne comptent pas", () => {
    const r = projektierungMeldungen({ weeks: [W1([["A", { 0: N1, 6: N1 }]])], eintraege: [zeile("d-1", N1, "exportiert", { geltung: { von: "2026-03-01", bis: "2026-03-10" } })], heute: "2026-03-12", empfaenger: AN });
    expect(arten(r)).toEqual([MELDUNG_ART.AUSSERHALB]);
    expect(r.meldungen[0].text).toContain("1 Schicht liegt außerhalb");
  });
  it("validité non lue : ni l'une ni l'autre, et cela ressort comme alerte", () => {
    const r = rechne([W1([["A", { 1: N1 }]]), W3([["A", { 0: N1 }]])], [zeile("d-1", N1, "geprueft")]);
    expect(r.meldungen).toEqual([]);
    expect(r.hinweise).toEqual([{ code: "meldung_geltung_unbekannt", nummer: N1 }]);
    expect(VERBINDUNG_TEXT.meldung_geltung_unbekannt).toBeTruthy();
  });
});

describe("la forme de sentinelle", () => {
  it("soll = les identifiants des Erinnerungen, calculés : le rejeu rend les mêmes", () => {
    const weeks = [W1([["A", { 1: N1 }], ["B", { 2: N2 }]])];
    const e = [zeile("d-1", N1, "zur_pruefung", { geltung: G })];
    const a = rechne(weeks, e);
    const b = rechne(weeks, e);
    expect(a).toEqual(b);
    expect(a.soll).toEqual(a.meldungen.map((m) => m.id));
    expect(new Set(a.soll).size).toBe(a.soll.length);
    expect(a.soll.every((id) => id.startsWith(MELDUNG_PRAEFIX))).toBe(true);
    expect(arten(a).sort()).toEqual(["fehlt", "pruefung"]);
    expect(a.meldungen.find((m) => m.id.includes("fehlt")).ziel.bi).toBe(1);
  });
  it("sans jour, sans destinataire : rien ne part, et la raison est rendue", () => {
    expect(projektierungMeldungen({ weeks: [], eintraege: [], empfaenger: AN })).toEqual({ meldungen: [], soll: [], hinweise: [{ code: "meldung_heute_fehlt" }] });
    expect(rechne([W1([["A", { 1: N1 }]])], [], { empfaenger: [] })).toEqual({ meldungen: [], soll: [], hinweise: [{ code: "meldung_ohne_empfaenger" }] });
    expect(projektierungMeldungen()).toMatchObject({ meldungen: [] });
  });
  it("plusieurs dossiers d'un numéro : le même que la puce (le plus avancé)", () => {
    const r = rechne([W1([["A", { 1: N1 }]])], [zeile("d-1", N1, "entwurf", { geltung: G }), zeile("d-2", N1, "geprueft", { geltung: G })]);
    expect(r.meldungen).toEqual([]);
  });
});
