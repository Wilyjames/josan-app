// ============================================================
//  DROITS-FUITES APRÈS LE TOUR 3 (06.11.2026) — les conditions de l'acceptation
//  (preuve coord/preuves-df-t3, PREUVE-T3.md) :
//   Ma-2 dokumente_ablauf_pruefen : l'Einsatzleiter lit notifications EN DIRECT ;
//        son texte ne nomme qu'un type connu non médical (20261106120510 ①) ;
//        waechter_uhr ne s'allume pas sans ce correctif (③) ;
//   mi-1 dokument_wiederhergestellt (dokument-zurueck-<id>) : une cloche d'une
//        pièce, comme dokument-endgueltig-vw (120500 glocke_ist_stueck) ;
//   mi-2 erinnerungen : la relance d'une pièce médicale n'est rendue qu'au profil
//        médical et à la porteuse (120510 ②) ;
//   mi-3 MV16 : la porteuse (profil Dispo relié à la fiche) lit SA pièce médicale
//        dans ma_dokumente_meta.
//  DF_ROT=1 : la base sans les migrations du lot (rouge).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { basisAufbauen, als, KONTEN, DF, DF_OHNE } from "./_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const ROT = process.env.DF_ROT === "1";
const RETIRES = ["fuhrpark", "kraftstoff", "fahrgemeinschaft", "lnb", "material", "projektmanager", "statistiker", "unterkunft"];
const NICHT_MED = ["teamleiter", "qm", "lohn", "einsatzleiter", ...RETIRES];
const UUID = { bert: "a0000000-0000-4000-8000-0000000004b1", tmed: "c0000000-0000-4000-8000-0000000004e1",
  tfrei: "c0000000-0000-4000-8000-0000000004e2", dmed: "d0000000-0000-4000-8000-0000000004f1", dfrei: "d0000000-0000-4000-8000-0000000004f2" };
const TYPEN = [{ id: "t-g25", name: "G25-Untersuchung", kategorie: "medizinisch" }, { id: "t-sipo", name: "SiPo-Schein", kategorie: "schein" }];
const DOKS = [{ id: "med-bert-g25", mitarbeiterId: "bert-b", typId: "t-g25", ablaufAm: "2026-10-01" },
  { id: "frei-anna-sipo", mitarbeiterId: "anna-a", typId: "t-sipo", ablaufAm: "2027-03-01" }];

let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const setzen = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
const sub = (n) => KONTEN[n].sub;
const papier = async (id, typ) => {
  await db.exec("set session_replication_role = replica");
  await q("insert into public.ma_dokumente (id, mitarbeiter_id, typ_id, ablauf_am) values ($1, $2, $3, (now() at time zone 'Europe/Berlin')::date + 30)", [id, UUID.bert, typ]);
  await db.exec("set session_replication_role = origin");
};

beforeAll(async () => {
  db = await basisAufbauen({ ohne: ROT ? DF_OHNE : [] });
  await setzen("app:stammdaten", { firma: "Wily", schreibrechte: {}, mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "bert-b", name: "Bert Brandt" }] });
  await setzen("state:verwaltung", { dokumentTypen: TYPEN, maDokumente: DOKS });
  await db.exec("set session_replication_role = replica");
  await q("insert into public.mitarbeiter (id, name, source_key) values ($1, 'Bert Brandt', 'ma:bert-b')", [UUID.bert]);
  //  T4 (Ma-4) : comme le miroir, le type porte son id KV (source_key) et sa catégorie KV (daten) ; l'enum seul ne fait plus foi.
  await q(`insert into public.dokument_typen (id, name, kategorie, warnung_tage, source_key, daten) values ($1, 'G25 (DF4)', 'medizinisch', '{30}', 'df4-g25', '{"kategorie":"medizinisch"}'),
    ($2, 'Erste Hilfe (DF4)', 'sonstiges', '{30}', 'df4-eh', '{"kategorie":"sonstiges"}')`, [UUID.tmed, UUID.tfrei]);
  //  JOUR DE BERLIN (bancs datés, A.q-waechter, 11.11.2026) : dokumente_ablauf_pruefen compte au jour de Berlin (301000) ;
  //  `current_date` (session UTC) donnait J-29 entre 00:00 et 02:00 Berlin. Même assertion, échéance posée au jour de Berlin.
  // les destinataires de benachrichtige_rolle (profiles.rolle)
  await q("update public.profiles set rolle = 'einsatzleiter' where id = $1", [sub("einsatzleiter")]);
  await q("update public.profiles set rolle = 'verwaltung' where id = $1", [sub("verwaltung")]);
  await db.exec("set session_replication_role = origin");
  //  25.12 : depuis 20261224013700, deux pièces du même tour font UNE cloche-liste. Un tour par pièce garde ici la cloche d'une pièce ; la liste a son cas plus bas.
  await papier(UUID.dmed, UUID.tmed); await q("select public.dokumente_ablauf_pruefen()");
  await papier(UUID.dfrei, UUID.tfrei); await q("select public.dokumente_ablauf_pruefen()");
}, 1800000);
afterAll(async () => { if (db) await db.close(); });

describe("Ma-2 · la cloche serveur J−30 : l'Einsatzleiter lit notifications en direct", () => {
  const direkt = (name) => als(db, name, async () => (await q("select text from public.notifications where empfaenger_id = $1 and typ = 'dokument_ablauf'", [sub(name)])).map((r) => r.text));
  it("la Verwaltung (profil médical) lit le type des deux pièces (le banc voit quelque chose)", async () => {
    const v = (await direkt("verwaltung")).join(" | ");
    expect(v).toContain("G25 (DF4) läuft in 30 Tagen ab.");
    expect(v).toContain("Erste Hilfe (DF4) läuft in 30 Tagen ab.");
  });
  it("l'Einsatzleiter : deux cloches, un texte unique, aucun nom de type (T4, Ma-6)", async () => {
    const e = await direkt("einsatzleiter");
    expect(e).toHaveLength(2);
    expect(e.join(" | ")).toBe("Ein Nachweis läuft in 30 Tagen ab. | Ein Nachweis läuft in 30 Tagen ab.");
    expect(e.join(" | ")).not.toMatch(/G25|Erste Hilfe/);
  });
  it("deux pièces du même tour : une liste, et elle ne nomme aucun type, à personne", async () => {
    await db.exec("begin");
    try {
      await q("delete from public.notifications where typ in ('dokument_ablauf', 'dokument_ablauf_liste')"); await q("delete from public.erinnerungen where ref_tabelle = 'ma_dokumente'"); await q("delete from public.ma_dokumente where id = any($1::uuid[])", [[UUID.dmed, UUID.dfrei]]);
      await papier("d0000000-0000-4000-8000-0000000004f3", UUID.tmed); await papier("d0000000-0000-4000-8000-0000000004f4", UUID.tfrei);
      await q("select public.dokumente_ablauf_pruefen()");
      const l = await q("select titel, text, daten::text d from public.notifications where typ in ('dokument_ablauf', 'dokument_ablauf_liste') and empfaenger_id = any($1::uuid[])", [[sub("verwaltung"), sub("einsatzleiter")]]);
      expect(l.length).toBeGreaterThanOrEqual(2);
      expect(l.some((x) => /^2 Dokumente laufen ab/.test(x.titel) || /2 Dokumente/.test(x.text)), JSON.stringify(l)).toBe(true);
      for (const x of l) expect(`${x.titel} ${x.text} ${x.d}`).not.toMatch(/G25|Erste Hilfe/);
    } finally { await db.exec("rollback"); }
  });
});

describe("mi-2 · erinnerungen : la relance d'une pièce médicale", () => {
  const lesen = (name) => als(db, name, async () => ({
    recht: (await q("select public.authorize('erinnerungen.select') a"))[0].a,
    ids: (await q("select ref_id::text r from public.erinnerungen where ref_tabelle = 'ma_dokumente'")).map((r) => r.r),
  }));
  it("le décor : dokumente_ablauf_pruefen a posé les deux relances (lues par la Verwaltung si elle a le droit)", async () => {
    const all = (await q("select ref_id::text r from public.erinnerungen where ref_tabelle = 'ma_dokumente'")).map((r) => r.r);
    expect(all.sort()).toEqual([UUID.dmed, UUID.dfrei].sort());
  });
  it("chaque profil qui lit erinnerungen : la pièce ordinaire oui, la pièce médicale seulement s'il est médical", async () => {
    let lecteurs = 0;
    for (const name of Object.keys(KONTEN)) {
      const l = await lesen(name);
      if (!l.recht) { expect(l.ids, name).toEqual([]); continue; }
      lecteurs += 1;
      const med = await als(db, name, async () => (await q("select public.med_detail_erlaubt() m"))[0].m);
      expect(l.ids, name).toContain(UUID.dfrei);
      expect(l.ids.includes(UUID.dmed), `${name} médical=${med}`).toBe(med);
    }
    expect(lecteurs, "au moins TL, EL, QM lisent erinnerungen").toBeGreaterThanOrEqual(3);
  });
  it("une relance dont la pièce est introuvable (purgée) : cachée au profil non médical (fail-closed)", async () => {
    await db.exec("set session_replication_role = replica");
    await q("insert into public.erinnerungen (typ, ref_tabelle, ref_id, naechste_am) values ('dokument_ablauf', 'ma_dokumente', 'd0000000-0000-4000-8000-0000000004ff', now())");
    await db.exec("set session_replication_role = origin");
    expect((await lesen("teamleiter")).ids).not.toContain("d0000000-0000-4000-8000-0000000004ff");
  });
});

describe("mi-1 · dokument_wiederhergestellt est une cloche d'une pièce", () => {
  const ID = { med: "dokument-zurueck-med-bert-g25", frei: "dokument-zurueck-frei-anna-sipo" };
  beforeAll(async () => {
    await db.exec("set session_replication_role = replica");
    for (const [qid, text] of [[ID.med, "Diabetes-Attest war doch gültig"], [ID.frei, "versehentlich gelöscht"]])
      await q(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id, absender_id)
        values ($1, 'dispo:verwaltung', 'dokument_wiederhergestellt', 'wichtig', 'Dokument wiederhergestellt', $3, $2, $1)`, [sub("verwaltung"), qid, text]);
    await db.exec("set session_replication_role = origin");
  });
  const lesen = (name) => als(db, name, async () => (await q("select quelle_id, text from public.glocke_meldungen(null)")));
  it("la Verwaltung lit les deux", async () => {
    const v = (await lesen("verwaltung")).map((r) => r.quelle_id);
    expect(v).toContain(ID.med);
    expect(v).toContain(ID.frei);
  });
  it("un profil non médical lit la cloche d'une pièce ordinaire (rien n'est fermé à tort)", async () => {
    for (const name of ["teamleiter", "lohn"]) expect((await lesen(name)).map((r) => r.quelle_id), name).toContain(ID.frei);
  });
  for (const name of ["ma", ...NICHT_MED]) {
    it(`${name} : jamais la cloche de la pièce médicale, ni son motif`, async () => {
      const l = await lesen(name);
      expect(l.map((r) => r.quelle_id)).not.toContain(ID.med);
      expect(l.map((r) => r.text).join(" ")).not.toMatch(/Diabetes/);
    });
  }
  it("state:notifv2 : le trigger la retire de la copie KV (comme toute cloche d'une pièce)", async () => {
    await setzen("state:notifv2", [{ id: ID.med, typ: "dokument_wiederhergestellt", text: "Diabetes-Attest war doch gültig" }, { id: "nachricht-1", typ: "nachricht", text: "Hallo" }]);
    const v = JSON.parse((await q("select value from public.app_state where key = 'state:notifv2'"))[0].value);
    expect(v.map((x) => x.id)).toEqual(["nachricht-1"]);
  });
});

describe("mi-3 · MV16 : la porteuse lit SA pièce médicale dans ma_dokumente_meta", () => {
  it("un profil Dispo relié à la fiche de Bert (mitarbeiter_uuid) lit la G25 de Bert ; un autre profil non médical, non", async () => {
    await db.exec("set session_replication_role = replica");
    await q("update public.profiles set mitarbeiter_uuid = $2 where id = $1", [sub("teamleiter"), UUID.bert]);
    await db.exec("set session_replication_role = origin");
    const n = (name) => als(db, name, async () => ({
      meta: (await q("select public.authorize('dokumente.meta.select') a, public.med_detail_erlaubt() m"))[0],
      n: (await q("select count(*)::int n from public.ma_dokumente_meta where id = $1", [UUID.dmed]))[0].n }));
    const tl = await n("teamleiter");
    expect(tl.meta.a, "le TL lit la vue (sinon le banc ne prouve rien)").toBe(true);
    expect(tl.meta.m).toBe(false);
    expect(tl.n, "la porteuse lit sa pièce").toBe(1);
    expect((await n("einsatzleiter")).n).toBe(0);
  });
});

describe("Ma-2 ③ · la garde de waechter_uhr", () => {
  it("avec le correctif : l'horloge s'allume ; sans lui (fonction redéfinie sans le repère) : P0001, rien n'est allumé", async () => {
    await q("update public.waechter_uhr set aktiv = true where id = 1");
    expect((await q("select aktiv from public.waechter_uhr"))[0].aktiv).toBe(true);
    await q("update public.waechter_uhr set aktiv = false where id = 1");
    await db.exec("create or replace function public.dokumente_ablauf_pruefen() returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$ begin return '{}'::jsonb; end $$;");
    const fehler = await q("update public.waechter_uhr set aktiv = true where id = 1").then(() => "ok", (e) => e.code);
    expect(fehler).toBe("P0001");
    expect((await q("select aktiv from public.waechter_uhr"))[0].aktiv).toBe(false);
    await spielen(db, DF.MA2);   // le correctif reposé : l'allumage repasse
    await q("update public.waechter_uhr set aktiv = true where id = 1");
    expect((await q("select aktiv from public.waechter_uhr"))[0].aktiv).toBe(true);
  });
  it("le fichier 120510 porte le repère que la garde cherche", () => {
    expect(fs.readFileSync(path.join(process.cwd(), "supabase/migrations", DF.MA2), "utf8")).toContain("-- DROITS-FUITES Ma-2 (06.11.2026)");
  });
});
