// ============================================================================
//  Q5 (04.11.2026, décision du propriétaire) · AUD-D01-G1-008 (g1.json) —
//  « allumer l'assistant IA pour les MA (e22_12) ».
//
//  Ce banc JOUE la migration 20261104100500 (toutes les migrations en PGlite)
//  et le bloc de garde de supabase/functions/assistent-ki/index.ts (extrait
//  entre ses marqueurs, ses rpc() sur les VRAIES fonctions SQL) :
//   ① après toutes les migrations, e22_12 = EIN ; la migration se rejoue ;
//   ② EIN + nouvelle fonction : le MA passe (rôle), la GF passe (droit),
//      Lohn sans le menu « Josan-Assistent » → 403 ; rôle illisible → NON ;
//   ③ EIN + ANCIENNE fonction (base du lot, gelée ci-dessous) : le MA prend
//      403 — d'où l'ordre : Edge d'abord, migration ensuite ;
//   ④ l'écran MA : l'onglet « heute » donne `ki={kiUmschreiben}` à
//      AssistentFrage, et la réponse de la porte (200 pour le MA) devient la
//      phrase de l'IA ; un 403 la fait taire (l'assistant répond sans IA).
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { kiUmschreiben, kiZuruecksetzen } from "../../modules/assistent/ki.js";

const MIGRATION = "20261104100500_audit_q5_e22_12_ki_ein.sql";
const ANFANG = "// C15 · E22/38-12 (K1E-03)", ENDE = "// C15 · E22/38-12 Ende";
const TS = fs.readFileSync(path.join(process.cwd(), "supabase", "functions", "assistent-ki", "index.ts"), "utf8");
const NEU = TS.includes(ANFANG) && TS.includes(ENDE) ? TS.slice(TS.indexOf(ANFANG), TS.indexOf(ENDE)) : null;
// Le bloc d'AVANT Q5 (assistent-ki/index.ts sur 211e12495), recopié tel quel.
const ALT = `
    const { data: kiTuerZu } = await admin.rpc("c15_tuer_zu", { p_tuer: "e22_12" });
    if (kiTuerZu === true) {
      const { data: darfKi, error: kiRechtFehler } = await admin.rpc("hat_recht_fuer", { p_uid: u.user.id, p_recht: "ansicht.assistent" });
      if (kiRechtFehler || darfKi !== true) return json({ error: "Keine Berechtigung" }, 403);
    }
`;

const U = {
  ma: "00000000-0000-4000-8000-0000000a5001",
  chefin: "00000000-0000-4000-8000-0000000a5002",
  lohn: "00000000-0000-4000-8000-0000000a5003",
};

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
const json = (body, status = 200) => ({ status, body });
const admin = ({ rollenKaputt = false } = {}) => ({
  rpc: async (name, args) => {
    if (rollenKaputt && name === "rollen_von") return { data: null, error: { message: "timeout" } };
    try {
      const namen = Object.keys(args);
      const sql = `select public.${name}(${namen.map((n, i) => `${n} => $${i + 1}`).join(", ")}) as r`;
      return { data: (await q(sql, namen.map((n) => args[n])))[0].r, error: null };
    } catch (e) { return { data: null, error: { message: String(e.message || e) } }; }
  },
});
const ruf = async (block, wer, opt) => {
  const r = await new AsyncFunction("admin", "u", "json", block + "\nreturn null;")(admin(opt), { user: { id: U[wer] } }, json);
  return r ? `${r.status} ${r.body.error}` : "durch";
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  for (const [drole, id] of Object.entries(U)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, drole + "@q5.test"]);
    if (drole === "ma") await q("insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values ($1, $2, 'mitarbeiter', 'm-1', 'Anna Muster', true)", [id, drole + "@q5.test"]);
    else await q("insert into public.profiles (id, email, role, drole, aktiv) values ($1, $2, 'dispo', $3, true)", [id, drole + "@q5.test", drole]);
  }
  await q("delete from public.role_permissions where rolle = 'lohn' and permission = 'ansicht.assistent'");
}, 900_000);
afterAll(async () => { if (db) await db.close(); });

describe("Q5 · ① die Migration legt e22_12 auf EIN", () => {
  it("nach allen Migrationen : EIN", async () => {
    expect(migrationsListe()).toContain(MIGRATION);
    expect(await q("select scharf from public.app_state_c15_schalter where tuer = 'e22_12'")).toEqual([{ scharf: true }]);
  });
  it("rejouable : zweimal gespielt, eine Zeile, EIN — auch nachdem jemand AUS gelegt hat", async () => {
    await q("update public.app_state_c15_schalter set scharf = false where tuer = 'e22_12'");
    await spielen(db, MIGRATION); await spielen(db, MIGRATION);
    expect(await q("select scharf from public.app_state_c15_schalter where tuer = 'e22_12'")).toEqual([{ scharf: true }]);
  });
  it("kein Recht verändert : der MA hat ansicht.assistent weiterhin nicht", async () => {
    expect(await q("select public.hat_recht_fuer($1, 'ansicht.assistent') as r", [U.ma])).toEqual([{ r: false }]);
  });
});

describe("Q5 · ② EIN + neue Funktion", () => {
  it("der Block steht in assistent-ki/index.ts", () => expect(NEU).toBeTruthy());
  it("MA : durch (über seine Rolle) ; GF : durch ; Lohn ohne Menü : 403", async () => {
    expect(await ruf(NEU, "ma")).toBe("durch");
    expect(await ruf(NEU, "chefin")).toBe("durch");
    expect(await ruf(NEU, "lohn")).toBe("403 Keine Berechtigung");
  });
  it("Rolle nicht lesbar : der MA bekommt NEIN (ein Fehler ist nie ein Ja)", async () => {
    expect(await ruf(NEU, "ma", { rollenKaputt: true })).toBe("403 Keine Berechtigung");
  });
});

describe("Q5 · ③ EIN + alte Funktion : deshalb Edge zuerst", () => {
  it("die alte Funktion sperrt den MA aus", async () => {
    expect(await ruf(ALT, "ma")).toBe("403 Keine Berechtigung");
    expect(await ruf(ALT, "chefin")).toBe("durch");
  });
});

describe("Q5 · ④ die MA-App zeigt die KI", () => {
  it("Reiter « heute » : AssistentFrage bekommt ki={kiUmschreiben}", () => {
    const app = fs.readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
    expect(app).toMatch(/\{tab==="heute"&&!maDokId&&<AssistentFrage ki=\{kiUmschreiben\}/);
  });
  it("die Antwort der Tür (200 für den MA) wird der KI-Satz ; ein 403 lässt das Gerät ohne KI antworten", async () => {
    const tuer = (block, wer) => async () => ((await ruf(block, wer)) === "durch"
      ? { data: { art: "umschreibung", satz: "Was fehlt mir heute?" } } : { error: { status: 403 } });
    kiZuruecksetzen();
    expect(await kiUmschreiben("was fehlt heute bei mir", { aufruf: tuer(NEU, "ma") })).toEqual({ satz: "Was fehlt mir heute?", gesendet: "was fehlt heute bei mir" });
    kiZuruecksetzen();
    expect(await kiUmschreiben("was fehlt heute bei mir", { aufruf: tuer(ALT, "ma") })).toBe(null);
    kiZuruecksetzen();
  });
});
