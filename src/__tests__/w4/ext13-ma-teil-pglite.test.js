// ============================================================
//  EXT-13 (28.10.2026) · LA PART DU MITARBEITER PAR LA PORTE — state:material.
//  Migration 20261030130400 (la part gardée, kv_lese_teil ; sur 20261030130300).
//  Le Los (coordination, PR #16, 28.10.2026, après r35 A4/A8) : material/ma
//  par la porte < 20 ms Ø, < 100 ms max (banc ext13-lesepfad-perf), OCTET POUR
//  OCTET la projection de D (app_state_eigen_lesen), la projection inchangée ;
//  conditions de la coordination : RLS sans policy, l'état des droits et les
//  rôles du compte dans le stand, rien d'écrit en lecture seule.
//   ③ la part par la porte = app_state_eigen_lesen, octet pour octet, même
//     version, quelle « eigen », pour deux MA (deux parts différentes), au
//     monde VT2609 et au monde Prod ; la deuxième lecture vient de la mémoire ;
//   ④ (iv) après chaque écriture — KV, valeur sans version, miroir, nom de la
//     fiche (table et app:stammdaten), mitarbeiter_id du profil, spec,
//     role_permissions, app_state_bereich_standard, rôle — le MA suivant lit
//     la part d'à présent, jamais un texte périmé ; un droit retiré (lesen_mit,
//     le compte n'est plus MA) : la lecture suivante est SANS la part ;
//   ⑤ (i) lecture seule : rien ne s'écrit ; (ii) seule state:material, une
//     ligne par MA ; (iii) ni déclencheur, ni miroir, ni publication ; droits.
//  Rouge sans 130400 : ext13-lesepfad-perf (material/ma Ø 25 ≥ 20). Ici,
//  EXT13_OHNE_FIX=1 (base sans 130400) : ③ ④ sans mémoire, toujours égaux.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { weltVT2609, prodGroesse, basisBauen, kvSchreiben, modusSetzen, als, tuer, KONTEN, SCHLUESSEL } from "./_ext13-welten.js";

const OHNE_FIX = process.env.EXT13_OHNE_FIX === "1";
const KEY = SCHLUESSEL.material;
let db, VT, PROD, MA2;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];

/** Sous les claims d'un compte, SANS changer de rôle (les fonctions internes sont fermées aux rôles d'API). */
async function claims(k, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.id, role: "authenticated" })]);
  try { return await fn(); } finally { await db.query("select set_config('request.jwt.claims', '', false)"); }
}
/** La part de D, telle quelle (le mode kv du client : kvEigen.js). */
const part = (k) => claims(k, async () => (await eins("select public.app_state_eigen_lesen($1) t", [KEY])).t);
const gemerkt = (k) => eins("select kv_version, stand, am from public.kv_lese_teil where schluessel = $1 and konto = $2", [KEY, k.id]);

/** La porte rend, pour ce MA, exactement sa part d'à présent. */
async function gleichTeil(k, was) {
  const z = await tuer(db, k, KEY);
  const p = await part(k);
  expect(p, `${was} : une part`).toBeTruthy();
  expect({ quelle: z.quelle, da: z.da, version: Number(z.version) }, was).toEqual({ quelle: "eigen", da: true, version: Number(p.version) });
  expect(z.value, `${was} : octet pour octet`).toBe(p.value);
  return z;
}

beforeAll(async () => {
  VT = await weltVT2609();
  PROD = prodGroesse(VT);
  db = await basisBauen({ ohne: OHNE_FIX ? ["20261030130400"] : [] });
  // un deuxième MA : celui qui a le plus de mouvements après m03 (sa part diffère de celle de m03)
  const n = {};
  for (const b of PROD.material.bewegungen || []) if (b.empfaengerId && b.empfaengerId !== "m03") n[b.empfaengerId] = (n[b.empfaengerId] || 0) + 1;
  const maId = Object.entries(n).sort((a, b) => b[1] - a[1])[0][0];
  MA2 = { id: "00000000-0000-4000-8000-0000e1300004", email: "ma2@ext13.test", role: "mitarbeiter", drole: "mitarbeiter", maId, name: "Zweite Person" };
  await q("insert into public.mitarbeiter (name, source_key) values ($1, $2)", [MA2.name, MA2.maId]);
  await q("insert into auth.users (id, email) values ($1, $2)", [MA2.id, MA2.email]);
  await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name) values ($1, $2, $3, null, $4, $5)",
    [MA2.id, MA2.email, MA2.role, MA2.maId, MA2.name]);
  await modusSetzen(db, "kv");
  await kvSchreiben(db, VT);
  await modusSetzen(db, "tables");
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("EXT-13 · ③ la part par la porte = la projection de D", () => {
  for (const [name, welt] of [["VT2609", () => VT], ["Prod", () => PROD]]) {
    it(`monde ${name} : deux MA, chacun sa part, octet pour octet ; la deuxième lecture vient de la mémoire`, async () => {
      await kvSchreiben(db, { material: welt().material });
      const a = await gleichTeil(KONTEN.ma, `${name} m03 (1)`);
      const b = await gleichTeil(MA2, `${name} ${MA2.maId} (1)`);
      expect(a.value, "deux MA, deux parts").not.toBe(b.value);
      if (OHNE_FIX) return;
      const m1 = await gemerkt(KONTEN.ma);
      expect(Number(m1.kv_version)).toBe(Number(a.version));
      expect((await gleichTeil(KONTEN.ma, `${name} m03 (2)`)).value).toBe(a.value);
      expect((await gemerkt(KONTEN.ma)).am, "lu de la mémoire, pas réécrit").toEqual(m1.am);
      expect((await gleichTeil(MA2, `${name} ${MA2.maId} (2)`)).value).toBe(b.value);
    }, 300000);
  }
});

describe("EXT-13 · ④ (iv) après chaque écriture, la part d'à présent", () => {
  it("KV, valeur sans version, miroir, fiche (table, app:stammdaten), profil, spec, rôle", async () => {
    const neuGelesen = async (was, erwartetNeu = true) => {
      const vorher = OHNE_FIX ? null : await gemerkt(KONTEN.ma);
      await gleichTeil(KONTEN.ma, was);
      await gleichTeil(MA2, `${was} (MA2)`);
      if (OHNE_FIX || !vorher) return;
      const nach = await gemerkt(KONTEN.ma);
      if (erwartetNeu) expect(nach.stand, `${was} : la mémoire a suivi`).not.toBe(vorher.stand);
      await gleichTeil(KONTEN.ma, `${was} (mémoire)`);
    };
    await kvSchreiben(db, { material: PROD.material });
    await gleichTeil(KONTEN.ma, "départ");
    // KV : un mouvement de m03 et un d'un autre changent
    const m = JSON.parse((await eins("select value from public.app_state where key = $1", [KEY])).value);
    const i3 = m.bewegungen.findIndex((b) => b.empfaengerId === "m03");
    const iA = m.bewegungen.findIndex((b) => b.empfaengerId && b.empfaengerId !== "m03");
    m.bewegungen[i3] = { ...m.bewegungen[i3], menge: 99, notiz: "ext13 eigen" };
    m.bewegungen[iA] = { ...m.bewegungen[iA], menge: 77, notiz: "ext13 fremd" };
    await kvSchreiben(db, { material: m });
    await neuGelesen("écriture KV");
    // la valeur change SANS version (maintenance) : la ligne a changé (xmin), la mémoire suit
    await q("update public.app_state set value = $2 where key = $1",
      [KEY, JSON.stringify({ ...m, bewegungen: m.bewegungen.map((b, i) => (i === i3 ? { ...b, menge: 98 } : b)) })]);
    await neuGelesen("valeur sans version");
    // le miroir seul : la part ne le lit pas, elle reste juste
    await q(`update public.material_kv_eintraege set daten = daten || '{"notiz": "ext13 miroir"}'
              where quelle = $1 and teil = 'inventar' and eintrag_id = (select min(eintrag_id) from public.material_kv_eintraege where quelle = $1 and teil = 'inventar')`, [KEY]);
    await neuGelesen("miroir seul", false);
    // le nom de la fiche (table mitarbeiter), puis app:stammdaten
    await q("update public.mitarbeiter set name = 'Camille Perrin-Neu' where source_key = 'm03'");
    await neuGelesen("nom dans la table mitarbeiter");
    await q(`insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 77001)
      on conflict (key) do update set value = excluded.value, version = excluded.version`,
    [JSON.stringify({ mitarbeiter: [{ id: "m03", name: "Camille  Perrin", email: KONTEN.ma.email }] })]);
    await neuGelesen("app:stammdaten");
    // mitarbeiter_id du profil (sans fiche : la table) — puis retour
    await q("delete from public.app_state where key = 'app:stammdaten'");
    await q("update public.profiles set mitarbeiter_id = $2 where id = $1", [KONTEN.ma.id, MA2.maId]);
    await neuGelesen("mitarbeiter_id du profil");
    expect((await tuer(db, KONTEN.ma, KEY)).value, "m03 lit désormais la part de l'autre id").toBe((await part(MA2)).value);
    await q("update public.profiles set mitarbeiter_id = 'm03' where id = $1", [KONTEN.ma.id]);
    await neuGelesen("mitarbeiter_id rendu");
    // la spec : une règle de plus (plus un projecteur pur → la part sans mémoire), puis retour
    const spec = (await eins("select spec from public.app_state_eigen_spec where grundschluessel = 'state:material'")).spec;
    const vorRegel = OHNE_FIX ? null : await gemerkt(KONTEN.ma);
    await q(`update public.app_state_eigen_spec set spec = jsonb_set(spec, '{ma,ohne}', '[{"pfade": [["inventar"]]}]')
              where grundschluessel = 'state:material'`);
    await neuGelesen("spec avec une règle", false);
    if (!OHNE_FIX) expect((await gemerkt(KONTEN.ma)).am, "spec avec une règle : rien de gardé").toEqual(vorRegel.am);
    await q("update public.app_state_eigen_spec set spec = $1 where grundschluessel = 'state:material'", [spec]);
    await neuGelesen("spec rendue", false);
    // les droits (coordination, PR #16) : une ligne de role_permissions d'un autre rôle retirée puis rendue,
    // une ligne de app_state_bereich_standard — la mémoire ne sert pas, la part se relit
    const recht = await eins("select rolle::text rolle, permission from public.role_permissions where rolle::text <> 'mitarbeiter' order by 1, 2 limit 1");
    await q("delete from public.role_permissions where rolle::text = $1 and permission = $2", [recht.rolle, recht.permission]);
    await neuGelesen("role_permissions : un droit retiré (autre rôle)");
    await q("insert into public.role_permissions (rolle, permission) values ($1::public.rolle, $2)", [recht.rolle, recht.permission]);
    await neuGelesen("role_permissions : rendu");
    const bs = await eins("select bereich, drole from public.app_state_bereich_standard order by 1, 2 limit 1");
    await q("delete from public.app_state_bereich_standard where bereich = $1 and drole = $2", [bs.bereich, bs.drole]);
    await neuGelesen("bereich_standard : une ligne retirée");
    await q("insert into public.app_state_bereich_standard (bereich, drole) values ($1, $2)", [bs.bereich, bs.drole]);
    await neuGelesen("bereich_standard : rendue");
    // un droit retiré → la lecture suivante est SANS la part : la part exige un droit que le MA n'a pas (lesen_mit)
    await gleichTeil(KONTEN.ma, "avant le retrait");
    await q(`update public.app_state_eigen_spec set spec = jsonb_set(spec, '{ma,lesen_mit}', '"ext13.recht_fehlt"')
              where grundschluessel = 'state:material'`);
    let ohne = await tuer(db, KONTEN.ma, KEY);
    expect({ quelle: ohne.quelle, value: ohne.value }, "droit retiré (lesen_mit) : sans la part").toEqual({ quelle: "verweigert", value: null });
    expect(await part(KONTEN.ma), "la part de D : aucune").toBeNull();
    await q("update public.app_state_eigen_spec set spec = $1 where grundschluessel = 'state:material'", [spec]);
    await gleichTeil(KONTEN.ma, "droit rendu");
    // … son rôle reçoit une ligne de role_permissions : K1-MA-SCHUTZ (Inhaber QCM S1, 20261031110600) — le type
    // de compte décide, le compte RESTE un MA et garde sa part (avant : il cessait d'être MA, trg_15 se taisait)
    await q("insert into public.role_permissions (rolle, permission) values ('mitarbeiter', $1)", [recht.permission]);
    ohne = await tuer(db, KONTEN.ma, KEY);
    expect(ohne.quelle, "une ligne « mitarbeiter » : le compte reste MA, la part reste").toBe("eigen");
    await gleichTeil(KONTEN.ma, "ligne « mitarbeiter » : toujours MA");
    await q("delete from public.role_permissions where rolle = 'mitarbeiter' and permission = $1", [recht.permission]);
    await gleichTeil(KONTEN.ma, "MA de nouveau");
    // le rôle : le compte reçoit un rôle Dispo → il lit la clé entière (tables), plus la part
    await q("update public.profiles set role = 'disposition', drole = 'master' where id = $1", [KONTEN.ma.id]);
    const ganz = await tuer(db, KONTEN.ma, KEY);
    expect(ganz.quelle, "rôle Dispo : la clé entière").toBe("tabellen");
    await q("update public.profiles set role = 'mitarbeiter', drole = null where id = $1", [KONTEN.ma.id]);
    await gleichTeil(KONTEN.ma, "rôle rendu");
  }, 300000);
});

describe("EXT-13 · ⑤ (i) (ii) (iii) les conditions, les droits", () => {
  it("(i) lecture seule : la part part, rien ne s'écrit, aucune erreur attrapée", async () => {
    if (OHNE_FIX) return;
    const src = (await eins("select prosrc from pg_proc where proname = 'kvl_eigen_teil'")).prosrc;
    expect(src).toMatch(/current_setting\('transaction_read_only'\) = 'off'/);
    expect(src).not.toMatch(/exception/i);
    await q("delete from public.kv_lese_teil");
    await kvSchreiben(db, { material: VT.material });
    for (const k of [KONTEN.ma, MA2]) {
      await db.exec("begin read only");
      let z;
      try { z = await tuer(db, k, KEY); } finally { await db.exec("commit"); }
      expect(z.quelle).toBe("eigen");
      expect(z.value).toBe((await part(k)).value);
    }
    expect((await eins("select count(*)::int n from public.kv_lese_teil")).n).toBe(0);
  });

  it("(ii) seule state:material se garde, une ligne par MA ; Dispo et lohn jamais", async () => {
    if (OHNE_FIX) return;
    expect((await eins("select public.kvl_teil_projektoren() p")).p).toEqual(["material"]);
    await q("delete from public.kv_lese_teil");
    for (const k of [KONTEN.master, KONTEN.lohn]) for (const key of Object.values(SCHLUESSEL)) await tuer(db, k, key);
    expect((await eins("select count(*)::int n from public.kv_lese_teil")).n).toBe(0);
    for (const k of [KONTEN.ma, MA2]) {
      for (const [d, key] of Object.entries(SCHLUESSEL)) {
        const z = await tuer(db, k, key);
        if (["fuelreq", "fuhrpark", "notation"].includes(d)) expect(z.quelle, d).toBe("eigen");
      }
    }
    expect((await q("select schluessel, konto from public.kv_lese_teil order by konto")).map((r) => `${r.schluessel} ${r.konto}`))
      .toEqual([`${KEY} ${KONTEN.ma.id}`, `${KEY} ${MA2.id}`]);
  });

  it("(iii) ni déclencheur, ni miroir, ni temps réel sur kv_lese_teil ; seule kvl_eigen_teil la nomme", async () => {
    if (OHNE_FIX) return;
    expect((await eins("select count(*)::int n from pg_trigger where tgrelid = 'public.kv_lese_teil'::regclass and not tgisinternal")).n).toBe(0);
    expect((await eins("select count(*)::int n from public.kv_spiegel_quellen where funktion ilike '%lese_teil%' or schluessel ilike '%lese_teil%'")).n).toBe(0);
    expect((await eins("select count(*)::int n from public.kv_lese_quellen where tabelle ilike '%kv_lese_teil%'")).n).toBe(0);
    expect((await eins("select count(*)::int n from pg_publication_tables where tablename = 'kv_lese_teil'")).n).toBe(0);
    expect((await q("select proname from pg_proc where prosrc ilike '%kv_lese_teil%' order by 1")).map((r) => r.proname)).toEqual(["kvl_eigen_teil"]);
  });

  it("droits : fonctions internes fermées aux rôles d'API, kv_lese_teil illisible, la porte aux authentifiés", async () => {
    for (const rolle of ["anon", "authenticated"]) {
      const fs = ["app_state_ma_sitzung()", ...(OHNE_FIX ? [] : ["kvl_eigen_teil(text)", "kvl_teil_projektoren()"])];
      for (const f of fs) expect((await eins("select has_function_privilege($1, $2, 'execute') b", [rolle, "public." + f])).b, `${rolle} ${f}`).toBe(false);
    }
    expect((await eins("select has_function_privilege('authenticated', 'public.kv_tabellen_lesen(text[])', 'execute') b")).b).toBe(true);
    if (OHNE_FIX) return;
    expect((await eins("select relrowsecurity b from pg_class where oid = 'public.kv_lese_teil'::regclass")).b).toBe(true);
    expect((await eins("select count(*)::int n from pg_policies where tablename = 'kv_lese_teil'")).n).toBe(0);
    await tuer(db, KONTEN.ma, KEY);
    expect((await eins("select count(*)::int n from public.kv_lese_teil")).n).toBeGreaterThan(0);
    for (const k of [KONTEN.ma, KONTEN.master]) {
      const r = await als(db, k, async () => { try { return (await db.query("select count(*)::int n from public.kv_lese_teil")).rows[0].n; } catch (e) { return String(e.message); } });
      expect([0, "permission denied for table kv_lese_teil"], k.email).toContain(r);
    }
  });
});
