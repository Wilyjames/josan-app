// ============================================================
//  11.11.2026 · M1.t-serveur — 20261111410000 : pièces jointes dans les groupes Team (team_gruppen_anhaenge,
//  team_anhang_senden / team_anhaenge_lesen / team_anhang_lesen), sous un vrai Postgres (PGlite), monde team-t2k.
//  Tout est INVENTÉ (comptes, noms, octets).
//  ① groupe Team : envoi par un membre, lecture par l'autre membre (Mitarbeiter), refus du non-membre et du sorti ;
//  ② « Alle Mitarbeiter » : un Mitarbeiter envoie, tous lisent ; inactif, Testkonto, anon refusés ;
//  ③ « Ganzes Team » : Dispo seulement ; le message d'avant porte le texte ;
//  ④ bornes : type, en-tête, taille (image / vidéo), nom, ort, base64 ;
//  ⑤ collisions : rejeu = { neu: false } sans doublon ; autre auteur ; message déjà parti sans pièce ; atomicité ;
//  ⑥ message retiré : pièce illisible, octets gardés ;
//  ⑦ quota par 24 h ;
//  ⑧ la table est fermée ; la migration n'efface rien, rien pour anon.
//  Rouge sans 410000 : TS_ROT=1.
// ============================================================
import process from "node:process";
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const ANHANG = "20261111410000_team_serveur_gruppen_anhaenge.sql";
const ROT = process.env.TS_ROT === "1";
let db, g, ort;
const id = (n) => KONTEN[n].sub;
const r1 = (wer, sql, p = []) => als(db, wer, () => db.query(sql, p)).then((x) => x.rows[0].r, (e) => e.code);
const su = async (sql, p = []) => (await db.query(sql, p)).rows;

const mitKopf = (hex, n) => { const b = Buffer.alloc(n, 0x20); Buffer.from(hex, "hex").copy(b); return b; };
const JPG = (n = 64) => mitKopf("ffd8ffe000104a464946", n);
const PDF = (n = 64) => mitKopf("255044462d312e34", n);
const MP4 = (n = 64) => mitKopf("000000186674797069736f6d", n);
const datei = (name, mime, buf) => ({ name, mime, daten: buf.toString("base64") });

const senden = (wer, o, mid, inhalt, d) =>
  r1(wer, "select public.team_anhang_senden($1, $2, $3::jsonb, $4::jsonb) r", [o, mid, inhalt == null ? null : JSON.stringify(inhalt), JSON.stringify(d)]);
const liste = (wer, o, seit = null) => r1(wer, "select public.team_anhaenge_lesen($1, $2::timestamptz) r", [o, seit]);
const lesen = (wer, o, mid) => r1(wer, "select public.team_anhang_lesen($1, $2) r", [o, mid]);
const zahl = async (o, mid) => Number((await su("select count(*) n from public.team_gruppen_anhaenge where ort = $1 and nachricht = $2", [o, mid]))[0].n);

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(ANHANG);
  db = await weltAufbauen({ ohne: ROT ? [ANHANG] : [] });
  g = await r1("tom", "select public.team_gruppe_anlegen('Halle', 'allgemein', $1) r", [[id("anna")]]);
  g = typeof g === "object" && g ? g.id || g : g;
  ort = "gruppe:" + g;
}, 600000);
afterAll(async () => { await db?.close(); });

describe("① groupe Team", () => {
  it("Tom envoie une photo sans texte ; Anna (Mitarbeiter, membre) la voit et l'ouvre, octet pour octet", async () => {
    const buf = JPG(5000);
    const r = await senden("tom", ort, "anh-g-0001", {}, datei("  Foto   Halle.jpg ", "image/jpeg", buf));
    expect(r).toEqual({ id: "anh-g-0001", neu: true, anhang: { name: "Foto Halle.jpg", mime: "image/jpeg", groesse: 5000 } });
    // le message d'avant porte le nom comme texte : un client en cache lit au moins cela
    expect((await su("select text, von from public.team_gruppen_nachrichten where id = 'anh-g-0001'"))[0]).toEqual({ text: "Foto Halle.jpg", von: id("tom") });
    expect(await liste("anna", ort)).toEqual({ "anh-g-0001": { name: "Foto Halle.jpg", mime: "image/jpeg", groesse: 5000 } });
    const a = await lesen("anna", ort, "anh-g-0001");
    expect(a.name).toBe("Foto Halle.jpg");
    expect(Buffer.from(a.daten, "base64").equals(buf)).toBe(true);
    expect(a.daten).not.toMatch(/\n/);
  });
  it("Anna répond avec un PDF, un texte et une citation", async () => {
    const r = await senden("anna", ort, "anh-g-0002", { text: "Plan anbei", zitat: "anh-g-0001" }, datei("Plan.pdf", "application/pdf", PDF(900)));
    expect(r.neu).toBe(true);
    const z = (await su("select text, zitat from public.team_gruppen_nachrichten where id = 'anh-g-0002'"))[0];
    expect(z.text).toBe("Plan anbei");
    expect(z.zitat.id).toBe("anh-g-0001");
    expect(Object.keys(await liste("tom", ort)).sort()).toEqual(["anh-g-0001", "anh-g-0002"]);
  });
  it("non-membre (Ben, Eva), inactif, Testkonto, anon : ni envoi, ni liste, ni octets", async () => {
    for (const wer of ["ben", "eva", "cem", "alt", "probe", null]) {
      expect(await senden(wer, ort, "anh-g-fremd", {}, datei("x.jpg", "image/jpeg", JPG()))).toBe("42501");
      expect(await lesen(wer, ort, "anh-g-0001")).toBe("42501");
      const l = await liste(wer, ort);
      expect(l === null || l === "42501").toBe(true);
    }
    expect(await zahl(ort, "anh-g-fremd")).toBe(0);
    expect((await su("select count(*) n from public.team_gruppen_nachrichten where id = 'anh-g-fremd'"))[0].n).toBe(0);
  });
  it("une pièce ne se lit pas par un autre fil ; un id inconnu répond comme un refus", async () => {
    expect(await lesen("tom", "alle", "anh-g-0001")).toBe("42501");
    expect(await lesen("tom", "dispo", "anh-g-0001")).toBe("42501");
    expect(await lesen("tom", ort, "gibt-es-nicht")).toBe("42501");
  });
  it("dringend : seulement le Verwalter, comme team_gruppe_dringend_senden", async () => {
    expect(await senden("anna", ort, "anh-g-dr-1", { dringend: true }, datei("d.jpg", "image/jpeg", JPG()))).toBe("42501");
    expect((await senden("tom", ort, "anh-g-dr-2", { dringend: true, text: "Sofort" }, datei("d.jpg", "image/jpeg", JPG()))).neu).toBe(true);
    expect((await su("select dringend from public.team_gruppen_nachrichten where id = 'anh-g-dr-2'"))[0].dringend).toBe(true);
    expect(await zahl(ort, "anh-g-dr-1")).toBe(0);
  });
});

describe("② Alle Mitarbeiter", () => {
  it("Anna (Mitarbeiter) envoie un PDF ; Tom et Ben le lisent", async () => {
    const buf = PDF(1200);
    expect((await senden("anna", "alle", "anh-a-0001", { text: "Aushang" }, datei("Aushang.pdf", "application/pdf", buf))).neu).toBe(true);
    for (const wer of ["tom", "ben"]) {
      expect((await liste(wer, "alle"))["anh-a-0001"]).toEqual({ name: "Aushang.pdf", mime: "application/pdf", groesse: 1200 });
      expect(Buffer.from((await lesen(wer, "alle", "anh-a-0001")).daten, "base64").equals(buf)).toBe(true);
    }
  });
  it("inactif, Testkonto, anon : refus", async () => {
    for (const wer of ["cem", "alt", "probe", null]) {
      expect(await senden(wer, "alle", "anh-a-fremd", {}, datei("x.jpg", "image/jpeg", JPG()))).toBe("42501");
      expect(await lesen(wer, "alle", "anh-a-0001")).toBe("42501");
    }
  });
  it("« depuis » : une lecture après l'instant de la pièce ne la rend plus", async () => {
    const am = (await su("select am + interval '1 second' t from public.team_gruppen_anhaenge where ort = 'alle' and nachricht = 'anh-a-0001'"))[0].t;
    expect(await liste("tom", "alle", am)).toEqual({});
  });
});

describe("③ Ganzes Team (Dispo)", () => {
  it("Tom envoie une photo ; Eva la lit ; un Mitarbeiter n'entre pas", async () => {
    expect((await senden("tom", "dispo", "anh-d-0001", { text: "Tor 3" }, datei("Tor.jpg", "image/jpeg", JPG(700)))).neu).toBe(true);
    expect((await su("select inhalt ->> 'text' t, inhalt ? 'dateiId' d from public.dispo_gruppe_nachrichten where id = 'anh-d-0001'"))[0]).toEqual({ t: "Tor 3", d: false });
    expect((await liste("eva", "dispo"))["anh-d-0001"].groesse).toBe(700);
    expect((await lesen("eva", "dispo", "anh-d-0001")).mime).toBe("image/jpeg");
    expect(await senden("anna", "dispo", "anh-d-fremd", {}, datei("x.jpg", "image/jpeg", JPG()))).toBe("42501");
    expect(await lesen("anna", "dispo", "anh-d-0001")).toBe("42501");
    expect(await liste("anna", "dispo")).toBe(null);
  });
  it("pas de pièce sur une Sprachnachricht ni un Verweis", async () => {
    expect(await senden("tom", "dispo", "anh-d-audio", { art: "audio" }, datei("x.jpg", "image/jpeg", JPG()))).toBe("22023");
    expect((await su("select count(*) n from public.dispo_gruppe_nachrichten where id = 'anh-d-audio'"))[0].n).toBe(0);
  });
});

describe("④ bornes", () => {
  const f = (d, mid = "anh-b-0001", o = "alle") => senden("tom", o, mid, {}, d);
  it("type hors liste, en-tête qui ne correspond pas, base64 illisible", async () => {
    expect(await f(datei("a.txt", "text/plain", Buffer.from("hallo hallo hallo")))).toBe("22023");
    expect(await f(datei("a.svg", "image/svg+xml", JPG()))).toBe("22023");
    expect(await f(datei("a.jpg", "image/jpeg", PDF()))).toBe("22023");
    expect(await f(datei("a.pdf", "application/pdf", JPG()))).toBe("22023");
    expect(await f({ name: "a.jpg", mime: "image/jpeg", daten: "%%%kein-base64%%%" })).toBe("22023");
    expect(await f({ name: "a.jpg", mime: "image/jpeg" })).toBe("22023");
  });
  it("image : 2 600 000 octets passent, un de plus non ; vidéo : jusqu'à 6 000 000", async () => {
    expect((await f(datei("gross.jpg", "image/jpeg", JPG(2600000)), "anh-b-gross")).neu).toBe(true);
    expect(await f(datei("zu-gross.jpg", "image/jpeg", JPG(2600001)), "anh-b-zugross")).toBe("22023");
    expect((await f(datei("film.mp4", "video/mp4", MP4(2700000)), "anh-b-film")).neu).toBe(true);
    expect(await f(datei("film.mp4", "video/mp4", MP4(6000001)), "anh-b-filmzu")).toBe("22023");
  }, 120000);
  it("nom : vide, trop long, avec chemin ; ort et id mal formés", async () => {
    expect(await f(datei("   ", "image/jpeg", JPG()))).toBe("22023");
    expect(await f(datei("x".repeat(201), "image/jpeg", JPG()))).toBe("22023");
    expect(await f(datei("../etc/x.jpg", "image/jpeg", JPG()))).toBe("22023");
    expect(await f(datei("a.jpg", "image/jpeg", JPG()), "anh-b-0001", "gruppe:nicht-uuid")).toBe("22023");
    expect(await f(datei("a.jpg", "image/jpeg", JPG()), "anh-b-0001", "team")).toBe("22023");
    expect(await f(datei("a.jpg", "image/jpeg", JPG()), "kurz")).toBe("22023");
  });
  it("aucun de ces refus n'a laissé de message (atomicité)", async () => {
    expect((await su("select count(*) n from public.team_alle_nachrichten where id in ('anh-b-0001', 'anh-b-zugross', 'anh-b-filmzu', 'kurz')"))[0].n).toBe(0);
  });
});

describe("⑤ collisions", () => {
  it("rejeu du même envoi : { neu: false }, une seule pièce, un seul message, les octets d'origine", async () => {
    const d1 = datei("eins.jpg", "image/jpeg", JPG(300));
    expect((await senden("anna", ort, "anh-c-0001", { text: "einmal" }, d1)).neu).toBe(true);
    const r = await senden("anna", ort, "anh-c-0001", { text: "nochmal" }, datei("zwei.jpg", "image/jpeg", JPG(400)));
    expect(r).toEqual({ id: "anh-c-0001", neu: false, anhang: { name: "eins.jpg", mime: "image/jpeg", groesse: 300 } });
    expect(await zahl(ort, "anh-c-0001")).toBe(1);
    expect((await su("select text from public.team_gruppen_nachrichten where id = 'anh-c-0001'"))[0].text).toBe("einmal");
  });
  it("le même id par un autre auteur : 42501, rien ne change", async () => {
    expect(await senden("tom", ort, "anh-c-0001", {}, datei("drei.jpg", "image/jpeg", JPG()))).toBe("42501");
    expect((await lesen("tom", ort, "anh-c-0001")).name).toBe("eins.jpg");
  });
  it("un message déjà parti SANS pièce ne reçoit pas de pièce après coup", async () => {
    await als(db, "anna", () => db.query("select public.team_gruppe_senden($1, 'anh-c-text', 'nur Text')", [g]));
    expect(await senden("anna", ort, "anh-c-text", {}, datei("spaet.jpg", "image/jpeg", JPG()))).toBe("22023");
    expect(await zahl(ort, "anh-c-text")).toBe(0);
    await als(db, "tom", () => db.query("select public.team_alle_senden('anh-c-atext', '{\"text\":\"nur Text\"}'::jsonb)"));
    expect(await senden("tom", "alle", "anh-c-atext", {}, datei("spaet.jpg", "image/jpeg", JPG()))).toBe("22023");
    expect(await senden("anna", "alle", "anh-c-atext", {}, datei("spaet.jpg", "image/jpeg", JPG()))).toBe("42501");
    expect(await zahl("alle", "anh-c-atext")).toBe(0);
  });
  it("le même id dans deux fils : deux pièces distinctes (clé ort + message)", async () => {
    expect((await senden("tom", "dispo", "anh-c-0001", {}, datei("dispo.jpg", "image/jpeg", JPG(111)))).neu).toBe(true);
    expect((await lesen("tom", "dispo", "anh-c-0001")).groesse).toBe(111);
    expect((await lesen("tom", ort, "anh-c-0001")).groesse).toBe(300);
  });
});

describe("⑥ message retiré, membre sorti", () => {
  it("retiré : plus dans la liste, octets refusés, la ligne reste en base", async () => {
    await als(db, "tom", () => db.query("select public.team_gruppe_zurueckziehen('anh-g-0001')"));
    expect(Object.keys(await liste("anna", ort))).not.toContain("anh-g-0001");
    expect(await lesen("anna", ort, "anh-g-0001")).toBe("42501");
    expect(await lesen("tom", ort, "anh-g-0001")).toBe("42501");
    expect(await zahl(ort, "anh-g-0001")).toBe(1);
    await als(db, "anna", () => db.query("select public.team_alle_zurueckziehen('anh-a-0001')"));
    expect(await lesen("tom", "alle", "anh-a-0001")).toBe("42501");
    expect(await zahl("alle", "anh-a-0001")).toBe(1);
  });
  it("Anna sort du groupe : plus de lecture ni d'envoi", async () => {
    await als(db, "anna", () => db.query("select public.team_gruppe_verlassen($1)", [g]));
    expect(await lesen("anna", ort, "anh-g-0002")).toBe("42501");
    expect(await liste("anna", ort)).toBe(null);
    expect(await senden("anna", ort, "anh-g-nach", {}, datei("x.jpg", "image/jpeg", JPG()))).toBe("42501");
  });
});

describe("⑦ quota", () => {
  it("40 pièces en 24 h : la 41e est refusée (54000), sans message", async () => {
    await su(`insert into public.team_gruppen_anhaenge (ort, nachricht, von, name, mime, groesse, daten)
              select 'alle', 'quota-' || i, $1, 'q.jpg', 'image/jpeg', 12, decode('ffd8ffe000104a4649462020', 'hex') from generate_series(1, 40) i`, [id("ben")]);
    expect(await senden("ben", "alle", "anh-q-0041", {}, datei("x.jpg", "image/jpeg", JPG()))).toBe("54000");
    expect((await su("select count(*) n from public.team_alle_nachrichten where id = 'anh-q-0041'"))[0].n).toBe(0);
    // les pièces d'hier ne comptent plus
    await su("update public.team_gruppen_anhaenge set am = now() - interval '25 hours' where von = $1", [id("ben")]);
    expect((await senden("ben", "alle", "anh-q-0041", {}, datei("x.jpg", "image/jpeg", JPG()))).neu).toBe(true);
  });
});

describe("⑧ la table et la migration", () => {
  it("la table est fermée aux comptes : ni lecture ni écriture directe", async () => {
    // Supabase accorde les droits de table par défaut (supabaseTischrechte) : c'est la RLS SANS policy qui ferme —
    // aucune ligne visible, aucune ligne modifiable, aucune insertion.
    const vorher = (await su("select count(*) n, count(*) filter (where name = 'x') x from public.team_gruppen_anhaenge"))[0];
    expect(vorher.n).toBeGreaterThan(5);
    for (const wer of ["tom", "anna", null]) {
      const n = await r1(wer, "select count(*) r from public.team_gruppen_anhaenge");
      expect(n === 0 || n === "42501").toBe(true);
      const u = await als(db, wer, () => db.query("update public.team_gruppen_anhaenge set name = 'x'")).then((x) => x.affectedRows, (e) => e.code);
      expect(u === 0 || u === "42501").toBe(true);
      const i = await als(db, wer, () => db.query("insert into public.team_gruppen_anhaenge (ort, nachricht, von, name, mime, groesse, daten) values ('alle', 'direkt-1', $1, 'x.jpg', 'image/jpeg', 12, decode('ffd8ffe000104a4649462020', 'hex'))", [id("tom")])).then(() => "ok", (e) => e.code);
      expect(i).toBe("42501");
    }
    expect((await su("select count(*) n, count(*) filter (where name = 'x') x from public.team_gruppen_anhaenge"))[0]).toEqual({ n: vorher.n, x: 0 });
    expect((await su("select relrowsecurity r from pg_class where oid = 'public.team_gruppen_anhaenge'::regclass"))[0].r).toBe(true);
    expect((await su("select klasse from public.tabellen_klassen where tabelle = 'team_gruppen_anhaenge'"))[0].klasse).toBe("betrieb");
  });
  it("les fonctions internes ne sont pas ouvertes aux comptes", async () => {
    expect(await r1("tom", "select public.team_anhang_ort_tor('alle') r")).toBe("42501");
    expect(await r1("tom", "select public.team_anhang_grenze('image/jpeg') r")).toBe("42501");
    expect(await r1("tom", "select public.team_anhang_kopf_passt('image/jpeg', '\\xffd8ff'::bytea) r")).toBe("42501");
  });
  it("additive : aucun DELETE, DROP, TRUNCATE ; rien pour anon ; aucune fonction d'avant redéfinie", () => {
    const roh = readFileSync(new URL("../../../supabase/migrations/" + ANHANG, import.meta.url), "utf8");
    const sql = roh.replace(/--[^\n]*/g, "").replace(/'(?:[^']|'')*'/g, "''");
    expect(sql).not.toMatch(/\bdelete\b|\bdrop\b|\btruncate\b/i);
    expect(sql).not.toMatch(/grant[^;]*to[^;]*\banon\b/);
    const neu = [...sql.matchAll(/create or replace function public\.([a-z_]+)\(/g)].map((m) => m[1]).sort();
    expect(neu).toEqual(["team_anhaenge_lesen", "team_anhang_grenze", "team_anhang_kopf_passt", "team_anhang_lesen", "team_anhang_ort_tor", "team_anhang_senden"]);
  });
});
