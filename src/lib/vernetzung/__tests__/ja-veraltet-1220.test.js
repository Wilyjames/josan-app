// ============================================================
//  n°105 · LOT 15 · fix:v2_ja_veraltet_1220 (compte 3, 20.12.2026) — concept §14.6 l. 1074 : un « Ja » ne vaut que pour la version
//  du brouillon et le périmètre vus.
//  ① clé AUS (absente = RÉFÉRENCE calculée ici ; « aus », « AN », « true », true, lecteur qui lève) : stufeHandeln et jaSagen rendent
//     le même résultat à l'octet (JSON) et appellent les mêmes portes, brouillon changé ou non ; jaVersion / jaEntwerten jamais appelées ;
//  ② clé AN : même ordre redemandé avec le MÊME brouillon → rien de plus ; avec un AUTRE brouillon → le Ja tombe (jaEntwerten),
//     l'appelant reçoit `veraltet` ; Ja avec la version vue → exécuté ; refusé PT409 → « veraltet », rien exécuté ;
//  ③ clé AN sans migration (42883 / PGRST202 / porte absente) : le Ja d'hier, rien de cassé ;
//  ④ entwurfGleich ; ⑤ la migration écrite (texte) ; ⑥ aucune ligne dans pilot/plan.js (clé fix:), une fiche.
//  Serveur simulé (mêmes états que 20261217120400 + le besoin). Données de banc. UTC et Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { gesteRegistrieren, _bancGestenLeeren } from "../gesten.js";
import { STUMM_TEXT, stufeHandeln, jaSagen } from "../ausfuehren.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { JA_VERALTET_SCHALTER, JA_VERALTET_TEXT, jaVeraltetAn, entwurfGleich } from "../jaVeraltet1220.js";

function server({ migration = true } = {}) {
  const db = new Map(); let n = 0; const aufrufe = [];
  const zeile = (z) => ({ ...z, entwurf: { ...z.entwurf } });
  const p = {
    db, aufrufe,
    anlegen: vi.fn(async (a) => { aufrufe.push(["anlegen", a.p_schluessel, a.p_entwurf]);
      const alt = [...db.values()].find((x) => x.schluessel === a.p_schluessel);
      if (alt) return { ...zeile(alt), neu: false };
      n += 1; const z = { id: `auftrag-${n}`, schluessel: a.p_schluessel, geste: a.p_geste, ablauf: a.p_ablauf, stufe: a.p_stufe, entwurf: { ...a.p_entwurf },
        status: { 2: "vorschlag", 3: "wartet_ja", 4: "einspruch_frist" }[a.p_stufe], ja_ungueltig_am: null };
      db.set(z.id, z); return { ...zeile(z), neu: true }; }),
    ja: vi.fn(async (a) => { aufrufe.push(["ja", a.p_id]); const z = db.get(a.p_id);
      if (!z || z.status !== "wartet_ja") return { fehler: true, code: "22023" };
      if (migration && z.ja_ungueltig_am) return { fehler: true, code: "PT409" };
      z.status = "faellig"; return zeile(z); }),
    erledigt: vi.fn(async (a) => { aufrufe.push(["erledigt", a.p_id, a.p_ok]); const z = db.get(a.p_id); z.status = a.p_ok ? "ausgefuehrt" : "fehler"; return zeile(z); }),
    nein: vi.fn(async () => ({ fehler: true, code: "banc" })),
    lesen: vi.fn(async () => []),
  };
  if (migration) {
    p.jaVersion = vi.fn(async (a) => { aufrufe.push(["jaVersion", a.p_id, a.p_entwurf]); const z = db.get(a.p_id);
      if (z && (z.ja_ungueltig_am || !entwurfGleich(z.entwurf, a.p_entwurf))) return { fehler: true, code: "PT409" };
      if (!z || z.status !== "wartet_ja") return { fehler: true, code: "22023" };
      z.status = "faellig"; return zeile(z); });
    p.jaEntwerten = vi.fn(async (a) => { aufrufe.push(["jaEntwerten", a.p_id, a.p_entwurf]); const z = db.get(a.p_id);
      if (z.status === "wartet_ja" && !z.ja_ungueltig_am && !entwurfGleich(z.entwurf, a.p_entwurf)) z.ja_ungueltig_am = "2026-12-20T10:00:00Z";
      return { ...zeile(z), ja_ungueltig: Boolean(z.ja_ungueltig_am) }; });
  }
  return p;
}
const AUSGEFUEHRT = [];
function gesten() {
  gesteRegistrieren({ id: "b.bett", ablauf: "B.plan", text: "Bett anfragen", entwurf: (ctx) => ({ baustelle: ctx.baustelle ?? "B-7", naechte: ctx.naechte ?? 3 }),
    ausfuehren: async (e) => { AUSGEFUEHRT.push(e); return { ok: 1 }; }, rueckgaengig: async () => {} });
}
const Q3 = { ablauf: { "B.plan": 3 }, ablaufDomaene: { "B.plan": "plan" } };
const VERN = (k) => [VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER].includes(k);
const karte = (wert) => (wert === undefined ? null : () => ({ [JA_VERALTET_SCHALTER]: wert }));
const EIN = (ctx) => ({ geste: "b.bett", schluessel: "v2dossier:ent-0000000000000001:o1", ctx });

beforeEach(() => { _bancGestenLeeren(); gesten(); vernetzungLeserKarteSetzen(VERN); AUSGEFUEHRT.length = 0; });
afterEach(() => { _bancGestenLeeren(); vernetzungLeserKarteSetzen(null); schalterLeserSetzen(null); });

/** Le parcours : ordre (niveau 3), redemandé avec ctx2, puis Ja sur l'ordre tel que lu la 1re fois. */
async function parcours(wert, ctx2, opt) {
  schalterLeserSetzen(karte(wert));
  const S = server(opt);
  const r1 = await stufeHandeln(EIN({}), Q3, S);
  const r2 = await stufeHandeln(EIN(ctx2), Q3, S);
  const ja = await jaSagen(r1.auftrag, {}, S);
  return { json: JSON.stringify([r1, r2, ja]), aufrufe: JSON.stringify(S.aufrufe), r1, r2, ja, S, aus: [...AUSGEFUEHRT] };
}

describe("① clé AUS : à l'octet", () => {
  const VARIANTEN = ["aus", "AN", "true", true, 1];
  for (const ctx2 of [{}, { naechte: 4 }, { baustelle: "C-1" }]) {
    it(`brouillon ${JSON.stringify(ctx2)} : variantes = référence (résultat, portes) ; jaVersion / jaEntwerten jamais`, async () => {
      const ref = await parcours(undefined, ctx2);
      for (const w of VARIANTEN) {
        const v = await parcours(w, ctx2);
        expect(v.json).toBe(ref.json);
        expect(v.aufrufe).toBe(ref.aufrufe);
        expect(v.S.jaVersion).not.toHaveBeenCalled();
        expect(v.S.jaEntwerten).not.toHaveBeenCalled();
      }
      expect(ref.ja.lief).toBe(true);   // hier : le Ja sur l'ancien brouillon passait
    });
  }
  it("lecteur de clés qui lève : AUS", () => {
    schalterLeserSetzen(() => { throw new Error("karte"); });
    expect(jaVeraltetAn()).toBe(false);
    schalterLeserSetzen(karte("an")); expect(jaVeraltetAn()).toBe(true);
  });
});

describe("② clé AN, migration posée", () => {
  it("même brouillon : rien de plus ; le Ja de la version vue s'exécute", async () => {
    const v = await parcours("an", {});
    expect(v.r2.veraltet).toBeUndefined();
    expect(v.S.jaEntwerten).not.toHaveBeenCalled();
    expect(v.ja.lief).toBe(true);
    expect(v.S.jaVersion).toHaveBeenCalledTimes(1);
    expect(v.S.ja).not.toHaveBeenCalled();
    expect(v.aus).toEqual([{ baustelle: "B-7", naechte: 3 }]);
  });
  it("autre brouillon : le Ja tombe ; l'ordre n'est pas doublé ; le Ja sur l'ancien est refusé, rien exécuté", async () => {
    const v = await parcours("an", { naechte: 4 });
    expect(v.r2).toMatchObject({ lief: true, effekt: "wartet_ja", veraltet: { text: JA_VERALTET_TEXT, gespeichert: true } });
    expect(v.S.db.size).toBe(1);
    expect(v.ja).toEqual({ lief: false, grund: "veraltet", text: JA_VERALTET_TEXT, code: "PT409" });
    expect(v.aus).toEqual([]);
    expect([...v.S.db.values()][0].status).toBe("wartet_ja");
  });
  it("un Ja portant une version qui n'est plus celle du serveur : refusé (PT409)", async () => {
    schalterLeserSetzen(karte("an"));
    const S = server();
    const r1 = await stufeHandeln(EIN({}), Q3, S);
    const ja = await jaSagen({ ...r1.auftrag, entwurf: { baustelle: "B-7", naechte: 9 } }, {}, S);
    expect(ja.grund).toBe("veraltet");
    expect(AUSGEFUEHRT).toEqual([]);
  });
  it("niveau 2 ou 4 : jamais de Ja à faire tomber", async () => {
    schalterLeserSetzen(karte("an"));
    for (const st of [2, 4]) {
      const S = server(); const q = { ablauf: { "B.plan": st }, ablaufDomaene: { "B.plan": "plan" } };
      await stufeHandeln(EIN({}), q, S);
      const r2 = await stufeHandeln(EIN({ naechte: 7 }), q, S);
      expect(r2.veraltet).toBeUndefined();
      expect(S.jaEntwerten).not.toHaveBeenCalled();
    }
  });
});

describe("③ clé AN, migration absente : le Ja d'hier, rien de cassé", () => {
  it("porte absente : jaFaellt signale (gespeichert: false) ; le Ja passe par la porte d'hier", async () => {
    const v = await parcours("an", { naechte: 4 }, { migration: false });
    expect(v.r2.veraltet).toEqual({ text: JA_VERALTET_TEXT, gespeichert: false });
    expect(v.ja.lief).toBe(true);
    expect(v.S.ja).toHaveBeenCalledTimes(1);
  });
  for (const code of ["42883", "PGRST202"]) {
    it(`jaVersion répond ${code} : repli sur la porte d'hier`, async () => {
      schalterLeserSetzen(karte("an"));
      const S = server(); S.jaVersion = vi.fn(async () => ({ fehler: true, code }));
      const r1 = await stufeHandeln(EIN({}), Q3, S);
      const ja = await jaSagen(r1.auftrag, {}, S);
      expect(ja.lief).toBe(true); expect(S.ja).toHaveBeenCalledTimes(1);
    });
  }
  it("autre erreur : « server », rien exécuté", async () => {
    schalterLeserSetzen(karte("an"));
    const S = server(); S.jaVersion = vi.fn(async () => ({ fehler: true, code: "08006" }));
    const r1 = await stufeHandeln(EIN({}), Q3, S);
    expect(await jaSagen(r1.auftrag, {}, S)).toEqual({ lief: false, grund: "server", code: "08006", text: STUMM_TEXT.ja });   // 24.12 : 08006 = la connexion est tombée, le Ja est peut-être écrit
    expect(AUSGEFUEHRT).toEqual([]);
  });
});

describe("④ entwurfGleich", () => {
  it("ordre des clés indifférent ; valeur, clé en plus ou en moins → différent ; non-objets = vide", () => {
    expect(entwurfGleich({ a: 1, b: "x" }, { b: "x", a: 1 })).toBe(true);
    expect(entwurfGleich({ a: 1 }, { a: 2 })).toBe(false);
    expect(entwurfGleich({ a: 1 }, { a: 1, b: null })).toBe(false);
    expect(entwurfGleich({ a: 1, c: 0 }, { a: 1, b: 0 })).toBe(false);
    expect(entwurfGleich(null, {})).toBe(true);
    expect(entwurfGleich([], undefined)).toBe(true);
    expect(entwurfGleich({ a: "1" }, { a: 1 })).toBe(false);
  });
});

describe("⑤ la migration écrite (texte ; PGlite : banc -pglite, NON PROUVÉ sous la garde n°46)", () => {
  const B = path.join(process.cwd(), "docs/plan-1217/compte3/besoins");
  const ALLER = fs.readFileSync(path.join(B, "fix-v2-ja-veraltet-1220.sql"), "utf8");
  const INV = fs.readFileSync(path.join(B, "fix-v2-ja-veraltet-1220_inverse.sql"), "utf8");
  const ALT = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261217120400_vernetzung_auftraege.sql"), "utf8");
  const code = ALLER.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
  const ja = (s) => { const i = s.indexOf("create or replace function public.zwilling_auftrag_ja(p_id uuid)"); return s.slice(i, s.indexOf("$$;", s.indexOf("$$", i) + 2) + 3); };
  it("aller : ni DELETE ni DROP ; une colonne nullable ; le Ja d'hier garde son appel ; clé lue au serveur", () => {
    expect(code).not.toMatch(/\bdelete\s+from\b|\b(drop|truncate)\b/i);
    expect(code).toContain("add column if not exists ja_ungueltig_am timestamptz;");
    expect(ja(ALLER)).toContain("return public.vernetzung_auftrag_schritt(p_id, array['wartet_ja'], 'faellig', null, null);");
    expect(code).toContain("'fix:v2_ja_veraltet_1220'");
    expect(code).toMatch(/errcode = 'PT409'/);
  });
  it("inverse : le Ja d'hier au caractère près ; RPC et colonne retirées", () => {
    expect(ja(INV)).toBe(ja(ALT));
    for (const s of ["drop function if exists public.zwilling_auftrag_ja_version(uuid, jsonb);", "drop function if exists public.zwilling_auftrag_ja_entwerten(uuid, jsonb);", "drop column if exists ja_ungueltig_am"]) expect(INV).toContain(s);
    // en production depuis, rangé dans supabase/ le 24.12.2026 : le fichier rangé porte le texte écrit, sans un mot changé ; aucun autre fichier du lot
    expect(fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).filter((f) => /ja_veraltet/.test(f))).toEqual(["20261220700600_v2_ja_veraltet_1220.sql"]);
    expect(fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261220700600_v2_ja_veraltet_1220.sql"), "utf8")).toContain(ALLER);
  });
});

describe("⑥ clé fix: : aucune ligne dans pilot/plan.js ; une fiche", () => {
  it("plan.js ne nomme pas la clé ; la fiche existe", () => {
    expect(fs.readFileSync(path.join(process.cwd(), "src/modules/v2/pilot/plan.js"), "utf8")).not.toContain(JA_VERALTET_SCHALTER);
    expect(fs.existsSync(path.join(process.cwd(), "docs/schalter/fix-v2-ja-veraltet-1220.md"))).toBe(true);
  });
});
