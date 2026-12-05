// ============================================================
//  M10-C2 D-C2-4 (M12, 04.12) — « Speichern » des réglages LN-Versand refusé en 42501.
//  Cause : einstellungenSpeichern faisait un upsert ; PostgREST le traduit en INSERT … ON CONFLICT (projekt_key)
//  DO UPDATE SET <toutes les colonnes envoyées>, donc AUSSI projekt_key — que `authenticated` ne peut pas mettre à jour
//  (20261203001200 : grant update (aktiv, zustaendig, vertretung, an, cc, bcc, betreff, text, plan) ; 20261203001300 :
//  + einladung_absender). Décision M3 : correction CÔTÉ CLIENT, aucun droit élargi, aucune migration.
//  Monde : toutes les migrations + droits de production des deux migrations (rejoués tels quels). Le client supabase est
//  remplacé par un traducteur PostgREST minimal (même SQL que PostgREST : ON CONFLICT … DO UPDATE SET chaque colonne
//  envoyée = excluded.colonne) exécuté sous le rôle `authenticated` avec le JWT de la Leitung. Données inventées.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { basisAufbauen, KONTEN } from "../../../../__tests__/droits-fuites/_basis.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const lies = (f) => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", f), "utf8");

/** Une requête PostgREST, sous savepoint (une erreur n'avorte pas la transaction de l'appel) → { data, error }. */
async function ausfuehren(sql, werte) {
  await db.exec("savepoint pr");
  try { const r = await db.query(sql, werte); await db.exec("release savepoint pr"); return { data: r.rows, error: null }; }
  catch (e) { await db.exec("rollback to savepoint pr"); return { data: null, error: { code: e.code, message: e.message } }; }
}
const ident = (x) => '"' + String(x).replace(/"/g, '""') + '"';
/** Perturbation de banc (revue train 18) : nombre de mises à jour qui rendent [] sans rien toucher. */
const STOERUNG = { leereUpdates: 0 };
/** Le sous-ensemble de supabase-js utilisé par lnVersandDaten : from().update().eq().select(), insert().select(), upsert().select(). */
const PostgREST = {
  from(tabelle) {
    const t = "public." + ident(tabelle);
    return {
      update(felder) {
        const cols = Object.keys(felder);
        return { eq(k, v) { return { select(ret) {
          if (STOERUNG.leereUpdates > 0) { STOERUNG.leereUpdates--; return { data: [], error: null }; }   // une autre session a effacé / caché la ligne : la mise à jour ne touche rien
          return ausfuehren(`update ${t} set ${cols.map((c, i) => `${ident(c)} = $${i + 1}`).join(", ")} where ${ident(k)} = $${cols.length + 1} returning ${ret}`, [...cols.map((c) => felder[c]), v]);
        } }; } };
      },
      insert(zeile) {
        const cols = Object.keys(zeile);
        return { select(ret) { return ausfuehren(`insert into ${t} (${cols.map(ident).join(", ")}) values (${cols.map((_, i) => "$" + (i + 1)).join(", ")}) returning ${ret}`, cols.map((c) => zeile[c])); } };
      },
      upsert(zeile, { onConflict }) {
        const cols = Object.keys(zeile);
        return { select(ret) { return ausfuehren(`insert into ${t} (${cols.map(ident).join(", ")}) values (${cols.map((_, i) => "$" + (i + 1)).join(", ")})
          on conflict (${ident(onConflict)}) do update set ${cols.map((c) => `${ident(c)} = excluded.${ident(c)}`).join(", ")} returning ${ret}`, cols.map((c) => zeile[c])); } };
      },
    };
  },
};
vi.mock("../../../../supabase.js", () => ({ supabase: PostgREST }));
const { einstellungenSpeichern } = await import("../lnVersandDaten.js");

/** Un appel entier comme la Leitung connectée (rôle authenticated + JWT), puis on lit sous postgres ; tout est annulé. */
async function alsLeitung(fn) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.master.sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    let ergebnis;
    try { ergebnis = { ok: await fn() }; } catch (e) { ergebnis = { code: e.code || String(e.message || e) }; }
    await db.exec("reset role");
    ergebnis.zeilen = await q("select projekt_key, betreff, an from public.ln_mail_einstellungen order by projekt_key");
    return ergebnis;
  } finally { await db.exec("rollback"); }
}

beforeAll(async () => {
  db = await basisAufbauen();
  const mig = lies("20261203001200_ln_mail.sql");
  await db.exec(mig.slice(mig.indexOf("revoke all on public.ln_mail_absender"), mig.indexOf("do $pol$")));
  for (const l of lies("20261203001300_einladung_ms.sql").split("\n").filter((x) => /^(revoke|grant) /.test(x))) await db.exec(l);
  await q(`insert into public.app_config (key, value) values ('read_from', '{"ln:mail_ms_1203":"an"}'::jsonb)
    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || '{"ln:mail_ms_1203":"an"}'::jsonb`);
}, 240_000);
afterAll(async () => { await db?.close(); });

describe("droits réels (aucun élargi)", () => {
  it("authenticated ne peut PAS mettre à jour projekt_key ; il peut mettre à jour betreff et insérer projekt_key", async () => {
    const r = (await q(`select has_column_privilege('authenticated', 'public.ln_mail_einstellungen', 'projekt_key', 'UPDATE') pk_upd,
      has_column_privilege('authenticated', 'public.ln_mail_einstellungen', 'betreff', 'UPDATE') betreff_upd,
      has_column_privilege('authenticated', 'public.ln_mail_einstellungen', 'projekt_key', 'INSERT') pk_ins`))[0];
    expect(r).toEqual({ pk_upd: false, betreff_upd: true, pk_ins: true });
  });
  it("la migration garde son grant update sans projekt_key (aucune migration neuve ne l'élargit)", () => {
    expect(lies("20261203001200_ln_mail.sql")).toContain("update (aktiv, zustaendig, vertretung, an, cc, bcc, betreff, text, plan) on public.ln_mail_einstellungen to authenticated;");
    const neu = fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).filter((f) => f > "20261203001200" && /ln_mail_einstellungen/.test(lies(f)) && /grant[^;]*update[^;]*projekt_key/i.test(lies(f)));
    expect(neu).toEqual([]);
  });
});

describe("AVANT : l'upsert d'hier est refusé (42501)", () => {
  it("ligne existante ('*') : upsert → 42501, rien d'écrit", async () => {
    const r = await alsLeitung(async () => {
      const { error } = await PostgREST.from("ln_mail_einstellungen").upsert({ projekt_key: "*", betreff: "Neu {Projekt}" }, { onConflict: "projekt_key" }).select("projekt_key");
      if (error) throw error;
    });
    expect(r.code).toBe("42501");
    expect(r.zeilen.find((z) => z.projekt_key === "*").betreff).toBeNull();
  });
  it("ligne absente (projet) : upsert → 42501 aussi (le DO UPDATE SET est jugé même sans conflit)", async () => {
    const r = await alsLeitung(async () => {
      const { error } = await PostgREST.from("ln_mail_einstellungen").upsert({ projekt_key: "p-muster", betreff: "X" }, { onConflict: "projekt_key" }).select("projekt_key");
      if (error) throw error;
    });
    expect(r.code).toBe("42501");
    expect(r.zeilen.some((z) => z.projekt_key === "p-muster")).toBe(false);
  });
});

describe("APRÈS : einstellungenSpeichern (mise à jour des seuls champs, sinon insertion)", () => {
  it("ligne existante ('*') : Betreff enregistré, projekt_key intact", async () => {
    const r = await alsLeitung(() => einstellungenSpeichern("*", { betreff: "Neu {Projekt}" }));
    expect(r.code).toBeUndefined();
    expect(r.ok).toEqual([{ projekt_key: "*" }]);
    expect(r.zeilen.find((z) => z.projekt_key === "*").betreff).toBe("Neu {Projekt}");
  });
  it("ligne absente (projet) : insérée avec ses champs", async () => {
    const r = await alsLeitung(() => einstellungenSpeichern("p-muster", { betreff: "Projekt Muster", an: ["ln@example.com"] }));
    expect(r.code).toBeUndefined();
    expect(r.zeilen.find((z) => z.projekt_key === "p-muster")).toEqual({ projekt_key: "p-muster", betreff: "Projekt Muster", an: ["ln@example.com"] });
  });
  it("deux enregistrements de suite : la 2e fois est une mise à jour (pas de 23505)", async () => {
    const r = await alsLeitung(async () => { await einstellungenSpeichern("p-muster", { betreff: "A" }); return einstellungenSpeichern("p-muster", { betreff: "B" }); });
    expect(r.code).toBeUndefined();
    expect(r.zeilen.filter((z) => z.projekt_key === "p-muster").map((z) => z.betreff)).toEqual(["B"]);
  });
  it("revue train 18 : 23505 puis une 2e mise à jour qui ne touche AUCUNE ligne → erreur « keine_zeile », jamais « Gespeichert. »", async () => {
    STOERUNG.leereUpdates = 2;   // 1re mise à jour : rien ; l'insertion de '*' (existante) → 23505 ; 2e mise à jour : rien
    try {
      const r = await alsLeitung(() => einstellungenSpeichern("*", { betreff: "Verloren" }));
      expect(r.ok, "aucun succès rendu").toBeUndefined();
      expect(r.code).toBe("keine_zeile");
      expect(r.zeilen.find((z) => z.projekt_key === "*").betreff).not.toBe("Verloren");
    } finally { STOERUNG.leereUpdates = 0; }
  });
  it("les gardes du serveur jugent toujours : adresse invalide → 23514", async () => {
    const r = await alsLeitung(() => einstellungenSpeichern("*", { an: ["Gross@Example.com"] }));
    expect(r.code).toBe("23514");
  });
});
