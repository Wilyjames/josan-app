// ============================================================
//  SRV1-FEHLER (23.12.2026) — les refus 403 de la production du 22 au 23.12. : l'app ne demande plus ce qu'elle n'a pas le
//  droit de lire, et ne se prive jamais de ce qu'elle a le droit de lire (clé fix:refus_vorab_1218, AN en production).
//   ① les règles du client sont celles du serveur (texte SQL relu) ;
//   ② Unfälle, Verbandbuch, Vertretungsplan : non → aucun appel ; oui → l'appel ; clé AUS → l'appel d'hier ;
//   ③ le passage des Abläufe (verwUnfall.js) : aucun appel pour un compte de bureau sans le droit ;
//   ④ chat : un fil refusé n'éteint pas les autres, et il est redemandé plus tard ;
//   ⑤ un autre compte au même onglet redemande ;
//   ⑥ la suppléance du jour donne le droit : l'appel part ;
//   ⑦ démarrage : on attend l'acteur et les droits au lieu de demander à l'aveugle.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, afterEach, vi } from "vitest";

const rpc = vi.fn();
vi.mock("../../supabase.js", () => ({ supabase: { rpc: (...a) => rpc(...a) } }));

import { setVerlaufAkteur, verlaufAkteur } from "../verlauf.js"; import { _refusVorabSetzen, REGEL } from "../refusVorab1218.js";
import { arbeitsunfallRepository } from "../../modules/arbeitsunfall/repository.js";
import { tagesberichtRepository, vertretungRepository } from "../../modules/tagesbericht/repository.js";
import { umfragenRepository } from "../../modules/chat/umfragen.js";
import { VERW_UNFALL_AUSLOESER } from "../vernetzung/wirkung/verwUnfall.js";
import { EREIGNIS_JOURNAL } from "../vernetzung/ereignis.js";

const MIG = (f) => fs.readFileSync(`supabase/migrations/${f}`, "utf8");
const REFUS = { data: null, error: { code: "42501", message: "Keine Berechtigung" } };
const RECHTE = { "lesen.verbandbuch": ["verwaltung", "lohn", "chefin", "master"], "sonder.vollzugriff": ["chefin", "master"] };
const welt = (o = {}) => ({ an: () => true, geladen: () => true, rollen: (r) => RECHTE[r] || null, karte: () => ({ "ma:arbeitsunfall": "an" }),
  akteur: () => ({ drole: "teamleiter", email: "a@example.invalid" }), buero: () => true, schlafen: async () => {}, ...o });
const als = (drole, o = {}) => welt({ akteur: () => ({ drole, email: `${drole}@example.invalid` }), buero: () => drole !== "mitarbeiter", ...o });
const ergebnis = async (f) => { try { return { ok: await f() }; } catch (e) { return { code: e.code }; } };
const rufe = () => rpc.mock.calls.map((c) => c[0]);

afterEach(() => { setVerlaufAkteur(null); _refusVorabSetzen(null); rpc.mockReset(); });

describe("① les règles sont celles du serveur", () => {
  it("Verbandbuch, eigene Unfälle, Vertretungsplan, Journal", () => {
    const u = MIG("20261113432240_t01_arbeitsunfall_verbandbuch.sql");
    expect(u.split("function public.verbandbuch_lesen(")[1].split("$$;")[0]).toMatch(/arbeitsunfall_an\(\)[\s\S]*hat_recht_fuer\(auth\.uid\(\), 'lesen\.verbandbuch'\)/);
    expect(u.split("function public.arbeitsunfaelle_eigene(")[1].split("$$;")[0]).toContain("public.arbeitsunfall_ich()");
    expect(u.split("function public.arbeitsunfall_ich(")[1].split("$$;")[0]).toContain("not public.team_ma_konto(ich)");
    expect(MIG("20261125200000_tagesbericht_vertretung.sql").split("function public.tagesbericht_vertretungsplan(")[1].split("$$;")[0]).toContain("tagesbericht_vertretung_konto() <> 'leitung'");
    expect(MIG("20261217120600_vernetzung_ereignis.sql").split("function public.vernetzung_ereignis_melden(")[1].split("$$;")[0]).toContain("zwilling_regler_garde()");
  });
});

const FAELLE = [
  ["arbeitsunfaelle_eigene", "teamleiter", "mitarbeiter", () => arbeitsunfallRepository.eigene()],
  ["verbandbuch_lesen", "teamleiter", "verwaltung", () => arbeitsunfallRepository.verbandbuch()],
  ["tagesbericht_vertretungsplan", "einsatzleiter", "chefin", () => vertretungRepository.planLesen({ von: "2026-12-21", bis: "2026-12-27" })],
  ["tagesbericht_team", "qm", "chefin", () => tagesberichtRepository.team({ von: "2026-12-21", bis: "2026-12-27" })],
  ["vernetzung_ereignis_melden", "mitarbeiter", "teamleiter", () => EREIGNIS_JOURNAL({ p_art: "x" })],
];
describe("② qui n'a pas le droit ne demande pas, qui l'a demande", () => {
  it("26.12. : un compte du bureau dans l'app du Mitarbeiter ne demande pas SES Unfälle ni l'état du chat ; un Mitarbeiter sans fiche non plus ; un vrai Mitarbeiter, oui", async () => {
    const maApp = (mehr) => { setVerlaufAkteur({ drole: "mitarbeiter", rolle: "mitarbeiter", name: "Erfunden", maId: "m1", ...mehr }); return als("mitarbeiter", { akteur: verlaufAkteur }); };   // par la vraie porte de la session
    const lesen = () => arbeitsunfallRepository.eigene();
    rpc.mockResolvedValue({ data: [], error: null });
    for (const mehr of [{ kontoRolle: "disposition" }, { kontoOhneAkte: true }]) { _refusVorabSetzen(maApp(mehr)); expect((await ergebnis(lesen)).code).toBe("42501"); }
    _refusVorabSetzen(maApp({ kontoRolle: "disposition" })); await ergebnis(() => umfragenRepository.lesen("k1"));
    expect(rufe()).toEqual([]);
    _refusVorabSetzen(maApp({})); await lesen(); expect(rufe()).toEqual(["arbeitsunfaelle_eigene"]);
    const app = fs.readFileSync("src/legacy/App.jsx", "utf8");
    expect(app).toContain('account.role!=="mitarbeiter"?{kontoRolle:account.role}'); expect(app).toContain("!account.mitarbeiter_id?{kontoOhneAkte:true}");
  });
  for (const [name, ohne, mit, lesen] of FAELLE) {
    it(name, async () => {
      rpc.mockResolvedValue(REFUS);
      _refusVorabSetzen(als(ohne));
      const r = await ergebnis(lesen);
      expect(rufe()).toEqual([]);
      expect(r.code || r.ok.code).toBe("42501");   // un refus, dit comme un refus
      rpc.mockResolvedValue({ data: [], error: null });
      _refusVorabSetzen(als(mit)); await lesen();
      expect(rufe()).toEqual([name]);
      rpc.mockClear(); rpc.mockResolvedValue(REFUS);
      _refusVorabSetzen(als(ohne, { an: () => false })); await ergebnis(lesen); await ergebnis(lesen);
      expect(rufe()).toEqual([name, name]);   // clé AUS : hier
    });
  }
  it("module éteint au serveur : personne ne demande", async () => {
    _refusVorabSetzen(als("verwaltung", { karte: () => ({ "x:y": "an" }) }));
    expect((await ergebnis(() => arbeitsunfallRepository.verbandbuch())).code).toBe("42501");
    expect(rufe()).toEqual([]);
  });
});

describe("③ le passage des Abläufe", () => {
  it("un compte de bureau sans le droit : 0 appel, 0 fait, passage après passage", async () => {
    rpc.mockResolvedValue(REFUS); _refusVorabSetzen(als("teamleiter"));
    const heikel = VERW_UNFALL_AUSLOESER.filter((a) => a.id !== "unfall.nkErfassen");
    for (let i = 0; i < 5; i++) { const cache = new Map(); for (const a of heikel) expect(await a.finden(cache)).toEqual([]); }
    expect(rufe()).toEqual([]);
  });
});

describe("④ un fil du chat refusé n'éteint pas les autres", () => {
  it("fil neuf refusé, l'autre se lit ; le fil neuf est redemandé après 30 s, puis 60 s ; une réponse remet à zéro", async () => {
    let t = 1000, neuDa = false;
    rpc.mockImplementation(async (_n, a) => (a.p_schluessel.includes("neu") && !neuDa ? REFUS : { data: [], error: null }));
    _refusVorabSetzen(als("mitarbeiter", { jetzt: () => t }));
    const neu = () => ergebnis(() => umfragenRepository.lesen("neu")), alt = () => ergebnis(() => umfragenRepository.lesen("alt"));
    expect((await neu()).code).toBe("42501");
    expect(await alt()).toEqual({ ok: [] });
    await neu(); expect(rpc).toHaveBeenCalledTimes(2);
    t += 30000; await neu(); expect(rpc).toHaveBeenCalledTimes(3);
    t += 30000; await neu(); expect(rpc).toHaveBeenCalledTimes(3);
    t += 30000; neuDa = true; expect(await neu()).toEqual({ ok: [] });
    expect(await neu()).toEqual({ ok: [] }); expect(rpc).toHaveBeenCalledTimes(5);
  });
});

describe("⑤ la mémoire d'un refus porte le compte", () => {
  it("un autre compte au même onglet redemande", async () => {
    let wer = "teamleiter"; rpc.mockResolvedValue(REFUS);
    _refusVorabSetzen(welt({ geladen: () => false, akteur: () => ({ drole: wer, email: `${wer}@example.invalid` }) }));   // droits non lus : le serveur juge
    await ergebnis(() => arbeitsunfallRepository.verbandbuch()); await ergebnis(() => arbeitsunfallRepository.verbandbuch());
    expect(rpc).toHaveBeenCalledTimes(1);
    wer = "verwaltung"; rpc.mockResolvedValue({ data: [], error: null });
    expect(await arbeitsunfallRepository.verbandbuch()).toEqual([]);
  });
});

describe("⑥ la suppléance du jour", () => {
  const karte = () => ({ "ma:arbeitsunfall": "an", "fix:vertretung_recht_1217": "an" });
  it("le profil remplacé porte le droit : l'appel part ; sinon non ; la question ne part qu'une fois", async () => {
    rpc.mockResolvedValue({ data: [], error: null });
    const ja = vi.fn(async () => ["verwaltung"]); _refusVorabSetzen(als("teamleiter", { karte, vertretung: ja }));
    await arbeitsunfallRepository.verbandbuch(); await arbeitsunfallRepository.verbandbuch();
    expect(rufe()).toEqual(["verbandbuch_lesen", "verbandbuch_lesen"]); expect(ja).toHaveBeenCalledTimes(1);
    rpc.mockClear(); const nein = vi.fn(async () => []); _refusVorabSetzen(als("teamleiter", { karte, vertretung: nein }));
    for (let i = 0; i < 3; i++) expect((await ergebnis(() => arbeitsunfallRepository.verbandbuch())).code).toBe("42501");
    expect(rufe()).toEqual([]); expect(nein).toHaveBeenCalledTimes(1);
  });
  it("pas lisible : le serveur juge ; un Mitarbeiter ne pose jamais la question", async () => {
    rpc.mockResolvedValue({ data: [], error: null });
    _refusVorabSetzen(als("teamleiter", { karte, vertretung: async () => { throw new Error("weg"); } }));
    expect(await arbeitsunfallRepository.verbandbuch()).toEqual([]); expect(rufe()).toEqual(["verbandbuch_lesen"]);
    rpc.mockClear(); const v = vi.fn(async () => ["verwaltung"]); _refusVorabSetzen(als("mitarbeiter", { karte, vertretung: v }));
    await ergebnis(() => arbeitsunfallRepository.verbandbuch()); expect(rufe()).toEqual([]); expect(v).not.toHaveBeenCalled();
  });
});

describe("⑦ démarrage", () => {
  it("acteur connu après trois tours : le verdict, sans appel à l'aveugle ; jamais connu : le serveur juge", async () => {
    rpc.mockResolvedValue(REFUS); let n = 0;
    _refusVorabSetzen(welt({ akteur: () => (n >= 3 ? { drole: "teamleiter", email: "t@example.invalid" } : null), schlafen: async () => { n += 1; } }));
    expect((await ergebnis(() => arbeitsunfallRepository.eigene())).code).toBe("42501"); expect(rufe()).toEqual([]);
    _refusVorabSetzen(welt({ akteur: () => null })); await ergebnis(() => arbeitsunfallRepository.eigene());
    expect(rufe()).toEqual(["arbeitsunfaelle_eigene"]);
  });
  it("REGEL.BUERO inconnu → null", () => { expect(REGEL.BUERO({ buero: () => null })).toBeNull(); expect(REGEL.BUERO({})).toBeNull(); });
});
