// ============================================================
//  08.11.2026 · B.k5 · lot ma-heute-srv — la relance du Tankbeleg menée par le SERVEUR
//  (migration 20261108250500_waechter_ks_beleg_mahnung.sql), PGlite, toutes les migrations.
//  DONNÉES INVENTÉES.
//   ① PARITÉ : pour le même magasin state:fuelreq et la même heure, la règle du serveur
//     (_ks_beleg_mahnungen_soll) rend EXACTEMENT ce que rend le navigateur
//     (kraftstoff/logic.js#tankbelegMahnungen sur le modèle du Leitstand) : ids,
//     destinataires, titres, textes, ziel ; la priorité « normal » devient « info »
//   ② les cas qui se taisent : Beleg déposé, 0 €, Belegverlust, fehlendes Geld,
//     Rückzahlung ouverte, Schicht à venir, moins de 3 jours, sans transaktion,
//     Beleg supprimé = absent — MUTANT KS_MUTANT=1 (Belegverlust ignoré) : ② tombe
//   ③ mener : les cloches arrivent chez le MA (ma:<maId>) et, à 14 jours, chez
//     Kraftstoff ; rejouer n'écrit rien ; le Beleg arrivé RETIRE sa cloche
//     (zurueckgezogen_am), sans DELETE — MUTANT KS_MUTANT=2 (retrait ôté) : ③ tombe
//   ④ le tick : inerte tant que la famille n'est pas « uebernommen » ; le CHECK
//     élargi accepte ks-beleg-mahnung SEULE (les uk-* lèvent 23514, aucune famille sans
//     meneur) ; une fois uebernommen (la passation), le tick mène la famille —
//     MUTANT KS_MUTANT=3 (CHECK ôté) : ④ tombe
//   ⑤ personne n'exécute ① ② ; le tick reste fermé à tous
//   ⑥ (C.rel-trig luud) LES BORNES, « jetzt » fixe, contre le JS : 3 j pile → étage 3 ;
//     3 j moins 1 min → rien ; 7 j pile → 7 ; 14 j pile → 14 (+ Kraftstoff) ; et un
//     envoi qui franchit minuit à Berlin (2 j 22 h sur trois dates) → rien (la règle
//     compte en ms, pas en jours de calendrier) — tue R3 (> au lieu de >=) et R6
//     (jours de calendrier)
//   ⑦ (C.rel-trig luud) LE RETRAIT NE TOUCHE QUE SA FAMILLE : une cloche vivante
//     d'un autre typ (même préfixe), une tankbeleg_mahnung d'un autre préfixe, et la
//     ks-beleg-mahnung encore due d'un AUTRE salarié restent intactes après le
//     meneur — tue R4 (retrait sans filtre typ ni préfixe)
//   ⑧ (C.rel-trig R8) un destinataire RETIRÉ de glocke_empfaenger (désactivé) voit
//     sa ligne retirée, l'autre destinataire de la même relance la garde — tue R8
//     (retrait par quelle seule, comme le navigateur)
//  Le monde s'arrête à SA migration (20261108250500) : 20261108250800 élargit
//  ensuite le CHECK à uk-bedarf (son propre banc, uk-bedarf-server-pglite).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { vi as viHorloge, afterAll as apresTout } from "vitest";
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées (2026–2028) ;
//  sans horloge tenue il rougit au rejeu daté (29.02.2028, 00:30 Berlin l'été). Mêmes assertions, à date fixe.
viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] });
apresTout(() => { viHorloge.useRealTimers(); });
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { tankbelegMahnungen } from "../../modules/kraftstoff/logic.js";

const MA = "00000000-0000-4000-8000-0000000b5001";
const KF = "00000000-0000-4000-8000-0000000b5002";
const BERT = "00000000-0000-4000-8000-0000000b5003";
const JETZT = new Date();
const vor = (tage, std = 0) => new Date(JETZT.getTime() - tage * 86400000 - std * 3600000).toISOString();
const morgen = (() => { const d = new Date(JETZT.getTime() + 2 * 86400000); return d.toISOString().slice(0, 10); })();
// Le magasin : une demande par cas.
const S = {
  anfragen: [
    { id: "a3", maId: "m-1", name: "Anna Muster", status: "angenommen", betragFreigegeben: 40 },          // 4 j, sans Beleg → étage 3
    { id: "a7", maId: "m-1", name: "Anna Muster", status: "angenommen", betragFreigegeben: 40 },          // 8 j, Beleg « fehlt » → étage 7
    { id: "a14", maId: "m-1", name: "Anna Muster", status: "angenommen", betragFreigegeben: 40 },         // 15 j → étage 14 + Kraftstoff
    { id: "a-ok", maId: "m-1", name: "Anna Muster", status: "angenommen", betragFreigegeben: 40 },        // Beleg déposé
    { id: "a-null", maId: "m-1", name: "Anna Muster", status: "angenommen", betragFreigegeben: 0 },       // 0 €
    { id: "a-verlust", maId: "m-1", name: "Anna Muster", status: "angenommen", betragFreigegeben: 40, belegVerlust: true },
    { id: "a-geld", maId: "m-1", name: "Anna Muster", status: "angenommen", betragFreigegeben: 40, fehlendesGeld: "2026-11-01" },
    { id: "a-rz", maId: "m-1", name: "Anna Muster", status: "angenommen", betragFreigegeben: 40 },        // Rückzahlung offen
    { id: "a-spaeter", maId: "m-1", name: "Anna Muster", status: "angenommen", betragFreigegeben: 40, schichtInfo: { datum: morgen } },
    { id: "a-frisch", maId: "m-1", name: "Anna Muster", status: "angenommen", betragFreigegeben: 40 },     // 1 j
    { id: "a-ohne-tx", maId: "m-1", name: "Anna Muster", status: "eingereicht" },
    { id: "a-weg", maId: "m-1", name: "Anna Muster", status: "angenommen", betragFreigegeben: 40 },        // Beleg supprimé = absent, 9 j
    { id: "a-datum", maId: "m-1", name: "Anna Muster", status: "angenommen", betragFreigegeben: 40, schichtInfo: { datum: "01.11.26" } },   // date courte, passée, 5 j
  ],
  transaktionen: [
    { id: "t3", anfrageId: "a3", betrag: 40, gesendetAm: vor(4) },
    { id: "t7", anfrageId: "a7", betrag: 40, gesendetAm: vor(8) },
    { id: "t14", anfrageId: "a14", betrag: 40, gesendetAm: vor(15) },
    { id: "t-ok", anfrageId: "a-ok", betrag: 40, gesendetAm: vor(10) },
    { id: "t-null", anfrageId: "a-null", betrag: 0, gesendetAm: vor(10) },
    { id: "t-verlust", anfrageId: "a-verlust", betrag: 40, gesendetAm: vor(10) },
    { id: "t-geld", anfrageId: "a-geld", betrag: 40, gesendetAm: vor(10) },
    { id: "t-rz", anfrageId: "a-rz", betrag: 40, gesendetAm: vor(10) },
    { id: "t-spaeter", anfrageId: "a-spaeter", betrag: 40, gesendetAm: vor(10) },
    { id: "t-frisch", anfrageId: "a-frisch", betrag: 40, gesendetAm: vor(1) },
    { id: "t-weg", anfrageId: "a-weg", betrag: 40, gesendetAm: vor(9) },
    { id: "t-datum", anfrageId: "a-datum", betrag: 40, gesendetAm: vor(5) },
  ],
  belege: [
    { id: "b7", transaktionId: "t7", status: "fehlt", createdAt: vor(8) },
    { id: "b-ok", transaktionId: "t-ok", status: "eingereicht", createdAt: vor(2) },
    { id: "b-weg", transaktionId: "t-weg", status: "eingereicht", createdAt: vor(3), geloescht: true, deletedAt: vor(1) },
  ],
  rueckzahlungen: [{ id: "r1", anfrageId: "a-rz", status: "offen" }],
  bewegungen: [], chats: [], lohnabzuege: [], konten: {}, verbrauchRegeln: {},
};
// Le modèle de lecture du Leitstand (repository.js#leitstand), tel quel.
const leitstand = (s) => {
  const txVon = new Map(s.transaktionen.map((t) => [t.anfrageId, t]));
  const belegVon = new Map(s.belege.filter((b) => !b.geloescht).map((b) => [b.transaktionId, b]));
  const rz = (id) => { const l = s.rueckzahlungen.filter((r) => r.anfrageId === id); return l.some((r) => r.status === "offen") ? "offen" : l.some((r) => r.status === "erledigt") ? "erledigt" : null; };
  return s.anfragen.map((a) => { const transaktion = txVon.get(a.id) || null; return { ...a, transaktion, beleg: transaktion ? belegVon.get(transaktion.id) || null : null, rueckzahlungStatus: rz(a.id) }; });
};
const PRIO = { normal: "info", wichtig: "wichtig", kritisch: "kritisch" };
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setzen = async (s) => q("insert into public.app_state (key, value, version) values ('state:fuelreq', $1, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [JSON.stringify(s)]);
const glocken = async () => q("select empfaenger_id, an, quelle_id, prioritaet::text p, titel, text, ziel, zurueckgezogen_am, created_at from public.notifications where typ = 'tankbeleg_mahnung' order by quelle_id, empfaenger_id");

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (f.split("_")[0] <= "20261108250500") await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'anna@ks.test'), ($2, 'kf@ks.test')", [MA, KF]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values ($1, 'anna@ks.test', 'mitarbeiter', 'm-1', 'Anna Muster', true)", [MA]);
  await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'kf@ks.test', 'disposition', 'kraftstoff', 'Karl Kraft', true)", [KF]);
  await q("insert into auth.users (id, email) values ($1, 'bert@ks.test')", [BERT]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values ($1, 'bert@ks.test', 'mitarbeiter', 'm-2', 'Bert Beispiel', true)", [BERT]);
  await setzen(S);
  const mutant = async (fn, alt, neu) => {
    const src = (await q(`select pg_get_functiondef('${fn}'::regprocedure) d`))[0].d;
    const n = src.replace(alt, neu); if (n === src) throw new Error("Mutant : motif introuvable " + fn); await db.exec(n);
  };
  if (process.env.KS_MUTANT === "1") await mutant("public._ks_beleg_mahnungen_soll(jsonb,timestamptz)", "unnest(array['belegVerlust', 'fehlendesGeld'])", "unnest(array['fehlendesGeld'])");
  if (process.env.KS_MUTANT === "2") await mutant("public.ks_beleg_mahnungen_fuehren()", "set zurueckgezogen_am = now()", "set zurueckgezogen_am = n.zurueckgezogen_am");
  // les mutants de C.rel-trig (luud), rejoués ici pour prouver qu'ils meurent
  if (process.env.KS_MUTANT === "R3") await mutant("public._ks_beleg_mahnungen_soll(jsonb,timestamptz)", ">= 3", "> 3");
  if (process.env.KS_MUTANT === "R4") await mutant("public.ks_beleg_mahnungen_fuehren()", "where n.typ = 'tankbeleg_mahnung'\n     and n.quelle_id like 'ks-beleg-mahnung:%'\n     and n.zurueckgezogen_am is null", "where n.zurueckgezogen_am is null");
  if (process.env.KS_MUTANT === "R6") await mutant("public._ks_beleg_mahnungen_soll(jsonb,timestamptz)", "floor(extract(epoch from (p_jetzt - v_ab)) / 86400)::int", "((p_jetzt at time zone 'Europe/Berlin')::date - (v_ab at time zone 'Europe/Berlin')::date)");
  if (process.env.KS_MUTANT === "R8") await mutant("public.ks_beleg_mahnungen_fuehren()", "s.empfaenger = n.empfaenger_id and s.quelle = n.quelle_id", "s.quelle = n.quelle_id");
  if (process.env.KS_MUTANT === "3") await q("alter table public.waechter_uhr drop constraint waechter_uhr_nur_gefuehrte");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("ks-beleg-mahnung · le serveur mène la relance du Tankbeleg", () => {
  it("① parité avec le navigateur", async () => {
    const js = tankbelegMahnungen(leitstand(S), JETZT).meldungen
      .map((m) => ({ an: m.an, quelle: m.id, prio: PRIO[m.prioritaet], titel: m.titel, text: m.text, ziel: m.ziel }))
      .sort((x, y) => x.quelle.localeCompare(y.quelle));
    const sql = (await q("select o_an an, o_quelle quelle, o_prio prio, o_titel titel, o_text text, o_ziel ziel from public._ks_beleg_mahnungen_soll($1::jsonb, $2::timestamptz) order by o_quelle", [JSON.stringify(S), JETZT.toISOString()]));
    expect(js.length, "le navigateur relance").toBeGreaterThan(3);
    expect(sql).toEqual(js);
  });

  it("② ceux qui se taisent", async () => {
    const ids = (await q("select o_quelle from public._ks_beleg_mahnungen_soll($1::jsonb, $2::timestamptz)", [JSON.stringify(S), JETZT.toISOString()])).map((r) => r.o_quelle);
    expect(ids.sort()).toEqual(["ks-beleg-mahnung:a14:14", "ks-beleg-mahnung:a14:14:kf", "ks-beleg-mahnung:a3:3", "ks-beleg-mahnung:a-datum:3", "ks-beleg-mahnung:a-weg:7", "ks-beleg-mahnung:b7:7"].sort());
    for (const still of ["a-ok", "a-null", "a-verlust", "a-geld", "a-rz", "a-spaeter", "a-frisch", "a-ohne-tx", "b-ok", "b-weg"])
      expect(ids.some((i) => i.startsWith("ks-beleg-mahnung:" + still + ":")), still).toBe(false);
  });

  it("③ mener : poser, rejouer sans rien écrire, retirer quand le Beleg arrive", async () => {
    expect((await q("select public.ks_beleg_mahnungen_fuehren() r"))[0].r).toEqual({ gesetzt: 6, zurueckgezogen: 0 });
    const g = await glocken();
    expect(g.filter((x) => x.empfaenger_id === MA).map((x) => x.quelle_id).sort()).toEqual(["ks-beleg-mahnung:a14:14", "ks-beleg-mahnung:a3:3", "ks-beleg-mahnung:a-datum:3", "ks-beleg-mahnung:a-weg:7", "ks-beleg-mahnung:b7:7"].sort());
    expect(g.filter((x) => x.empfaenger_id === KF).map((x) => x.quelle_id)).toEqual(["ks-beleg-mahnung:a14:14:kf"]);
    expect(g.find((x) => x.quelle_id === "ks-beleg-mahnung:a14:14:kf")).toMatchObject({ an: "dispo:kraftstoff", p: "wichtig", ziel: { view: "fuel" } });
    expect((await q("select public.ks_beleg_mahnungen_fuehren() r"))[0].r).toEqual({ gesetzt: 0, zurueckgezogen: 0 });
    expect((await glocken()).map((x) => String(x.created_at))).toEqual(g.map((x) => String(x.created_at)));
    // le Beleg de a3 arrive : sa relance part
    await setzen({ ...S, belege: [...S.belege, { id: "b3", transaktionId: "t3", status: "eingereicht", createdAt: vor(0, 1) }] });
    expect((await q("select public.ks_beleg_mahnungen_fuehren() r"))[0].r).toEqual({ gesetzt: 0, zurueckgezogen: 1 });
    const a3 = (await glocken()).find((x) => x.quelle_id === "ks-beleg-mahnung:a3:3");
    expect(a3.zurueckgezogen_am, "retirée, jamais supprimée").not.toBeNull();
    expect((await q("select count(*)::int n from public.notifications where typ = 'tankbeleg_mahnung'"))[0].n).toBe(6);
  });

  it("④ le tick : inerte sans passation, mène la famille après", async () => {
    await setzen(S);
    await q("update public.notifications set zurueckgezogen_am = now() where typ = 'tankbeleg_mahnung'");
    await q("update public.waechter_uhr set aktiv = true where id = 1");
    await q("select public.waechter_uhr_ticken()");
    expect((await q("select letzte_zahlen z from public.waechter_uhr"))[0].z).not.toHaveProperty("ks_beleg_mahnung");
    expect((await glocken()).every((x) => x.zurueckgezogen_am !== null), "rien de remis").toBe(true);
    // le CHECK : ks-beleg-mahnung seule ; une famille sans meneur est refusée
    expect((await q("select count(*)::int n from pg_constraint where conname = 'waechter_uhr_nichts_uebernommen'"))[0].n).toBe(0);
    for (const f of ["uk-bedarf", "uk-leerstand", "uk-freigabe"]) {
      let c = "ok"; try { await q(`update public.waechter_uhr set uebernommen = array['${f}'] where id = 1`); } catch (e) { c = e.code; }
      expect(c, f).toBe("23514");
    }
    let c2 = "ok"; try { await q("update public.waechter_uhr set uebernommen = array['ks-beleg-mahnung', 'uk-bedarf'] where id = 1"); } catch (e) { c2 = e.code; }
    expect(c2).toBe("23514");
    // la passation (Deploy) : uebernommen posé pour la famille que le serveur mène
    await q("update public.waechter_uhr set uebernommen = array['ks-beleg-mahnung'] where id = 1");
    expect((await q("select public.waechter_uhr_ticken() r"))[0].r).toBe("gelaufen");
    expect((await q("select letzte_zahlen z from public.waechter_uhr"))[0].z.ks_beleg_mahnung).toEqual({ gesetzt: 6, zurueckgezogen: 0 });
    expect((await glocken()).filter((x) => x.zurueckgezogen_am === null).length).toBe(6);
  });

  it("⑤ personne n'exécute la règle ni le tick", async () => {
    for (const r of ["anon", "authenticated", "service_role"])
      for (const f of ["public._ks_beleg_mahnungen_soll(jsonb,timestamptz)", "public.ks_beleg_mahnungen_fuehren()", "public.waechter_uhr_ticken()"])
        expect((await q(`select has_function_privilege('${r}', '${f}', 'execute') v`))[0].v, r + " " + f).toBe(false);
  });

  it("⑥ les bornes, « jetzt » fixe, et le passage de minuit à Berlin — contre le JS", async () => {
    const F = new Date("2026-11-09T23:30:00Z");   // 10.11. 00:30 à Berlin
    const ms = (iso) => new Date(iso).getTime();
    const vorF = (t) => new Date(F.getTime() - t).toISOString();
    const T = 86400000;
    const fall = (id, gesendetAm) => ({ a: { id, maId: "m-1", name: "Anna Muster", status: "angenommen", betragFreigegeben: 40 },
      t: { id: "t" + id, anfrageId: id, betrag: 40, gesendetAm } });
    const faelle = [fall("g3", vorF(3 * T)), fall("g3m", vorF(3 * T - 60000)), fall("g7", vorF(7 * T)), fall("g14", vorF(14 * T)),
      fall("gmn", "2026-11-07T01:30:00Z")];   // 07.11. 02:30 Berlin → 2 j 22 h, sur les dates 07, 08, 09, 10
    expect(F.getTime() - ms("2026-11-07T01:30:00Z")).toBe(2 * T + 22 * 3600000);
    const S2 = { ...S, anfragen: faelle.map((x) => x.a), transaktionen: faelle.map((x) => x.t), belege: [], rueckzahlungen: [] };
    const js = tankbelegMahnungen(leitstand(S2), F).meldungen
      .map((m) => ({ an: m.an, quelle: m.id, prio: PRIO[m.prioritaet], titel: m.titel, text: m.text, ziel: m.ziel }))
      .sort((x, y) => x.quelle.localeCompare(y.quelle));
    const sql = await q("select o_an an, o_quelle quelle, o_prio prio, o_titel titel, o_text text, o_ziel ziel from public._ks_beleg_mahnungen_soll($1::jsonb, $2::timestamptz) order by o_quelle", [JSON.stringify(S2), F.toISOString()]);
    expect(js.map((x) => x.quelle).sort()).toEqual(["ks-beleg-mahnung:g14:14", "ks-beleg-mahnung:g14:14:kf", "ks-beleg-mahnung:g3:3", "ks-beleg-mahnung:g7:7"].sort());
    expect(sql).toEqual(js);
  });

  it("⑦ le retrait ne touche que sa famille", async () => {
    await setzen(S);
    await q("update public.notifications set zurueckgezogen_am = now() where typ = 'tankbeleg_mahnung'");
    // trois cloches VIVANTES qui ne sont pas à ce meneur de retirer
    const BERT_DUE = { id: "b-due", maId: "m-2", name: "Bert Beispiel", status: "angenommen", betragFreigegeben: 30 };
    await setzen({ ...S, anfragen: [...S.anfragen, BERT_DUE], transaktionen: [...S.transaktionen, { id: "t-b-due", anfrageId: "b-due", betrag: 30, gesendetAm: vor(4) }] });
    await q(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id) values
      ($1, 'dispo:kraftstoff', 'nachricht', 'info', 'Andere Familie', 'x', 'ks-beleg-mahnung:fremd:3'),
      ($2, 'ma:m-1', 'tankbeleg_mahnung', 'info', 'Anderer Präfix', 'x', 'tankbeleg-anders:1'),
      ($3, 'ma:m-2', 'tankbeleg_mahnung', 'info', 'Tankbeleg fehlt noch', 'alt', 'ks-beleg-mahnung:b-due:3')`, [KF, MA, BERT]);
    // Bert : sa ligne est encore due ; Anna : ses cloches redeviennent dues
    await q("select public.ks_beleg_mahnungen_fuehren()");
    const leben = async (quelle, wer) => (await q("select zurueckgezogen_am z from public.notifications where quelle_id = $1 and empfaenger_id = $2", [quelle, wer]))[0];
    expect((await leben("ks-beleg-mahnung:fremd:3", KF)).z, "autre typ, même préfixe").toBeNull();
    expect((await leben("tankbeleg-anders:1", MA)).z, "même typ, autre préfixe").toBeNull();
    expect((await leben("ks-beleg-mahnung:b-due:3", BERT)).z, "la cloche encore due d'un autre salarié").toBeNull();
    await setzen(S);
  });

  it("⑧ un destinataire retiré de glocke_empfaenger : SA ligne est retirée, l'autre reste", async () => {
    const KF2 = "00000000-0000-4000-8000-0000000b5004";
    await q("insert into auth.users (id, email) values ($1, 'kf2@ks.test') on conflict do nothing", [KF2]);
    await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'kf2@ks.test', 'disposition', 'kraftstoff', 'Klara Kraft', true) on conflict (id) do update set aktiv = true", [KF2]);
    await setzen(S);
    await q("select public.ks_beleg_mahnungen_fuehren()");
    const kf = async (wer) => (await q("select zurueckgezogen_am z from public.notifications where quelle_id = 'ks-beleg-mahnung:a14:14:kf' and empfaenger_id = $1", [wer]))[0];
    expect((await kf(KF)).z, "KF reçoit").toBeNull();
    expect((await kf(KF2)).z, "KF2 reçoit").toBeNull();
    // KF2 quitte le cercle (désactivée) : la même relance est encore due, mais plus pour elle
    await q("update public.profiles set aktiv = false where id = $1", [KF2]);
    await q("select public.ks_beleg_mahnungen_fuehren()");
    expect((await kf(KF2)).z, "KF2 : retirée").not.toBeNull();
    expect((await kf(KF)).z, "KF : reste").toBeNull();
  });
});
