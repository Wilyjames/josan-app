// ============================================================
//  LOT S1 SÉCURITÉ (03.11.2026) — FERMER LA LECTURE MA ET L'ÉCRITURE DISPO
//  HORS MATRICE. Migrations 20261103180000 (AUS) + 20261103180290 (EIN).
//
//  Trois bases du même abbild (toutes les migrations avant S1, les droits de
//  PRODUCTION — supabase/baseline/rollenrechte-produktion.json —, les
//  interrupteurs de prod) :
//    vorher = sans S1 · aus = + 180000 (deux fois : rejouable) · ein = + 180290.
//  La matrice : 15 profils Dispo + Mitarbeiter + 2e Mitarbeiter + sans profil
//  + désactivé × chaque famille de clés de PRODUCTION (03.11, 98 familles,
//  concrétisées) + une clé inconnue — lesbar, schreibbar, la vraie policy.
//   ① AUS = aujourd'hui, mot pour mot (lesbar, schreibbar, lignes visibles) ;
//   ② EIN · Mitarbeiter : la liste blanche seulement ; sa part inchangée ;
//     chats d'autrui, fichiers d'autrui, journal, clés Dispo fermés ;
//     sans profil et désactivé = comme le Mitarbeiter ;
//   ③ EIN · Dispo : chaque profil garde la LECTURE de chaque clé qu'il lit
//     aujourd'hui ; l'écriture ne gagne rien, et ne perd que la table des
//     pertes attendues (écrite ici, une ligne = un écran que le profil n'a pas) ;
//   ④ les tables miroirs suivent (eventlog_archiv_marken, policies *_kv_*) ;
//   ⑤ la mesure : lesbar / schreibbar par appel, AUS et EIN.
//  S1_BERICHT=<datei.json> écrit les matrices.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

export const S1 = "20261103180000_s1_lesen_schreiben_schliessen.sql";
export const S1_EIN = "20261103180290_s1_schalter_ein.sql";
const BERICHT = process.env.S1_BERICHT || "";

const uid = (i) => `00000000-0000-4000-8000-0000031180${String(i).padStart(2, "0")}`;
export const DROLES = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"];
const KONTEN = Object.fromEntries([
  ...DROLES.map((d, i) => [d, { sub: uid(i + 1), role: "disposition", drole: d }]),
  ["ma", { sub: uid(40), role: "mitarbeiter", maId: "anna-a", name: "Anna Arndt" }],
  ["ma2", { sub: uid(41), role: "mitarbeiter", maId: "bert-b", name: "Bert Brandt" }],
  ["ohne_profil", { sub: uid(42) }],
  ["deaktiviert", { sub: uid(43), role: "disposition", drole: "master", aus: true }],
]);
const MA_ARTIG = ["ma", "ma2", "ohne_profil", "deaktiviert"];
const B1_SCHLUESSEL = ["state:conf", "state:conf2", "state:wa", "state:verf", "state:ist", "state:durchfuehrung", "state:qualis"];

// Les familles de clés de production (03.11.2026, lecture seule), concrétisées.
const W = "02.11-08.11.26"; const WS = "02-11-08-11-26";
const ZELLE = (name, id) => ["SAKRA", name, "", "", id];
const WOCHE = { tag: W, blocks: [{ p: [[ZELLE("Anna Arndt", "anna-a")]] }, { p: [[ZELLE("Bert Brandt", "bert-b")]] }] };
export const SCHLUESSEL = {
  "app:stammdaten": { firma: "Josan", schreibrechte: {}, mitarbeiter: [{ id: "anna-a", name: "Anna Arndt", email: "ma@s1.test", pin: "1234" }, { id: "bert-b", name: "Bert Brandt", email: "ma2@s1.test", pin: "9999" }] },
  "app:ui": {}, "plan:index": [W], [`plan:praesenz:${W}`]: {}, [`plan:week:${W}`]: WOCHE,
  "chat:konv:a_lohn_anna-arndt": { messages: [{ id: "n1", vonId: "lohn", text: "hallo" }] },
  "chat:konv:a_lohn_bert-brandt": { messages: [{ id: "n2", vonId: "bert-b", text: "privat" }] },
  [`chat:konv:b_${WS}_b0`]: { messages: [] }, [`chat:konv:b_${WS}_b1`]: { messages: [] },
  [`chat:konv:d_s_${WS}_b0_t0_anna-arndt__bert-brandt`]: { messages: [] },
  [`chat:konv:d_s_${WS}_b1_t0_bert-brandt__carl-cohn`]: { messages: [] },
  "chat:konv:f_einsatzleiter__qm_x1": { messages: [] },
  "file:eigen-a": { name: "beleg.jpg", data: "x" }, "file:fremd-b": { name: "akte.pdf", data: "y" }, "file:dokp-fremd": { name: "d.pdf", data: "z" },
  "foto:anna-a": "data:image/png;base64,AA", "geo:abc": { lat: 1 }, "geoadr:abc": { lat: 1 }, "route:abc": { km: 1 },
  ...Object.fromEntries(["abschluss", "admin_reset_audit", "akten", "anschlaege", "anschlag_lesungen", "anwesen", "bareme",
    "baustelle_delete_audit", "baustellenfotos", "brett", "brettack", "chatindex", "conf", "conf2", "dateien_archiv", "dateien_status",
    "datencenter", "dispomsgs", "dispoprofiles", "dokumentationen", "dokumente", "dokumentregister", "dokumentregister_zeiger", "dossiers",
    "durchfuehrung", "elkontrolle", "erinner", "eventlog", "eventlog_archiv", "eventlog_archiv_stand", "eventlog_archiv_tag_2026-10-30__09",
    "eventlog_stand", "eventlog_tag_2026-11-01", "fileindex", "finanzen", "fuelreq", "fuelwk", "fuhrpark", "hinweise", "ist",
    "kaskade_journal", "ketten", "koordination", "lehren", "ln", "lnanfragen", "lohn", "lohnabschluss", "lohnklaerung", "lohnkonditionen",
    "lohnkonfig", "lohnkosten", "lohnsaetze", "material", "msgs", "nachweis", "nichtkonformitaeten", "notation", "notifstatus", "notifv2",
    "personalakte", "planungsfaelle", "psaq", "qualis", "rechnreg", "rechnungzuordnung", "sakrakanal", "sentinelle", "showroom",
    "smart-bilanz", "sonstige_antraege", "statistik", "statistik_befunde", "tankbelegzuordnung", "unterkunft",
    "unterkunft_entscheidung_regeln", "unterkunft_entscheidungen", "unterkunft:elmarke", "verf", "verwaltung", "wa", "warueck",
    "zeitbefunde"].map((k) => [`state:${k}`, {}])),
  "zz:unbekannt": { a: 1 },
};
for (const k of ["state:antraege", "state:msgs", "state:qualis", "state:eventlog", "state:dokumente", "state:notifv2", "state:nichtkonformitaeten",
  "state:fileindex", "state:kaskade_journal", "state:admin_reset_audit", "state:baustelle_delete_audit", "state:dispomsgs", "state:showroom", "state:brett"]) SCHLUESSEL[k] = [];
SCHLUESSEL["state:qualis"] = [{ id: "q1", maId: "bert-b", name: "Kran" }];
const KEYS = Object.keys(SCHLUESSEL);

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const claimsVon = (k) => JSON.stringify({ sub: k.sub, role: "authenticated" });
async function als(k, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [claimsVon(k)]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

async function urteile() {
  const out = {};
  for (const [name, k] of Object.entries(KONTEN)) {
    out[name] = await als(k, async () => {
      const l = Object.fromEntries((await q("select k, public.app_state_lesbar(k) v from unnest($1::text[]) k", [KEYS])).map((x) => [x.k, x.v]));
      const s = Object.fromEntries((await q("select k, public.app_state_schreibbar(k) v from unnest($1::text[]) k", [KEYS])).map((x) => [x.k, x.v]));
      const sichtbar = (await q("select key from public.app_state where key = any($1) order by key", [KEYS])).map((x) => x.key);
      const marken = (await q("select quelle from public.eventlog_archiv_marken order by 1")).map((x) => x.quelle);
      return { lesbar: l, schreibbar: s, sichtbar, marken };
    });
  }
  return out;
}

async function messen(n = 5) {
  const batch = Array.from({ length: 4 }, () => KEYS).flat();
  const m = {};
  for (const r of ["ma", "einsatzleiter", "statistiker"]) {
    for (const [f, name] of [["app_state_lesbar", "lesbar"], ["app_state_schreibbar", "schreibbar"]]) {
      const zeiten = [];
      for (let i = 0; i < n; i++) zeiten.push(await als(KONTEN[r], async () => {
        const t0 = performance.now(); await q(`select count(*) filter (where public.${f}(k)) from unnest($1::text[]) k`, [batch]);
        return (performance.now() - t0) / batch.length;
      }));
      zeiten.sort((a, b) => a - b);
      m[`${name} ms/Aufruf · ${r}`] = +zeiten[Math.floor(n / 2)].toFixed(3);
    }
  }
  return m;
}

const DBS = {}; let U = {}; let M = {}; let WEISS = null;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  // 20261223659100 (Leitwerk, alles lesen) greffe sur le corps de 20261223621000, qui n'existe pas dans ce monde (S1 absente) : elle refuse, à raison. Hors du monde ; son propre banc la juge
  for (const f of migrationsListe()) if (f !== S1 && f !== S1_EIN && f !== "20261223659100_planspiel_alles_lesen_schluessel_1223.sql") await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  // les droits de PRODUCTION (Rechte-Editor, 03.11.) et les interrupteurs de prod
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await q("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await q("insert into public.rechte_katalog (recht, art, gruppe, label) select distinct r ->> 1, 'recht', 's1', r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]).catch(() => {});
  await db.exec("set session_replication_role = origin");
  await db.exec("update public.app_state_ma_schalter set scharf = true, unbekannt_sperren = true; update public.app_state_matrix_schalter set scharf = true");
  for (const [name, k] of Object.entries(KONTEN)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [k.sub, `${name}@s1.test`]);
    if (!k.role) continue;
    await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name) values ($1, $2, $3, $4, $5, $6)",
      [k.sub, `${name}@s1.test`, k.role, k.drole || null, k.maId || null, k.name || null]);
    if (k.aus) await q("update public.profiles set aktiv = false where id = $1", [k.sub]);
  }
  for (const [key, v] of Object.entries(SCHLUESSEL))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(v)]);
  await q("insert into public.app_state_ma_dateiautor (key, profil) values ('file:eigen-a', $1) on conflict do nothing", [KONTEN.ma.sub]);
  await q("insert into public.eventlog_archiv_marken (quelle, marke) values ('state:eventlog_archiv_tag_2026-10-30__09', 'x') on conflict do nothing");
  const abbild = await db.dumpDataDir("none");
  DBS.vorher = db;
  DBS.aus = new PGlite({ extensions: { pgcrypto }, loadDataDir: abbild }); await DBS.aus.waitReady;
  DBS.ein = new PGlite({ extensions: { pgcrypto }, loadDataDir: abbild }); await DBS.ein.waitReady;
  for (const s of ["aus", "ein"]) { db = DBS[s]; await spielen(db, S1); await spielen(db, S1); }
  db = DBS.ein; await spielen(db, S1_EIN); await spielen(db, S1_EIN);
  for (const s of ["vorher", "aus", "ein"]) { db = DBS[s]; U[s] = await urteile(); }
  db = DBS.ein;
  WEISS = {
    liste: await q("select muster, regel from public.app_state_ma_leseliste"),
    eigen: (await q("select grundschluessel g from public.app_state_eigen_spec")).map((x) => x.g),
    regel: (await q("select muster from public.app_state_ma_schreibregel")).map((x) => x.muster),
  };
  for (const s of ["aus", "ein"]) { db = DBS[s]; M[s] = await messen(); }
  db = DBS.ein;
  if (BERICHT) fs.writeFileSync(BERICHT, JSON.stringify({ urteile: U, messung: M }, null, 1));
}, 900000);
afterAll(async () => { for (const d of Object.values(DBS)) await d.close(); });

const passt = (muster, k) => { const g = k.replace(/^demo:/, ""); return muster.endsWith("*") ? g.startsWith(muster.slice(0, -1)) : g === muster; };
const bester = (liste, k, feld = "muster") => liste.filter((x) => passt(x[feld], k)).sort((a, b) => (b[feld] === k) - (a[feld] === k) || b[feld].length - a[feld].length)[0];
const wahre = (o) => Object.keys(o).filter((k) => o[k]).sort();

describe("S1 · ① interrupteurs AUS = aujourd'hui", () => {
  it("la base n'est pas vide et juge différemment selon les profils", () => {
    expect(U.vorher.master.lesbar["state:rechnreg"]).toBe(true);
    expect(U.vorher.ma.lesbar["state:rechnreg"]).toBe(true);   // le constat C1
    expect(U.vorher.unterkunft.schreibbar["state:rechnreg"]).toBe(true);   // le constat E1
    expect(new Set(Object.values(U.vorher).map((u) => JSON.stringify(u.schreibbar))).size).toBeGreaterThan(5);
  });
  it("lesbar, schreibbar, lignes visibles et miroirs : identiques à la base sans S1, pour chaque compte × chaque clé", () => {
    for (const name of Object.keys(KONTEN)) expect(U.aus[name], name).toEqual(U.vorher[name]);
  });
});

describe("S1 · ② EIN · la session Mitarbeiter ne lit que sa liste blanche", () => {
  const weiss = (k) => {
    const l = bester(WEISS.liste, k);
    if (l) return l.regel;
    if (WEISS.eigen.some((m) => passt(m, k))) return "teil";
    if (WEISS.regel.some((m) => passt(m, k))) return "regel";
    return "zu";
  };
  it("hors liste blanche : rien (lesbar, policy) ; dans la liste : au plus ce qu'il lisait", () => {
    for (const name of MA_ARTIG) {
      const ein = U.ein[name].lesbar;
      for (const k of KEYS) {
        const w = weiss(k);
        if (w === "zu") expect(ein[k], `${name} ${k}`).toBe(false);
        if (w === "teil") expect(ein[k], `${name} ${k} (part : inchangé)`).toBe(U.aus[name].lesbar[k]);
        if (ein[k]) expect(U.aus[name].lesbar[k], `${name} ${k} ne gagne rien`).toBe(true);
      }
      expect(U.ein[name].sichtbar).toEqual(wahre(ein));
    }
  });
  it("le Mitarbeiter garde ce qu'il écrit et ce que ses écrans lisent", () => {
    const ein = U.ein.ma.lesbar;
    for (const k of ["app:ui", "plan:index", "state:brett", "state:brettack", "state:anschlaege",
      "state:abschluss", "state:lnanfragen", "state:sakrakanal", "geo:abc", "route:abc", "foto:anna-a",
      "state:anschlag_lesungen",
      "file:eigen-a", "chat:konv:a_lohn_anna-arndt", `chat:konv:b_${WS}_b0`, `chat:konv:d_s_${WS}_b0_t0_anna-arndt__bert-brandt`])
      expect(ein[k], k).toBe(true);
  });
  it("DROITS-FUITES B1 (06.11.2026) : ce qu'il écrit sans le lire en entier — sa part « ma » (20261106120000)", () => {
    for (const name of ["ma", "ma2"]) for (const k of B1_SCHLUESSEL) {
      expect(U.ein[name].lesbar[k], `${name} ${k}`).toBe(false);
      expect(WEISS.eigen, k).toContain(k);
    }
  });
  it("KV-DROITS (06.11.2026, 20261108100000) : unterkunft et hinweise — sa part « ma », plus la ligne entière", () => {
    for (const name of ["ma", "ma2"]) for (const k of ["state:unterkunft", "state:hinweise"]) {
      expect(U.ein[name].lesbar[k], `${name} ${k}`).toBe(false);
      expect(WEISS.eigen, k).toContain(k);
    }
  });
  it("KV-DROITS A10 (07.11.2026, 20261108100300) : fils, pièces, accusés, écarts QM, registre — sa part « ma », plus la ligne entière", () => {
    for (const name of ["ma", "ma2"]) for (const k of ["state:chatindex", "state:fileindex", "state:notifstatus", "state:nichtkonformitaeten", "state:dokumentregister"]) {
      expect(U.ein[name].lesbar[k], `${name} ${k}`).toBe(false);
      expect(WEISS.eigen, k).toContain(k);
    }
  });
  it("C1 fermé : journal, clés Dispo, chats et fichiers d'autrui", () => {
    const ein = U.ein.ma.lesbar;
    for (const k of ["state:eventlog", "state:eventlog_stand", "state:eventlog_tag_2026-11-01", "state:eventlog_archiv",
      "state:eventlog_archiv_tag_2026-10-30__09", "state:eventlog_archiv_stand", "state:rechnreg", "state:rechnungzuordnung",
      "state:statistik", "state:statistik_befunde", "state:smart-bilanz", "state:dossiers", "state:akten", "state:admin_reset_audit",
      "state:kaskade_journal", "state:unterkunft_entscheidungen", "state:unterkunft_entscheidung_regeln", "state:unterkunft:elmarke",
      "state:showroom", "state:dispomsgs", "state:sentinelle", "state:koordination", "state:fuelwk", "state:baustelle_delete_audit",
      "state:planungsfaelle", "state:erinner", "state:warueck", "state:elkontrolle", "state:datencenter", "state:dokumentationen",
      "state:bareme", "state:ketten", "state:lehren", "plan:praesenz:" + W, "zz:unbekannt",
      "file:fremd-b", "file:dokp-fremd", "chat:konv:a_lohn_bert-brandt", `chat:konv:b_${WS}_b1`,
      `chat:konv:d_s_${WS}_b1_t0_bert-brandt__carl-cohn`, "chat:konv:f_einsatzleiter__qm_x1"])
      expect(ein[k], k).toBe(false);
    expect(U.ein.ma.marken.filter((m) => m.startsWith("state:eventlog")), "eventlog_archiv_marken suit la clé").toEqual([]);
    expect(U.aus.ma.marken).toContain("state:eventlog_archiv_tag_2026-10-30__09");
    // le 2e Mitarbeiter : SES chats, pas ceux d'Anna
    expect(U.ein.ma2.lesbar["chat:konv:a_lohn_bert-brandt"]).toBe(true);
    expect(U.ein.ma2.lesbar["chat:konv:a_lohn_anna-arndt"]).toBe(false);
    expect(U.ein.ma2.lesbar["file:eigen-a"]).toBe(false);
  });
  it("sa part reste servie (app:stammdaten, plan:week) : la RPC ne dépend pas de lesbar", async () => {
    db = DBS.ein;
    const r = await als(KONTEN.ma, async () => (await q("select public.app_state_eigen_viele_lesen($1::text[]) r", [["app:stammdaten", `plan:week:${W}`]]))[0].r);
    const sd = JSON.parse(r["app:stammdaten"].value);
    expect(sd.mitarbeiter.map((m) => m.id)).toContain("anna-a");
    expect(JSON.stringify(sd)).not.toContain("9999");
    expect(r[`plan:week:${W}`]).toBeTruthy();
  });
});

const sortiert = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, [...v].sort()]).sort());
// Les pertes de lecture attendues sous EIN : (clé, profil) sans l'écran qui la lit.
// Le journal au KV : la ligne state:eventlog* (r35 A4, menu Verlauf = ansicht.verlauf) armée — les
// profils sans le menu lisent le Verlauf par verlauf_seite (leurs domaines), la table fait foi ;
// ils n'écrivent plus le KV du journal (repli seulement : verlauf = tables, verlauf:kv = aus).
const OHNE_VERLAUF = DROLES.filter((d) => !["master", "chefin", "teamleiter", "qm"].includes(d));
const JOURNAL = Object.fromEntries(KEYS.filter((k) => k.startsWith("state:eventlog")).map((k) => [k, OHNE_VERLAUF]));
const LESE_VERLUST_ERWARTET = {
  ...JOURNAL,
  // Diagnose (ansicht.diagnose / config.write) ; reprise des cascades (darfSchreiben plan / adresse)
  "state:admin_reset_audit": ["teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"],
  "state:kaskade_journal": ["fahrgemeinschaft", "statistiker", "projektmanager", "lohn", "qm"],
};
// Les pertes d'écriture attendues sous EIN : (clé, profil) sans l'écran.
const VERLUST_ERWARTET = {
  ...JOURNAL,
  // Chaque ligne : le domaine d'écriture que l'écran exige (torWache / darfSchreiben / droit du
  // menu) manque au profil — l'UI ne le lui permet pas ; seule la REST le pouvait (E1).
  "plan:index": ["unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "verwaltung", "qm"],
  "plan:praesenz:02.11-08.11.26": ["unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "lohn", "qm"],
  "plan:week:02.11-08.11.26": ["unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "qm"],
  "state:abschluss": ["unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"],
  "state:admin_reset_audit": ["teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"],
  "state:anwesen": ["unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "verwaltung", "qm"],
  "state:conf": ["unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "qm"],
  "state:conf2": ["unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "qm"],
  "state:durchfuehrung": ["unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "qm"],
  "state:ist": ["unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "verwaltung", "qm"],
  "state:kaskade_journal": ["fahrgemeinschaft", "statistiker", "projektmanager", "lohn", "qm"],
  "state:psaq": ["unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "lohn", "qm"],
  // n°1001 (22.11) : baseline = export prod du 22.11 (+71/−4 vs 03.11) ; [lohn, rechnung.register.import] fait partie des +71 —
  // or ce droit ouvre state:rechnreg sous EIN (20261103180000:182) : lohn ne perd plus rechnreg (03.11 : il le perdait).
  "state:rechnreg": ["unterkunft", "fahrgemeinschaft", "projektmanager", "kraftstoff", "fuhrpark", "verwaltung", "material", "qm"],
  "state:unterkunft:elmarke": ["fahrgemeinschaft", "statistiker", "projektmanager", "lohn", "kraftstoff", "fuhrpark", "material", "qm"],
  "state:wa": ["unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "lohn", "qm"],
  "zz:unbekannt": DROLES,
};
describe("S1 · ③ EIN · chaque profil Dispo garde ce que ses écrans font", () => {
  it("LECTURE : rien n'est gagné ; un profil ne perd que les clés d'un écran qu'il n'a pas (table attendue)", () => {
    const verlust = {};
    for (const d of DROLES) for (const k of KEYS) {
      if (U.ein[d].lesbar[k]) expect(U.aus[d].lesbar[k], `${d} gagne ${k}`).toBe(true);
      if (U.aus[d].lesbar[k] && !U.ein[d].lesbar[k]) (verlust[k] ||= []).push(d);
    }
    console.log("S1-LESEVERLUST " + JSON.stringify(verlust));
    expect(sortiert(verlust)).toEqual(sortiert(LESE_VERLUST_ERWARTET));
  });
  it("ÉCRITURE : rien n'est gagné ; les pertes sont exactement la table attendue", () => {
    const verlust = {};
    for (const d of DROLES) for (const k of KEYS) {
      if (U.ein[d].schreibbar[k]) expect(U.aus[d].schreibbar[k], `${d} gagne ${k}`).toBe(true);
      if (U.aus[d].schreibbar[k] && !U.ein[d].schreibbar[k]) (verlust[k] ||= []).push(d);
    }
    console.log("S1-VERLUST " + JSON.stringify(verlust));
    expect(sortiert(verlust)).toEqual(sortiert(Object.fromEntries(Object.entries(VERLUST_ERWARTET)
      .map(([k, v]) => [k, v.filter((d) => U.aus[d].schreibbar[k])]).filter(([, v]) => v.length))));
  });
  it("E1 : les profils faibles n'écrivent plus rechnreg, journaux d'admin, cascades, clés inconnues", () => {
    for (const d of ["unterkunft", "fahrgemeinschaft"])
      for (const k of ["state:rechnreg", "state:admin_reset_audit", "zz:unbekannt", "state:conf2", `plan:week:${W}`])
        expect(U.ein[d].schreibbar[k], `${d} ${k}`).toBe(false);
    for (const k of ["state:kaskade_journal", "state:admin_reset_audit", "zz:unbekannt"]) {
      expect(U.ein.statistiker.schreibbar[k], k).toBe(false);
      expect(U.ein.fahrgemeinschaft.schreibbar[k], k).toBe(false);
    }
    expect(U.ein.unterkunft.schreibbar["state:kaskade_journal"], "UK : baustellen.adresse_bearbeiten (cascade d'adresse)").toBe(true);
    // ce qu'ils font à l'écran, ils le gardent
    expect(U.ein.einsatzleiter.schreibbar[`plan:week:${W}`]).toBe(true);
    expect(U.ein.einsatzleiter.schreibbar["state:conf2"]).toBe(true);
    expect(U.ein.material.schreibbar[`plan:week:${W}`]).toBe(true);
    expect(U.ein.lnb.schreibbar["state:kaskade_journal"]).toBe(true);
    for (const d of DROLES) {
      expect(U.ein[d].schreibbar["state:eventlog"], `${d} journal (repli)`).toBe(U.aus[d].schreibbar["state:eventlog"] && !OHNE_VERLAUF.includes(d));
      expect(U.ein[d].schreibbar["chat:konv:a_lohn_anna-arndt"], `${d} chat`).toBe(U.aus[d].schreibbar["chat:konv:a_lohn_anna-arndt"]);
    }
  });
  it("sans profil / désactivé : rien de plus qu'aujourd'hui", () => {
    for (const n of ["ohne_profil", "deaktiviert"]) for (const k of KEYS)
      if (U.ein[n].schreibbar[k]) expect(U.aus[n].schreibbar[k], `${n} ${k}`).toBe(true);
  });
});

describe("S1 · ④ les tables miroirs suivent app_state_lesbar(quelle)", () => {
  it("chaque policy de lecture *_kv_* et eventlog_archiv_marken juge par app_state_lesbar(quelle)", async () => {
    db = DBS.ein;
    const pol = await q(`select tablename t, qual from pg_policies where schemaname = 'public' and cmd = 'SELECT'
                          and (tablename like '%\\_kv\\_%' or tablename = 'eventlog_archiv_marken')`);
    expect(pol.length).toBeGreaterThan(20);
    // train 32b (A.mig) : S-CHANTIER-06 (20261111421100) écrit le MÊME jugement pour ses 8 miroirs une fois par requête
    // (InitPlan kv_spiegel_lesbare_quellen) — ce texte exact, et la fonction doit juger par app_state_lesbar de chaque source.
    for (const p of pol) {
      if (/kv_spiegel_lesbare_quellen/.test(p.qual)) expect(p.qual, p.t).toBe(`(quelle = ANY (( SELECT kv_spiegel_lesbare_quellen('${p.t}'::regclass) AS kv_spiegel_lesbare_quellen)::text[]))`);
      else expect(p.qual, p.t).toMatch(/app_state_lesbar\(quelle\)/);
    }
    const quellen = (await q("select pg_get_functiondef('public.kv_spiegel_lesbare_quellen(regclass)'::regprocedure) d"))[0]?.d;
    if (pol.some((p) => /kv_spiegel_lesbare_quellen/.test(p.qual))) expect(quellen).toMatch(/app_state_lesbar\(/);
  });
});

describe("S1 · ⑤ la mesure", () => {
  it("lesbar / schreibbar par appel, AUS et EIN (ms)", () => {
    console.log(JSON.stringify(M, null, 1));
    for (const s of ["aus", "ein"]) for (const v of Object.values(M[s])) expect(v).toBeLessThan(50);
  });
});
