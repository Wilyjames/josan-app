// ============================================================
//  C25 (18.12.2026, journaux prod) — les lectures V3/V4 du lecteur unique ne partent plus pour un compte sans profil
//  du bureau (124 refus 403 « Nur für das Büro » en 24 h). src/lib/vernetzung/leserRpc.js (leserAufruf).
//   ① la règle du client = celle du serveur : BUERO_PROFILE = zwilling_buero_profile() (texte SQL relu), les deux
//      lectures passent par zwilling_regler_garde (« Nur für das Büro », 42501) ;
//   ② clé zwilling:freigabe_vorab_1216 AN : session MA, compte sans profil du bureau → AUCUN appel, null comme un
//      échec de lecture ; compte du bureau → l'appel part ;
//   ③ AN : acteur inconnu → l'appel part une fois ; un refus 42501 n'est plus jamais relancé dans la session ;
//   ④ AUS : l'appel d'hier, à chaque fois, rien n'est retenu ;
//   ⑤ le vrai chemin : vraie clé, vrai freigabe1216 (zwillingBuero), à chaque carte des clés : 0 appel pour la MA.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, afterEach, vi } from "vitest";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { akteurLeserSetzen } from "../../akteurKarte.js";
import { zwillingBuero, _freigabeLeserSetzen } from "../../../modules/zwillingRegler/freigabe1216.js";
import { BUERO_PROFILE } from "../../../modules/zwillingRegler/stand.js";
import { schutzReglerLaden, ablaufStufenLaden, vernetzungLeserKarteSetzen } from "../leser.js";
import { NUR_BUERO, BUERO_LISTE, bueroKonto, leserAufruf, _leserRpcSetzen } from "../leserRpc.js";

const CLE = "zwilling:freigabe_vorab_1216";
const MA = { name: "MA (erfunden)", rolle: "mitarbeiter", drole: "mitarbeiter", droles: [], maId: "ma-1" };
const OHNE = { name: "Konto (erfunden)", drole: "sakra", droles: [] };
const BUERO = { name: "Büro (erfunden)", drole: "kraftstoff", droles: [] };
const refus = () => ({ data: null, error: { code: "42501", message: "Nur für das Büro" } });
const gut = (n) => ({ data: n === "zwilling_schutz_regler_lesen" ? { zeilen: [{ id: "V3.x", art: "stufe", wert: 2 }], darf: false } : { stufen: { a: { stufe: 2, quelle: "eigen" } }, darf: false }, error: null });
const welt = (an, akteur) => ({ an: () => an, akteur: () => akteur });

afterEach(() => { _leserRpcSetzen(); schalterLeserSetzen(null); akteurLeserSetzen(null); _freigabeLeserSetzen(null); vernetzungLeserKarteSetzen(null); });

describe("① la règle du client est celle du serveur", () => {
  it("BUERO_PROFILE = zwilling_buero_profile() ; les deux lectures sont gardées par zwilling_regler_garde (42501)", () => {
    const k = fs.readFileSync("supabase/migrations/20261213030000_zwilling_katalog_verteilung.sql", "utf8");
    const liste = k.match(/function public\.zwilling_buero_profile\(\)[\s\S]*?array\[([^\]]+)\]/)[1].match(/'([a-z_]+)'/g).map((x) => x.slice(1, -1));
    expect([...BUERO_PROFILE]).toEqual(liste);
    expect([...BUERO_LISTE]).toEqual(liste);
    expect(fs.readFileSync("supabase/migrations/20261213090000_zwilling_regler.sql", "utf8")).toMatch(/cardinality\(public\.zwilling_konto_profile\(ich\)\) = 0 then\s+raise exception 'Nur für das Büro' using errcode = '42501'/);
    for (const [datei, f] of [["20261217120200_vernetzung_schutz_regler.sql", "zwilling_schutz_regler_lesen"], ["20261217120300_vernetzung_kette.sql", "zwilling_ablauf_stufen_lesen"]]) {
      const body = fs.readFileSync(`supabase/migrations/${datei}`, "utf8").split(`function public.${f}()`)[1].split("$$;")[0];
      expect(body, f).toContain("ich := public.zwilling_regler_garde();");
    }
    expect([...NUR_BUERO].sort()).toEqual(["zwilling_ablauf_stufen_lesen", "zwilling_schutz_regler_lesen"]);
  });
});

describe("①b la règle de bureau = celle de freigabe1216.js#zwillingBuero", () => {
  it("mêmes verdicts sur les mêmes acteurs", () => {
    const LEITUNG_MA = { name: "Leitung (erfunden)", rolle: "chefin", drole: "chefin", droles: [], maId: "ma-9" };
    for (const a of [MA, OHNE, BUERO, LEITUNG_MA, { drole: "sakra", droles: ["material"] }, null]) {
      _freigabeLeserSetzen(() => a);
      expect(bueroKonto(a), JSON.stringify(a)).toBe(zwillingBuero());
    }
  });
});

describe("② clé AN", () => {
  it("MA et compte sans profil du bureau : aucun appel, null (constantes d'aujourd'hui)", async () => {
    for (const a of [MA, OHNE]) {
      const rpc = vi.fn(async (n) => gut(n));
      _leserRpcSetzen({ q: welt(true, a), rpc });
      expect(await schutzReglerLaden()).toBeNull();
      expect(await ablaufStufenLaden()).toBeNull();
      await expect(leserAufruf("zwilling_schutz_regler_lesen", {})).rejects.toMatchObject({ code: "FREIGABE" });
      expect(rpc).not.toHaveBeenCalled();
    }
  });
  it("compte du bureau : l'appel part, les valeurs sont lues", async () => {
    const rpc = vi.fn(async (n) => gut(n));
    _leserRpcSetzen({ q: welt(true, BUERO), rpc });
    expect(await schutzReglerLaden()).toEqual({ "V3.x": 2 });
    expect(await ablaufStufenLaden()).toEqual({ a: { stufe: 2, quelle: "eigen" } });
    expect(rpc).toHaveBeenCalledTimes(2);
  });
  it("une autre RPC du lecteur n'est pas filtrée", async () => {
    const rpc = vi.fn(async () => ({ data: 1, error: null }));
    _leserRpcSetzen({ q: welt(true, MA), rpc });
    expect(await leserAufruf("vernetzung_pont_lesen", {})).toBe(1);
    expect(rpc).toHaveBeenCalledTimes(1);
  });
});

describe("③ clé AN, acteur inconnu", () => {
  it("l'appel part une fois ; refusé (42501), il n'est plus relancé", async () => {
    const rpc = vi.fn(async () => refus());
    _leserRpcSetzen({ q: welt(true, null), rpc });
    for (let i = 0; i < 5; i++) { expect(await schutzReglerLaden()).toBeNull(); expect(await ablaufStufenLaden()).toBeNull(); }
    expect(rpc).toHaveBeenCalledTimes(2);
    expect(rpc.mock.calls.map((c) => c[0]).sort()).toEqual(["zwilling_ablauf_stufen_lesen", "zwilling_schutz_regler_lesen"]);
  });
  it("une autre erreur (réseau) n'est pas retenue", async () => {
    const rpc = vi.fn(async () => ({ data: null, error: { code: "PGRST000", message: "weg" } }));
    _leserRpcSetzen({ q: welt(true, null), rpc });
    await schutzReglerLaden(); await schutzReglerLaden();
    expect(rpc).toHaveBeenCalledTimes(2);
  });
});

describe("④ clé AUS : comme hier", () => {
  it("l'appel part à chaque fois, même pour la MA, et le refus n'est pas retenu", async () => {
    const rpc = vi.fn(async () => refus());
    _leserRpcSetzen({ q: welt(false, MA), rpc });
    for (let i = 0; i < 3; i++) { expect(await schutzReglerLaden()).toBeNull(); expect(await ablaufStufenLaden()).toBeNull(); }
    expect(rpc).toHaveBeenCalledTimes(6);
  });
});

describe("⑤ le vrai chemin (vraie clé, vrai freigabe1216)", () => {
  const karte = (an) => { const k = an ? { [CLE]: "an" } : {}; schalterLeserSetzen(() => k); };
  it("AN : 0 appel pour la MA et pour un compte sans profil du bureau ; le bureau appelle", async () => {
    karte(true);
    const rpc = vi.fn(async (n) => gut(n));
    _leserRpcSetzen({ rpc });
    for (const a of [MA, OHNE]) {
      akteurLeserSetzen(() => a);
      for (let i = 0; i < 3; i++) { expect(await schutzReglerLaden()).toBeNull(); expect(await ablaufStufenLaden()).toBeNull(); }
    }
    expect(rpc).not.toHaveBeenCalled();
    akteurLeserSetzen(() => BUERO);
    await schutzReglerLaden(); await ablaufStufenLaden();
    expect(rpc).toHaveBeenCalledTimes(2);
  });
  it("AUS : la MA appelle comme hier", async () => {
    karte(false);
    const rpc = vi.fn(async (n) => gut(n));
    _leserRpcSetzen({ rpc });
    akteurLeserSetzen(() => MA);
    await schutzReglerLaden();
    expect(rpc).toHaveBeenCalledTimes(1);
  });
});
