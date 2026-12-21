// ============================================================
//  M8, 22.11.2026 (M3 temps) — 20261122100000_sakra_grund_neutral.sql : sous read_from["sakra:grund_neutral_1122"] = "an",
//  la part du Sakra (app_state_ma_wkarte_sicht, branche équipe, state:durchfuehrung) porte « abwesend » à la place du
//  vrai motif (grundId) d'un COLLÈGUE. Le MA lui-même, la Dispo, la Verwaltung, la ligne entière : le vrai motif.
//  Monde : TOUTES les migrations de la branche SAUF 20261122100000 (= la fonction après n°81, 20261122080000), matrice
//  RLS de PRODUCTION (m2-s-droits/_welt.js), lecture par le chemin réel du client (app_state_eigen_lesen, session
//  Mitarbeiter). PGlite en mémoire, DONNÉES INVENTÉES (./_sakra-grund-welt.js, sur le monde de n°81).
//   ① AVANT : la part du Sakra porte « krank » (Dora) et « nicht_erschienen » (Bernd) — clé n°81 AUS comme AN, clé
//      neuve AN ou non (personne ne la lit) : le défaut ;
//   ② APRÈS, clé AN : grundId des collègues = « abwesend » (n°81 AUS : TEIL_AUS2 neutralisé ; n°81 AN : TEIL_AN2
//      neutralisé) ; state:conf2 inchangé ; aucun vrai motif — ni par app_state_eigen_lesen, ni par kv_tabellen_lesen ;
//   ③ APRÈS, clé AUS (absente, « aus », « ein », « AN ») : la sortie d'AVANT, octet pour octet (n°81 AUS et AN) ;
//   ④ témoins, clé AN : le MA (Bernd) voit SON motif ; le Sakra voit SON propre motif ; la Dispo (einsatzleiter,
//      verwaltung, master) et la ligne entière : le vrai motif ;
//   ⑤ APRÈS, clé AN : le Sakra renvoie sa part (« abwesend » compris) — la porte d'écriture répond comme sous AUS
//      (aujourd'hui : 42501, le compte MA n'écrit pas state:durchfuehrung) et le vrai motif reste dans la ligne ;
//   ⑥ APRÈS, clé AN et A22 AN (433735, entrée « <tag>_<maId> ») : le chemin récursif neutralise aussi ;
//   ⑦ droits : signature, STABLE, SECURITY DEFINER, search_path, propriétaire, ACL inchangés ; corps = celui d'avant
//      + les trois retouches ; marqueurs 433730 / 433735 / n81 une fois ; rejouable ;
//   ⑧ inverse : md5(pg_get_functiondef) et ACL = AVANT ; la clé AN ne neutralise plus ; l'inverse de n°81 reste
//      jouable par-dessus la greffe (ancres indépendantes).
//  SGN_ROT=1 : la migration n'est PAS jouée — ② ④(Sakra) ⑥ ⑦ ⑧ sont rouges (le banc ROUGE AVANT).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { SCHALTER, WOCHE_ROH, STAMMDATEN, TEIL_AUS, TEIL_AN } from "../sakra-conf2-1122/_sakra-conf2-welt.js";
import { SCHALTER_NEUTRAL, NEUTRAL, DURCH2, DURCH_AUS2, DURCH_AN2, neutral, MOTIF, kollegen, TAG, CONF2 } from "./_sakra-grund-welt.js";

const DATEI = "20261122100000_sakra_grund_neutral.sql";
const MIG = () => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", DATEI), "utf8");
const INVERSE = () => fs.readFileSync(path.join(process.cwd(), "supabase/rollback", "20261122100000_sakra_grund_neutral_inverse.sql"), "utf8");
const MIG81 = () => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", "20261122080000_n81_sakra_conf2_filtre.sql"), "utf8");
const INVERSE81 = () => fs.readFileSync(path.join(process.cwd(), "supabase/rollback", "20261122080000_n81_sakra_conf2_filtre_inverse.sql"), "utf8");
const ROT = process.env.SGN_ROT === "1";
const F = "public.app_state_ma_wkarte_sicht(text,jsonb,text,text,boolean)";
const D = "state:durchfuehrung", C2 = "state:conf2";
const anna = KONTEN.ma, bernd = KONTEN.ma2;
let db;
const A = {}, B = {};

const q = async (sql, p) => (await db.query(sql, p)).rows;
const json = (v) => (typeof v === "string" ? JSON.parse(v) : v);
const cle = (name, wert) => (wert == null
  ? db.query("update public.app_config set value = value - $1 where key = 'read_from'", [name])
  : db.query(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text))
      on conflict (key) do update set value = public.app_config.value || excluded.value`, [name, wert]));
/** les deux clés posées le temps de fn, puis retirées */
async function mit({ n81 = null, neu = null, a22 = null }, fn) {
  await cle(SCHALTER, n81); await cle(SCHALTER_NEUTRAL, neu); await cle("ma:homonym_kein_namensrueckfall", a22);
  try { return await fn(); } finally { await cle(SCHALTER, null); await cle(SCHALTER_NEUTRAL, null); await cle("ma:homonym_kein_namensrueckfall", null); }
}
async function setzen(key, value) {
  await db.query(`insert into public.app_state (key, value, version) values ($1, $2, 1)
    on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [key, JSON.stringify(value)]);
}
async function als(k, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
async function teil(k, key) {
  return als(k, async () => {
    const r = json((await q("select public.app_state_eigen_lesen($1) r", [key]))[0].r);
    return r ? { value: json(r.value), version: Number(r.version) } : null;
  });
}
const wert = async (k, key) => (await teil(k, key))?.value ?? null;
const voll = async (key) => json((await q("select value from public.app_state where key = $1", [key]))[0].value);
async function rechte() {
  return (await q(`select md5(pg_get_functiondef(p.oid)) md5, p.proacl::text acl, p.prosecdef secdef, p.provolatile vol,
      p.proconfig::text cfg, pg_get_userbyid(p.proowner) owner, pg_get_function_identity_arguments(p.oid) args, p.prorettype::regtype::text ret,
      (select bool_or(has_function_privilege(r, p.oid, 'EXECUTE')) from unnest(array['anon','authenticated']) r) exec_rest
    from pg_proc p where p.oid = to_regprocedure($1)`, [F]))[0];
}
const def = async () => (await q("select pg_get_functiondef(to_regprocedure($1)) d", [F]))[0].d;
/** ce que la Dispo lit : la ligne par la table (RLS) et par kv_tabellen_lesen */
async function dispoLiest(name) {
  return als(KONTEN[name], async () => {
    const zeile = (await q("select value from public.app_state where key = $1", [D]))[0];
    const kv = (await q("select * from public.kv_tabellen_lesen($1::text[])", [[D]]))[0];
    return { tabelle: zeile ? json(zeile.value) : null, kv: kv ? json(kv.value) : null };
  });
}

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [DATEI, "20261129960100_hf_b6bis_wkarte_maid_schluessel.sql"] });   // la fonction après n°81 (20261122080000), sans la greffe du motif neutre   // M9 B6bis (29.11) : sans 960100 non plus, qui repose la définition ENTIÈRE (motif neutre compris) (hier : DATEI seul, rien après ne redéfinissait la fonction)
  await setzen("app:stammdaten", STAMMDATEN);
  await setzen(`plan:week:${TAG}`, WOCHE_ROH);
  await setzen("plan:index", [TAG]);
  await setzen(C2, CONF2);
  await setzen(D, DURCH2);
  A.rechte = await rechte();
  A.def = await def();
  for (const n81 of [null, "an"]) {
    const s = n81 ? "an" : "aus";
    A[`d_${s}`] = await mit({ n81 }, () => wert(anna, D));
    A[`c_${s}`] = await mit({ n81 }, () => wert(anna, C2));
    A[`d_${s}_neu`] = await mit({ n81, neu: "an" }, () => wert(anna, D));   // la clé neuve sur la fonction d'avant
  }
  A.bernd = await mit({}, async () => ({ d: await wert(bernd, D), c: await wert(bernd, C2) }));
  A.dispo = {};
  for (const r of ["einsatzleiter", "verwaltung", "master"]) A.dispo[r] = await dispoLiest(r);
  if (!ROT) await db.exec(MIG());
  B.rechte = await rechte();
}, 600000);
afterAll(async () => { await db?.close(); });

describe("motif neutre · ① AVANT — le Sakra lit le vrai motif de ses collègues", () => {
  it("n°81 AUS : la part durchfuehrung = DURCH_AUS2 (« krank », « nicht_erschienen » y sont)", () => {
    expect(A.d_aus).toEqual(DURCH_AUS2);
    expect(kollegen(A.d_aus)).toMatch(MOTIF);
  });
  it("n°81 AN : la part réduite garde grundId — le motif fuit encore (le trou que ② ferme)", () => {
    expect(A.d_an).toEqual(DURCH_AN2);
    expect(kollegen(A.d_an)).toMatch(MOTIF);
  });
  it("la clé neuve AN sur la fonction d'avant ne change rien", () => {
    expect(A.d_aus_neu).toEqual(DURCH_AUS2);
    expect(A.d_an_neu).toEqual(DURCH_AN2);
  });
});

describe("motif neutre · ② APRÈS, clé AN — « abwesend » pour un collègue", () => {
  it("n°81 AUS : TEIL_AUS2 où chaque grundId de collègue non vide devient « abwesend » ; rien d'autre ne bouge", async () => {
    const t = await mit({ neu: "an" }, () => wert(anna, D));
    expect(t).toEqual(neutral(DURCH_AUS2));
    expect(t[`${TAG}_dora dorn`].schichten["b0:t1:p2"].grundId).toBe(NEUTRAL);
    expect(t[`${TAG}_bernd baum`].schichten["b0:t1:p1"].grundId).toBe(NEUTRAL);
    expect(t[`${TAG}_dora dorn`].schichten["b0:t1:p2"].st).toBe("nicht_durchgefuehrt");
    expect(kollegen(t)).not.toMatch(MOTIF);
  });
  it("n°81 AN : TEIL_AN2 neutralisé (les deux clés se composent)", async () => {
    const t = await mit({ n81: "an", neu: "an" }, () => wert(anna, D));
    expect(t).toEqual(neutral(DURCH_AN2));
    expect(kollegen(t)).not.toMatch(MOTIF);
  });
  it("un grundId vide (constat durchgeführt) reste vide ; state:conf2 (pas de grundId) : octet pour octet", async () => {
    await setzen(D, { ...DURCH2, [`${TAG}_bernd baum`]: { ts: "2026-11-21T08:00:00.000Z", schichten: { "b0:t1:p1": { st: "durchgefuehrt", ts: "2026-11-21T08:00:00.000Z", grundId: "", maId: "bernd-b" } } } });
    try {
      const t = await mit({ neu: "an" }, () => wert(anna, D));
      expect(t[`${TAG}_bernd baum`].schichten["b0:t1:p1"].grundId).toBe("");
    } finally { await setzen(D, DURCH2); }
    for (const [n81, s] of [[null, "aus"], ["an", "an"]]) {
      expect(JSON.stringify(await mit({ n81, neu: "an" }, () => wert(anna, C2)))).toBe(JSON.stringify(A[`c_${s}`]));
    }
    expect(A.c_aus).toEqual(TEIL_AUS[C2]);
    expect(A.c_an).toEqual(TEIL_AN[C2]);
  });
  it("kv_tabellen_lesen (l'autre porte du client) suit la même part : plus de vrai motif", async () => {
    const lies = () => als(anna, async () => kollegen(json((await q("select * from public.kv_tabellen_lesen($1::text[])", [[D]]))[0].value)));
    expect(await mit({}, lies)).toMatch(MOTIF);
    expect(await mit({ neu: "an" }, lies)).not.toMatch(MOTIF);
  });
});

describe("motif neutre · ③ APRÈS, clé AUS — la sortie d'aujourd'hui, octet pour octet", () => {
  for (const neu of [null, "aus", "ein", "AN"]) {
    for (const n81 of [null, "an"]) {
      it(`clé ${neu == null ? "absente" : `« ${neu} »`}, n°81 ${n81 ? "AN" : "AUS"} : part du Sakra identique à AVANT`, async () => {
        const s = n81 ? "an" : "aus";
        expect(JSON.stringify(await mit({ n81, neu }, () => wert(anna, D)))).toBe(JSON.stringify(A[`d_${s}`]));
        expect(JSON.stringify(await mit({ n81, neu }, () => wert(anna, C2)))).toBe(JSON.stringify(A[`c_${s}`]));
      });
    }
  }
});

describe("motif neutre · ④ témoins, clé AN — qui a le droit voit le vrai motif", () => {
  it("le MA voit son propre motif : Bernd lit « nicht_erschienen », comme AVANT, octet pour octet", async () => {
    const t = await mit({ neu: "an" }, async () => ({ d: await wert(bernd, D), c: await wert(bernd, C2) }));
    expect(JSON.stringify(t)).toBe(JSON.stringify(A.bernd));
    expect(t.d[`${TAG}_bernd baum`].schichten["b0:t1:p1"].grundId).toBe("nicht_erschienen");
    expect(t.d[`${TAG}_bernd baum`]).toEqual(DURCH2[`${TAG}_bernd baum`]);
  });
  it("le Sakra voit SON propre motif (sa Schicht « nicht durchgeführt — sonstiges ») ; ses collègues : « abwesend »", async () => {
    const eigen = { ...DURCH2, [`${TAG}_anna arndt`]: { ts: "2026-11-21T08:00:00.000Z", schichten: { "b0:t1:p0": { ...DURCH2[`${TAG}_anna arndt`].schichten["b0:t1:p0"], st: "nicht_durchgefuehrt", grundId: "sonstiges" } } } };
    await setzen(D, eigen);
    try {
      for (const n81 of [null, "an"]) {
        const t = await mit({ n81, neu: "an" }, () => wert(anna, D));
        expect(t[`${TAG}_anna arndt`]).toEqual(eigen[`${TAG}_anna arndt`]);
        expect(t[`${TAG}_dora dorn`].schichten["b0:t1:p2"].grundId).toBe(NEUTRAL);
      }
    } finally { await setzen(D, DURCH2); }
  });
  it("Dispo inchangée : einsatzleiter, verwaltung, master lisent la ligne entière (« krank », « nicht_erschienen »), comme AVANT", async () => {
    for (const r of ["einsatzleiter", "verwaltung", "master"]) {
      for (const n81 of [null, "an"]) {
        const t = await mit({ n81, neu: "an" }, () => dispoLiest(r));
        expect(JSON.stringify(t), r).toBe(JSON.stringify(A.dispo[r]));
      }
      const sichtbar = A.dispo[r].tabelle || A.dispo[r].kv;
      expect(sichtbar, `${r} lit la ligne`).toEqual(DURCH2);
    }
  });
  it("la ligne entière (service) : intacte", async () => {
    await mit({ n81: "an", neu: "an" }, async () => { expect(await voll(D)).toEqual(DURCH2); });
  });
});

describe("motif neutre · ⑤ APRÈS, clé AN — le Sakra renvoie sa part", () => {
  it("la porte d'écriture répond comme sous AUS (part telle quelle, part avec son constat changé) ; le vrai motif reste dans la ligne", async () => {
    const codes = async (neuWert) => mit({ neu: neuWert }, async () => {
      const r = [];
      for (const aendern of [false, true]) {
        const vor = await teil(anna, D);
        const neu = structuredClone(vor.value);
        if (aendern) neu[`${TAG}_anna arndt`].schichten["b0:t1:p0"] = { ...neu[`${TAG}_anna arndt`].schichten["b0:t1:p0"], ts: "2026-11-22T07:00:00.000Z" };
        r.push(await als(anna, () => q("select public.app_state_eigen_schreiben($1, $2, $3) r", [D, JSON.stringify(neu), vor.version]))
          .then(() => "ok", (e) => e.code || "err"));
        const v = await voll(D);
        for (const k of [`${TAG}_bernd baum`, `${TAG}_dora dorn`, `${TAG}_carl cohn`]) expect(v[k], k).toEqual(DURCH2[k]);
        await setzen(D, DURCH2);
      }
      return r;
    });
    const aus = await codes(null), an = await codes("an");
    expect(an).toEqual(aus);
    expect((await voll(D))[`${TAG}_dora dorn`].schichten["b0:t1:p2"].grundId).toBe("krank");
  });
});

describe("motif neutre · ⑥ APRÈS, clé AN et A22 AN — le chemin « <tag>_<maId> » (433735) neutralise aussi", () => {
  it("entrée du Sakra sous sa maId : la sienne entière, les collègues « abwesend »", async () => {
    const mitMaId = { ...DURCH2, [`${TAG}_anna-a`]: DURCH2[`${TAG}_anna arndt`] };
    delete mitMaId[`${TAG}_anna arndt`];
    await setzen(D, mitMaId);
    try {
      const t = await mit({ neu: "an", a22: "an" }, () => wert(anna, D));
      expect(t[`${TAG}_anna-a`]).toEqual(DURCH2[`${TAG}_anna arndt`]);
      expect(t[`${TAG}_dora dorn`].schichten["b0:t1:p2"].grundId).toBe(NEUTRAL);
      expect(JSON.stringify(Object.entries(t).filter(([k]) => k !== `${TAG}_anna-a`))).not.toMatch(MOTIF);
    } finally { await setzen(D, DURCH2); }
  });
});

describe("motif neutre · ⑦ droits et forme de la fonction", () => {
  it("signature, STABLE, SECURITY DEFINER, search_path, propriétaire, ACL : inchangés ; seul le corps change", () => {
    const { md5: m1, ...r1 } = A.rechte; const { md5: m2, ...r2 } = B.rechte;
    expect(r2).toEqual(r1);
    expect(r1).toMatchObject({ secdef: true, vol: "s", exec_rest: false, cfg: "{\"search_path=public, pg_temp\"}" });
    expect(m2).not.toBe(m1);
  });
  it("marqueurs 433730 / 433735 / n81 / sgn : une fois chacun ; la migration se rejoue (même corps)", async () => {
    const d = await def();
    for (const m of ["433730 A22", "433735 A22", "20261122080000 n81", "20261122100000 sgn"]) expect(d.split(m).length - 1, m).toBe(1);
    expect(d).toContain(SCHALTER_NEUTRAL);
    await db.exec(MIG());
    expect((await rechte()).md5).toBe(B.rechte.md5);
  });
  it("le corps APRÈS est celui d'avant + les trois retouches, rien d'autre", async () => {
    let k = await def();
    const weg = (re) => { const n = (k.match(re) || []).length; k = k.replace(re, ""); return n; };
    expect(weg(/\n  v_grund_neutral boolean := false;[^\n]*/g), "① déclaration").toBe(1);
    expect(weg(/\n  -- 20261122100000 \(22\.11\.2026\) : l'interrupteur du motif neutre[^\n]*\n  v_grund_neutral := [^\n]*/g), "② lecture").toBe(1);
    const src = /from \(select s0\.k,\n(?:[^\n]*\n){3}[^\n]*from jsonb_each\(x\.v -> 'schichten'\) s0\(k, v\)\) s\(k, v\)/g;
    expect((k.match(src) || []).length, "③ la source des Schichten").toBe(1);
    k = k.replace(src, "from jsonb_each(x.v -> 'schichten') s(k, v)");
    expect(k).toBe(A.def);
  });
});

describe("motif neutre · ⑧ l'inverse rend la fonction d'avant", () => {
  it("md5(pg_get_functiondef) et ACL = AVANT ; la clé AN ne neutralise plus", async () => {
    await db.exec(INVERSE());
    expect(await rechte()).toEqual(A.rechte);
    expect(await mit({ neu: "an" }, () => wert(anna, D))).toEqual(DURCH_AUS2);
    await db.exec(MIG());
    expect((await rechte()).md5).toBe(B.rechte.md5);
  });
  it("ancres indépendantes : l'inverse de n°81 se joue par-dessus la greffe, puis n°81 revient au même corps", async () => {
    await db.exec(INVERSE81());
    const d = await def();
    expect(d).not.toContain("20261122080000 n81");
    expect(d).toContain("20261122100000 sgn");
    expect(await mit({ n81: "an", neu: "an" }, () => wert(anna, D))).toEqual(neutral(DURCH_AUS2));   // n°81 retirée : la Schicht entière, motif neutre
    await db.exec(MIG81());
    expect((await rechte()).md5).toBe(B.rechte.md5);
  });
});
