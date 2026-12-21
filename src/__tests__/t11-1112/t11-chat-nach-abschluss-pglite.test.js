// ============================================================
//  T11 (12.11.2026, M1.ba-12) — banc SERVEUR, PGlite avec TOUTES les migrations, sous RLS.
//  Migration T11 : trg_15c_chat_nach_abschluss, interrupteur read_from["chat:nach_abschluss"]
//  (fiche docs/schalter/chat-nach-abschluss.md).
//  ① sans la migration : un message dans un fil fermé depuis J+31 PASSE (la faute : seul le client refusait) ;
//  ② avec, AUS : pareil (aujourd'hui, mot pour mot) ;
//  ③ EIN : J+29 écrit, J+31 refusé côté serveur ; délai réglable ; quittance de lecture et Disposition non jugées ;
//  ④ rejouable, ROLLBACK.   DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";

const MIG = fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).find((f) => /_t11_chat_nach_abschluss\.sql$/.test(f));
const p2 = (n) => String(n).padStart(2, "0");
/** L'id d'un fil de Schicht dont le jour (J) est aujourd'hui (Berlin) − `tage`. */
function schichtKonv(tage) {
  const heute = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Berlin" }));
  const j = new Date(heute.getFullYear(), heute.getMonth(), heute.getDate() - tage);
  const mo = new Date(j); mo.setDate(mo.getDate() - ((mo.getDay() + 6) % 7));
  const so = new Date(mo); so.setDate(so.getDate() + 6);
  return `s_${p2(mo.getDate())}-${p2(mo.getMonth() + 1)}-${p2(so.getDate())}-${p2(so.getMonth() + 1)}-${String(so.getFullYear()).slice(2)}_b0_t${(j.getDay() + 6) % 7}`;
}
const K29 = "chat:konv:" + schichtKonv(29), K31 = "chat:konv:" + schichtKonv(31), K3 = "chat:konv:" + schichtKonv(3);
const FREMD = { id: "m-dora", vonId: "dora-d", text: "Vorher", ts: "2026-10-01T08:00:00Z" };
const EIGEN = { id: "m-anna0", vonId: "anna-a", vonName: "Anna Arndt", text: "Bin da", ts: "2026-10-01T07:00:00Z" };   // qui a écrit est participant (app_state_ma_konv_beteiligt)
const START = () => ({ messages: [EIGEN, FREMD] });

async function welt(ohne) {
  const db = await basisAufbauen({ ohne });
  for (const k of [K29, K31, K3]) await db.query("insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, now())", [k, JSON.stringify(START())]);
  return db;
}
const setzen = async (db) => { for (const k of [K29, K31, K3]) await db.query("update public.app_state set value = $2, version = version + 1 where key = $1", [k, JSON.stringify(START())]); };
const schalter = async (db, k, w) => (w == null
  ? db.query("update public.app_config set value = value - $1 where key = 'read_from'", [k])
  : db.query("insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || jsonb_build_object($1::text, $2::text)", [k, w]));
const voll = async (db, k) => JSON.parse((await db.query("select value from public.app_state where key = $1", [k])).rows[0].value);
/** Le Mitarbeiter (anna-a) écrit le fil (REST, sous RLS et la règle MA trg_15 : ses messages, vonId = lui). */
async function ma(db, key, umbauen) {
  const w = await voll(db, key); umbauen(w);
  return code(als(db, "ma", async () => {
    const r = await db.query("update public.app_state set value = $2, version = version + 1 where key = $1 returning key", [key, JSON.stringify(w)]);
    if (!r.rows.length) throw Object.assign(new Error("keine Zeile (RLS)"), { code: "rls" });
  }));
}
const schreibt = (id) => (w) => { w.messages = [...(w.messages || []), { id, vonId: "anna-a", vonName: "Anna Arndt", text: "Noch eine Frage zum Aufmaß", ts: new Date().toISOString() }]; };
const liest = (w) => { w.messages = w.messages.map((m) => (m.id === "m-dora" ? { ...m, gelesenVon: [...(m.gelesenVon || []), "anna-a"] } : m)); };
const hat = async (db, k, id) => (await voll(db, k)).messages.some((m) => m.id === id);

describe("T11 · serveur : fil d'une Baustelle terminée, écriture encore N jours", () => {
  let ohne, mit;
  beforeAll(async () => {
    expect(MIG, "la migration T11 est dans supabase/migrations").toBeTruthy();
    ohne = await welt([MIG]); mit = await welt([]);
  }, 300000);
  afterAll(async () => { await ohne?.close(); await mit?.close(); });

  it("① sans la migration, même EIN : J+31 PASSE au serveur (la faute : seul le client refusait)", async () => {
    await schalter(ohne, "chat:nach_abschluss", "ein");
    expect(await ma(ohne, K31, schreibt("m-j31"))).toBe("ok");
    expect(await hat(ohne, K31, "m-j31")).toBe(true);
  }, 120000);

  it("② avec la migration, AUS (absent, « an », « aus ») : J+31 passe comme aujourd'hui", async () => {
    for (const w of [null, "an", "aus"]) {
      await schalter(mit, "chat:nach_abschluss", w); await setzen(mit);
      expect(await ma(mit, K31, schreibt("m-aus")), String(w)).toBe("ok");
    }
  }, 120000);

  describe("③ EIN", () => {
    beforeAll(async () => { await schalter(mit, "chat:nach_abschluss", "ein"); });

    it("J+29 écrit, J+31 refusé côté serveur (rien n'est posé)", async () => {
      await setzen(mit);
      expect(await ma(mit, K29, schreibt("m-j29"))).toBe("ok");
      expect(await hat(mit, K29, "m-j29")).toBe(true);
      expect(await ma(mit, K31, schreibt("m-j31"))).toBe("42501");
      expect(await voll(mit, K31)).toEqual(START());
      expect(await ma(mit, K3, schreibt("m-j3"))).toBe("ok");
    }, 120000);

    it("le délai se règle : N = 2 ferme J+3 ; une valeur fausse vaut 30", async () => {
      await schalter(mit, "chat:nach_abschluss_tage", "2"); await setzen(mit);
      expect(await ma(mit, K3, schreibt("m-n2"))).toBe("42501");
      await schalter(mit, "chat:nach_abschluss_tage", "abc"); await setzen(mit);
      expect(await ma(mit, K29, schreibt("m-n30"))).toBe("ok");
      expect(await ma(mit, K31, schreibt("m-n30b"))).toBe("42501");
      await schalter(mit, "chat:nach_abschluss_tage", null);
    }, 120000);

    it("après le délai : la quittance de lecture passe toujours ; la Disposition n'est pas jugée", async () => {
      await setzen(mit);
      expect(await ma(mit, K31, liest)).toBe("ok");
      expect((await voll(mit, K31)).messages.find((m) => m.id === "m-dora").gelesenVon).toEqual(["anna-a"]);
      const w = await voll(mit, K31);
      w.messages.push({ id: "m-dispo", vonId: "dispo", vonName: "Disposition", text: "Info", ts: new Date().toISOString() });
      expect(await code(als(mit, "einsatzleiter", () => mit.query("update public.app_state set value = $2, version = version + 1 where key = $1", [K31, JSON.stringify(w)])))).not.toBe("42501");
    }, 120000);
  });

  it("④ rejouée : même résultat ; ROLLBACK : J+31 passe de nouveau", async () => {
    await mit.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8")));
    await setzen(mit);
    expect(await ma(mit, K31, schreibt("m-rejeu"))).toBe("42501");
    await mit.exec("drop trigger if exists trg_15c_chat_nach_abschluss on public.app_state; select public.dokumente_probe_wachen_angleichen(); drop function if exists public.chat_nach_abschluss_garde();");
    expect(await ma(mit, K31, schreibt("m-rb"))).toBe("ok");
  }, 120000);
});
