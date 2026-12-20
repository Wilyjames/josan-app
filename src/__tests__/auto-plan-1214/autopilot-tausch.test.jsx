// ============================================================
//  Z1 · AUTO-PLAN lot 2 (14.12.2026) — « Tausch jetzt im Plan eintragen » sans second clic, sous l'autopilote.
//  DONNÉES INVENTÉES.
//   ① règle pure tauschAutoBereit : genehmigt + droit + hôte + aucun motif + Schicht datée pas passée (Berlin) ; sinon non
//   ② tauschAutoUmsetzen : le chemin du bouton (sa.tauschUmsetzen avec l'hôte), une fois par Antrag ; refus → silence
//   ③ AUS (aucune clé, une seule) : l'écran d'hier — aucun appel, même rendu
//   ④ serveur (PGlite, toutes les migrations) : 20261214130100 — AUS {an:false} sans trace ; AN une trace, une seule par
//      Antrag ; 42501 hors Disposition active ; art et objet sur liste fermée ; SECURITY DEFINER, search_path vide ;
//      aucun DELETE ; inverse rejouable, lignes gardées
//   ⑤ épinglages : SonstigeAntraegeBereich garde son nombre de lignes ; App.jsx sans « autopilot »
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, vi, beforeAll, afterAll, afterEach } from "vitest";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";
import { spielen, ohneSupabaseExtension } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261214130100_autopilot_planung_tausch.sql";
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261214130100_autopilot_planung_tausch_inverse.sql");
const HEUTE = "2026-12-14";
const A = { id: "antrag-t1", typ: "tausch", status: "genehmigt", name: "Testperson Erfunden", zielMitarbeiterId: "m2",
  schichtRef: { weekTag: "14.12-20.12.26", block: 0, tag: 2, datum: "2026-12-16", label: "Mi" } };

describe("AUTO-PLAN lot 2 · règle et geste (client)", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

  it("① tauschAutoBereit", async () => {
    const { tauschAutoBereit: b } = await import("../../modules/autopilotPlanung/tauschAuto.js");
    const ok = { a: A, darf: true, anwenden: () => {}, fehler: null, heute: HEUTE };
    expect(b(ok)).toBe(true);
    expect(b({ ...ok, a: { ...A, schichtRef: { ...A.schichtRef, datum: HEUTE } } }), "aujourd'hui : oui").toBe(true);
    expect(b({ ...ok, a: { ...A, schichtRef: { ...A.schichtRef, datum: "2026-12-13" } } }), "passée : non").toBe(false);
    expect(b({ ...ok, a: { ...A, schichtRef: { ...A.schichtRef, datum: undefined } } }), "sans date : non").toBe(false);
    expect(b({ ...ok, a: { ...A, status: "pruefung" } })).toBe(false);
    expect(b({ ...ok, a: { ...A, status: "umgesetzt" } })).toBe(false);
    expect(b({ ...ok, a: { ...A, typ: "vorschuss" } }), "jamais un Vorschuss").toBe(false);
    expect(b({ ...ok, darf: false })).toBe(false);
    expect(b({ ...ok, anwenden: null }), "plan hors d'atteinte").toBe(false);
    expect(b({ ...ok, fehler: "Ohne benannten Kollegen lässt sich der Tausch nicht eintragen" })).toBe(false);
    expect(b({ ...ok, heute: "" })).toBe(false);
  });

  it("② le chemin du bouton, une fois ; refus → silence", async () => {
    const M = await import("../../modules/autopilotPlanung/tauschAuto.js");
    M._fuerBank.zuruecksetzen();
    const aufrufe = []; const gemeldet = []; const toasts = [];
    const sa = { tauschUmsetzen: async (x) => { aufrufe.push(x); await x.anwenden({ id: x.id }); } };
    const host = vi.fn(async () => {});
    expect(await M.tauschAutoUmsetzen({ a: A, sa, drole: "einsatzleiter", tauschAnwenden: host, toast: (t) => toasts.push(t), melden: async (id) => gemeldet.push(id) })).toBe(true);
    expect(aufrufe.map((x) => [x.id, x.umgesetztVon])).toEqual([["antrag-t1", "einsatzleiter"]]);
    expect(host).toHaveBeenCalledTimes(1);
    expect(gemeldet).toEqual(["antrag-t1"]);
    expect(toasts).toEqual(["✓ Tausch automatisch im Plan eingetragen"]);
    expect(await M.tauschAutoUmsetzen({ a: A, sa, drole: "einsatzleiter", tauschAnwenden: host, melden: async (id) => gemeldet.push(id) }), "une fois").toBe(false);
    expect(aufrufe).toHaveLength(1);
    const B = { ...A, id: "antrag-t2" };
    const nein = { tauschUmsetzen: async () => { throw new Error("Diese Schicht steht nicht mehr an ihrer Stelle im Plan"); } };
    const t2 = [];
    expect(await M.tauschAutoUmsetzen({ a: B, sa: nein, drole: "einsatzleiter", tauschAnwenden: host, toast: (t) => t2.push(t), melden: async (id) => gemeldet.push(id) })).toBe(false);
    expect(t2, "aucun bruit").toEqual([]);
    expect(gemeldet, "aucune trace d'un refus").toEqual(["antrag-t1"]);
    let p = null;
    await M.tauschAutoMelden("antrag-t9", { rpc: async (x) => { p = x; return { data: null, error: { code: "42501" } }; } });
    expect(p).toEqual({ p_art: "tausch_umgesetzt", p_objekt: "antrag-t9" });
    await expect(M.tauschAutoMelden("x", { rpc: async () => { throw new Error("weg"); } })).resolves.toBeUndefined();
  });

  it("③ AUS : aucun appel ; AN : l'appel part (l'effet joué tel quel)", async () => {
    vi.resetModules();
    vi.doMock("react", async (orig) => ({ ...(await orig()), useEffect: (f) => { f(); } }));
    try {
      const { useTauschAutoUmsetzen, _fuerBank } = await import("../../modules/autopilotPlanung/tauschAuto.js");
      _fuerBank.zuruecksetzen();
      const sa = { tauschUmsetzen: vi.fn(async () => {}) };
      const ruf = (o) => useTauschAutoUmsetzen({ a: A, sa, drole: "einsatzleiter", tauschAnwenden: async () => {}, darf: true, fehler: null, toast: null, heute: HEUTE, ...o });
      ruf({ an: false });
      ruf({ an: undefined });   // aucune clé sur la carte : AUS
      ruf({ an: true, darf: false });
      ruf({ an: true, a: { ...A, status: "pruefung" } });
      expect(sa.tauschUmsetzen).not.toHaveBeenCalled();
      const F = await import("../../data/backendFlag.js");
      F._readFromFuerBank({ "autopilot:plan_1214": "an", "zwilling:autopilot_1214": "an" });
      const S = await import("../../lib/schalterKarte.js");
      S.schalterLeserSetzen(() => ({ "autopilot:plan_1214": "an", "zwilling:autopilot_1214": "an" }));
      (await import("../../lib/autopilot/autopilot.js")).autopilotStufenSetzen({ plan: 5 });
      const { autopilotPlanungAn } = await import("../../modules/autopilotPlanung/schalter.js");
      expect(autopilotPlanungAn({ noetig: 4 }), "les deux clés et le niveau 5 sont bien lus").toBe(true);
      ruf({ an: undefined });
      expect(sa.tauschUmsetzen, "décision DOK 14.12 : éteint même sous l'autopilote").not.toHaveBeenCalled();
      const { TAUSCH_AUTO_FREIGEGEBEN } = await import("../../modules/autopilotPlanung/tauschAuto.js");
      expect(TAUSCH_AUTO_FREIGEGEBEN).toBe(false);
      ruf({ an: true });
      await Promise.resolve();
      expect(sa.tauschUmsetzen).toHaveBeenCalledTimes(1);
      ruf({ an: true });
      expect(sa.tauschUmsetzen, "une seule tentative").toHaveBeenCalledTimes(1);
    } finally { vi.doUnmock("react"); }
  });

  it("⑤ épinglages et textes", () => {
    const p = path.join(process.cwd(), "src/modules/antraege/components/SonstigeAntraegeBereich.jsx");
    const s = fs.readFileSync(p, "utf8");
    expect(s.split("\n")[98]).toMatch(/^ {2}\}; useTauschAutoUmsetzen\(/);
    expect(s.split("\n")[517]).toContain("liegengebliebene(");
    expect(fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8")).not.toMatch(/autopilot/i);
    const m = fs.readFileSync(path.join(process.cwd(), "src/modules/autopilotPlanung/tauschAuto.js"), "utf8");
    expect(m).not.toMatch(/\b(?!1px)\d+px\b|#000\b|<select|type="date"|type="time"/);
  });
});

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (k, wert) => (wert
  ? q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = public.app_config.value || jsonb_build_object($1::text, $2::text)`, [k, wert])
  : q("update public.app_config set value = value - $1::text where key = 'read_from'", [k]));
const melden = (wer, art, obj) => als(db, wer, async () => (await q("select public.autopilot_planung_melden($1, $2) r", [art, obj]))[0].r);
const stufe = (n) => q(`insert into public.zwilling_selbststaendigkeit (bereich, stufe, version)
  values ('planung', $1, coalesce((select max(version) from public.zwilling_selbststaendigkeit where bereich = 'planung'), 0) + 1)`, [n]);
const spur = () => q("select art, grund, profil, anzahl, objekt from public.autopilot_planung_spur where art = 'tausch_umgesetzt' order by id");

describe("AUTO-PLAN lot 2 · 20261214130100 sous PGlite", () => {
  beforeAll(async () => {
    db = await basisAufbauen({ ohne: [MIG] });
    await spielen(db, MIG);
    await spielen(db, MIG);   // rejouable
    await schalter("autopilot:plan_1214", null); await schalter("zwilling:autopilot_1214", null);
  }, 600000);
  afterAll(async () => { await db?.close(); });

  it("④ AUS, AN, une seule trace, droits, liste fermée, inverse", async () => {
    expect(await melden("einsatzleiter", "tausch_umgesetzt", "antrag-t1")).toEqual({ an: false });
    await schalter("autopilot:plan_1214", "an");
    expect(await melden("einsatzleiter", "tausch_umgesetzt", "antrag-t1"), "maîtresse absente").toEqual({ an: false });
    expect(await spur()).toEqual([]);
    await schalter("zwilling:autopilot_1214", "an");
    await stufe(2);
    expect(await melden("einsatzleiter", "tausch_umgesetzt", "antrag-t1"), "niveau 2 : agir seul exige 4").toEqual({ an: false });
    await stufe(3);
    expect(await melden("einsatzleiter", "tausch_umgesetzt", "antrag-t1"), "niveau 3 : non").toEqual({ an: false });
    expect(await spur()).toEqual([]);
    await stufe(4);
    expect(await melden("einsatzleiter", "tausch_umgesetzt", "antrag-t1")).toEqual({ an: true, neu: true });
    expect(await melden("chefin", "tausch_umgesetzt", "antrag-t1"), "deux bureaux : une ligne").toEqual({ an: true, neu: false });
    expect(await spur()).toEqual([{ art: "tausch_umgesetzt", grund: "Schichttausch genehmigt — automatisch im Plan eingetragen", profil: "dispo:einsatzleiter", anzahl: 1, objekt: "antrag-t1" }]);
    const h1 = await als(db, "einsatzleiter", async () => (await q("select public.autopilot_planung_heute() r"))[0].r);
    expect(h1.je_art.tausch_umgesetzt).toBe(1);
    expect(await code(als(db, "ma", () => q("select public.autopilot_planung_melden('tausch_umgesetzt', 'x')")))).toBe("42501");
    await db.exec("set role anon");
    try { expect(await code(q("select public.autopilot_planung_melden('tausch_umgesetzt', 'x')"))).toBe("42501"); } finally { await db.exec("reset role"); }
    expect(await code(melden("einsatzleiter", "planungsfall_erinnert", "x")), "art fermée").toBe("22023");
    expect(await code(melden("einsatzleiter", "tausch_umgesetzt", "Name Mit Leerzeichen")), "objet fermé").toBe("22023");
    expect(await code(melden("einsatzleiter", "tausch_umgesetzt", null))).toBe("22023");
    const f = (await q("select prosecdef, proconfig from pg_proc where oid = 'public.autopilot_planung_melden(text, text)'::regprocedure"))[0];
    expect([f.prosecdef, f.proconfig]).toEqual([true, ["search_path=\"\""]]);
    const t = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    expect(t).not.toMatch(/\bdelete\s+from\b/i);
    expect(t, "jamais la paie, jamais le magasin des Anträge").not.toMatch(/\b(lohn|stundenzettel|zeitbefund|sonstige_antraege|vorschuss)\w*/i);
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));
    expect((await q("select to_regprocedure('public.autopilot_planung_melden(text, text)') p"))[0].p).toBeNull();
    expect((await spur()).length, "lignes gardées").toBe(1);
    await spielen(db, MIG);
    expect(await melden("einsatzleiter", "tausch_umgesetzt", "antrag-t2")).toEqual({ an: true, neu: true });
  });
});
