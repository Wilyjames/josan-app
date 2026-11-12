// ============================================================
//  M2.s-chantier (11.11.2026) — domaine « ln » : les RPC ln_* SECURITY DEFINER
//  exécutables par `authenticated` × 16 rôles, puis l'idempotence (même
//  p_request_id, sans, autre LN, deux utilisateurs).
//  Banc de CONSTAT : chaque faute = un test qui constate (chiffres nus) + un
//  `it.fails` qui affirme le comportement juste. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code, KONTEN, DROLES } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const ALLE = [...DROLES, "ma"];
let db;
const o = {};
const q = async (s, p) => (await db.query(s, p)).rows;
const w = async (s, p) => Object.values((await q(s, p))[0])[0];

/** Un appel dans la session de `name`, dans une transaction ANNULÉE (le monde reste intact). */
async function probe(name, sql, p) {
  return als(db, name, async () => {
    await db.exec("begin");
    try { return await code(db.query(sql, p)); } finally { await db.exec("rollback"); }
  });
}
/** Session avec le claim user_role (ce que custom_access_token_hook pose en prod). */
async function alsMitRolle(sub, userRole, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated", user_role: userRole })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const neuesLn = (schicht, baustelle, ma, status) =>
  w("insert into public.leistungsnachweise (schicht_id, baustelle_id, sakra_mitarbeiter_id, status) values ($1,$2,$3,$4) returning id", [schicht, baustelle, ma, status]);

beforeAll(async () => {
  db = await basisAufbauen({ ohne: ["20261111421930_s_chantier_ln_erfassen_einmal.sql", "20261112418550_s_chantier_ln_idempotenz_je_ln.sql", "20261112418610_s_chantier_ln_gf_pruefen_schalter.sql"] });   // monde d'AVANT S-CHANTIER-23 (ln-03) et d'avant 418550 (ln-04) ; les verts d'après : ln-erfassen-einmal-pglite, ln-idempotenz-je-ln-pglite
  o.MA1 = await w("insert into public.mitarbeiter (source_key, name) values ('anna-a','Anna Arndt') returning id");
  o.MA2 = await w("insert into public.mitarbeiter (source_key, name) values ('bert-b','Bert Brandt') returning id");
  await q("update public.profiles set mitarbeiter_uuid = $1 where id = $2", [o.MA1, KONTEN.ma.sub]);
  o.B1 = await w("insert into public.baustellen (name) values ('BS A') returning id");
  o.B2 = await w("insert into public.baustellen (name) values ('BS B') returning id");
  const sch = (b, d, k) => w("insert into public.schichten (baustelle_id, datum, source_key) values ($1,$2,$3) returning id", [b, d, k]);
  o.S1 = await sch(o.B1, "2026-10-19", "plan:KW43:b0:t0");
  o.S2 = await sch(o.B1, "2026-10-20", "plan:KW43:b0:t1");
  o.S3 = await sch(o.B2, "2026-10-20", "plan:KW43:b1:t1");
  o.S4 = await sch(o.B2, "2026-10-21", "plan:KW43:b1:t2");
  o.S5 = await sch(o.B2, "2026-10-22", "plan:KW43:b1:t3");
  o.L1 = await neuesLn(o.S1, o.B1, o.MA1, "eingereicht");   // Anna
  o.L2 = await neuesLn(o.S2, o.B1, o.MA2, "angefordert");   // Bert
  o.L3 = await neuesLn(o.S3, o.B2, o.MA2, "eingereicht");   // Bert
  o.L4 = await neuesLn(o.S4, o.B2, o.MA2, "eingereicht");   // Bert
  o.L5 = await neuesLn(o.S5, o.B2, o.MA1, "angefordert");   // Anna
}, 120000);
afterAll(async () => { if (db) await db.close(); });

describe("ln-01 · garde des RPC ln_* × 16 rôles", () => {
  const RPC = () => ({
    ln_erfassen: ["select public.ln_erfassen('sakra'::public.ln_quelle, null, null, null)", []],
    ln_neu_zuordnen: ["select public.ln_neu_zuordnen($1,$2,null)", [o.L3, o.B1]],
    ln_pruefen: ["select public.ln_pruefen($1,true,null,null,null)", [o.L3]],
    ln_zeitraum_vorschlag: ["select public.ln_zeitraum_vorschlag($1,'2026-10-19','2026-10-20',null)", [o.B1]],
    ln_zeitraum_zuordnen: ["select public.ln_zeitraum_zuordnen($1,'2026-10-19','2026-10-20',null)", [o.L3]],
    ln_zuordnung_manuell: ["select public.ln_zuordnung_manuell($1,$2,'2026-10-19','2026-10-20',null)", [o.L3, o.B1]],
  });

  it("JUSTE : seuls les porteurs de ln.bearbeiten (master, lnb) passent ; 14 rôles sur 16 → 42501", async () => {
    const tafel = {};
    for (const [name, [sql, p]] of Object.entries(RPC())) {
      tafel[name] = {};
      for (const r of ALLE) tafel[name][r] = await probe(r, sql, p);
    }
    for (const [name, zeile] of Object.entries(tafel)) {
      const ok = Object.entries(zeile).filter(([, c]) => c === "ok").map(([r]) => r);
      const zu = Object.entries(zeile).filter(([, c]) => c === "42501").map(([r]) => r);
      expect(ok, name).toEqual(["master", "lnb"]);
      expect(zu.length, name).toBe(14);
    }
    // ln_zuordnung_bestaetigen : le LN n'a pas de Zeitraum → P0001 pour qui passe la garde, 42501 pour les autres.
    const best = {};
    for (const r of ALLE) best[r] = await probe(r, "select public.ln_zuordnung_bestaetigen($1,null)", [o.L3]);
    expect(Object.entries(best).filter(([, c]) => c !== "42501").map(([r]) => r)).toEqual(["master", "lnb"]);
  });

  it("CONSTAT ln-02 : la Geschäftsführung (chefin) est refusée par ln_pruefen — 42501 — alors que roles.js la laisse juger (ln.standard)", async () => {
    expect(await probe("chefin", "select public.ln_pruefen($1,true,null,null,null)", [o.L3])).toBe("42501");
    const rechte = await q("select permission from public.role_permissions where rolle = 'geschaeftsfuehrung' and permission in ('ln.bearbeiten','schreiben.ln','ln.select') order by 1");
    expect(rechte.map((r) => r.permission)).toEqual(["ln.select", "schreiben.ln"]);   // elle écrit le KV (schreiben.ln), pas les tables
  });
  // RETOURNÉ (M1.ba-02, 12.11) : décision du propriétaire (M2 13:48Z) ; correctif 20261112418610, garde de
  // ln_pruefen greffée, derrière read_from["chantier:ln_gf_pruefen"] = "an" (STANDARD AUS). Ce monde est
  // monté SANS 418610 : l'it la pose et allume l'interrupteur dans une transaction ANNULÉE.
  // ROUGE sans le fichier, VERT avec. Vert d'après complet : ln-gf-pruefen-pglite.
  it("S-CHANTIER ln-02 : la chefin, que l'app laisse juger un LN (roles.js ln.standard = master, chefin, lnb), passe ln_pruefen (avec 418610, chantier:ln_gf_pruefen = an)", async () => {
    await db.exec("begin");
    try {
      await spielen(db, "20261112418610_s_chantier_ln_gf_pruefen_schalter.sql");
      await q(`insert into public.app_config (key, value) values ('read_from', '{"chantier:ln_gf_pruefen":"an"}'::jsonb)
               on conflict (key) do update set value = public.app_config.value || excluded.value`);
      expect(await als(db, "chefin", () => code(db.query("select public.ln_pruefen($1,true,null,null,null)", [o.L3])))).toBe("ok");
    } finally { await db.exec("rollback"); }
  });

  it("ln_einreichen · JUSTE avec le claim user_role : le Mitarbeiter dépose SON LN (ok), pas celui d'un autre (42501)", async () => {
    const eigen = await alsMitRolle(KONTEN.ma.sub, "mitarbeiter", async () => {
      await db.exec("begin");
      try { return await code(db.query("select public.ln_einreichen($1,null,null)", [o.L5])); } finally { await db.exec("rollback"); }
    });
    const fremd = await alsMitRolle(KONTEN.ma.sub, "mitarbeiter", async () => {
      await db.exec("begin");
      try { return await code(db.query("select public.ln_einreichen($1,null,null)", [o.L2])); } finally { await db.exec("rollback"); }
    });
    expect([eigen, fremd]).toEqual(["ok", "42501"]);
  });
  it("ln_einreichen · CONSTAT (déjà couvert par 20261111111200_lot_l_einreichen_garde_ohne_claim.sql) : sans claim user_role, 16 rôles sur 16 passent sur le LN d'un autre", async () => {
    const out = {};
    for (const r of ALLE) out[r] = await probe(r, "select public.ln_einreichen($1,null,null)", [o.L2]);
    expect(Object.values(out).filter((c) => c === "ok").length).toBe(16);
  });
});

describe("ln-03/04 · idempotence des RPC ln_*", () => {
  it("CONSTAT ln-03 : ln_erfassen deux fois avec le MÊME p_request_id → 2 LN, 1 seul événement", async () => {
    const vor = await w("select count(*)::int from public.leistungsnachweise where schicht_id is null");
    const r = await als(db, "lnb", async () => [
      (await q("select public.ln_erfassen('sakra'::public.ln_quelle, null, $1, 'rid-erf-1') r", [o.MA1]))[0].r,
      (await q("select public.ln_erfassen('sakra'::public.ln_quelle, null, $1, 'rid-erf-1') r", [o.MA1]))[0].r,
    ]);
    const nach = await w("select count(*)::int from public.leistungsnachweise where schicht_id is null");
    const ev = await w("select count(*)::int from public.event_log where typ = 'rpc.ln_erfassen' and idempotenz_key = 'rpc:ln_erfassen:rid-erf-1'");
    expect(nach - vor).toBe(2);
    expect(r[0].ln_id).not.toBe(r[1].ln_id);
    expect(ev).toBe(1);
  });
  // RETOURNÉ (M1.ba-02, 12.11, décision M1 sur le plan …pild) : le correctif est en prod,
  // 20261111421930_s_chantier_ln_erfassen_einmal (S-CHANTIER-23) ; ce monde est monté SANS lui
  // (beforeAll). L'it la pose dans une transaction ANNULÉE et affirme la même valeur qu'avant :
  // ROUGE sans le fichier 421930, VERT avec. Vert d'après complet : ln-erfassen-einmal-pglite.
  it("S-CHANTIER ln-03 : ln_erfassen rejoué avec le même p_request_id ne crée PAS un second LN (avec 421930, transaction annulée)", async () => {
    await db.exec("begin");
    try {
      await spielen(db, "20261111421930_s_chantier_ln_erfassen_einmal.sql");
      const vor = await w("select count(*)::int from public.leistungsnachweise where schicht_id is null");
      await als(db, "lnb", async () => {
        await q("select public.ln_erfassen('sakra'::public.ln_quelle, null, $1, 'rid-erf-2')", [o.MA1]);
        await q("select public.ln_erfassen('sakra'::public.ln_quelle, null, $1, 'rid-erf-2')", [o.MA1]);
      });
      expect((await w("select count(*)::int from public.leistungsnachweise where schicht_id is null")) - vor).toBe(1);
    } finally { await db.exec("rollback"); }
  });

  it("JUSTE : ln_pruefen (refus) rejoué avec le même p_request_id → 1 refus compté, « bereits_verarbeitet » ; sans id, le second → P0001", async () => {
    const [a, b, c] = await als(db, "lnb", async () => [
      (await q("select public.ln_pruefen($1,false,null,'unleserlich','rid-p-1') r", [o.L1]))[0].r,
      (await q("select public.ln_pruefen($1,false,null,'unleserlich','rid-p-1') r", [o.L1]))[0].r,
      await code(db.query("select public.ln_pruefen($1,false,null,'unleserlich',null)", [o.L1])),
    ]);
    expect([a.bereits_verarbeitet, b.bereits_verarbeitet, c]).toEqual([false, true, "P0001"]);
    expect(await q("select status::text, anzahl_ablehnungen, version from public.leistungsnachweise where id = $1", [o.L1]))
      .toEqual([{ status: "abgelehnt", anzahl_ablehnungen: 1, version: 2 }]);
    expect(await w("select count(*)::int from public.ln_ablehnungen where ln_id = $1", [o.L1])).toBe(1);
  });

  it("JUSTE : deux utilisateurs sur le même LN (lnb accepte, master refuse ensuite) → le second reçoit P0001, rien n'est écrasé", async () => {
    const a = await als(db, "lnb", async () => (await q("select public.ln_pruefen($1,true,null,null,null) r", [o.L4]))[0].r);
    const b = await als(db, "master", () => code(db.query("select public.ln_pruefen($1,false,null,'zu spät',null)", [o.L4])));
    expect([a.status, b]).toEqual(["akzeptiert", "P0001"]);
    expect(await w("select status::text from public.leistungsnachweise where id = $1", [o.L4])).toBe("akzeptiert");
  });

  it("CONSTAT ln-04 : la clé d'idempotence ne porte pas le LN — le même p_request_id sur un AUTRE LN répond « bereits_verarbeitet » sans rien faire", async () => {
    const r = await als(db, "lnb", async () => (await q("select public.ln_pruefen($1,true,null,null,'rid-p-1') r", [o.L3]))[0].r);
    expect(r.bereits_verarbeitet).toBe(true);
    expect(await w("select status::text from public.leistungsnachweise where id = $1", [o.L3])).toBe("eingereicht");
  });
  // RETOURNÉ (M1.ba-02, 12.11, OUI de M1 sur le plan …pild) : correctif 20261112418550 (clé
  // rpc:<fn>:<ln_id>:<request_id>, greffée). Ce monde est monté SANS lui (beforeAll) : l'it la
  // pose dans la transaction ANNULÉE et affirme la même valeur. ROUGE sans le fichier, VERT avec.
  it("S-CHANTIER ln-04 : un p_request_id déjà vu pour un autre LN ne fait pas taire la Prüfung de celui-ci (avec 418550, transaction annulée)", async () => {
    await db.exec("begin");
    try {
      await spielen(db, "20261112418550_s_chantier_ln_idempotenz_je_ln.sql");
      const r = await als(db, "lnb", async () => (await q("select public.ln_pruefen($1,true,null,null,'rid-p-1') r", [o.L3]))[0].r);
      expect(r.bereits_verarbeitet).toBe(false);
    } finally { await db.exec("rollback"); }
  });

  it("JUSTE : ln_einreichen rejoué (même id) → une seule cloche LN-Manager de plus ; ln_zeitraum_vorschlag rejoué → un seul LN de Zeitraum", async () => {
    const [a, b] = await alsMitRolle(KONTEN.ma.sub, "mitarbeiter", async () => [
      (await q("select public.ln_einreichen($1,null,'rid-e-1') r", [o.L5]))[0].r,
      (await q("select public.ln_einreichen($1,null,'rid-e-1') r", [o.L5]))[0].r,
    ]);
    expect([a.bereits_verarbeitet, b.bereits_verarbeitet]).toEqual([false, true]);
    const vor = await w("select count(*)::int from public.leistungsnachweise where baustelle_id = $1 and schicht_id is null", [o.B1]);
    const [x, y] = await als(db, "lnb", async () => [
      (await q("select public.ln_zeitraum_vorschlag($1,'2026-10-19','2026-10-20','rid-v-1') r", [o.B1]))[0].r,
      (await q("select public.ln_zeitraum_vorschlag($1,'2026-10-19','2026-10-20','rid-v-1') r", [o.B1]))[0].r,
    ]);
    expect(x.ln_id).toBe(y.ln_id);
    expect((await w("select count(*)::int from public.leistungsnachweise where baustelle_id = $1 and schicht_id is null", [o.B1])) - vor).toBe(1);
  });
});

describe("ln-05 · le miroir client de leistungsnachweise (src/modules/ln/repository.js spiegleLnRec)", () => {
  const SPIEGEL = "update public.leistungsnachweise set v2kv = '{\"st\":\"geprueft\"}'::jsonb, status = 'akzeptiert' where id = $1";
  it("CONSTAT : l'UPDATE direct que fait spiegleLnRec touche 0 ligne pour les 16 rôles, sans erreur (aucune policy UPDATE)", async () => {
    const out = {};
    for (const r of ALLE) {
      out[r] = await als(db, r, async () => {
        await db.exec("begin");
        try { return (await db.query(SPIEGEL, [o.L2])).affectedRows; } finally { await db.exec("rollback"); }
      });
    }
    expect(Object.values(out)).toEqual(new Array(16).fill(0));
    // train 32 (A.mig) : aucune policy qui OUVRE l'UPDATE ; la seule RESTRICTIVE admise est konto_gueltig_sperre (424000), qui ne peut que fermer
    expect(await w("select count(*)::int from pg_policies where schemaname = 'public' and tablename = 'leistungsnachweise' and cmd in ('UPDATE','ALL') and permissive = 'PERMISSIVE'")).toBe(0);
    expect(await w("select count(*)::int from pg_policies where schemaname = 'public' and tablename = 'leistungsnachweise' and cmd in ('UPDATE','ALL') and permissive <> 'PERMISSIVE' and policyname <> 'konto_gueltig_sperre'")).toBe(0);
  });
  // RECLASSÉ D (décision), M1 12.11 13:32Z, constat M1.ba-02 — RESTE it.fails, on ne touche PAS au JS :
  //  · 3 appelants VIVANTS de spiegleLnRec : src/modules/ln/repository.js:330 et :343,
  //    src/modules/ln/managementRepository.js:119, tous derrière dualSchreiben() (src/lib/storage.js:1810) ;
  //  · dualSchreiben() n'est vrai que si localStorage « v2:write_to » = « tables » SUR L'APPAREIL ; aucun code
  //    ne pose ce drapeau (seul le commentaire storage.js:1807 ; note de 20261105030400) : drapeau MANUEL ;
  //  · son état en prod ne se prouve pas sans lire les appareils (interdit) ; les sondes de prod
  //    (scripts/v10/schirm/proben/be/*) le vérifient justement sur les profils Chrome réels ;
  //  · le mécanisme couvre 16 fichiers : retirer le seul miroir LN rendrait le backend « tables » incohérent.
  //  Pas de RPC qui élargirait l'écriture d'un backend dormant tant que personne ne le rallume.
  it.fails("S-CHANTIER ln-05 : le LN-Manager (lnb), qui écrit le miroir v2kv depuis l'app, touche bien 1 ligne", async () => {
    const n = await als(db, "lnb", async () => {
      await db.exec("begin");
      try { return (await db.query(SPIEGEL, [o.L2])).affectedRows; } finally { await db.exec("rollback"); }
    });
    expect(n).toBe(1);
  });
});
