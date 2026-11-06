// ============================================================
//  DROITS-FUITES TOUR 3 (06.11.2026) — LA RELECTURE T2 REJETÉE (preuve
//  coord/preuves-df-t2, PREUVE-T2.md) ET LA RÈGLE DU COORDINATEUR : le détail
//  médical d'une pièce ne se lit que par la personne elle-même et par
//  med_detail_erlaubt() ; pour les autres, la ligne / la cloche n'est pas rendue.
//   B-1 event_log : l'audit générique de ma_dokumente (typ_id, ablauf_am) —
//       TL et QM en lecture directe ;
//   B-2 journal : ref_text OBJET (dokument_unklar…), details.kategorie (pièce
//       purgée), typId seul (MU12) — TL, QM, Lohn (verlauf_seite) et TL, QM direct ;
//   B-3 / M-1 cloches : dokument_geloescht, dokument_unklar, dok-ablauf d'une
//       pièce purgée, quelle_id illisible — la MA anna et les 8 rôles retirés
//       ne lisent rien de Bert ; Bert lit les siennes ; la Verwaltung, tout ;
//   M-2 state:notifv2 : aucune cloche d'une pièce n'y est posée ;
//   M-3 une greffe dont le motif manque fait échouer la migration ;
//   a   une MA sans maId au nom d'une fiche (« Bert Brandt ») : rien ;
//   b   une entrée ist sans maId dans SA cellule (maId) d'une semaine hors de la
//       fenêtre lui est livrée ; le repli par le nom reste borné ;
//   c   la fenêtre de planbar_medizinisch à horloge fixée (J − 45 / J − 46, 1er
//       du mois précédent).
//  DF_ROT=1 : la base sans les migrations du lot (rouge).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { basisAufbauen, als, KONTEN, DF, DF_OHNE } from "./_basis.js";

const ROT = process.env.DF_ROT === "1";
const VK = "state:verwaltung";
const B2_DATEI = path.join(process.cwd(), "supabase/migrations", DF.B2);
const RETIRES = ["fuhrpark", "kraftstoff", "fahrgemeinschaft", "lnb", "material", "projektmanager", "statistiker", "unterkunft"];
const NICHT_MED = ["teamleiter", "qm", "lohn", "einsatzleiter", ...RETIRES];

const z2 = (n) => String(n).padStart(2, "0");
const montagVon = (off) => { const m = new Date(); m.setHours(12, 0, 0, 0); m.setDate(m.getDate() - ((m.getDay() + 6) % 7) + off * 7); return m; };
const tagVon = (mon) => { const e = new Date(mon); e.setDate(e.getDate() + 6);
  return `${z2(mon.getDate())}.${z2(mon.getMonth() + 1)}-${z2(e.getDate())}.${z2(e.getMonth() + 1)}.${String(e.getFullYear()).slice(2)}`; };
const W_JETZT = tagVon(montagVon(0));
const W_ALT = tagVon(montagVon(-12));     // lundi à J − 84 environ : hors de la fenêtre (J − 76)
const zelle = (name, id) => ["100", name, "", "", id];
const leer = () => ["", "", "", "", ""];
const zeile = (tage) => Array.from({ length: 7 }, (_, d) => tage[d] || leer());
const woche = (tag, off, p) => ({ tag, monday: `${montagVon(off).toISOString().slice(0, 10)}T00:00:00.000Z`,
  blocks: [{ a: "Baustelle A", rn: "", t: ["A", "A", "A", "", "", "", ""], d: [], m: [], p }] });

const TYPEN = [
  { id: "t-g25", name: "G25-Untersuchung", kategorie: "medizinisch", pflicht: true },
  { id: "t-sipo", name: "SiPo-Schein", kategorie: "schein" },
];
const DOKS = [
  { id: "med-bert-g25", mitarbeiterId: "bert-b", typId: "t-g25", ablaufAm: "2026-10-01" },
  { id: "frei-anna-sipo", mitarbeiterId: "anna-a", typId: "t-sipo", ablaufAm: "2027-03-01" },
];
const UUID = { bert: "a0000000-0000-4000-8000-0000000000b1", tmed: "c0000000-0000-4000-8000-0000000003e1",
  tfrei: "c0000000-0000-4000-8000-0000000003e2", dmed: "d0000000-0000-4000-8000-0000000003f1", dfrei: "d0000000-0000-4000-8000-0000000003f2" };
// deux comptes Mitarbeiter de plus : Bert (maId bert-b) et « Bert Brandt » SANS maId (mineur a)
const EXTRA = { bertma: "00000000-0000-4000-8000-000000063001", ohnemaid: "00000000-0000-4000-8000-000000063002" };

let db;
const q = async (t, p) => (await db.query(t, p)).rows;
const setzen = (k, v) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [k, JSON.stringify(v)]);
async function alsSub(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const teil = async (sub, key) => { const r = (await alsSub(sub, () => q("select public.app_state_eigen_lesen($1) r", [key])))[0].r;
  return r && r.value ? JSON.parse(r.value) : null; };

beforeAll(async () => {
  db = await basisAufbauen({ ohne: ROT ? DF_OHNE : [] });
  await setzen("app:stammdaten", { firma: "Josan", schreibrechte: {}, mitarbeiter: [
    { id: "anna-a", name: "Anna Arndt" }, { id: "bert-b", name: "Bert Brandt" }] });
  await setzen(VK, { dokumentTypen: TYPEN, maDokumente: DOKS });
  for (const [n, sub, maId] of [["bertma", EXTRA.bertma, "bert-b"], ["ohnemaid", EXTRA.ohnemaid, null]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [sub, `${n}@df3.test`]);
    await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', null, $3, 'Bert Brandt')",
      [sub, `${n}@df3.test`, maId]);
  }
  // la fiche « Bert Brandt » de la table : ma_von_name(profiles.name) la trouverait (le chemin d'avant)
  await db.exec("set session_replication_role = replica");
  await q("insert into public.mitarbeiter (id, name, source_key) values ($1, 'Bert Brandt', 'ma:bert-b')", [UUID.bert]);
  //  T4 (Ma-4) : comme le miroir, le type porte son id KV (source_key) et sa catégorie KV (daten) ; l'enum seul ne fait plus foi.
  await q(`insert into public.dokument_typen (id, name, kategorie, source_key, daten) values ($1, 'G25 (T3)', 'medizinisch', 'df3-g25', '{"kategorie":"medizinisch"}'),
    ($2, 'Erste Hilfe (T3)', 'sonstiges', 'df3-eh', '{"kategorie":"sonstiges"}')`, [UUID.tmed, UUID.tfrei]);
  await db.exec("set session_replication_role = origin");
}, 1800000);
afterAll(async () => { if (db) await db.close(); });

describe("tour 3 · B-1 l'audit de ma_dokumente dans event_log (typ_id, ablauf_am)", () => {
  beforeAll(async () => {
    // par le trigger trg_99_audit (audit_zeile), comme en prod : insert puis update de l'échéance
    await q("insert into public.ma_dokumente (id, mitarbeiter_id, typ_id, ablauf_am) values ($1, $3, $4, '2026-12-24'), ($2, $3, $5, '2026-12-24')",
      [UUID.dmed, UUID.dfrei, UUID.bert, UUID.tmed, UUID.tfrei]);
    await q("update public.ma_dokumente set ablauf_am = '2027-01-31' where id in ($1, $2)", [UUID.dmed, UUID.dfrei]);
  });
  const audit = (name) => als(db, name, async () => (await q("select ref_id::text r, payload::text p from public.event_log where tabelle = 'ma_dokumente'")));
  it("le décor : l'audit existe (4 lignes, typ_id et ablauf_am dedans) — lu par le master", async () => {
    const m = await audit("master");
    expect(m.filter((x) => x.r === UUID.dmed).length).toBe(2);
    expect(m.find((x) => x.r === UUID.dmed).p).toContain(UUID.tmed);
  });
  for (const name of ["teamleiter", "qm"]) {
    it(`${name} (verlauf.select, lecture directe) : la pièce ordinaire oui, la pièce médicale ni son type ni son échéance`, async () => {
      const l = await audit(name);
      expect(l.length, "il lit le journal (sinon le banc ne prouve rien)").toBeGreaterThan(0);
      expect(l.filter((x) => x.r === UUID.dfrei).length).toBe(2);
      expect(l.filter((x) => x.r === UUID.dmed || x.p.includes(UUID.tmed) || x.p.includes("2027-01-31") && x.p.includes(UUID.dmed))).toEqual([]);
    });
  }
  it("la Verwaltung (med_detail_erlaubt) : tout, si elle lit le journal", async () => {
    const v = await audit("verwaltung");
    if (v.length) expect(v.filter((x) => x.r === UUID.dmed).length).toBe(2);
  });
});

describe("tour 3 · B-2 le journal : ref objet, catégorie d'une pièce purgée, typId seul", () => {
  const LIGNES = {
    unklar: ["dokument_unklar", JSON.stringify({ dokumentId: "med-bert-g25", typId: "t-g25", mitarbeiterId: "bert-b" }), { grund: "Attest unleserlich (Diabetes)" }],
    geprueft: ["dokument_geprueft", JSON.stringify({ dokumentId: "med-bert-g25", typId: "t-g25", mitarbeiterId: "bert-b" }), null],
    purge: ["dokument_endgueltig_geloescht", "med-purged", { details: { mitarbeiterId: "bert-b", kategorie: "medizinisch" } }],
    // MU12 : la seule marque médicale est le typId (une pièce reclassée depuis — son id est connu non médical)
    nurTyp: ["dokument_erfasst", "frei-anna-sipo", { details: { mitarbeiterId: "anna-a", typId: "t-g25" } }],
    frei: ["dokument_geprueft", JSON.stringify({ dokumentId: "frei-anna-sipo", typId: "t-sipo", mitarbeiterId: "anna-a" }), null],
  };
  beforeAll(async () => {
    await db.exec("set session_replication_role = replica");
    for (const [k, [aktion, ref, extra]] of Object.entries(LIGNES))
      await q(`insert into public.event_log (am, typ, domaene, aktion, ref_text, payload, quelle_key)
        values (now(), 'verlauf', 'verwaltung', $1, $2, $3::jsonb, 'verlauf')`, [aktion, ref, JSON.stringify({ id: `t3-${k}`, ...(extra || {}) })]);
    await db.exec("set session_replication_role = origin");
  });
  const MED = ["t3-unklar", "t3-geprueft", "t3-purge", "t3-nurTyp"];
  const seite = (name) => als(db, name, async () => (await q("select id from public.verlauf_seite(null, now() - interval '1 day', null, null, null, null, 500)")).map((r) => String(r.id)));
  const direkt = (name) => als(db, name, async () => (await q("select payload ->> 'id' i from public.event_log where quelle_key = 'verlauf' and am > now() - interval '1 day'")).map((r) => r.i));
  it("verlauf_seite rend bien ces lignes au profil médical (le banc voit quelque chose)", async () => {
    const v = await als(db, "verwaltung", async () => (await q("select to_jsonb(v)::text p from public.verlauf_seite(null, now() - interval '1 day', null, null, null, null, 500) v")).map((r) => r.p).join(""));
    for (const m of [...MED, "t3-frei"]) expect(v, m).toContain(m);
  });
  for (const name of ["teamleiter", "qm", "lohn"]) {
    it(`${name} (verlauf_seite) : la ligne ordinaire oui ; ni ref objet, ni pièce purgée, ni typId médical, ni la note`, async () => {
      const t = await als(db, name, async () => (await q("select to_jsonb(v)::text p from public.verlauf_seite(null, now() - interval '1 day', null, null, null, null, 500) v")).map((r) => r.p).join(""));
      expect(t).toContain("t3-frei");
      for (const m of MED) expect(t, m).not.toContain(m);
      expect(t).not.toContain("Diabetes");
    });
  }
  for (const name of ["teamleiter", "qm"]) {
    it(`${name} (event_log direct) : même règle`, async () => {
      const l = await direkt(name);
      expect(l).toContain("t3-frei");
      for (const m of MED) expect(l, m).not.toContain(m);
    });
  }
  it("seite() n'est pas vide pour le TL (garde du banc)", async () => { expect((await seite("teamleiter")).length).toBeGreaterThan(0); });
});

describe("tour 3 · B-3 / M-1 les cloches d'une pièce : fail-closed", () => {
  const ID = { geloescht: "dokument-geloescht:med-bert-g25", unklar: "dok-pruefung:med-bert-g25",
    purge: "dok-ablauf:med-purged:2026-10-01:abgelaufen", kaputt: "dok-ablauf:", frei: "dok-pruefung:frei-anna-sipo",
    ablaufMa: "dok-ablauf-ma:med-bert-g25:2026-10-01:abgelaufen", anfMed: "dokument-angefordert:bert-b:t-g25",
    anfFrei: "dokument-angefordert:anna-a:t-sipo", sig: "sig-vertrag-anna" };
  beforeAll(async () => {
    const sub = (n) => KONTEN[n].sub;
    await db.exec("set session_replication_role = replica");
    const ein = (emp, an, typ, qid, text) => q(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id, absender_id)
      values ($1, $2, $3, 'wichtig', 'Dokument', $5, $4, $6)`, [emp, an, typ, qid, text, sub("verwaltung")]);
    await ein(EXTRA.bertma, "ma:bert-b", "dokument_geloescht", ID.geloescht, "G25-Untersuchung · durch Verwaltung");
    await ein(EXTRA.bertma, "ma:bert-b", "dokument_unklar", ID.unklar, "Attest unleserlich (Diabetes)");
    await ein(sub("verwaltung"), "dispo:verwaltung", "dokument_ablauf", ID.purge, "Bert Brandt · G25-Untersuchung — seit 2026-10-01 abgelaufen");
    await ein(sub("verwaltung"), "dispo:verwaltung", "dokument_ablauf", ID.kaputt, "Bert Brandt · G25-Untersuchung");
    await ein(EXTRA.bertma, "ma:bert-b", "dokument_ablauf", ID.ablaufMa, "G25-Untersuchung — abgelaufen seit 01.10.2026");
    await ein(KONTEN.ma.sub, "ma:anna-a", "dokument_unklar", ID.frei, "SiPo-Schein : Stempel fehlt");
    await ein(EXTRA.bertma, "ma:bert-b", "dokument_angefordert", ID.anfMed, "Bitte in der Personalakte hochladen");
    await ein(KONTEN.ma.sub, "ma:anna-a", "dokument_angefordert", ID.anfFrei, "Bitte in der Personalakte hochladen");
    // une cloche « dokument_* » qui n'est pas une pièce de Verwaltung (signature d'un contrat) : jamais touchée
    await ein(sub("verwaltung"), "dispo:verwaltung", "dokument_unterschrieben", ID.sig, "Vertrag unterschrieben");
    await db.exec("set session_replication_role = origin");
  });
  const BERT = [ID.geloescht, ID.unklar, ID.purge, ID.kaputt, ID.ablaufMa, ID.anfMed];
  const lesen = (fn) => fn(async () => (await q("select quelle_id, text from public.glocke_meldungen(null)")));
  it("la Verwaltung lit toutes ces cloches (le banc voit quelque chose)", async () => {
    const v = (await lesen((f) => als(db, "verwaltung", f))).map((r) => r.quelle_id);
    for (const x of [...BERT, ID.frei, ID.anfFrei, ID.sig]) expect(v, x).toContain(x);
  });
  for (const name of ["ma", ...NICHT_MED]) {
    it(`${name} : aucune cloche de la pièce médicale de Bert, ni purgée, ni illisible`, async () => {
      const l = await lesen((f) => als(db, name, f));
      for (const x of BERT) expect(l.map((r) => r.quelle_id), x).not.toContain(x);
      expect(l.map((r) => r.text).join(" ")).not.toMatch(/G25|Diabetes/);
    });
  }
  it("un profil non médical lit encore la demande d'un type ordinaire et la cloche d'une signature (rien n'est fermé à tort)", async () => {
    for (const name of ["teamleiter", "lohn"]) {
      const l = (await lesen((f) => als(db, name, f))).map((r) => r.quelle_id);
      expect(l, name).toContain(ID.anfFrei);
      expect(l, name).toContain(ID.sig);
    }
  });
  it("la MA anna lit la cloche de SA pièce ordinaire (rien n'est fermé à tort)", async () => {
    const l = (await lesen((f) => als(db, "ma", f))).map((r) => r.quelle_id);
    expect(l).toContain(ID.frei);
  });
  it("Bert (le porteur) lit les siennes", async () => {
    const l = (await lesen((f) => alsSub(EXTRA.bertma, f))).map((r) => r.quelle_id);
    for (const x of [ID.geloescht, ID.unklar, ID.ablaufMa, ID.anfMed]) expect(l, x).toContain(x);
  });
  it("glocke_zurueckziehen : Lohn ne retire pas la cloche d'une pièce purgée (il ne la voit pas)", async () => {
    const n = await als(db, "lohn", async () => (await q("select public.glocke_zurueckziehen($1::text[]) n", [[ID.purge, ID.kaputt]]))[0].n);
    expect(n).toBe(0);
  });
});

describe("tour 3 · M-2 state:notifv2 : aucune cloche d'une pièce n'y est posée", () => {
  it("le serveur la retire de toute écriture ; le reste est gardé tel quel", async () => {
    await setzen("state:notifv2", [
      { id: "dok-ablauf:med-bert-g25:2026-10-01:abgelaufen", typ: "dokument_ablauf", text: "Bert · G25" },
      { id: "dokument-geloescht:med-bert-g25", typ: "dokument_geloescht", text: "G25" },
      { id: "dok-pruefung:frei-anna-sipo", typ: "dokument_unklar", text: "SiPo" },
      { id: "dokument-angefordert:bert-b:t-g25", typ: "dokument_angefordert", text: "hochladen" },
      { id: "dokument-angefordert:anna-a:t-sipo", typ: "dokument_angefordert", text: "hochladen" },
      { id: "sig-1", typ: "dokument_unterschrieben", text: "Vertrag" },
      { id: "nx-1", typ: "info", text: "Dokumentation der Baustelle" }]);
    const v = JSON.parse((await q("select value from public.app_state where key = 'state:notifv2'"))[0].value);
    expect(v.map((x) => x.id)).toEqual(["dokument-angefordert:anna-a:t-sipo", "sig-1", "nx-1"]);
  });
  it("le navigateur ne l'envoie pas (notifications/repository.js, sende)", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/notifications/repository.js"), "utf8");
    expect(src).toContain('if (/^dokument_(ablauf|geloescht|unklar|ungueltig|wiederhergestellt)$/.test(String(neu.typ || "")) || /^(dok-ablauf-ma|dok-ablauf|dok-pruefung|dokument-geloescht):|^dokument-zurueck-/.test(String(neu.id || ""))) return neu;');
  });
});

describe("tour 3 · a une MA sans maId ne résout plus par le nom de son profil", () => {
  beforeAll(async () => {
    await setzen("state:verf", { "bert-b": { mo: "frei" }, "anna-a": { mo: "x" } });
    await setzen("state:qualis", [{ maId: "bert-b", q: "SIPO" }, { maId: "anna-a", q: "HIB" }]);
  });
  it("« Bert Brandt » sans maId : ni verf, ni qualis ; ses ids sont vides", async () => {
    expect(await teil(EXTRA.ohnemaid, "state:verf")).toEqual({});
    expect(await teil(EXTRA.ohnemaid, "state:qualis")).toEqual([]);
    expect((await alsSub(EXTRA.ohnemaid, () => q("select public.app_state_eigene_ids() i")))[0].i).toEqual([]);
  });
  it("Bert avec sa maId : les siens (le contrôle)", async () => {
    expect(await teil(EXTRA.bertma, "state:verf")).toEqual({ "bert-b": { mo: "frei" } });
    expect(await teil(EXTRA.bertma, "state:qualis")).toEqual([{ maId: "bert-b", q: "SIPO" }]);
  });
});

describe("tour 3 · b l'entrée ist sans maId dans SA cellule (maId) : livrée quelle que soit la semaine", () => {
  beforeAll(async () => {
    await setzen(`plan:week:${W_ALT}`, woche(W_ALT, -12, [zeile({ 1: zelle("Bert Brandt", "bert-b") }), zeile({ 2: zelle("Bert Brandt", "") })]));
    await setzen(`plan:week:${W_JETZT}`, woche(W_JETZT, 0, [zeile({ 1: zelle("Bert Brandt", "") })]));
    await setzen("plan:index", [W_ALT, W_JETZT]);
    await setzen("state:ist", {
      [`${W_ALT}_0_1_0`]: { von: "07:00", st: "bestaetigt" },      // sa cellule (maId bert-b), août : le salaire contesté
      [`${W_ALT}_0_2_1`]: { von: "07:00", st: "bestaetigt" },      // une cellule au seul nom, hors de la fenêtre : non
      [`${W_JETZT}_0_1_0`]: { von: "07:00", st: "offen" },         // au seul nom, dans la fenêtre : oui (repli)
    });
  });
  it("Bert : sa semaine ancienne par la maId de la cellule, la semaine courante par le nom ; pas la cellule au nom hors fenêtre", async () => {
    expect(Object.keys(await teil(EXTRA.bertma, "state:ist")).sort()).toEqual([`${W_ALT}_0_1_0`, `${W_JETZT}_0_1_0`].sort());
  });
  it("« Bert Brandt » sans maId : rien (a)", async () => {
    expect(await teil(EXTRA.ohnemaid, "state:ist")).toEqual({});
  });
});

describe("tour 3 · c la fenêtre de planbar_medizinisch, horloge fixée", () => {
  const fenster = async (tag) => (await q("select lower(public.planbar_medizinisch_fenster($1::date))::text a, (upper(public.planbar_medizinisch_fenster($1::date)) - 1)::text b", [tag]))[0];
  it("le 06.11.2026 : J − 45 (22.09) est plus loin que le 1er du mois précédent ; J − 46 est dehors (MU02)", async () => {
    expect(await fenster("2026-11-06")).toEqual({ a: "2026-09-22", b: "2027-01-07" });
  });
  it("le 20.11.2026 : le 1er du mois précédent (01.10) est plus loin que J − 45 (06.10) — c'est lui la borne (MU16)", async () => {
    expect(await fenster("2026-11-20")).toEqual({ a: "2026-10-01", b: "2027-01-21" });
  });
  it("le 15.01.2027 : par-dessus le changement d'année", async () => {
    expect(await fenster("2027-01-15")).toEqual({ a: "2026-12-01", b: "2027-03-18" });
  });
});

describe("tour 3 · M-3 une greffe dont le motif manque fait échouer la migration", () => {
  it("verlauf_zu_refs sans « where l.quelle_key = 'verlauf' » : le rejeu de B2 lève P0001", async () => {
    const def = (await q("select pg_get_functiondef('public.verlauf_zu_refs(text[], integer)'::regprocedure) d"))[0].d;
    const ohne = def.replaceAll(" and not public.verlauf_med_verdeckt(l.aktion, l.ref_text, l.payload)", "")
      .replaceAll("where l.quelle_key = 'verlauf'", "where l.quelle_key in ('verlauf')");
    await db.exec(ohne);
    let fehler = null;
    try { await db.exec(fs.readFileSync(B2_DATEI, "utf8")); } catch (e) { fehler = e; }
    expect(fehler && (fehler.code || ""), String(fehler && fehler.message)).toBe("P0001");
    await db.exec(def);   // le monde revient tel quel
  });
});
