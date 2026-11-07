// ============================================================
//  06.11.2026 · HOTFIX SCHICHT × ma-erreichbarkeit — mi-5 : LE JUGE DE L'ENVOI
//  PAR CELLULE (maId), PAS PAR NOM.
//
//  Depuis ma-erreichbarkeit (D3/M3), le portail retient une case comme
//  « la sienne » par le maId de la cellule d'abord (lib/meineSchicht.js,
//  App.jsx `istMeineSchicht`), le nom en repli. Le hotfix du 06.11 masquait
//  et ouvrait la Bestätigung par le NOM de la session :
//   · une case orthographiée autrement mais portant SON maId restait
//     VISIBLE sans envoi (ordre du 06.11 : « aucune exception ») ;
//   · une case envoyée sous sa graphie de cellule laissait la semaine
//     « non freigegeben » (il ne pouvait pas confirmer ce qu'il avait reçu) ;
//   · une case ORPHELINE à l'envoi (state:wa_ohne, mae tour 9) passait pour
//     reçue, parce que la clé de nom existait.
//  La règle : l'envoi se juge par `waZelleGesendet` (eins canonisés +
//  stammdaten), la propriété par `istMeineSchicht`.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { weltFuerMa, schichtFreigegeben, waOhneMerken } from "../planSenden.js";
import { wKey } from "../../bestaetigung/logic.js";

const TAG = "02.11-08.11.26", MONTAG = "2026-11-01T23:00:00.000Z", HEUTE = "2026-11-04";
const ENVOI = "2026-11-01T18:00:00.000Z";
const SD = { mitarbeiter: [
  { id: "ma-anna", name: "Anna Muster" },
  { id: "ma-anna2", name: "Anna Muster" },   //  homonyme
  { id: "ma-bernd", name: "Bernd Beispiel" }] };
//  Mercredi→vendredi : la case d'Anna porte une AUTRE graphie (« A. Muster ») et son maId.
const zelle = (gemeldet, maId) => ({ funktion: "SAS", gemeldet, abgerechnet: "", auto: "", maId });
function woche(z = zelle("A. Muster", "ma-anna")) {
  return { tag: TAG, monday: MONTAG, blocks: [{
    titles: Array(7).fill("Baustelle Muster"),
    days: Array(7).fill(null).map(() => ({ uhrzeit: "07:00-15:00" })),
    pers: [
      { perDay: Array(7).fill(null).map((_, d) => (d >= 2 && d <= 4 ? { ...z } : {})) },
      { perDay: Array(7).fill(null).map((_, d) => (d === 2 ? zelle("Anna Muster", "ma-anna2") : {})) },
    ] }] };
}
const welt = (w = woche()) => ({ stammdaten: SD, weeks: [w] });
const zellen = (m) => m.weeks[0].blocks[0].pers[0].perDay.slice(2, 5);
afterEach(() => waOhneMerken({}));

describe("mi-5 · visibilité : la case se juge par SON maId et SON envoi", () => {
  it("case d'une autre graphie, SON maId, jamais envoyée → invisible pour elle", () => {
    const m = weltFuerMa(welt(), "Anna Muster", {}, HEUTE, "ma-anna");
    expect(zellen(m)).toEqual([{}, {}, {}]);
  });
  it("envoyée sous la graphie de la CELLULE → visible", () => {
    const ws = { [wKey(TAG, "A. Muster")]: ENVOI };
    const m = weltFuerMa(welt(), "Anna Muster", ws, HEUTE, "ma-anna");
    expect(zellen(m).map((z) => z.gemeldet)).toEqual(["A. Muster", "A. Muster", "A. Muster"]);
  });
  it("la clé du NOM de session n'ouvre pas une cellule d'une autre graphie", () => {
    const ws = { [wKey(TAG, "Anna Muster")]: ENVOI };
    const m = weltFuerMa(welt(), "Anna Muster", ws, HEUTE, "ma-anna");
    expect(zellen(m)).toEqual([{}, {}, {}]);
  });
  it("orpheline à l'envoi (state:wa_ohne) : la clé existe, mais la cellule n'a rien reçu → invisible", () => {
    const ws = { [wKey(TAG, "A. Muster")]: ENVOI };
    waOhneMerken({ [wKey(TAG, "A. Muster")]: "b0:t3:p0@ma-anna" });
    const m = weltFuerMa(welt(), "Anna Muster", ws, HEUTE, "ma-anna");
    expect(zellen(m).map((z) => z.gemeldet || "")).toEqual(["A. Muster", "", "A. Muster"]);
  });
  it("homonyme : la case de l'AUTRE Anna (autre maId) n'est pas la sienne — on ne la touche pas", () => {
    const m = weltFuerMa(welt(), "Anna Muster", {}, HEUTE, "ma-anna");
    expect(m.weeks[0].blocks[0].pers[1].perDay[2].gemeldet).toBe("Anna Muster");
  });
  it("sans maId de session : repli par le nom (comportement du hotfix inchangé)", () => {
    const w = woche(zelle("Anna Muster", ""));
    expect(zellen(weltFuerMa(welt(w), "Anna Muster", {}, HEUTE))).toEqual([{}, {}, {}]);
    const ws = { [wKey(TAG, "Anna Muster")]: ENVOI };
    expect(weltFuerMa(welt(w), "Anna Muster", ws, HEUTE)).not.toBe(null);
    expect(zellen(weltFuerMa(welt(w), "Anna Muster", ws, HEUTE)).map((z) => z.gemeldet)).toEqual(["Anna Muster", "Anna Muster", "Anna Muster"]);
  });
});

describe("mi-5 · Bestätigung de la semaine : par cellule, pas par nom", () => {
  const frei = (ws, maId = "ma-anna", week = woche()) =>
    schichtFreigegeben({ tag: TAG, monday: MONTAG, name: "Anna Muster", waState: ws, heute: HEUTE, week, maId, stammdaten: SD });
  it("envoyée sous la graphie de la cellule → freigegeben (le nom seul disait non)", () => {
    expect(frei({ [wKey(TAG, "A. Muster")]: ENVOI })).toBe(true);
  });
  it("seule la clé du nom de session existe, sa cellule n'a rien reçu → non", () => {
    expect(frei({ [wKey(TAG, "Anna Muster")]: ENVOI })).toBe(false);
  });
  it("toutes ses cellules orphelines à l'envoi → non", () => {
    waOhneMerken({ [wKey(TAG, "A. Muster")]: "b0:t2:p0@ma-anna,b0:t3:p0@ma-anna,b0:t4:p0@ma-anna" });
    expect(frei({ [wKey(TAG, "A. Muster")]: ENVOI })).toBe(false);
  });
  it("sans semaine fournie : l'ancien appel par nom répond comme avant", () => {
    expect(schichtFreigegeben({ tag: TAG, monday: MONTAG, name: "Anna Muster", waState: { [wKey(TAG, "Anna Muster")]: ENVOI } })).toBe(true);
    expect(schichtFreigegeben({ tag: TAG, monday: MONTAG, name: "Anna Muster", waState: {} })).toBe(false);
  });
});

describe("mi-5 · le branchement du portail (App.jsx 19537 et 20006, jetons du 06.11)", () => {
  const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
  const SESSION = "!viewAs&&konto&&konto.mitarbeiter_id||null";
  it("weltFuerMa reçoit le maId de SESSION — jamais en viewAs (la Dispo qui regarde n'est pas l'homme)", () => {
    expect(APP).toContain(`const data=useMemo(()=>weltFuerMa(weltRoh,name,waState,undefined,${SESSION}),[weltRoh,name,waState,viewAs,konto]);`);
  });
  it("la porte de la Bestätigung reçoit la semaine, le même maId de session et les fiches", () => {
    expect(APP).toContain(`wocheFreigegeben={schichtFreigegeben({tag:week&&week.tag,monday:week&&week.monday,name,waState,week,maId:${SESSION},stammdaten:data.stammdaten})}`);
  });
  it("en viewAs, le maId vaut null : la vue suit le nom (même règle que le repli testé plus haut)", () => {
    //  l'expression elle-même, évaluée comme le portail l'évalue
    const maId = (viewAs, konto) => (!viewAs && konto && konto.mitarbeiter_id) || null;
    expect(maId("Anna Muster", { mitarbeiter_id: "ma-dispo" })).toBe(null);
    expect(maId(null, { mitarbeiter_id: "ma-anna" })).toBe("ma-anna");
    expect(maId(null, null)).toBe(null);
  });
});
