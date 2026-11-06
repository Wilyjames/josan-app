// ============================================================
//  R5 (06.11.2026) — LES COMPTES DISPO SANS NOM. Le name posé SEULEMENT s'il
//  est vide ou absent ; jamais un nom saisi écrasé ; aucun autre champ ; le
//  profil actif, role = disposition, e-mail = clé du blob, sinon refus. Par
//  la porte de l'app (kv_zeilen_setzen) : texte, lignes et miroir
//  dispo_profile suivent. L'outil ENTIER sur PGlite, toutes migrations.
//  DONNÉES FICTIVES SEULEMENT.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";
import { main } from "../../scripts/reparatur/r5-dispo-namen.mjs";
import { nurLesend } from "../../scripts/reparatur/_rahmen.mjs";
import { namenLesen, r5Plan } from "../lib/reparatur/r5DispoNamen.js";
import { dispoProfile } from "../modules/lohn/bueroPersonal.js";

const MASTER = "00000000-0000-4000-8000-00000000d501";
//  L'id court (8 premiers signes) doit distinguer les profils, comme les uuid de la prod.
const id = (n) => `5${String(n).padStart(7, "0")}-0000-4000-8000-000000000501`;
let db, dir;
const AK = `--akteur=${MASTER}`;
const sql = async (_w, q) => (await db.query(q)).rows;
const roh = async (q, p) => (await db.query(q, p)).rows;
async function jouer(argv, opts) {
  const out = [];
  const log = vi.spyOn(console, "log").mockImplementation((...a) => out.push(a.join(" ")));
  const err = vi.spyOn(console, "error").mockImplementation((...a) => out.push(`ERR ${a.join(" ")}`));
  let code;
  try { code = await main(argv, { schlaf: async () => {}, ...opts }); } finally { log.mockRestore(); err.mockRestore(); }
  return { code, text: out.join("\n") };
}
async function mitAenderung(aendern, fn) { await db.exec("begin"); try { await aendern(); return await fn(); } finally { await db.exec("rollback"); } }

//  Les profils (fictifs) : 1 nom vide, 2 sans clé name, 3 nom déjà saisi, 4 inactif, 5 pas Dispo, 6 absent du blob.
const P = [
  { n: 1, mail: "eins@probe.invalid", role: "disposition", aktiv: true },
  { n: 2, mail: "zwei@probe.invalid", role: "disposition", aktiv: true },
  { n: 3, mail: "drei@probe.invalid", role: "disposition", aktiv: true },
  { n: 4, mail: "vier@probe.invalid", role: "disposition", aktiv: false },
  { n: 5, mail: "fuenf@probe.invalid", role: "mitarbeiter", aktiv: true },
  { n: 6, mail: "sechs@probe.invalid", role: "disposition", aktiv: true },
];
const BLOB = {
  "eins@probe.invalid": { email: "eins@probe.invalid", drole: "disponent", name: "", tel: "0101", geburtstag: "1990-01-01", id: "d1" },
  "zwei@probe.invalid": { email: "zwei@probe.invalid", drole: "disponent", tel: "0202" },
  "drei@probe.invalid": { email: "drei@probe.invalid", drole: "disponent", name: "Selbst Gesetzt" },
  "vier@probe.invalid": { email: "vier@probe.invalid", drole: "disponent" },
  "andere@probe.invalid": { email: "andere@probe.invalid", drole: "master", name: "Unberuehrt" },
};
const NAMEN = { 1: "Probe Eins", 2: "Probe Zwei", 3: "Probe Drei", 4: "Probe Vier", 5: "Probe Fuenf", 6: "Probe Sechs" };
const datei = (nums) => { const f = join(dir, `namen-${nums.join("")}.json`); writeFileSync(f, JSON.stringify(nums.map((n) => ({ profilId: id(n), email: P[n - 1].mail, name: NAMEN[n] })))); return f; };
const KLAR = [...Object.values(NAMEN), ...P.map((p) => p.mail), "Selbst Gesetzt", "Unberuehrt", "probe.invalid"];
const blob = async () => JSON.parse((await roh("select value from public.app_state where key = 'state:dispoprofiles'"))[0].value);
const zeilen = async () => Object.fromEntries((await roh("select eintrag_id, daten from public.kv_zeilen where schluessel = 'state:dispoprofiles' order by eintrag_id")).map((z) => [z.eintrag_id, z.daten]));
const spiegel = async () => Object.fromEntries((await roh("select email, daten from public.dispo_profile order by email")).map((z) => [z.email, z.daten]));

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "rep-r5-"));
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await roh("insert into auth.users (id, email) values ($1, 'm@r5.test')", [MASTER]);
  await roh("insert into public.profiles (id, email, role, drole, aktiv) values ($1, 'm@r5.test', 'disposition', 'master', true)", [MASTER]);
  for (const p of P) {
    await roh("insert into auth.users (id, email) values ($1, $2)", [id(p.n), p.mail]);
    await roh("insert into public.profiles (id, email, role, drole, aktiv) values ($1, $2, $3, 'disponent', $4)", [id(p.n), p.mail, p.role, p.aktiv]);
  }
  //  La forme de la prod (06.11, lu en prod : 39 entrées = 39 lignes kv_zeilen = 39 lignes
  //  dispo_profile) : le miroir allumé (kv_spiegel.dispoprofile = an) et rempli, les lignes
  //  kv_zeilen remplies, l'écriture par lignes allumée.
  await roh(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dispoprofile": "an"}'::jsonb)
    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`);
  await roh("insert into public.app_state (key, value, version) values ('state:dispoprofiles', '{}', 49) on conflict (key) do update set value = '{}', version = 49");
  await roh("update public.app_state set value = $1, version = 50 where key = 'state:dispoprofiles'", [JSON.stringify(BLOB)]);
  await roh("select public.kv_zeilen_rueckfuellen('dispoprofile', true)");
  await roh(`insert into public.app_config (key, value) values ('read_from', '{"schreib_zeile.dispoprofile": "ein"}'::jsonb)
    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`);
  await roh("insert into public.app_state (key, value, version) values ('state:eventlog', '[]', 1) on conflict (key) do update set value = '[]', version = 1");
}, 600000);
afterAll(async () => { await db?.close(); rmSync(dir, { recursive: true, force: true }); });

describe("R5 · les comptes Dispo sans nom", { timeout: 600000 }, () => {
  let ts;
  it("pur : vide ou absent → posé ; déjà saisi → sauté ; inactif, pas Dispo, autre e-mail → refus ; absent du blob → créé {email, name}", () => {
    const { liste } = namenLesen([1, 2, 3, 6].map((n) => ({ profilId: id(n), email: P[n - 1].mail.toUpperCase(), name: ` ${NAMEN[n]} ` })));
    const profile = P.map((p) => ({ id: id(p.n), email: p.mail, aktiv: p.aktiv, role: p.role, drole: "disponent" }));
    const p = r5Plan({ namen: liste, profile, blob: BLOB });
    expect(p.fehler).toEqual([]);
    expect(p.faelle.map((f) => [f.kurz, f.art])).toEqual([[id(1).slice(0, 8), "setzen"], [id(2).slice(0, 8), "setzen"], [id(3).slice(0, 8), "schon"], [id(6).slice(0, 8), "neu"]]);
    expect(p.faelle[0].nachher).toEqual({ ...BLOB["eins@probe.invalid"], name: "Probe Eins" });
    //  06.11 (relecture du coordinateur) : créée COMME LE SERVEUR (email, drole, id du profil) — sinon dispoProfile() l'écarte.
    expect(p.faelle[3].nachher).toEqual({ email: "sechs@probe.invalid", drole: "disponent", id: id(6), name: "Probe Sechs" });
    expect(dispoProfile({ "sechs@probe.invalid": p.faelle[3].nachher }).map((x) => x.name)).toEqual(["Probe Sechs"]);
    expect(dispoProfile({ "sechs@probe.invalid": { email: "sechs@probe.invalid", name: "Probe Sechs" } })).toEqual([]);
    //  Sans drole au profil : refus (le serveur ne la créerait pas).
    expect(r5Plan({ namen: namenLesen([{ profilId: id(6), email: P[5].mail, name: "x" }]).liste, profile: profile.map((x) => ({ ...x, drole: null })), blob: BLOB }).fehler)
      .toEqual([expect.stringMatching(/refus — entrée absente du blob et profil sans drole Dispo/)]);
    //  Clé en casse mêlée : la même entrée, retrouvée, jamais doublée ; deux clés : refus.
    const casse = { ...BLOB, "Sechs@Probe.Invalid": { email: "Sechs@Probe.Invalid", drole: "disponent" } };
    const c = r5Plan({ namen: namenLesen([{ profilId: id(6), email: P[5].mail, name: "x" }]).liste, profile, blob: casse });
    expect(c.faelle.map((f) => [f.art, f.key])).toEqual([["setzen", "Sechs@Probe.Invalid"]]);
    const zwei = r5Plan({ namen: namenLesen([{ profilId: id(6), email: P[5].mail, name: "x" }]).liste, profile, blob: { ...casse, "sechs@probe.invalid": { email: "sechs@probe.invalid" } } });
    expect(zwei.fehler).toEqual([expect.stringMatching(/refus — 2 clés du blob pour cet e-mail/)]);
    const f = r5Plan({ namen: namenLesen([4, 5].map((n) => ({ profilId: id(n), email: P[n - 1].mail, name: "x" }))).liste, profile, blob: BLOB });
    expect(f.fehler).toEqual([expect.stringMatching(/refus — profil inactif/), expect.stringMatching(/refus — le profil n'est pas Dispo/)]);
    const m = r5Plan({ namen: [{ profilId: id(1), email: "autre@probe.invalid", name: "x" }], profile, blob: BLOB });
    expect(m.fehler).toEqual([expect.stringMatching(/refus — l'e-mail du fichier n'est pas celui du profil/)]);
    expect(namenLesen([{ profilId: id(1), email: "a", name: "" }, { profilId: "x" }]).fehler).toHaveLength(2);
  });

  it("l'essai à blanc (par défaut) : posé ×2, créé ×1, déjà rempli ×1 ; aucun nom ni e-mail imprimé ; rien n'est écrit, lectures seules", async () => {
    const vor = await roh("select key, version from public.app_state order by key");
    const journal = [];
    const r = await jouer(["--welt=staging", `--namen=${datei([1, 2, 3, 6])}`, "--erwartet=3"], { sqlTuer: async (w, q) => { journal.push(q); return sql(w, q); } });
    expect(r.code, r.text).toBe(0);
    expect(r.text).toMatch(new RegExp(`\\+ posé +${id(1).slice(0, 8)}`));
    expect(r.text).toMatch(new RegExp(`\\+ créé +${id(6).slice(0, 8)} \\(entrée absente du blob`));
    expect(r.text).toMatch(new RegExp(`= déjà rempli ${id(3).slice(0, 8)} \\(un nom est déjà saisi : jamais écrasé`));
    expect(r.text).toMatch(/3 nom\(s\) à poser ; aucun autre champ\. Rien n'a été écrit \(essai à blanc\)/);
    for (const k of KLAR) expect(r.text).not.toContain(k);
    expect(journal.every((q) => nurLesend(q))).toBe(true);
    expect(await roh("select key, version from public.app_state order by key")).toEqual(vor);
  });

  it("refus nommés (id court) : profil inactif, non Dispo ; --erwartet obligatoire et exact ; --namen obligatoire ; --lesen-aus n'existe pas", async () => {
    const r = await jouer(["--welt=staging", `--namen=${datei([1, 4, 5])}`, "--erwartet=1"], { sqlTuer: sql });
    expect(r.code).toBe(2);
    expect(r.text).toMatch(new RegExp(`! ${id(4).slice(0, 8)} : refus — profil inactif`));
    expect(r.text).toMatch(new RegExp(`! ${id(5).slice(0, 8)} : refus — le profil n'est pas Dispo`));
    for (const k of KLAR) expect(r.text).not.toContain(k);
    expect((await jouer(["--welt=staging", `--namen=${datei([1, 2])}`], { sqlTuer: sql })).text).toMatch(/--erwartet=<n> est obligatoire/);
    expect((await jouer(["--welt=staging", `--namen=${datei([1, 2])}`, "--erwartet=3"], { sqlTuer: sql })).text).toMatch(/2 nom\(s\) à poser, --erwartet=3/);
    expect((await jouer(["--welt=staging", "--erwartet=1"], { sqlTuer: sql })).text).toMatch(/--namen=<fichier json, hors dépôt> est obligatoire/);
    expect((await jouer(["--welt=staging", "--lesen-aus=x.json"], { sqlTuer: sql })).code).toBe(2);
  });

  it("verrouillé dans le code (refus avant toute requête) ; --akteur obligatoire", async () => {
    const journal = [];
    const r = await jouer(["--welt=staging", `--namen=${datei([1, 2, 6])}`, "--erwartet=3", "--anwenden", AK], { sqlTuer: async (w, q) => { journal.push(q); return sql(w, q); } });
    expect(r.code).toBe(2);
    expect(r.text).toMatch(/REPARATUR_FREIGEGEBEN = false/);
    expect(journal).toEqual([]);
    expect((await jouer(["--welt=staging", `--namen=${datei([1, 2, 6])}`, "--erwartet=3", "--anwenden"], { sqlTuer: sql, freigabe: true })).text).toMatch(/--akteur=<uuid> est obligatoire/);
  });

  it("le blob bouge entre le plan et l'écriture (la personne saisit son nom) : arrêt, rien n'est écrit — son nom n'est pas écrasé", async () => {
    let n = 0;
    const tuer = async (w, q) => {
      if (/^select value, version from public\.app_state where key = 'state:dispoprofiles'/.test(q.trim()) && ++n === 2) {
        await roh("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: MASTER, role: "authenticated" })]);
        await roh("select public.kv_zeilen_setzen('state:dispoprofiles', $1::jsonb)", [JSON.stringify([{ teil: "", id: "eins@probe.invalid", alt: BLOB["eins@probe.invalid"], neu: JSON.stringify({ ...BLOB["eins@probe.invalid"], name: "Selbst Eins" }) }])]);
      }
      return sql(w, q);
    };
    const r = await mitAenderung(async () => {}, async () => {
      const x = await jouer(["--welt=staging", `--namen=${datei([1, 2, 6])}`, "--erwartet=3", "--anwenden", AK], { sqlTuer: tuer, freigabe: true });
      expect((await blob())["eins@probe.invalid"].name).toBe("Selbst Eins");
      expect((await blob())["zwei@probe.invalid"].name).toBeUndefined();
      return x;
    });
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/ARRÊT : state:dispoprofiles a bougé depuis le plan/);
  });

  it("CAS par entrée à la porte : une entrée change juste avant l'écriture → kv_zeilen_setzen refuse, rien n'est écrit", async () => {
    const tuer = async (w, q) => {
      //  Un autre appareil écrit l'entrée de « zwei » par la même porte, juste avant.
      if (q.includes("kv_zeilen_setzen")) {
        await roh("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: MASTER, role: "authenticated" })]);
        await roh("select public.kv_zeilen_setzen('state:dispoprofiles', $1::jsonb)", [JSON.stringify([{ teil: "", id: "zwei@probe.invalid", alt: BLOB["zwei@probe.invalid"], neu: JSON.stringify({ ...BLOB["zwei@probe.invalid"], tel: "0999" }) }])]);
      }
      return sql(w, q);
    };
    const r = await mitAenderung(async () => {}, () => jouer(["--welt=staging", `--namen=${datei([1, 2, 6])}`, "--erwartet=3", "--anwenden", AK], { sqlTuer: tuer, freigabe: true }));
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/ARRÊT : kv_zeilen_setzen refuse \(grund konflikt, entrée 5000000[0-9]\)/);
    for (const k of KLAR) expect(r.text).not.toContain(k);
  });

  it("le miroir dispo_profile ne suit pas l'écriture : ÉCHEC nommé (id court)", async () => {
    const tuer = async (w, q) => {
      if (q.includes("kv_zeilen_setzen")) await roh("update public.app_config set value = value || '{\"dispoprofile\": \"aus\"}'::jsonb where key = 'kv_spiegel'");
      return sql(w, q);
    };
    const r = await mitAenderung(async () => {}, () => jouer(["--welt=staging", `--namen=${datei([1, 2, 6])}`, "--erwartet=3", "--anwenden", AK], { sqlTuer: tuer, freigabe: true }));
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/ÉCHEC : 5000000[0-9] : le miroir dispo_profile ne suit pas/);
  });

  it("un fichier --namen mal formé : refus générique, son contenu n'est JAMAIS imprimé", async () => {
    const f = join(dir, "kaputt.json"); writeFileSync(f, '[{"profilId": "x", "email": "geheim@probe.invalid", "name": "Geheimer Name"');
    const r = await jouer(["--welt=staging", `--namen=${f}`, "--erwartet=1"], { sqlTuer: sql });
    expect(r.code).toBe(2);
    expect(r.text).toMatch(/REFUS : fichier --namen illisible \(JSON\)\. Rien n'est lu\./);
    for (const k of ["geheim", "Geheimer", "profilId"]) expect(r.text).not.toContain(k);
  });

  it("un profil désactivé entre le plan et l'écriture : relu juste avant, arrêt, rien n'est écrit", async () => {
    //  La 2e lecture du blob est celle d'après la photo (« jetzt »), juste avant la relecture des profils.
    let n = 0;
    const tuer = async (w, q) => {
      if (/select value, version from public\.app_state where key = 'state:dispoprofiles'/.test(q) && ++n === 2) await roh("update public.profiles set aktiv = false where id = $1", [id(2)]);
      return sql(w, q);
    };
    const vB = await blob();
    const r = await mitAenderung(async () => {}, async () => {
      const x = await jouer(["--welt=staging", `--namen=${datei([1, 2, 6])}`, "--erwartet=3", "--anwenden", AK], { sqlTuer: tuer, freigabe: true });
      return { ...x, nB: await blob() };
    });
    expect(r.code).toBe(1);
    expect(r.text).toMatch(new RegExp(`ARRÊT : profil\\(s\\) changé\\(s\\) depuis le plan .* : ${id(2).slice(0, 8)}\\. Rien n'est écrit`));
    expect(r.nB).toEqual(vB);
  });

  it("une écriture APRÈS la nôtre (les entrées relues portent les valeurs posées) : pas un ÉCHEC, c'est dit", async () => {
    let fait = false;
    const tuer = async (w, q) => {
      const out = await sql(w, q);
      if (!fait && q.includes("kv_zeilen_setzen")) {
        fait = true;
        await roh("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: MASTER, role: "authenticated" })]);
        await roh("select public.kv_zeilen_setzen('state:dispoprofiles', $1::jsonb)", [JSON.stringify([{ teil: "", id: "andere@probe.invalid", alt: BLOB["andere@probe.invalid"], neu: JSON.stringify({ ...BLOB["andere@probe.invalid"], tel: "0999" }) }])]);
      }
      return out;
    };
    const r = await mitAenderung(async () => {}, () => jouer(["--welt=staging", `--namen=${datei([1, 2, 6])}`, "--erwartet=3", "--anwenden", AK], { sqlTuer: tuer, freigabe: true }));
    expect(fait).toBe(true);
    expect(r.code, r.text).toBe(0);
    expect(r.text).toMatch(/une autre écriture a suivi la nôtre \(state:dispoprofiles version 52, la nôtre 51\)/);
    expect(r.text).not.toMatch(/ÉCHEC/);
  });

  it("la trace au Verlauf ne se pose pas : ÉCHEC rc 1, et il est dit que les noms SONT posés", async () => {
    const tuer = async (w, q) => (/verlauf_anhaengen/.test(q) ? [{ r: { neu: 0, bereits: 0 } }] : sql(w, q));
    const r = await mitAenderung(async () => {}, () => jouer(["--welt=staging", `--namen=${datei([1, 2, 6])}`, "--erwartet=3", "--anwenden", AK], { sqlTuer: tuer, freigabe: true }));
    expect(r.code).toBe(1);
    expect(r.text).toMatch(/ÉCHEC : la trace « dispo_namen_gesetzt » au Verlauf manque .*Les noms SONT posés/);
  });

  it("--anwenden (déverrouillé pour le banc) : 1 2 posés, 6 créé, 3 intact ; aucun autre champ ; texte, lignes et miroir identiques ; Verlauf ; photo", async () => {
    const vB = await blob(), vZ = await zeilen();
    const r = await jouer(["--welt=staging", `--namen=${datei([1, 2, 3, 6])}`, "--erwartet=3", "--anwenden", AK], { sqlTuer: sql, freigabe: true });
    expect(r.code, r.text).toBe(0);
    for (const k of KLAR) expect(r.text).not.toContain(k);
    ts = /--pruefen=(\S+)/.exec(r.text)[1];
    expect(r.text).toMatch(new RegExp(`Relecture : node scripts/reparatur/r5-dispo-namen\\.mjs --welt=staging --pruefen=${ts}$`, "m"));
    const nB = await blob();
    expect(nB["eins@probe.invalid"]).toEqual({ ...vB["eins@probe.invalid"], name: "Probe Eins" });
    expect(nB["zwei@probe.invalid"]).toEqual({ ...vB["zwei@probe.invalid"], name: "Probe Zwei" });
    expect(nB["sechs@probe.invalid"]).toEqual({ email: "sechs@probe.invalid", drole: "disponent", id: id(6), name: "Probe Sechs" });
    expect(dispoProfile(nB).find((x) => x.kontoId === "sechs@probe.invalid")).toMatchObject({ name: "Probe Sechs", drole: "disponent" });
    for (const k of ["drei@probe.invalid", "vier@probe.invalid", "andere@probe.invalid"]) expect(nB[k]).toEqual(vB[k]);
    expect(Object.keys(nB).sort()).toEqual([...Object.keys(vB), "sechs@probe.invalid"].sort());
    expect(await zeilen()).toEqual(nB);
    expect(await spiegel()).toEqual(nB);
    expect(Object.keys(vZ).length).toBe(Object.keys(vB).length);
    expect(Object.keys(vZ).length).toBe(5);
    //  06.11 (relecture du coordinateur) : la trace PAR LA PORTE (verlauf_anhaengen → event_log, que l'app lit),
    //  au nom du profil --akteur ; le texte de state:eventlog n'est PAS réécrit.
    const ev = await roh("select akteur::text as akteur, domaene, ref_text, grund, payload from public.event_log where aktion = 'dispo_namen_gesetzt'");
    expect(ev.map((e) => [e.akteur, e.domaene])).toEqual([[MASTER, "zugaenge"]]);
    for (const k of KLAR) expect(JSON.stringify(ev)).not.toContain(k);
    expect(JSON.parse((await roh("select value from public.app_state where key = 'state:eventlog'"))[0].value)).toEqual([]);
    const photo = JSON.parse((await roh("select value from public.app_state where key = $1", [`backup:daten-reparatur:r5:${ts}`]))[0].value);
    expect(photo.faelle.map((f) => f.art)).toEqual(["setzen", "setzen", "neu"]);
  });

  it("--pruefen : 0 écart ; un nom saisi DEPUIS par la personne n'est pas un écart ; un autre champ changé, un texte en retard : listés", async () => {
    const ok = await jouer(["--welt=staging", `--pruefen=${ts}`], { sqlTuer: sql });
    expect(ok.code, ok.text).toBe(0);
    expect(ok.text).toMatch(/: 0 écart\(s\) \(3 profil\(s\), source : kv_zeilen/);
    const zeileSetzen = async (mail, neu) => {
      await roh("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: MASTER, role: "authenticated" })]);
      const alt = (await blob())[mail];
      await roh("select public.kv_zeilen_setzen('state:dispoprofiles', $1::jsonb)", [JSON.stringify([{ teil: "", id: mail, alt, neu: JSON.stringify({ ...alt, ...neu }) }])]);
    };
    const selbst = await mitAenderung(() => zeileSetzen("eins@probe.invalid", { name: "Eigener Name" }), () => jouer(["--welt=staging", `--pruefen=${ts}`], { sqlTuer: sql }));
    expect(selbst.code, selbst.text).toBe(0);
    const tel = await mitAenderung(() => zeileSetzen("zwei@probe.invalid", { tel: "0303" }), () => jouer(["--welt=staging", `--pruefen=${ts}`], { sqlTuer: sql }));
    expect(tel.code).toBe(1);
    expect(tel.text).toMatch(new RegExp(`${id(2).slice(0, 8)} : un autre champ que le nom a changé`));
    //  Le texte en retard sur la ligne : trois lectures, et c'est dit.
    const retard = await mitAenderung(async () => {
      await db.exec("set local session_replication_role = replica");
      const b = await blob(); b["eins@probe.invalid"] = { ...b["eins@probe.invalid"], name: "" };
      await roh("update public.app_state set value = $1 where key = 'state:dispoprofiles'", [JSON.stringify(b)]);
    }, () => jouer(["--welt=staging", `--pruefen=${ts}`, "--nachlauf=0"], { sqlTuer: sql }));
    expect(retard.code).toBe(1);
    expect(retard.text).toMatch(/⏳ essai 1 : 1 copie\(s\) en retard sur kv_zeilen/);
    expect(retard.text).toMatch(new RegExp(`${id(1).slice(0, 8)} : le texte de state:dispoprofiles ne suit pas la ligne kv_zeilen \\(après 3 lectures\\)`));
    for (const k of KLAR) expect(retard.text).not.toContain(k);
  });

  it("rejoué : tout est déjà rempli, rien à poser", async () => {
    const r = await jouer(["--welt=staging", `--namen=${datei([1, 2, 3, 6])}`, "--erwartet=0"], { sqlTuer: sql });
    expect(r.code, r.text).toBe(0);
    expect(r.text.match(/= déjà rempli/g)).toHaveLength(4);
  });
});
