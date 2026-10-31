// ============================================================
//  K4-RECHTE-ZURUECK · 30.10.2026 — LA BANQUE DU RETOUR AU 27.10.
//  Inhaber (#43 6522735763, Korrektur 6522744937) ; K1 (6524187269) ;
//  K4-PRÜFER-RZ (6524413608, ROT sur 73f17f8a4 : points 1–4).
//
//  PGlite, en processus, aucune base touchée :
//   ① migrations du Stichtag (fixture : la LISTE seule), Stichtag, puis le
//     reste jusqu'à ad11ace5f, plus un changement PAR L'ÉCRAN (akteur posé) ;
//   ② --vorschau n'écrit rien et imprime une Prüfsumme ;
//   ③ --ja sans / avec une fausse Prüfsumme : Exit 2, rien d'écrit ;
//     avec la Prüfsumme de la Vorschau : Sicherung, puis EXACTEMENT le Stichtag
//     (role_permissions, plan_spalten_rechte, Katalog-Standard des trois
//     daten_lesen) ; KV, données et reste du catalogue intacts ;
//   ④ idempotent ; Journal strict (insert fantôme, Journal vide, Stichtag avant
//     le début du Journal) : Exit 2 ; Gegenprobe non vide (changement sans
//     écran hors code) : Exit 2 ;
//   ⑤ --rollback : de nouveau EXACTEMENT aujourd'hui ;
//   ④b jamais une ligne rolle = 'mitarbeiter' (trg_15) : Exit 2 ;
//   ⑥ (fichier voisin -neues-recht-) un droit sans ligne au Stichtag n'est jamais touché.
//  Rouge avant : 73f17f8a4 n'exporte ni Prüfsumme, ni Journal strict, ni
//  Katalog-Standard (import rouge) ; mutation « sans Standard » : ③ rouge.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import {
  lauf, sqlHerstellen, hashRp, hashPsr, hashStd, SQL_HASH_RP, SQL_HASH_STD, SQL_IST_STD, STANDARD_27_10, CODE_DELTA,
  entscheideAnwenden, schalterZiele, erwartungLesen, NACHHER, ENTSCHEIDE,
} from "../../../scripts/rechte/zurueck-auf-27-10.mjs";
import { LISTE, still, NIE, fehlerVon, welt } from "./_zurueck-welt.js";

const W = welt();
// K1-RECHTE-27b : die Erwartung gilt GENAU (Inhaber) ; dieses Fixture : 2 Menüs QM am Schirm, ohne schreiben.plan beim TL
const ERW = erwartungLesen("journalSchirm=2,entscheide=2");

describe("K4-RECHTE-ZURUECK · Zugänge wie am 27.10.", () => {
beforeAll(async () => {
    W.db = await W.bauen(LISTE);
    await W.alsSchirm(`
      delete from public.role_permissions where rolle = 'qualitaetsmanagement'
        and permission in (select permission from public.role_permissions where rolle = 'qualitaetsmanagement' and permission like 'ansicht.%' order by permission limit 2);
      update public.plan_spalten_rechte set darf_schreiben = not darf_schreiben
       where (rolle, spalte) = (select rolle, spalte from public.plan_spalten_rechte order by rolle, spalte limit 1);`);
    await W.db.exec(`insert into public.app_state (key, value) values ('state:material', '{"artikel":[{"id":"a1"}]}'), ('app:stammdaten', '{"x":1}')
      on conflict (key) do update set value = excluded.value;`);
    W.SH = { rp: await W.rp(), psr: await W.psr(), std: await W.std(), schalter: await W.schalter() };
  }, 600000);
  afterAll(async () => { if (W.db) await W.db.close(); });
  let vorschau, sicherung;
  it("① 27.10. und heute unterscheiden sich (Rechte, Plan-Spalten, Katalog-Standard)", () => {
    expect(W.S27.rp.length).toBeGreaterThan(1500);
    expect(W.SH.rp).not.toEqual(W.S27.rp);
    expect(W.SH.psr).not.toEqual(W.S27.psr);
    expect(W.SH.std).not.toEqual(STANDARD_27_10);
  });

  it("② --vorschau schreibt nichts und druckt eine Prüfsumme ; Gegenprobe leer", async () => {
    const vor = await W.fingerabdruck();
    vorschau = await lauf(W.exec, { modus: "vorschau", stichtag: W.stichtag, behaltenAb: NIE, erwartet: ERW, log: still });
    expect(vorschau.geschrieben).toBe(false);
    expect(vorschau.erwartung.abweichungen).toEqual([]);
    expect(vorschau.pruefsumme).toMatch(/^[0-9a-f]{16}$/);
    expect(vorschau.probe).toEqual({ codeNichtJournal: [], journalNichtCode: [] });
    expect(vorschau.journal.ueberSchirm).toBeGreaterThan(0);
    expect([await W.rp(), await W.psr(), await W.std(), await W.fingerabdruck()]).toEqual([W.SH.rp, W.SH.psr, W.SH.std, vor]);
  });

  it("③a --ja ohne oder mit falscher Prüfsumme : Exit 2, nichts geschrieben", async () => {
    for (const pruefsumme of [null, "0000000000000000"]) {
      const e = await fehlerVon(lauf(W.exec, { modus: "ja", stichtag: W.stichtag, pruefsumme, gross: true, behaltenAb: NIE, erwartet: ERW, log: still }));
      expect(e && e.exit).toBe(2);
      expect(e.message).toMatch(/Prüfsumme/);
    }
    expect(await W.rp()).toEqual(W.SH.rp);
    expect(Number((await W.q("select count(*) as n from public.sicherungen"))[0].n)).toBe(0);
  });

  it("③ --ja mit der Prüfsumme der Vorschau : Sicherung, dann exakt der Stichtag (+ Entscheide, Plan-Spalten bleiben, Schalter) ; Daten, KV, Katalog-Rest unberührt", async () => {
    const vor = await W.fingerabdruck();
    await W.db.exec(`select public.log_event('lohn.insert', 'lohnsaetze', null, '{}'::jsonb)`); const b = await lauf(W.exec, { modus: "ja", stichtag: W.stichtag, pruefsumme: vorschau.pruefsumme, gross: true, behaltenAb: NIE, erwartet: ERW, log: still });   // fremdes Ereignis zwischen Vorschau und --ja : Prüfsumme bleibt gültig (K3-PRÜFER-H 6525388361)
    expect(b.geschrieben).toBe(true);
    expect(b.nachDemLauf).toEqual([]);
    sicherung = b.sicherungId;
    const alt = new Set(W.S27.rp.map((k) => k.split("|")[1]));
    // K1-RECHTE-27 : Stichtag + neue Rechte, dann die Entscheide (C1.d.1, C1.d.4, K05.22) ; die Plan-Spalten BLEIBEN (C1.f a)
    const zj = [...W.S27.rp, ...W.SH.rp.filter((k) => !alt.has(k.split("|")[1]))].map((k) => ({ rolle: k.split("|")[0], permission: k.split("|")[1] }));
    expect(await W.rp()).toEqual(entscheideAnwenden(zj).rp.map((r) => `${r.rolle}|${r.permission}`).sort());
    expect(await W.psr()).toEqual(W.SH.psr);
    const zs = schalterZiele(Object.fromEntries(Object.entries(W.SH.schalter).map(([id, o]) => [id, Object.entries(o).map(([k, v]) => ({ k, v }))])));
    expect(await W.schalter()).toEqual(Object.fromEntries(Object.entries(zs).map(([id, l]) => [id, Object.fromEntries(l.filter((r) => r.v !== null).map((r) => [r.k, r.v]))])));
    expect(await W.std()).toEqual(STANDARD_27_10);
    expect(await W.fingerabdruck()).toEqual(vor);
    // K4-RECHTE-ZURUECK-2 : jede Zeile des Code-Deltas kommt zurück — AUSSER denen, die ein
    // Retrait des Inhabers nach dem Stichtag festhält (K05.4b, 20261031123700 : « Ne pas le
    // re-semer »). Die müssen weg BLEIBEN, sonst vergibt der Rückweg sie still wieder.
    const retrait = new Set(ENTSCHEIDE.filter((e) => !e.soll).map((e) => `${e.rolle}|${e.permission}`));
    const jetztRp = await W.rp();
    for (const k of CODE_DELTA.zurueck) expect([k, jetztRp.includes(k)]).toEqual([k, !retrait.has(k)]);
    expect(CODE_DELTA.zurueck.filter((k) => retrait.has(k))).toHaveLength(37);
    const s = await W.q(`select art::text, welt, quelle, inhalt from public.sicherungen where id = '${sicherung}'`);
    expect([s[0].art, s[0].welt, s[0].quelle]).toEqual(["vor_wiederherstellung", "zugaenge", "rechte-zurueck-27-10"]);
    expect(s[0].inhalt.role_permissions.map((r) => `${r.rolle}|${r.permission}`).sort()).toEqual(W.SH.rp);
    expect(Object.fromEntries(s[0].inhalt.rechte_katalog_standard.map((r) => [r.recht, r.standard]))).toEqual(W.SH.std);
    expect(Object.fromEntries(Object.entries(s[0].inhalt.schalter).map(([id, l]) => [id, Object.fromEntries(l.map((r) => [r.k, r.v]))]))).toEqual(W.SH.schalter);
    expect(Number((await W.q(`select count(*) as n from public.sicherung_tabellen where sicherung_id = '${sicherung}'`))[0].n)).toBe(0);
  });

  it("④ idempotent ; veraltete Transaktion abgelehnt ; Journal streng ; Gegenprobe nicht leer → Exit 2", async () => {
    const v2 = await lauf(W.exec, { modus: "vorschau", stichtag: W.stichtag, behaltenAb: NIE, erwartet: NACHHER, log: still });   // zweite Vorschau : --nachher
    expect(v2.diff.anzahl).toBe(0);
    const n = Number((await W.q("select count(*) as n from public.sicherungen"))[0].n);
    expect((await lauf(W.exec, { modus: "ja", stichtag: W.stichtag, pruefsumme: v2.pruefsumme, behaltenAb: NIE, erwartet: NACHHER, log: still })).geschrieben).toBe(false);
    expect(Number((await W.q("select count(*) as n from public.sicherungen"))[0].n)).toBe(n);
    const sql = sqlHerstellen({ zielRp: [], zielPsr: [], hashRpVorher: hashRp([]), hashPsrVorher: hashPsr([]), hashStdVorher: hashStd([]), sicherungId: "00000000-0000-4000-8000-0000000000aa", grund: "t", stichtag: W.stichtag });
    await expect(W.db.exec(sql)).rejects.toThrow(/seit der Vorschau geändert/);
    await W.db.exec("rollback").catch(() => {});
    expect((await W.q(SQL_HASH_RP))[0].h).toBe(hashRp(await W.q("select rolle::text as rolle, permission from public.role_permissions")));
    expect((await W.q(SQL_HASH_STD))[0].h).toBe(hashStd(await W.q(SQL_IST_STD)));
    // Journal leer (Stichtag in der Zukunft), Stichtag vor dem Beginn des Journals
    for (const stichtag of ["2099-01-01T00:00:00Z", "2000-01-01T00:00:00Z"])
      expect((await fehlerVon(lauf(W.exec, { modus: "vorschau", stichtag, behaltenAb: NIE, log: still }))).exit).toBe(2);
    // ein insert-Ereignis für eine Zeile, die es nicht gibt
    await W.db.exec(`select public.log_event('role_permissions.insert', 'role_permissions', null, '{"rolle":"lohn","permission":"gibt.es_nicht"}'::jsonb)`);
    expect((await fehlerVon(lauf(W.exec, { modus: "vorschau", stichtag: W.stichtag, behaltenAb: NIE, log: still }))).message).toMatch(/nicht schlüssig/);
    await W.db.exec("delete from public.event_log where payload->>'permission' = 'gibt.es_nicht'");
    // eine Änderung OHNE Schirm, die kein Code-Delta erklärt
    await W.db.exec("delete from public.role_permissions where rolle = 'lohn' and permission = 'plan.select'");
    const e = await fehlerVon(lauf(W.exec, { modus: "vorschau", stichtag: W.stichtag, behaltenAb: NIE, log: still }));
    expect(e.exit).toBe(2);
    expect(e.bericht.probe.journalNichtCode).toContain("zurück lohn|plan.select");
    await W.db.exec("insert into public.role_permissions (rolle, permission) values ('lohn', 'plan.select')");
  });

  it("④b nie eine Zeile für rolle = 'mitarbeiter' (trg_15 / app_state_ma_sitzung) : Exit 2 mit Grund", async () => {
    expect(W.S27.rp.filter((k) => k.startsWith("mitarbeiter|"))).toEqual([]);
    await W.alsSchirm(`select public.log_event('role_permissions.delete', 'role_permissions', null, '{"rolle":"mitarbeiter","permission":"plan.select"}'::jsonb)`);
    const e = await fehlerVon(lauf(W.exec, { modus: "vorschau", stichtag: W.stichtag, behaltenAb: NIE, log: still }));
    expect(e && e.exit).toBe(2);
    expect(e.message).toMatch(/rolle = 'mitarbeiter'.*plan\.select/);
    await W.db.exec("delete from public.event_log where payload->>'rolle' = 'mitarbeiter' and payload->>'permission' = 'plan.select'");
    expect((await W.rp()).filter((k) => k.startsWith("mitarbeiter|"))).toEqual([]);
  });

  it("⑤ --rollback <id> mit Prüfsumme : wieder exakt heute, Daten unberührt", async () => {
    const vor = await W.fingerabdruck();
    const rv = await lauf(W.exec, { modus: "rollback", sicherungId: sicherung, behaltenAb: NIE, log: still });   // ohne Prüfsumme : nur Vorschau
    expect(rv.geschrieben).toBe(false);
    expect(await W.rp()).not.toEqual(W.SH.rp);
    const b = await lauf(W.exec, { modus: "rollback", sicherungId: sicherung, pruefsumme: rv.pruefsumme, gross: true, behaltenAb: NIE, log: still });
    expect(b.geschrieben).toBe(true);
    expect(b.nachDemLauf).toEqual([]);
    expect([await W.rp(), await W.psr(), await W.std(), await W.schalter()]).toEqual([W.SH.rp, W.SH.psr, W.SH.std, W.SH.schalter]);
    expect(await W.fingerabdruck()).toEqual(vor);
  });
});
