// ROUGE VOULU : P045-1 — la Verwaltung accorde un Urlaub alors que la ligne state:verwaltung n'existe pas encore :
// le compte n'est pas débité (« Urlaubstage konnten NICHT vom Konto abgezogen werden ») et l'écriture reste coincée
// dans la file (« Teil-Schreibung abgelehnt ») — à verdir par la correction dans src/supabase.js (chemin « part » choisi
// pour une clé que la session lit ENTIÈRE) ou, côté serveur, par une fonction neuve à côté de app_state_eigen_schreiben
// (20261106120500 ④ / 20261029180600) qui laisse créer la ligne à une session qui peut la lire entière et l'écrire.
// ============================================================
//  PARCOURS 045 (11.11.2026) · Verwaltung · Anträge & Abwesenheit.
//
//  Joué à l'écran (build de prod, monde de banc boot-bank, compte p-rolle-verwaltung@bank.test) :
//  Anträge › « ☎ Abwesenheit erfassen » › Fabian Nack, Urlaub, 25.–27.11.2026 › « Erfassen »
//  (ou « Genehmigen » d'un Urlaub) sur un monde SANS ligne state:verwaltung :
//    toasts « Urlaubstage konnten NICHT vom Konto abgezogen werden » puis « Erfasst — gilt sofort … » ;
//    réseau : 403 rpc/app_state_eigen_schreiben {42501 « urlaubKonto » ne reçoit pas d'entrée ici} (×2) ;
//    console : « [storage] Teil-Schreibung abgelehnt — bleibt in der Warteschlange: state:verwaltung ».
//  L'Antrag est « genehmigt », le compte ne bouge pas : deux écrans, deux vérités (Rest faux).
//  Avec une ligne state:verwaltung présente, le même geste débite bien (« 🏖 3 Urlaubstag(e) vom Konto abgezogen »).
//
//  Ce banc rejoue le geste au niveau serveur, sous la session de la Verwaltung :
//   ① elle a le droit d'écrire la clé (app_state_schreibbar) et de la lire entière (dokumente.medizinisch.select) ;
//   ② une insertion REST directe de la ligne passe (RLS) — le droit est là ;
//   ③ le chemin que le client prend (app_state_eigen_schreiben) refuse 42501 : ROUGE.
//  Tout est INVENTÉ (monde de banc, comptes p-rolle-*).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";

let db = null, KONTEN = null;
const WERT = JSON.stringify({ urlaubKonto: { "fabian-nack": { jahr: 2026, genommen: 3,
  gebuchteAntraege: { "p045-a1": { tage: 3, tageListe: ["2026-11-25", "2026-11-26", "2026-11-27"], von: "2026-11-25", bis: "2026-11-27" } } } } });

async function alsVerwaltung(fn) {
  const k = KONTEN.find((x) => x.drole === "verwaltung");
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.id, role: "authenticated" })]);
  await db.exec("begin; set local role authenticated");
  try { return await fn(); } finally { await db.exec("rollback"); }
}
const fehler = (p) => p.then(() => null, (e) => e.code || String(e.message));

beforeAll(async () => {
  const welt = await import("../../../scripts/r33/boot-bank/welt.mjs");
  KONTEN = welt.KONTEN;
  ({ db } = await welt.weltBauen({}));
  // le monde de banc n'a pas de ligne state:verwaltung (comme une base neuve)
  expect((await db.query("select 1 from public.app_state where key = 'state:verwaltung'")).rows.length).toBe(0);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("P045-1 · Verwaltung — la première écriture du compte de congés", () => {
  it("① la Verwaltung peut écrire state:verwaltung et la lire entière", async () => {
    const r = await alsVerwaltung(async () => (await db.query(
      "select public.app_state_schreibbar('state:verwaltung') s, public.hat_recht('dokumente.medizinisch.select') m")).rows[0]);
    expect(r).toEqual({ s: true, m: true });
  });

  it("② une insertion REST directe de la ligne passe (le droit est là)", async () => {
    const e = await alsVerwaltung(() => fehler(db.query(
      "insert into public.app_state (key, value, version) values ('state:verwaltung', $1, 1)", [WERT])));
    expect(e).toBeNull();
  });

  it("③ ROUGE — le chemin du client (app_state_eigen_schreiben) refuse l'urlaubKonto que la Verwaltung a le droit d'écrire", async () => {
    const e = await alsVerwaltung(() => fehler(db.query(
      "select public.app_state_eigen_schreiben('state:verwaltung', $1::text, null::bigint)", [WERT])));
    // aujourd'hui : "42501" (« urlaubKonto » ne reçoit pas d'entrée ici) — le congé accordé n'est pas débité
    expect(e).toBeNull();
  });
});
