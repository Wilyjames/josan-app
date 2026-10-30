// ============================================================
//  K1-RECHTE-27 · 30.10.2026 — LE RETOUR AU 27.10 SELON LES DÉCISIONS DU QCM
//  (docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md sur origin/docs/inhaber-entscheide ;
//  Koordinator #43 6527934779, 6527959803 « retire », Deploy 6527972049).
//
//  PGlite, en processus, aucune base touchée. Le monde : les migrations du
//  Stichtag ; AU Stichtag le Teamleiter porte schreiben.plan (pour K05.22) ;
//  puis le reste jusqu'à la tête (avec 20261031127000) ; puis, par l'ÉCRAN, un
//  menu QM retiré (C1.a) et une case de colonne du plan basculée (C1.f).
//   ① Vorschau : les trois décisions (C1.d.1, C1.d.4, K05.22), les colonnes du
//     plan restent (C1.f), les quatre interrupteurs comptés (C1.b, C1.c, C1.d.2,
//     C1.d.5), l'attente tient ;
//   ② l'attente : 15 retraits de plus à l'écran → Exit 2 « Zahlen weichen ab » ;
//   ③ --ja : exactement les décisions ; les spec sans « ma », state:fuhrpark,
//     l'e-mail et la matrice des Audit-Mappen comme au Stichtag ;
//   ④ C1.c : un menu retiré n'emporte plus le droit de lecture couplé ;
//   ⑤ C1.b : une session MA lit state:material entière (comme le 27.10) ;
//   ⑥ seconde Vorschau : 0 — même avec les propres lignes du lancement ;
//   ⑦ --rollback : de nouveau exactement aujourd'hui (lignes et interrupteurs) ;
//   ⑧ 20261031127000 : chat:konv:* lisible pour le MA sans participation ;
//   et (Koordinator, Deploy #43 6529470853) : ce que l'ÉCRAN a posé ou retiré
//   « aujourd'hui » (après behaltenAb) RESTE — groupe à part ; un retrait du QCM
//   sur exactement cette ligne (K05.22) l'emporte et est marqué.
//  Rouge avant (7bbe44c26) : pas d'ENTSCHEIDE/SCHALTER (import rouge) ; les
//  colonnes du plan reviennent ; les interrupteurs n'existent pas.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { lauf, SCHALTER, ENTSCHEIDE, ERWARTET } from "../../../scripts/rechte/zurueck-auf-27-10.mjs";
import { LISTE, still, NIE, fehlerVon, welt } from "./_zurueck-welt.js";

const W = welt();
const MA = "00000000-0000-4000-8000-0000027c1b01";
const ohneDispo = (v) => { if (!v || !v.spec) return v; const s = { ...v.spec }; delete s.dispo; return { ...v, spec: s }; };
const alsMa = async (sql, p = []) => {
  await W.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: MA, role: "authenticated" })]);
  try { return (await W.db.query(sql, p)).rows; } finally { await W.db.query("select set_config('request.jwt.claims', '', false)"); }
};

describe("K1-RECHTE-27 · Zugänge wie am 27.10. nach den Entscheiden des Inhabers", () => {
  beforeAll(async () => {
    W.db = await W.bauen(LISTE, { amStichtag: "insert into public.role_permissions (rolle, permission) values ('teamleiter', 'schreiben.plan') on conflict do nothing;" });
    await W.alsSchirm(`
      delete from public.role_permissions where rolle = 'qualitaetsmanagement'
        and permission in (select permission from public.role_permissions where rolle = 'qualitaetsmanagement' and permission like 'ansicht.%' order by permission limit 1);
      update public.plan_spalten_rechte set darf_schreiben = not darf_schreiben
       where (rolle, spalte) = (select rolle, spalte from public.plan_spalten_rechte order by rolle, spalte limit 1);`);
    await W.db.exec(`insert into public.app_state (key, value) values ('state:material', '{"artikel":[{"id":"a1"}],"bewegungen":[]}'),
        ('chat:konv:fremd_k1r27', '{"nachrichten":[{"von":"Bert Beispiel","text":"x"}]}')
      on conflict (key) do update set value = excluded.value;
      insert into auth.users (id, email) values ('${MA}', 'ma@k1r27.test') on conflict do nothing;
      insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values ('${MA}', 'ma@k1r27.test', 'mitarbeiter', 'm-27', 'Anna Muster', true)
        on conflict (id) do nothing;`);
    // « heute in der App » (6529470853) : alles ab hier am Schirm bleibt
    W.heuteAb = (await W.q("select clock_timestamp() as t"))[0].t.toISOString();
    await W.alsSchirm(`
      delete from public.role_permissions where rolle = 'geschaeftsfuehrung' and permission = 'ansicht.unterkunft';
      insert into public.role_permissions (rolle, permission) values ('lohn', 'sonder.antrag_sonstige');
      delete from public.role_permissions where rolle = 'teamleiter' and permission = 'schreiben.plan';
      insert into public.role_permissions (rolle, permission) values ('teamleiter', 'schreiben.plan');`);
    W.SH = { rp: await W.rp(), psr: await W.psr(), std: await W.std(), schalter: await W.schalter() };
  }, 600000);
  afterAll(async () => { if (W.db) await W.db.close(); });
  let vorschau, sicherung;

  it("① Vorschau : drei Entscheide, Plan-Spalten bleiben, vier Schalter gezählt, Erwartung passt", async () => {
    expect(W.S27.rp).toContain("teamleiter|schreiben.plan");
    expect(W.S27.rp).toContain("geschaeftsfuehrung|ansicht.unterkunft");
    vorschau = await lauf(W.exec, { modus: "vorschau", stichtag: W.stichtag, behaltenAb: W.heuteAb, log: still });
    expect(vorschau.diff.entscheide.map((e) => [e.id, e.k, e.soll, e.heute])).toEqual([
      ["C1.d.1", "einsatzleiter|sonder.antrag_sonstige", true, false],
      ["C1.d.4", "qualitaetsmanagement|schreiben.dossier", true, false],
      ["K05.22", "teamleiter|schreiben.plan", false, true]]);   // der Retrait trifft eine heute gesetzte Zeile : markiert
    // « heute in der App gesetzt, bleibt » : eigene Gruppe, die Rückkehr überschreibt sie nicht
    expect(vorschau.diff.heute).toEqual([{ k: "geschaeftsfuehrung|ansicht.unterkunft", da: false }, { k: "lohn|sonder.antrag_sonstige", da: true }]);
    expect(vorschau.diff.zurueck).not.toContain("geschaeftsfuehrung|ansicht.unterkunft");
    expect(vorschau.diff.faellt).not.toContain("lohn|sonder.antrag_sonstige");
    expect(vorschau.zaehlung).toMatchObject({ qcmEntscheide: 3, qcmRetraits: 1, heuteBleibt: 2, heuteDa: 1, heuteWeg: 1, standard: 3, qcmSchalter: 34 });
    expect(vorschau.zaehlung.rueckkehr).toBe(29 + vorschau.erwartung.ohneCode);
    expect(vorschau.diff.psr).toEqual([]);
    expect(vorschau.diff.psrBleibt).toHaveLength(1);
    expect(Object.fromEntries(SCHALTER.map((s) => [s.id, vorschau.diff.schalter[s.id].length]))).toEqual({ "C1.c": 19, "C1.b": 13, "C1.d.2": 1, "C1.d.5": 1 });
    expect(vorschau.erwartung.abweichungen).toEqual([]);
    expect(vorschau.erwartung.code).toBe(29);
    expect(vorschau.erwartung.ohneCode).toBeGreaterThan(0);
    expect(vorschau.erwartung.ohneCode).toBeLessThanOrEqual(ERWARTET.journalSchirm);
    expect(vorschau.hinweise).toEqual([]);
    expect(vorschau.probe).toEqual({ codeNichtJournal: [], journalNichtCode: [] });
    expect([await W.rp(), await W.psr(), await W.schalter()]).toEqual([W.SH.rp, W.SH.psr, W.SH.schalter]);
  });

  it("② Erwartung : 15 weitere Entzüge am Schirm → Exit 2 « Zahlen weichen ab », nichts geschrieben", async () => {
    const weg = W.S27.rp.filter((k) => k.startsWith("statistiker|") && !k.includes("|ansicht.") && !k.endsWith(".daten_lesen")).slice(0, 15);
    expect(weg).toHaveLength(15);
    const werte = weg.map((k) => `('${k.split("|")[0]}', '${k.split("|")[1]}')`).join(", ");
    await W.alsSchirm(`delete from public.role_permissions where (rolle::text, permission) in (${werte});`);
    const e = await fehlerVon(lauf(W.exec, { modus: "vorschau", stichtag: W.stichtag, behaltenAb: NIE, log: still }));
    expect(e && e.exit).toBe(2);
    expect(e.message).toMatch(/Zahlen weichen von der Erwartung ab.*ohne Code/);
    await W.alsSchirm(`insert into public.role_permissions (rolle, permission) values ${werte};`);
    expect(await W.rp()).toEqual(W.SH.rp);
    expect(Number((await W.q("select count(*) as n from public.sicherungen"))[0].n)).toBe(0);
  });

  it("③ --ja : genau die Entscheide ; Spec ohne « ma », Fuhrpark, E-Mail und Audit-Mappen wie am Stichtag", async () => {
    vorschau = await lauf(W.exec, { modus: "vorschau", stichtag: W.stichtag, behaltenAb: W.heuteAb, log: still });
    const b = await lauf(W.exec, { modus: "ja", stichtag: W.stichtag, behaltenAb: W.heuteAb, pruefsumme: vorschau.pruefsumme, gross: true, log: still });
    expect(b.geschrieben).toBe(true);
    sicherung = b.sicherungId;
    const rp = await W.rp();
    for (const e of ENTSCHEIDE) expect(rp.includes(`${e.rolle}|${e.permission}`), e.id).toBe(e.soll);
    expect(rp, "heute gesetzt, bleibt").toContain("lohn|sonder.antrag_sonstige");
    expect(rp, "heute entzogen, bleibt weg").not.toContain("geschaeftsfuehrung|ansicht.unterkunft");
    expect(await W.psr()).toEqual(W.SH.psr);
    const sch = await W.schalter();
    expect(Object.values(sch["C1.c"]).every((v) => v === false)).toBe(true);
    expect(Object.values(sch["C1.b"]).filter((v) => v.spec && "ma" in v.spec)).toEqual([]);
    for (const [k, v] of Object.entries(W.S27.schalter["C1.b"])) expect([k, ohneDispo(sch["C1.b"][k])]).toEqual([k, v]);
    expect(Object.keys(sch["C1.b"]).filter((k) => !(k in W.S27.schalter["C1.b"]))).toEqual([]);
    expect(sch["C1.d.2"]).toEqual(W.S27.schalter["C1.d.2"]);
    expect(sch["C1.d.5"]).toEqual(W.S27.schalter["C1.d.5"]);
  });

  it("④ C1.c : ein entzogenes Menü nimmt das gekoppelte Leserecht nicht mehr mit", async () => {
    expect((await W.rp())).toContain("lohn|notation.daten_lesen");
    const menue = (await W.q("select permission from public.role_permissions where rolle = 'lohn' and permission = 'ansicht.notation'")).length;
    if (!menue) await W.db.exec("insert into public.role_permissions (rolle, permission) values ('lohn', 'ansicht.notation')");
    await W.db.exec("delete from public.role_permissions where rolle = 'lohn' and permission = 'ansicht.notation'");
    expect(await W.rp()).toContain("lohn|notation.daten_lesen");
    if (menue) await W.db.exec("insert into public.role_permissions (rolle, permission) values ('lohn', 'ansicht.notation')");
  });

  it("⑤ C1.b : die MA-Sitzung liest state:material ganz, wie am 27.10.", async () => {
    expect((await alsMa("select public.app_state_ma_sitzung() as m"))[0].m).toBe(true);
    expect((await alsMa("select public.app_state_lesbar('state:material') as l"))[0].l).toBe(true);
  });

  it("⑥ zweite Vorschau : 0 Änderungen, keine Abweichung (auch mit den eigenen Zeilen des Laufs)", async () => {
    const v2 = await lauf(W.exec, { modus: "vorschau", stichtag: W.stichtag, behaltenAb: W.heuteAb, log: still });
    expect(v2.diff.anzahl).toBe(0);
    expect(v2.diff.entscheide).toEqual([]);
    expect(v2.erwartung.abweichungen).toEqual([]);
  });

  it("⑦ --rollback : wieder genau heute — Zeilen, Plan-Spalten, Standard und Schalter", async () => {
    const rv = await lauf(W.exec, { modus: "rollback", sicherungId: sicherung, log: still });
    expect(rv.geschrieben).toBe(false);
    const b = await lauf(W.exec, { modus: "rollback", sicherungId: sicherung, pruefsumme: rv.pruefsumme, gross: true, log: still });
    expect(b.geschrieben).toBe(true);
    expect([await W.rp(), await W.psr(), await W.std(), await W.schalter()]).toEqual([W.SH.rp, W.SH.psr, W.SH.std, W.SH.schalter]);
    expect((await alsMa("select public.app_state_lesbar('state:material') as l"))[0].l, "die Projektion ist wieder da").toBe(false);
  });

  it("⑧ 20261031127000 : chat:konv:* liest der MA auch ohne Beteiligung (C1.b, wie am 27.10.)", async () => {
    expect((await alsMa("select public.app_state_ma_verborgen('chat:konv:fremd_k1r27') as v"))[0].v).toBe(false);
    expect((await alsMa("select public.app_state_lesbar('chat:konv:fremd_k1r27') as l"))[0].l).toBe(true);
  });
});
