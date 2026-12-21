// VAGUE 4 · G2 ② (30.11.2026) — C19, LE PRÜFER NOMMÉ (clé projektierung:pruefer_person_glocke_1130, AN en prod) : DEUX RÉSERVES.
//  Réserve 1 : la liste proposée n'écartait pas les autres comptes de `planKonten` (l'enveloppe du dossier, tenue par le
//    serveur, 20261130120000 ①) — on pouvait nommer un co-planificateur, que le serveur refusera comme Prüfer (②).
//  Réserve 2 : le compte nommé désactivé (ou disparu) : la cloche n'avait plus de destinataire. Repli : les profils, comme
//    avant, dès que `dispo_team_konten` dit le compte inactif ; rien de sûr lu → on ne juge pas (pas de va-et-vient).
//  Rouge sur la base (m3/train56 @359a3b112b). Comptes INVENTÉS.
import { describe, it, expect, vi, afterEach } from "vitest";
import { projektierungMeldungen, aktiveKontenAus, pruefPersonGebraucht } from "../../modules/projektierung/meldungen.js";
import { pruefKandidaten } from "../../modules/projektierung/dossier.js";

const K1 = "00000000-0000-4000-8000-0000113019b1";
const K2 = "00000000-0000-4000-8000-0000113019b2";
const ICH = "00000000-0000-4000-8000-0000113019b3";
const AN = ["dispo:chefin", "dispo:einsatzleiter"];
const zeile = (extra = {}) => ({ id: "d-1", nummer: "XX9-26-00002", zustand: "zur_pruefung", version: 1, geaendert: "2026-03-06T09:00:00.000Z", planer: { id: "u-1", name: "A. Planer" }, ...extra });
const pruefung = (r) => r.meldungen.filter((m) => m.id.startsWith("projektierung:pruefung:"));
const KONTEN = [
  { id: K1, email: "a@x.test", drole: "einsatzleiter", aktiv: true },
  { id: K2, email: "b@x.test", drole: "einsatzleiter", aktiv: true },
  { id: ICH, email: "c@x.test", drole: "einsatzleiter", aktiv: true },
];

describe("G2 ② réserve 1 — les comptes de planKonten ne sont pas proposés", () => {
  it("un co-planificateur (dans planKonten) est écarté ; les autres restent", () => {
    expect(pruefKandidaten(KONTEN, () => true, ICH, [K2.toUpperCase()]).map((k) => k.konto)).toEqual([K1]);   // ROUGE sur la base : [K1, K2]
  });
  it("sans planKonten : la liste d'hier", () => {
    expect(pruefKandidaten(KONTEN, () => true, ICH).map((k) => k.konto)).toEqual([K1, K2]);
  });
});

describe("G2 ② réserve 1 — la lecture de l'enveloppe", () => {
  afterEach(() => { vi.resetModules(); vi.doUnmock("../../lib/storage.js"); vi.doUnmock("../../supabase.js"); });
  async function lesen({ huelle, wirft = false }) {
    vi.resetModules();
    vi.doMock("../../lib/storage.js", async (orig) => ({ ...(await orig()), sGet: async () => { if (wirft) throw new Error("x"); return huelle; } }));
    vi.doMock("../../supabase.js", () => ({ supabase: { auth: { getUser: async () => ({ data: { user: { id: ICH } } }) }, rpc: async () => ({ data: KONTEN, error: null }) } }));
    const m = await import("../../modules/projektierung/pruefKonten.js");
    return m.pruefKandidatenLesen("d-1");
  }
  it("planKonten lu dans l'enveloppe du dossier : écarté", async () => {
    expect((await lesen({ huelle: { revision: 1, dossier: { id: "d-1" }, planKonten: [ICH, K2] } })).map((k) => k.konto)).toEqual([K1]);   // ROUGE sur la base
  });
  it("enveloppe sans planKonten (clé serveur AUS, démo) : rien à écarter que soi", async () => {
    expect((await lesen({ huelle: { revision: 1, dossier: { id: "d-1" } } })).map((k) => k.konto)).toEqual([K1, K2]);
  });
  it("lecture qui lève : aucune liste (la cloche va aux profils)", async () => {
    expect(await lesen({ huelle: null, wirft: true })).toEqual([]);
  });
});

describe("G2 ② réserve 2 — le compte nommé n'est plus actif : les profils, comme avant", () => {
  const mit = (aktiveKonten) => projektierungMeldungen({ weeks: [], eintraege: [zeile({ pruefPerson: { konto: K1 } })], heute: "2026-03-09", empfaenger: AN, pruefPerson: true, aktiveKonten });
  it("actif : le compte seul (inchangé)", () => {
    expect(pruefung(mit(aktiveKontenAus({ konten: KONTEN }))).map((m) => m.an)).toEqual([`konto:${K1}`]);
  });
  it("désactivé (aktiv false) : les profils", () => {
    const k = aktiveKontenAus({ konten: KONTEN.map((x) => (x.id === K1 ? { ...x, aktiv: false } : x)) });
    expect(pruefung(mit(k)).map((m) => m.an)).toEqual(AN);   // ROUGE sur la base : [konto:K1] (personne ne la lit)
  });
  it("disparu de la liste : les profils", () => {
    expect(pruefung(mit(aktiveKontenAus({ konten: KONTEN.filter((x) => x.id !== K1) }))).map((m) => m.an)).toEqual(AN);
  });
  it("rien de sûr lu (démo, échec, liste vide) : on ne juge pas — le compte nommé, comme hier", () => {
    for (const l of [{ konten: null }, { konten: [] }, null]) {
      expect(aktiveKontenAus(l)).toBeNull();
      expect(pruefung(mit(aktiveKontenAus(l))).map((m) => m.an)).toEqual([`konto:${K1}`]);
    }
  });
  it("la lecture des comptes n'a lieu que si une ligne zur_pruefung nomme un compte", () => {
    expect(pruefPersonGebraucht([zeile()])).toBe(false);
    expect(pruefPersonGebraucht([zeile({ zustand: "entwurf", pruefPerson: { konto: K1 } })])).toBe(false);
    expect(pruefPersonGebraucht([zeile({ pruefPerson: { konto: K1 } })])).toBe(true);
  });
});
