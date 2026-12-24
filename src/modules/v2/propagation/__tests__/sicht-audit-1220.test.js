// ============================================================
//  n°105 · LOT 17 · concept:v2_sicht_audit_1220 (compte 3, 20.12.2026) — concept §16.5 : le journal des lectures.
//  ① clé AUS : la fiche du dossier (SignalMarken) = la RÉFÉRENCE (rendu sans la clé) à l'octet ; sichtAuditDazu = null ;
//     sichtAuditMelden ne met rien en file, aucun minuteur, aucun envoi ; fuerKanalMitAudit = fuerKanal, sink jamais appelé ;
//  ② AN : une ligne { was, geste, kanal } — JAMAIS un nom, un profil, un contenu ; doublon dans la fenêtre ignoré ; envoi par
//     paquets de 50 ; migration absente (42883 / PGRST202) ou clé serveur éteinte (55000) : le journal se tait, la lecture passe ;
//  ③ sichtAuditZeile / fuerKanalMitAudit : passe par auditEintrag ; un verdict invisible au lecteur n'est pas noté ;
//  ④ le montage : la fiche du dossier (clé AN) note UNE lecture par effet ; la marque ne rend aucun nœud ;
//  ⑤ la migration écrite (texte) ; ⑥ plan.js : une ligne ; une fiche.
//  Données INVENTÉES. Joué en UTC et en Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { echtStand } from "../../anschluss/__tests__/_echtWelt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { alsProfil, rechteLeeren } from "../../anschluss/__tests__/_rechte.js";
import { V2_SIGNAL_ZUSTAENDE } from "../../anschluss/schalter.js";
import { _markenLeeren, markenTorSetzen } from "../../anschluss/marken.js";
import { SignalMarken } from "../../anschluss/SignalMarken.jsx";
import { V2_DOSSIER_AKTE_SCHALTER } from "../audit12.js";
import { fuerKanal, fuerKanalMitAudit, sichtAuditZeile, auditEintrag, SICHT_GESTEN } from "../sichtbarkeit.js";
import { fnv64 } from "../../kern/verdikt.js";
import { V2_SICHT_AUDIT, sichtAuditAn, sichtAuditMelden, sichtAuditSenden, sichtAuditStand, _sichtAuditLeeren, MAX_JE_SENDUNG, DOPPELT_MIN, RPC } from "../../anschluss/sichtAudit1220.js";
import { sichtAuditDazu, SichtAuditMarke } from "../../anschluss/SichtAuditMarke1220.jsx";
import { appTorSetzen, _appTorLeeren } from "../../kern/appTor.js";

afterEach(() => { rechteLeeren(); schalterLeserSetzen(null); _markenLeeren(); markenTorSetzen(null); _sichtAuditLeeren(); _appTorLeeren(); vi.useRealTimers(); vi.doUnmock("react"); vi.resetModules(); });
const MITTWOCH_NEIN = () => { const s = echtStand(); for (const [id, t] of Object.entries(s.verf)) if (id !== "e04") t["2026-12-16"] = "nein"; return s; };
const OST = "KW51-2026|2|2";
const D = "dossier:schicht:schicht|kw51-2026|2|2";
const bild = () => r(h(SignalMarken, { stand: MITTWOCH_NEIN(), engagementId: OST, profil: "chefin" }));
const karte = (extra) => schalterLeserSetzen(() => ({ [V2_SIGNAL_ZUSTAENDE]: "an", ...extra }));
const JETZT = 29440000;
const NAMEN = /Erika|Mustermann|Anna|Arndt|chefin|master|@/;
const client = (antworten = []) => { const rufe = []; return { rufe, rpc: async (n, a) => { rufe.push({ n, a }); return antworten.length ? antworten.shift() : { data: a.p_eintraege.length, error: null }; } }; };

describe("① clé AUS : rien, à l'octet", () => {
  it("la fiche du dossier : sans la clé = clé « aus » / « AN » / true ; aucune ligne en file", () => {
    alsProfil("chefin");
    for (const akte of [{}, { [V2_DOSSIER_AKTE_SCHALTER]: "an" }]) {
      karte(akte); const ref = bild();
      for (const v of ["aus", "AN", true, "true"]) {
        karte({ ...akte, [V2_SICHT_AUDIT]: v });
        expect(bild()).toBe(ref);
      }
    }
    expect(sichtAuditStand()).toEqual({ wartend: 0, gesendet: 0, stumm: null });
  });
  it("sichtAuditDazu / sichtAuditMelden / fuerKanalMitAudit : null, rien en file, aucun minuteur, sink jamais appelé", () => {
    vi.useFakeTimers();
    schalterLeserSetzen(() => ({ [V2_SICHT_AUDIT]: "aus" }));
    expect(sichtAuditAn()).toBe(false);
    expect(sichtAuditDazu(D, "chefin")).toBe(null);
    expect(sichtAuditDazu(D, "chefin", { an: () => { throw new Error("x"); } })).toBe(null);
    expect(sichtAuditMelden({ profil: "chefin", verdiktId: D, geste: "dossier_gelesen", jetzt: JETZT })).toBe(null);
    expect(vi.getTimerCount()).toBe(0);
    const v = { id: "v1", zustand: "bereit", domaene: "fahrzeug", gruende: [] };
    const sink = vi.fn();
    expect(fuerKanalMitAudit(v, { profil: "chefin" }, {}, "ansicht", { melden: sink, jetzt: JETZT })).toEqual(fuerKanal(v, { profil: "chefin" }, {}, "ansicht"));
    expect(fuerKanalMitAudit(v, { profil: "chefin" }, {}, "export", { an: () => "an", melden: sink, jetzt: JETZT })).toEqual(fuerKanal(v, { profil: "chefin" }, {}, "export"));
    expect(sink).not.toHaveBeenCalled();
  });
  it("lecteur de clés qui lève : AUS", () => {
    schalterLeserSetzen(() => { throw new Error("karte"); });
    expect(sichtAuditAn()).toBe(false);
  });
});

describe("② AN : une ligne, jamais un nom", () => {
  const an = () => true;
  it("la ligne = { was (empreinte), geste, kanal, wann } ; le profil n'en sort pas", () => {
    const z = sichtAuditMelden({ profil: "chefin", verdiktId: D, geste: "dossier_gelesen", jetzt: JETZT }, { an, verzug: null });
    expect(z).toEqual({ was: fnv64(D), geste: "dossier_gelesen", kanal: "ansicht", wann: JETZT });
    expect(JSON.stringify(z)).not.toMatch(NAMEN);
    expect(JSON.stringify(z)).not.toContain("schicht");
  });
  it(`même lecture, même geste : une fois par ${DOPPELT_MIN} min ; autre geste ou autre dossier : noté`, () => {
    const o = { an, verzug: null };
    expect(sichtAuditMelden({ profil: "chefin", verdiktId: D, geste: "dossier_gelesen", jetzt: JETZT }, o)).not.toBe(null);
    expect(sichtAuditMelden({ profil: "chefin", verdiktId: D, geste: "dossier_gelesen", jetzt: JETZT + DOPPELT_MIN - 1 }, o)).toBe(null);
    expect(sichtAuditMelden({ profil: "chefin", verdiktId: D, geste: "export", kanal: "export", jetzt: JETZT + 1 }, o)).not.toBe(null);
    expect(sichtAuditMelden({ profil: "chefin", verdiktId: "d2", geste: "dossier_gelesen", jetzt: JETZT + 1 }, o)).not.toBe(null);
    expect(sichtAuditMelden({ profil: "chefin", verdiktId: D, geste: "dossier_gelesen", jetzt: JETZT + DOPPELT_MIN }, o)).not.toBe(null);
    expect(sichtAuditStand().wartend).toBe(4);
  });
  it("geste ou canal inconnu, profil ou id manquant : rien", () => {
    const o = { an, verzug: null };
    for (const x of [{ geste: "geloescht" }, { kanal: "mail" }, { profil: "" }, { verdiktId: "" }, { jetzt: 1.5 }]) {
      expect(sichtAuditMelden({ profil: "chefin", verdiktId: D, geste: "dossier_gelesen", jetzt: JETZT, ...x }, o)).toBe(null);
    }
    expect(sichtAuditStand().wartend).toBe(0);
  });
  it(`envoi : par paquets de ${MAX_JE_SENDUNG}, seuls was/geste/kanal partent ; regroupé par minuteur`, async () => {
    vi.useFakeTimers();
    const c = client(); appTorSetzen({ supabase: () => c });
    for (let i = 0; i < MAX_JE_SENDUNG + 3; i++) sichtAuditMelden({ profil: "chefin", verdiktId: `d${i}`, geste: "dossier_gelesen", jetzt: JETZT }, { an });
    expect(vi.getTimerCount()).toBe(1);
    await vi.runAllTimersAsync();
    expect(c.rufe.map((x) => x.n)).toEqual([RPC, RPC]);
    expect(c.rufe.map((x) => x.a.p_eintraege.length)).toEqual([MAX_JE_SENDUNG, 3]);
    for (const e of c.rufe.flatMap((x) => x.a.p_eintraege)) {
      expect(Object.keys(e).sort()).toEqual(["geste", "kanal", "was"]);
      expect(e.was).toMatch(/^[0-9a-f]{16}$/);
    }
    expect(JSON.stringify(c.rufe)).not.toMatch(NAMEN);
    expect(sichtAuditStand()).toEqual({ wartend: 0, gesendet: MAX_JE_SENDUNG + 3, stumm: null });
  });
  for (const code of ["42883", "PGRST202", "55000", "42501"]) {
    it(`migration absente / clé serveur éteinte (${code}) : le journal se tait pour la session, sans exception`, async () => {
      const c = client([{ data: null, error: { code } }]); appTorSetzen({ supabase: () => c });
      sichtAuditMelden({ profil: "chefin", verdiktId: D, geste: "dossier_gelesen", jetzt: JETZT }, { an, verzug: null });
      expect(await sichtAuditSenden()).toEqual({ ok: false, gesendet: 0, grund: "nicht gespeichert" });
      expect(sichtAuditStand()).toEqual({ wartend: 0, gesendet: 0, stumm: code });
      expect(sichtAuditMelden({ profil: "chefin", verdiktId: "d9", geste: "dossier_gelesen", jetzt: JETZT }, { an, verzug: null })).toBe(null);
    });
  }
  it("erreur passagère : la file est gardée ; client absent ou qui lève : « keine Verbindung »", async () => {
    const c = client([{ data: null, error: { code: "08006" } }]); appTorSetzen({ supabase: () => c });
    sichtAuditMelden({ profil: "chefin", verdiktId: D, geste: "dossier_gelesen", jetzt: JETZT }, { an, verzug: null });
    expect((await sichtAuditSenden()).ok).toBe(false);
    expect(sichtAuditStand().wartend).toBe(1);
    expect(await sichtAuditSenden()).toEqual({ ok: true, gesendet: 1 });
    sichtAuditMelden({ profil: "chefin", verdiktId: "d3", geste: "dossier_gelesen", jetzt: JETZT }, { an, verzug: null });
    expect(await sichtAuditSenden({ client: () => { throw new Error("x"); } })).toEqual({ ok: false, gesendet: 0, grund: "keine Verbindung" });
    expect(await sichtAuditSenden({ client: () => null })).toEqual({ ok: false, gesendet: 0, grund: "keine Verbindung" });
  });
});

describe("③ sichtbarkeit.js : par auditEintrag, et seulement ce que le lecteur voit", () => {
  it("sichtAuditZeile = auditEintrag sans `wer`", () => {
    const a = auditEintrag({ profil: "chefin", verdiktId: "v1", geste: "verdikt_gelesen", jetzt: JETZT });
    expect(sichtAuditZeile({ profil: "chefin", verdiktId: "v1", geste: "verdikt_gelesen", jetzt: JETZT })).toEqual({ was: a.was, geste: a.geste, kanal: "ansicht", wann: a.wann });
    expect(SICHT_GESTEN).toEqual(["dossier_gelesen", "verdikt_gelesen", "export", "assistent"]);
  });
  it("AN : un verdict vu → une ligne ; invisible (paie, sans accès) → aucune ; le résultat est celui de fuerKanal", () => {
    const sink = vi.fn(); const o = { an: () => true, melden: sink, jetzt: JETZT };
    const v = { id: "v1", zustand: "bereit", domaene: "fahrzeug", gruende: [] };
    expect(fuerKanalMitAudit(v, { profil: "chefin" }, {}, "export", o)).toEqual(fuerKanal(v, { profil: "chefin" }, {}, "export"));
    expect(sink).toHaveBeenCalledTimes(1);
    expect(sink.mock.calls[0][0]).toEqual({ was: fnv64("v1"), geste: "export", kanal: "export", wann: JETZT });
    expect(fuerKanalMitAudit(v, { profil: "chefin" }, { art: "krankmeldung" }, "ansicht", o)).toBe(null);
    expect(fuerKanalMitAudit(v, { profil: "chefin", zugriff: { ok: false } }, {}, "ansicht", o)).toBe(null);
    expect(fuerKanalMitAudit(v, { profil: "chefin" }, {}, "mail", o)).toBe(null);
    expect(sink).toHaveBeenCalledTimes(1);
    fuerKanalMitAudit(v, { profil: "chefin" }, {}, "ansicht", { ...o, melden: () => { throw new Error("x"); } });   // ne bloque jamais
  });
});

describe("④ le montage dans la fiche du dossier", () => {
  it("clé AN, fiche lue : la marque est montée et ne rend aucun nœud (markup = référence + rien)", () => {
    alsProfil("chefin");
    karte({ [V2_DOSSIER_AKTE_SCHALTER]: "an" }); const ref = bild();
    expect(ref).toContain("data-v2-akte");
    karte({ [V2_DOSSIER_AKTE_SCHALTER]: "an", [V2_SICHT_AUDIT]: "an" });
    expect(bild()).toBe(ref);
    const el = sichtAuditDazu(D, "chefin");
    expect(el.type).toBe(SichtAuditMarke); expect(el.props).toEqual({ dossierId: D, profil: "chefin" });
    expect(sichtAuditDazu("", "chefin")).toBe(null);
  });
  it("l'effet de la marque note UNE lecture « dossier_gelesen » (useEffect exécuté par le banc)", async () => {
    vi.resetModules();
    vi.doMock("react", async (orig) => ({ ...(await orig()), useEffect: (fn) => { fn(); } }));
    const { SichtAuditMarke: M } = await import("../../anschluss/SichtAuditMarke1220.jsx");
    const A = await import("../../anschluss/sichtAudit1220.js");
    const { schalterLeserSetzen: s } = await import("../../../../lib/schalterKarte.js");
    s(() => ({ [V2_SICHT_AUDIT]: "an" }));
    vi.useFakeTimers();
    expect(M({ dossierId: D, profil: "chefin" })).toBe(null);
    expect(A.sichtAuditStand().wartend).toBe(1);
    s(null); A._sichtAuditLeeren();
  });
});

describe("⑤ la migration écrite (texte ; PGlite : banc -pglite, NON PROUVÉ sous la garde n°46)", () => {
  const B = path.join(process.cwd(), "docs/plan-1217/compte3/besoins");
  const ALLER = fs.readFileSync(path.join(B, "concept-v2-sicht-audit-1220.sql"), "utf8");
  const INV = fs.readFileSync(path.join(B, "concept-v2-sicht-audit-1220_inverse.sql"), "utf8");
  const code = ALLER.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
  it("aller : un seul DELETE (la purge 2 mois, sur le journal seulement), aucun DROP ; RLS ; aucun droit de table au client ; colonnes sans nom ni contenu", () => {
    // décision du Chef 20.12.2026 22:37Z (conservation 2 mois) : le seul effacement permis est la purge ⑦, vérifiée ci-dessous
    expect([...code.matchAll(/\bdelete\s+from\s+([\w.]+)/gi)].map((m) => m[1])).toEqual(["public.v2_sicht_audit"]);
    expect(code).not.toMatch(/\b(drop|truncate)\b/i);
    expect(code).toContain("alter table public.v2_sicht_audit enable row level security;");
    expect(code).toContain("revoke all on table public.v2_sicht_audit from public, anon, authenticated;");
    const tab = code.slice(code.indexOf("create table"), code.indexOf(");", code.indexOf("create table")));
    const spalten = [...tab.matchAll(/^\s+(\w+)\s/gm)].map((m) => m[1]);
    expect(spalten).toEqual(["id", "profil_id", "was", "geste", "kanal", "am"]);
    expect(code).toMatch(/select ich, e ->> 'was'/);   // l'identifiant de profil vient du serveur, jamais du client
    expect(code).not.toMatch(/e ->> 'profil/);
    expect(code).toContain("'concept:v2_sicht_audit_1220'");
  });
  it("inverse : retire les deux RPC et la table", () => {
    for (const s of ["drop function if exists public.v2_sicht_audit_lesen(integer);", "drop function if exists public.v2_sicht_audit_schreiben(jsonb);", "drop table if exists public.v2_sicht_audit;"]) expect(INV).toContain(s);
  });
  it("⑦ conservation 2 mois (décision du Chef) : purge par paquets sur am < now() - 2 mois, sans clé, trace sans profil, tâche gardée par pg_cron", () => {
    const f = code.slice(code.indexOf("create or replace function public.v2_sicht_audit_purgen"), code.indexOf("revoke all on function public.v2_sicht_audit_purgen"));
    expect(f).toContain("v_grenze timestamptz := now() - make_interval(months => 2);");
    expect(f).toMatch(/where a\.am < v_grenze order by a\.am, a\.id limit p_max/);
    expect(f).toMatch(/delete from public\.v2_sicht_audit a using weg where a\.id = weg\.id/);
    expect(f).toMatch(/if p_anwenden then[\s\S]*else\s+select count\(\*\) into v_n from public\.v2_sicht_audit a where a\.am < v_grenze;/);
    expect(f).not.toContain("read_from");   // la purge ne dépend pas de la clé
    const spur = f.slice(f.indexOf("insert into public.event_log"));
    expect(spur).not.toMatch(/profil|auth\.uid/);   // la trace ne porte que des nombres
    expect(code).toContain("revoke all on function public.v2_sicht_audit_purgen(boolean, integer) from public, anon, authenticated, service_role;");
    expect(code).toMatch(/if exists \(select 1 from pg_catalog\.pg_extension where extname = 'pg_cron'\) then\s+perform cron\.schedule\('v2-sicht-audit-purge', '41 3 \* \* \*', \$job\$ select public\.v2_sicht_audit_purgen\(\) \$job\$\);/);
    // mécanisme repris, pas inventé : la migration de référence existe avec le même motif
    const ref = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261216100100_notifications_muster_index_purge.sql"), "utf8");
    expect(ref).toMatch(/perform cron\.schedule\('notifications-gelesen-purge'/);
    expect(ref).toMatch(/p_anwenden boolean default true/);
    expect(INV).toMatch(/if exists \(select 1 from cron\.job where jobname = 'v2-sicht-audit-purge'\) then\s+perform cron\.unschedule\('v2-sicht-audit-purge'\);/);
    expect(INV).toContain("drop function if exists public.v2_sicht_audit_purgen(boolean, integer);");
    expect(INV.indexOf("cron.unschedule")).toBeLessThan(INV.indexOf("drop table if exists public.v2_sicht_audit;"));
  });
  it("la fiche porte la requête de vérification exacte (lecture seule : purgen(false))", () => {
    const fiche = fs.readFileSync(path.join(process.cwd(), "docs/schalter/concept-v2-sicht-audit-1220.md"), "utf8");
    expect(fiche).toContain("'zu_purgen', public.v2_sicht_audit_purgen(false) -> 'zeilen'");
    expect(fiche).toContain("where j.jobname = 'v2-sicht-audit-purge'");
    expect(fiche).toContain("**2 mois** (décision du Chef, 20.12.2026 22:37Z)");
  });
  it("supabase/ : le seul fichier du lot, au texte écrit", () => {
    // en production depuis, rangé dans supabase/ le 24.12.2026 : le fichier rangé porte le texte écrit, sans un mot changé ; aucun autre fichier du lot
    expect(fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).filter((f) => /sicht_audit/.test(f))).toEqual(["20261220700400_v2_sicht_audit_1220.sql"]);
    expect(fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261220700400_v2_sicht_audit_1220.sql"), "utf8")).toContain(ALLER);
  });
});

describe("⑥ plan, fiche, imports", () => {
  it("une ligne dans pilot/plan.js ; une fiche ; les fichiers neufs n'importent pas la paie", () => {
    const plan = fs.readFileSync(path.join(process.cwd(), "src/modules/v2/pilot/plan.js"), "utf8");
    expect(plan.split("\n").filter((l) => l.includes(`"${V2_SICHT_AUDIT}"`))).toHaveLength(1);
    expect(fs.existsSync(path.join(process.cwd(), "docs/schalter/concept-v2-sicht-audit-1220.md"))).toBe(true);
    for (const f of ["src/modules/v2/anschluss/sichtAudit1220.js", "src/modules/v2/anschluss/SichtAuditMarke1220.jsx"]) {
      const imp = [...fs.readFileSync(path.join(process.cwd(), f), "utf8").matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]);
      expect(imp.filter((s) => /lohn|abwesen|woche\.js$/i.test(s))).toEqual([]);
    }
  });
});
