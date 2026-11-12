// ============================================================
//  M2.s-chantier (11.11.2026) — domaine « ln » : LE COÛT D'UNE ÉCRITURE DE
//  state:ln / state:rechnungzuordnung PAR UN PROFIL DISPO, quand la clé grossit.
//
//  Chaque geste du LN-Management (accepter, refuser, déposer, attribuer une
//  Rechnung) réécrit la clé ENTIÈRE (managementRepository.js setRec → sSet).
//  Le déclencheur trg_17_app_state_feldprojektion rejoue alors la projection
//  par champ (app_state_feld_projizieren, forme « karte ») : pour CHAQUE clé de
//  la carte, y compris les inchangées, `v_out := v_out || jsonb_build_object(…)`
//  recopie tout l'accumulateur → coût quadratique.
//
//  Banc de perf (joué en série) : AUCUNE borne en ms ; on compare la croissance
//  (×4 de lignes → ×combien de temps) et avant/après le correctif proposé
//  (même fonction, accumulation en tableaux), joué dans une transaction annulée.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { basisAufbauen, als } from "../droits-fuites/_basis.js";
import { unterZeitbankSchloss } from "../_zeitbank-schloss.js";

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const setzen = (k, v) => q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [k, JSON.stringify(v)]);

/** state:ln inventé : N Nachweise `${tag}|${bi}|${d}`. */
function lnKarte(n) {
  const ln = {};
  for (let i = 0; i < n; i++) {
    ln[`KW${10 + (i % 40)}-${Math.floor(i / 2000)}|${Math.floor(i / 7) % 60}-${i}|${i % 7}`] =
      { st: i % 5 ? "geprueft" : "hochgeladen", wer: "Bert Brandt", fileId: "f" + i, fname: "ln" + i + ".pdf", ts: "2026-10-20T08:00:00Z" };
  }
  return ln;
}
/** Le geste du LN-Manager : un Nachweis accepté, un dépôt « ln_manager » de plus. Rien n'est retiré. */
function geste(ln) {
  const k0 = Object.keys(ln)[0];
  return { ...ln,
    [k0]: { ...ln[k0], st: "geprueft", pruefer: "Rita", pruefTs: "2026-11-01T08:00:00Z" },
    "KW43|0|1": { st: "hochgeladen", quelle: "ln_manager", wer: "Rita", fileId: "fa", fname: "a.pdf" } };
}
function rzKarte(n) {
  const rz = {};
  for (let i = 0; i < n; i++) rz[`KW${i % 50}-${i}|${i % 40}`] = { nr: "R-" + i, betrag: 100 + i, bestaetigt: true, von: "Rita", ts: "2026-10-01" };
  return rz;
}
/** Le CPU du FIL qui porte PGlite (memory://, même fil que le banc), en ms. M2.fautes-serveur 12.11.2026, rouge de
 *  charge (rz500 : 92 ms seul, 172 ms sous 410 bancs → 7,6 < 8) : le temps MUR comptait les autres processus ; le CPU
 *  du fil ne compte que le travail de l'écriture. Même méthode qu'ext19 ④ / ext21 ⑨ (K4-BANK-FLAKE). Seuils inchangés. */
const fadenMs = () => { const u = process.threadCpuUsage(); return (u.user + u.system) / 1000; };
/** Écrit `neu` dans la session de `rolle` (transaction annulée) ; rend [ms CPU du fil, md5 de la valeur gardée | SQLSTATE]. */
async function schreibe(rolle, key, neu) {
  return als(db, rolle, async () => {
    await db.exec("begin");
    try {
      const t = fadenMs();
      let r;
      try {
        await db.query("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(neu), key]);
        r = (await db.query("select md5(value) m from public.app_state where key = $1", [key])).rows[0].m;
      } catch (e) { r = e.code; }
      return [Math.round(fadenMs() - t), r];
    } finally { await db.exec("rollback"); }
  });
}

/** LE CORRECTIF PROPOSÉ : la définition en place, mot pour mot, où la branche « karte » accumule
 *  en tableaux (array_append, amorti O(1)) et compose l'objet UNE fois (jsonb_object_agg). */
function flicken(def) {
  const i = def.indexOf("if v_p = 'karte' then");
  if (i < 0) throw new Error("branche karte introuvable");
  let kopf = def.slice(0, i), karte = def.slice(i);
  const ers = (s, a, b) => { if (!s.includes(a)) throw new Error("passage introuvable : " + a); return s.split(a).join(b); };
  kopf = ers(kopf, "  v_cur    int;\n", "  v_cur    int;\n  v_ks     text[] := '{}';\n  v_vs     jsonb[] := '{}';\n");
  karte = ers(karte, "v_out := v_out || jsonb_build_object(v_k, p_neu -> v_k);",
    "v_ks := array_append(v_ks, v_k); v_vs := array_append(v_vs, p_neu -> v_k);");
  karte = ers(karte, "v_out := v_out || jsonb_build_object(v_k, p_alt -> v_k);",
    "v_ks := array_append(v_ks, v_k); v_vs := array_append(v_vs, p_alt -> v_k);");
  karte = ers(karte, "if v_r is not null then v_out := v_out || jsonb_build_object(v_k, v_r); end if;",
    "if v_r is not null then v_ks := array_append(v_ks, v_k); v_vs := array_append(v_vs, v_r); end if;");
  karte = ers(karte, "    if p_neu is null and v_out = '{}'::jsonb then return null; end if;",
    "    v_out := coalesce((select jsonb_object_agg(t.k, t.v) from unnest(v_ks, v_vs) as t(k, v)), '{}'::jsonb);\n"
    + "    if p_neu is null and v_out = '{}'::jsonb then return null; end if;");
  return kopf + karte;
}
const PROJ = "public.app_state_feld_projizieren(jsonb,jsonb,jsonb,text[])";
/** Médiane de `n` écritures identiques (chacune annulée) : [ms CPU médian, md5 | SQLSTATE]. Un pic isolé (cœur
 *  partagé sous charge, 12.11 : 1 passage sur 20) ne fait plus la mesure ; les valeurs gardées doivent être les mêmes. */
async function schreibeMedian(rolle, key, neu, n = 5) {
  const runs = [];
  for (let i = 0; i < n; i++) runs.push(await schreibe(rolle, key, neu));
  if (new Set(runs.map((x) => x[1])).size !== 1) throw new Error("écritures répétées : valeurs gardées différentes");
  const ms = runs.map((x) => x[0]).sort((a, b) => a - b);
  return [ms[Math.floor(n / 2)], runs[0][1]];
}

const M = {};   // mesures nues
const KLEIN = 1000, GROSS = 4000;

beforeAll(async () => {
  db = await basisAufbauen({ ohne: ["20261111421200_s_chantier_feldprojektion_karte_linear.sql"] })   // monde d'AVANT S-CHANTIER-02 (le vert d'après : ln-kv-schreiben-linear-perf-pglite);
  if (typeof process.threadCpuUsage !== "function") throw new Error("Node sans threadCpuUsage : la mesure n'aurait pas d'horloge");
  await unterZeitbankSchloss(async () => {   // une seule fenêtre de mesure à la fois sur la machine (K4-BANK-FLAKE)
  // échauffement (plans, caches) sur une petite carte
  await setzen("state:ln", lnKarte(50));
  await schreibe("lnb", "state:ln", geste(lnKarte(50)));
  for (const n of [KLEIN, GROSS]) {
    const ln = lnKarte(n);
    await setzen("state:ln", ln);
    M["ln" + n] = { lnb: await schreibe("lnb", "state:ln", geste(ln)), lohn: await schreibe("lohn", "state:ln", geste(ln)),
      master: await schreibe("master", "state:ln", geste(ln)) };
  }
  for (const n of [500, 2000]) {
    const rz = rzKarte(n);
    await setzen("state:rechnungzuordnung", rz);
    M["rz" + n] = { lnb: await schreibeMedian("lnb", "state:rechnungzuordnung", { ...rz, "KW1|neu": { nr: "R-x", betrag: 1, bestaetigt: true } }) };
  }
  });
  console.log("[ln-kv-schreiben-perf] avant (ms, md5|code) :", JSON.stringify(M));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("ln-06 · écrire state:ln coûte quadratiquement pour un profil Dispo (trg_17_app_state_feldprojektion)", () => {
  it("CONSTAT : ×4 de Nachweise (1000 → 4000) → plus de ×8 de temps pour le LN-Manager ; l'Administrator (« ganz ») n'y est pas", () => {
    const { ln1000, ln4000 } = M;
    expect(ln1000.lnb[1]).toMatch(/^[0-9a-f]{32}$/);   // l'écriture passe
    expect(ln4000.lnb[1]).toMatch(/^[0-9a-f]{32}$/);
    expect(ln4000.lnb[0] / Math.max(ln1000.lnb[0], 1)).toBeGreaterThan(8);
    expect(ln4000.lnb[0] / Math.max(ln4000.master[0], 1)).toBeGreaterThan(8);   // même écriture, sans la projection
  });
  // zéro rouge ④ (12.11, M1.ba-13) : ex-`it.fails`, retourné. Ce banc monte le monde SANS 20261111421200 (beforeAll,
  // `ohne`) : il y CONTRÔLE le défaut d'avant. Le vert d'après (même mesure, AVEC la migration) : ln-kv-schreiben-linear-perf.
  it("S-CHANTIER-02 (ln-06), contrôle du monde SANS 421200 : écrire state:ln n'y croît PAS comme sa taille (×4 de lignes → au moins ×8 de temps)", () => {
    expect(M.ln4000.lnb[0] / Math.max(M.ln1000.lnb[0], 1)).not.toBeLessThan(8);
  });
  // OUI d'A relayé par M2 (12.11 13:00Z) : l'ancien it.fails (« croîtrait comme sa taille », < 8) devient l'affirmation
  // directe de la croissance dans le monde SANS 421200 — même mesure, même seuil 8 ; un CONSTAT qui tombe ne rend plus un faux rouge.
  it("S-CHANTIER-02 (ln-06), monde SANS 421200 : écrire state:ln croît plus vite que sa taille (×4 de lignes → au moins ×8 de temps CPU)", () => {
    expect(M.ln4000.lnb[0] / Math.max(M.ln1000.lnb[0], 1)).toBeGreaterThanOrEqual(8);
  });

  it("CONSTAT : state:rechnungzuordnung (même forme « karte ») — ×4 d'entrées (500 → 2000) → plus de ×8 de temps", () => {
    expect(M.rz2000.lnb[1]).toMatch(/^[0-9a-f]{32}$/);
    expect(M.rz2000.lnb[0] / Math.max(M.rz500.lnb[0], 1)).toBeGreaterThan(8);
  });
  // zéro rouge ④ (12.11, M1.ba-13) : ex-`it.fails`, retourné — contrôle du monde SANS 20261111421200 (voir plus haut).
  it("S-CHANTIER-02 (ln-06), contrôle du monde SANS 421200 : écrire state:rechnungzuordnung n'y croît PAS comme sa taille (au moins ×8)", () => {
    expect(M.rz2000.lnb[0] / Math.max(M.rz500.lnb[0], 1)).not.toBeLessThan(8);
  });
  it("S-CHANTIER-02 (ln-06), monde SANS 421200 : écrire state:rechnungzuordnung croît plus vite que sa taille (×4 → au moins ×8)", () => {
    expect(M.rz2000.lnb[0] / Math.max(M.rz500.lnb[0], 1)).toBeGreaterThanOrEqual(8);
  });

  it("le déclencheur en cause est bien trg_17_app_state_feldprojektion : sans lui, la même écriture de 4000 Nachweise est ≥ ×8 plus courte", async () => {
    const ln = lnKarte(GROSS);
    await setzen("state:ln", ln);
    await db.exec("alter table public.app_state disable trigger trg_17_app_state_feldprojektion");
    let ohne;
    try { ohne = await schreibe("lnb", "state:ln", geste(ln)); }
    finally { await db.exec("alter table public.app_state enable trigger trg_17_app_state_feldprojektion"); }
    console.log("[ln-kv-schreiben-perf] sans trg_17, 4000 :", JSON.stringify(ohne), "avec :", JSON.stringify(M.ln4000.lnb));
    expect(M.ln4000.lnb[0] / Math.max(ohne[0], 1)).toBeGreaterThan(8);
  });

  it("PREUVE DU CORRECTIF (transaction annulée) : même valeur gardée pour lnb, lohn, einsatzleiter, teamleiter ; 4000 Nachweise ≥ ×8 plus vite", async () => {
    const ln = lnKarte(GROSS);
    await setzen("state:ln", ln);
    const neu = geste(ln);
    const rz = rzKarte(2000);
    await setzen("state:rechnungzuordnung", rz);
    const rzNeu = { ...rz, "KW1|neu": { nr: "R-x", betrag: 1, bestaetigt: true } };
    const rollen = ["lnb", "lohn", "einsatzleiter", "teamleiter"];
    const vor = {}, nach = {};
    for (const r of rollen) vor[r] = await schreibe(r, "state:ln", neu);
    vor.rz = await schreibe("lnb", "state:rechnungzuordnung", rzNeu);
    const def = (await q("select pg_get_functiondef($1::regprocedure) d", [PROJ]))[0].d;
    try {
      await db.exec(flicken(def));
      for (const r of rollen) nach[r] = await schreibe(r, "state:ln", neu);
      nach.rz = await schreibe("lnb", "state:rechnungzuordnung", rzNeu);
    } finally { await db.exec(def); }   // la définition en place revient, mot pour mot
    console.log("[ln-kv-schreiben-perf] 4000 avant :", JSON.stringify(vor), "après :", JSON.stringify(nach));
    for (const r of [...rollen, "rz"]) expect(nach[r][1], r).toBe(vor[r][1]);   // même valeur gardée (ou même refus)
    expect(vor.lnb[0] / Math.max(nach.lnb[0], 1)).toBeGreaterThan(8);
    expect(vor.rz[0] / Math.max(nach.rz[0], 1)).toBeGreaterThan(4);
    // la définition d'origine est bien revenue
    expect((await q("select pg_get_functiondef($1::regprocedure) d", [PROJ]))[0].d).toBe(def);
  }, 120000);
});
