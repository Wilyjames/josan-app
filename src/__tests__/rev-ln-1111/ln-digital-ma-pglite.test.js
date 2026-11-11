// REV-LN 1111 (repris du parcours 002, réécrit) — TRANCHÉ selon la recommandation (délégation de Wilfrid du 10.11) : la porte admet « digital » derrière l'interrupteur read_from["ln_ma_digital"] (AUS par défaut, migration 20261111322000 NON posée) ; à AUS, la porte refuse comme avant ET `lnMaDigitalErlaubt()` répond false (le bouton ne doit pas être offert — Plan.jsx / App.jsx hors domaine, décrits au rapport). Était rouge : le bouton offert était refusé à chaque tap.
// ============================================================
//  PARCOURS 002 (11.11.2026) — Mitarbeiter, Leistungsnachweis, 390×844.
//
//  VU À L'ÉCRAN (build local, monde de banc) : Plan → Schicht passée du
//  20.10 → « Nach der Schicht » → Leistungsnachweis « fehlt » → tap sur
//  « digital erfasst ✓ » : la ligne reste « fehlt », un bandeau rouge dit
//  « Keine Berechtigung — das Mitarbeiterkonto reicht ein (hochgeladen), es
//  prüft nicht (19.10-25.10.26|0|1) ». Le même bouton existe dans l'ancien
//  MaPlan (App.jsx l. 21082). Le geste est donc PROPOSÉ et TOUJOURS refusé.
//
//  Le banc joue le VRAI geste client (lnDigital) puis l'écrit comme la
//  session Mitarbeiter, contre PGlite + toutes les migrations.
//  Données inventées (monde du helper w4/_ma-schreiben.js).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, aendern, lesen } from "../w4/_ma-schreiben.js";
import { setDemo } from "../../lib/storage.js";
import { lnDigital } from "../../modules/maDesign2/plan/planGesten.js";
import { lnMaDigitalErlaubt, lnMaDigitalCacheLeeren } from "../../modules/ln/maDigital.js";
import { U } from "../w4/_ma-schreiben.js";

let db;
const zelle = (name, id) => ["Sakra", name, "", "", id, ""];
const leer = () => ["", "", "", ""];
const WOCHE = {
  tag: "KW43", monday: "2026-10-19T00:00:00.000Z",
  blocks: [
    { a: "Baustelle P002", rn: "", t: ["", "A", "", "", "", "", ""], d: [], m: [],
      p: [[leer(), zelle("Anna Arndt", "anna-a"), leer(), leer(), leer(), leer(), leer()]] },
  ],
};
const K = "state:ln";
const KEY = "KW43|0|1";

beforeAll(async () => {
  db = await baseAufbauen();
  await setzen(db, "plan:week:KW43", WOCHE);
  await setzen(db, K, {});
}, 600000);
afterAll(async () => { if (db) await db.close(); });

/** Ce que le bouton produit : la valeur que `setLnState` reçoit (Plan.jsx → planGesten.lnDigital). */
async function wasDerKnopfSchreibt() {
  setDemo(true);
  let fn = null; const toasts = [];
  await lnDigital({ key: KEY, dd: new Date(2026, 9, 20), name: "Anna Arndt", setLnState: (f) => { fn = f; }, toast: (t) => toasts.push(t) });
  setDemo(false);
  return fn;
}

describe("Parcours 002 · « digital erfasst ✓ » du Mitarbeiter passe la porte state:ln", () => {
  it("contrôle : le dépôt « hochgeladen » du même Mitarbeiter sur la même case passe", async () => {
    const r = await aendern(db, "anna", K, (m) => ({ ...(m || {}), [KEY]: { st: "hochgeladen", wer: "Anna Arndt", fileId: "f-1", quelle: "mitarbeiter" } }), {});
    expect(r.ok, JSON.stringify(r)).toBe(true);
    await setzen(db, K, {});
  });

  /** La question du client, posée comme la session Mitarbeiter la poserait (rpc → PGlite). */
  const alsAnna = (db0) => ({ rpc: async (fn) => {
    await db0.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U.anna, user_role: "mitarbeiter", role: "authenticated" })]);
    await db0.exec("set role authenticated");
    try { const r = await db0.query(`select public.${fn}() as v`); return { data: r.rows[0].v, error: null }; }
    catch (e) { return { data: null, error: { code: e.code, message: e.message } }; }
    finally { await db0.exec("reset role"); await db0.query("select set_config('request.jwt.claims', '', false)"); }
  } });
  const schalter = async (an) => {
    await db.query("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
    await db.query(an ? "update public.app_config set value = value || '{\"ln_ma_digital\": \"ein\"}'::jsonb where key = 'read_from'"
      : "update public.app_config set value = value - 'ln_ma_digital' where key = 'read_from'");
    lnMaDigitalCacheLeeren();
  };

  it("interrupteur AUS (défaut) : la porte refuse comme avant, et le client sait qu'il ne doit PAS offrir le bouton", async () => {
    await schalter(false);
    await setzen(db, K, {});
    expect(await lnMaDigitalErlaubt({ sb: alsAnna(db) }), "bouton non offert").toBe(false);
    const fn = await wasDerKnopfSchreibt();
    const r = await aendern(db, "anna", K, (m) => fn(m || {}), {});
    expect(r.ok, "AUS : aucun droit élargi").toBe(false);
    expect(((await lesen(db, K)).value || {})[KEY]).toBeUndefined();
  });

  it("interrupteur EIN : le geste « digital erfasst ✓ » tel que l'écran l'écrit est accepté", async () => {
    await schalter(true);
    await setzen(db, K, {});
    expect(await lnMaDigitalErlaubt({ sb: alsAnna(db) }), "bouton offert").toBe(true);
    const fn = await wasDerKnopfSchreibt();
    expect(typeof fn, "le bouton écrit via setLnState").toBe("function");
    const r = await aendern(db, "anna", K, (m) => fn(m || {}), {});
    const nachher = (await lesen(db, K)).value || {};
    expect(r.ok, `refus serveur d'un geste proposé au Mitarbeiter : ${JSON.stringify(r)}`).toBe(true);
    expect(nachher[KEY] && nachher[KEY].st).toBe("digital");
  });

  it("interrupteur EIN : les autres gardes tiennent (pas d'auto-acceptation, un LN accepté reste en lecture seule)", async () => {
    await schalter(true);
    await setzen(db, K, {});
    const selbst = await aendern(db, "anna", K, (m) => ({ ...(m || {}), [KEY]: { st: "digital", wer: "Anna Arndt", pruefer: "Anna", pruefTs: "2026-11-11T08:00:00Z" } }), {});
    expect(selbst.ok, "pruefer posé par le MA").toBe(false);
    await setzen(db, K, { [KEY]: { st: "geprueft", wer: "Anna Arndt", pruefer: "LN-Management" } });
    const ueber = await aendern(db, "anna", K, (m) => ({ ...(m || {}), [KEY]: { st: "digital", wer: "Anna Arndt" } }), {});
    expect(ueber.ok, "un LN accepté ne redevient pas « digital »").toBe(false);
    await schalter(false);
  });
});
