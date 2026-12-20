// ============================================================
//  OF-2 « LN per E-Mail » (M12, 03.12.2026) — 20261203001200_ln_mail.sql.
//  ① règle d'or au serveur : ln_mail_lns ne dit « freigegeben » que pour la dernière Freigabe de LA version, ni
//    retirée, ni abgelehnt/archiviert, ni dépassée par une version plus récente ; ln_mail_versand_beginnen refuse
//    22023 tout LN non freigegeben ou un PDF qui n'est pas celui de la Freigabe.
//  ② idempotence : même (projet, période, contenu) = même envoi ; une version de LN ne part qu'une fois (23505) ;
//    renvoi « erneut » seulement avec motif.
//  ③ RLS : lecture lnb/chefin/master ; écriture des réglages chefin/master ET clé AN ; historique (qui, quand).
//  ④ clé AUS : 55000 et tic « aus ».
//  Monde = toutes les migrations + seed + droits de PRODUCTION (droits-fuites/_basis.js). DONNÉES INVENTÉES, adresses
//  @example.com.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, DROLES, KONTEN } from "../../../../__tests__/droits-fuites/_basis.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function probe(fn) { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } }
async function kode(wer, fn) {
  await db.exec("savepoint of2");
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  let r;
  try { r = await fn(); await db.exec("reset role"); }
  catch (e) { await db.exec("rollback to savepoint of2"); await db.exec("reset role"); r = e.code || String(e.message || e); }
  await db.query("select set_config('request.jwt.claims', '', false)");
  return r;
}
async function fehler(fn) { await db.exec("savepoint f"); try { await fn(); await db.exec("release savepoint f"); return "ok"; } catch (e) { await db.exec("rollback to savepoint f"); return e.code; } }
const schalter = (an) => q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object('ln:mail_ms_1203', $1::text))
  on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || jsonb_build_object('ln:mail_ms_1203', $1::text)`, [an ? "an" : "aus"]);

const fg = (version, datei) => ({ art: "freigabe", am: "2026-12-08T10:00:00Z", von: "lnb-x", version, nachher: { dateiId: datei } });
const DOKS = [
  { id: "d1", vorlage: "LNW-INFRAGO", version: 1, anr: "A1", zeitraum: { von: "2026-12-07" }, lnNummer: "F-2026-0001", zustand: "gesendet", entscheidungen: [fg(1, "dokp-1")] },
  { id: "d2", vorlage: "LNW-INFRAGO", version: 1, anr: "A1", zeitraum: { von: "2026-12-08" }, zustand: "Entwurf", entscheidungen: [] },
  { id: "d3", vorlage: "LNW-INFRAGO", version: 1, anr: "A1", zeitraum: { von: "2026-12-09" }, entscheidungen: [fg(1, "dokp-3"), { art: "freigabe_zurueckgenommen", am: "2026-12-08T11:00:00Z", von: "x", version: 1 }] },
  { id: "d4", wurzel: "w4", vorlage: "LNW-INFRAGO", version: 1, anr: "A1", zeitraum: { von: "2026-12-10" }, entscheidungen: [fg(1, "dokp-4")] },
  { id: "d5", wurzel: "w4", vorlage: "LNW-INFRAGO", version: 2, anr: "A1", zeitraum: { von: "2026-12-10" }, entscheidungen: [] },
  { id: "d6", vorlage: "LNW-INFRAGO", version: 1, anr: "A1", zeitraum: { von: "2026-12-11" }, zustand: "archiviert", entscheidungen: [fg(1, "dokp-6")] },
  { id: "d7", vorlage: "LNW-INFRAGO", version: 2, anr: "A1", zeitraum: { von: "2026-12-12" }, entscheidungen: [fg(1, "dokp-7a")] },
  { id: "d8", vorlage: "LNW-PAPIER", version: 1, anr: "A1", zeitraum: { von: "2026-12-12" }, entscheidungen: [fg(1, "dokp-8")] },
  { id: "d9", vorlage: "LNW-INFRAGO", version: 1, anr: "A1", zeitraum: { von: "2026-12-30" }, entscheidungen: [fg(1, "dokp-9")] },
];
const beginnen = (inhalt, lns, art = "termin", grund = null) => q(
  "select public.ln_mail_versand_beginnen('p1', '2026-W50', '2026-12-07', '2026-12-13', $1, $2, $3, 'z1@example.com', 2, $4::jsonb) r",
  [inhalt, art, grund, JSON.stringify(lns)]).then((r) => r[0].r);
const D1 = { dok_id: "d1", version: 1, nummer: "F-2026-0001", datei_id: "dokp-1" };

beforeAll(async () => {
  db = await basisAufbauen();
  // la pose sème le droit neuf (basisAufbauen remet les droits de PRODUCTION d'avant ce lot) : on rejoue le semis
  await q(`insert into public.role_permissions (rolle, permission) values ('ln_manager', 'sonder.ln_mail_senden'),
    ('geschaeftsfuehrung', 'sonder.ln_mail_senden'), ('administrator', 'sonder.ln_mail_senden') on conflict do nothing`);
  // le décor (supabaseTischrechte) donne TOUT à authenticated sur toutes les tables, après les migrations ; la prod
  // garde les droits de la migration : on rejoue SES lignes revoke/grant (extraites du fichier, pas recopiées)
  const mig = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261203001200_ln_mail.sql"), "utf8");
  const droits = mig.slice(mig.indexOf("revoke all on public.ln_mail_absender"), mig.indexOf("do $pol$"));
  expect(droits).toMatch(/grant insert \(adresse/);
  await db.exec(droits);
  await q("insert into public.app_state (key, value, version) values ('state:dokumente', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(DOKS)]);
}, 180000);
afterAll(async () => { if (db) await db.close(); });

describe("① règle d'or au serveur", () => {
  it("ln_mail_lns : seuls d1 (Freigabe de sa version, dernier état) est freigegeben ; papier et hors période absents", async () => {
    const r = await q("select dok_id, version, nummer, freigegeben, datei_id from public.ln_mail_lns('2026-12-07', '2026-12-13') order by dok_id");
    expect(r.map((x) => x.dok_id)).toEqual(["d1", "d2", "d3", "d4", "d5", "d6", "d7"]);
    expect(r.filter((x) => x.freigegeben).map((x) => x.dok_id)).toEqual(["d1"]);
    expect(r.find((x) => x.dok_id === "d1")).toMatchObject({ nummer: "F-2026-0001", datei_id: "dokp-1", version: 1 });
  });
  it("ln_mail_lns et les RPC du service sont fermées à authenticated (42501)", async () => {
    for (const d of ["master", "lnb"]) {
      expect(await probe(() => kode(d, () => q("select * from public.ln_mail_lns('2026-12-07', '2026-12-13')")))).toBe("42501");
      expect(await probe(() => kode(d, () => q("select public.ln_mail_versand_beginnen('p1','k','2026-12-07','2026-12-13','i','manuell',null,'a@example.com',1,'[]')")))).toBe("42501");
    }
  });
  it("clé AUS : 55000 ; tic « aus »", async () => {
    await probe(async () => {
      await schalter(false);
      expect(await fehler(() => beginnen("p1|x|d1:1", [D1]))).toBe("55000");
      expect((await q("select public.ln_mail_ticken() t"))[0].t).toBe("aus");
    });
  });
  it("clé AN : un LN non freigegeben (d2, d3 retiré, d4 dépassé, d6 archiviert, d7 Freigabe d'une autre version) → 22023", async () => {
    await probe(async () => {
      await schalter(true);
      for (const [id, datei, v] of [["d2", "x", 1], ["d3", "dokp-3", 1], ["d4", "dokp-4", 1], ["d6", "dokp-6", 1], ["d7", "dokp-7a", 2]]) {
        expect(await fehler(() => beginnen(`p1|W50|${id}`, [{ dok_id: id, version: v, datei_id: datei }]))).toBe("22023");
      }
      // un freigegeben mêlé à un non-freigegeben : tout est refusé
      expect(await fehler(() => beginnen("p1|W50|mix", [D1, { dok_id: "d2", version: 1, datei_id: "x" }]))).toBe("22023");
      // le bon LN avec un AUTRE PDF que celui de la Freigabe
      expect(await fehler(() => beginnen("p1|W50|d1b", [{ ...D1, datei_id: "dokp-autre" }]))).toBe("22023");
      expect((await q("select count(*)::int n from public.ln_mail_versand"))[0].n).toBe(0);
    });
  });
  it("tic sous AN sans adresse → url_fehlt (aucun appel)", async () => {
    await probe(async () => { await schalter(true); expect((await q("select public.ln_mail_ticken() t"))[0].t).toBe("url_fehlt"); });
  });
});

describe("② idempotence", () => {
  it("même contenu = même envoi ; la même version d'un LN dans un autre contenu = 23505 ; renvoi motivé seulement", async () => {
    await probe(async () => {
      await schalter(true);
      const a = await beginnen("p1|2026-W50|d1:1", [D1]);
      expect(a.neu).toBe(true);
      const b = await beginnen("p1|2026-W50|d1:1", [D1]);
      expect(b).toMatchObject({ id: a.id, neu: false, status: "laeuft" });
      expect(await fehler(() => beginnen("p1|2026-W50|d1:1,dx", [D1]))).toBe("23505");
      expect(await fehler(() => beginnen("p1|erneut|1", [D1], "erneut", null))).toBe("23514");
      const e = await beginnen("p1|erneut|1", [D1], "erneut", "Kunde bittet um erneute Zusendung");
      expect(e.neu).toBe(true);
      // échec puis reprise : le même envoi repasse « laeuft », versuche + 1
      await q("select public.ln_mail_versand_ergebnis($1, false, null, null, null, '503:ServiceUnavailable')", [a.id]);
      const c = await beginnen("p1|2026-W50|d1:1", [D1]);
      expect(c).toMatchObject({ id: a.id, neu: true, wieder: true });
      await q("select public.ln_mail_versand_ergebnis($1, true, 'm1', '<i1@example.com>', 'conv-1', null)", [a.id]);
      expect((await q("select status, versuche, conversation_id from public.ln_mail_versand where id = $1", [a.id]))[0])
        .toEqual({ status: "gesendet", versuche: 2, conversation_id: "conv-1" });
      expect((await beginnen("p1|2026-W50|d1:1", [D1])).neu).toBe(false);
    });
  });
});

describe("③ RLS et historique", () => {
  const LESER = ["chefin", "lnb", "master"];
  it("lecture : lnb, chefin, master voient les réglages ; les autres rien", async () => {
    const out = {};
    for (const d of DROLES) out[d] = await probe(() => kode(d, async () => (await q("select count(*)::int n from public.ln_mail_einstellungen")).length && (await q("select count(*)::int n from public.ln_mail_einstellungen"))[0].n));
    expect(Object.keys(out).filter((d) => out[d] === 1).sort()).toEqual(LESER);
    expect(Object.keys(out).filter((d) => out[d] !== 1 && out[d] !== 0)).toEqual([]);
  });
  it("écriture sous AN : chefin/master seulement (42501 pour lnb et les autres) ; sous AUS : personne", async () => {
    const ins = (adr) => () => q("insert into public.ln_mail_absender (adresse) values ($1) returning id", [adr]);
    await probe(async () => {
      await schalter(true);
      const out = {};
      for (const d of DROLES) out[d] = await kode(d, async () => (await ins(`${d}@example.com`)()).length);
      expect(Object.keys(out).filter((d) => out[d] === 1).sort()).toEqual(["chefin", "master"]);
      expect(Object.keys(out).filter((d) => out[d] !== 1).every((d) => out[d] === "42501")).toBe(true);
    });
    await probe(async () => {
      await schalter(false);
      expect(await kode("master", ins("m@example.com"))).toBe("42501");
    });
  });
  it("adresse hors forme → 23514 ; Testmail non modifiable par le client (42501 de colonne)", async () => {
    await probe(async () => {
      await schalter(true);
      expect(await kode("chefin", () => q("insert into public.ln_mail_absender (adresse) values ('pas une adresse')"))).toBe("23514");
      expect(await kode("chefin", () => q("update public.ln_mail_einstellungen set an = array['Gross@Example.com'] where projekt_key = '*'"))).toBe("23514");
      await kode("chefin", () => q("insert into public.ln_mail_absender (adresse) values ('z1@example.com')"));
      expect(await kode("chefin", () => q("update public.ln_mail_absender set testmail_status = 'ok'"))).toBe("42501");
    });
  });
  it("historique : chaque changement de réglage note qui et quand, avant et après", async () => {
    await probe(async () => {
      await schalter(true);
      await kode("master", () => q("update public.ln_mail_einstellungen set an = array['ln@example.com'], plan = '{\"uhrzeit\":\"07:30\"}' where projekt_key = '*'"));
      const v = await q("select tabelle, schluessel, von, vorher->'an' a0, nachher->'an' a1 from public.ln_mail_einstellungen_verlauf order by id desc limit 1");
      expect(v[0]).toEqual({ tabelle: "einstellungen", schluessel: "*", von: KONTEN.master.sub, a0: [], a1: ["ln@example.com"] });
      expect(await kode("lnb", () => q("select count(*)::int n from public.ln_mail_einstellungen_verlauf"))).toEqual([{ n: 1 }]);
      expect(await kode("lohn", () => q("select count(*)::int n from public.ln_mail_einstellungen_verlauf"))).toEqual([{ n: 0 }]);
    });
  });
});

describe("④ retours : rien d'automatique au-delà de la proposition", () => {
  it("ablegen (service) = proposition ou « zuordnen » ; une pièce n'est lue qu'une fois ; erledigen = droit + clé", async () => {
    await probe(async () => {
      await schalter(true);
      const id = (await q("select public.ln_mail_eingang_ablegen('z1@example.com', 'g1', 'F-2026-0001.pdf', 'JVBERi0=', null, array['F-2026-0001'], 'd1', 'dateiname', now()) r"))[0].r;
      const leer = (await q("select public.ln_mail_eingang_ablegen('z1@example.com', 'g2', 'scan.pdf', 'JVBERi0=', null, '{}', null, null, now()) r"))[0].r;
      const doppelt = (await q("select public.ln_mail_eingang_ablegen('z1@example.com', 'g1', 'F-2026-0001.pdf', 'JVBERi0=', null, '{}', 'd1', 'dateiname', now()) r"))[0].r;
      expect(doppelt).toBeNull();
      expect((await q("select id, status from public.ln_mail_eingang order by id")).map((x) => x.status)).toEqual(["vorschlag", "zuordnen"]);
      expect(await kode("einsatzleiter", () => q("select public.ln_mail_eingang_erledigen($1, 'bestaetigt', 'd1')", [id]))).toBe("42501");
      expect(await kode("lnb", () => q("select public.ln_mail_eingang_erledigen($1, 'bestaetigt', null)", [leer]))).toBe("22023");
      expect(Array.isArray(await kode("lnb", () => q("select public.ln_mail_eingang_erledigen($1, 'bestaetigt', 'd1')", [id])))).toBe(true);
      expect(await kode("lnb", () => q("select public.ln_mail_eingang_erledigen($1, 'verworfen')", [id]))).toBe("P0002");
      expect((await q("select status, erledigt_von from public.ln_mail_eingang where id = $1", [id]))[0]).toEqual({ status: "bestaetigt", erledigt_von: KONTEN.lnb.sub });
      await schalter(false);
      expect(await kode("lnb", () => q("select public.ln_mail_eingang_erledigen($1, 'verworfen')", [leer]))).toBe("55000");
    });
  });
});

describe("⑤ suite M3 03.12 : cloches du LN-Management, périodes manquées", () => {
  it("cloche : à dispo:lnb (lnb + master), dédupliquée, mise à jour sans résurrection, retirée ; AUS = rien ; service seul", async () => {
    await probe(async () => {
      await schalter(true);
      const senden = (text) => q("select public.ln_mail_glocke('fehlt', 'p1:2026-W50', 'LN noch nicht freigegeben', $1, '{}') n", [text]).then((r) => r[0].n);
      const n1 = await senden("2 LN der KW 50");
      const empf = await q("select p.drole from public.notifications n join public.profiles p on p.id = n.empfaenger_id where n.quelle_id = 'ln-mail:fehlt:p1:2026-W50' order by 1");
      expect(empf.map((x) => x.drole)).toEqual(["lnb", "master"]);
      expect(n1).toBe(2);
      expect(await senden("2 LN der KW 50")).toBe(0);
      expect(await senden("1 LN der KW 50")).toBe(2);
      expect((await q("select public.ln_mail_glocke_zurueck('fehlt', 'p1:2026-W50') n"))[0].n).toBe(2);
      expect(await senden("1 LN der KW 50 (neu)")).toBe(0);
      expect((await q("select count(*)::int n from public.notifications where quelle_id like 'ln-mail:%' and typ = 'ln_mail_fehlt'"))[0].n).toBe(2);
      expect(await fehler(() => q("select public.ln_mail_glocke('anders', 'x', 't', 't', '{}')"))).toBe("22023");
      await schalter(false);
      expect((await q("select public.ln_mail_glocke('fehler', '9', 't', 't', '{}') n"))[0].n).toBe(0);
      expect(await kode("master", () => q("select public.ln_mail_glocke('fehler', '9', 't', 't', '{}')"))).toBe("42501");
    });
  });
  it("périodes : null → posée ; verpasst → nachgeholt seulement ; lecture lnb, fermée aux autres", async () => {
    await probe(async () => {
      const m = (per, art) => q("select public.ln_mail_termin_markieren('p1', $1, $2) a", [per, art]).then((r) => r[0].a);
      expect(await m("2026-W48", "verpasst")).toBeNull();
      expect(await m("2026-W48", "gelaufen")).toBe("verpasst");
      expect(await m("2026-W48", "nachgeholt")).toBe("verpasst");
      expect(await m("2026-W48", "verpasst")).toBe("nachgeholt");
      expect(await m("2026-W50", "gelaufen")).toBeNull();
      expect((await q("select periode_schluessel, art from public.ln_mail_termin_lauf order by 1"))).toEqual([
        { periode_schluessel: "2026-W48", art: "nachgeholt" }, { periode_schluessel: "2026-W50", art: "gelaufen" }]);
      expect(await kode("lnb", () => q("select count(*)::int n from public.ln_mail_termin_lauf"))).toEqual([{ n: 2 }]);
      expect(await kode("einsatzleiter", () => q("select count(*)::int n from public.ln_mail_termin_lauf"))).toEqual([{ n: 0 }]);
      expect(await kode("master", () => q("select public.ln_mail_termin_markieren('p1', 'x', 'gelaufen')"))).toBe("42501");
    });
  });
  it("ln_mail_lns rend le projet posé sur le LN (OF-1) quand il existe", async () => {
    await probe(async () => {
      await q("update public.app_state set value = $1 where key = 'state:dokumente'", [JSON.stringify([{ ...DOKS[0], lnProjekt: "p1" }])]);
      expect((await q("select dok_id, projekt from public.ln_mail_lns('2026-12-07', '2026-12-13')"))).toEqual([{ dok_id: "d1", projekt: "p1" }]);
    });
  });
});

describe("⑥ revue de sécurité M3 (3515ecb02a)", () => {
  it("n°3 : chaque envoi reçoit sa marque josan-ln-v<id> ; une reprise rend la boîte, la marque et l'internetMessageId du 1er essai", async () => {
    await probe(async () => {
      await schalter(true);
      const h = "a".repeat(64);
      const a = (await q(`select public.ln_mail_versand_beginnen('p1', '2026-W50', '2026-12-07', '2026-12-13', 'p1|W50|d1:1', 'termin', null,
        'z1@example.com', 1, $1::jsonb, null, array[$2, 'pas-un-hash']) r`, [JSON.stringify([D1]), h]))[0].r;
      expect(a).toMatchObject({ neu: true, marke: `josan-ln-v${a.id}` });
      expect((await q("select marke, empfaenger_hash from public.ln_mail_versand where id = $1", [a.id]))[0]).toEqual({ marke: `josan-ln-v${a.id}`, empfaenger_hash: [h] });
      await q("select public.ln_mail_versand_ergebnis($1, false, null, null, null, '0')", [a.id]);
      const b = (await q(`select public.ln_mail_versand_beginnen('p1', '2026-W50', '2026-12-07', '2026-12-13', 'p1|W50|d1:1', 'termin', null,
        'z2@example.com', 1, $1::jsonb) r`, [JSON.stringify([D1])]))[0].r;
      expect(b).toMatchObject({ id: a.id, wieder: true, absender: "z1@example.com", marke: `josan-ln-v${a.id}` });
    });
  });
  it("n°3 : ids relus plus tard, posés une seule fois, seulement sur un envoi « gesendet »", async () => {
    await probe(async () => {
      await schalter(true);
      const a = await beginnen("p1|W50|ids", [D1]);
      await q("select public.ln_mail_versand_ids_setzen($1, 'm', '<i@example.com>', 'c1')", [a.id]);
      expect((await q("select conversation_id from public.ln_mail_versand where id = $1", [a.id]))[0].conversation_id).toBeNull();
      await q("select public.ln_mail_versand_ergebnis($1, true, null, null, null, null)", [a.id]);
      await q("select public.ln_mail_versand_ids_setzen($1, 'm', '<i@example.com>', 'c1')", [a.id]);
      await q("select public.ln_mail_versand_ids_setzen($1, 'm2', '<j@example.com>', 'c2')", [a.id]);
      expect((await q("select conversation_id, internet_message_id from public.ln_mail_versand where id = $1", [a.id]))[0]).toEqual({ conversation_id: "c1", internet_message_id: "<i@example.com>" });
    });
  });
  it("n°4 : « laeuft » depuis plus de 15 min → « fehler / zeitueberschreitung » (ids rendus) ; récent : inchangé", async () => {
    await probe(async () => {
      await schalter(true);
      const alt = await beginnen("p1|W50|alt", [D1]);
      await q("update public.ln_mail_versand set aktualisiert_am = now() - interval '16 minutes' where id = $1", [alt.id]);
      const r = await q("select public.ln_mail_haengende_aufraeumen() id");
      expect(r.map((x) => Number(x.id))).toEqual([Number(alt.id)]);
      expect((await q("select status, fehler from public.ln_mail_versand where id = $1", [alt.id]))[0]).toEqual({ status: "fehler", fehler: "zeitueberschreitung" });
      expect(await q("select public.ln_mail_haengende_aufraeumen() id")).toEqual([]);
    });
  });
  it("n°5 : re-vérification juste avant l'envoi — Freigabe retirée entre-temps → false + « fehler / nicht_mehr_freigegeben »", async () => {
    await probe(async () => {
      await schalter(true);
      const a = await beginnen("p1|W50|pruef", [D1]);
      expect((await q("select public.ln_mail_freigabe_pruefen($1) ok", [a.id]))[0].ok).toBe(true);
      const zurueck = DOKS.map((d) => (d.id === "d1" ? { ...d, entscheidungen: [...d.entscheidungen, { art: "freigabe_zurueckgenommen", am: "2026-12-09T08:00:00Z", von: "x", version: 1 }] } : d));
      await q("update public.app_state set value = $1 where key = 'state:dokumente'", [JSON.stringify(zurueck)]);
      expect((await q("select public.ln_mail_freigabe_pruefen($1) ok", [a.id]))[0].ok).toBe(false);
      expect((await q("select status, fehler from public.ln_mail_versand where id = $1", [a.id]))[0]).toEqual({ status: "fehler", fehler: "nicht_mehr_freigegeben" });
      await schalter(false);
      expect((await q("select public.ln_mail_freigabe_pruefen($1) ok", [a.id]))[0].ok).toBe(false);
    });
  });
  it("n°2 : curseur PAR boîte, qui ne recule jamais ; service seul", async () => {
    await probe(async () => {
      const c = (p, t) => q("select public.ln_mail_eingang_seit($1, $2) s", [p, t]).then((r) => r[0].s);
      expect(await c("z1@example.com", null)).toBeNull();
      await c("Z1@example.com", "2026-12-08T10:00:00Z");
      await c("z2@example.com", "2026-12-01T10:00:00Z");
      await c("z1@example.com", "2026-12-05T10:00:00Z");
      expect(new Date(await c("z1@example.com", null)).toISOString()).toBe("2026-12-08T10:00:00.000Z");
      expect(new Date(await c("z2@example.com", null)).toISOString()).toBe("2026-12-01T10:00:00.000Z");
      expect(await kode("master", () => q("select public.ln_mail_eingang_seit('z1@example.com', null)"))).toBe("42501");
    });
  });
  it("n°7 : « Absender unbekannt » est une marque sur la proposition, sans blocage", async () => {
    await probe(async () => {
      await schalter(true);
      await q("select public.ln_mail_eingang_ablegen('z1@example.com', 'g7', 'F-2026-0001.pdf', 'JVBERi0=', null, '{}', 'd1', 'dateiname', now(), true)");
      expect((await q("select status, absender_unbekannt from public.ln_mail_eingang where graph_id = 'g7'"))[0]).toEqual({ status: "vorschlag", absender_unbekannt: true });
    });
  });
  it("n°8 : ln_mail_lns rend aussi la variante figée du LN", async () => {
    await probe(async () => {
      await q("update public.app_state set value = $1 where key = 'state:dokumente'", [JSON.stringify([{ ...DOKS[0], lnProjekt: "p1", variante: "infrago_buero" }])]);
      expect(await q("select projekt, variante from public.ln_mail_lns('2026-12-07', '2026-12-13')")).toEqual([{ projekt: "p1", variante: "infrago_buero" }]);
    });
  });
});
