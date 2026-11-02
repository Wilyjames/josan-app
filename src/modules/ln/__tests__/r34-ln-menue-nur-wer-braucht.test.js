// ============================================================
//  R3.4 · 28.10.2026 (perf boot) — LE CATALOGUE DES DOCUMENTS N'EST TIRÉ AU
//  DÉMARRAGE QUE PAR UN PROFIL DONT LA FILE LIT LE POSTFACH LN.
//  Boot-bank (RTT 250 ms, 2 Mo/s) : chaque profil Disposition lisait
//  `state:dokumente` en entier (8 245 Ko, 2,6 → 8,0 s) par le crochet du menu
//  (`useLnMenueQuellen`, App.jsx) — y compris statistiker, kraftstoff,
//  material…, dont la file jette ces sources (écran `ln` hors d'atteinte).
//   ① `brauchtQuelle` dit exactement ce que `entscheidungenFuer` garde : pour
//     chaque profil, vrai ⇔ une entrée de sa file lit une source LN ;
//   ② crochet inactif : AUCUNE requête n'est armée, rien n'est rendu
//     (ROUGE SANS LE CORRECTIF) ; actif : comme avant ;
//   ③ la coque passe `aktiv` selon le profil.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const abfragen = vi.hoisted(() => []);
vi.mock("@tanstack/react-query", async (orig) => ({
  ...(await orig()),
  useQuery: (o) => { abfragen.push({ key: JSON.stringify(o.queryKey), enabled: o.enabled !== false }); return { data: undefined }; },
}));
vi.mock("react", async (orig) => ({ ...(await orig()), useMemo: (f) => f() }));

const { brauchtQuelle, entscheidungenFuer, ENTSCHEIDUNG_REGELN } = await import("../../../lib/entscheidungen.js");
const { ALLE_PROFILE } = await import("../../../lib/roles.js");
const { LN_MENUE_QUELLEN } = await import("../menueQuellen.js");
const { useLnMenueQuellen } = await import("../postfachLage.js");

beforeEach(() => { abfragen.length = 0; });

describe("R3.4 · le Postfach LN du menu, seulement pour qui le lit", () => {
  it("① brauchtQuelle = ce que garde entscheidungenFuer, profil par profil", () => {
    const ln = new Set(LN_MENUE_QUELLEN);
    const regelLiestLn = new Set(ENTSCHEIDUNG_REGELN.filter((r) => r.quellen.some((q) => ln.has(q))).map((r) => r.regel));
    let ja = 0, nein = 0;
    for (const p of ALLE_PROFILE) {
      const erwartet = entscheidungenFuer(p, {}).some((e) => regelLiestLn.has(e.regel));
      expect(brauchtQuelle(p, LN_MENUE_QUELLEN), p).toBe(erwartet);
      if (erwartet) ja++; else nein++;
    }
    expect(ja).toBeGreaterThan(0);
    expect(nein).toBeGreaterThan(0);
    expect(brauchtQuelle("gibt-es-nicht", LN_MENUE_QUELLEN)).toBe(false);
    expect(brauchtQuelle("master", [])).toBe(false);
  });

  it("② inactif : aucune requête armée, rien rendu ; actif : les requêtes du Postfach", () => {
    const aus = useLnMenueQuellen({ week: null, lnState: {}, aktiv: false });
    expect(aus).toEqual({});
    expect(abfragen.length).toBeGreaterThan(0);
    expect(abfragen.filter((a) => a.enabled), "rien ne part").toEqual([]);
    abfragen.length = 0;
    useLnMenueQuellen({ week: null, lnState: {} });
    expect(abfragen.length).toBeGreaterThan(0);
    expect(abfragen.every((a) => a.enabled)).toBe(true);
  });

  it("③ la coque passe `aktiv` selon le profil", () => {
    const APP = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(APP).toContain("const lnMenue=useLnMenueQuellen({week,lnState:props.lnState,aktiv:brauchtQuelle(drole,LN_MENUE_QUELLEN)});");
  });
});
