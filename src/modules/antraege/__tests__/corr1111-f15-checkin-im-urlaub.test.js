// ============================================================
//  11.11.2026 · CORRECTIFS ANTRAEGE — F15 (revue abwesenheit) :
//  LA PORTE « UN HOMME EN CONGÉ NE POINTE PAS » NE TROUVAIT JAMAIS RIEN.
//
//  `checkinAbwesenheitFehler` (repository.js) demandait à `deckendeAbwesenheit`
//  « cet identifiant est-il absent ? » — or un Antrag Urlaub/Krank RÉEL
//  (App.jsx, `neu = { id, typ, name, status, … }`) ne porte QUE `name`.
//  Sans nom passé, la comparaison se faisait contre un nom vide : le
//  check-in d'un homme en congé accordé et libéré passait toujours.
//
//  Le banc joue le MAGASIN (démo) : une semaine de plan réelle, un Antrag
//  dans la forme de l'écran, puis `checkinBuchen`. Jamais la source.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { emptyBlock } from "../../../lib/woche.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { checkinRef, checkinPlanName } from "../logic.js";
import { sonstigeAntraegeRepository as repo, SONSTIGE_KEY, CHECKIN_ABWESEND, checkinAbwesenheitFehler } from "../repository.js";

const TAG = "17.08-23.08.26", MONDAY = "2026-08-17";
const X = { id: "ma-f15-x", name: "Xaver Probe" };          // en congé le mercredi
const Y = { id: "ma-f15-y", name: "Yusuf Zeuge" };          // le collègue, même Schicht
const MI = 2, DO = 3;                                       // 19.08 / 20.08
const zelle = () => ({ funktion: "SI", gemeldet: "", abgerechnet: "" });

/** `mitId` : la cellule du plan porte-t-elle l'identifiant (semaine récente) ou le nom seul (ancienne) ? */
async function plan({ mitId = true } = {}) {
  const b = emptyBlock();
  b.titles = Array(7).fill("");
  for (const d of [MI, DO]) { b.titles[d] = "P-F15"; b.days[d].uhrzeit = "07:00-15:00"; }
  b.pers = [X, Y].map((p) => ({ perDay: Array(7).fill(null).map((_, d) => ([MI, DO].includes(d)
    ? { ...zelle(), gemeldet: p.name, ...(mitId ? { maId: p.id } : {}) } : zelle())) }));
  await planungRepository.writeWeek(TAG, { tag: TAG, monday: MONDAY, blocks: [b] });
}
const ref = (p, d) => checkinRef({ tag: TAG }, { block: 0, tag: d }, p.id);
const buche = (p, d, extra = {}) => repo.checkinBuchen({ zuweisungRef: ref(p, d), mitarbeiterId: p.id,
  startIso: "2026-08-19T05:00:00.000Z", baustelle: "P-F15", ...extra });
/** L'Antrag dans la forme EXACTE de l'écran : `name`, jamais `mitarbeiterId`. */
const urlaub = (extra = {}) => ({ id: "a-f15", typ: "urlaub", name: X.name, status: "genehmigt",
  erstellt: "2026-08-01T08:00:00.000Z", von: "2026-08-19", bis: "2026-08-19", ...extra });
const checkins = () => ((MEM[SONSTIGE_KEY] || {}).checkins || []);

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("F15 · un Urlaub accordé et libéré au NOM de X refuse le check-in de X ce jour-là", () => {
  it("① plan avec identifiant, Antrag au nom seul, Freigabe « freigegeben » → refusé, rien d'écrit", async () => {
    await plan();
    await sSet("state:antraege", [urlaub()]);
    await sSet("state:verwaltung", { urlaubFreigaben: { "a-f15": { status: "freigegeben" } } });
    await expect(buche(X, MI)).rejects.toThrow(CHECKIN_ABWESEND);
    expect(checkins()).toHaveLength(0);
  });
  it("② Krank accordé au nom seul → refusé aussi", async () => {
    await plan();
    await sSet("state:antraege", [urlaub({ typ: "krank" })]);
    await expect(buche(X, MI)).rejects.toThrow(CHECKIN_ABWESEND);
  });
  it("③ plan ANCIEN (cellule sans identifiant) : le nom donné par l'écran suffit", async () => {
    await plan({ mitId: false });
    await sSet("state:antraege", [urlaub()]);
    await expect(buche(X, MI, { mitarbeiterName: X.name })).rejects.toThrow(CHECKIN_ABWESEND);
    expect(await checkinAbwesenheitFehler(ref(X, MI), X.id, "  xaver   PROBE ")).toBe(CHECKIN_ABWESEND);
  });
  it("④ le nom lu au plan : par l'identifiant de la cellule, gemeldet comme abgerechnet", () => {
    const week = { blocks: [{ pers: [
      { perDay: [null, null, { gemeldet: "Xaver Probe", maId: "ma-f15-x" }] },
      { perDay: [null, null, { gemeldet: "Alt", maId: "ma-alt", abgerechnet: "Yusuf Zeuge", abMaId: "ma-f15-y" }] }] }] };
    expect(checkinPlanName(week, { block: 0, tag: 2 }, "ma-f15-x")).toBe("Xaver Probe");
    expect(checkinPlanName(week, { block: 0, tag: 2 }, "ma-f15-y")).toBe("Yusuf Zeuge");
    expect(checkinPlanName(week, { block: 0, tag: 2 }, "ma-alt")).toBe("Alt");
    expect(checkinPlanName(week, { block: 0, tag: 2 }, "inconnu")).toBe("");
    expect(checkinPlanName(week, { block: 0, tag: 1 }, "ma-f15-x")).toBe("");
    expect(checkinPlanName(null, null, "ma-f15-x")).toBe("");
    expect(checkinPlanName(week, { block: 0, tag: 2 }, "")).toBe("");
  });
});

describe("F15 · la porte ne refuse PERSONNE d'autre (aucun droit retiré)", () => {
  it("⑤ le collègue Y de la même Schicht pointe", async () => {
    await plan();
    await sSet("state:antraege", [urlaub()]);
    expect(await buche(Y, MI)).toMatchObject({ mitarbeiterId: Y.id });
    expect(checkins()).toHaveLength(1);
  });
  it("⑥ X pointe le jeudi, hors du congé", async () => {
    await plan();
    await sSet("state:antraege", [urlaub()]);
    expect(await buche(X, DO)).toMatchObject({ mitarbeiterId: X.id });
  });
  it("⑦ Urlaub accordé mais Freigabe « abgelehnt » ou « offen » : la Schicht reste due, X pointe", async () => {
    for (const status of ["abgelehnt", "offen"]) {
      for (const k of Object.keys(MEM)) delete MEM[k];
      await plan();
      await sSet("state:antraege", [urlaub()]);
      await sSet("state:verwaltung", { urlaubFreigaben: { "a-f15": { status } } });
      expect(await buche(X, MI), status).toMatchObject({ mitarbeiterId: X.id });
    }
  });
  it("⑧ Urlaub seulement « eingereicht », ou archivé : X pointe", async () => {
    await plan();
    await sSet("state:antraege", [urlaub({ status: "eingereicht" }), urlaub({ id: "a2", deletedAt: "2026-08-02T00:00:00Z" })]);
    expect(await buche(X, MI)).toMatchObject({ mitarbeiterId: X.id });
  });
  it("⑨ un Antrag qui porte l'identifiant d'un AUTRE homonyme ne couvre pas X", async () => {
    await plan();
    await sSet("state:antraege", [urlaub({ mitarbeiterId: "ma-homonyme" })]);
    expect(await buche(X, MI)).toMatchObject({ mitarbeiterId: X.id });
  });
  it("⑩ plan illisible ou sans nom connu : le doute ne refuse pas", async () => {
    await sSet("state:antraege", [urlaub()]);
    expect(await checkinAbwesenheitFehler("KW-inconnue:0:2:" + X.id, X.id)).toBeNull();
    await plan({ mitId: false });
    expect(await checkinAbwesenheitFehler(ref(X, MI), X.id)).toBeNull();
  });
});
