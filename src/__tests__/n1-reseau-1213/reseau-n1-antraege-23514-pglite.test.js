// ============================================================
//  N1 (13.12.2026, lot réseau) — LE 23514 DE app_state_eigen_schreiben_eintrag (2 fois le 07.12, serveur-1213.md §2,
//  « pas élucidé ») REPRODUIT : il vient du garde de forme de state:antraege (20261111429850, trg_17, clé
//  antraege.form_check) — une demande NEUVE ou CHANGÉE qui enfreint une règle (date illisible, Bis avant Von, type ou
//  statut inconnu, nom absent, id en double). Ce n'est PAS la contrainte kv_zeilen_waechter.bereich (gardée en amont).
//  ① un Mitarbeiter qui envoie par la porte « une demande = une ligne » un Urlaub Bis < Von → 23514 nommé (« Ungültiger
//     Antrag … Bis-Datum liegt vor Von-Datum … Nichts wurde gespeichert. »), RIEN d'écrit ; la même demande valide passe ;
//  ② un Urlaub sans Von, un Bis illisible : même refus nommé (un statut interdit au MA : 42501, le droit d'abord) ;
//  ③ le client traduit ce refus en phrase allemande (fehlerKlartext), sans le code ni le nom technique de la clé.
//  Reste (rapport N1) : l'écrivain client qui a produit les deux refus du 07.12 n'est pas identifié — les formulaires du
//  Mitarbeiter (MaC2Antrag, abwesenheitDatumFehler) refusent déjà ces cas avant l'envoi.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";

const J = (x) => JSON.stringify(x);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(k, sql, p) {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await q(sql, p))[0];
    await db.exec("commit");
    return r ? r.r : null;
  } catch (e) { await db.exec("rollback"); return { code: e.code, message: e.message }; }
}
const ALT = [{ id: "u-b0", name: "Bernd Baum", maId: "bernd-b", typ: "urlaub", von: "2026-12-01", bis: "2026-12-02", status: "beantragt" }];
const urlaub = (id, von, bis, extra = {}) => ({ id, name: "Anna Arndt", maId: "anna-a", typ: "urlaub", von, bis, status: "beantragt", ...extra });

async function schreiben(neu) {
  const teil = await als("ma", "select public.app_state_eigen_lesen('state:antraege') r");
  const version = Number(teil.version);
  const basis = teil.value;
  const wert = J([...JSON.parse(basis), neu]);
  return als("ma", "select public.app_state_eigen_schreiben_eintrag('state:antraege', $1, $2::bigint, $3) r", [wert, version, basis]);
}
const anzahl = async (id) => (await q("select count(*)::int n from public.app_state a, jsonb_array_elements(a.value::jsonb) e where a.key = 'state:antraege' and e ->> 'id' = $1", [id]))[0].n;

beforeAll(async () => {
  db = await weltAufbauen({});
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`,
    [J({ "antraege.form_check": "ein", eigen_eintrag: "ein" })]);
  await q("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [J({ firma: "Josan", schreibrechte: {}, mitarbeiter: [{ id: "anna-a", name: "Anna Arndt", email: "ma@m2droits.test", tel: "1" }, { id: "bernd-b", name: "Bernd Baum", email: "ma2@m2droits.test", tel: "2" }] })]);
  await q("insert into public.app_state (key, value, version) values ('state:antraege', $1, 1) on conflict (key) do update set value = excluded.value", [J(ALT)]);
}, 1_800_000);
afterAll(async () => { await db?.close(); });

describe("N1 · 23514 sur app_state_eigen_schreiben_eintrag : le garde de forme de state:antraege", () => {
  it("① Bis < Von : 23514 nommé, rien d'écrit ; la même demande valide passe", async () => {
    const r = await schreiben(urlaub("u-a9", "2026-12-20", "2026-12-10"));
    expect(r && r.code, J(r)).toBe("23514");
    expect(r.message).toMatch(/Ungültiger Antrag .*Bis-Datum liegt vor Von-Datum.*Nichts wurde gespeichert/);
    expect(await anzahl("u-a9")).toBe(0);
    const ok = await schreiben(urlaub("u-a9", "2026-12-10", "2026-12-20"));
    expect(ok && ok.code, J(ok)).toBeUndefined();
    expect(await anzahl("u-a9")).toBe(1);
  });
  it("② Von absent, Bis illisible : même refus nommé (un statut que le MA ne peut pas poser : 42501 d'abord)", async () => {
    const a = await schreiben(urlaub("u-a10", "", "2026-12-20"));
    expect(a.code).toBe("23514"); expect(a.message).toMatch(/Von-Datum fehlt/);
    const b = await schreiben(urlaub("u-a11", "2026-12-21", "2026-02-30"));
    expect(b.code).toBe("23514"); expect(b.message).toMatch(/Bis-Datum ist kein gültiges Datum/);
    const c = await schreiben(urlaub("u-a13", "2026-12-21", "2026-12-22", { status: "offen" }));
    expect(c.code).toBe("42501");
  });
  it("③ le client le dit en allemand, sans code ni clé technique", async () => {
    const r = await schreiben(urlaub("u-a12", "2026-12-20", "2026-12-10"));
    const t = fehlerKlartext(r);
    expect(t).not.toMatch(/23514|state:antraege/);
    expect(t).toMatch(/Antrag|Datum|gespeichert|ungültig/i);
  });
});
