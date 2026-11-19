// ============================================================
//  P3 P102 (repris le 19.11 sur la prod 90f504f2bb) — SUR UN REFUS NON
//  NOMMÉ, LA PORTE REND CE QU'ELLE A RELU APRÈS LE REFUS.
//
//  `abwesenheitTor.zurueckziehen` : l'écrivain dit non sans dire pourquoi
//  (hors ligne, 42501, conflit de version). P58 (`abwesenheit:zurueck_ehrlich`)
//  rend déjà la ligne lue AVANT l'écriture ; mais la porte relit le magasin
//  après le refus et jette cette relecture : si la ligne a disparu entre-temps,
//  ou si la liste a bougé, elle rendait un état périmé (`fehlt: false`,
//  l'ancienne liste).
//  Clé `abwesenheit:zurueck_frisch` (AUS par défaut) : AN, `antrag` = la ligne
//  relue (null + `fehlt` si elle a disparu), `antraege` = la liste relue.
//  AUS = la prod, à l'identique (avec ou sans P58).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { abwesenheitTor, ABWESENHEIT_KEY } from "../repository.js";
import { luSchalterSetzen, LU_SCHALTER } from "../luSchalter.js";

const K = LU_SCHALTER.ZURUECK_FRISCH;
const EHRLICH = LU_SCHALTER.ZURUECK_EHRLICH;
const WER = "P102 Mitarbeiter";
const schreibe = async (liste) => { await sSet(ABWESENHEIT_KEY, liste); return true; };
const verweigert = async () => false;
const zeile = (id) => ({ id, typ: "urlaub", name: WER, status: "eingereicht", von: "2026-12-07", bis: "2026-12-11", erstellt: "2026-11-10T08:00:00.000Z" });
// l'écrivain refuse, mais quelqu'un d'autre a écrit pendant ce temps
const verweigertNach = (wandel) => async () => { await sSet(ABWESENHEIT_KEY, wandel(await sGet(ABWESENHEIT_KEY, []))); return false; };
const zurueck = (x) => abwesenheitTor.zurueckziehen({ wer: WER, schalter: true, grund: "doch nicht", jetzt: "2026-11-19T09:00:00.000Z", ...x });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  await sSet(ABWESENHEIT_KEY, []);
  await abwesenheitTor.erfassen({ neu: zeile("p102-1"), schreibe });
});
afterEach(() => { luSchalterSetzen(K, null); luSchalterSetzen(EHRLICH, null); });

describe("P102 · AUS : la prod à l'identique", () => {
  it("la clé s'appelle abwesenheit:zurueck_frisch ; AUS sans P58, un refus non nommé rend encore `neu`", async () => {
    expect(K).toBe("abwesenheit:zurueck_frisch");
    luSchalterSetzen(K, false); luSchalterSetzen(EHRLICH, false);
    const r = await zurueck({ id: "p102-1", schreibe: verweigert });
    expect(r.ok).toBe(false);
    expect(r.antrag.status).toBe("storniert");
  });
  it("AUS avec P58 AN : la ligne lue AVANT, même si elle a disparu après (le défaut mesuré)", async () => {
    luSchalterSetzen(K, false); luSchalterSetzen(EHRLICH, true);
    const r = await zurueck({ id: "p102-1", schreibe: verweigertNach(() => []) });
    expect(r).toMatchObject({ ok: false, fehlt: false });
    expect(r.antrag).toMatchObject({ id: "p102-1", status: "eingereicht" });
    expect(r.antraege).toHaveLength(1);
  });
});

describe("P102 · AN", () => {
  beforeEach(() => luSchalterSetzen(K, true));
  it("refus non nommé simple : la ligne relue (eingereicht), rien d'écrit", async () => {
    const r = await zurueck({ id: "p102-1", schreibe: verweigert });
    expect(r).toMatchObject({ ok: false, aus: false, fehlt: false, fremd: false, entschieden: false });
    expect(r.antrag).toMatchObject({ id: "p102-1", status: "eingereicht" });
    expect(r.antrag.zurueckGrund).toBeUndefined();
    expect((await sGet(ABWESENHEIT_KEY, []))[0].status).toBe("eingereicht");
  });
  it("la ligne a disparu pendant le refus : `fehlt`, `antrag` null, la liste relue", async () => {
    const r = await zurueck({ id: "p102-1", schreibe: verweigertNach(() => []) });
    expect(r).toMatchObject({ ok: false, fehlt: true, entschieden: false, antrag: null });
    expect(r.antraege).toEqual([]);
  });
  it("la liste a bougé pendant le refus : `antraege` = la liste relue", async () => {
    const r = await zurueck({ id: "p102-1", schreibe: verweigertNach((l) => [...l, zeile("p102-2")]) });
    expect(r.ok).toBe(false);
    expect(r.antraege.map((x) => x.id)).toEqual(["p102-1", "p102-2"]);
    expect(r.antrag.status).toBe("eingereicht");
  });
  it("tranchée pendant le refus : `entschieden`, comme la prod", async () => {
    const r = await zurueck({ id: "p102-1", schreibe: verweigertNach((l) => l.map((x) => ({ ...x, status: "genehmigt" }))) });
    expect(r).toMatchObject({ ok: false, entschieden: true, antrag: null });
  });
  it("le chemin écrit et les refus nommés ne changent pas", async () => {
    const f = await zurueck({ id: "p102-1", wer: "P102 Andere", schreibe: verweigert });
    expect(f).toMatchObject({ ok: false, fremd: true, antrag: null });
    const r = await zurueck({ id: "p102-1", schreibe });
    expect(r.ok).toBe(true);
    expect(r.antrag).toMatchObject({ status: "storniert", zurueckgezogenVon: WER, zurueckGrund: "doch nicht" });
  });
});
