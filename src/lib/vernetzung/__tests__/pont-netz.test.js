// ============================================================
//  LOT 59 (18.12.2026, B) — le pont, domaine netz, sans base.
//   ① partage complet des 30 (table netz, « nicht » avec raison, registre, retour : une seule place) ;
//   ② la méthode de kettenRepository existe sur l'objet exporté et s'enveloppe ;
//   ③ RPC du Tagesbericht : chacun sa condition (Leitung vs soi ; « stand » ; « bestaetigen ») ; erreur → rien ;
//   ④ Ketten : par sorte de chaîne ; refus (kRefus) → rien.
//  Données inventées. Rejoué en UTC et Europe/Berlin.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { ENDE } from "../ereignisse.gen.js";
import { ABLAUF_DOMAENE } from "../domaenen.gen.js";
import { PONT_VERLAUF, PONT_RPC, PONT_REPO, PONT_RETOUR, PONT_LADER } from "../pont.gen.js";
import { NETZ, NETZ_EXPLIZIT, NETZ_NICHT } from "../pontDomaenen/netz.js";
import { PONT_DOMAENEN } from "../pontDomaenen/index.js";
import { repoUmhuellen, rpcUmhuellen } from "../pont.js";
import { pontHoererSetzen, _bancPontLeeren } from "../pontHoerer.js";

const warte = () => new Promise((r) => setTimeout(r, 0));
let gehoert;
beforeEach(() => { _bancPontLeeren(); gehoert = []; pontHoererSetzen((...a) => { gehoert.push(a); }); });
const generisch = new Set([...Object.values(PONT_VERLAUF), ...Object.values(PONT_RPC), ...Object.values(PONT_REPO)].flat());
const ende = () => gehoert.filter((g) => g[0] === "ende").map((g) => [g[1], g[2].ref]);

describe("LOT 59 · ① partage du domaine netz", () => {
  it("chaque Ablauf netz avec suite a exactement une place", () => {
    const netz = Object.keys(ENDE).filter((a) => ABLAUF_DOMAENE[a] === "netz");
    const tabelle = new Set(NETZ.map((e) => e.ablauf));
    expect(netz.filter((a) => !generisch.has(a) && !PONT_RETOUR.includes(a)).length).toBe(30);
    for (const a of netz) expect([generisch.has(a), tabelle.has(a), NETZ_EXPLIZIT.includes(a), a in NETZ_NICHT, PONT_RETOUR.includes(a)].filter(Boolean).length, a).toBe(1);
    expect(NETZ.length).toBe(6); expect(Object.keys(NETZ_NICHT).length).toBe(24);
    expect(PONT_DOMAENEN.netz).toBe(NETZ);
  });
});

describe("LOT 59 · ② sur les vrais modules", () => {
  it("kettenRepository.vorbereiten existe et s'enveloppe", async () => {
    const r = await repoUmhuellen(PONT_LADER, { netz: NETZ });
    expect(r.fehlt).toEqual([]); expect(r.gesetzt).toBe(Object.keys(PONT_REPO).length + NETZ.filter((e) => e.objekt).length);
  }, 120000);
});

describe("LOT 59 · ③ RPC du Tagesbericht", () => {
  it("conditions ; erreur → rien", async () => {
    let fehler = false;
    const c = { rpc: () => ({ then: (ok) => Promise.resolve(fehler ? { data: null, error: { code: "42501" } } : { data: { ok: true }, error: null }).then(ok) }) };
    expect(rpcUmhuellen(c, { netz: NETZ })).toBe(true);
    await c.rpc("tagesbericht_text_schwaerzen", { p_profil: null, p_datum: "2026-12-14", p_feld: "verlauf" });
    await c.rpc("tagesbericht_text_schwaerzen", { p_profil: "P-1", p_datum: "2026-12-14", p_feld: "text" });
    await c.rpc("tagesbericht_ziele_schreiben", { p_ops: [{ art: "anlegen", titel: "X" }] });
    await c.rpc("tagesbericht_ziele_schreiben", { p_ops: [{ art: "stand", ziel_id: "Z-1", stand: 50, version: 3 }] });
    await c.rpc("tagesbericht_zielgespraech_schreiben", { p_op: { art: "stellungnahme", id: "G-1" } });
    await c.rpc("tagesbericht_zielgespraech_schreiben", { p_op: { art: "bestaetigen", id: "G-1", version: 2 } });
    await c.rpc("netz_steuerung_anwenden", { p_simulation: "SIM-1", p_werte: {} });
    fehler = true; await c.rpc("netz_steuerung_anwenden", { p_simulation: "SIM-2" });
    await warte();
    expect(ende()).toEqual([["D2.tagesbericht.dialogGF", "P-1:2026-12-14:text"], ["D2.tagesbericht.zielStandMelden", "Z-1:3"],
      ["D2.tagesbericht.zielgespraechPerson", "G-1:2"], ["D2.tagesbericht.netzLernen", "SIM-1"]]);
  });
});

describe("LOT 59 · ④ Ketten", () => {
  it("par sorte de chaîne ; refus → rien", async () => {
    const repo = { vorbereiten: async ({ kette }) => (kette === "kaputt" ? { refus: { code: "unbekannte_kette" } } : { neu: true, kette: { id: `K-${kette}` } }) };
    await repoUmhuellen({}, { netz: NETZ.map((e) => (e.objekt ? { ...e, lader: async () => ({ kettenRepository: repo }) } : e)) });
    for (const k of ["aufnahme", "erneuerung_nachweis", "abwesenheit", "kaputt"]) await repo.vorbereiten({ kette: k });
    await warte();
    expect(ende()).toEqual([["D5.ketten.aufnahme", "K-aufnahme"], ["D5.ketten.erneuerungNachweis", "K-erneuerung_nachweis"]]);
  });
});
