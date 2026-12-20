// ============================================================
//  11.11.2026 · M2.s-komm · LOT 2 — cloche, Mitteilungen, Schwarzes Brett, sous un
//  vrai Postgres (PGlite). VOR = sans les migrations 423xxx, NACH = avec.
//   S-KOMM-07 · 423100 glocke_meldungen hors bureau : même résultat, par les index
//   S-KOMM-08 · 423110 le destinataire n'annule plus un retrait (interrupteur)
//   S-KOMM-09 · 423110 le Mitarbeiter ne réécrit plus la Mitteilung de la Dispo (interrupteur)
//   S-KOMM-10 · 423120 compte désactivé : plus de canal, plus de Schwarzes Brett (interrupteur)
//   S-KOMM-11 · 423120 cloche d'un message direct : retirée par ses deux bouts seulement (interrupteur)
//  Chaque interrupteur AUS = comportement d'avant. Tout est INVENTÉ.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, alsJwt, code, KONTEN as K, meine, schalter, fiche } from "./_welt.js";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

const M = ["20261111423100_s_komm_glocke_meldungen_adressen_index.sql", "20261111423110_s_komm_glocke_mitteilung_schutz.sql", "20261111423120_s_komm_konto_inaktiv_und_dm_glocke.sql"];
const W = {};
const q = (db, n, s, a = []) => alsJwt(db, n, () => db.query(s, a));
const c = (db, n, s, a = []) => code(q(db, n, s, a));
const zahl = async (db, n, s, a = []) => (await q(db, n, s, a)).rows.length;

async function decor(db) {
  const o = { anna: await fiche(db, "anna"), ben: await fiche(db, "ben") };
  // 20 000 cloches de 40 autres Mitarbeiter + quelques-unes pour Anna (toutes les formes d'adresse)
  await db.exec(`insert into auth.users (id, email) select ('00000000-0000-4000-8000-00001142'||lpad(g::text,4,'0'))::uuid, 'm'||g||'@skomm.test' from generate_series(1,40) g;
    insert into public.profiles (id, email, role, name, aktiv, mitarbeiter_id) select ('00000000-0000-4000-8000-00001142'||lpad(g::text,4,'0'))::uuid, 'm'||g||'@skomm.test', 'mitarbeiter', 'M'||g, true, 'm-'||g from generate_series(1,40) g;
    insert into public.notifications (empfaenger_id, an, typ, titel, text, quelle_id, created_at, push_gesendet_am)
      select ('00000000-0000-4000-8000-00001142'||lpad((1+g%40)::text,4,'0'))::uuid, 'ma:m-'||(1+g%40), 'nachricht', 'Titel '||g, repeat('Text ',20), 'vol-'||g, now()-(g||' minutes')::interval, now() from generate_series(1,20000) g;`);
  await db.query(`insert into public.notifications (empfaenger_id, an, typ, titel, quelle_id, push_gesendet_am) values
     ($1, null, 'nachricht', 'par empfaenger', 'a-emp', now()), (null, 'ma:*', 'nachricht', 'à tous les MA', 'a-stern', now()),
     (null, 'ma:anna-a', 'nachricht', 'par ma:id', 'a-ma', now()), (null, $2, 'nachricht', 'par konto', 'a-konto', now()),
     (null, 'ma:ben-b', 'nachricht', 'pour Ben', 'b-ma', now()), (null, 'dispo:verwaltung', 'nachricht', 'bureau', 'd-verw', now()),
     ($3, null, 'nachricht', 'message direct', 'dm:tom-eva-1', now())`, [K.anna.sub, "konto:" + K.anna.sub, K.eva.sub]);
  await db.query("update public.notifications set absender_id = $1 where quelle_id = 'dm:tom-eva-1'", [K.tom.sub]);
  await db.exec("analyze public.notifications");
  o.mit = (await db.query("insert into public.mitteilungen (mitarbeiter_id, richtung, von_name, text) values ($1, 'dispo', 'Tom Leiter', 'Du arbeitest Samstag') returning id", [o.anna])).rows[0].id;
  o.eig = (await db.query("insert into public.mitteilungen (mitarbeiter_id, richtung, von_name, text) values ($1, 'ma', 'Anna Arndt', 'Ich komme später') returning id", [o.anna])).rows[0].id;
  await db.query("insert into public.anschlaege (titel, von) values ('Für alle', 'Tom')");
  return o;
}
const glocke = async (db, wer) => (await q(db, wer, "select quelle_id, an, titel from public.glocke_meldungen(null) order by quelle_id")).rows;
const messen = async (fn) => { let b = Infinity; for (let i = 0; i < 4; i++) { const t = performance.now(); await fn(); b = Math.min(b, performance.now() - t); } return b; };

beforeAll(async () => {
  expect(meine()).toEqual(expect.arrayContaining(M));
  // 12.11.2026 (M2 lot cloche) : VOR reste « avant 423100 » — une migration plus récente qui redéfinit
  // glocke_meldungen (et en reprend le corps 423100) est retirée de VOR avec la plage, sinon VOR la porte déjà.
  const spaeter = migrationsListe().filter((f) => f > M[0] && !meine().includes(f)
    && (/function\s+public\.glocke_meldungen\b/i.test(fs.readFileSync(path.join(process.cwd(), "supabase/migrations", f), "utf8")) || brauchtPlage(f)));   // M9 (01.12) : VOR retire aussi une migration plus récente qui touche une fonction NÉE dans la plage (3ed16038a3 : 20261130230300 révoque team_tausch_lesen_seite, née en 423410 — VOR ne la porte pas) (hier : seule la redéfinition de glocke_meldungen)
  W.vor = await weltAufbauen({ ohne: [...meine(), ...spaeter] });
  W.nach = await weltAufbauen();
  W.ov = await decor(W.vor);
  W.on = await decor(W.nach);
}, 600000);
afterAll(async () => { await W.vor?.close(); await W.nach?.close(); });

describe("S-KOMM-07 · glocke_meldungen hors bureau", () => {
  it("Anna lit exactement les mêmes cloches qu'avant (4 formes d'adresse), jamais celles de Ben ni du bureau", async () => {
    const v = await glocke(W.vor, "anna"), n = await glocke(W.nach, "anna");
    expect(n).toEqual(v);
    expect(n.map((x) => x.quelle_id)).toEqual(["a-emp", "a-konto", "a-ma", "a-stern"]);
  });
  it("le bureau lit toujours tout, à l'identique", async () => {
    const v = await glocke(W.vor, "tom"), n = await glocke(W.nach, "tom");
    expect(n.length).toBe(v.length);
    expect(n.length).toBeGreaterThan(20000);
    expect(n.slice(0, 50)).toEqual(v.slice(0, 50));
  });
  it("mesure : plus de parcours entier pour un Mitarbeiter", async () => {
    const v = await messen(() => glocke(W.vor, "anna")), n = await messen(() => glocke(W.nach, "anna"));
    process.stderr.write(`S-KOMM-07 glocke_meldungen (Mitarbeiter, 20 007 cloches en base) : avant ${v.toFixed(1)} ms · après ${n.toFixed(1)} ms` + "\n");
    expect(n).toBeLessThan(v);
    const p = (await W.nach.query(`explain select n.id from public.notifications n where n.quelle_id is not null and n.zurueckgezogen_am is null
      and n.typ <> 'push_probe' and ((n.empfaenger_id is not null and n.empfaenger_id = $1) or n.an = any ($2::text[]))`, [K.anna.sub, ["ma:*", "ma:anna-a"]])).rows.map((r) => r["QUERY PLAN"]).join("\n");
    expect(p).not.toMatch(/Seq Scan/);
  });
});

describe("S-KOMM-08 · le destinataire et le retrait d'une cloche", () => {
  const spiel = async (db) => {
    await db.query("update public.notifications set zurueckgezogen_am = now() where quelle_id = 'a-emp'");
    const r = await c(db, "anna", "update public.notifications set zurueckgezogen_am = null where quelle_id = 'a-emp' and empfaenger_id = $1", [K.anna.sub]);
    const da = (await db.query("select zurueckgezogen_am is null frei from public.notifications where quelle_id = 'a-emp'")).rows[0].frei;
    await db.query("update public.notifications set zurueckgezogen_am = null where quelle_id = 'a-emp'");
    return { r, da };
  };
  it("AVANT et interrupteur AUS : Anna annule le retrait", async () => {
    expect(await spiel(W.vor)).toEqual({ r: "ok", da: true });
    expect(await spiel(W.nach)).toEqual({ r: "ok", da: true });
  });
  it("interrupteur AN : 42501, le retrait tient ; lire et accuser restent permis ; le RPC de retrait marche", async () => {
    await schalter(W.nach, { "glocke:empfaenger_schutz": "an" });
    try {
      expect(await spiel(W.nach)).toEqual({ r: "42501", da: false });
      expect(await c(W.nach, "anna", "update public.notifications set sichtbar_ab = now() - interval '1 day' where quelle_id = 'a-emp' and empfaenger_id = $1", [K.anna.sub])).toBe("42501");
      expect(await c(W.nach, "anna", "update public.notifications set gelesen_am = now(), bestaetigt_am = now(), deadline = now() where quelle_id = 'a-emp' and empfaenger_id = $1", [K.anna.sub])).toBe("ok");
      expect((await q(W.nach, "anna", "select public.glocke_zurueckziehen(array['a-emp']) r")).rows[0].r).toBe(1);
      await W.nach.query("update public.notifications set zurueckgezogen_am = null where quelle_id = 'a-emp'");
    } finally { await schalter(W.nach, { "glocke:empfaenger_schutz": null }); }
  });
});

describe("S-KOMM-09 · le Mitarbeiter et la Mitteilung de la Dispo", () => {
  const text = async (db, id) => (await db.query("select text, von_name, gelesen_ma, gelesen_dispo from public.mitteilungen where id = $1", [id])).rows[0];
  it("AVANT et interrupteur AUS : Anna réécrit le texte et l'expéditeur", async () => {
    for (const [db, o] of [[W.vor, W.ov], [W.nach, W.on]]) {
      expect(await c(db, "anna", "update public.mitteilungen set text = 'Du hast Samstag frei', von_name = 'Chef' where id = $1", [o.mit])).toBe("ok");
      expect(await text(db, o.mit)).toMatchObject({ text: "Du hast Samstag frei", von_name: "Chef" });
      await db.query("update public.mitteilungen set text = 'Du arbeitest Samstag', von_name = 'Tom Leiter' where id = $1", [o.mit]);
    }
  });
  it("interrupteur AN : texte 42501 ; accusé de lecture ok ; sa propre Mitteilung : texte ok, gelesen_dispo 42501", async () => {
    await schalter(W.nach, { "mitteilungen:ma_schutz": "an" });
    try {
      const o = W.on;
      expect(await c(W.nach, "anna", "update public.mitteilungen set text = 'Du hast Samstag frei' where id = $1", [o.mit])).toBe("42501");
      expect(await c(W.nach, "anna", "update public.mitteilungen set gelesen_dispo = true where id = $1", [o.mit])).toBe("42501");
      expect(await c(W.nach, "anna", "update public.mitteilungen set gelesen_ma = true where id = $1", [o.mit])).toBe("ok");
      expect(await text(W.nach, o.mit)).toMatchObject({ text: "Du arbeitest Samstag", von_name: "Tom Leiter", gelesen_ma: true });
      expect(await c(W.nach, "anna", "update public.mitteilungen set text = 'Ich komme um 8' where id = $1", [o.eig])).toBe("ok");
      expect(await c(W.nach, "anna", "update public.mitteilungen set gelesen_dispo = true where id = $1", [o.eig])).toBe("42501");
      expect(await c(W.nach, "anna", "update public.mitteilungen set von_name = 'Tom Leiter' where id = $1", [o.eig])).toBe("42501");
      // Ben ne touche toujours rien d'Anna (RLS, inchangé)
      expect((await q(W.nach, "ben", "update public.mitteilungen set gelesen_ma = false where id = $1", [o.mit])).affectedRows).toBe(0);
    } finally { await schalter(W.nach, { "mitteilungen:ma_schutz": null }); }
  });
});

describe("S-KOMM-10 · compte désactivé", () => {
  const sicht = async (db, wer) => ({
    glocke: await zahl(db, wer, "select 1 from public.notifications where quelle_id = 'd-verw'"),
    brett: await zahl(db, wer, "select 1 from public.anschlaege"),
    kanaele: (await q(db, wer, "select public.eigene_meldungs_kanaele() k")).rows[0].k.length,
  });
  it("AVANT et interrupteur AUS : Alt (désactivé) lit la cloche de son ancien profil et le Schwarzes Brett", async () => {
    const v = await sicht(W.vor, "alt");
    expect(v).toMatchObject({ glocke: 1, brett: 1 });
    expect(await sicht(W.nach, "alt")).toEqual(v);
  });
  it("interrupteur AN : Alt n'a plus rien ; un compte actif garde tout, à l'identique", async () => {
    const tomVor = await sicht(W.nach, "tom"), annaVor = await sicht(W.nach, "anna");
    await schalter(W.nach, { "komm:konto_inaktiv_zu": "an" });
    try {
      expect(await sicht(W.nach, "alt")).toEqual({ glocke: 0, brett: 0, kanaele: 0 });
      expect(await sicht(W.nach, "cem")).toMatchObject({ brett: 0, kanaele: 0 });
      expect(await sicht(W.nach, "tom")).toEqual(tomVor);
      expect(await sicht(W.nach, "anna")).toEqual(annaVor);
      expect(annaVor.brett).toBe(1);
    } finally { await schalter(W.nach, { "komm:konto_inaktiv_zu": null }); }
  });
});

describe("S-KOMM-11 · la cloche d'un message direct", () => {
  const frei = (db) => db.query("update public.notifications set zurueckgezogen_am = null where quelle_id = 'dm:tom-eva-1'");
  const zieh = async (db, wer) => (await q(db, wer, "select public.glocke_zurueckziehen(array['dm:tom-eva-1']) r")).rows[0].r;
  it("AVANT et interrupteur AUS : Lea (tiers, bureau) retire la cloche du message de Tom à Eva", async () => {
    expect(await zieh(W.vor, "lea")).toBe(1);
    expect(await zieh(W.nach, "lea")).toBe(1);
    await frei(W.nach);
  });
  it("interrupteur AN : le tiers 0 ; la destinataire 1 ; l'émetteur 1", async () => {
    await schalter(W.nach, { "glocke:dm_zurueckziehen": "an" });
    try {
      expect(await zieh(W.nach, "lea")).toBe(0);
      expect(await zieh(W.nach, "eva")).toBe(1);
      await frei(W.nach);
      expect(await zieh(W.nach, "tom")).toBe(1);
      await frei(W.nach);
      // une cloche ordinaire reste retirable par le bureau, comme avant
      expect((await q(W.nach, "lea", "select public.glocke_zurueckziehen(array['vol-1']) r")).rows[0].r).toBe(1);
    } finally { await schalter(W.nach, { "glocke:dm_zurueckziehen": null }); }
  });
});

// M9 (01.12) : une migration hors plage, postérieure, qui nomme une fonction créée par la plage et par aucune migration antérieure ne se joue pas dans un monde sans la plage.
function brauchtPlage(f) {
  const lies = (x) => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", x), "utf8");
  const namen = (x) => [...lies(x).matchAll(/create\s+(?:or\s+replace\s+)?function\s+public\.(\w+)/gi)].map((m) => m[1]);
  const vorher = new Set(migrationsListe().filter((x) => x < M[0]).flatMap(namen));
  const neu = [...new Set(meine().flatMap(namen))].filter((n) => !vorher.has(n));
  const t = lies(f);
  return neu.some((n) => new RegExp(`public\\.${n}\\b`).test(t));
}
