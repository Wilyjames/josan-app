// AUDIT A3 (30.11) — banc de CONSTAT, rouge attendu : les cloches serveur du Tagesbericht naissent avec an = NULL
// (notification_upsert n'a pas de paramètre « an ») ; le panneau (notifications/logic.js, wirdGeliefert / passtZuWho)
// écarte une ligne sans adresse. Même défaut que HF-GLOCKE-AN (20261118120000, team_gruppe / team_alle), non repris
// pour tagesbericht_dialog_glocke (Rückmeldung, Antwort, « Braucht GF ») ni tagesbericht_auto_glocke_1128.
// Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations). DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { wirdGeliefert } from "../../modules/notifications/logic.js";
import { zeileAlsMeldung } from "../../modules/notifications/repository.js";

const GF = KONTEN.chefin.sub, P1 = KONTEN.verwaltung.sub;
const TANK = "00000000-0000-4000-8000-0000000a3a01";
const TAG = "2026-11-17";   // un mardi, ouvré en RP
let db, n = 0;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const kid = () => `kennung-a3-${String(++n).padStart(4, "0")}`;
async function als(sub, sql, p) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await db.query(sql, p)).rows[0];
    await db.exec("commit");
    return r ? Object.values(r)[0] : null;
  } catch (e) { await db.exec("rollback"); throw e; }
}
// le « who » du panneau bureau (glockeWer : { art: "dispo", drole, kontoId })
const wer = (k) => ({ art: "dispo", drole: k.drole, kontoId: k.sub });
const zeile = async (an, quelle) => (await q(`select quelle_id, an, typ, prioritaet::text prioritaet, titel, text, ziel, created_at
  from public.notifications where empfaenger_id = $1 and quelle_id = $2`, [an, quelle]))[0] || null;

beforeAll(async () => {
  db = await weltAufbauen();
  const schl = Object.fromEntries(["modul", "dialog", "vertretung", "uebergabe", "erinnerung", "auto_erinnerung_1128"].map((k) => ["tagesbericht:" + k, "an"]));
  schl["tagesbericht:datenschutz"] = "aus";
  schl["glocke:keine_auferstehung_1064"] = "an";
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(schl)]);
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), '')::date, (now() at time zone 'Europe/Berlin')::date) $$;`);
  await db.exec(`insert into public.tagesbericht_funktionen (id, name, position) values ('tank', 'Tank', 1);
    insert into public.tagesbericht_themen (id, funktion_id, titel, position, gueltig_ab) values ('${TANK}', 'tank', 'Tankbelege', 1, '2026-01-01');
    insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values
      ('00000000-0000-4000-8000-0000000a3ac1', '${P1}', 'tank', 'haupt', '2026-01-01');`);
  await q("select set_config('tb.heute', $1, false)", [TAG]);
}, 600000);
afterAll(async () => { await db?.close?.(); });

describe("AUDIT A3 · les cloches serveur du Tagesbericht atteignent le panneau", () => {
  it("Rückmeldung de la GF → la cloche de la personne est livrée à son panneau", async () => {
    await als(GF, "select public.tagesbericht_rueckmeldung_schreiben($1, $2, null, $3, null, null, $4, false)", [P1, TAG, "Bitte ergänzen", kid()]);
    const z = await zeile(P1, `tb:rm:${P1}:${TAG}:konto:${P1}`);
    expect(z, "la ligne existe en table").not.toBeNull();
    expect(wirdGeliefert(zeileAlsMeldung(z), wer(KONTEN.verwaltung))).toBe(true);   // le panneau bureau la livre-t-il ?
    expect(z.an).toBe("konto:" + P1);
  });

  it("« Braucht GF » posé par la personne → la cloche de la GF est livrée à son panneau", async () => {
    await als(P1, "select public.tagesbericht_gf_punkt_setzen($1, null, false, null, $2)", [TAG, kid()]);
    const z = await zeile(GF, `tb:gf:${TAG}:konto:${GF}`);
    expect(z, "la ligne existe en table").not.toBeNull();
    expect(wirdGeliefert(zeileAlsMeldung(z), wer(KONTEN.chefin))).toBe(true);   // le panneau bureau la livre-t-il ?
    expect(z.an).toBe("konto:" + GF);
  });

  it("rappel automatique (tagesbericht:auto_erinnerung_1128, passage 16:00) → livré au panneau de la personne", async () => {
    const r = (await q("select public.tagesbericht_auto_erinnerung_1128('nachmittag', $1::date) r", [TAG]))[0].r;
    expect(r.gesendet).toBeGreaterThanOrEqual(1);
    const z = await zeile(P1, "tagesbericht:auto-erinnerung");
    expect(z, "la ligne existe en table").not.toBeNull();
    expect(wirdGeliefert(zeileAlsMeldung(z), wer(KONTEN.verwaltung))).toBe(true);   // le panneau bureau la livre-t-il ?
    expect(z.an).toBe("konto:" + P1);
  });
});
