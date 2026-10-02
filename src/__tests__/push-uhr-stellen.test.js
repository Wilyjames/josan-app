// ============================================================
//  LE BANC DE LA MISE A L HEURE (scripts/v10/balayage/push-uhr-stellen.mjs).
//
//  24.09.2026, decision de Wilfrid (« Construire la chaine »). L outil pose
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
//   ⑥ le jeton de gestion ne sort jamais.
// ============================================================
import { describe, it, expect } from "vitest";
import { hauptlauf, planen, dispatchUrl, URL_RE } from "../../scripts/v10/balayage/push-uhr-stellen.mjs";

const TOKEN = "sbp_banc_uhr_0123456789abcdef0123456789";
const REFS = { staging: "abcdefghijklmnopqrst", production: "tsrqponmlkjihgfedcba" };
const BASIS_OK = { funktionen: 7, uhr_tabelle: true, geheimnis: 1, upsert_offen: false, pg_cron: true, pg_net: true, net_offen: false, abos: 3 };

function welt({ basis = BASIS_OK, job = [{ jobname: "push-uhr", schedule: "* * * * *", active: true }],
  fn = { version: 3, verify_jwt: false, status: "ACTIVE" }, body = "… admin.rpc(\"push_dispatch_tor\" …", secrets = ["VAPID_PUBLIC_KEY", "VAPID_PRIVATE_KEY", "VAPID_SUBJECT", "SUPABASE_URL"],
  puls = "ok" } = {}) {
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
      secrets: ["VAPID_PUBLIC_KEY", "VAPID_PRIVATE_KEY", "VAPID_SUBJECT"] }).refus).toEqual([]);
  });

  // ============================================================
  //  02.10.2026 · LE JETON NON INJECTE SE LIT PAR jeton().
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
