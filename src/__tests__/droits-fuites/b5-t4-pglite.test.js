// ============================================================
//  DROITS-FUITES, CONTRE-RELECTURE T4 (06.11.2026) — preuve coord/preuves-df-t3, fin de PREUVE-T3.md :
//   Ma-4 un type SANS catégorie dans le KV est médical pour le KV, mais le miroir (20261027030500)
//        écrit 'sonstiges' dans l'enum : audit_med_verdeckt (120500, B-1) et la relance (120510 ②)
//        jugent désormais par le KV (types libres de med_maske, sinon dokument_typen.daten), jamais
//        par l'enum. TL, EL et QM ne voient pas la relance d'« OHNEKAT », le TL ne lit pas son audit ;
//        le type libre (catégorie nommée « schein ») reste visible (pas de sur-masquage).
//   Ma-6 le texte de l'EL est unique : « Ein Nachweis läuft in N Tagen ab. », pour TOUS les types ;
//        aucun nom de type ne lui arrive. La Verwaltung garde le nom.
//  Les types et les pièces passent par le VRAI miroir (kv_spiegel_angleichen).
//  DF_ROT=1 : la base sans le lot (rouge). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { basisAufbauen, als, DF_OHNE } from "./_basis.js";

const ROT = process.env.DF_ROT === "1";
const NAMEN = ["MEDTYP-G25", "OHNEKAT-Attest", "FREITYP-Sipo"];
let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const setzen = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
//  La session ne rend que des ids (sa lecture, RLS active) ; le nom du type se lit hors session.
const typNamen = async (dokIds) => (await q(`select t.name from public.ma_dokumente d join public.dokument_typen t on t.id = d.typ_id
   where d.id::text = any($1) order by 1`, [dokIds])).map((r) => r.name);
const erinnerungen = async (w) => typNamen(await als(db, w, async () =>
  (await q("select ref_id::text as id from public.erinnerungen where ref_tabelle = 'ma_dokumente'")).map((r) => r.id)));
const auditTypen = async (w) => {
  const typIds = await als(db, w, async () => (await q(`select coalesce(payload ->> 'typ_id', payload -> 'neu' ->> 'typ_id') as t
     from public.event_log where tabelle = 'ma_dokumente'`)).map((r) => r.t));
  return (await q("select name from public.dokument_typen where id::text = any($1) order by 1", [typIds])).map((r) => r.name);
};

beforeAll(async () => {
  db = await basisAufbauen({ ohne: ROT ? DF_OHNE : [] });
  await setzen("app:stammdaten", { mitarbeiter: [{ id: "bert-b", name: "Bert Brandt" }] });
  await q("insert into public.mitarbeiter (name, source_key) values ('Bert Brandt', 'ma:bert-b')");
  await q("insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value",
    [JSON.stringify({ verwaltung: "an", verwaltung_dokumente: "an" })]);
  //  JOUR DE BERLIN (bancs datés, A.q-waechter, 11.11.2026) : dokumente_ablauf_pruefen compte au jour de Berlin (301000).
  const in30 = (await q("select ((now() at time zone 'Europe/Berlin')::date + 30)::text d"))[0].d;
  await setzen("state:verwaltung", {
    dokumentTypen: [{ id: "t-med", name: NAMEN[0], kategorie: "medizinisch" }, { id: "t-ohne", name: NAMEN[1] },
      { id: "t-frei", name: NAMEN[2], kategorie: "schein" }],
    maDokumente: [{ id: "d1", mitarbeiterId: "bert-b", typId: "t-med", ablaufAm: in30 },
      { id: "d2", mitarbeiterId: "bert-b", typId: "t-ohne", ablaufAm: in30 },
      { id: "d3", mitarbeiterId: "bert-b", typId: "t-frei", ablaufAm: in30 }] });
  await q("select public.kv_spiegel_angleichen('verwaltung', true)");
  await q("select public.dokumente_ablauf_pruefen()");
}, 900000);
afterAll(async () => { await db?.close(); });

describe("DROITS-FUITES T4 · Ma-4 (type sans catégorie) et Ma-6 (texte EL unique)", () => {
  it("le piège existe : le miroir a posé les 3 types et les 3 pièces, OHNEKAT en 'sonstiges' dans l'enum", async () => {
    expect(await q("select name, kategorie::text as k from public.dokument_typen where name = any($1) order by 1", [NAMEN]))
      .toEqual([{ name: "FREITYP-Sipo", k: "schein" }, { name: "MEDTYP-G25", k: "medizinisch" }, { name: "OHNEKAT-Attest", k: "sonstiges" }]);
    expect((await q("select count(*)::int n from public.ma_dokumente"))[0].n).toBe(3);
  });

  it("Ma-6 : drei Papiere, EINE Glocke (20261224013700) : l'EL reçoit un nombre, aucun nom de type ; la Verwaltung une liste, sans type non plus", async () => {
    const glocken = async (rolle) => q(`select n.titel, n.text, n.typ from public.notifications n join public.profiles p on p.id = n.empfaenger_id
       where p.drole = $1 and n.typ like 'dokument_ablauf%' order by 1`, [rolle]);
    expect(await glocken("einsatzleiter")).toEqual([{ titel: "3 Dokumente laufen ab", text: "Nachweise der Mitarbeiter laufen ab.", typ: "dokument_ablauf_liste" }]);
    const [liste, ...rest] = await glocken("verwaltung"); expect(rest).toEqual([]); expect(liste.titel).toBe("3 Dokumente laufen ab");
    expect(liste.text).toMatch(/^Ablauf am \d\d\.\d\d\.\d{4} · 1 Person: Bert Brandt \(1\) · dazu 2 weitere, Namen in der Verwaltung$/); for (const n of NAMEN) expect(liste.text).not.toContain(n);
  });

  it("Ma-4 ② : TL, EL et QM ne voient que la relance du type libre ; le master (profil médical) voit les 3", async () => {
    for (const w of ["teamleiter", "einsatzleiter", "qm"]) expect(await erinnerungen(w), w).toEqual(["FREITYP-Sipo"]);
    expect(await erinnerungen("master")).toEqual(["FREITYP-Sipo", "MEDTYP-G25", "OHNEKAT-Attest"]);
  });

  it("Ma-4 B-1 : le TL ne lit l'audit que du type libre ; le master (profil médical) lit les 3", async () => {
    expect(await auditTypen("teamleiter")).toEqual(["FREITYP-Sipo"]);
    expect(await auditTypen("master")).toEqual(["FREITYP-Sipo", "MEDTYP-G25", "OHNEKAT-Attest"]);
  });

  it("Ma-4 : le KV fait foi — OHNEKAT reçoit une catégorie libre dans le KV, son audit redevient lisible au TL", async () => {
    const vw = JSON.parse((await q("select value::text v from public.app_state where key = 'state:verwaltung'"))[0].v);
    vw.dokumentTypen = vw.dokumentTypen.map((t) => (t.id === "t-ohne" ? { ...t, kategorie: "schein" } : t));
    await setzen("state:verwaltung", vw);
    expect(await auditTypen("teamleiter")).toEqual(["FREITYP-Sipo", "OHNEKAT-Attest"]);
  });

  it("Ma-4 : libre dans le KV mais sans daten (ligne écrite par le client) → lisible ; hors KV, catégorie vide dans daten → cachée", async () => {
    const vw = JSON.parse((await q("select value::text v from public.app_state where key = 'state:verwaltung'"))[0].v);
    vw.dokumentTypen = [...vw.dokumentTypen, { id: "t-kvfrei", name: "KVFREI-Stapler", kategorie: "schein" }];
    await setzen("state:verwaltung", vw);
    await q(`insert into public.dokument_typen (name, kategorie, source_key) values ('KVFREI-Stapler', 'sonstiges', 't-kvfrei')
      on conflict (source_key) do nothing`);
    await q("update public.dokument_typen set daten = null where source_key = 't-kvfrei'");
    await q(`insert into public.dokument_typen (name, kategorie, source_key, daten) values ('LEER-Kat', 'sonstiges', 'df5-leer', '{"kategorie":""}')`);
    const ma = (await q("select id from public.mitarbeiter where source_key = 'ma:bert-b'"))[0].id;
    for (const sk of ["t-kvfrei", "df5-leer"])
      await q(`insert into public.ma_dokumente (mitarbeiter_id, typ_id, ablauf_am)
        select $1, t.id, current_date + 90 from public.dokument_typen t where t.source_key = $2`, [ma, sk]);
    expect(await auditTypen("teamleiter")).toEqual(["FREITYP-Sipo", "KVFREI-Stapler", "OHNEKAT-Attest"]);
  });
});
