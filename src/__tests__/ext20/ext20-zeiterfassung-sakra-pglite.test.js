// ============================================================
//  EXT-20 · Hotfix 3.5.2 (28.10.2026) — DIE ZEITERFASSUNG, SERVERSEITIG
//  (Migration 20261030260000).
//
//  Inhaber (Wortlaut) : « le mitarbeiter a le droit d'écrire son Zeiterfassung
//  mais ce serait geprüft par le Lohn-Manager qui peut le modifier à sa
//  guise » — Präzisierung : « le Sakra est le chef de la Baustelle, il doit
//  écrire les entrées des Mitarbeiter qui étaient au chantier avec lui ».
//
//  Die Woche KW45 : Block 0 (Nord), Tag 0 = Sami Sakra (150 SA) + Mia Mitte ;
//  Tag 1 = Mia allein. Block 1 (Süd), Tag 0 = Olaf Ost. Sami und Mia haben ein
//  Mitarbeiterkonto ; dazu je ein Konto für die 15 Dispo-Profile.
//   ① Sakra schreibt die Ist-Zeit seiner Schicht → ok (ROT ohne den Fix) ;
//   ② Sakra für eine andere Baustelle / einen anderen Tag → 42501 ;
//   ③ einfacher MA : eigene ok, fremde 42501 ;
//   ④ lohn prüft und ändert frei ; danach Sakra und MA → 42501 ;
//   ⑤ die 16 Rollen : kein Profil gewinnt oder verliert ein Recht auf
//     state:ist, den Prüfstempel setzen nur master, chefin, lohn.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIGRATION = "20261030260000_ext20_zeiterfassung_sakra_schreibt.sql";
const ROLLEN = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "qm", "mitarbeiter"];
const SERVER = { master: "administrator", chefin: "geschaeftsfuehrung", material: "materialwirtschaft",
  lnb: "ln_manager", qm: "qualitaetsmanagement" };
const PRUEFER = ["master", "chefin", "lohn"];   // sonder.zeit_abrechnen (rechteKatalog.js)
const id = (i) => `00000000-0000-4000-8000-0000002e0${String(i).padStart(3, "0")}`;
const KONTO = Object.fromEntries(ROLLEN.map((d, i) => [d, id(i)]));
const SAMI = id(90), MIA = id(91);

const WOCHE = { tag: "KW45", monday: "2026-11-02T00:00:00.000Z", blocks: [
  { a: "Nord, Hauptstr. 1", rn: "R1", t: ["Nord", "Nord", "", "", "", "", ""],
    d: [["07:00-15:00", "Kunde A"], ["07:00-15:00", "Kunde A"], null, null, null, null, null],
    p: [[["150 SA", "Sami Sakra", "", "", "s-1", ""], null, null],
        [["300", "Mia Mitte", "", "", "m-2", ""], ["300", "Mia Mitte", "", "", "m-2", ""], null]], m: [] },
  { a: "Süd, Weg 2", rn: "R2", t: ["Süd", "", "", "", "", "", ""], d: [["06:00-14:00", "Kunde B"], null, null, null, null, null, null],
    p: [[["300", "Olaf Ost", "", "", "o-3", ""]]], m: [] }] };
const IST = () => ({
  "KW45_0_0_0": { von: "07:00", bis: "15:00", ts: "2026-11-02T16:00:00Z" },
  "KW45_0_0_1": { von: "07:00", bis: "15:00", ts: "2026-11-02T16:00:00Z" },
  "KW45_0_1_1": { von: "07:00", bis: "15:00", ts: "2026-11-03T16:00:00Z" },
  "KW45_1_0_0": { von: "06:00", bis: "14:00", ts: "2026-11-02T15:00:00Z" },
});
const STEMPEL = { von: "Lena Lohn", rolle: "lohn", am: "2026-11-04T09:00:00Z" };

async function bauen(mitFix) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (mitFix || f !== MIGRATION) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const ma = [[SAMI, "sami@e20.test", "s-1", "Sami Sakra"], [MIA, "mia@e20.test", "m-2", "Mia Mitte"],
    [KONTO.mitarbeiter, "olaf@e20.test", "o-3", "Olaf Ost"]];
  for (const [u, mail, mid, name] of ma) {
    await q("insert into auth.users (id, email) values ($1, $2)", [u, mail]);
    await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', $3, $4)", [u, mail, mid, name]);
  }
  for (const d of ROLLEN.filter((r) => r !== "mitarbeiter")) {
    await q("insert into auth.users (id, email) values ($1, $2)", [KONTO[d], d + "@e20.test"]);
    await q("insert into public.profiles (id, email, role, drole, name) values ($1, $2, $3, $4, $4)",
      [KONTO[d], d + "@e20.test", SERVER[d] || d, d]);
  }
  const setzen = (k, v) => q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
    on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [k, JSON.stringify(v)]);
  await setzen("app:stammdaten", { mitarbeiter: [
    { id: "s-1", name: "Sami Sakra", email: "sami@e20.test", funktionen: ["150"] },
    { id: "m-2", name: "Mia Mitte", email: "mia@e20.test", funktionen: ["300"] },
    { id: "o-3", name: "Olaf Ost", email: "olaf@e20.test", funktionen: ["300"] }] });
  await setzen("plan:week:KW45", WOCHE);
  const als = async (sub, fn) => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { return await fn(); } finally {
      await db.exec("reset role");
      await db.query("select set_config('request.jwt.claims', '', false)");
    }
  };
  const voll = async () => {
    const [z] = await q("select value, version from public.app_state where key = 'state:ist'");
    return z ? { wert: JSON.parse(z.value), version: Number(z.version) } : null;
  };
  /** Le geste du client (supabase.js set) : une case changée, CAS sur la version. */
  const ist = async (sub, k, wert) => {
    const vor = await voll();
    // W1-b (20261031099800) : die MA-Sitzung sieht die Zeile nicht mehr, sie liest
    // ihre Part und schreibt über sie (supabase.js : « lu en part → écrit en part »).
    const teil = await als(sub, async () => {
      const z = await q("select 1 from public.app_state where key = 'state:ist'");
      if (z.length) return null;
      const [{ r }] = await q("select public.app_state_eigen_lesen('state:ist') r");
      return r && r.value != null ? { wert: JSON.parse(r.value), version: Number(r.version) } : null;
    });
    const neu = { ...(teil ? teil.wert : vor.wert) };
    if (wert === null) delete neu[k]; else neu[k] = wert;
    try {
      if (teil) {
        await als(sub, () => q("select public.app_state_eigen_schreiben('state:ist', $1, $2)", [JSON.stringify(neu), teil.version]));
        return { ok: true };
      }
      const r = await als(sub, () => q(`update public.app_state set value = $2, version = $3
        where key = $1 and version = $4 returning version`, ["state:ist", JSON.stringify(neu), vor.version + 1, vor.version]));
      return r.length ? { ok: true } : { ok: false, code: "0ROWS" };
    } catch (e) { return { ok: false, code: e.code, message: String(e.message || e) }; }
  };
  const frisch = (v = IST()) => setzen("state:ist", v);
  return { db, q, ist, voll, frisch };
}

let A, OHNE;
beforeAll(async () => {
  [A, OHNE] = await Promise.all([bauen(true), bauen(false)]);
}, 600000);
afterAll(async () => { if (A) await A.db.close(); if (OHNE) await OHNE.db.close(); });

const ok = (r, wer) => expect(r, `${wer} : ${r.message}`).toMatchObject({ ok: true });
const nein = (r, wer) => { expect(r.ok, `${wer} hätte abgelehnt werden müssen`).toBe(false); expect(r.code, r.message).toBe("42501"); };
const neu = (von, bis, extra = {}) => ({ von, bis, ts: "2026-11-02T18:00:00Z", ...extra });

describe("EXT-20 · ① der Sakra schreibt für seine Schicht", () => {
  it("Sakra trägt die Ist-Zeit von Mia (gleiche Baustelle, gleicher Tag) ein → ok", async () => {
    await A.frisch();
    ok(await A.ist(SAMI, "KW45_0_0_1", neu("07:00", "16:30")), "Sami");
    expect((await A.voll()).wert.KW45_0_0_1).toMatchObject({ von: "07:00", bis: "16:30" });
  });
  it("Sakra trägt für sich selbst ein → ok", async () => {
    await A.frisch();
    ok(await A.ist(SAMI, "KW45_0_0_0", neu("07:00", "15:30")), "Sami");
  });
  it("ROT OHNE DEN FIX : derselbe Geste wird auf 7b6f59890 abgelehnt (42501)", async () => {
    await OHNE.frisch();
    nein(await OHNE.ist(SAMI, "KW45_0_0_1", neu("07:00", "16:30")), "Sami ohne Fix");
  });
  it("Sakra legt eine neue Ist-Zeit für Mia an (Case noch leer) → ok", async () => {
    const v = IST(); delete v.KW45_0_0_1;
    await A.frisch(v);
    ok(await A.ist(SAMI, "KW45_0_0_1", neu("07:00", "15:00")), "Sami");
  });
});

describe("EXT-20 · ② nicht für andere Baustellen oder Tage", () => {
  it("Sakra für Olaf (andere Baustelle) → 42501", async () => {
    await A.frisch();
    nein(await A.ist(SAMI, "KW45_1_0_0", neu("06:00", "15:00")), "Sami → Olaf");
  });
  it("Sakra für Mia an einem Tag, an dem er nicht Sakra ist → 42501", async () => {
    await A.frisch();
    nein(await A.ist(SAMI, "KW45_0_1_1", neu("07:00", "17:00")), "Sami → Mia Tag 1");
  });
});

describe("EXT-20 · ③ der einfache Mitarbeiter", () => {
  it("Mia schreibt ihre eigene Ist-Zeit → ok", async () => {
    await A.frisch();
    ok(await A.ist(MIA, "KW45_0_0_1", neu("07:00", "15:15")), "Mia");
  });
  it("Mia schreibt die Ist-Zeit des Sakra (fremd, gleiche Schicht) → 42501", async () => {
    await A.frisch();
    nein(await A.ist(MIA, "KW45_0_0_0", neu("07:00", "18:00")), "Mia → Sami");
  });
  it("Mia schreibt für Olaf (fremd, andere Baustelle) → 42501", async () => {
    await A.frisch();
    nein(await A.ist(MIA, "KW45_1_0_0", neu("06:00", "18:00")), "Mia → Olaf");
  });
});

describe("EXT-20 · ④ der Lohn-Manager prüft und ändert frei", () => {
  it("lohn ändert die vom Sakra eingetragene Zeit und setzt den Prüfstempel → ok", async () => {
    await A.frisch();
    ok(await A.ist(SAMI, "KW45_0_0_1", neu("07:00", "16:30")), "Sami");
    ok(await A.ist(KONTO.lohn, "KW45_0_0_1", neu("07:00", "16:00", { st: "ok", geprueft: STEMPEL })), "lohn");
    expect((await A.voll()).wert.KW45_0_0_1).toMatchObject({ bis: "16:00", geprueft: STEMPEL });
  });
  it("nach der Prüfung : Sakra → 42501, Mia (eigene) → 42501, auch löschen", async () => {
    await A.frisch({ ...IST(), KW45_0_0_1: neu("07:00", "16:00", { st: "ok", geprueft: STEMPEL }) });
    nein(await A.ist(SAMI, "KW45_0_0_1", neu("07:00", "17:00", { st: "ok", geprueft: STEMPEL })), "Sami nach Prüfung");
    nein(await A.ist(SAMI, "KW45_0_0_1", neu("07:00", "17:00")), "Sami nach Prüfung, ohne Stempel");
    nein(await A.ist(MIA, "KW45_0_0_1", neu("07:00", "17:00")), "Mia nach Prüfung");
    nein(await A.ist(MIA, "KW45_0_0_1", null), "Mia löscht nach Prüfung");
  });
  it("nach der Prüfung ändert lohn weiter frei → ok", async () => {
    await A.frisch({ ...IST(), KW45_0_0_1: neu("07:00", "16:00", { st: "ok", geprueft: STEMPEL }) });
    ok(await A.ist(KONTO.lohn, "KW45_0_0_1", neu("07:00", "15:45", { st: "ok", geprueft: { ...STEMPEL, am: "2026-11-05T09:00:00Z" } })), "lohn");
  });
  it("das Mitarbeiterkonto setzt den Prüfstempel nie selbst → 42501", async () => {
    await A.frisch();
    nein(await A.ist(SAMI, "KW45_0_0_1", neu("07:00", "16:00", { geprueft: STEMPEL })), "Sami stempelt");
    nein(await A.ist(MIA, "KW45_0_0_1", neu("07:00", "16:00", { geprueft: STEMPEL })), "Mia stempelt");
  });
  it("die anderen Schichten der Karte bleiben unberührt (eine Case je Geste)", async () => {
    await A.frisch({ ...IST(), KW45_0_0_1: neu("07:00", "16:00", { st: "ok", geprueft: STEMPEL }) });
    ok(await A.ist(SAMI, "KW45_0_0_0", neu("07:00", "15:10")), "Sami eigene, Nachbar geprüft");
  });
});

describe("EXT-20 · ⑥ drei Werte : Soll, Ist von Sakra/Team, Ist des Lohn-Managers (Inhaber 28.10)", () => {
  const MELDUNG = { von: "07:00", bis: "16:30", wer: "Sami Sakra", ts: "2026-11-02T18:00:00Z" };
  it("lohn korrigiert daneben — die Meldung bleibt, auch wenn sein Schreiber sie weglässt", async () => {
    await A.frisch({ ...IST(), KW45_0_0_1: neu("07:00", "16:30", { meldung: MELDUNG }) });
    ok(await A.ist(KONTO.lohn, "KW45_0_0_1", neu("07:00", "16:00", { st: "ok", geprueft: STEMPEL })), "lohn");
    expect((await A.voll()).wert.KW45_0_0_1).toMatchObject({ von: "07:00", bis: "16:00", meldung: MELDUNG });
  });
  it("ein Profil überschreibt die Meldung nicht → 42501", async () => {
    await A.frisch({ ...IST(), KW45_0_0_1: neu("07:00", "16:30", { meldung: MELDUNG }) });
    nein(await A.ist(KONTO.lohn, "KW45_0_0_1", neu("07:00", "16:00", { meldung: { ...MELDUNG, bis: "16:00" } })), "lohn fälscht");
    nein(await A.ist(KONTO.einsatzleiter, "KW45_1_0_0", neu("06:00", "14:00", { meldung: MELDUNG })), "einsatzleiter erfindet");
  });
  it("der Sakra meldet mit « meldung » → ok", async () => {
    await A.frisch();
    ok(await A.ist(SAMI, "KW45_0_0_1", neu("07:00", "16:30", { meldung: MELDUNG })), "Sami");
  });
});

describe("EXT-20 · ⑤ die 16 Rollen", () => {
  const profile = ROLLEN.filter((r) => r !== "mitarbeiter");
  for (const d of profile) {
    it(`${d} : Ist-Zeit ändern wie vorher ; Prüfstempel ${PRUEFER.includes(d) ? "ja" : "nein"}`, async () => {
      await A.frisch(); await OHNE.frisch();
      const mit = await A.ist(KONTO[d], "KW45_1_0_0", neu("06:00", "14:30"));
      const ohne = await OHNE.ist(KONTO[d], "KW45_1_0_0", neu("06:00", "14:30"));
      expect(mit.ok, `${d} : ${mit.message || ""} / ohne Fix : ${ohne.message || ""}`).toBe(ohne.ok);
      await A.frisch();
      const stempel = await A.ist(KONTO[d], "KW45_1_0_0", neu("06:00", "14:30", { st: "ok", geprueft: { ...STEMPEL, rolle: d } }));
      if (PRUEFER.includes(d)) ok(stempel, d);
      else if (mit.ok) nein(stempel, d);
      else expect(stempel.ok).toBe(false);
    });
  }
  it("mitarbeiter (Olaf, kein Sakra) : eigene ok, fremde 42501", async () => {
    await A.frisch();
    ok(await A.ist(KONTO.mitarbeiter, "KW45_1_0_0", neu("06:00", "14:20")), "Olaf");
    nein(await A.ist(KONTO.mitarbeiter, "KW45_0_0_1", neu("07:00", "14:20")), "Olaf → Mia");
  });
  it("die Profile mit Prüfrecht sind die von sonder.zeit_abrechnen (eine Quelle)", async () => {
    const r = await A.q("select rolle::text r from public.role_permissions where permission = 'sonder.zeit_abrechnen' order by 1");
    const drole = { administrator: "master", geschaeftsfuehrung: "chefin" };
    expect(r.map((x) => drole[x.r] || x.r).sort()).toEqual([...PRUEFER].sort());
  });
});
