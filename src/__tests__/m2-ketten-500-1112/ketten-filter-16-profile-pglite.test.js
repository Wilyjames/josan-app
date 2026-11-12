// ============================================================
//  M2.fautes-serveur · 12.11.2026 — 431340 (filtre de dokumente_ketten_der_ids) : LA MATRICE DES 16 PROFILS.
//  Droits de la PROD (role_permissions lue le 12.11, fixture rollenrechte-prod-1112.json, sans personne).
//  Deux mondes du même décor : « sans 431340 » et « avec 431340 ». Pour chacun des 15 profils Dispo
//  + mitarbeiter (Anna m-1, Bert m-2), chemin des têtes ET chemin du blob, e16_01 EIN et AUS,
//  8 listes d'ids : avec 431340, EIN = AUS octet pour octet ; et avec 431340 = sans 431340 octet pour
//  octet, au seul champ « am » près (l'updated_at de chaque monde, vérifié puis normalisé).
//  TÉMOIN « le nom de la MA est lu » : f-60 n'atteint Anna QUE par son nom (signature sans maId,
//  aucune cellule, aucune période) : Anna restreinte la reçoit ; avec l'ancienne clé de banc
//  (« stammdaten » au lieu de « app:stammdaten ») elle ne la reçoit plus.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { welt, dok, woche, MA, MA2 } from "../lot-f-lesen-1111/_welt.js";

const notiz = (t) => { if (process.env.M2_NOTIZ) fs.appendFileSync(process.env.M2_NOTIZ, t + "\n"); };
const K = "state:dokumente";
const SCHALTER = "dokumente:ketten_filter_vorher";
const MIG = "20261112431340_m2_dokumente_ketten_filter_vorher.sql";
const RECHTE = JSON.parse(fs.readFileSync(path.join(path.dirname(new URL(import.meta.url).pathname), "rollenrechte-prod-1112.json"), "utf8"));
const DROLES = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"];
const uid = (i) => `00000000-0000-4000-8000-0000431340${String(i).padStart(2, "0")}`;
const KONTEN = [...DROLES.map((d, i) => [d, uid(i + 1)]), ["ma-anna", MA], ["ma-bert", MA2]];
const STAMM = { mitarbeiter: [{ id: "m-1", name: "Anna Muster" }, { id: "m-2", name: "Bert Beispiel" }, ...Array.from({ length: 60 }, (_, i) => ({ id: "x-" + i, name: "Person " + i }))] };

function liste() {
  const l = Array.from({ length: 150 }, (_, i) => dok("f-" + i, { wurzel: "f-" + (i - (i % 3)), version: 1 + (i % 3),
    baustelle: `KW${30 + (i % 10)}|${7 + (i % 12)}`, zeitraum: { tage: [i % 7] },
    umlauf: [{ art: "app_gesendet", von: "Person " + (i % 60), an: ["x-" + ((i * 3) % 60)] }],
    unterschriften: [{ maId: "x-" + ((i + 7) % 60), name: "Person " + ((i + 7) % 60) }] }));
  l[10] = { ...l[10], baustelle: "KW31|0" };                                                         // Anna : cellule
  l[20] = { ...l[20], baustelle: "", zeitraum: { von: "2026-07-27", bis: "2026-08-02" } };            // Anna : période
  l[30] = { ...l[30], umlauf: [...l[30].umlauf, { art: "app_gesendet", von: "Frida", an: ["m-1"] }] };  // Anna : umlauf
  l[40] = { ...l[40], unterschriften: [{ maId: "m-1", name: "Anna Muster" }] };                      // Anna : signature
  l[50] = { ...l[50], sammelverantwortlicher: { name: "anna  MUSTER" } };                            // Anna : sammel (nom)
  l[60] = { ...l[60], baustelle: "KW99|1", zeitraum: { tage: [1] }, umlauf: [], unterschriften: [{ name: " ANNA\tmuster" }] };  // TÉMOIN : nom seul
  l[70] = { ...l[70], unterschriften: [{ maId: "m-2", name: "Bert Beispiel" }] };                    // Bert
  return l;
}
const IDSETS = { leer: [], null: null, unbekannt: ["zz", "f-9999"], anna: ["f-10", "f-20", "f-30", "f-40", "f-50", "f-60"],
  versionen: ["f-11", "f-31", "f-41", "f-52", "f-61"], fremd: ["f-3", "f-4", "f-100", "f-149"], gemischt: ["f-10", "f-3", "zz", "f-51", "f-70"],
  viele: Array.from({ length: 50 }, (_, i) => "f-" + (i * 3)) };

async function monde(ohne) {
  const W = await welt({ ohne });
  const { q, setzen, db } = W;
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await q("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(RECHTE.zeilen)]);
  await db.exec("set session_replication_role = origin");
  for (const [d, sub] of KONTEN.slice(0, 15)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [sub, d + "@k16.test"]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', $3)", [sub, d + "@k16.test", d]);
  }
  await q(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}'::jsonb) on conflict (key) do update set value = excluded.value`);
  await q(`insert into public.app_config (key, value) values ('read_from', '{"schreib_zeile.dokumente":"ein","dokumente:cas":"fiche"}'::jsonb) on conflict (key) do update set value = excluded.value`);
  await setzen("app:stammdaten", STAMM);
  for (let i = 0; i < 10; i++) {
    const namen = [...(i === 1 ? [["Anna Muster", "m-1"]] : []), ...(i === 4 ? [["Bert Beispiel", "m-2"]] : []), ...Array.from({ length: 10 }, (_, j) => ["Person " + ((i * 7 + j) % 60), "x-" + ((i * 7 + j) % 60)])];
    await setzen("plan:week:KW" + (30 + i), woche(30 + i, "2026-07-" + String(20 + (i % 9)).padStart(2, "0"), namen));
  }
  await setzen(K, liste());
  await q("select public.kv_spiegel_angleichen('dokumente', true)");
  await q("select public.kv_zeilen_rueckfuellen('dokumente', true)");
  return W;
}
const schalter = (W, w) => W.q(w == null
  ? "update public.app_config set value = value - $1 where key = 'read_from'"
  : "insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value",
  w == null ? [SCHALTER] : [SCHALTER, w]);
const antwort = async (W, sub, ids) => { const r = await W.rpc(sub, "dokumente_ketten_der_ids", [ids], ["text[]"]); return r && r.t != null ? r.t : JSON.stringify(r); };
// d'un monde à l'autre, seul « am » (= app_state.updated_at de CE monde) diffère : on le remplace par
// AM après avoir vérifié qu'il vaut bien celui du monde ; entre AUS et EIN (même monde) : octet pour octet, sans rien remplacer
const amVon = async (W) => (await W.q("select to_jsonb(updated_at) #>> '{}' am from public.app_state where key = $1", [K]))[0].am;
const norm = (s, am) => { const a = `{"am": "${am}", `; return s.startsWith(a) ? '{"am": "AM", ' + s.slice(a.length) : s; };
const zst = async (W) => (await W.q(`select exists (select 1 from public.dokumente_zeilen_stand z where z.key = $1 and z.version = a.version
    and z.am is not distinct from a.updated_at and z.laenge = octet_length(a.value)) k from public.app_state a where a.key = $1`, [K]))[0].k;

let OHNE, MIT;
beforeAll(async () => {
  expect(fs.existsSync(path.join(process.cwd(), "supabase/migrations", MIG))).toBe(true);
  // 431390 (P1 koepfe, si présente) redéfinit ketten_der_ids sur le corps de 431340 : « sans 431340 » est aussi sans elle
  const P1 = "20261112431390_m2_dokumente_ma_beteiligt_schluessel_lesen.sql";
  OHNE = await monde([MIG, ...(fs.existsSync(path.join(process.cwd(), "supabase/migrations", P1)) ? [P1] : [])]);
  MIT = await monde([]);
}, 900000);
afterAll(async () => { for (const W of [OHNE, MIT]) if (W) await W.db.close(); });

describe("431340 · les 16 profils (droits de la prod) : sans 431340 = avec AUS = avec EIN, octet pour octet", () => {
  it("les deux mondes sont bien ce qu'ils disent (fonction présente / absente, droits de la prod, 17 comptes)", async () => {
    const f = async (W) => (await W.q("select count(*)::int n from pg_proc where proname = 'dokumente_ketten_filter_vorher_an'"))[0].n;
    expect([await f(OHNE), await f(MIT)]).toEqual([0, 1]);
    for (const W of [OHNE, MIT]) {
      expect((await W.q("select count(*)::int n from public.role_permissions"))[0].n).toBe(RECHTE.zeilen.length);
      expect((await W.q("select count(*)::int n from public.profiles"))[0].n).toBe(18);   // 15 Dispo + Anna + Bert + le bureau du décor
      expect(await zst(W)).toBe(true);
    }
  });

  it("ÉGALITÉ : 17 comptes × têtes/blob × e16_01 EIN/AUS × 8 listes — sans = avec AUS = avec EIN", async () => {
    let n = 0, amN = 0; const sicht = {};
    for (const weg of ["koepfe", "blob"]) {
      for (const W of [OHNE, MIT]) {
        if (weg === "blob") await W.q("update public.dokumente_zeilen_stand set version = -version where key = $1", [K]);
        expect(await zst(W), weg).toBe(weg === "koepfe");
      }
      const amO = await amVon(OHNE), amM = await amVon(MIT);
      for (const e16 of [true, false]) {
        await OHNE.schalte(e16); await MIT.schalte(e16);
        for (const [wer, sub] of KONTEN)
          for (const [nm, ids] of Object.entries(IDSETS)) {
            const ohne = await antwort(OHNE, sub, ids);
            await schalter(MIT, null); const aus = await antwort(MIT, sub, ids);
            await schalter(MIT, "ein"); const ein = await antwort(MIT, sub, ids);
            const was = `${weg}/e16_01=${e16}/${wer}/${nm}`;
            expect(ein, "EIN = AUS " + was).toBe(aus);                         // même monde : octet pour octet
            expect(norm(aus, amM), "avec = sans " + was).toBe(norm(ohne, amO));   // deux mondes : « am » normalisé
            if (ohne.startsWith('{"am"')) { expect(ohne.startsWith(`{"am": "${amO}"`), was).toBe(true); amN++; }
            n++;
            if (nm === "anna") { const j = JSON.parse(ohne); sicht[`${weg}/${e16}/${wer}`] = j && j.liste ? j.liste.length : String(ohne).slice(0, 12); }
          }
      }
    }
    for (const W of [OHNE, MIT]) await W.q("update public.dokumente_zeilen_stand set version = -version where key = $1", [K]);
    await schalter(MIT, null); await OHNE.schalte(false); await MIT.schalte(false);
    notiz("MATRICE16 " + JSON.stringify({ comparaisons: n, am_normalise: amN, sicht }));
    expect(n).toBe(17 * 2 * 2 * 8);
    // la matrice voit vraiment quelque chose : des profils lisent tout, Anna restreinte lit ses chaînes
    const zahlen = Object.values(sicht).filter((v) => typeof v === "number");
    expect(zahlen.length).toBeGreaterThan(0);
    expect(sicht["koepfe/true/ma-anna"]).toBeGreaterThan(0);
  }, 900000);

  it("TÉMOIN : le nom de la MA est lu — f-60 (nom seul) arrive à Anna restreinte ; avec l'ancienne clé, non", async () => {
    const hatF60 = async (W) => { const r = await antwort(W, MA, ["f-60"]); const j = JSON.parse(r); return !!(j && j.liste && j.liste.some((d) => d.id === "f-60")); };
    for (const W of [OHNE, MIT]) {
      await W.schalte(true);
      for (const w of [null, "ein"]) {
        if (W === MIT) await schalter(MIT, w);
        expect(await hatF60(W), `bonne clé ${W === MIT ? "avec/" + w : "sans"}`).toBe(true);
      }
      // l'ancienne clé du banc : la fiche du MA n'est plus trouvée → le nom n'est plus lu → f-60 disparaît
      await W.q("delete from public.app_state where key = 'app:stammdaten'");
      await W.setzen("stammdaten", STAMM);
      for (const w of [null, "ein"]) {
        if (W === MIT) await schalter(MIT, w);
        expect(await hatF60(W), `ancienne clé ${W === MIT ? "avec/" + w : "sans"}`).toBe(false);
      }
      await W.q("delete from public.app_state where key = 'stammdaten'");
      await W.setzen("app:stammdaten", STAMM);
      expect(await hatF60(W)).toBe(true);
      await schalter(MIT, null); await W.schalte(false);
    }
  }, 300000);
});
