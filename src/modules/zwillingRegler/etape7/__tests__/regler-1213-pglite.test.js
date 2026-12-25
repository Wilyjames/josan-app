// ============================================================
//  Z1 · ÉTAPE 7 (13.12.2026) — 20261213090000_zwilling_regler, sur l'arbre ENTIER des migrations (PGlite).
//   ① le fichier : additif (ni DELETE, ni DROP, ni ALTER d'une table existante), RLS sur les six tables ; inverse sans effacement
//   ② clé AUS : chaque porte répond 55000 ; aucune lecture directe, aucune aide interne ; hors bureau : refus
//   ③ Regler : Ist mesuré (rejeu 4 semaines), Soll avec son origine, valeur atteignable (12 semaines), paramètres et leur
//      effet rejoué (monotone) ; Soll de la Leitung prime
//   ④ Fristen : trois portées (profil > projekt > firma), retrait = aktiv false (jamais effacé), journal ; refus nommés
//   ⑤ autonomie : départ 1/2, Geschäftsführung seule, plafonds (paie 1), historique exigé au-dessus de 2, niveau 5 refusé ;
//      « darf » réservé au service et éteint avec la clé
//   ⑥ simulateur : vorschau pour tout le bureau ; entwurf pour la Leitung ; training jamais appliqué ; annehmen applique
//      EXACTEMENT ce qui a été simulé (Fristen, Vertretung) ; Ersatz-Simulation sur tout le catalogue
//   ⑦ la page : 15 profils, objectifs, droits ; ⑧ inverse : portes fermées, lignes intactes
//  DONNÉES INVENTÉES (comptes de banc _welt.js) ; aucune personne réelle, aucune donnée de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213090000_zwilling_regler.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const CLE = "zwilling:regler_1213";
const MODELL = "r7_banc";
const sub = (k) => KONTEN[k].sub;
let W;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      if (k === "service") await db.exec("set local role service_role");
      else {
        await q("select set_config('request.jwt.claims', $1, true)", [J(k === "anon" ? { role: "anon" } : { sub: sub(k), role: "authenticated" })]);
        await db.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
      }
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
  return { q, als, schalter, ohne };
};

/** Douze semaines inventées : chaque semaine, 4 étapes 1 et 2 étapes 2 ; durées en jours civils variées. */
function aufgaben() {
  const jetzt = Date.now();
  const tag = 86400000;
  const todos = [];
  let k = 0;
  for (let w = 0; w < 12; w++) {
    for (let i = 0; i < 6; i++) {
      const nr = i < 4 ? 1 : 2;
      const erstellt = jetzt - (w * 7 + i + 2) * tag;
      const dauer = [0, 1, 2, 4, 6, 9][(w + i) % 6];
      const fertig = erstellt + dauer * tag;
      k += 1;
      todos.push({ id: `kette:funktion_folge:${MODELL}:k${k}:folge_${nr}`, status: fertig < jetzt ? "erledigt" : "offen",
        createdAt: new Date(erstellt).toISOString(), erledigtAm: fertig < jetzt ? new Date(fertig).toISOString() : null });
    }
  }
  todos.push({ id: `kette:funktion_folge:${MODELL}:kx:folge_1`, status: "storniert", createdAt: new Date(jetzt - 3 * tag).toISOString(), erledigtAm: null });
  // JUMEAU-3 24.12.2026 (migration 20261224009700) : deux modèles courts : 2 semaines de 4 étapes, et 1 semaine de 4 étapes ; toutes finies le jour même
  for (const [modell, wochen] of [["r7_kurz", 2], ["r7_eins", 1]]) for (let w = 1; w <= wochen; w++) for (let i = 0; i < 4; i++) {
    const erstellt = jetzt - (w * 7 + i) * tag;
    todos.push({ id: `kette:funktion_folge:${modell}:k${w}${i}:folge_1`, status: "erledigt", createdAt: new Date(erstellt).toISOString(), erledigtAm: new Date(erstellt + 3600000).toISOString() });
  }
  return todos;
}

beforeAll(async () => {
  W = await weltAufbauen();
  const H = helfer(W);
  await H.q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1) on conflict do nothing");
  await H.q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, 'Banc Ablauf', 1, $2) on conflict do nothing",
    [MODELL, J([{ nr: 1, funktion_id: "verwaltung", titel: "Unterlagen prüfen", frist_werktage: 2 }, { nr: 2, funktion_id: "verwaltung", titel: "Freigeben", frist_werktage: 3 }])]);
  for (const m of ["r7_kurz", "r7_eins"]) await H.q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $1, 1, $2) on conflict do nothing", [m, J([{ nr: 1, funktion_id: "verwaltung", titel: "Unterlagen prüfen", frist_werktage: 2 }])]);
  await H.q("insert into public.app_state (key, value) values ('state:koordination', $1) on conflict (key) do update set value = excluded.value", [J({ todos: aufgaben() })]);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① le fichier", () => {
  it("additif, RLS sur six tables, inverse sans effacement", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b/i);
    expect(code).not.toMatch(/\b(drop|truncate)\s+(table|function|policy|column)?/i);
    expect([...code.matchAll(/alter table ([\w.]+)/gi)].map((m) => m[1]).every((t) => /^public\.zwilling_/.test(t))).toBe(true);
    for (const t of ["zwilling_frist", "zwilling_regler_soll", "zwilling_autonomie", "zwilling_autonomie_messung", "zwilling_szenario", "zwilling_regler_verlauf"]) {
      expect(code).toContain(`alter table public.${t} enable row level security`);
    }
    expect(code).not.toMatch(/\blohn\w*\s*\(|public\.lohn/i);   // aucune table ni fonction de paie lue
    expect(INV).not.toMatch(/\b(delete|drop|truncate)\b/i);
  });
});

describe("② clé et droits", () => {
  it("clé AUS : 55000 partout", async () => {
    const H = helfer(W);
    await H.ohne(CLE);
    for (const f of ["zwilling_regler_lesen()", `zwilling_regler_ziel('${MODELL}')`, "zwilling_autonomie_lesen()",
      "zwilling_szenario_vorschau('frist', '{\"fristen\":[{\"modell\":\"r7_banc\",\"nr\":1,\"wert\":3}]}'::jsonb)"]) {
      expect(await H.als("chefin", `select public.${f} r`), f).toBe("55000");
    }
    expect(await H.als("service", "select public.zwilling_autonomie_darf('75626bf8d8', 1) r")).toBe(false);
  });
  it("aucune lecture directe, aucune aide interne ; hors bureau refusé", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    for (const t of ["zwilling_frist", "zwilling_autonomie", "zwilling_szenario", "zwilling_regler_verlauf"]) {
      expect(await H.als("chefin", `select count(*) r from public.${t}`)).toBe("42501");
    }
    expect(await H.als("chefin", `select public.zwilling_ablauf_rejeu('${MODELL}', '{}'::jsonb, 28) r`)).toBe("42501");
    expect(await H.als("chefin", "select public.zwilling_autonomie_darf('75626bf8d8', 1) r")).toBe("42501");
    expect(await H.als("chefin", "select public.zwilling_autonomie_messen('75626bf8d8', 'ausgefuehrt') r")).toBe("42501");
    for (const k of ["ma", "inaktiv", "ohne", "anon"]) expect(await H.als(k, "select public.zwilling_regler_lesen() r"), k).toBe("42501");
  });
});

describe("③ Regler", () => {
  it("Ist, Soll avec origine, atteignable, paramètres rejoués (monotones)", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    const z = await H.als("lohn", `select public.zwilling_regler_ziel('${MODELL}') r`);
    expect(z.name).toBe("Banc Ablauf");
    expect(z.ist.anzahl).toBeGreaterThan(10);   // 4 semaines, sans l'étape stornée
    expect(z.ist.quote).toBeGreaterThan(0);
    expect(z.ist.quote).toBeLessThan(100);
    expect(z.wochen.length).toBeGreaterThanOrEqual(11);
    expect(z.erreichbar).not.toBeNull();
    expect(z.soll).toMatchObject({ herkunft: "verlauf", wert: z.erreichbar });
    expect(z.erreichbar_aus).toBe(4); expect(z.soll.aus_wochen).toBe(4);   // douze semaines : les quatre meilleures (20261224009700)
  });
  it("20261224009700 : « Erreichbar » dès deux semaines, avec le nombre de semaines ; une seule : rien, le Soll reste la valeur de départ", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    const k = await H.als("lohn", "select public.zwilling_regler_ziel('r7_kurz') r"), wk = k.wochen.filter((w) => w.anzahl >= 3).length;
    expect(wk).toBeGreaterThanOrEqual(2); expect(wk).toBeLessThan(4);
    expect(k.erreichbar).not.toBeNull(); expect(k.erreichbar_aus).toBe(wk); expect(k.soll).toMatchObject({ herkunft: "verlauf", wert: k.erreichbar, aus_wochen: wk });
    const e = await H.als("lohn", "select public.zwilling_regler_ziel('r7_eins') r");
    if (e.wochen.filter((w) => w.anzahl >= 3).length < 2) { expect(e.erreichbar).toBeNull(); expect(e.erreichbar_aus).toBeNull(); expect(e.soll).toMatchObject({ herkunft: "ausgangswert", wert: 90 }); }
  });
  it("paramètres rejoués (monotones)", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    const z = await H.als("lohn", `select public.zwilling_regler_ziel('${MODELL}') r`);
    expect(z.parameter.map((p) => p.nr)).toEqual([1, 2]);
    const p1 = z.parameter[0];
    expect(p1.frist).toMatchObject({ wert: 2, herkunft: "abgeleitet" });
    const v = Object.fromEntries(p1.varianten.map((x) => [x.wert, x.rejeu.spaet]));
    expect(v[1]).toBeGreaterThanOrEqual(v[3]);
    expect(v[3]).toBeGreaterThanOrEqual(v[4]);
    // une Frist immense : plus aucun retard sur l'étape
    const r = await H.q(`select public.zwilling_ablauf_rejeu('${MODELL}', '{"1": 365, "2": 365}'::jsonb, 28) r`);
    expect(r[0].r.spaet).toBe(0);
  });
  it("le Soll de la Leitung prime ; lohn ne le règle pas ; retour au Soll déduit", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    expect(await H.als("lohn", `select public.zwilling_regler_soll_setzen('ablauf_fristgerecht:${MODELL}', 95, null) r`)).toBe("42501");
    expect(await H.als("chefin", `select public.zwilling_regler_soll_setzen('ablauf_fristgerecht:${MODELL}', 101, null) r`)).toBe("22023");
    expect(await H.als("chefin", `select public.zwilling_regler_soll_setzen('ablauf_fristgerecht:${MODELL}', 95, 'Banc') r`)).toMatchObject({ wert: 95 });
    expect((await H.als("lohn", `select public.zwilling_regler_ziel('${MODELL}') r`)).soll).toMatchObject({ wert: 95, herkunft: "leitung" });
    await H.als("master", `select public.zwilling_regler_soll_setzen('ablauf_fristgerecht:${MODELL}', null, null) r`);
    expect((await H.als("lohn", `select public.zwilling_regler_ziel('${MODELL}') r`)).soll.herkunft).toBe("verlauf");
  });
});

describe("④ Fristen", () => {
  it("profil > projekt > firma ; retrait sans effacement ; refus nommés ; journal", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    const s = (k, portee, ref, wert) => H.als(k, "select public.zwilling_frist_setzen('vorwarnung', 'nachweis', $1, $2, $3, 'tage', 'Banc') r", [portee, ref, wert]);
    expect(await s("lohn", "firma", "", 30)).toBe("42501");
    expect(await s("chefin", "profil", "gibtsnicht", 30)).toBe("22023");
    expect(await s("chefin", "firma", "x", 30)).toBe("22023");
    expect(await s("chefin", "firma", "", 0)).toBe("22023");
    expect(await s("chefin", "firma", "", 30)).toMatchObject({ wert: 30, portee: "firma", herkunft: "leitung" });
    await s("master", "projekt", "P-1", 21);
    await s("chefin", "profil", "verwaltung", 14);
    const w = async (proj, prof) => (await H.q("select public.zwilling_frist_wert('vorwarnung', 'nachweis', $1, $2) r", [proj, prof]))[0].r;
    expect((await w("P-1", "verwaltung")).wert).toBe(14);
    expect((await w("P-1", "lohn")).wert).toBe(21);
    expect((await w(null, null)).wert).toBe(30);
    await s("chefin", "profil", "verwaltung", null);
    expect((await w("P-1", "verwaltung")).wert).toBe(21);
    expect((await H.q("select count(*)::int n from public.zwilling_frist where element = 'nachweis' and portee = 'profil' and not aktiv"))[0].n).toBe(1);
    expect((await H.q("select count(*)::int n from public.zwilling_regler_verlauf where art = 'frist' and ziel like 'vorwarnung:nachweis@%'"))[0].n).toBe(4);   // 25.12. : nur die vier Schritte von hier ; Migrationen setzen eigene Fristen mit eigener Spur
  });
});

describe("⑤ autonomie", () => {
  it("départ, plafonds, historique exigé, niveau 5 refusé, Geschäftsführung seule", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    const ids = (await H.q(`select (select id from public.zwilling_katalog where art = 'aktion' and modul <> 'lohn' and domaene <> 'geld' and id not in (select katalog_id from public.zwilling_anker) limit 1) a,
      (select id from public.zwilling_katalog where art = 'meldung' limit 1) m, (select id from public.zwilling_katalog where modul = 'lohn' limit 1) l`))[0];
    const l = await H.als("lohn", "select public.zwilling_autonomie_lesen() r");
    const z = Object.fromEntries(l.zeilen.map((x) => [x.id, x]));
    expect(l.zeilen.length).toBe(1539);
    expect(l.darf_autonomie).toBe(false);
    expect(z[ids.a]).toMatchObject({ stufe: 2, grenze: 4, gesetzt: false });
    expect(z[ids.m].stufe).toBe(1);
    expect(z[ids.l]).toMatchObject({ stufe: 1, grenze: 1 });
    const set = (k, id, st) => H.als(k, "select public.zwilling_autonomie_setzen($1, $2, 'Banc') r", [id, st]);
    expect(await set("master", ids.a, 1)).toBe("42501");
    expect(await set("chefin", ids.l, 2)).toBe("23514");
    expect(await set("chefin", ids.a, 5)).toBe("0A000");
    expect(await set("chefin", ids.a, 3)).toBe("23P01");
    for (let i = 0; i < 10; i++) await H.als("service", "select public.zwilling_autonomie_messen($1, 'ausgefuehrt') r", [ids.a]);
    expect(await set("chefin", ids.a, 3)).toMatchObject({ stufe: 3, vorher: 2 });
    expect(await set("chefin", ids.a, 4)).toBe("23P01");
    expect(await H.als("service", "select public.zwilling_autonomie_darf($1, 3) r", [ids.a])).toBe(true);
    expect(await H.als("service", "select public.zwilling_autonomie_darf($1, 4) r", [ids.a])).toBe(false);
    expect(await set("chefin", ids.a, 1)).toMatchObject({ stufe: 1 });   // descendre : toujours permis
    expect(await H.als("service", "select public.zwilling_autonomie_darf($1, 2) r", [ids.l])).toBe(false);   // paie : jamais au-delà de 1
  });
});

describe("⑥ simulateur commun", () => {
  it("Fristen : vorschau pour tous ; training jamais appliqué ; entwurf appliqué tel que simulé", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    const ein = J({ fristen: [{ modell: MODELL, nr: 1, wert: 6 }, { modell: MODELL, nr: 2, wert: 6 }] });
    const v = await H.als("lohn", "select public.zwilling_szenario_vorschau('frist', $1::jsonb) r", [ein]);
    expect(v.modelle[0].simuliert.spaet).toBeLessThanOrEqual(v.modelle[0].heute.spaet);
    expect(await H.als("lohn", "select public.zwilling_szenario_vorschau('frist', $1::jsonb) r", [J({ fristen: [{ modell: MODELL, nr: 9, wert: 1 }] })])).toBe("22023");
    expect(await H.als("lohn", "select public.zwilling_szenario_speichern('Probe', 'frist', 'entwurf', $1::jsonb) r", [ein])).toBe("42501");
    const t = await H.als("lohn", "select public.zwilling_szenario_speichern('Übung', 'frist', 'training', $1::jsonb) r", [ein]);
    expect(await H.als("chefin", "select public.zwilling_szenario_annehmen($1::uuid) r", [t.id])).toBe("0A000");
    const e = await H.als("chefin", "select public.zwilling_szenario_speichern('Fristen lockern', 'frist', 'entwurf', $1::jsonb) r", [ein]);
    expect(await H.als("chefin", "select public.zwilling_szenario_annehmen($1::uuid) r", [e.id])).toMatchObject({ angenommen: true });
    expect(await H.als("chefin", "select public.zwilling_szenario_annehmen($1::uuid) r", [e.id])).toBe("22023");
    const nach = await H.q(`select public.zwilling_ablauf_rejeu('${MODELL}', '{}'::jsonb, 28) r`);
    expect(nach[0].r.spaet).toBe(e.ergebnis.modelle[0].simuliert.spaet);   // exactement ce qui a été simulé
    expect((await H.q(`select public.zwilling_frist_wert('schritt', '${MODELL}#1') r`))[0].r).toMatchObject({ wert: 6, herkunft: "leitung" });
  });
  it("Vertretung : Ersatz-Simulation sur tout le catalogue, puis appliquée", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    const ein = J({ abwesend: ["fuhrpark", "kraftstoff"], vertretung: { fuhrpark: "einsatzleiter", kraftstoff: "einsatzleiter" } });
    const v = await H.als("teamleiter", "select public.zwilling_szenario_vorschau('vertretung', $1::jsonb) r", [ein]);
    expect(v.heute.je_profil.fuhrpark).toBe(0);
    expect(v.simuliert.je_profil.einsatzleiter).toBeGreaterThan(v.heute.je_profil.einsatzleiter);
    expect(v.simuliert.ohne_empfaenger).toBeLessThanOrEqual(v.heute.ohne_empfaenger);
    expect(await H.als("teamleiter", "select public.zwilling_szenario_vorschau('vertretung', $1::jsonb) r", [J({ abwesend: ["x"] })])).toBe("22023");
    const e = await H.als("master", "select public.zwilling_szenario_speichern('Urlaub Fuhrpark', 'vertretung', 'entwurf', $1::jsonb) r", [ein]);
    await H.als("master", "select public.zwilling_szenario_annehmen($1::uuid) r", [e.id]);
    expect((await H.q("select vertretung from public.zwilling_vertretung where profil = 'fuhrpark'"))[0].vertretung).toBe("einsatzleiter");
    expect((await H.q("select count(*)::int n from public.zwilling_katalog_verlauf where art = 'vertretung' and grund like 'Szenario:%'"))[0].n).toBe(2);
  });
});

describe("⑦ la page", () => {
  it("15 profils, l'objectif du modèle, les droits", async () => {
    const H = helfer(W);
    await H.schalter({ [CLE]: "an" });
    const l = await H.als("chefin", "select public.zwilling_regler_lesen() r");
    expect(l.matrix).toHaveLength(15);
    expect(l.matrix.find((m) => m.profil === "fuhrpark")).toMatchObject({ vertretung: "einsatzleiter", konten: 1 });
    expect(l.ziele.find((z) => z.modell === MODELL).ist.anzahl).toBeGreaterThan(0);
    expect(l).toMatchObject({ darf_regeln: true, darf_autonomie: true });
    expect(await H.als("master", "select public.zwilling_regler_lesen() r")).toMatchObject({ darf_regeln: true, darf_autonomie: false });
    const lohn = await H.als("lohn", "select public.zwilling_regler_lesen() r");
    expect(lohn).toMatchObject({ darf_regeln: false, darf_autonomie: false });
    expect(lohn.szenarien.every((s) => s.modus === "entwurf" || s.meins)).toBe(true);
  });
});

describe("⑧ inverse", () => {
  it("ferme les portes, garde les lignes", async () => {
    const H = helfer(W);
    await W.exec(INV);
    expect(await H.als("chefin", "select public.zwilling_regler_lesen() r")).toBe("42501");
    expect((await H.q("select count(*)::int n from public.zwilling_szenario"))[0].n).toBeGreaterThan(0);
    expect((await H.q("select count(*)::int n from public.zwilling_regler_verlauf"))[0].n).toBeGreaterThan(0);
  });
});
