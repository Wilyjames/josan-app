// SIGNALE 16.12 — banc des points d'accroche (Glocke, Mein Zwilling) sous concept:signale_v2_1216. TZ=UTC et Europe/Berlin.
import { describe, it, expect } from "vitest";
import { glockeMitKanal, glockeKanalAnbringen, meinZwillingSignale, signaleAn } from "../anbindung.js";
import { SIGNALE_V2_SCHALTER, signaleFuerProfil } from "../signalPlan.js";

const an = (k) => k === SIGNALE_V2_SCHALTER;
const aus = () => false;
const ZEILEN = [
  { id: "a", typ: "zuweisung_status", created_at: "2026-12-16T06:00:00Z", gelesen_am: null },
  { id: "b", typ: "zuweisung_status", created_at: "2026-12-16T07:00:00Z", gelesen_am: null },
  { id: "c", typ: "zuweisung_status", created_at: "2026-12-15T07:00:00Z", gelesen_am: null },
  { id: "d", typ: "zuweisung_status", created_at: "2026-12-16T08:00:00Z", gelesen_am: "2026-12-16T09:00:00Z" },
  { id: "e", typ: "kraftstoff_anfrage", created_at: "2026-12-16T08:00:00Z" },
  { id: "f", typ: "tankbeleg_ergaenzt", created_at: "2026-12-16T08:00:00Z" },
  { id: "g", typ: "ma_ist_lohn_korrigiert", created_at: "2026-12-16T08:00:00Z" },
  { id: "h", typ: "ein_unbekannter_typ", created_at: "2026-12-16T08:00:00Z" },
];

describe("Glocke", () => {
  it("AUS : la même liste, le même objet", () => {
    expect(glockeMitKanal(ZEILEN, false)).toBe(ZEILEN);
  });
  it("AN : aucune cloche ne quitte la liste ; digest non lu = un groupe, still et sofort marqués, paie et inconnu intacts", () => {
    const r = glockeMitKanal(ZEILEN, true);
    expect(r.map((x) => x.id)).toEqual(ZEILEN.map((x) => x.id));   // A4 23.12 : avant, « b » disparaissait sans un mot
    expect(r[0]).toMatchObject({ signalKanal: "digest" });
    expect(r[0].signalGruppe).toBeTruthy();
    expect(r[1].signalGruppe).toBe(r[0].signalGruppe);
    expect(r[3]).toMatchObject({ signalKanal: "digest" });
    expect(r[3].signalGruppe).toBeUndefined();   // déjà lue
    expect(r[4].signalKanal).toBe("sofort");
    expect(r[5].signalKanal).toBe("still");
    expect(r[6]).toBe(ZEILEN[6]);
    expect(r[7]).toBe(ZEILEN[7]);
  });
  it("AN : une alerte kritisch n'entre dans aucun groupe", () => {
    const r = glockeMitKanal([ZEILEN[0], { ...ZEILEN[1], prioritaet: "kritisch" }], true);
    expect(r).toHaveLength(2);
    expect(r[1].signalGruppe).toBeUndefined();
  });
  it("le dépôt : AUS appelle l'ancien list tel quel ; AN : lire une cloche ne lit qu'elle", async () => {
    const gelesen = [];
    const mk = (f) => glockeKanalAnbringen({ list: async () => ZEILEN, markGelesen: async (w, id) => { gelesen.push(id); return id; } }, f);
    expect(await mk(aus).list("x")).toBe(ZEILEN);
    const r1 = mk(an);
    expect((await r1.list("x")).length).toBe(ZEILEN.length);
    await r1.markGelesen("x", "a");
    expect(gelesen).toEqual(["a"]);
  });
  it("monté une seule fois", () => {
    const repo = { list: async () => [] };
    glockeKanalAnbringen(repo, an);
    const l = repo.list;
    glockeKanalAnbringen(repo, an);
    expect(repo.list).toBe(l);
  });
  it("toute erreur de lecture de la clé = AUS", () => {
    expect(signaleAn(() => { throw new Error("x"); })).toBe(false);
  });
});

describe("Mein Zwilling", () => {
  const R = { schritte: [], signale: [{ typ: "alt", funktion: "x" }] };
  it("AUS ou erreur : la réponse reçue (même objet)", () => {
    expect(meinZwillingSignale(R, "kraftstoff", false)).toBe(R);
    const f = { fehler: "x" };
    expect(meinZwillingSignale(f, "kraftstoff", true)).toBe(f);
  });
  it("AN : les signaux de MON profil, le reste intact ; Lohn : sa seule relance du Tagesbericht", () => {
    const r = meinZwillingSignale(R, "kraftstoff", true);
    expect(r.schritte).toBe(R.schritte);
    expect(r.signale.map((s) => s.typ)).toEqual(signaleFuerProfil("kraftstoff", { [SIGNALE_V2_SCHALTER]: "an" }).map((s) => s.typ));
    expect(r.signale.every((s) => s.signalName && s.funktion)).toBe(true);
    expect(meinZwillingSignale(R, "lohn", true).signale.map((s) => s.typ)).toEqual(["tagesbericht_erinnerung"]);   // C8 K4 (décision du 17.12) : sa seule relance
  });
});
