// ============================================================
//  R7 (06.11.2026, mandat « ist-maid ») — LES CASES DE state:ist SANS maId.
//  L'outil ENTIER sur PGlite, toutes migrations. DONNÉES INVENTÉES.
//   ① le plan (défaut) : comptes par motif, cases sûres listées, rien n'est écrit ;
//   ② verrou, --erwartet, --akteur, JOSAN_SICHERUNG_DIR : refus avant toute écriture ;
//   ③ --anwenden : SEUL maId est posé, sur les cases sûres ; le reste à l'octet ;
//     trace au nom de --akteur ; photo ; --pruefen 0 écart ; rejoué : 0 ;
//   ④ l'app écrit state:ist entre le plan et l'écriture : l'essai à blanc le voit, rien n'est écrit ;
//   ⑤ la trace manque après l'écriture : fichier de secours hors dépôt, rc 1 ;
//   ⑥ la règle pure est la COPIE IDENTIQUE de celle de coord/ist-maid ;
//   ⑫⑬ retour --zuruecknehmen=<ts> : seules les cases qui portent ENCORE le maId posé le perdent.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { mkdtempSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join, sep } from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";
import { main, r7RueckPlan } from "../../scripts/reparatur/r7-ist-maid.mjs";
import { emptyBlock, packWeek } from "../lib/woche.js";

//  ⑥ Les empreintes des fichiers de la règle, telles que coord/ist-maid (dernière synchronisation : relecture ist-maid, tour 2) les porte.
//  Le même banc d'identité y vit (src/__tests__/r7-ist-maid-pglite.test.js) avec les mêmes valeurs.
export const R7_REGEL_SHA256 = "6018131fdb9255610b340fae19ae5cf44b000e14fc4289f4c1a078efa7e9342d";
export const IST_MAID_SHA256 = "0e25cc14235c6ed5b0e26bd54093510df706274725ae1037fe0c629485fe8281";   // D6 (14.11) : recalculée, OUI ÉCRIT M4 …k3kv ② (istMaId.js : marque zugeordnet, istMaIdWahl)
export const R7_SQL_SHA256 = "ff3a8e43e56b7945cfbea451635b576614ceecada7423bba2da7278563c67b91";
const MASTER = "00000000-0000-4000-8000-00000000d701";
const AK = `--akteur=${MASTER}`;
const TAG = "02.11-08.11.26";
const ID_A = "ma-r7-a", ID_C = "ma-r7-c";
let db, dir;
const sql = async (_w, q) => (await db.query(q)).rows;
const roh = async (q, p) => (await db.query(q, p)).rows;
let spN = 0;
const sqlSp = async (w, q) => {
  const sp = `r7_sp_${++spN}`;
  await db.exec(`savepoint ${sp}`);
  try { const r = await sql(w, q); await db.exec(`release savepoint ${sp}`); return r; }
  catch (e) { await db.exec(`rollback to savepoint ${sp}`); await db.exec(`release savepoint ${sp}`); throw e; }
};
async function jouer(argv, opts) {
  const out = [];
  const log = vi.spyOn(console, "log").mockImplementation((...a) => out.push(a.join(" ")));
  const err = vi.spyOn(console, "error").mockImplementation((...a) => out.push(`ERR ${a.join(" ")}`));
  let code;
  try { code = await main(argv, opts); } finally { log.mockRestore(); err.mockRestore(); }
  return { code, text: out.join("\n") };
}
async function inTx(fn) { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } }

function woche() {
  const b = emptyBlock();
  b.titles[0] = "R7-PRÜFSTAND";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Prüfkunde", anr: "A-R7" };
  const z = (x) => Array(7).fill(null).map((_, d) => (d === 0
    ? { funktion: "100 SI", auto: "", gemeldet: "", abgerechnet: "", ...x }
    : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  b.pers = [{ perDay: z({ gemeldet: "Anna Rsieben", maId: ID_A }) },
    { perDay: z({ gemeldet: "Bert Rsieben", maId: "ma-r7-b", abgerechnet: "Carl Rsieben", abMaId: ID_C }) },
    { perDay: z({ gemeldet: "Dora Ohneid" }) },
    { perDay: z({ gemeldet: "Emil Schon", maId: "ma-r7-e" }) }];
  return { tag: TAG, monday: "2026-11-02T00:00:00.000Z", blocks: [b] };
}
const IST = {
  [`${TAG}_0_0_0`]: { von: "07:00", bis: "15:10", ts: "2026-11-02T15:20:00.000Z", plan: 450 },
  [`${TAG}_0_0_1`]: { von: "07:00", bis: "15:00", ts: "2026-11-02T15:20:00.000Z", st: "ok" },
  [`${TAG}_0_0_2`]: { von: "07:30", bis: "15:00", ts: "2026-11-02T15:20:00.000Z" },
  [`${TAG}_0_0_3`]: { von: "07:00", bis: "15:00", ts: "2026-11-02T15:20:00.000Z", maId: "ma-r7-e" },
};
const STAMM = { mitarbeiter: [{ id: ID_A, name: "Anna Rsieben" }, { id: "ma-r7-b", name: "Bert Rsieben" },
  { id: ID_C, name: "Carl Rsieben" }, { id: "ma-r7-e", name: "Emil Schon" }] };
const evZahl = async (aktion) => (await roh("select count(*)::int as n from public.event_log where aktion = $1", [aktion]))[0].n;
const ist = async () => (await roh("select value, version from public.app_state where key = 'state:ist'"))[0];
const photos = async () => (await roh("select count(*)::int as n from public.app_state where key like 'backup:daten-reparatur:r7:%'"))[0].n;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await roh("insert into auth.users (id, email) values ($1, 'm@r7.test')", [MASTER]);
  await roh("insert into public.profiles (id, email, role, drole, aktiv) values ($1, 'm@r7.test', 'disposition', 'master', true)", [MASTER]);
  const setzen = (k, v) => roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
  await setzen("app:stammdaten", STAMM);
  await setzen(`plan:week:${TAG}`, packWeek(woche()));
  await setzen("state:ist", IST);
  dir = mkdtempSync(join(tmpdir(), "r7-sicherung-"));
  process.env.JOSAN_SICHERUNG_DIR = dir;
}, 600000);
afterAll(async () => { await db?.close(); if (dir) rmSync(dir, { recursive: true, force: true }); });

describe("R7 · state:ist sans maId : le maId de la cellule, là où c'est sûr", { timeout: 600000 }, () => {
  it("① le plan : 2 sûres (gemeldet, abgerechnet), 1 sans maId de cellule, 1 déjà posée ; rien n'est écrit, aucun nom imprimé", async () => {
    const vor = await ist();
    const r = await jouer(["--welt=staging"], { sqlTuer: sql });
    expect(r.code, r.text).toBe(0);
    expect(r.text).toMatch(/\+ sicher : 2/);
    expect(r.text).toMatch(/= zelle_ohne_maid : 1/);
    expect(r.text).toMatch(/= schon_maid : 1/);
    expect(r.text).toMatch(new RegExp(`\\+ ${TAG.replace(/\./g, "\\.")}_0_0_0 → maId ma-r7-a…`));
    expect(r.text).toMatch(new RegExp(`\\+ ${TAG.replace(/\./g, "\\.")}_0_0_1 → maId ma-r7-c…`));
    expect(r.text).toMatch(/Rien n'a été écrit \(essai à blanc\)\. Ajouter --erwartet=2 --akteur=<uuid> --anwenden/);
    for (const n of ["Anna", "Carl", "Dora", "Emil"]) expect(r.text).not.toContain(n);
    expect(await ist()).toEqual(vor);
  });

  it("② verrouillé ; --erwartet obligatoire et exact ; --akteur obligatoire ; sans JOSAN_SICHERUNG_DIR : refus, rien n'est écrit", async () => {
    const vor = await ist();
    const journal = [];
    const zu = await jouer(["--welt=staging", "--erwartet=2", "--anwenden", AK], { sqlTuer: async (w, q) => { journal.push(q); return sql(w, q); } });
    expect(zu.code).toBe(2);
    expect(zu.text).toMatch(/verrouillé dans le code .*Rien n'est lu ni écrit/);
    expect(journal, "le verrou tombe AVANT toute requête").toEqual([]);
    const ohne = await jouer(["--welt=staging", "--anwenden", AK], { sqlTuer: sql, freigabe: true });
    expect(ohne.code).toBe(2);
    expect(ohne.text).toMatch(/--erwartet=<n> est obligatoire pour écrire \(2 case\(s\) sûre\(s\)\)/);
    const falsch = await jouer(["--welt=staging", "--erwartet=3", "--anwenden", AK], { sqlTuer: sql, freigabe: true });
    expect(falsch.code).toBe(2);
    expect(falsch.text).toMatch(/2 case\(s\) sûre\(s\), --erwartet=3/);
    //  mB2 (relecture) : --akteur absent ou pas un uuid — refus AVANT toute requête, motif nommé.
    for (const [argv, motif] of [[[], /REFUS : --akteur=<uuid> est obligatoire pour écrire.*Rien n'est lu ni écrit/],
      [["--akteur=Proprietaire"], /REFUS : --akteur=Proprietaire n'est pas un uuid\. Rien n'est lu ni écrit/],
      [["--akteur=00000000-0000-4000-8000-00000000d70"], /n'est pas un uuid/]]) {
      const journal = [];
      const x = await jouer(["--welt=staging", "--erwartet=2", "--anwenden", ...argv], { sqlTuer: async (w, q) => { journal.push(q); return sql(w, q); }, freigabe: true });
      expect(x.code, argv.join(" ")).toBe(2);
      expect(x.text).toMatch(motif);
      expect(journal, "aucune requête").toEqual([]);
    }
    const v = process.env.JOSAN_SICHERUNG_DIR;
    delete process.env.JOSAN_SICHERUNG_DIR;
    try {
      const kd = await jouer(["--welt=staging", "--erwartet=2", "--anwenden", AK], { sqlTuer: sql, freigabe: true });
      expect(kd.code).toBe(2);
      expect(kd.text).toMatch(/JOSAN_SICHERUNG_DIR n'est pas posé/);
    } finally { process.env.JOSAN_SICHERUNG_DIR = v; }
    expect(await ist()).toEqual(vor);
    expect(await photos()).toBe(0);
  });

  it("③ --anwenden : seul maId posé sur les 2 cases sûres, le reste à l'octet ; trace ; photo ; --pruefen 0 écart ; rejoué : 0", async () => {
    const r = await inTx(async () => {
      const vor = await ist();
      const ev0 = await evZahl("ist_maid_nachgetragen");
      const eins = await jouer(["--welt=staging", "--erwartet=2", "--anwenden", AK], { sqlTuer: sqlSp, freigabe: true });
      const nach = await ist();
      const zeile = (await roh("select akteur::text as akteur from public.event_log where aktion = 'ist_maid_nachgetragen'"))[0];
      const ts = /Relecture : node scripts\/reparatur\/r7-ist-maid\.mjs --welt=staging --pruefen=(\S+)/.exec(eins.text);
      const pruef = ts ? await jouer(["--welt=staging", `--pruefen=${ts[1]}`], { sqlTuer: sql }) : null;
      const zwei = await jouer(["--welt=staging"], { sqlTuer: sql });
      const spiegel = await roh("select count(*)::int as n from public.ist_zeiten where source_key like 'state:ist|%' and mitarbeiter_id is not null");
      return { eins, vor, nach, ev: (await evZahl("ist_maid_nachgetragen")) - ev0, zeile, pruef, zwei, photos: await photos(), spiegel: spiegel[0].n };
    });
    expect(r.eins.code, r.eins.text).toBe(0);
    expect(Number(r.nach.version)).toBe(Number(r.vor.version) + 1);
    const a = JSON.parse(r.vor.value), b = JSON.parse(r.nach.value);
    expect(b[`${TAG}_0_0_0`]).toEqual({ ...a[`${TAG}_0_0_0`], maId: ID_A });
    expect(b[`${TAG}_0_0_1`]).toEqual({ ...a[`${TAG}_0_0_1`], maId: ID_C });
    expect(b[`${TAG}_0_0_2`]).toEqual(a[`${TAG}_0_0_2`]);
    expect(b[`${TAG}_0_0_3`]).toEqual(a[`${TAG}_0_0_3`]);
    expect(Object.keys(b).sort()).toEqual(Object.keys(a).sort());
    expect(r.ev).toBe(1);
    expect(r.zeile.akteur).toBe(MASTER);
    expect(r.photos).toBe(1);
    expect(r.eins.text).toMatch(/essai à blanc de l'écriture \(CAS \+ déclencheurs, annulé\) : accepté/);
    expect(r.eins.text).toMatch(/miroir ist_zeiten : \d+\/2 ligne\(s\) avec mitarbeiter_id/);
    expect(r.pruef && r.pruef.code, r.pruef && r.pruef.text).toBe(0);
    expect(r.pruef.text).toMatch(/: 0 écart\(s\) \(2 case\(s\) posée\(s\)\)/);
    expect(r.zwei.text).toMatch(/Ajouter --erwartet=0/);
    expect(r.zwei.text).toMatch(/= schon_maid : 3/);
  });

  it("④ l'app écrit state:ist entre le plan et l'écriture : l'essai à blanc refuse (CAS), aucune photo, rien n'est écrit", async () => {
    const r = await inTx(async () => {
      const vor = await ist();
      const faux = async (w, q) => {
        if (/^do \$okt_probe\$/.test(q.trim())) await sqlSp(w, "update public.app_state set version = version + 1 where key = 'state:ist'");
        return sqlSp(w, q);
      };
      const x = await jouer(["--welt=staging", "--erwartet=2", "--anwenden", AK], { sqlTuer: faux, freigabe: true });
      const nach = await ist();
      return { ...x, gleich: nach.value === vor.value, photos: await photos(), ev: await evZahl("ist_maid_nachgetragen") };
    });
    expect(r.code, r.text).toBe(2);
    expect(r.text).toMatch(/REFUS : l'essai à blanc de l'écriture est refusé par la base : .*OKT_PROBE_KOLLISION/s);
    expect(r.gleich).toBe(true);
    expect(r.photos).toBe(0);
    expect(r.ev).toBe(0);
  });

  it("⑤ la trace manque après l'écriture : maId posés, fichier de secours hors dépôt (sans nom), rc 1", async () => {
    const r = await inTx(async () => {
      const faux = async (w, q) => (/^with c as materialized .* select public\.verlauf_anhaengen/s.test(q.trim()) ? [{ r: { neu: 0, bereits: 0 } }] : sqlSp(w, q));
      const x = await jouer(["--welt=staging", "--erwartet=2", "--anwenden", AK], { sqlTuer: faux, freigabe: true });
      return { ...x, nach: JSON.parse((await ist()).value) };
    });
    expect(r.code, r.text).toBe(1);
    expect(r.nach[`${TAG}_0_0_0`].maId).toBe(ID_A);
    const notfall = /est gardée dans (\S+) :/.exec(r.text);
    expect(notfall).not.toBeNull();
    expect(notfall[1].startsWith(dir + sep)).toBe(true);
    const n = JSON.parse(fs.readFileSync(notfall[1], "utf8"));
    expect(n.spuren.map((e) => e.aktion)).toEqual(["ist_maid_nachgetragen"]);
    expect(n.akteur).toBe(MASTER);
    expect(JSON.stringify(n)).not.toMatch(/Anna|Carl|Rsieben/);
    expect(r.text).toMatch(/ÉCHEC : les maId SONT posés \(2\), mais la trace au Verlauf manque/);
  });

  it("⑦ la porte refuserait la trace (essai à blanc) : REFUS rc 2, aucune photo, rien n'est écrit", async () => {
    const r = await inTx(async () => {
      const vor = await ist();
      const faux = async (w, q) => (/^do \$verlauf_probe\$/.test(q.trim()) ? (() => { throw new Error("banc : la porte refuse"); })() : sqlSp(w, q));
      const x = await jouer(["--welt=staging", "--erwartet=2", "--anwenden", AK], { sqlTuer: faux, freigabe: true });
      return { ...x, gleich: (await ist()).value === vor.value, photos: await photos() };
    });
    expect(r.code, r.text).toBe(2);
    expect(r.text).toMatch(/REFUS : la trace « ist_maid_nachgetragen » serait refusée par la porte du Verlauf .*banc : la porte refuse/s);
    expect(r.gleich).toBe(true);
    expect(r.photos).toBe(0);
  });

  it("⑧ l'app réécrit state:ist juste après le CAS (maId perdus) : la relecture le voit, la trace le dit, rc 1", async () => {
    const r = await inTx(async () => {
      const faux = async (w, q) => {
        const t = q.trim();
        const res = await sqlSp(w, q);
        if (/^update public\.app_state set value = /.test(t) && t.includes("where key = 'state:ist' and version =")) {
          await sqlSp(w, `update public.app_state set value = ${"'" + JSON.stringify(IST).replace(/'/g, "''") + "'"}, version = version + 1 where key = 'state:ist'`);
        }
        return res;
      };
      const x = await jouer(["--welt=staging", "--erwartet=2", "--anwenden", AK], { sqlTuer: faux, freigabe: true });
      const ev = await roh("select payload from public.event_log where aktion = 'ist_maid_nachgetragen'");
      return { ...x, ev };
    });
    expect(r.code, r.text).toBe(1);
    expect(r.text).toMatch(/ÉCHEC : le CAS a répondu « écrit », mais 2 case\(s\) relue\(s\) sans le maId posé/);
    expect(r.ev.length).toBe(1);
    expect(JSON.stringify(r.ev[0].payload)).toMatch(/relue\(s\) sans le maId posé/);
  });

  it("⑨ --pruefen voit un maId changé depuis l'écriture (écart, rc 1) et dit une case retirée", async () => {
    const r = await inTx(async () => {
      const eins = await jouer(["--welt=staging", "--erwartet=2", "--anwenden", AK], { sqlTuer: sqlSp, freigabe: true });
      const ts = /--pruefen=(\S+)/.exec(eins.text)[1];
      const v = JSON.parse((await ist()).value);
      v[`${TAG}_0_0_0`].maId = "ma-r7-falsch";
      delete v[`${TAG}_0_0_1`];
      await roh("update public.app_state set value = $1, version = version + 1 where key = 'state:ist'", [JSON.stringify(v)]);
      return jouer(["--welt=staging", `--pruefen=${ts}`], { sqlTuer: sql });
    });
    expect(r.code, r.text).toBe(1);
    expect(r.text).toMatch(/: 1 écart\(s\) \(2 case\(s\) posée\(s\)\)/);
    expect(r.text).toMatch(/✗ .*_0_0_0 : maId ma-r7-fa…, posé ma-r7-a…/);
    expect(r.text).toMatch(/ⓘ 1 case\(s\) retirée\(s\) depuis par l'app/);
  });

  it("⑩ un profil inactif ou un compte de test sans --testkonto-erlaubt : REFUS rc 2, rien n'est écrit", async () => {
    const r = await inTx(async () => {
      const vor = await ist();
      await roh("update public.profiles set aktiv = false where id = $1", [MASTER]);
      const inaktiv = await jouer(["--welt=staging", "--erwartet=2", "--anwenden", AK], { sqlTuer: sqlSp, freigabe: true });
      await roh("update public.profiles set aktiv = true, email = 'r7@josan-test.invalid' where id = $1", [MASTER]);
      const test = await jouer(["--welt=staging", "--erwartet=2", "--anwenden", AK], { sqlTuer: sqlSp, freigabe: true });
      return { inaktiv, test, gleich: (await ist()).value === vor.value, photos: await photos() };
    });
    expect(r.inaktiv.code).toBe(2);
    expect(r.inaktiv.text).toMatch(/n'est pas actif/);
    expect(r.test.code).toBe(2);
    expect(r.test.text).toMatch(/compte de test/);
    expect(r.gleich).toBe(true);
    expect(r.photos).toBe(0);
  });

  //  mB11 (relecture) : la relecture exige AUSSI la version suivante de state:ist.
  it("⑪ la relecture rend une version qui n'a pas avancé : ÉCHEC rc 1, la trace le dit", async () => {
    const r = await inTx(async () => {
      let nachCas = false;
      const faux = async (w, q) => {
        const t = q.trim();
        if (/^update public\.app_state set value = /.test(t) && t.includes("where key = 'state:ist' and version =")) { nachCas = true; return sqlSp(w, q); }
        if (nachCas && t === "select value, version from public.app_state where key = 'state:ist'") {
          const z = await sqlSp(w, q);
          return z.map((x) => ({ ...x, version: Number(x.version) - 1 }));
        }
        return sqlSp(w, q);
      };
      const x = await jouer(["--welt=staging", "--erwartet=2", "--anwenden", AK], { sqlTuer: faux, freigabe: true });
      const ev = await roh("select payload from public.event_log where aktion = 'ist_maid_nachgetragen'");
      return { ...x, ev };
    });
    expect(r.code, r.text).toBe(1);
    expect(r.text).toMatch(/ÉCHEC : le CAS a répondu « écrit », mais state:ist ne se relit pas comme écrite \(version 1, attendue 2\)/);
    expect(r.ev.length).toBe(1);
    expect(JSON.stringify(r.ev[0].payload)).toMatch(/ne se relit pas comme écrite/);
  });

  //  Retour (feu du coordinateur, 06.11) : --zuruecknehmen=<ts> retire le maId des SEULES cases de la photo qui le portent encore.
  it("⑫ --zuruecknehmen : poser, l'app modifie ensuite ; seules les cases qui portent ENCORE le maId posé le perdent, le reste intact ; --erwartet obligatoire ; rejoué : rien", async () => {
    const r = await inTx(async () => {
      const eins = await jouer(["--welt=staging", "--erwartet=2", "--anwenden", AK], { sqlTuer: sqlSp, freigabe: true });
      const ts = /--pruefen=(\S+)/.exec(eins.text)[1];
      //  l'app, après R7 : 0_0_0 (posée) reste telle quelle ; 0_0_1 (posée) est RÉÉCRITE par l'app (heure neuve,
      //  MÊME maId : B-1, le lien est désormais celui de l'app) ; 0_0_2 (non posée) change d'heure ; une case neuve arrive.
      const v = JSON.parse((await ist()).value);
      v[`${TAG}_0_0_1`].bis = "16:00";
      v[`${TAG}_0_0_2`].bis = "16:30";
      v[`${TAG}_0_1_0`] = { von: "08:00", bis: "12:00", ts: "2026-11-03T12:00:00.000Z", maId: ID_A };
      await roh("update public.app_state set value = $1, version = version + 1 where key = 'state:ist'", [JSON.stringify(v)]);
      const vor = await ist();
      const journal = [];
      const zu = await jouer(["--welt=staging", `--zuruecknehmen=${ts}`, "--erwartet=1", "--anwenden", AK], { sqlTuer: async (w, q) => { journal.push(q); return sql(w, q); } });
      const plan = await jouer(["--welt=staging", `--zuruecknehmen=${ts}`], { sqlTuer: sql });
      const ohne = await jouer(["--welt=staging", `--zuruecknehmen=${ts}`, "--anwenden", AK], { sqlTuer: sqlSp, freigabe: true });
      const falsch = await jouer(["--welt=staging", `--zuruecknehmen=${ts}`, "--erwartet=2", "--anwenden", AK], { sqlTuer: sqlSp, freigabe: true });
      const unveraendert = (await ist()).value === vor.value;
      const ev0 = await evZahl("ist_maid_zurueckgenommen");
      const zurueck = await jouer(["--welt=staging", `--zuruecknehmen=${ts}`, "--erwartet=1", "--anwenden", AK], { sqlTuer: sqlSp, freigabe: true });
      const nach = await ist();
      const ev = (await evZahl("ist_maid_zurueckgenommen")) - ev0;
      const zeile = (await roh("select akteur::text as akteur from public.event_log where aktion = 'ist_maid_zurueckgenommen'"))[0];
      const rphotos = (await roh("select count(*)::int as n from public.app_state where key like 'backup:daten-reparatur:r7-rueck:%'"))[0].n;
      const zweiPlan = await jouer(["--welt=staging", `--zuruecknehmen=${ts}`], { sqlTuer: sql });
      const zwei = await jouer(["--welt=staging", `--zuruecknehmen=${ts}`, "--erwartet=0", "--anwenden", AK], { sqlTuer: sqlSp, freigabe: true });
      const danach = await ist();
      return { zu, journal, plan, ohne, falsch, unveraendert, vor, zurueck, nach, ev, zeile, rphotos, zweiPlan, zwei, danach,
        ev2: (await evZahl("ist_maid_zurueckgenommen")) - ev0 };
    });
    expect(r.zu.code).toBe(2);
    expect(r.zu.text).toMatch(/verrouillé dans le code/);
    expect(r.journal, "le verrou tombe AVANT toute requête").toEqual([]);
    expect(r.plan.code, r.plan.text).toBe(0);
    expect(r.plan.text).toMatch(/- à retirer \(telle que R7 l'a laissée\) : 1/);
    expect(r.plan.text).toMatch(/= réécrite ou maId changé depuis \(laissée\) : 1/);
    expect(r.plan.text).toMatch(/Rien n'a été écrit \(essai à blanc\)\. Ajouter --erwartet=1/);
    for (const n of ["Anna", "Carl", "Rsieben"]) expect(r.plan.text).not.toContain(n);
    expect(r.ohne.code).toBe(2);
    expect(r.ohne.text).toMatch(/--erwartet=<n> est obligatoire pour retirer \(1 case\(s\) à retirer\)/);
    expect(r.falsch.code).toBe(2);
    expect(r.falsch.text).toMatch(/1 case\(s\) à retirer, --erwartet=2/);
    expect(r.unveraendert).toBe(true);
    expect(r.zurueck.code, r.zurueck.text).toBe(0);
    const a = JSON.parse(r.vor.value), b = JSON.parse(r.nach.value);
    const { maId: _x, ...ohneMaId } = a[`${TAG}_0_0_0`]; void _x;
    expect(b[`${TAG}_0_0_0`]).toEqual(ohneMaId);
    expect(ohneMaId).toEqual(IST[`${TAG}_0_0_0`]);
    expect(b[`${TAG}_0_0_1`]).toMatchObject({ bis: "16:00", maId: ID_C });
    for (const k of [`${TAG}_0_0_1`, `${TAG}_0_0_2`, `${TAG}_0_0_3`, `${TAG}_0_1_0`]) expect(b[k], k).toEqual(a[k]);
    expect(Object.keys(b).sort()).toEqual(Object.keys(a).sort());
    expect(Number(r.nach.version)).toBe(Number(r.vor.version) + 1);
    expect(r.ev).toBe(1);
    expect(r.zeile.akteur).toBe(MASTER);
    expect(r.rphotos).toBe(1);
    expect(r.zurueck.text).toMatch(/essai à blanc du retour \(CAS \+ déclencheurs, annulé\) : accepté/);
    expect(r.zweiPlan.text).toMatch(/- à retirer \(telle que R7 l'a laissée\) : 0/);
    expect(r.zwei.code, r.zwei.text).toBe(0);
    expect(r.zwei.text).toMatch(/Rien à retirer\./);
    expect(r.danach).toEqual(r.nach);
    expect(r.ev2).toBe(1);
  });

  it("⑬ --zuruecknehmen : collision (essai à blanc), profil inactif, relecture qui revoit le maId — refus ou ÉCHEC dits, rien de muet", async () => {
    const rueckPhotos = async () => (await roh("select count(*)::int as n from public.app_state where key like 'backup:daten-reparatur:r7-rueck:%'"))[0].n;
    const poser = async () => {
      const eins = await jouer(["--welt=staging", "--erwartet=2", "--anwenden", AK], { sqlTuer: sqlSp, freigabe: true });
      return /--pruefen=(\S+)/.exec(eins.text)[1];
    };
    const kollision = await inTx(async () => {
      const ts = await poser();
      const vor = await ist();
      const faux = async (w, q) => {
        if (/^do \$okt_probe\$/.test(q.trim())) await sqlSp(w, "update public.app_state set version = version + 1 where key = 'state:ist'");
        return sqlSp(w, q);
      };
      const x = await jouer(["--welt=staging", `--zuruecknehmen=${ts}`, "--erwartet=2", "--anwenden", AK], { sqlTuer: faux, freigabe: true });
      return { ...x, gleich: (await ist()).value === vor.value, photos: await rueckPhotos(), ev: await evZahl("ist_maid_zurueckgenommen") };
    });
    expect(kollision.code, kollision.text).toBe(2);
    expect(kollision.text).toMatch(/REFUS : l'essai à blanc du retour est refusé par la base : .*OKT_PROBE_KOLLISION/s);
    expect(kollision.gleich).toBe(true);
    expect(kollision.photos).toBe(0);
    expect(kollision.ev).toBe(0);

    const inaktiv = await inTx(async () => {
      const ts = await poser();
      const vor = await ist();
      await roh("update public.profiles set aktiv = false where id = $1", [MASTER]);
      const x = await jouer(["--welt=staging", `--zuruecknehmen=${ts}`, "--erwartet=2", "--anwenden", AK], { sqlTuer: sqlSp, freigabe: true });
      return { ...x, gleich: (await ist()).value === vor.value, photos: await rueckPhotos() };
    });
    expect(inaktiv.code).toBe(2);
    expect(inaktiv.text).toMatch(/n'est pas actif/);
    expect(inaktiv.gleich).toBe(true);
    expect(inaktiv.photos).toBe(0);

    const relu = await inTx(async () => {
      const ts = await poser();
      const mitMaId = (await ist()).value;
      const faux = async (w, q) => {
        const t = q.trim();
        const res = await sqlSp(w, q);
        if (/^update public\.app_state set value = /.test(t) && t.includes("where key = 'state:ist' and version =")) {
          await sqlSp(w, `update public.app_state set value = ${"'" + mitMaId.replace(/'/g, "''") + "'"}, version = version + 1 where key = 'state:ist'`);
        }
        return res;
      };
      const x = await jouer(["--welt=staging", `--zuruecknehmen=${ts}`, "--erwartet=2", "--anwenden", AK], { sqlTuer: faux, freigabe: true });
      const ev = await roh("select payload from public.event_log where aktion = 'ist_maid_zurueckgenommen'");
      return { ...x, ev };
    });
    expect(relu.code, relu.text).toBe(1);
    expect(relu.text).toMatch(/ÉCHEC : le CAS a répondu « écrit », mais 2 case\(s\) relue\(s\) avec le maId encore là/);
    expect(relu.ev.length).toBe(1);
    expect(JSON.stringify(relu.ev[0].payload)).toMatch(/avec le maId encore là/);
  });

  //  Contre-relecture T2 (B-2) : --testkonto-erlaubt jamais en prod — refus avant toute requête.
  it("⑮ --testkonto-erlaubt en prod : REFUS rc 2, aucune requête (aller, retour, plan)", async () => {
    for (const argv of [["--welt=prod", "--erwartet=2", "--anwenden", AK, "--testkonto-erlaubt"],
      ["--welt=prod", "--zuruecknehmen=20261106-000000", "--erwartet=1", "--anwenden", AK, "--testkonto-erlaubt"],
      ["--welt=prod", "--testkonto-erlaubt"]]) {
      const journal = [];
      const x = await jouer(argv, { sqlTuer: async (w, q) => { journal.push(q); return sql(w, q); }, freigabe: true });
      expect(x.code, argv.join(" ")).toBe(2);
      expect(x.text).toMatch(/REFUS : --testkonto-erlaubt est interdit en prod \(staging seulement\)\. Rien n'est lu ni écrit\./);
      expect(journal).toEqual([]);
    }
  });

  //  Contre-relecture T2 (B-1, sonde-rueck) : ne retirer que la case restée TELLE QUE R7 l'a laissée.
  it("⑭ r7RueckPlan : retirée seulement si la case, maId ôté, égale la photo ; réécrite (même maId), maId changé, retirée, photo absente : laissées", () => {
    const vorher = { K0: { von: "07:00", bis: "15:00", ts: "t0" }, K1: { von: "07:00", bis: "15:00", ts: "t0" },
      K2: { von: "07:00", bis: "15:00", ts: "t0" }, K3: { von: "07:00", bis: "15:00", ts: "t0" }, K4: { ts: "t0", bis: "15:00", von: "07:00" } };
    const faelle = ["K0", "K1", "K2", "K3", "K4", "K5"].map((key) => ({ key, maId: "id-a" }));
    const ist = {
      K0: { von: "07:00", bis: "15:00", ts: "t0", maId: "id-a" },                     // telle que posée → retirée
      K1: { von: "07:00", bis: "16:45", ts: "2026-11-20T10:00:00Z", maId: "id-a" },   // sonde-rueck : réécrite, MÊME maId → laissée
      K2: { von: "07:00", bis: "15:00", ts: "t0", maId: "id-b" },                     // maId changé → laissée
      K4: { maId: "id-a", von: "07:00", bis: "15:00", ts: "t0" },                     // ordre des clés différent, même contenu → retirée
      K5: { von: "07:00", bis: "15:00", ts: "t0", maId: "id-a" },                     // absente de la photo → laissée
    };
    const p = r7RueckPlan(ist, faelle, vorher);
    expect(p.zurueck.map((z) => z.key)).toEqual(["K0", "K4"]);
    expect(p.anders).toEqual(["K1", "K2", "K5"]);
    expect(p.weg).toEqual(["K3"]);
    //  la sonde du relecteur, telle quelle (sans photo) : rien n'est retiré.
    expect(r7RueckPlan({ W_0_0_0: { von: "07:00", bis: "16:45", ts: "2026-11-20T10:00:00Z", maId: "id-a" } },
      [{ key: "W_0_0_0", maId: "id-a" }]).zurueck).toEqual([]);
  });

  it("⑥ la règle pure est la copie IDENTIQUE de celle de coord/ist-maid (dernière synchronisation : relecture ist-maid, tour 2)", () => {
    const h = (p) => createHash("sha256").update(fs.readFileSync(new URL(p, import.meta.url))).digest("hex");
    expect(h("../lib/reparatur/r7IstMaId.js")).toBe(R7_REGEL_SHA256);
    expect(h("../modules/zeitbefund/istMaId.js")).toBe(IST_MAID_SHA256);
    expect(h("../../docs/IST-MAID/r7-comptage-ist-maid-sur.sql")).toBe(R7_SQL_SHA256);
  });
});
