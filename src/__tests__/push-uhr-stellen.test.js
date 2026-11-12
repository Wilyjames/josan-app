// ============================================================
//  LE BANC DE LA MISE A L HEURE (scripts/v10/balayage/push-uhr-stellen.mjs).
//
//  24.09.2026, decision de le propriétaire (« Construire la chaine »). L outil pose
//  l adresse de push-dispatch dans UN monde, fait une sonde, et ne leve
//  l interrupteur que si la sonde revient. CE BANC NE TOUCHE AUCUNE BASE : la
//  porte SQL et l API de gestion sont des faux qui retiennent chaque requete.
//
//  CE QU IL TIENT :
//   ① sans --anwenden, que des lectures : aucune requete SQL qui ecrit ;
//   ② un seul manque (cle VAPID, horloge, version de push-dispatch sans la
//     porte, notification_upsert encore ouvert) refuse TOUT, code 2 ;
//   ③ le chemin complet : adresse, sonde, pouls, interrupteur, dans cet ordre ;
//   ④ une sonde sans pouls reussi laisse l interrupteur BAS, code 1 ;
//   ⑤ --aus baisse l interrupteur sans exiger le reste ;
//   ⑥ le jeton de gestion ne sort jamais ;
//   ⑦ 02.10.2026 · pg_net : le garde mesure ce qui est SOUS NOTRE MAIN (le
//     schema net hors des schemas exposes, aucune porte vers net.http ouverte
//     a la facade) et non plus un droit que la plateforme nous interdit de
//     toucher ; et le jwt_secret que l endpoint postgrest rend en clair ne
//     sort nulle part.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { hauptlauf, planen, dispatchUrl, URL_RE } from "../../scripts/v10/balayage/push-uhr-stellen.mjs";

const TOKEN = "sbp_banc_uhr_0123456789abcdef0123456789";
//  Une valeur inventee, de la FORME d un jwt_secret, pour que le banc ⑦ puisse
//  la chercher dans tout ce que l outil imprime. Elle n est le secret d aucun
//  monde : c est du texte de banc.
const JWT_SECRET_DU_FAUX_MONDE = "ZmF1eC1qd3Qtc2VjcmV0LWR1LWJhbmMtamFtYWlzLXJlZWw=";
const REFS = { staging: "abcdefghijklmnopqrst", production: "tsrqponmlkjihgfedcba" };
//  02.10.2026 · pg_net est ouvert a PUBLIC dans les deux mondes reels, et ce
//  n est pas reparable depuis le projet. Le monde SAIN du banc porte donc
//  net_public: true, comme le vrai : un banc dont le monde sain serait plus
//  propre que le monde reel ne garderait rien. Ce qui doit etre vide, c est
//  net_tueren, et ce qui doit etre absent, c est net dans les schemas exposes.
const BASIS_OK = { funktionen: 7, uhr_tabelle: true, geheimnis: 1, upsert_offen: false, pg_cron: true, pg_net: true, net_public: true, net_tueren: "", abos: 3 };
const REST_OK = { schemas: ["public", "graphql_public"] };

function welt({ basis = BASIS_OK, job = [{ jobname: "push-uhr", schedule: "* * * * *", active: true }],
  fn = { version: 3, verify_jwt: false, status: "ACTIVE" }, body = "… admin.rpc(\"push_dispatch_tor\" …", secrets = ["VAPID_PUBLIC_KEY", "VAPID_PRIVATE_KEY", "VAPID_SUBJECT", "SUPABASE_URL"],
  db_schema = "public,graphql_public", puls = "ok" } = {}) {
  const uhr = { aktiv: false, dispatch_url: null, letzter_lauf: null, letzter_lauf_ok: null, letzter_grund: null };
  const requetes = [];
  const sql = async (w, text) => {
    requetes.push({ w, text });
    const t = text.trim();
    if (/^update public\.push_uhr set dispatch_url/.test(t)) { uhr.dispatch_url = /'([^']+)'/.exec(t)[1]; return []; }
    if (/^update public\.push_uhr set aktiv = true/.test(t)) { uhr.aktiv = true; return []; }
    if (/^update public\.push_uhr set aktiv = false/.test(t)) { uhr.aktiv = false; return []; }
    if (/push_uhr_ticken\(true\)/.test(t)) {
      if (puls === "ok") { uhr.letzter_lauf = new Date(Date.now() + 1000).toISOString(); uhr.letzter_lauf_ok = true; uhr.letzter_grund = "probe"; }
      if (puls === "echec") { uhr.letzter_lauf = new Date(Date.now() + 1000).toISOString(); uhr.letzter_lauf_ok = false; uhr.letzter_grund = "vapid_fehlt"; }
      return [{ r: "probe" }];
    }
    if (/^select letzter_lauf/.test(t) || /^select letzter_grund/.test(t)) return [{ ...uhr }];
    if (/from cron\.job/.test(t)) return job;
    if (/from public\.push_uhr where id = 1/.test(t)) {
      const eingerichtet = uhr.aktiv && !!uhr.dispatch_url;
      return [{ ...uhr, adresse: !!uhr.dispatch_url, tick_vor_s: 20, erfolg_vor_s: 5, bereit: { eingerichtet, bereit: eingerichtet && uhr.letzter_lauf_ok === true } }];
    }
    if (/from public\.notifications/.test(t)) return [{ ergebnis: "offen", n: 2 }];
    if (/as funktionen/.test(t)) return [basis];
    throw new Error("requete inattendue : " + t.slice(0, 60));
  };
  const appels = [];
  const f = async (url, opt = {}) => {
    appels.push({ url, auth: (opt.headers || {}).Authorization, methode: opt.method || "GET" });
    const rep = (status, j, texte) => ({ ok: status >= 200 && status < 300, status, json: async () => j, text: async () => texte ?? JSON.stringify(j) });
    if (/\/functions\/push-dispatch\/body$/.test(url)) return rep(200, null, body);
    if (/\/functions\/push-dispatch$/.test(url)) return fn ? rep(200, fn) : rep(404, { message: "absent" });
    if (/\/secrets$/.test(url)) return rep(200, secrets.map((name) => ({ name, value: "empreinte" })));
    //  L endpoint reel rend AUSSI le jwt_secret du monde, en clair. Le faux le
    //  porte donc lui aussi : c est ce qui permet au banc ⑦ de tenir que
    //  l outil ne le fait jamais sortir.
    if (/\/postgrest$/.test(url)) return db_schema === null ? rep(500, {})
      : rep(200, { db_schema, max_rows: 1000, jwt_secret: JWT_SECRET_DU_FAUX_MONDE });
    return rep(404, {});
  };
  return { sql, f, requetes, appels, uhr };
}

async function lauf(args, w) {
  const out = [], err = [];
  const code = await hauptlauf(["node", "push-uhr-stellen.mjs", ...args], {
    sql: w.sql, refs: REFS, token: TOKEN, fetch: w.f, pause: async () => {}, geduld: 3,
    log: (...x) => out.push(x.join(" ")), err: (...x) => err.push(x.join(" ")),
    laden: () => { throw new Error("le banc n ouvre jamais sql-mondes.mjs"); },
  });
  return { code, out: out.join("\n"), err: err.join("\n"), alles: out.concat(err).join("\n") };
}
//  La lecture NOMME push_uhr_ticken (elle compte les fonctions posees) : seul
//  un APPEL du tic est une ecriture.
const ecritures = (w) => w.requetes.filter((r) => /^\s*update\b/i.test(r.text) || /select public\.push_uhr_ticken\(/.test(r.text));

describe("push-uhr-stellen", () => {
  it("l adresse d un monde a la forme exacte que la table accepte", () => {
    expect(dispatchUrl(REFS.staging)).toBe("https://abcdefghijklmnopqrst.supabase.co/functions/v1/push-dispatch");
    expect(URL_RE.test(dispatchUrl(REFS.staging))).toBe(true);
    expect(URL_RE.test("https://evil.example.com/functions/v1/push-dispatch")).toBe(false);
  });

  it("① sans --anwenden : que des lectures, code 0, et le jeton ne sort pas", async () => {
    const w = welt();
    const r = await lauf(["staging"], w);
    expect(r.code).toBe(0);
    expect(ecritures(w)).toEqual([]);
    expect(w.appels.every((a) => a.methode === "GET" && a.auth === `Bearer ${TOKEN}`)).toBe(true);
    expect(r.alles.includes(TOKEN)).toBe(false);
    expect(r.out).toMatch(/rien n est ecrit/);
  });

  it("② un seul manque refuse tout : code 2, rien d ecrit", async () => {
    const cas = [
      [{ secrets: ["VAPID_PUBLIC_KEY", "SUPABASE_URL"] }, /secrets absents : VAPID_PRIVATE_KEY, VAPID_SUBJECT/],
      [{ body: "ancienne version PUSH_DISPATCH_SECRET" }, /ne porte pas `push_dispatch_tor`/],
      [{ fn: { version: 2, verify_jwt: true, status: "ACTIVE" } }, /verify_jwt=true/],
      [{ basis: { ...BASIS_OK, pg_cron: false } }, /l horloge n est pas posee/],
      [{ basis: { ...BASIS_OK, upsert_offen: true } }, /notification_upsert est encore executable/],
      [{ basis: { ...BASIS_OK, geheimnis: 0 } }, /push_dispatch_secret/],
      [{ fn: null }, /push-dispatch n est pas deployee/],
      [{ job: [] }, /« push-uhr » est absente/],
    ];
    for (const [etat, motif] of cas) {
      const w = welt(etat);
      const r = await lauf(["staging", "--anwenden"], w);
      expect(r.code, String(motif)).toBe(2);
      expect(r.err).toMatch(motif);
      expect(ecritures(w), String(motif)).toEqual([]);
    }
  });

  it("③ le chemin complet : adresse, sonde, puis interrupteur, dans cet ordre", async () => {
    const w = welt();
    const r = await lauf(["staging", "--anwenden"], w);
    expect(r.code).toBe(0);
    const ordre = ecritures(w).map((x) => (/dispatch_url/.test(x.text) ? "adresse" : /ticken/.test(x.text) ? "sonde" : /aktiv = true/.test(x.text) ? "interrupteur" : "?"));
    expect(ordre).toEqual(["adresse", "sonde", "interrupteur"]);
    expect(w.uhr.dispatch_url).toBe(dispatchUrl(REFS.staging));
    expect(w.uhr.aktiv).toBe(true);
    expect(w.requetes.every((q) => q.w === "staging")).toBe(true);
  });

  it("④ une sonde qui revient en echec, ou pas du tout : l interrupteur reste BAS, code 1", async () => {
    for (const puls of ["echec", "rien"]) {
      const w = welt({ puls });
      const r = await lauf(["production", "--anwenden"], w);
      expect(r.code, puls).toBe(1);
      expect(w.uhr.aktiv, puls).toBe(false);
      expect(r.err).toMatch(/interrupteur laisse BAS/);
      if (puls === "echec") expect(r.err).toMatch(/vapid_fehlt/);
    }
  });

  it("⑤ --aus --anwenden baisse l interrupteur, meme sans cles ni horloge", async () => {
    const w = welt({ secrets: [], basis: { ...BASIS_OK, pg_cron: false, pg_net: false } });
    w.uhr.aktiv = true;
    const r = await lauf(["staging", "--aus", "--anwenden"], w);
    expect(r.code).toBe(0);
    expect(w.uhr.aktiv).toBe(false);
    expect(ecritures(w).map((x) => x.text.trim())).toEqual(["update public.push_uhr set aktiv = false, geaendert_am = now() where id = 1"]);
  });

  it("un argument inconnu ou un monde absent : code 1, aucune porte ouverte", async () => {
    for (const args of [[], ["prod"], ["staging", "--anwenen"], ["staging", "production"]]) {
      const w = welt();
      const r = await lauf(args, w);
      expect(r.code, args.join(" ")).toBe(1);
      expect(w.requetes).toEqual([]);
      expect(w.appels).toEqual([]);
    }
  });

  it("planen est pur : l etat en entree, les refus en sortie", () => {
    expect(planen({ basis: null }).refus.length).toBe(1);
    expect(planen({ basis: BASIS_OK, job: [{ jobname: "push-uhr", active: true }], fn: { da: true, verify_jwt: false, tor: true },
      rest: REST_OK, secrets: ["VAPID_PUBLIC_KEY", "VAPID_PRIVATE_KEY", "VAPID_SUBJECT"] }).refus).toEqual([]);
  });

  // ============================================================
  //  02.10.2026 · pg_net : LE GARDE CHANGE DE MESURE.
  //
  //  Il refusait sur has_schema_privilege('authenticated','net','usage').
  //  Mesure au staging : ce droit vient de PUBLIC, pas d une attribution a
  //  « authenticated ». Les deux revoke de la migration ne retirent rien, et
  //  le seul retrait qui mordrait retirerait aussi le droit de postgres, dont
  //  push_uhr_ticken se sert pour appeler net.http_post. Ni l un ni l autre
  //  n est a notre portee : net appartient a supabase_admin. Un refus qu aucun
  //  travail ne peut lever ne dit plus « repare ceci », il dit « abandonne ».
  //
  //  Le garde mesure donc ce qui est sous notre main. Ces cas le tiennent, et
  //  le premier est le TEMOIN POSITIF : le monde sain porte pg_net ouvert a
  //  PUBLIC, comme le monde reel, et il ne refuse plus.
  // ============================================================
  const complet = (extra = {}) => ({
    basis: BASIS_OK, job: [{ jobname: "push-uhr", active: true }],
    fn: { da: true, verify_jwt: false, tor: true }, rest: REST_OK,
    secrets: ["VAPID_PUBLIC_KEY", "VAPID_PRIVATE_KEY", "VAPID_SUBJECT"], ...extra,
  });

  it("TEMOIN POSITIF — pg_net ouvert a PUBLIC ne refuse plus, et ne se tait pas", () => {
    const p = planen(complet());
    expect(p.refus, "ce que la plateforme nous interdit de toucher ne refuse plus").toEqual([]);
    expect(p.warnungen.length, "mais il est dit").toBe(1);
    expect(p.warnungen[0]).toMatch(/PUBLIC/);
    expect(p.warnungen[0], "et l avertissement dit ou lire le fond du dossier")
      .toMatch(/PG-NET-LE-TROU-QUI-NE-SE-REFERME-PAS\.md/);
  });

  it("le schema net expose par PostgREST refuse, lui, et dit quoi faire", () => {
    const p = planen(complet({ rest: { schemas: ["public", "graphql_public", "net"] } }));
    expect(p.refus.length, "un seul refus, celui la").toBe(1);
    expect(p.refus[0]).toMatch(/net est EXPOSE par PostgREST/);
    expect(p.refus[0], "et il nomme le geste").toMatch(/db_schema/);
  });

  it("une porte vers net.http ouverte a la facade refuse, et NOMME la fonction", () => {
    const p = planen(complet({ basis: { ...BASIS_OK, net_tueren: "public.ma_porte_trop_large" } }));
    expect(p.refus.length).toBe(1);
    expect(p.refus[0], "un refus qui ne nomme pas le coupable est un refus qu on ne peut pas suivre")
      .toMatch(/public\.ma_porte_trop_large/);
  });

  it("des schemas exposes illisibles refusent : on n ecrit pas sur un inconnu", () => {
    const p = planen(complet({ rest: null }));
    expect(p.refus.length).toBe(1);
    expect(p.refus[0]).toMatch(/n ont pas pu etre lus/);
  });

  it("la mesure d avant, celle qu aucun travail ne pouvait lever, n est plus un refus", () => {
    const source = readFileSync(new URL("../../scripts/v10/balayage/push-uhr-stellen.mjs", import.meta.url), "utf8");
    //  SUR LE CODE, PAS SUR LES COMMENTAIRES. Premiere ecriture de ce banc : il
    //  cherchait l ancienne mesure dans TOUTE la source, et la trouvait dans le
    //  bandeau qui explique pourquoi elle a ete abandonnee. Or une raison ecrite
    //  doit pouvoir citer ce qu elle remplace, sinon la maison perd la memoire
    //  de ses propres pieges. On depouille donc les lignes de commentaire.
    const code = source.split(/\r?\n/).filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
    expect(code, "has_schema_privilege sur net ne decide plus d un refus")
      .not.toMatch(/refus\.push\([^)]*has_schema_privilege/);
    expect(code, "et la lecture ne demande plus ce droit la a la base")
      .not.toMatch(/has_schema_privilege\(\s*'authenticated'\s*,\s*'net'/);
    //  TEMOIN POSITIF du depouillage : la raison ecrite, elle, cite bien
    //  l ancienne mesure. Sans ce temoin, un depouillage trop large rendrait
    //  les deux assertions ci-dessus vraies pour rien.
    expect(source, "la raison ecrite cite la mesure qu elle remplace")
      .toMatch(/has_schema_privilege\('authenticated','net','usage'\)/);
  });

  // ============================================================
  //  02.10.2026 · ⑦ LE jwt_secret DU MONDE NE SORT JAMAIS.
  //  L endpoint /v1/projects/<ref>/postgrest, qu il a fallu appeler pour lire
  //  db_schema, rend AUSSI le jwt_secret du monde en clair. Il a ete imprime
  //  une fois, dans une sonde de mise au point, le jour ou ce garde a ete
  //  ecrit. L outil n en garde donc qu un champ, et ce banc le tient.
  // ============================================================
  it("le jwt_secret rendu par l endpoint postgrest ne sort nulle part", async () => {
    const w = welt();
    const r = await lauf(["staging"], w);
    expect(r.alles, "ni dans ce que l outil imprime").not.toContain(JWT_SECRET_DU_FAUX_MONDE);
    expect(r.alles, "ni un morceau de lui").not.toContain(JWT_SECRET_DU_FAUX_MONDE.slice(0, 12));
    expect(r.alles, "et la facade est bien lue, sinon ce banc ne prouverait rien")
      .toMatch(/facade\s*:/);
  });

  // ============================================================
  //  02.10.2026 · Wortlaut 365 — LE JETON NON INJECTE SE LIT PAR jeton().
  //  (Le garde pg_net du même outil exécute la Wortlaut 367.)
  //  Ce banc injectait TOUJOURS token, donc le chemin reel du jeton n etait
  //  jamais joue. L outil lisait m.token, que sql-mondes.mjs n exporte PAS
  //  (il exporte la FONCTION jeton()), et partait avec « Bearer undefined » :
  //  l API de gestion refusait, la version servie de push-dispatch et les noms
  //  des trois secrets VAPID sortaient « illisible » dans les DEUX mondes, et
  //  le refus accusait le monde au lieu de l outil. Le faux module porte ici
  //  la MEME forme que sql-mondes.mjs : jeton(), et rien qui s appelle token.
  // ============================================================
  it("sans jeton injecte, l outil le prend par jeton(), la forme que sql-mondes.mjs expose", async () => {
    const w = welt();
    const sorti = [];
    const code = await hauptlauf(["node", "push-uhr-stellen.mjs", "staging"], {
      fetch: w.f, pause: async () => {}, geduld: 3,
      log: (...x) => sorti.push(x.join(" ")), err: (...x) => sorti.push(x.join(" ")),
      laden: async () => ({ sql: w.sql, refs: REFS, jeton: () => TOKEN }),
    });
    const tout = sorti.join("\n");
    const vers = w.appels.filter((a) => /api\.supabase\.com/.test(a.url));
    expect(vers.length, "l API de gestion a bien ete appelee").toBeGreaterThan(0);
    for (const a of vers) expect(a.auth, "chaque appel porte le jeton, jamais undefined").toBe("Bearer " + TOKEN);
    expect(tout, "la version servie se lit").not.toMatch(/fonction : illisible/);
    expect(tout, "les noms des secrets se lisent").not.toMatch(/secrets\s*: illisibles/);
    expect(code, "rien ne manque dans ce monde : aucun refus").toBe(0);
  });
});
