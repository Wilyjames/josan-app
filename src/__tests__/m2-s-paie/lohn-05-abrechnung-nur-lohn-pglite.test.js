// ============================================================
//  M2.s-paie · FAUTE-lohn-05 (HAUTE, paie ; banc rouge de M1.ba-17, m1/audit-ba17-1112 @1393233f01).
//  Garde serveur du DÉCOMPTE Zeitbefund, interrupteur read_from["lohn:abrechnung_nur_lohn"] (absent = AUS).
//  Migration : supabase/migrations/20261112431400_m2_lohn_abrechnung_nur_lohn_schalter.sql
//  Monde m2-s-droits : toutes les migrations, droits de PRODUCTION, 16 profils (15 Dispo + Mitarbeiter)
//  + compte désactivé + compte sans profil + anon. DONNÉES INVENTÉES.
//  ① le banc de ba-17 sous AN : Lohn écrit ; l'Einsatzleitung est refusée (42501), rien n'est gardé.
//  ② sous AUS : pour chaque profil et chaque geste, MÊME code et MÊME valeur que la base SANS la migration.
//  ③ sous AN : chaque profil × geste rend la même chose que sous AUS, SAUF un décompte nouveau, modifié ou retiré
//     écrit sans sonder.zeit_abrechnen, qui rend 42501 et ne laisse rien.
//  ④ Teamleiter : la garde suit le droit tel qu'il est en prod (À TRANCHER par le propriétaire, fiche).
//  ⑤ anon → 42501 sur les fonctions neuves.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const MIG = "20261112431400_m2_lohn_abrechnung_nur_lohn_schalter.sql";
const KEY = "state:zeitbefunde";
const ALT_AB = { id: "k-alt", art: "abrechnung", minuten: 480, kategorie: "schicht_vor_ort_geaendert", text: "erfunden alt", akteur: "lm", rolle: "lohn", ts: "2026-11-02T18:00:00Z" };
const NOTIZ = { id: "k-n0", text: "Notiz erfunden", akteur: "el", rolle: "einsatzleiter", ts: "2026-11-02T17:00:00Z" };
const BASIS = {
  "zb-1": { ma: "anna-a", tag: "2026-11-02", stunden: 8, korrekturen: [] },
  "zb-2": { ma: "bernd-b", tag: "2026-11-02", stunden: 8, korrekturen: [NOTIZ, ALT_AB] },
};
const NEU_AB = { id: "k-x", art: "abrechnung", minuten: 600, kategorie: "schicht_vor_ort_geaendert", text: "erfunden", akteur: "x", rolle: "x", ts: "2026-11-03T08:00:00Z" };
const mit = (patch) => ({ ...BASIS, ...patch });
/** Les gestes : le nouveau document entier (l'écran réécrit la carte entière). */
const GESTE = {
  abrechnung_neu: mit({ "zb-1": { ...BASIS["zb-1"], korrekturen: [NEU_AB] } }),
  abrechnung_geaendert: mit({ "zb-2": { ...BASIS["zb-2"], korrekturen: [NOTIZ, { ...ALT_AB, minuten: 720 }] } }),
  abrechnung_zurueck: mit({ "zb-2": { ...BASIS["zb-2"], korrekturen: [NOTIZ, { ...ALT_AB, zurueckgenommen: true }] } }),
  notiz_neu: mit({ "zb-1": { ...BASIS["zb-1"], korrekturen: [{ id: "k-n1", text: "Notiz", akteur: "x", ts: "2026-11-03T08:00:00Z" }] } }),
  notiz_art_andere: mit({ "zb-1": { ...BASIS["zb-1"], korrekturen: [{ id: "k-n2", art: "notiz", minuten: 600, text: "n" }] } }),
  stunden_neben_alt_ab: mit({ "zb-2": { ...BASIS["zb-2"], stunden: 9 } }),
  zb_neu_ohne_ab: mit({ "zb-3": { ma: "anna-a", tag: "2026-11-04", stunden: 7, korrekturen: [] } }),
  zb_neu_mit_ab: mit({ "zb-3": { ma: "anna-a", tag: "2026-11-04", stunden: 7, korrekturen: [NEU_AB] } }),
  abrechnung_entfernt: mit({ "zb-2": { ...BASIS["zb-2"], korrekturen: [NOTIZ] } }),
  zb_mit_ab_entfernt: { "zb-1": BASIS["zb-1"] },
  notiz_entfernt_ab_bleibt: mit({ "zb-2": { ...BASIS["zb-2"], korrekturen: [ALT_AB] } }),
  alt_ab_umsortiert: mit({ "zb-2": { ...BASIS["zb-2"], korrekturen: [{ ...ALT_AB }, NOTIZ].reverse() } }),
};
/** Gestes qui apportent un décompte NOUVEAU, MODIFIÉ ou RETIRÉ (ceux que la garde juge). */
const GEJUDGT = new Set(["abrechnung_neu", "abrechnung_geaendert", "abrechnung_zurueck", "zb_neu_mit_ab", "abrechnung_entfernt", "zb_mit_ab_entfernt"]);
const PROFILE = [...Object.keys(KONTEN), "anon"];
const WEGE = ["part", "tabelle"];

let basis, db;
const lesen = (v) => (typeof v === "string" ? JSON.parse(v) : v);

/** Un geste, au nom de `name`, par `weg` ; interrupteur `schalter` (null = clé absente). Rend {code, wert} ; rien ne reste. */
async function geste(welt, name, weg, doc, schalter) {
  await welt.exec("begin");
  try {
    if (schalter !== undefined) {
      await welt.query("update public.app_config set value = (coalesce(value, '{}'::jsonb) - 'lohn:abrechnung_nur_lohn')"
        + " || case when $1::text is null then '{}'::jsonb else jsonb_build_object('lohn:abrechnung_nur_lohn', $1::text) end where key = 'read_from'", [schalter]);
    }
    const claims = name === "anon" ? { role: "anon" } : { sub: KONTEN[name].sub, role: "authenticated" };
    await welt.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(claims)]);
    await welt.exec(name === "anon" ? "set local role anon" : "set local role authenticated");
    let code = "ok";
    await welt.exec("savepoint op");
    try {
      if (weg === "part") await welt.query("select public.app_state_eigen_schreiben($1, $2, 1) j", [KEY, JSON.stringify(doc)]);
      else {
        const r = await welt.query("update public.app_state set value = $2, version = version + 1 where key = $1", [KEY, JSON.stringify(doc)]);
        if (!r.affectedRows) code = "0 Zeilen";
      }
    } catch (e) { code = e.code || String(e.message); await welt.exec("rollback to savepoint op"); }
    await welt.exec("reset role");
    await welt.query("select set_config('request.jwt.claims', '', true)");
    const wert = lesen((await welt.query("select value from public.app_state where key = $1", [KEY])).rows[0].value);
    return { code, wert };
  } finally { await welt.exec("rollback"); }
}

async function rechtVon(welt, name) {
  if (name === "anon") return false;
  await welt.exec("begin");
  try {
    await welt.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[name].sub, role: "authenticated" })]);
    return (await welt.query("select public.hat_recht('sonder.zeit_abrechnen') r")).rows[0].r === true;
  } catch { return false; } finally { await welt.exec("rollback"); }
}

const vorbereiten = async (welt) => {
  await welt.query("insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, now())", [KEY, JSON.stringify(BASIS)]);
  await welt.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
};

beforeAll(async () => {
  [basis, db] = await Promise.all([weltAufbauen({ ohne: [MIG] }), weltAufbauen()]);
  await vorbereiten(basis); await vorbereiten(db);
}, 600000);
afterAll(async () => { await basis?.close(); await db?.close(); });

const abrechnungen = (wert, zb) => ((wert[zb] && wert[zb].korrekturen) || []).filter((k) => k && k.art === "abrechnung");

describe("FAUTE-lohn-05 · ① le banc de ba-17, interrupteur AN", () => {
  it("témoin : le profil Lohn écrit son décompte", async () => {
    const r = await geste(db, "lohn", "part", GESTE.abrechnung_neu, "an");
    expect(r.code).toBe("ok");
    expect(abrechnungen(r.wert, "zb-1").length).toBe(1);
  }, 60000);
  it("Einsatzleitung : refus 42501, AUCUN décompte gardé", async () => {
    const r = await geste(db, "einsatzleiter", "part", GESTE.abrechnung_neu, "an");
    expect(r.code).toBe("42501");
    expect(abrechnungen(r.wert, "zb-1")).toEqual([]);
  }, 60000);
  it("Einsatzleitung : le refus porte le texte du client (ABRECHNUNG_FALSCHE_ROLLE)", async () => {
    await db.exec("begin");
    try {
      await db.query("update public.app_config set value = value || '{\"lohn:abrechnung_nur_lohn\":\"an\"}'::jsonb where key = 'read_from'");
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.einsatzleiter.sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      await expect(db.query("select public.app_state_eigen_schreiben($1, $2, 1)", [KEY, JSON.stringify(GESTE.abrechnung_neu)]))
        .rejects.toThrow("Nur Lohnbuchhaltung, Geschäftsführung und Administrator rechnen Stunden ab");
    } finally { await db.exec("rollback"); }
  }, 60000);
  it("Einsatzleitung : RETIRER un décompte (ou le Zeitbefund qui le porte) → 42501, le décompte reste", async () => {
    // Le Zeitbefund ENTIER retiré : déjà refusé aujourd'hui (P0001, trg_19_app_state_listen_wache), la garde
    // passe après lui et ne change pas ce code (③). Le cas fautif est le retrait de l'entrée seule.
    for (const g of ["abrechnung_entfernt"]) {
      const aus = await geste(db, "einsatzleiter", "part", GESTE[g], null);
      expect({ g, aus: aus.code, reste: abrechnungen(aus.wert, "zb-2").length }).toEqual({ g, aus: "ok", reste: 0 });   // aujourd'hui (AUS) : la décision de paie disparaît
      const r = await geste(db, "einsatzleiter", "part", GESTE[g], "an");
      expect(r.code).toBe("42501");
      expect(abrechnungen(r.wert, "zb-2")).toEqual([ALT_AB]);
    }
  }, 60000);
  it("Einsatzleitung : retirer une NOTE à côté d'un décompte inchangé passe", async () => {
    const r = await geste(db, "einsatzleiter", "part", GESTE.notiz_entfernt_ab_bleibt, "an");
    expect(r.code).toBe("ok");
    expect(r.wert["zb-2"].korrekturen).toEqual([ALT_AB]);
  }, 60000);
  it("valeur ILLISIBLE (remarque A.mig) : refusée avant la garde, même code sous AUS et AN, rien d'écrit", async () => {
    // trg_19_app_state_listen_wache refuse une nouvelle valeur illisible (P0001) ; la garde (trg_19z) passe après.
    for (const name of ["einsatzleiter", "lnb", "teamleiter"]) {
      const res = {};
      for (const s of [null, "an"]) {
        await db.exec("begin");
        try {
          if (s) await db.query("update public.app_config set value = value || '{\"lohn:abrechnung_nur_lohn\":\"an\"}'::jsonb where key = 'read_from'");
          await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[name].sub, role: "authenticated" })]);
          await db.exec("set local role authenticated");
          await db.exec("savepoint op");
          try { await db.query("select public.app_state_eigen_schreiben($1, $2, 1)", [KEY, "{kaputt"]); res[s] = "ok"; }
          catch (e) { res[s] = e.code; await db.exec("rollback to savepoint op"); }
          await db.exec("reset role");
          const w = lesen((await db.query("select value from public.app_state where key = $1", [KEY])).rows[0].value);
          expect(w).toEqual(BASIS);
        } finally { await db.exec("rollback"); }
      }
      expect(res[null]).not.toBe("ok");
      expect(res.an).toBe(res[null]);
    }
  }, 60000);
  it("Einsatzleitung : sa NOTE (art ≠ abrechnung) passe toujours, aucun refus global", async () => {
    const r = await geste(db, "einsatzleiter", "part", GESTE.notiz_neu, "an");
    expect(r.code).toBe("ok");
    expect(r.wert["zb-1"].korrekturen.length).toBe(1);
  }, 60000);
  it("Einsatzleitung : changer les heures d'un Zeitbefund qui porte un décompte ancien passe, le décompte reste tel quel", async () => {
    const r = await geste(db, "einsatzleiter", "part", GESTE.stunden_neben_alt_ab, "an");
    expect(r.code).toBe("ok");
    expect(r.wert["zb-2"].stunden).toBe(9);
    expect(abrechnungen(r.wert, "zb-2")).toEqual([ALT_AB]);
  }, 60000);
});

describe("FAUTE-lohn-05 · ①bis le vrai aller-retour de l'écran (lecture masquée → écriture), interrupteur AN", () => {
  // Un décompte ancien qui porte des montants : la PART les masque à la lecture et les remet à l'écriture.
  const AB_GELD = { ...ALT_AB, satzCentProStunde: 1850, abweichungCent: 3700 };
  for (const name of ["einsatzleiter", "teamleiter", "lohn"]) {
    it(`${name} : relit par la part, change les heures, réécrit → passe, le décompte ancien reste intact`, async () => {
      await db.exec("begin");
      try {
        await db.query("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify(mit({ "zb-2": { ...BASIS["zb-2"], korrekturen: [NOTIZ, AB_GELD] } }))]);
        await db.query("update public.app_config set value = value || '{\"lohn:abrechnung_nur_lohn\":\"an\"}'::jsonb where key = 'read_from'");
        await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[name].sub, role: "authenticated" })]);
        await db.exec("set local role authenticated");
        const r = (await db.query("select public.app_state_eigen_lesen($1) j", [KEY])).rows[0].j;
        const w = lesen(r.value);
        w["zb-2"].stunden = 10;
        await db.query("select public.app_state_eigen_schreiben($1, $2, $3)", [KEY, JSON.stringify(w), r.version]);
        await db.exec("reset role");
        const nach = lesen((await db.query("select value from public.app_state where key = $1", [KEY])).rows[0].value);
        expect(nach["zb-2"].stunden).toBe(10);
        expect(abrechnungen(nach, "zb-2")).toEqual([AB_GELD]);
      } finally { await db.exec("rollback"); }
    }, 60000);
  }
});

describe("FAUTE-lohn-05 · ② AUS = la base sans la migration, profil × geste × chemin", () => {
  for (const schalter of [null, "aus", "ein"]) {
    it(`interrupteur ${schalter === null ? "absent" : JSON.stringify(schalter)} : identique à la base (16 profils + désactivé + sans profil + anon)`, async () => {
      const ecarts = [];
      for (const name of PROFILE) for (const weg of WEGE) for (const [g, doc] of Object.entries(GESTE)) {
        const a = await geste(basis, name, weg, doc, schalter);
        const b = await geste(db, name, weg, doc, schalter);
        if (JSON.stringify(a) !== JSON.stringify(b)) ecarts.push(`${name}/${weg}/${g} : base ${a.code} ≠ ${b.code}`);
      }
      expect(ecarts.join("\n")).toBe("");
    }, 600000);
  }
});

describe("FAUTE-lohn-05 · ③ AN : seul le décompte sans droit change", () => {
  it("chaque profil × geste × chemin : comme AUS, sauf décompte nouveau/modifié/retiré sans sonder.zeit_abrechnen → 42501 et rien d'écrit", async () => {
    const ecarts = [];
    const bilan = {};
    for (const name of PROFILE) {
      const recht = await rechtVon(db, name);
      for (const weg of WEGE) for (const [g, doc] of Object.entries(GESTE)) {
        const aus = await geste(db, name, weg, doc, null);
        const an = await geste(db, name, weg, doc, "an");
        const sollRefus = !recht && GEJUDGT.has(g) && aus.code === "ok"
          && JSON.stringify(abrechnungen(aus.wert, "zb-1").concat(abrechnungen(aus.wert, "zb-2"), abrechnungen(aus.wert, "zb-3")))
             !== JSON.stringify(abrechnungen(BASIS, "zb-1").concat(abrechnungen(BASIS, "zb-2")));
        if (sollRefus) {
          if (an.code !== "42501" || JSON.stringify(an.wert) !== JSON.stringify(BASIS)) ecarts.push(`${name}/${weg}/${g} : attendu 42501 sans écriture, obtenu ${an.code}`);
          bilan[name] = (bilan[name] || 0) + 1;
        } else if (JSON.stringify(an) !== JSON.stringify(aus)) ecarts.push(`${name}/${weg}/${g} : AUS ${aus.code} ≠ AN ${an.code}`);
      }
    }
    expect(ecarts.join("\n")).toBe("");
    // Bilan exact (droits de prod) : seuls l'Einsatzleitung et le LN-Management décomptaient sans le droit,
    // par la part (5 gestes jugés chacun ; le Zeitbefund entier retiré est déjà refusé, P0001) ; la table leur est déjà fermée.
    expect(bilan).toEqual({ einsatzleiter: 5, lnb: 5 });
    // Le geste fautif de ba-17 est bien atteint : l'Einsatzleitung avait un décompte accepté sous AUS.
    expect(bilan.einsatzleiter).toBeGreaterThan(0);
    // Les profils qui portent le droit en prod ne perdent rien.
    for (const p of ["lohn", "chefin", "master"]) expect(bilan[p]).toBeUndefined();
  }, 600000);

  it("Lohn-Manager : écrit, modifie et reprend toujours son décompte, par la part et par la table", async () => {
    for (const weg of WEGE) for (const g of GEJUDGT) {
      const r = await geste(db, "lohn", weg, GESTE[g], "an");   // écrire, modifier, reprendre, retirer
      const aus = await geste(db, "lohn", weg, GESTE[g], null);
      expect({ weg, g, code: r.code }).toEqual({ weg, g, code: aus.code });
      expect(r.wert).toEqual(aus.wert);
    }
    expect((await geste(db, "lohn", "part", GESTE.abrechnung_zurueck, "an")).wert["zb-2"].korrekturen[1].zurueckgenommen).toBe(true);
  }, 120000);

  it("serveur sans claims (migrations, cron) : passe toujours", async () => {
    await db.exec("begin");
    try {
      await db.query("update public.app_config set value = value || '{\"lohn:abrechnung_nur_lohn\":\"an\"}'::jsonb where key = 'read_from'");
      await db.query("select set_config('request.jwt.claims', '', true)");
      await db.query("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify(GESTE.abrechnung_neu)]);
      const w = lesen((await db.query("select value from public.app_state where key = $1", [KEY])).rows[0].value);
      expect(abrechnungen(w, "zb-1").length).toBe(1);
    } finally { await db.exec("rollback"); }
  }, 60000);
});

describe("FAUTE-lohn-05 · ④ Teamleiter : la garde suit le droit de PROD (TRANCHÉ 13.11 par le propriétaire : le TL garde sonder.zeit_abrechnen)", () => {
  it("avec sonder.zeit_abrechnen (prod d'aujourd'hui) : son décompte passe, comme sous AUS", async () => {
    expect(await rechtVon(db, "teamleiter")).toBe(true);
    const r = await geste(db, "teamleiter", "part", GESTE.abrechnung_neu, "an");
    expect(r.code).toBe("ok");
  }, 60000);
  it("si le propriétaire retire le droit (role_permissions, fiche) : refus 42501, rien de gardé", async () => {
    await db.exec("begin");
    try {
      await db.exec("set local session_replication_role = replica");
      await db.query("delete from public.role_permissions where rolle = 'teamleiter' and permission = 'sonder.zeit_abrechnen'");
      await db.exec("set local session_replication_role = origin");
      const r = await (async () => {
        await db.query("update public.app_config set value = value || '{\"lohn:abrechnung_nur_lohn\":\"an\"}'::jsonb where key = 'read_from'");
        await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN.teamleiter.sub, role: "authenticated" })]);
        await db.exec("set local role authenticated");
        await db.exec("savepoint op");
        try { await db.query("select public.app_state_eigen_schreiben($1, $2, 1)", [KEY, JSON.stringify(GESTE.abrechnung_neu)]); return "ok"; }
        catch (e) { await db.exec("rollback to savepoint op"); return e.code; }
      })();
      await db.exec("reset role");
      expect(r).toBe("42501");
      const w = lesen((await db.query("select value from public.app_state where key = $1", [KEY])).rows[0].value);
      expect(abrechnungen(w, "zb-1")).toEqual([]);
    } finally { await db.exec("rollback"); }
  }, 60000);
});

describe("FAUTE-lohn-05 · ⑤ anon et droits des fonctions neuves", () => {
  const FN = [
    "select public.lohn_abrechnung_nur_lohn_an()",
    "select * from public.zeitbefund_abrechnung_eintraege('{}'::jsonb)",
    "select public.zeitbefund_abrechnung_nur_lohn_garde()",
  ];
  for (const sql of FN) {
    it(`anon → 42501 : ${sql}`, async () => {
      await db.exec("begin");
      try {
        await db.query("select set_config('request.jwt.claims', '{\"role\":\"anon\"}', true)");
        await db.exec("set local role anon");
        let c = "ok"; try { await db.query(sql); } catch (e) { c = e.code; }
        expect(c).toBe("42501");
      } finally { await db.exec("rollback"); }
    }, 60000);
  }
  it("aucun EXECUTE pour public ni anon ; la garde n'est pas appelable par authenticated", async () => {
    const r = (await db.query(`select p.proname, has_function_privilege('anon', p.oid, 'execute') anon,
        has_function_privilege('authenticated', p.oid, 'execute') auth,
        exists (select 1 from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a where a.grantee = 0 and a.privilege_type = 'EXECUTE') pub
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname in ('lohn_abrechnung_nur_lohn_an','zeitbefund_abrechnung_eintraege','zeitbefund_abrechnung_nur_lohn_garde')
      order by 1`)).rows;
    expect(r.length).toBe(3);
    for (const z of r) { expect(z.anon).toBe(false); expect(z.pub).toBe(false); }
    expect(r.find((z) => z.proname === "zeitbefund_abrechnung_nur_lohn_garde").auth).toBe(false);
  }, 60000);
  it("anon ne passe pas par app_state_eigen_schreiben (42501), sous AUS comme sous AN", async () => {
    for (const s of [null, "an"]) expect((await geste(db, "anon", "part", GESTE.abrechnung_neu, s)).code).toBe("42501");
  }, 60000);
});
