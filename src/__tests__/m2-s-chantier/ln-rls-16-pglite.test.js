// ============================================================
//  M2.s-chantier (11.11.2026) — domaine « ln » : les policies des tables
//  leistungsnachweise / ln_* / rechnung* / sakra_kanal_* × 16 rôles.
//  Des lignes inventées posées hors session (semis), puis ce que CHAQUE rôle
//  lit et écrit par la porte REST (rôle authenticated, RLS active).
//  Banc de CONSTAT : faute = constat (chiffres nus) + `it.fails` (comportement juste).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, KONTEN, DROLES } from "../droits-fuites/_basis.js";

const ALLE = [...DROLES, "ma"];
let db;
const o = {};
const q = async (s, p) => (await db.query(s, p)).rows;
const w = async (s, p) => Object.values((await q(s, p))[0])[0];
const setzen = (k, v) => q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [k, JSON.stringify(v)]);

/** Ce que voit `rolle` : nombre de lignes de `tabelle`. */
const sieht = (rolle, tabelle) => als(db, rolle, async () => (await q(`select count(*)::int c from public.${tabelle}`))[0].c);
/** Une ligne par rôle, dans l'ordre de ALLE. */
async function zeile(tabelle) { const out = []; for (const r of ALLE) out.push(await sieht(r, tabelle)); return out; }
/** Un geste d'écriture dans une transaction ANNULÉE : "ok:<lignes>" ou le SQLSTATE. */
async function geste(rolle, sql, p) {
  return als(db, rolle, async () => {
    await db.exec("begin");
    try { const r = await db.query(sql, p); return "ok:" + (r.affectedRows ?? 0); } catch (e) { return e.code; } finally { await db.exec("rollback"); }
  });
}
/** RETOURNÉS (M1.ba-02, 12.11, périmètre M1 13:19Z) : ln-09/09bis corrigés en prod par
 *  20261111421800 (S-CHANTIER-18) derrière read_from["sakra:schreiben_fest"] = "an" ; ln-10 par
 *  20261111421300 (S-CHANTIER-03) derrière read_from["chantier:spiegel_fest"] = "an" ; STANDARD AUS.
 *  Le banc garde les interrupteurs de prod (les CONSTAT = aujourd'hui) ; ces it allument le leur le
 *  temps de la mesure. ROUGES sans la migration, VERTS avec. */
async function mitSchalter(schluessel, fn) {
  await db.query(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, 'an'))
                  on conflict (key) do update set value = public.app_config.value || excluded.value`, [schluessel]);
  try { return await fn(); } finally { await db.query("update public.app_config set value = value - $1::text where key = 'read_from'", [schluessel]); }
}
// profils par droit (droits de PRODUCTION, supabase/baseline/rollenrechte-produktion.json)
const LN_SELECT = ["master", "chefin", "teamleiter", "statistiker", "lnb", "qm"];
const LN_BEARBEITEN = ["master", "lnb"];
const KANAL = ["master", "chefin", "teamleiter", "lnb", "qm"];
const je = (liste, n, ma = 0) => ALLE.map((r) => (r === "ma" ? ma : liste.includes(r) ? n : 0));

beforeAll(async () => {
  db = await basisAufbauen();
  o.MA1 = await w("insert into public.mitarbeiter (source_key, name) values ('anna-a','Anna Arndt') returning id");
  o.MA2 = await w("insert into public.mitarbeiter (source_key, name) values ('bert-b','Bert Brandt') returning id");
  await q("update public.profiles set mitarbeiter_uuid = $1 where id = $2", [o.MA1, KONTEN.ma.sub]);
  await setzen("app:stammdaten", { firma: "J", mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "bert-b", name: "Bert Brandt" }] });
  o.B1 = await w("insert into public.baustellen (name) values ('BS A') returning id");
  o.B2 = await w("insert into public.baustellen (name) values ('BS B') returning id");
  const sch = (b, d, k) => w("insert into public.schichten (baustelle_id, datum, source_key) values ($1,$2,$3) returning id", [b, d, k]);
  o.S1 = await sch(o.B1, "2026-10-19", "plan:KW43:b0:t0");
  o.S2 = await sch(o.B1, "2026-10-20", "plan:KW43:b0:t1");
  o.S3 = await sch(o.B2, "2026-10-20", "plan:KW43:b1:t1");
  const ln = (s, b, ma, st) => w("insert into public.leistungsnachweise (schicht_id, baustelle_id, sakra_mitarbeiter_id, status) values ($1,$2,$3,$4) returning id", [s, b, ma, st]);
  o.L1 = await ln(o.S1, o.B1, o.MA1, "eingereicht");   // Anna (le compte « ma »)
  o.L2 = await ln(o.S2, o.B1, o.MA2, "angefordert");   // Bert
  o.L3 = await ln(o.S3, o.B2, o.MA2, "eingereicht");   // Bert
  for (const [l, b, s] of [[o.L1, o.B1, o.S1], [o.L2, o.B1, o.S2], [o.L3, o.B2, o.S3]]) {
    await q("insert into public.ln_baustellen (ln_id, baustelle_id, typ) values ($1,$2,'manuell')", [l, b]);
    await q("insert into public.ln_schichten (ln_id, schicht_id) values ($1,$2)", [l, s]);
    await q("insert into public.ln_dateien (ln_id, dateiname, datei_key) values ($1,'x.pdf','f-x')", [l]);
    await q("insert into public.ln_ablehnungen (ln_id, note) values ($1,'unleserlich')", [l]);
    await q("insert into public.ln_entscheidungen (ln_id, art) values ($1,'abgelehnt')", [l]);
  }
  o.A1 = await w("insert into public.ln_anfragen (kasten_key, baustelle_text) values ('KW43|0|box','BS A') returning id");   // adressée à Anna
  o.A2 = await w("insert into public.ln_anfragen (kasten_key, baustelle_text) values ('KW43|1|box','BS B') returning id");   // adressée à Bert
  await q("insert into public.ln_anfrage_empfaenger (anfrage_id, mitarbeiter_id, name) values ($1,$2,'Anna Arndt'),($3,$4,'Bert Brandt')", [o.A1, o.MA1, o.A2, o.MA2]);
  await q("insert into public.ln_anfrage_mahnungen (anfrage_id, rang) values ($1,1),($2,1)", [o.A1, o.A2]);
  o.K1 = await w("insert into public.ln_klaerungen (week_tag, block_index, tag_index, frage) values ('KW43',0,0,'Frage intern?') returning id");
  await q("insert into public.ln_klaerung_dateien (klaerung_id, dateiname, datei_key) values ($1,'k.pdf','f-k')", [o.K1]);
  await q("insert into public.ln_zeitraum_freigaben (week_tag, block_index) values ('KW43',0)");
  await q("insert into public.ln_postfach_abschluesse (id, kw, jahr, woche, am) values ('kwa:1','2026-KW43',2026,43,now())");
  o.R1 = await w("insert into public.rechnungen (nummer, betrag, quelle) values ('R-1', 1234.5, 'manuell') returning id");
  await q("insert into public.rechnung_zuordnungen (rechnung_id, baustelle_id, typ) values ($1,$2,'manuell')", [o.R1, o.B1]);
  o.I1 = await w("insert into public.rechnung_register_importe (stand) values (now()) returning id");
  await q("insert into public.rechnung_register_zeilen (import_id, nummer) values ($1,'R-1')", [o.I1]);
  await q("insert into public.rechnung_handzuordnungen (nummer, baustelle_name) values ('R-1','BS A')");
  o.N1 = await w("insert into public.sakra_kanal_nachrichten (text, von_name) values ('AN-BERT-PRIVAT','Rita') returning id");
  o.N2 = await w("insert into public.sakra_kanal_nachrichten (text, von_name) values ('AN-ALLE','Rita') returning id");
  await q("insert into public.sakra_kanal_empfaenger (nachricht_id, mitarbeiter_id, name) values ($1,$2,'Bert Brandt')", [o.N1, o.MA2]);
  await q("insert into public.sakra_kanal_dateien (nachricht_id, dateiname, datei_key) values ($1,'abmahnung.pdf','f-a')", [o.N1]);
  await q("insert into public.sakra_kanal_lesungen (nachricht_id, leser_key) values ($1,'bert-b')", [o.N1]);
  // les clés KV existent (comme en production), et leurs miroirs en lignes portent une entrée d'un AUTRE
  await setzen("state:ln", { "KW43|0|1": { st: "hochgeladen", wer: "Bert Brandt", fileId: "f-bert" } });
  await setzen("state:lnanfragen", [{ id: "a-1", key: "KW43|1|box", titel: "ANFRAGE-FREMD", empfaenger: [{ id: "bert-b", name: "Bert Brandt" }], status: "offen" }]);
  await setzen("state:rechnungzuordnung", { "KW43|0": { nr: "R-1", betrag: 9999, bestaetigt: true } });
  await db.exec(`delete from public.ln_kv_nachweise; delete from public.ln_kv_anfragen; delete from public.rechnung_kv_eintraege;
    insert into public.ln_kv_nachweise (quelle, teil, eintrag_id, daten) values ('state:ln','','KW43|0|1','{"st":"hochgeladen","wer":"Bert Brandt"}');
    insert into public.ln_kv_anfragen (quelle, teil, eintrag_id, daten) values ('state:lnanfragen','','a-1','{"titel":"ANFRAGE-FREMD"}');
    insert into public.rechnung_kv_eintraege (quelle, teil, eintrag_id, daten) values ('state:rechnungzuordnung','','KW43|0','{"nr":"R-1","betrag":9999}');`);
}, 120000);
afterAll(async () => { if (db) await db.close(); });

describe("lecture × 16 rôles (ordre : 15 profils Dispo, puis ma)", () => {
  it("JUSTE : les tables du LN ne se lisent qu'avec ln.select ; le Mitarbeiter n'y voit que SON LN (1 sur 3) et ce qui en dépend", async () => {
    for (const t of ["leistungsnachweise", "ln_ablehnungen", "ln_baustellen", "ln_dateien", "ln_entscheidungen", "ln_schichten"]) {
      expect(await zeile(t), t).toEqual(je(LN_SELECT, 3, 1));
    }
    expect(await zeile("ln_anfrage_empfaenger")).toEqual(je(LN_SELECT, 2, 1));
    expect(await zeile("ln_zeitraum_freigaben")).toEqual(je(LN_SELECT, 1, 0));
  });
  it("JUSTE : Rechnungen, Zuordnungen, Register, Handzuordnungen — ln.select seulement, jamais le Mitarbeiter", async () => {
    for (const t of ["rechnungen", "rechnung_zuordnungen", "rechnung_handzuordnungen"]) {
      expect(await zeile(t), t).toEqual(je(LN_SELECT, 1, 0));
    }
    // n°1001 (22.11) : baseline = export prod du 22.11 (+71/−4 vs 03.11) ; [lohn, rechnung.register.import] fait partie des +71.
    // La policy *_schreiben du registre est « for all » (20260912160000:943-954) : qui porte rechnung.register.import LIT
    // aussi le registre, sans ln.select. ÉCART code↔prod signalé (non corrigé ici) : le rôle lohn lit le registre en prod.
    for (const t of ["rechnung_register_importe", "rechnung_register_zeilen"]) {
      expect(await zeile(t), t).toEqual(je([...LN_SELECT, "lohn"], 1, 0));
    }
  });
  it("JUSTE : les Klärungen — ln.select ou ln.klaerung.antworten (Einsatzleitung en plus), jamais le Mitarbeiter", async () => {
    const mit = [...LN_SELECT, "einsatzleiter"];
    expect(await zeile("ln_klaerungen")).toEqual(je(mit, 1, 0));
    expect(await zeile("ln_klaerung_dateien")).toEqual(je(mit, 1, 0));
  });
  it("JUSTE : les miroirs en lignes suivent la clé KV (app_state_lesbar) — 15 profils Dispo, pas le Mitarbeiter (décision n°19 : lecture Dispo inchangée)", async () => {
    expect(await zeile("ln_kv_nachweise")).toEqual(je(DROLES, 1, 0));
    expect(await zeile("ln_kv_anfragen")).toEqual(je(DROLES, 1, 0));
    expect(await zeile("rechnung_kv_eintraege")).toEqual(je(DROLES, 1, 0));
  });
  it("JUSTE : le canal Sakra côté bureau — ln.kanal.select (5 profils) ; les destinataires nommés : 0 pour le Mitarbeiter non nommé", async () => {
    expect((await zeile("sakra_kanal_nachrichten")).slice(0, 15)).toEqual(je(KANAL, 2).slice(0, 15));
    expect(await zeile("sakra_kanal_empfaenger")).toEqual(je(KANAL, 1, 0));
  });

  it("CONSTAT (déjà couvert par 20261111111000_lot_l_rls_namensfang_sakra_kanal_ln_mahnungen.sql) : le Mitarbeiter lit 2 relances sur 2 et le message adressé à un autre, avec sa pièce", async () => {
    expect(await sieht("ma", "ln_anfrage_mahnungen")).toBe(2);
    expect(await als(db, "ma", async () => (await q("select text from public.sakra_kanal_nachrichten order by text")).map((r) => r.text))).toEqual(["AN-ALLE", "AN-BERT-PRIVAT"]);
    expect(await sieht("ma", "sakra_kanal_dateien")).toBe(1);
  });

  it("CONSTAT ln-07 : ln_anfragen — le Mitarbeiter destinataire voit 0 demande (il lit pourtant sa ligne de destinataire : 1)", async () => {
    expect(await sieht("ma", "ln_anfragen")).toBe(0);
    expect(await sieht("ma", "ln_anfrage_empfaenger")).toBe(1);
    const pol = await w("select qual from pg_policies where schemaname = 'public' and tablename = 'ln_anfragen' and policyname = 'ln_anfragen_select'");
    expect(pol).toContain("e.anfrage_id = e.id");   // la sous-requête compare la table des destinataires à elle-même
  });
  // RETOURNÉ (M1.ba-02, 12.11) : décision du propriétaire (M2 13:48Z) ; correctif 20261112418560 derrière
  // read_from["chantier:ln_anfrage_empfaenger"] = "an" (STANDARD AUS). ROUGE sans la migration, VERT avec.
  it("S-CHANTIER ln-07 : le Mitarbeiter destinataire lit SA demande de LN (1), pas celle d'un autre (chantier:ln_anfrage_empfaenger = an, 418560)", async () => {
    expect(await mitSchalter("chantier:ln_anfrage_empfaenger", () => sieht("ma", "ln_anfragen"))).toBe(1);
  });
});

describe("écriture × 16 rôles", () => {
  it("JUSTE : sans policy d'écriture, personne n'écrit en direct leistungsnachweise, ln_ablehnungen, ln_baustellen, ln_schichten, rechnung_zuordnungen ni les miroirs KV", async () => {
    const ins = {
      leistungsnachweise: ["insert into public.leistungsnachweise (baustelle_id, status) values ($1,'akzeptiert')", [o.B1]],
      ln_ablehnungen: ["insert into public.ln_ablehnungen (ln_id, note) values ($1,'x')", [o.L1]],
      ln_baustellen: ["insert into public.ln_baustellen (ln_id, baustelle_id, typ) values ($1,$2,'manuell')", [o.L1, o.B2]],
      ln_schichten: ["insert into public.ln_schichten (ln_id, schicht_id) values ($1,$2)", [o.L1, o.S3]],
      rechnung_zuordnungen: ["insert into public.rechnung_zuordnungen (rechnung_id, baustelle_id, typ) values ($1,$2,'manuell')", [o.R1, o.B2]],
      ln_kv_nachweise: ["insert into public.ln_kv_nachweise (quelle, teil, eintrag_id, daten) values ('state:ln','','zz','{}')", []],
      rechnung_kv_eintraege: ["insert into public.rechnung_kv_eintraege (quelle, teil, eintrag_id, daten) values ('state:rechnungzuordnung','','zz','{}')", []],
    };
    for (const [t, [sql, p]] of Object.entries(ins)) {
      for (const r of ALLE) {
        expect(await geste(r, sql, p), `${t} insert ${r}`).toBe("42501");
        expect(await geste(r, `delete from public.${t}`), `${t} delete ${r}`).toBe("ok:0");
      }
    }
  });
  it("JUSTE : ln_anfragen, ln_dateien, ln_entscheidungen, ln_zeitraum_freigaben, rechnung_handzuordnungen — écriture par ln.bearbeiten seul (master, lnb)", async () => {
    const tafel = { ln_anfragen: 2, ln_anfrage_empfaenger: 2, ln_anfrage_mahnungen: 2, ln_dateien: 3, ln_entscheidungen: 3, ln_klaerung_dateien: 1, ln_zeitraum_freigaben: 1, rechnung_handzuordnungen: 1, sakra_kanal_empfaenger: 1, sakra_kanal_dateien: 1 };
    for (const [t, n] of Object.entries(tafel)) {
      for (const r of ALLE) {
        expect(await geste(r, `delete from public.${t}`), `${t} ${r}`).toBe("ok:" + (LN_BEARBEITEN.includes(r) ? n : 0));
      }
    }
    for (const r of ALLE) {
      expect(await geste(r, "insert into public.rechnungen (nummer, quelle) values ('R-9','manuell')"), "rechnung manuell " + r).toBe(LN_BEARBEITEN.includes(r) ? "ok:1" : "42501");
      expect(await geste(r, "insert into public.rechnungen (nummer, quelle) values ('R-8','import')"), "rechnung import " + r).toBe("42501");
    }
  });
  // n°1001 (22.11) : [lohn, rechnung.register.import] fait partie des +71 de l'export prod du 22.11 (03.11 : master, chefin, lnb).
  it("JUSTE : le registre des Rechnungen — rechnung.register.import (master, chefin, lnb ; lohn depuis la prod du 22.11)", async () => {
    for (const r of ALLE) {
      expect(await geste(r, "insert into public.rechnung_register_zeilen (import_id, nummer) values ($1,'R-77')", [o.I1]), r)
        .toBe(["master", "chefin", "lnb", "lohn"].includes(r) ? "ok:1" : "42501");
    }
  });

  const UMSCHREIBEN = "update public.ln_klaerungen set frage = 'UMGESCHRIEBEN', status = 'abgeschlossen', entscheidung = 'erledigt' where id = $1";
  it("SOUPÇON ln-08 (constat, pas une faute prouvée) : l'Einsatzleitung réécrit la QUESTION d'une Klärung et la CLÔT — en table (ln.klaerung.antworten) comme en KV (elle porte schreiben.ln en production) ; roles.js ln.standard ne la compte pas", async () => {
    expect(await geste("einsatzleiter", UMSCHREIBEN, [o.K1])).toBe("ok:1");
    const wer = await q("select rolle::text r from public.role_permissions where permission = 'schreiben.ln' order by 1");
    expect(wer.map((x) => x.r)).toEqual(["administrator", "einsatzleiter", "geschaeftsfuehrung", "ln_manager"]);
    // même geste par le KV : la clé entière passe pour l'Einsatzleitung
    const kl = [{ id: "kl-1", ref: { weekTag: "KW43", bi: 0, tag: 0 }, status: "offen", frage: "Frage intern?", von: "Rita" }];
    await setzen("state:lnklaerung", kl);
    const kv = await als(db, "einsatzleiter", async () => {
      await db.exec("begin");
      try {
        await db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:lnklaerung'",
          [JSON.stringify([{ ...kl[0], frage: "UMGESCHRIEBEN", status: "abgeschlossen" }])]);
        return (await db.query("select value from public.app_state where key = 'state:lnklaerung'")).rows[0].value;
      } catch (e) { return e.code; } finally { await db.exec("rollback"); }
    });
    expect(kv).toContain("UMGESCHRIEBEN");
  });

  const SPOOF = "insert into public.sakra_kanal_nachrichten (text, von_name, von_rolle, gepinnt, autor_id) values ('Alle sofort ins Büro','Geschäftsführung','master', true, $1)";
  it("CONSTAT ln-09 : sakra_kanal_nachrichten — le Mitarbeiter insère un message ÉPINGLÉ signé « master » (ok) ; épingler est pourtant réservé à ln.bearbeiten (policy _pinnen)", async () => {
    expect(await geste("ma", SPOOF, [KONTEN.ma.sub])).toBe("ok:1");
    expect(await geste("ma", "update public.sakra_kanal_nachrichten set gepinnt = true where id = $1", [o.N2])).toBe("ok:0");
  });
  it("S-CHANTIER ln-09 : un Mitarbeiter ne poste pas un message épinglé au nom d'un autre rôle (sakra:schreiben_fest = an, 421800)", async () => {
    expect(await mitSchalter("sakra:schreiben_fest", () => geste("ma", SPOOF, [KONTEN.ma.sub]))).toBe("42501");
  });
  it("CONSTAT ln-09bis : sakra_kanal_lesungen — un profil SANS lecture du canal (material) pose un « lu » sur un message qu'il ne voit pas", async () => {
    expect(await sieht("material", "sakra_kanal_nachrichten")).toBe(0);
    expect(await geste("material", "insert into public.sakra_kanal_lesungen (nachricht_id, leser_key, leser_id) values ($1,'material', $2)", [o.N1, KONTEN.material.sub])).toBe("ok:1");
  });
  it("S-CHANTIER ln-09bis : on ne marque « lu » qu'un message que l'on peut lire (sakra:schreiben_fest = an, 421800)", async () => {
    expect(await mitSchalter("sakra:schreiben_fest", () => geste("material", "insert into public.sakra_kanal_lesungen (nachricht_id, leser_key, leser_id) values ($1,'material', $2)", [o.N1, KONTEN.material.sub]))).toBe("42501");
  });

  it("CONSTAT ln-10 : ln_postfach_abschluesse — 10 profils (dateien.write) effacent la clôture d'une semaine ; parmi eux material, qui n'écrit PAS la clé KV state:ln_postfach", async () => {
    const wer = [];
    for (const r of ALLE) if ((await geste(r, "delete from public.ln_postfach_abschluesse")) === "ok:1") wer.push(r);
    expect(wer).toEqual(["master", "chefin", "teamleiter", "einsatzleiter", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb"]);
    const kv = await als(db, "material", async () => (await q("select public.app_state_schreibbar('state:ln_postfach') s"))[0].s);
    expect(kv).toBe(false);
  });
  it("S-CHANTIER ln-10 : la table suit la clé KV — material n'efface pas une clôture de semaine du LN-Postfach (chantier:spiegel_fest = an, 421300)", async () => {
    expect(await mitSchalter("chantier:spiegel_fest", () => geste("material", "delete from public.ln_postfach_abschluesse"))).toBe("ok:0");
  });
});
