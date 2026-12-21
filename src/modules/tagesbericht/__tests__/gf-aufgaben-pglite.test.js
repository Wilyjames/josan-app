// ============================================================
//  TAGESBERICHT · HOTFIX 27.11 « la GF modifie les Aufgaben de tout le monde » — sous un vrai Postgres (PGlite).
//  Le monde : TOUTES les migrations du dépôt (aucune neuve : le droit existe déjà, tagesbericht_konto() = 'leitung'
//  par sonder.vollzugriff, et tagesbericht_stamm_schreiben n'ouvre l'op « thema » qu'à la leitung).
//  Données INVENTÉES, rôles seulement.
//   ① la GF (drole chefin, hors rédaction depuis 20261127110000) ajoute, renomme (clore la veille + ouvrir aujourd'hui),
//      réordonne et retire une Aufgabe d'une Funktion qu'elle ne porte pas ; l'Administrator aussi
//   ② la personne concernée voit le changement dans SON Tagesbericht à partir d'aujourd'hui (Berlin) ; hier garde
//      l'ancien titre (l'entrée écrite hier pointe toujours la tâche d'hier) ; un renommage sur place d'une tâche qui
//      porte une entrée reste refusé (22023) — l'histoire n'est jamais réécrite
//   ③ un compte Büro (disposition, sans sonder.vollzugriff) ne peut toujours rien écrire au Stamm (42501)
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/team-t2k/_welt.js";

const uid = (i) => `00000000-0000-4000-8000-0000112713${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:    { sub: uid(1), email: "leitung-a@tbga.test", drole: "chefin",     droles: ["chefin", "einsatzleiter"], name: "Leitung A" },
  admin: { sub: uid(2), email: "admin-b@tbga.test",   drole: "master",     droles: ["master"],                  name: "Admin B" },
  bea:   { sub: uid(3), email: "person-c@tbga.test",  drole: "verwaltung", droles: ["verwaltung"],              name: "Person C" },
  bob:   { sub: uid(4), email: "person-d@tbga.test",  drole: "verwaltung", droles: ["verwaltung"],              name: "Person D" },
});
const T = Object.freeze({ a: uid(31), b: uid(32), c: uid(33), neu: uid(34), umb: uid(35) });

let db, HEUTE, GESTERN;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: K[wer].sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const stamm = (wer, ops) => als(wer, () => q("select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify(ops)])).then((r) => r[0].r);
const meldung = async (p) => { try { await p; return "ok"; } catch (e) { return `${e.code} ${e.message}`; } };
/** Les Aufgaben d'une personne un jour donné (la règle du serveur : tagesbericht_themen_am), titres dans l'ordre. */
const aufgabenAm = async (wer, datum) => (await q(`select t.titel from public.tagesbericht_themen_am($1, $2::date) x
    join public.tagesbericht_themen t on t.id = x.thema_id order by t.position, t.titel`, [K[wer].sub, datum])).map((r) => r.titel);
/** Ce que « Mein Tagesbericht » de la personne reçoit (sa propre lecture) : les tâches en vigueur ce jour-là. */
const meinTag = async (wer, datum) => {
  const r = await als(wer, () => q("select public.tagesbericht_lesen(null, $1::date, $1::date) r", [datum])).then((x) => x[0].r);
  return (r.themen || []).filter((t) => t.gueltig_ab <= datum && (!t.gueltig_bis || t.gueltig_bis >= datum))
    .sort((a, b) => a.position - b.position).map((t) => t.titel);
};
const thema = (id, titel, position, gueltig_ab, extra = {}) => ({ art: "thema", id, funktion_id: "tank", titel, position, gueltig_ab, gueltig_bis: null, archiviert: false, ...extra });

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [] });
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, droles, name, aktiv) values ($1, $2, 'disposition', $3, $4, $5, true)",
      [k.sub, k.email, k.drole, k.droles, k.name]);
  }
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`,
  [JSON.stringify({ "tagesbericht:modul": "an" })]);
  HEUTE = (await eins("select public.tagesbericht_heute()::text d")).d;
  GESTERN = (await eins("select (public.tagesbericht_heute() - 1)::text d")).d;
  // le Stamm de départ (posé par l'Administrator) : Bea porte « Tank » ; trois Aufgaben depuis le 1.1.
  await stamm("admin", [
    { art: "funktion", id: "tank", name: "Tank", position: 1 },
    { art: "zuordnung", id: uid(21), profil_id: K.bea.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-01-01" },
    thema(T.a, "Tankkarten prüfen", 0, "2026-01-01"),
    thema(T.b, "Belege ablegen", 1, "2026-01-01"),
    thema(T.c, "Lieferscheine", 2, "2026-01-01"),
  ]);
  // hier, Bea a écrit sur « Tankkarten prüfen » (posé directement : seul l'historique compte ici)
  const tag = await eins("insert into public.tagesbericht_tage (profil_id, datum, status) values ($1, $2::date, 'buero') returning id", [K.bea.sub, GESTERN]);
  await q("insert into public.tagesbericht_eintraege (tag_id, thema_id, erledigt) values ($1, $2, 'erledigt')", [tag.id, T.a]);
}, 600_000);
afterAll(async () => { await db?.close?.(); });

describe("gf-aufgaben · la Geschäftsführung tient les Aufgaben de tout le monde", () => {
  it("le monde : la GF est leitung, n'écrit pas de Tagesbericht ; le Büro n'est pas leitung", async () => {
    const schreibt = async (w) => (await eins("select public.tagesbericht_schreibt($1) s", [K[w].sub])).s;
    expect(await schreibt("gf")).toBe(false);
    expect(await schreibt("bea")).toBe(true);
    // tagesbericht_konto() est interne (service_role) : lu ici en propriétaire, sous l'identité (jwt) du compte
    const konto = async (w) => {
      await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: K[w].sub, role: "authenticated" })]);
      try { return (await eins("select public.tagesbericht_konto() k")).k; } finally { await db.query("select set_config('request.jwt.claims', '', false)"); }
    };
    expect(await konto("gf")).toBe("leitung");
    expect(await konto("admin")).toBe("leitung");
    expect(await konto("bob")).toBe("buero");
    expect(await aufgabenAm("bea", HEUTE)).toEqual(["Tankkarten prüfen", "Belege ablegen", "Lieferscheine"]);
  });

  it("① + ② la GF ajoute une Aufgabe ab heute : elle est dans le Tagesbericht de la personne aujourd'hui, pas hier", async () => {
    expect(await stamm("gf", [thema(T.neu, "Tankbuch abschließen", 3, HEUTE)])).toEqual({ angewendet: 1 });
    expect(await aufgabenAm("bea", HEUTE)).toEqual(["Tankkarten prüfen", "Belege ablegen", "Lieferscheine", "Tankbuch abschließen"]);
    expect(await meinTag("bea", HEUTE)).toContain("Tankbuch abschließen");
    expect(await aufgabenAm("bea", GESTERN)).not.toContain("Tankbuch abschließen");
    const z = await eins("select geaendert_von::text v from public.tagesbericht_themen where id = $1", [T.neu]);
    expect(z.v).toBe(K.gf.sub);
  });

  it("① + ② la GF renomme une Aufgabe qui porte une entrée : sur place refusé (22023) ; clore hier + ouvrir aujourd'hui passe, hier garde l'ancien titre", async () => {
    expect(await meldung(stamm("gf", [thema(T.a, "Tankkarten abgleichen", 0, "2026-01-01")])))
      .toMatch(/^22023 .*ab einem Datum neue Aufgabe anlegen/);
    // la voie du client (stammOps.themaUmbenennen, ab = heute) : l'ancienne finit la veille, la neuve commence aujourd'hui
    expect(await stamm("gf", [
      thema(T.a, "Tankkarten prüfen", 0, "2026-01-01", { gueltig_bis: GESTERN }),
      thema(T.umb, "Tankkarten abgleichen", 0, HEUTE),
    ])).toEqual({ angewendet: 2 });
    expect((await aufgabenAm("bea", HEUTE))[0]).toBe("Tankkarten abgleichen");
    expect(await aufgabenAm("bea", HEUTE)).not.toContain("Tankkarten prüfen");
    expect(await aufgabenAm("bea", GESTERN)).toContain("Tankkarten prüfen");
    expect(await aufgabenAm("bea", GESTERN)).not.toContain("Tankkarten abgleichen");
    expect(await meinTag("bea", HEUTE)).toContain("Tankkarten abgleichen");
    // l'entrée d'hier pointe toujours la tâche d'hier, avec son titre d'hier
    const e = await eins(`select t.titel from public.tagesbericht_eintraege e join public.tagesbericht_tage g on g.id = e.tag_id
      join public.tagesbericht_themen t on t.id = e.thema_id where g.profil_id = $1 and g.datum = $2::date`, [K.bea.sub, GESTERN]);
    expect(e.titel).toBe("Tankkarten prüfen");
  });

  it("① la GF réordonne et retire (archive une tâche jamais en vigueur, clôt une tâche en vigueur) ; l'Administrator aussi", async () => {
    expect(await stamm("gf", [
      thema(T.c, "Lieferscheine", 0, "2026-01-01"),
      thema(T.umb, "Tankkarten abgleichen", 2, HEUTE),
    ])).toEqual({ angewendet: 2 });
    expect(await aufgabenAm("bea", HEUTE)).toEqual(["Lieferscheine", "Belege ablegen", "Tankkarten abgleichen", "Tankbuch abschließen"]);
    // retirer à partir d'aujourd'hui : « Belege ablegen » finit hier ; « Tankbuch abschließen » (né aujourd'hui) est archivé
    expect(await stamm("gf", [
      thema(T.b, "Belege ablegen", 1, "2026-01-01", { gueltig_bis: GESTERN }),
      thema(T.neu, "Tankbuch abschließen", 3, HEUTE, { archiviert: true }),
    ])).toEqual({ angewendet: 2 });
    expect(await aufgabenAm("bea", HEUTE)).toEqual(["Lieferscheine", "Tankkarten abgleichen"]);
    expect(await aufgabenAm("bea", GESTERN)).toContain("Belege ablegen");
    expect(await stamm("admin", [thema(T.c, "Lieferscheine", 5, "2026-01-01")])).toEqual({ angewendet: 1 });
  });

  it("③ un compte Büro (disposition, pas leitung) ne peut toujours rien écrire au Stamm (42501), ni pour soi ni pour un autre", async () => {
    const vorher = await q("select id, titel, position, gueltig_ab::text, gueltig_bis::text, archiviert_am from public.tagesbericht_themen order by id");
    expect(await meldung(stamm("bob", [thema(uid(40), "Fremde Aufgabe", 9, HEUTE)]))).toMatch(/^42501 /);
    expect(await meldung(stamm("bea", [thema(T.c, "Lieferscheine umbenannt", 0, "2026-01-01")]))).toMatch(/^42501 /);
    expect(await meldung(stamm("bea", [thema(uid(41), "Eigene Aufgabe", 9, HEUTE)]))).toMatch(/^42501 /);
    expect(await q("select id, titel, position, gueltig_ab::text, gueltig_bis::text, archiviert_am from public.tagesbericht_themen order by id")).toEqual(vorher);
  });
});
