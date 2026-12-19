// ============================================================
//  AUDIT 05.11.2026 · LOT E6 · ⑤ ⑥
//  ⑤ G9 (catalogue K4) : le serveur n'écrit plus de jumelle « Baustelle
//    storniert » (trg_70_storno_benachrichtigung) — la cloche est celle de
//    l'app ; la relance s'éteint toujours ; les anciennes jumelles se retirent
//    (sans suppression). Migration 20261105040400.
//  ⑥ « Unterkunft prüfen » : la cloche de la Disposition porte {view:"unterkunft"}
//    (UnterkunftWaechter.jsx) ; la Dispo s'ouvre par `view` ; les lignes vivantes
//    sont alignées pour que le prochain envoi du Wächter soit « unveraendert »
//    (pas de seconde sonnerie). Migration 20261105040500.
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { sicheresZiel, zielErreichbar } from "../../modules/notifications/logic.js";
import { maZielTab } from "../../modules/notifications/maZiel.js";

const WAECHTER = fs.readFileSync(path.join(process.cwd(), "src/modules/unterkunft/components/UnterkunftWaechter.jsx"), "utf8");
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const MA1 = "00000000-0000-4000-8000-00000000e6c1";
const UK = "00000000-0000-4000-8000-00000000e6c2";
const intern = (sql) => db.exec(`select set_config('josan.intern', 'on', false); ${sql}; select set_config('josan.intern', '', false);`);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(__anwenden(() => fs.readFileSync(SEED, "utf8")));
  await db.exec(`
    insert into auth.users (id, email) values ('${MA1}', 'ma1@e6c.test'), ('${UK}', 'uk@e6c.test');
    insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id) values
      ('${MA1}', 'ma1@e6c.test', 'mitarbeiter', null, '{}', true, 'm1'),
      ('${UK}', 'uk@e6c.test', 'disposition', 'unterkunft', '{}', true, null);
    insert into public.mitarbeiter (name, source_key) values ('Anna Eins', 'm1');
  `);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("E6 ⑤ · storno : une cloche par fait (l'app), la relance s'éteint", () => {
  it("storniert / ausfall : aucune cloche serveur, la relance de Bestätigung s'éteint", async () => {
    const m = (await eins(`select id from public.mitarbeiter where source_key = 'm1'`)).id;
    const b = (await eins(`insert into public.baustellen (name, adresse, kunde) values ('BS E6', 'Weg 6', 'Kunde') returning id`)).id;
    const sh = (await eins(`insert into public.schichten (baustelle_id, datum, von, bis, typ) values ($1, date '2026-11-10', time '07:00', time '15:00', 'Tagschicht') returning id`, [b])).id;
    const z = (await eins(`insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2) returning id`, [sh, m])).id;
    expect((await eins(`select count(*)::int n from public.erinnerungen where typ = 'bestaetigung' and ref_id = $1 and aktiv`, [z])).n).toBe(1);
    const vor = (await eins(`select count(*)::int n from public.notifications`)).n;
    await db.query(`update public.schichten set status = 'storniert' where id = $1`, [sh]);
    expect((await eins(`select count(*)::int n from public.notifications`)).n).toBe(vor);
    expect((await eins(`select count(*)::int n from public.notifications where typ = 'schicht_storniert'`)).n).toBe(0);
    expect((await eins(`select count(*)::int n from public.erinnerungen where typ = 'bestaetigung' and ref_id = $1 and aktiv`, [z])).n).toBe(0);
  });
  it("les anciennes jumelles serveur se retirent (pas supprimées) ; une cloche de l'app n'est pas touchée ; rejouable", async () => {
    await intern(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, ref_tabelle, quelle_id, absender_id) values
      ('${MA1}', null, 'schicht_storniert', 'wichtig', 'Baustelle storniert', 'Die Schicht am 10.11.2026 findet nicht statt.', 'zuweisungen', gen_random_uuid()::text, null),
      ('${MA1}', 'ma:m1', 'schicht_storniert', 'wichtig', 'Baustelle storniert', 'App', null, 'storno:m1:x', '${UK}')`);
    const sql = fs.readFileSync(path.join(MIG, "20261105040400_audit_e6_storno_glocke_nur_app.sql"), "utf8");
    await db.exec(sql);
    const z = await q(`select ref_tabelle, zurueckgezogen_am is null as lebt from public.notifications where typ = 'schicht_storniert' order by 1 nulls last`);
    expect(z).toEqual([{ ref_tabelle: "zuweisungen", lebt: false }, { ref_tabelle: null, lebt: true }]);
    await db.exec(sql);
    expect((await q(`select count(*)::int n from public.notifications where typ = 'schicht_storniert'`))[0].n).toBe(2);
  });
});

describe("E6 ⑥ · « Unterkunft prüfen » mène à la Unterkunft de la Disposition", () => {
  it("la source : ziel {view:\"unterkunft\"}, plus jamais tab:\"dispo\"", () => {
    expect(WAECHTER).toContain('ziel: { view: "unterkunft" },');
    expect(WAECHTER).not.toMatch(/tab:\s*"dispo"/);
  });
  it("côté Disposition le lien est atteignable et sûr ; l'ancien ne l'était pas", () => {
    const who = { art: "dispo", drole: "unterkunft" };
    const neu = { an: "dispo:unterkunft", typ: "unterkunft_pruefung_kandidat", ziel: { view: "unterkunft" } };
    expect(zielErreichbar(neu, who)).toBe(true);
    expect(sicheresZiel(neu, who)).toEqual({ view: "unterkunft" });
    expect(sicheresZiel(neu, { art: "dispo", drole: "master" })).toEqual({ view: "unterkunft" });
    const alt = { ...neu, ziel: { tab: "dispo", bereich: "unterkunft" } };
    expect(sicheresZiel(alt, who).view).toBeUndefined();   // App.jsx oeffneZiel : ni view, ni dispoTeam → rien ne s'ouvre
  });
  it("les lignes vivantes sont alignées : le Wächter qui renvoie son avis n'écrit rien (pas de seconde sonnerie)", async () => {
    const avis = { id: "uk-pruefung:m1|BS E6|2026-11-10", an: "dispo:unterkunft", typ: "unterkunft_pruefung_kandidat",
      prioritaet: "info", titel: "Unterkunft prüfen", text: "Anna Eins · BS E6 — weit" };
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: UK, role: "authenticated" })]);
    const r0 = (await eins(`select public.glocke_senden($1::jsonb) r`, [JSON.stringify([{ ...avis, ziel: { tab: "dispo", bereich: "unterkunft" } }])])).r;
    expect(r0.geschrieben).toBe(1);
    await intern(`update public.notifications set gelesen_am = now() where quelle_id = '${avis.id}'`);
    await intern(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, ziel, quelle_id, zurueckgezogen_am)
      values ('${UK}', 'dispo:unterkunft', 'unterkunft_pruefung_kandidat', 'info', 'Alt', '{"tab": "dispo", "bereich": "unterkunft"}', 'uk-pruefung:alt', now())`);
    await db.exec(__anwenden(() => fs.readFileSync(path.join(MIG, "20261105040500_audit_e6_unterkunft_pruefung_ziel.sql"), "utf8")));
    const vor = await eins(`select ziel, gelesen_am is not null as gelesen, created_at from public.notifications where quelle_id = $1`, [avis.id]);
    expect(vor.ziel).toEqual({ view: "unterkunft" });
    expect(vor.gelesen).toBe(true);
    expect((await eins(`select ziel from public.notifications where quelle_id = 'uk-pruefung:alt'`)).ziel).toEqual({ tab: "dispo", bereich: "unterkunft" });
    const r = (await eins(`select public.glocke_senden($1::jsonb) r`, [JSON.stringify([{ ...avis, ziel: { view: "unterkunft" } }])])).r;
    await db.exec(`select set_config('request.jwt.claims', '', false)`);
    expect(r.geschrieben).toBe(0);
    expect(r.unveraendert).toBe(1);
    const nach = await eins(`select gelesen_am is not null as gelesen, created_at from public.notifications where quelle_id = $1`, [avis.id]);
    expect(nach).toEqual({ gelesen: true, created_at: vor.created_at });
  });
  it("les cloches MA de ce lot mènent à un onglet MA réel (maZielTab)", () => {
    expect(maZielTab({ tab: "profil" })).toBe("profil");
    expect(maZielTab({ tab: "heute" })).toBe("heute");
  });
});
