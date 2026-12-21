// ============================================================
//  P1 P58 (train 42, couloir LU) — fn-retours : sur un refus NON NOMMÉ de
//  l'écrivain (`schreibe` rend false, la ligne reste ouverte), la porte
//  `abwesenheitTor.zurueckziehen` rendait `antrag: neu` (storniert) alors que
//  rien n'était écrit. Clé `abwesenheit:zurueck_ehrlich` (AUS par défaut) :
//  AN, elle rend la ligne LUE et la liste lue. AUS = la base, à l'identique.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { abwesenheitTor, ABWESENHEIT_KEY } from "../repository.js";
import { luSchalterSetzen, LU_SCHALTER } from "../luSchalter.js";

const K = LU_SCHALTER.ZURUECK_EHRLICH;
const WER = "P58 Mitarbeiter";
const schreibe = async (liste) => { await sSet(ABWESENHEIT_KEY, liste); return true; };
const verweigert = async () => false;
const zeile = (id) => ({ id, typ: "urlaub", name: WER, status: "eingereicht", von: "2026-12-07", bis: "2026-12-11", erstellt: "2026-11-10T08:00:00.000Z" });
const zurueck = (x) => abwesenheitTor.zurueckziehen({ wer: WER, schalter: true, grund: "doch nicht", jetzt: "2026-11-14T09:00:00.000Z", ...x });

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  await sSet(ABWESENHEIT_KEY, []);
  await abwesenheitTor.erfassen({ neu: zeile("p58-1"), schreibe });
});
afterEach(() => luSchalterSetzen(K, null));

describe("P1 P58 · AUS : la base", () => {
  it("la clé s'appelle abwesenheit:zurueck_ehrlich ; AUS, un refus non nommé rend encore `neu` (le défaut mesuré)", async () => {
    expect(K).toBe("abwesenheit:zurueck_ehrlich");
    luSchalterSetzen(K, null);
    const r = await zurueck({ id: "p58-1", schreibe: verweigert });
    expect(r.ok).toBe(false);
    expect(r.antrag.status).toBe("storniert");
    expect((await sGet(ABWESENHEIT_KEY, []))[0].status, "rien n'est écrit").toBe("eingereicht");
  });
});

describe("P1 P58 · AN", () => {
  beforeEach(() => luSchalterSetzen(K, true));
  it("refus non nommé : `antrag` = la ligne lue (eingereicht), `antraege` = la liste lue ; rien d'écrit", async () => {
    const r = await zurueck({ id: "p58-1", schreibe: verweigert });
    expect(r).toMatchObject({ ok: false, aus: false, fehlt: false, fremd: false, entschieden: false });
    expect(r.antrag).toMatchObject({ id: "p58-1", status: "eingereicht" });
    expect(r.antrag.zurueckgezogenVon).toBeUndefined();
    expect(r.antraege.map((x) => x.status)).toEqual(["eingereicht"]);
    expect((await sGet(ABWESENHEIT_KEY, []))[0].status).toBe("eingereicht");
  });
  it("le chemin écrit est inchangé : ok, `antrag` storniert, la liste porte la marque", async () => {
    const r = await zurueck({ id: "p58-1", schreibe });
    expect(r.ok).toBe(true);
    expect(r.antrag).toMatchObject({ status: "storniert", zurueckgezogenVon: WER, zurueckGrund: "doch nicht" });
    expect(r.antraege[0].status).toBe("storniert");
  });
});
