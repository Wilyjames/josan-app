// ============================================================
//  Lot 26 (compte 3, K-CONCEPT-FIN-E, 20.12.2026) — concept 17.4 l. 1346 : « Disposition, ressources, métier et direction
//  valident chacun leur part ». Clé concept:v2_pilot_passage_1220 (AUS).
//  ① AUS (absente, "aus", "AN", true) : crochet null, aucune lecture ; modèle et carte identiques à l'octet ;
//  ② AN sans table (migration non posée) : « nicht hinterlegt », les quatre points restent « nicht gemessen » ;
//  ③ AN avec lignes : la dernière ligne d'un point compte ; profil ≠ profil du point → ignorée ; quatre « ja » + preuves
//     → Vorbereitung ; un « nein » → Pilot bleibt nur lesen ;
//  ④ seul le profil du point voit ses boutons ; l'écriture porte le profil du point ; dates TT.MM.JJJJ (Berlin) ;
//  ⑤ interface : aucun <select>, pas de px sauf 1px, pas de lookbehind ; aucun identifiant de compte affiché.
//  Données inventées. Le banc pglite de la migration : pilot-passage-1220-pglite.test.js.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest"; import "../../../../lib/rechte.js"; import "../../../../lib/fixProfileSicht1216.js";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { V2Pilot } from "../../ansicht/pilot/V2Pilot.jsx";
import { PilotBrancheTor, PilotBrancheInhalt } from "../../ansicht/pilotbranche/PilotBranche.jsx";
import { brancheModell } from "../branche.js";
import { passageEntscheiden } from "../pilot1218.js";
import { SCHLUESSEL, UEBERGANG } from "../plan.js";
import { V2_PILOT_PASSAGE, passageAn, passageModell, passagePorten, PUNKT_PROFIL, PUNKTE, meinPunkt, tagDe, tabelleFehlt, usePassage1220 } from "../passage1220.js";

afterEach(() => { schalterLeserSetzen(null); vi.doUnmock("react"); vi.resetModules(); });

const PILOT = "concept:v2_pilot_1218";
const PROPS = { karte: {}, heute: "2026-12-22", ich: { drole: "chefin", id: "k" } };
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const Z = (punkt, wert, am, profil = PUNKT_PROFIL[punkt]) => ({ punkt, wert, profil, am });
const alleJa = () => PUNKTE.map((k) => Z(k, true, "2026-12-20T10:00:00Z"));
const fakeClient = ({ data = [], error = null, insertError = null } = {}) => {
  const calls = [];
  const kette = { select: (c) => (calls.push(["select", c]), kette), order: () => kette, limit: () => Promise.resolve({ data, error }),
    insert: (r) => (calls.push(["insert", r]), Promise.resolve({ error: insertError })) };
  return { calls, client: { from: (t) => (calls.push(["from", t]), kette) } };
};
/** Rend le crochet une fois (SSR, sans effet) et renvoie sa valeur. */
const einmal = (opts) => { let v; const C = () => { v = usePassage1220(opts); return null; }; renderToStaticMarkup(h(C)); return v; };

describe("lot 26 — la clé dans le plan et sa fiche", () => {
  it("une ligne dans plan.js, une fiche docs/schalter, livrée AUS", () => {
    const l = SCHLUESSEL.filter((s) => s.key === V2_PILOT_PASSAGE);
    expect(l).toHaveLength(1);
    expect(l[0].sieht).toEqual(["chefin", "master"]);
    const f = fs.readFileSync(path.join(process.cwd(), "docs/schalter/concept-v2-pilot-passage-1220.md"), "utf8");
    expect(f).toMatch(/\*\*Profil\*\*/);
    expect(f).toMatch(/Livrée : AUS/);
    expect(passageAn()).toBe(false);
  });
  it("les quatre points à rôle viennent de plan.js UEBERGANG (une seule source)", () => {
    expect(PUNKT_PROFIL).toEqual({ disposition_geprueft: "einsatzleiter", ressourcen_bestaetigt: "fuhrpark", fach_validiert: "master", direktion_entscheidet: "chefin" });
    expect(PUNKTE).toEqual(UEBERGANG.filter((u) => u.wer).map((u) => u.key));
  });
});

describe("① clé AUS : rien lu, carte identique à l'octet", () => {
  for (const wert of [undefined, "aus", "AN", true]) {
    it(`valeur ${String(wert)} : crochet null ; modèle et balisage identiques`, () => {
      const karte = { [PILOT]: "an" };
      if (wert !== undefined) karte[V2_PILOT_PASSAGE] = wert;
      schalterLeserSetzen(() => karte);
      const lesen = vi.fn(); const setzen = vi.fn();
      expect(einmal({ porten: { lesen, setzen } })).toBe(null);
      expect(lesen).not.toHaveBeenCalled();
      const vorher = brancheModell({ karte: PROPS.karte, heute: PROPS.heute, ich: PROPS.ich, vergleich: null });
      expect(brancheModell({ karte: PROPS.karte, heute: PROPS.heute, ich: PROPS.ich, vergleich: null, rollen: undefined })).toEqual(vorher);
      const html = renderToStaticMarkup(h(PilotBrancheTor, { ...PROPS, passagePorten: { lesen, setzen } }));
      expect(html).toBe(renderToStaticMarkup(h(PilotBrancheInhalt, { m: vorher })));
      expect(html).not.toContain("data-pilot=\"branche-freigabe\"");
      expect(lesen).not.toHaveBeenCalled();
    });
  }
  it("écran Pilot complet : même balisage sans la clé et avec la clé à « aus »", () => {
    schalterLeserSetzen(() => ({ [PILOT]: "an" }));
    const a = renderToStaticMarkup(h(V2Pilot, { ich: { drole: "chefin" }, heute: "2026-12-22" }));
    schalterLeserSetzen(() => ({ [PILOT]: "an", [V2_PILOT_PASSAGE]: "aus" }));
    const b = renderToStaticMarkup(h(V2Pilot, { ich: { drole: "chefin" }, heute: "2026-12-22" }));
    expect(a.length).toBeGreaterThan(500);
    expect(b).toBe(a);
  });
  it("crochet (hooks simulés) : AUS → l'effet ne lit rien ; AN → l'effet lit une fois", async () => {
    const effekte = [];
    vi.resetModules();
    vi.doMock("react", async (orig) => ({ ...(await orig()), useState: (i) => [typeof i === "function" ? i() : i, () => {}], useCallback: (f) => f, useEffect: (f) => effekte.push(f) }));
    const { usePassage1220: hook } = await import("../passage1220.js");
    const lesen = vi.fn(async () => ({ fehlt: true }));
    expect(hook({ an: () => false, porten: { lesen } })).toBe(null);
    for (const f of effekte.splice(0)) f();
    expect(lesen).not.toHaveBeenCalled();
    const v = hook({ an: () => true, porten: { lesen } });
    expect(v.modell.stand).toBe("laedt");
    for (const f of effekte.splice(0)) f();
    expect(lesen).toHaveBeenCalledTimes(1);
  });
});

describe("② clé AN, table absente : « nicht hinterlegt »", () => {
  for (const code of ["42P01", "PGRST205"]) {
    it(`erreur ${code} → { fehlt } → nicht hinterlegt, rien ne vaut « ja »`, async () => {
      const { client } = fakeClient({ data: null, error: { code, message: "x" } });
      const roh = await passagePorten(async () => client).lesen();
      expect(roh).toEqual({ fehlt: true });
      const pm = passageModell(roh);
      expect(pm.stand).toBe("nicht_hinterlegt");
      expect(pm.rollen).toBe(null);
      const m = brancheModell({ ...PROPS, vergleich: null });
      const html = renderToStaticMarkup(h(PilotBrancheInhalt, { m, passage: { modell: pm, setzen: () => {}, meldung: null }, profil: "chefin" }));
      expect(html).toContain('data-freigabe="nicht_hinterlegt"');
      expect(html).toContain("nicht hinterlegt");
      expect(html).not.toContain("Ja, freigeben");
      expect(m.p4.naechste).toBe("lesepilot");
      expect(m.p4.gruende.filter((g) => /nicht gemessen$/.test(g))).toHaveLength(6);
    });
  }
  it("autre erreur → nicht gelesen ; en cours → laedt", async () => {
    const { client } = fakeClient({ data: null, error: { code: "57014" } });
    expect(passageModell(await passagePorten(async () => client).lesen()).stand).toBe("nicht_gelesen");
    expect(passageModell(null).stand).toBe("laedt");
    expect(tabelleFehlt({ code: "42501" })).toBe(false);
  });
  it("clé AN sous l'hôte : la section est montée (SSR : « wird gelesen »)", () => {
    schalterLeserSetzen(() => ({ [PILOT]: "an", [V2_PILOT_PASSAGE]: "an" }));
    const html = renderToStaticMarkup(h(PilotBrancheTor, { ...PROPS, passagePorten: { lesen: vi.fn(), setzen: vi.fn() } }));
    expect(html).toContain('data-freigabe="laedt"');
  });
});

describe("③ clé AN, lignes lues", () => {
  it("la dernière ligne d'un point compte ; un profil faux est ignoré", () => {
    const pm = passageModell({ zeilen: [Z("disposition_geprueft", false, "2026-12-19T08:00:00Z"), Z("disposition_geprueft", true, "2026-12-20T08:00:00Z"),
      Z("fach_validiert", true, "2026-12-20T09:00:00Z", "chefin"), Z("unbekannt", true, "2026-12-20T09:00:00Z", "chefin")] });
    expect(pm.rollen).toEqual({ disposition_geprueft: true, ressourcen_bestaetigt: null, fach_validiert: null, direktion_entscheidet: null });
  });
  it("quatre « ja » et les trois preuves → Vorbereitung ; un « nein » → Pilot bleibt auf Lesen", () => {
    const ja = passageModell({ zeilen: alleJa() }).rollen;
    expect(passageEntscheiden({ abweichungen: [], recetteGruen: true, stoppGetestet: true, rollen: ja }).naechste).toBe("vorbereitung");
    const nein = passageModell({ zeilen: [...alleJa(), Z("ressourcen_bestaetigt", false, "2026-12-21T10:00:00Z")] }).rollen;
    const p = passageEntscheiden({ abweichungen: [], recetteGruen: true, stoppGetestet: true, rollen: nein });
    expect(p.naechste).toBe("lesepilot");
    expect(p.gruende).toEqual(["Ressourcen haben die Kapazitäten bestätigt: nein"]);
  });
  it("brancheModell transmet `rollen` à la décision", () => {
    const rollen = passageModell({ zeilen: alleJa() }).rollen;
    const ohne = brancheModell({ ...PROPS, vergleich: null });
    const mit = brancheModell({ ...PROPS, vergleich: null, rollen });
    expect(ohne.p4.gruende.some((g) => g.startsWith("Disposition hat"))).toBe(true);
    expect(mit.p4.gruende.some((g) => g.startsWith("Disposition hat"))).toBe(false);
  });
});

describe("④ gestes et affichage", () => {
  const pm = passageModell({ zeilen: [Z("direktion_entscheidet", true, "2026-12-20T23:30:00Z")] });
  const zeig = (profil) => renderToStaticMarkup(h(PilotBrancheInhalt, { m: brancheModell({ ...PROPS, vergleich: null }), passage: { modell: pm, setzen: () => {}, meldung: null }, profil }));
  it("seul le profil du point voit ses boutons", () => {
    expect(meinPunkt("chefin")).toBe("direktion_entscheidet");
    expect(meinPunkt("teamleiter")).toBe(null);
    expect(zeig("chefin")).toContain('data-freigabe-mein="direktion_entscheidet"');
    expect(zeig("teamleiter")).not.toContain("Ja, freigeben");
    expect(zeig("master")).toContain('data-freigabe-mein="fach_validiert"');
  });
  it("date en TT.MM.JJJJ de Berlin (23:30 UTC le 20.12 = 21.12 à Berlin)", () => {
    expect(tagDe("2026-12-20T23:30:00Z")).toBe("21.12.2026");
    expect(tagDe("x")).toBe(null);
    expect(zeig("chefin")).toContain("21.12.2026");
  });
  it("l'écriture porte le profil du point ; point inconnu ou valeur non booléenne refusés sans réseau", async () => {
    const { client, calls } = fakeClient();
    const P = passagePorten(async () => client);
    expect(await P.setzen("fach_validiert", true)).toEqual({ ok: true });
    expect(calls).toContainEqual(["insert", { punkt: "fach_validiert", wert: true, profil: "master" }]);
    const n = calls.length;
    expect(await P.setzen("autre", true)).toEqual({ fehler: true });
    expect(await P.setzen("fach_validiert", "ja")).toEqual({ fehler: true });
    expect(calls).toHaveLength(n);
    const { client: c2 } = fakeClient({ insertError: { code: "42501" } });
    expect(await passagePorten(async () => c2).setzen("fach_validiert", true)).toEqual({ fehler: true, code: "42501", fehlt: false });
  });
  it("lecture : seules les colonnes point, oui/non, profil, heure (aucun compte)", async () => {
    const { client, calls } = fakeClient({ data: [{ ...Z("fach_validiert", true, "2026-12-20T09:00:00Z"), von: "00000000-0000-4000-8000-000011110001" }] });
    const roh = await passagePorten(async () => client).lesen();
    expect(calls).toContainEqual(["select", "punkt, wert, profil, am"]);
    const html = renderToStaticMarkup(h(PilotBrancheInhalt, { m: brancheModell({ ...PROPS, vergleich: null }), passage: { modell: passageModell(roh), setzen: () => {}, meldung: null }, profil: "chefin" }));
    expect(html).not.toMatch(UUID);
  });
});

describe("⑤ règles d'interface", () => {
  it("aucun <select>, pas de px sauf 1px, pas de lookbehind dans les fichiers du lot", () => {
    for (const f of ["src/modules/v2/pilot/passage1220.js", "src/modules/v2/ansicht/pilotbranche/PilotBranche.jsx", "src/modules/v2/ansicht/pilotbranche/PassageFreigabe.jsx"]) {
      const s = fs.readFileSync(path.join(process.cwd(), f), "utf8");
      expect(s, f).not.toMatch(/<select/);
      expect((s.match(/\d+px/g) || []).filter((x) => x !== "1px"), f).toEqual([]);
      expect(s, f).not.toMatch(/\(\?<[=!]/);
    }
  });
});

describe("⑥ preuve TEXTE de la migration écrite (la preuve PGlite : NON PROUVÉ (PGlite, n°46), script à jouer par COORD2)", () => {
  const B = "docs/plan-1217/compte3/besoins/concept-v2-pilot-passage-1220";
  const UP = fs.readFileSync(path.join(process.cwd(), `${B}.sql`), "utf8");
  const DOWN = fs.readFileSync(path.join(process.cwd(), `${B}.down.sql`), "utf8");
  const code = (s) => s.split("\n").filter((l) => !/^\s*--/.test(l)).join("\n");
  it("supabase/ : le seul fichier du lot, au texte écrit, sous le nom proposé", () => {
    const migs = fs.readdirSync(path.join(process.cwd(), "supabase/migrations"));
    expect(migs.filter((f) => /pilot_passage|506100/.test(f))).toEqual(["20261220700000_v2_pilot_passage_1220.sql"]);   // en production depuis, rangé le 24.12.2026
    expect(fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261220700000_v2_pilot_passage_1220.sql"), "utf8")).toContain(UP);
    expect(UP).toMatch(/20261220700000_v2_pilot_passage_1220\.sql/);
    // h79 (COORD2) : garde « nom proposé postérieur à la dernière migration » retirée — d autres migrations (20261221900000) sont posées depuis ; le nom proposé sera renuméroté à la pose.
  });
  it("idempotent : chaque objet est créé « if not exists » / « or replace », chaque politique et déclencheur d'abord retirés", () => {
    const c = code(UP);
    expect(c).not.toMatch(/create table (?!if not exists)/i);
    expect(c).not.toMatch(/create index (?!if not exists)/i);
    expect(c).not.toMatch(/create function/i);
    for (const n of ["v2_pilot_passage_lesen", "v2_pilot_passage_setzen"]) expect(c).toMatch(new RegExp(`drop policy if exists ${n}`));
    expect(c).toMatch(/drop trigger if exists v2_pilot_passage_stempel/);
    expect(c).toMatch(/on conflict \(tabelle\) do nothing/);
  });
  it("RLS par rôle : activée, lecture et écriture seules, seule fonction de rôle existante zwilling_konto_profile", () => {
    const c = code(UP);
    expect(c).toMatch(/enable row level security/);
    expect(c).toMatch(/for select to authenticated/);
    expect(c).toMatch(/for insert to authenticated/);
    expect(c).not.toMatch(/for (update|delete|all)/i);
    expect(c).toMatch(/grant select, insert on table public\.v2_pilot_passage_validierung to authenticated/);
    const rufe = [...new Set([...c.matchAll(/public\.(\w+)\(/g)].map((m) => m[1]))].filter((f) => !f.startsWith("v2_pilot_passage"));
    expect(rufe.sort()).toEqual(["zwilling_konto_profile"]);
    expect(c).not.toMatch(/create or replace function public\.(?!v2_pilot_passage)/);
  });
  it("aucune donnée de paie ni nom ni texte libre ; l'inverse retire chaque objet créé", () => {
    const tabelle = code(UP).match(/create table if not exists public\.v2_pilot_passage_validierung \(([\s\S]*?)\n\);/)[1];
    expect(tabelle.match(/^\s+(\w+)\s/gm).map((x) => x.trim())).toEqual(["id", "punkt", "wert", "profil", "von", "am"]);   // aucune colonne de nom, de texte libre, de montant
    expect(code(UP)).not.toMatch(/lohn|betrag|gehalt/i);
    for (const f of ["v2_pilot_passage_stempel()", "v2_pilot_passage_darf(text)", "v2_pilot_passage_sieht()", "v2_pilot_passage_profil(text)", "v2_pilot_passage_an()"]) expect(DOWN).toContain(`drop function if exists public.${f}`);
    expect(DOWN).toMatch(/drop table if exists public\.v2_pilot_passage_validierung/);
    expect(DOWN).toMatch(/delete from public\.tabellen_klassen where tabelle = 'v2_pilot_passage_validierung'/);
    expect([...code(UP).matchAll(/create or replace function public\.(\w+)/g)].length).toBe(5);
  });
});
