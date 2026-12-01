// ============================================================
//  11.11.2026 · M2.s-komm · LOT 1 — groupes Team et « Alle Mitarbeiter », sous un
//  vrai Postgres (PGlite). Deux mondes : VOR (sans les migrations 423xxx) prouve
//  la faute, NACH (avec) prouve la correction.
//   S-KOMM-02 · 423000 team_namen_lesen : une fois par auteur, même résultat, plus vite
//   S-KOMM-03 · 423010 citation après correction du message cité
//   S-KOMM-04 · 423020 nachricht_info : un compte désactivé n'est plus « offen »
//   S-KOMM-05 · 423020 rejeu de zitat_senden après retrait du cité
//   S-KOMM-06 · 423030 Verwalter qui peut gérer (interrupteur AUS → rien ne change)
//  Tout est INVENTÉ.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, KONTEN as K, meine, vorOhne } from "./_welt.js";

const M = ["20261111423000_s_komm_team_namen_einmal_je_autor.sql", "20261111423010_s_komm_zitat_nach_bearbeiten.sql",
  "20261111423020_s_komm_gruppe_info_und_zitat_rejeu.sql", "20261111423030_s_komm_gruppe_verwalter_wirksam.sql"];
const W = {};
const q = (db, n, s, a = []) => als(db, n, () => db.query(s, a));
const r = async (db, n, s, a = []) => (await q(db, n, s, a)).rows[0].r;
const c = (db, n, s, a = []) => code(q(db, n, s, a));
const schalter = (db, an) => db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value",
  [JSON.stringify(an ? { "team:verwalter_wirksam": "an" } : {})]);

async function decor(db) {
  const g = await r(db, "tom", "select public.team_gruppe_anlegen('Kolonne', 'unterweisung', $1) r", [[K.anna.sub, K.ben.sub]]);
  // 300 fiches + 3 000 messages « Alle » de 3 auteurs (décor posé hors déclencheurs)
  const fiches = Array.from({ length: 300 }, (_, i) => ({ id: `ma-${i}`, name: `Fiche Nummer ${i}`, funktionen: ["Sipo"] }));
  fiches.push({ id: "anna-a", name: "Anna Katharina Arndt", funktionen: ["Sakra"] });
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value) values ('app:stammdaten', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify({ mitarbeiter: fiches })]);
  await db.query(`insert into public.team_alle_nachrichten (id, von, ts, text, art, dringend)
    select 'masse-' || i, (array[$1, $2, $3]::uuid[])[1 + i % 3], now() - (i || ' minutes')::interval, 'Nachricht ' || i, 'nachricht', false from generate_series(1, 3000) i`,
    [K.tom.sub, K.anna.sub, K.ben.sub]);
  await db.exec("set session_replication_role = origin");
  return g;
}
const messen = async (db, wer, sql, a) => { let best = Infinity, out; for (let i = 0; i < 3; i++) { const t = performance.now(); out = await r(db, wer, sql, a); best = Math.min(best, performance.now() - t); } return { ms: best, out }; };

beforeAll(async () => {
  expect(meine()).toEqual(expect.arrayContaining(M));
  W.vor = await weltAufbauen({ ohne: vorOhne() });   // M9 (01.12) rouges-base-5 : + les migrations plus récentes qui touchent une fonction née dans la plage (hier : ohne: meine())
  W.nach = await weltAufbauen();
  W.gv = await decor(W.vor);
  W.gn = await decor(W.nach);
}, 600000);
afterAll(async () => { await W.vor?.close(); await W.nach?.close(); });

describe("S-KOMM-02 · team_namen_lesen : une fois par auteur", () => {
  it("même résultat qu'avant (alle, gruppe), et la fiche Stammdaten gagne toujours", async () => {
    const v = await messen(W.vor, "anna", "select public.team_namen_lesen('alle') r");
    const n = await messen(W.nach, "anna", "select public.team_namen_lesen('alle') r");
    expect(Object.keys(n.out.nachrichten).length).toBe(3000);
    expect(n.out).toEqual(v.out);
    expect(n.out.nachrichten["masse-1"]).toBe("Anna Katharina Arndt");
    // mesure : avant / après (affichée au rapport) ; borne large pour ne pas dépendre de la machine
    process.stderr.write(`S-KOMM-02 team_namen_lesen('alle') 3000 messages : avant ${v.ms.toFixed(0)} ms · après ${n.ms.toFixed(0)} ms` + "\n");
    expect(n.ms).toBeLessThan(v.ms / 2);
    for (const [db, g] of [[W.vor, W.gv], [W.nach, W.gn]]) await q(db, "tom", "select public.team_gruppe_senden($1, 'namen-0001', 'Hallo')", [g]);
    const gv = await r(W.vor, "anna", "select public.team_namen_lesen('gruppe', $1) r", [W.gv]);
    const gn = await r(W.nach, "anna", "select public.team_namen_lesen('gruppe', $1) r", [W.gn]);
    expect(gn.nachrichten).toEqual(gv.nachrichten);
    expect(Object.values(gn.mitglieder).sort()).toEqual(Object.values(gv.mitglieder).sort());
  });
  it("les gardes n'ont pas bougé : non-membre 42501, chat inconnu 22023, compte désactivé 42501", async () => {
    expect(await c(W.nach, "eva", "select public.team_namen_lesen('gruppe', $1)", [W.gn])).toBe("42501");
    expect(await c(W.nach, "anna", "select public.team_namen_lesen('quatsch')")).toBe("22023");
    expect(await c(W.nach, "cem", "select public.team_namen_lesen('alle')")).toBe("42501");
    expect(await c(W.nach, "anna", "select public.team_namen_lesen('dispo_gruppe')")).toBe("42501");
  });
});

describe("S-KOMM-03 · une citation suit la correction du message cité", () => {
  const spiel = async (db, g) => {
    await q(db, "tom", "select public.team_gruppe_senden($1, 'zit-tom-01', 'Passwort 1234 am Tor')", [g]);
    await q(db, "anna", "select public.team_gruppe_zitat_senden($1, 'zit-anna-01', 'ok', 'zit-tom-01')", [g]);
    await q(db, "tom", "select public.team_nachricht_bearbeiten('gruppe', 'zit-tom-01', 'Bitte am Tor klingeln')");
    await q(db, "tom", "select public.team_alle_senden('zit-a-01', 'Altes Wort')");
    await q(db, "anna", "select public.team_alle_zitat_senden('zit-a-02', $1::jsonb, 'zit-a-01')", [JSON.stringify({ text: "Re" })]);
    await q(db, "tom", "select public.team_nachricht_bearbeiten('alle', 'zit-a-01', 'Neues Wort')");
    return { g: (await r(db, "ben", "select public.team_gruppe_zitate($1) r", [g]))["zit-anna-01"], a: (await r(db, "ben", "select public.team_alle_zitate() r"))["zit-a-02"] };
  };
  it("AVANT : l'ancien texte reste servi ; APRÈS : le texte corrigé", async () => {
    const v = await spiel(W.vor, W.gv), n = await spiel(W.nach, W.gn);
    expect(v.g.text).toBe("Passwort 1234 am Tor");
    expect(v.a.text).toBe("Altes Wort");
    expect(n.g).toMatchObject({ id: "zit-tom-01", text: "Bitte am Tor klingeln" });
    expect(n.a).toMatchObject({ id: "zit-a-01", text: "Neues Wort" });
    expect(JSON.stringify(n)).not.toContain("1234");
  });
  it("un cité NON corrigé garde sa copie ; un cité retiré perd son texte (inchangé)", async () => {
    const db = W.nach, g = W.gn;
    await q(db, "tom", "select public.team_gruppe_senden($1, 'zit-tom-02', 'Morgen 6 Uhr')", [g]);
    await q(db, "anna", "select public.team_gruppe_zitat_senden($1, 'zit-anna-02', 'ja', 'zit-tom-02')", [g]);
    expect((await r(db, "ben", "select public.team_gruppe_zitate($1) r", [g]))["zit-anna-02"].text).toBe("Morgen 6 Uhr");
    await q(db, "tom", "select public.team_gruppe_zurueckziehen('zit-tom-02')");
    const z = (await r(db, "ben", "select public.team_gruppe_zitate($1) r", [g]))["zit-anna-02"];
    expect(z.zurueckgezogen).toBe(true);
    expect(z.text).toBeUndefined();
  });
});

describe("S-KOMM-05 · rejeu d'un envoi avec citation, le cité retiré entre-temps", () => {
  const spiel = async (db, g) => {
    await q(db, "tom", "select public.team_gruppe_senden($1, 'rej-tom-01', 'Zitiert')", [g]);
    await q(db, "anna", "select public.team_gruppe_zitat_senden($1, 'rej-anna-01', 'ok', 'rej-tom-01')", [g]);
    await q(db, "tom", "select public.team_gruppe_zurueckziehen('rej-tom-01')");
    return c(db, "anna", "select public.team_gruppe_zitat_senden($1, 'rej-anna-01', 'ok', 'rej-tom-01')", [g]);
  };
  it("AVANT 22023, APRÈS ok ; un seul message, la citation n'est pas réécrite", async () => {
    expect(await spiel(W.vor, W.gv)).toBe("22023");
    expect(await spiel(W.nach, W.gn)).toBe("ok");
    const z = await W.nach.query("select count(*)::int n, max(zitat ->> 'id') z from public.team_gruppen_nachrichten where id = 'rej-anna-01'");
    expect(z.rows[0]).toEqual({ n: 1, z: "rej-tom-01" });
  });
  it("un PREMIER envoi qui cite un message retiré reste refusé (22023) ; l'id d'autrui reste 42501 ; non-membre 42501", async () => {
    expect(await c(W.nach, "anna", "select public.team_gruppe_zitat_senden($1, 'rej-anna-02', 'ok', 'rej-tom-01')", [W.gn])).toBe("22023");
    expect(await c(W.nach, "ben", "select public.team_gruppe_zitat_senden($1, 'rej-anna-01', 'x', null)", [W.gn])).toBe("42501");
    expect(await c(W.nach, "eva", "select public.team_gruppe_zitat_senden($1, 'rej-eva-001', 'x', null)", [W.gn])).toBe("42501");
  });
});

describe("S-KOMM-04 · nachricht_info : un compte désactivé n'est plus « offen »", () => {
  const spiel = async (db, g) => {
    await q(db, "tom", "select public.team_gruppe_senden($1, 'inf-tom-01', 'Info')", [g]);
    await q(db, "anna", "select public.team_gruppe_gelesen_setzen($1)", [g]);
    await db.query("update public.profiles set aktiv = false where id = $1", [K.ben.sub]);
    try { return await r(db, "tom", "select public.team_gruppe_nachricht_info('inf-tom-01') r"); }
    finally { await db.query("update public.profiles set aktiv = true where id = $1", [K.ben.sub]); }
  };
  it("AVANT : Ben désactivé reste offen ; APRÈS : offen vide, gelesen inchangé", async () => {
    const v = await spiel(W.vor, W.gv), n = await spiel(W.nach, W.gn);
    expect(v.offen).toEqual([{ name: "Ben Bauer" }]);
    expect(n.offen).toEqual([]);
    expect(n.gelesen).toEqual(v.gelesen);
    expect(n.gelesen).toEqual([{ name: "Anna Arndt" }]);
  });
  it("un membre ACTIF qui n'a pas lu reste offen", async () => {
    expect((await r(W.nach, "tom", "select public.team_gruppe_nachricht_info('inf-tom-01') r")).offen).toEqual([{ name: "Ben Bauer" }]);
  });
});

describe("S-KOMM-06 · un groupe garde un Verwalter qui peut gérer (interrupteur)", () => {
  const nurAnna = (db, g) => c(db, "tom", "select public.team_gruppe_mitglieder_setzen($1, '{}', '{}', $2)", [g, [K.anna.sub]]);
  it("AVANT (et interrupteur AUS) : Anna seule Verwalterin passe, le groupe devient orphelin", async () => {
    const g = await r(W.vor, "tom", "select public.team_gruppe_anlegen('Waise', 'allgemein', $1) r", [[K.anna.sub]]);
    expect(await nurAnna(W.vor, g)).toBe("ok");
    expect(await c(W.vor, "tom", "select public.team_gruppe_umbenennen($1, 'Z')", [g])).toBe("42501");
    expect(await c(W.vor, "anna", "select public.team_gruppe_umbenennen($1, 'Z')", [g])).toBe("42501");
    await schalter(W.nach, false);
    const h = await r(W.nach, "tom", "select public.team_gruppe_anlegen('Waise', 'allgemein', $1) r", [[K.anna.sub]]);
    expect(await nurAnna(W.nach, h)).toBe("ok");            // AUS : octet pour octet comme avant
  });
  it("interrupteur AN : refusé 22023, rien n'est écrit ; Tom + Anna Verwalter passe ; Tom ne peut plus partir seul", async () => {
    await schalter(W.nach, true);
    try {
      const g = await r(W.nach, "tom", "select public.team_gruppe_anlegen('Wache', 'allgemein', $1) r", [[K.anna.sub]]);
      expect(await nurAnna(W.nach, g)).toBe("22023");
      expect((await r(W.nach, "tom", "select public.team_gruppe_lesen($1) r", [g])).verwalter).toBe(true);
      expect(await c(W.nach, "tom", "select public.team_gruppe_mitglieder_setzen($1, '{}', '{}', $2)", [g, [K.anna.sub, K.tom.sub]])).toBe("ok");
      expect(await c(W.nach, "tom", "select public.team_gruppe_verlassen($1)", [g])).toBe("22023");
      // avec un second compte Dispo qui peut gérer, Tom peut partir
      expect(await c(W.nach, "tom", "select public.team_gruppe_mitglieder_setzen($1, $2, '{}', $3)", [g, [K.eva.sub], [K.tom.sub, K.eva.sub]])).toBe("ok");
      const evaDarf = (await r(W.nach, "eva", "select public.team_gruppe_lesen($1) r", [g])).verwalter;
      expect(await c(W.nach, "tom", "select public.team_gruppe_verlassen($1)", [g])).toBe(evaDarf ? "ok" : "22023");
      // un Mitarbeiter (qui ne gère pas) part toujours librement
      expect(await c(W.nach, "anna", "select public.team_gruppe_verlassen($1)", [g])).toBe("ok");
    } finally { await schalter(W.nach, false); }
  });
  it("komm_schalter_an n'est appelable ni par anon ni par authenticated", async () => {
    expect(await c(W.nach, "tom", "select public.komm_schalter_an('team:verwalter_wirksam')")).toBe("42501");
    expect(await c(W.nach, null, "select public.komm_schalter_an('team:verwalter_wirksam')")).toBe("42501");
  });
});
