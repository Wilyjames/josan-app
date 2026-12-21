// ZÉRO Tausch (audit-komm 1111, docs/AUDIT-1111/komm.md:85, NON COUVERT) — un Tausch
// (state:sonstige_antraege, typ tausch) passe à genehmigt/abgelehnt par un profil SANS
// sonder.antrag_tausch : Lohn (ligne REST) et Verwaltung (part app_state_eigen_schreiben).
// CORRECTION : 20261111429840, interrupteur read_from["antraege.tausch_nur_entscheider"]
// (docs/schalter/antraege-tausch-nur-entscheider.md), garde sœur trg_17_app_state_tausch_entscheiden.
//   ① AUS (défaut) = la prod d'aujourd'hui : le constat de l'audit (Lohn, Verwaltung accordent).
//   ② EIN : Lohn/Verwaltung refusés 42501 (genehmigt, abgelehnt, pose directe) ; les 4 décideurs
//     accordent et refusent ; MA dépose / retire comme avant ; la réponse « nein » du collègue
//     reste libre ; Vorschuss inchangé ; service_role passe.
//   ③ rejeu de la migration ; ④ retour AUS = comportement d'avant.
// Droits de PRODUCTION (supabase/baseline/rollenrechte-produktion.json, _basis.js).
// DONNÉES INVENTÉES. TZ_ROT=1 : monde SANS la migration (② rouge).
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";

const K = "state:sonstige_antraege";
const MIG = "20261111429840_tausch_nur_entscheider.sql";
const MSG = "Keine Berechtigung — einen Schicht-Tausch entscheiden nur Profile mit sonder.antrag_tausch";
const EIN = `insert into public.app_config (key, value) values ('read_from', '{"antraege.tausch_nur_entscheider": "ein"}'::jsonb)
             on conflict (key) do update set value = public.app_config.value || '{"antraege.tausch_nur_entscheider": "ein"}'::jsonb`;
const AUS = "update public.app_config set value = value - 'antraege.tausch_nur_entscheider' where key = 'read_from'";
const ENTSCHEIDER = ["master", "chefin", "teamleiter", "einsatzleiter"];
const OHNE = ["unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "kraftstoff", "fuhrpark", "material", "lnb", "qm"];

const tausch = (id, extra = {}) => ({ id, mitarbeiterId: "anna-a", name: "Erfunden anna-a", typ: "tausch", status: "beantragt",
  schichtRef: "2026-11-20|frueh|obj-erf", zielMitarbeiterId: null, grund: "erfunden", createdAt: "2026-11-10T08:00:00Z", ...extra });
const vorschuss = (id, extra = {}) => ({ id, mitarbeiterId: "bert-b", name: "Erfunden bert-b", typ: "vorschuss", status: "beantragt",
  betrag: 200, createdAt: "2026-11-10T08:00:00Z", ...extra });
let db;

async function setzen(antraege) {
  await db.query(`insert into public.app_state (key, value, version) values ($1, $2, 1)
                  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`,
  [K, JSON.stringify({ antraege, checkins: [] })]);
}
const liste = async () => JSON.parse((await db.query("select value from public.app_state where key = $1", [K])).rows[0].value).antraege;
const status = async (id) => (await liste()).find((a) => a.id === id)?.status;

/** La porte du client (src/supabase.js set) sous le compte `wer` : la ligne si elle est visible
 *  (CAS), sinon la PART (app_state_eigen_lesen / app_state_eigen_schreiben). `fn` transforme la
 *  liste antraege vue. Rend { weg, code, msg }. */
async function schreiben(wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  let weg = "rest"; let code = "ok"; let msg = "";
  try {
    const sicht = (await db.query("select value, version from public.app_state where key = $1", [K])).rows[0];
    if (sicht) {
      const neu = JSON.parse(sicht.value);
      neu.antraege = fn(neu.antraege);
      const r = await db.query("update public.app_state set value = $2, version = $3, updated_at = now() where key = $1 and version = $4",
        [K, JSON.stringify(neu), Number(sicht.version) + 1, Number(sicht.version)]);
      if (!r.affectedRows) code = "0-ligne";
    } else {
      weg = "part";
      const t = (await db.query("select public.app_state_eigen_lesen($1) r", [K])).rows[0].r;
      const teil = t ? JSON.parse(t.value) : { antraege: [], checkins: [] };
      teil.antraege = fn(Array.isArray(teil.antraege) ? teil.antraege : []);
      await db.query("select public.app_state_eigen_schreiben($1, $2, $3)", [K, JSON.stringify(teil), t ? Number(t.version) : 0]);
    }
  } catch (e) { code = e.code || "err"; msg = String(e.message || e); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
  return { weg, code, msg };
}
const setze = (id, patch) => (l) => l.map((a) => (a.id === id ? { ...a, ...patch } : a));
/** Un compte passe le Tausch t-anna de beantragt à `ziel` ; rend le statut relu et le code. */
async function entscheiden(wer, ziel) {
  await setzen([tausch("t-anna")]);
  const r = await schreiben(wer, setze("t-anna", { status: ziel, bearbeitetVon: wer }));
  return { ...r, st: await status("t-anna") };
}

beforeAll(async () => {
  db = await basisAufbauen(process.env.TZ_ROT === "1" ? { ohne: [MIG] } : {});
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("① AUS (défaut) — la prod d'aujourd'hui, mot pour mot", () => {
  it("AUS : Lohn (ligne REST) et Verwaltung (part) accordent un Tausch SANS le droit — constat de l'audit", async () => {
    await db.exec(AUS);
    const lohn = await entscheiden("lohn", "genehmigt");
    expect(lohn).toMatchObject({ weg: "rest", code: "ok", st: "genehmigt" });
    const verw = await entscheiden("verwaltung", "genehmigt");
    expect(verw).toMatchObject({ weg: "part", code: "ok", st: "genehmigt" });
    expect(await entscheiden("lohn", "abgelehnt")).toMatchObject({ code: "ok", st: "abgelehnt" });
  }, 300000);
  it("AUS : les 4 décideurs accordent ; MA + 9 rôles restent refusés (témoins)", async () => {
    await db.exec(AUS);
    for (const w of ENTSCHEIDER) expect((await entscheiden(w, "genehmigt")).st, w).toBe("genehmigt");
    for (const w of ["ma", ...OHNE]) expect((await entscheiden(w, "genehmigt")).st, w).toBe("beantragt");
  }, 300000);
});

describe("② EIN — un Tausch n'est décidé qu'avec sonder.antrag_tausch", () => {
  it("EIN : Lohn refusé 42501 (genehmigt, abgelehnt) par la ligne REST", async () => {
    await db.exec(EIN);
    for (const ziel of ["genehmigt", "abgelehnt"]) {
      const r = await entscheiden("lohn", ziel);
      expect(r, ziel).toMatchObject({ weg: "rest", code: "42501", st: "beantragt" });
      expect(r.msg).toContain(MSG);
    }
  }, 300000);
  it("EIN : Verwaltung refusée 42501 (genehmigt, abgelehnt) par la part app_state_eigen_schreiben", async () => {
    await db.exec(EIN);
    for (const ziel of ["genehmigt", "abgelehnt"]) {
      const r = await entscheiden("verwaltung", ziel);
      expect(r, ziel).toMatchObject({ weg: "part", code: "42501", st: "beantragt" });
      expect(r.msg).toContain(MSG);
    }
  }, 300000);
  it("EIN : pose directe d'un Tausch déjà genehmigt (entrée neuve) ou par changement de typ — refusée à Lohn", async () => {
    await db.exec(EIN);
    await setzen([]);
    const neu = await schreiben("lohn", (l) => [...l, tausch("t-neu", { status: "genehmigt" })]);
    expect(neu.code).toBe("42501");
    expect(await liste()).toEqual([]);
    await setzen([tausch("t-typ", { typ: "sonstige", status: "genehmigt" })]);
    expect((await schreiben("lohn", setze("t-typ", { typ: "tausch" }))).code).toBe("42501");
    await setzen([tausch("t-weg")]);
    expect((await schreiben("lohn", setze("t-weg", { typ: "sonstige", status: "genehmigt" }))).code).toBe("42501");
  }, 300000);
  it("EIN : les 4 décideurs accordent et refusent (témoins)", async () => {
    await db.exec(EIN);
    for (const w of ENTSCHEIDER) {
      expect(await entscheiden(w, "genehmigt"), w).toMatchObject({ code: "ok", st: "genehmigt" });
      expect(await entscheiden(w, "abgelehnt"), w).toMatchObject({ code: "ok", st: "abgelehnt" });
    }
  }, 300000);
  it("EIN : MA + 9 rôles toujours refusés (rien ne s'ouvre)", async () => {
    await db.exec(EIN);
    for (const w of ["ma", ...OHNE]) expect((await entscheiden(w, "genehmigt")).st, w).toBe("beantragt");
  }, 300000);
  it("EIN : Lohn garde les autres gestes du Tausch (pruefung, notiz) et un Tausch déjà décidé reste tel quel", async () => {
    await db.exec(EIN);
    await setzen([tausch("t-anna"), tausch("t-fait", { status: "genehmigt" })]);
    expect((await schreiben("lohn", setze("t-anna", { status: "pruefung" }))).code).toBe("ok");
    expect((await schreiben("lohn", setze("t-fait", { notiz: "erfunden" }))).code).toBe("ok");
    expect(await status("t-anna")).toBe("pruefung");
  }, 300000);
});

describe("② EIN — le Mitarbeiter, comme avant", () => {
  // Mesure AUS puis EIN du même geste : le résultat ne change pas.
  async function beide(vorher, fn, wer = "ma") {
    const aus = []; const ein = [];
    for (const [modus, ziel] of [[AUS, aus], [EIN, ein]]) {
      await db.exec(modus);
      await setzen(vorher());
      const r = await schreiben(wer, fn);
      ziel.push({ code: r.code, liste: (await liste()).map((a) => `${a.id}:${a.status}`).sort() });
    }
    return { aus: aus[0], ein: ein[0] };
  }
  it("MA dépose un Tausch (beantragt, puis kollege) : accepté, AUS = EIN", async () => {
    const d = await beide(() => [], (l) => [...l, tausch("t-dep")]);
    expect(d.aus.code).toBe("ok");
    expect(d.aus.liste).toEqual(["t-dep:beantragt"]);
    expect(d.ein).toEqual(d.aus);
    const k = await beide(() => [], (l) => [...l, tausch("t-kol", { status: "kollege", zielMitarbeiterId: "bert-b" })]);
    expect(k.aus.code).toBe("ok");
    expect(k.ein).toEqual(k.aus);
  }, 300000);
  it("MA retire son Tausch avant décision (→ entfallen) : accepté, AUS = EIN", async () => {
    const d = await beide(() => [tausch("t-ret")], setze("t-ret", { status: "entfallen" }));
    expect(d.aus.code).toBe("ok");
    expect(d.aus.liste).toEqual(["t-ret:entfallen"]);
    expect(d.ein).toEqual(d.aus);
  }, 300000);
  it("Le collègue nommé répond « nein » (kollege → abgelehnt) : même résultat AUS = EIN", async () => {
    const vorher = () => [tausch("t-frage", { mitarbeiterId: "bert-b", name: "Erfunden bert-b", status: "kollege", zielMitarbeiterId: "anna-a", kollegeAntwort: null })];
    const d = await beide(vorher, setze("t-frage", { status: "abgelehnt", kollegeAntwort: "nein", kollegeGrund: "erfunden" }));
    expect(d.ein).toEqual(d.aus);
    // et pour un profil Dispo de la ligne REST, la même forme exacte reste ouverte (pas une décision)
    const l = await beide(vorher, setze("t-frage", { status: "abgelehnt", kollegeAntwort: "nein", kollegeGrund: "erfunden" }), "lohn");
    expect(l.aus.code).toBe("ok");
    expect(l.ein).toEqual(l.aus);
  }, 300000);
});

describe("② EIN — Vorschuss et service inchangés", () => {
  it("Vorschuss : Lohn accorde, Verwaltung reste refusée — AUS = EIN", async () => {
    for (const [wer, erwartet] of [["lohn", "genehmigt"], ["verwaltung", "beantragt"], ["chefin", "genehmigt"]]) {
      const st = [];
      for (const modus of [AUS, EIN]) {
        await db.exec(modus);
        await setzen([vorschuss("v-bert")]);
        await schreiben(wer, setze("v-bert", { status: "genehmigt" }));
        st.push(await status("v-bert"));
      }
      expect(st, wer).toEqual([erwartet, erwartet]);
    }
  }, 300000);
  it("service_role pose un Tausch décidé : passe", async () => {
    await db.exec(EIN);
    await setzen([tausch("t-anna")]);
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ role: "service_role" })]);
    try {
      await db.query("update public.app_state set value = $2 where key = $1", [K, JSON.stringify({ antraege: [tausch("t-anna", { status: "genehmigt" })], checkins: [] })]);
    } finally { await db.query("select set_config('request.jwt.claims', '', false)"); }
    expect(await status("t-anna")).toBe("genehmigt");
  }, 300000);
});

describe("③ rejeu, ④ retour AUS", () => {
  it("rejeu de la migration : un seul déclencheur, même refus", async () => {
    await spielen(db, MIG);
    const n = (await db.query(`select count(*)::int n from pg_trigger where tgrelid = 'public.app_state'::regclass
      and tgname = 'trg_17_app_state_tausch_entscheiden' and not tgisinternal`)).rows[0].n;
    expect(n).toBe(1);
    await db.exec(EIN);
    expect((await entscheiden("lohn", "genehmigt")).code).toBe("42501");
  }, 300000);
  it("les fonctions neuves : DEFINER, search_path figé, aucun EXECUTE pour public/anon/authenticated", async () => {
    for (const f of ["tausch_nur_entscheider_an()", "app_state_tausch_entscheiden_garde()"]) {
      const p = (await db.query(`select prosecdef, proconfig from pg_proc where oid = $1::regprocedure`, [`public.${f}`])).rows[0];
      expect(p.prosecdef, f).toBe(true);
      expect(String(p.proconfig), f).toContain("search_path=public, pg_temp");
      for (const r of ["anon", "authenticated"]) {
        expect((await db.query(`select has_function_privilege($1, $2::regprocedure, 'execute') d`, [r, `public.${f}`])).rows[0].d, `${r} ${f}`).toBe(false);
      }
    }
  }, 300000);
  it("retour AUS : Lohn et Verwaltung accordent de nouveau (comportement d'avant)", async () => {
    await db.exec(AUS);
    expect(await entscheiden("lohn", "genehmigt")).toMatchObject({ code: "ok", st: "genehmigt" });
    expect(await entscheiden("verwaltung", "genehmigt")).toMatchObject({ code: "ok", st: "genehmigt" });
  }, 300000);
});
