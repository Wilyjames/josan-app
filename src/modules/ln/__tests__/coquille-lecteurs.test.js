// ============================================================
//  LA COQUILLE VIDE — 05.11.2026
//
//  `lnDossierRepository.phaseZuruecknehmen` laisse, quand la pose de phase
//  avait fait naître l'enregistrement, un `{}` sous sa clé dans `state:ln`.
//  DÉCISION du coordinateur : on GARDE la coquille, aucun retrait de clé
//  (règle de le propriétaire : aucune suppression de données sans décision). Ce sont
//  les LECTEURS qui l'ignorent : un rec sans aucun champ se lit comme
//  l'absence de rec. Un rec qui porte un champ quelconque reste lu.
//
//  Chaque cas compare « sans clé » et « coquille » : ils doivent être égaux.
// ============================================================
import { describe, it, expect } from "vitest";
import * as L from "../logic.js";
import * as M from "../management.js";
import * as D from "../dossier.js";
import * as PA from "../postfachAdapter.js";
import * as PF from "../postfach.js";
import * as AB from "../../abschluss/logic.js";
import * as SM from "../../../lib/sakra-mappe.js";
import * as DL from "../../dateien/logic.js";

const MONTAG = new Date(2026, 10, 2);
const tag = (x = {}) => ({ uhrzeit: "07:00-15:30", kunde: "Muster Bahn", anr: "A1", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", ...x });
const WT = "02.11-08.11.26";
const mkWeek = (days, perDays) => ({ tag: WT, monday: MONTAG.toISOString(),
  blocks: [{ titles: Array(7).fill("Musterstrecke"), days, pers: [{ perDay: perDays }] }] });
const P = { gemeldet: "Berta Muster", funktion: "150 SA" };
// j0..j4 avec Berta, j5 planifié (uhrzeit) SANS personne, j6 vide
const week = mkWeek([tag(), tag(), tag(), tag(), tag(), tag(), {}], [P, P, P, P, P, {}, {}]);
const HEUTE = new Date(2026, 10, 4, 12, 0);
const k = (d) => L.lnKey(WT, 0, d);
const deck = { [k(0)]: { st: "geprueft", fileId: "f1", fname: "LN.pdf", wer: "Berta Muster", ts: "2026-11-02T10:00:00Z", zeitraum: { von: "2026-11-02", bis: "2026-11-04" } } };

describe("le prédicat partagé : rec vide = aucun champ", () => {
  it("{} est vide ; un rec qui porte un champ quelconque ne l'est pas", () => {
    expect(L.lnRecLeer({})).toBe(true);
    expect(L.lnRecLeer(undefined)).toBe(false);
    expect(L.lnRecLeer(null)).toBe(false);
    expect(L.lnRecLeer({ st: "" })).toBe(false);
    expect(L.lnRecLeer({ phase: undefined })).toBe(false);
    expect(L.lnRecLeer({ motiv: "x" })).toBe(false);
    expect(L.lnRecMitInhalt({})).toBe(null);
    const r = { foo: 1 };
    expect(L.lnRecMitInhalt(r)).toBe(r);
  });
});

describe("app du salarié / Sakra : lnEintraege, lnOffenFuerMa, lnBilanz", () => {
  const f = (st, antraege) => L.lnEintraege({ weeks: [week], antraege }, "Berta Muster", st, { heute: HEUTE }).map((e) => `${e.d}:${e.status}${e.gedecktVon ? "(gedeckt)" : ""}`);
  it("une coquille sur un jour futur ne le rend pas fällig", () => {
    expect(f({ [k(4)]: {} })).toEqual(f({}));
    const o = (st) => L.lnOffenFuerMa({ data: { weeks: [week] }, name: "Berta Muster", lnState: st, heute: HEUTE }).length;
    expect(o({ [k(4)]: {} })).toBe(o({}));
    const b = (st) => L.lnBilanz(L.lnEintraege({ weeks: [week] }, "Berta Muster", st, { heute: HEUTE }));
    expect(b({ [k(4)]: {} })).toEqual(b({}));
  });
  it("une coquille sur un jour Krank genehmigt ne le rend pas fällig", () => {
    const KR = [{ id: "a1", name: "Berta Muster", typ: "krank", von: "2026-11-03", bis: "2026-11-03", status: "genehmigt" }];
    expect(f({ [k(1)]: {} }, KR)).toEqual(f({}, KR));
  });
  it("une coquille ne masque pas la couverture par la période d'un LN accepté", () => {
    expect(f({ ...deck, [k(1)]: {} })).toEqual(f(deck));
  });
  it("un rec qui porte un champ reste lu (jour futur redevient visible)", () => {
    expect(f({ [k(4)]: { st: "hochgeladen" } })).not.toEqual(f({}));
  });
});

describe("LN-Management : lnManagementListe, mgmtBilanz, lnBaustellenboxen", () => {
  const m = (st) => M.lnManagementListe(week, st).map((e) => `${e.d}:${e.lnStatus}`);
  it("une coquille sur un jour planifié sans personne ne fait pas de ligne", () => {
    expect(m({ [k(5)]: {} })).toEqual(m({}));
    const bil = (st) => M.mgmtBilanz(M.lnManagementListe(week, st));
    expect(bil({ [k(5)]: {} })).toEqual(bil({}));
  });
  it("une coquille ne masque pas la couverture (Nach Tag)", () => {
    expect(m({ ...deck, [k(1)]: {} })).toEqual(m(deck));
  });
  it("une coquille ne masque pas la couverture (détail de box)", () => {
    const bx = (st) => M.lnBaustellenboxen(week, st).map((b) => ({ lnStatus: b.lnStatus, tage: b.tage.map((t) => `${t.d}:${t.lnStatus}`) }));
    expect(bx({ ...deck, [k(1)]: {} })).toEqual(bx(deck));
  });
  it("un rec avec un champ sur j5 fait toujours une ligne", () => {
    expect(m({ [k(5)]: { st: "hochgeladen" } }).length).toBe(m({}).length + 1);
  });
});

describe("lnDossier : la croix du plan sans décision reste dite", () => {
  const wx = mkWeek([tag({ ln: "X" }), tag(), tag(), tag(), tag(), {}, {}], [P, P, P, P, P, {}, {}]);
  const f = (st) => { const d = D.lnDossier(wx, 0, st); return { status: d.status, t0: { status: d.tage[0].status, planXOhneEntscheidung: d.tage[0].planXOhneEntscheidung, rec: d.tage[0].rec }, checkliste: d.checkliste.map((c) => c.code + ":" + (c.anzahl ?? "")) }; };
  it("coquille sur j0 planX : identique à sans clé", () => {
    expect(f({ [k(0)]: {} })).toEqual(f({}));
  });
});

describe("Postfach : ausKlassisch / postfachLesen", () => {
  it("la coquille n'est pas un dossier", () => {
    const a = (st) => { const r = PA.ausKlassisch(st, {}); return { n: r.eintraege.length, unlesbar: r.unlesbar }; };
    expect(a({ [k(1)]: {} })).toEqual(a({}));
    const p = (st) => { const r = PF.postfachLesen({ dokumente: [], klassisch: st, weeks: [week] }); return { n: r.dossiers.length, zaehler: r.zaehler }; };
    expect(p({ [k(1)]: {} })).toEqual(p({}));
  });
  it("un rec avec un champ reste une entrée", () => {
    expect(PA.ausKlassisch({ [k(1)]: { st: "hochgeladen" } }, {}).eintraege.length).toBe(1);
  });
});

describe("Monatsabschluss : « Leistungsnachweise vollständig »", () => {
  const f = (st) => AB.abschlussPruefung({ monat: "2026-11", lnState: st, einsaetze: [], nachweisTage: [{ key: k(5), date: "2026-11-07" }] }).punkte.find((x) => x.id === "ln").offen;
  it("la coquille ne fabrique pas un manque", () => {
    expect(f({ [k(5)]: {} })).toBe(f({}));
  });
  it("un rec avec un champ non accepté reste un manque", () => {
    expect(f({ [k(5)]: { st: "hochgeladen" } })).toBe(f({}) + 1);
  });
});

describe("SakraMappe ⑦ et Baustellen-Postfach (postfachLn)", () => {
  it("nachweisDerSchicht : pas de statut inventé", () => {
    const e = { weekTag: WT, block: 0, tag: 1 };
    expect(SM.nachweisDerSchicht(e, { [k(1)]: {} })).toEqual(SM.nachweisDerSchicht(e, {}));
  });
  it("postfachLn : le jour à coquille se lit comme sans clé", () => {
    const pl = (st) => { const r = DL.postfachLn(week, 0, st); return { t1: { ...r.tage[1], dd: 0 }, ohneLn: r.ohneLn, komplett: r.komplett }; };
    expect(pl({ [k(1)]: {} })).toEqual(pl({}));
  });
});
