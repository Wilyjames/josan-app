// ============================================================
//  C25 (18.12.2026, journaux prod) — clé fix:refus_vorab_1218 : les lectures que le serveur refuse (42501) ne partent
//  plus pour les profils concernés (src/lib/refusVorab1218.js).
//   ① les règles du client sont celles du serveur (texte SQL relu) ;
//   ② AN, la règle dit non : AUCUN appel pour les 7 lectures, et l'appelant reçoit exactement ce qu'il recevait du
//      refus du serveur (même objet d'erreur ou même [] / { fehler, code }) ;
//   ③ AN, on ne sait pas : l'appel part une fois ; refusé (42501), il n'est plus relancé ; une autre erreur, si ;
//   ④ AUS : l'appel d'hier, à chaque fois ;
//   ⑤ AN, la règle dit oui : l'appel part, la réponse passe ;
//   ⑥ les règles elles-mêmes (droits lus, acteur connu ; sinon « on ne sait pas »).
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, afterEach, vi } from "vitest";

const rpc = vi.fn();
vi.mock("../../supabase.js", () => ({ supabase: { rpc: (...a) => rpc(...a) } }));

import { _refusVorabSetzen, REGEL, vorabRuf, BAUTAGEBUCH_KARTE } from "../refusVorab1218.js";
import { bautagebuchRepository, eintraegeFuerDoku } from "../../modules/bautagebuch/repository.js";
import { statusRepository } from "../../modules/chat/status.js";
import { umfragenRepository } from "../../modules/chat/umfragen.js";
import { termineRepository } from "../../modules/chat/termine.js";
import { ketteRepository } from "../../modules/tagesbericht/zwillingEskalation.js";
import { profilVerteilungRepository } from "../../modules/tagesbericht/profilVerteilung.js";
import { steuerungRepository } from "../../modules/tagesbericht/netzVorschlaege.js";

const MIG = (f) => fs.readFileSync(`supabase/migrations/${f}`, "utf8");
const REFUS = { data: null, error: { code: "42501", message: "Keine Berechtigung" } };
const LESEN = [
  ["bautagebuch_liste", "BAUTAGEBUCH", () => bautagebuchRepository.liste("2026-12-01", "2026-12-14")],
  ["ma_chat_status_lesen", "MA_KONTO", () => statusRepository.lesen("k-1")],
  ["ma_chat_umfragen_lesen", "MA_KONTO", () => umfragenRepository.lesen("k-1")],
  ["ma_chat_termine_lesen", "MA_KONTO", () => termineRepository.lesen("k-1")],
  ["netz_eskalation_lesen", "LEITUNG", () => ketteRepository.lesen()],
  ["netz_zwilling_verlauf", "LEITUNG", () => steuerungRepository.verlauf(28)],
  ["netz_profil_verteilung_lesen", "LEITUNG", () => profilVerteilungRepository.lesen()],
];
// le monde : clé, et le verdict de chaque règle (true / false / null)
const welt = ({ an = true, leitung = null, bautagebuch = null, ma = null } = {}) => ({
  an: () => an, geladen: () => leitung !== null, rollen: () => ["chefin"],
  akteur: () => (ma === null && leitung === null ? null : { drole: ma ? "mitarbeiter" : leitung ? "chefin" : "kraftstoff" }),
  bautagebuch: () => bautagebuch, schlafen: async () => {},
});
const ergebnis = async (f) => { try { return { ok: await f() }; } catch (e) { return { wurf: { code: e.code, message: e.message } }; } };

afterEach(() => { _refusVorabSetzen(null); rpc.mockReset(); });

describe("① la règle du client est celle du serveur", () => {
  it("LEITUNG = tagesbericht_konto 'leitung' (sonder.vollzugriff) ; les trois lectures Netz passent par une garde leitung", () => {
    expect(MIG("20261124210000_tagesbericht_basis.sql")).toMatch(/hat_recht_fuer\(ich, 'sonder\.vollzugriff'\), false\) then return 'leitung'/);
    expect(MIG("20261204100050_netz_eskalation.sql")).toMatch(/tagesbericht_ablauf_konto\(\) is distinct from 'leitung'/);
    expect(MIG("20261207120700_netz_profil_verteilung.sql")).toMatch(/tagesbericht_ablauf_konto\(\) is distinct from 'leitung'/);
    expect(MIG("20261201001100_netz_motor_lauf.sql")).toMatch(/tagesbericht_ablauf_konto\(\) is distinct from 'leitung'/);
    expect(MIG("20261204200010_netz_zwilling_verlauf_g2_t0.sql")).toMatch(/v_wer uuid := public\.netz_motor_leitung\(\);/);
  });
  it("BAUTAGEBUCH = bautagebuch_wer 'buero' (baustellen.write) ; MA_KONTO = team_ma_konto (role mitarbeiter)", () => {
    const b = MIG("20261113432760_t48_bautagebuch_eintrag.sql");
    expect(b).toMatch(/hat_recht_fuer\(ich, 'baustellen\.write'\) then return 'buero'/);
    expect(b.split("function public.bautagebuch_liste(")[1].split("$$;")[0]).toContain("bautagebuch_wer(null, null, null) <> 'buero'");
    expect(MIG("20261108203000_team_anforderungen.sql")).toMatch(/where p\.id = p_profil and p\.role = 'mitarbeiter'/);
    for (const [f, n] of [["20261108220000_ma_chat_status.sql", "ma_chat_status_lesen"], ["20261108220100_ma_chat_umfragen.sql", "ma_chat_umfragen_lesen"], ["20261108220300_ma_chat_termine.sql", "ma_chat_termine_lesen"]])
      expect(MIG(f).split(`function public.${n}(`)[1].split("$$;")[0], n).toContain("not public.team_ma_konto(ich)");
  });
});

describe("② clé AN, la règle dit non : aucun appel, le même résultat que le refus du serveur", () => {
  for (const [name, regel, lesen] of LESEN) {
    it(name, async () => {
      rpc.mockImplementation(async () => REFUS);
      _refusVorabSetzen(welt({ an: false }));   // hier : le serveur refuse
      const hier = await ergebnis(lesen);
      expect(rpc).toHaveBeenCalledTimes(1);
      rpc.mockClear();
      _refusVorabSetzen(welt({ an: true, [regel === "LEITUNG" ? "leitung" : regel === "MA_KONTO" ? "ma" : "bautagebuch"]: false }));
      const jetzt = await ergebnis(lesen);
      expect(rpc).not.toHaveBeenCalled();
      expect(jetzt.wurf ? jetzt.wurf.code : (jetzt.ok && jetzt.ok.code)).toBe("42501");
      expect(Object.keys(jetzt)).toEqual(Object.keys(hier));
      if (jetzt.ok) expect(Object.keys(jetzt.ok).sort()).toEqual(Object.keys(hier.ok).sort());
    });
  }
  it("Dokumentation (eintraegeFuerDoku) : [] comme hier, sans appel", async () => {
    _refusVorabSetzen(welt({ an: true, bautagebuch: false }));
    rpc.mockImplementation(async () => REFUS);
    expect(await eintraegeFuerDoku({ von: "2026-12-01", bis: "2026-12-07" }, { an: true })).toEqual([]);
    expect(rpc).not.toHaveBeenCalled();
  });
});

describe("③ clé AN, on ne sait pas", () => {
  it("l'appel part une fois ; refusé (42501), il n'est plus relancé — pour les 7", async () => {
    rpc.mockImplementation(async () => REFUS);
    _refusVorabSetzen(welt({ an: true }));
    for (let i = 0; i < 4; i++) for (const [, , lesen] of LESEN) await ergebnis(lesen);
    expect(rpc).toHaveBeenCalledTimes(LESEN.length);
    expect(rpc.mock.calls.map((c) => c[0]).sort()).toEqual(LESEN.map((l) => l[0]).sort());
  });
  it("une autre erreur n'est pas retenue", async () => {
    rpc.mockImplementation(async () => ({ data: null, error: { code: "PGRST000", message: "weg" } }));
    _refusVorabSetzen(welt({ an: true }));
    await ergebnis(() => statusRepository.lesen("k-1")); await ergebnis(() => statusRepository.lesen("k-1"));
    expect(rpc).toHaveBeenCalledTimes(2);
  });
});

describe("④ clé AUS : comme hier", () => {
  it("chaque lecture appelle à chaque fois, même refusée, même quand la règle dirait non", async () => {
    rpc.mockImplementation(async () => REFUS);
    _refusVorabSetzen(welt({ an: false, leitung: false, ma: false, bautagebuch: false }));
    for (let i = 0; i < 3; i++) for (const [, , lesen] of LESEN) await ergebnis(lesen);
    expect(rpc).toHaveBeenCalledTimes(3 * LESEN.length);
  });
});

describe("⑤ clé AN, la règle dit oui", () => {
  it("l'appel part, la réponse passe", async () => {
    rpc.mockImplementation(async () => ({ data: [], error: null }));
    _refusVorabSetzen(welt({ an: true, leitung: true, bautagebuch: true }));
    expect(await bautagebuchRepository.liste("2026-12-01", "2026-12-02")).toEqual([]);
    expect(await ketteRepository.lesen()).toEqual([]);
    _refusVorabSetzen(welt({ an: true, ma: true }));
    expect(await statusRepository.lesen("k-1")).toEqual([]);
    expect(rpc).toHaveBeenCalledTimes(3);
  });
});

describe("⑥ les règles", () => {
  const q = (o) => ({ geladen: () => true, rollen: () => ["chefin", "master"], akteur: () => null, bautagebuch: () => null, ...o });
  it("LEITUNG : un profil du compte (drole ou droles) porte sonder.vollzugriff ; droits non lus ou acteur inconnu → null", () => {
    expect(REGEL.LEITUNG(q({ akteur: () => ({ drole: "kraftstoff", droles: [] }) }))).toBe(false);
    expect(REGEL.LEITUNG(q({ akteur: () => ({ drole: "kraftstoff", droles: ["master"] }) }))).toBe(true);
    expect(REGEL.LEITUNG(q({ akteur: () => ({ drole: "chefin" }) }))).toBe(true);
    expect(REGEL.LEITUNG(q({ geladen: () => false, akteur: () => ({ drole: "kraftstoff" }) }))).toBeNull();
    expect(REGEL.LEITUNG(q({}))).toBeNull();
    expect(REGEL.LEITUNG(q({ rollen: () => null, akteur: () => ({ drole: "kraftstoff" }) }))).toBeNull();
  });
  it("MA_KONTO : session Mitarbeiter → oui ; bureau → non ; inconnu → null", () => {
    expect(REGEL.MA_KONTO(q({ akteur: () => ({ drole: "mitarbeiter" }) }))).toBe(true);
    expect(REGEL.MA_KONTO(q({ akteur: () => ({ rolle: "mitarbeiter", drole: "x" }) }))).toBe(true);
    expect(REGEL.MA_KONTO(q({ akteur: () => ({ drole: "teamleiter" }) }))).toBe(false);
    expect(REGEL.MA_KONTO(q({}))).toBeNull();
  });
  it("BAUTAGEBUCH : la règle de bautagebuchDarf (carte doku:bautagebuch, puis baustellen.write)", () => {
    const b = (o) => ({ geladen: () => true, rollen: () => ["einsatzleiter", "chefin"], akteur: () => null, karte: () => ({}), ...o });
    expect(REGEL.BAUTAGEBUCH(b({ karte: () => ({ "x:y": "an" }), akteur: () => ({ drole: "einsatzleiter" }) }))).toBe(false);   // carte lue, module éteint
    expect(REGEL.BAUTAGEBUCH(b({ karte: () => ({ [BAUTAGEBUCH_KARTE]: "an" }), akteur: () => ({ drole: "lohn" }) }))).toBe(false);
    expect(REGEL.BAUTAGEBUCH(b({ karte: () => ({ [BAUTAGEBUCH_KARTE]: "an" }), akteur: () => ({ drole: "lohn", droles: ["einsatzleiter"] }) }))).toBe(true);
    expect(REGEL.BAUTAGEBUCH(b({ karte: () => ({ [BAUTAGEBUCH_KARTE]: "an" }) }))).toBeNull();   // acteur inconnu
    expect(REGEL.BAUTAGEBUCH(b({ geladen: () => false, akteur: () => ({ drole: "lohn" }) }))).toBeNull();   // carte vide, droits non lus
  });
  it("mêmes verdicts que projekte/behinderungKandidaten.js#bautagebuchDarf sur les mêmes sources", async () => {
    const { bautagebuchDarf } = await import("../../modules/projekte/behinderungKandidaten.js");
    const faelle = [
      [{}, true, ["einsatzleiter"], { drole: "lohn" }], [{ [BAUTAGEBUCH_KARTE]: "an" }, true, ["einsatzleiter"], { drole: "lohn" }],
      [{ [BAUTAGEBUCH_KARTE]: "an" }, true, ["einsatzleiter"], { drole: "einsatzleiter" }], [{ [BAUTAGEBUCH_KARTE]: "aus" }, true, ["lohn"], { drole: "lohn" }],
      [{ [BAUTAGEBUCH_KARTE]: "an" }, false, null, { drole: "lohn" }], [{ [BAUTAGEBUCH_KARTE]: "an" }, true, ["lohn"], null],
    ];
    for (const [k, g, r, a] of faelle) {
      const quellen = { geladen: () => g, rollen: () => r, akteur: () => a, karte: () => k };
      expect(REGEL.BAUTAGEBUCH(quellen), JSON.stringify([k, g, r, a])).toBe(bautagebuchDarf({ geladen: () => g, rollen: () => r, akteur: () => a, karte: () => k }));
    }
  });
  it("une règle qui lève compte pour « on ne sait pas » : l'appel part", async () => {
    _refusVorabSetzen({ ...welt({ an: true }), akteur: () => { throw new Error("x"); } });
    const ruf = vi.fn(async () => 1);
    expect(await vorabRuf("ma_chat_status_lesen", REGEL.MA_KONTO, ruf)).toBe(1);
    expect(ruf).toHaveBeenCalledTimes(1);
  });
});
