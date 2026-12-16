// ============================================================
//  PLANSPIEL A3 17.12. — banc PGlite de l'Autopilot par domaine et de la Netz-Stufe 0–3 d'un signal, depuis la ville
//  (clé planspiel:autopilot_netz_1217), sur l'arbre ENTIER des migrations (monde _welt.js).
//   ① Autopilot : la ligne « Autopilot · Planung · Stufe » → geste selbst (zwilling_selbststaendigkeit_setzen, bereich planung)
//      → autopilot_stufen_lesen rend le nouveau niveau ; Administrator : 42501 du serveur ; maîtresse AUS : {} (« Autopilot aus »)
//   ② Netz : la ligne « netz.signal.<regel> » → geste netz : Probe (jumeau, rien d'annoncé), Ja = simulation_melden puis
//      anwenden ; la ligne « signal|<regel>|alle » est au niveau choisi, une version de plus ; hors Leitung : 42501
//  DONNÉES INVENTÉES (comptes de banc) ; aucune personne réelle, aucune donnée de paie lue.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

vi.mock("../../../../lib/verlauf.js", () => ({ logEreignis: async () => {}, verlaufAkteur: () => null }));

import { selbstPorten } from "../../../zwillingRegler/selbst/selbst.js";
import * as selbst from "../selbst.js";
import * as netz from "../netzSteuerung.js";
import { a3Eingabe, a3Wert, autopilotZusatz } from "../../host/gestenBruecke.js";

const J = (x) => JSON.stringify(x);
const MEISTER = "zwilling:autopilot_1214";
let W;

const rpcAls = (k) => async (name, args = {}) => {
  const n = Object.keys(args);
  if (!/^[a-z_]+$/.test(name) || n.some((x) => !/^p_[a-z_]+$/.test(x))) throw Object.assign(new Error("nom"), { code: "42883" });
  await W.exec("begin");
  try {
    await W.query("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const r = (await W.query(`select public.${name}(${n.map((x, i) => `${x} => $${i + 1}`).join(", ")}) r`, n.map((x) => args[x]))).rows[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); throw e; }
};
const tor = (k) => async (name, args = {}) => { try { return await rpcAls(k)(name, args); } catch (e) { return { fehler: true, code: String(e.code || "") }; } };
const schalter = (o) => W.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => W.query("update public.app_config set value = value - $1 where key = 'read_from'", [k]);

/** Le dépôt du Netz de l'app (steuerungRepository), joué dans PGlite sous le compte `k` (refus : { fehler: texte, code }, comme aufruf). */
const alsRepo = (k) => async (name, args) => { const r = await tor(k)(name, args); return r && r.fehler === true ? { fehler: "Nicht gespeichert", code: r.code } : r; };
const repoAls = (k) => ({
  simulationMelden: ({ werte, stufen, version, ergebnis }) => alsRepo(k)("netz_steuerung_simulation_melden", { p_werte: J(werte), p_stufen: J(stufen), p_version: version, p_ergebnis: J(ergebnis) }),
  anwenden: ({ werte, stufen, grund, version, simulation }) => alsRepo(k)("netz_steuerung_anwenden", { p_werte: J(werte), p_stufen: J(stufen), p_grund: grund, p_version: version, p_simulation: simulation }),
});

beforeAll(async () => {
  W = await weltAufbauen();
  await W.query(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$`);
  await W.query("select set_config('tb.heute', '2026-12-01', false)");
  await schalter({ "zwilling:regler_1213": "an", "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
    "netz:zwilling_verlauf_1201": "an", "netz:steuerung_1201": "an" });
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("① Autopilot par domaine", () => {
  it("maîtresse AUS : {} → « Autopilot aus » ; AN : le niveau du domaine suit la Selbstständigkeit du Bereich", async () => {
    const C = tor("chefin");
    expect(await C("autopilot_stufen_lesen", {})).toEqual({});
    expect(a3Wert("autopilot.stufe.plan", { stufen: {} })).toBe("Autopilot aus");
    await schalter({ [MEISTER]: "an" });
    const vor = await C("autopilot_stufen_lesen", {});
    expect(Object.keys(vor).sort()).toEqual(["geld", "komm", "ln", "netz", "plan", "res", "terrain", "verw"]);
    const alt = a3Wert("autopilot.stufe.plan", { stufen: vor });
    expect(Number.isInteger(alt)).toBe(true);
    const neu = alt === 3 ? 2 : 3;
    const e = a3Eingabe("autopilot.stufe.plan", neu);
    expect(e).toEqual({ id: "selbst", eingabe: { stufe: neu, bereich: "planung" } });
    const lesen = await selbstPorten(C).lesen();
    expect(lesen.darf).toBe(true);
    expect(selbst.probe(e.eingabe, { lesen })).toMatchObject({ ok: true, geschrieben: false, bereich: "planung" });
    expect(await C("autopilot_stufen_lesen", {})).toEqual(vor);   // la Probe n'a rien écrit
    const r = await selbst.ja(e.eingabe, { profil: "chefin", rechte: { selbstDarf: true }, porten: selbstPorten(C), lesen });
    expect(r.fehler).toBeUndefined();
    const nach = await C("autopilot_stufen_lesen", {});
    expect(nach.plan).toBe(neu);
    expect(a3Wert("autopilot.stufe.plan", { stufen: nach })).toBe(neu);
    for (const d of ["terrain", "ln", "res", "verw", "komm"]) expect(nach[d], d).toBe(vor[d]);   // les autres domaines n'ont pas bougé
    // la ligne de la ville, relue
    const [z] = autopilotZusatz({ einstellungen: [{ k: "autopilot.domaene.plan" }] }, { stufen: nach, an: true });
    expect(z).toMatchObject({ key: "autopilot.stufe.plan", name: "Autopilot · Planung · Stufe" });
    expect(autopilotZusatz({ einstellungen: [{ k: "autopilot.domaene.geld" }] }, { stufen: nach, an: true })).toEqual([]);   // Geld : jamais ici
  }, 120000);

  it("Administrator : 42501 du serveur, même avec le droit prêté localement ; rien ne change", async () => {
    const M = tor("master");
    const vor = await M("autopilot_stufen_lesen", {});
    const r = await selbst.ja({ stufe: 1, bereich: "terrain" }, { profil: "chefin", rechte: { selbstDarf: true }, porten: selbstPorten(M), lesen: null });
    expect(r).toMatchObject({ fehler: true, code: "42501" });
    expect(await M("autopilot_stufen_lesen", {})).toEqual(vor);
    await ohne(MEISTER);
  }, 120000);
});

describe("② Netz-Stufe d'un signal", () => {
  it("Probe sans annonce ; Ja : simulation annoncée puis anwenden ; la ligne « signal » est au niveau choisi", async () => {
    const C = tor("chefin");
    const verlauf = await C("netz_zwilling_verlauf", { p_tage: 28 });
    expect(verlauf.fehler).toBeUndefined();
    const sims = async () => Number((await W.query("select count(*)::int n from public.netz_steuerung_simulationen")).rows[0].n);
    const vorSim = await sims();
    const version = (await W.query("select version from public.netz_motor_einstellungen where id = 1")).rows[0].version;
    const e = a3Eingabe("netz.signal.banc_signal", 1, { grund: "Banc A3: Signal vorschlagen" });
    expect(e.eingabe.entwurf).toEqual({ werte: {}, stufen: { "signal|banc_signal|alle": 1 } });
    const p = netz.probe(e.eingabe, { verlauf });
    expect(p).toMatchObject({ ok: true, geschrieben: false });
    expect(await sims()).toBe(vorSim);   // la Probe n'annonce rien
    // hors Leitung : refusé avant tout appel ; puis le serveur refuse le compte Einsatzleitung même avec le droit prêté
    expect(await netz.ja(e.eingabe, { profil: "teamleiter", rechte: { netzLeitung: true }, verlauf, probe: p, repo: repoAls("chefin") })).toMatchObject({ fehler: true, code: "42501" });
    const re = await netz.ja(e.eingabe, { profil: "chefin", rechte: { netzLeitung: true }, verlauf, probe: p, repo: repoAls("einsatzleiter") });
    expect(re).toMatchObject({ fehler: expect.any(String), code: "42501", schritt: "simulieren" });
    const r = await netz.ja(e.eingabe, { profil: "chefin", rechte: { netzLeitung: true }, verlauf, probe: p, repo: repoAls("chefin") });
    expect(r.fehler, J(r)).toBeUndefined();
    expect(r.version).toBe(version + 1);
    expect(r.stufen).toEqual(expect.arrayContaining([expect.objectContaining({ art: "signal", element: "banc_signal", aktion: "alle", stufe: 1 })]));
    expect(await sims()).toBe(vorSim + 1);
    const nachher = await C("netz_zwilling_verlauf", { p_tage: 28 });
    expect((nachher.stufen || []).find((z) => z.art === "signal" && z.element === "banc_signal")).toMatchObject({ stufe: 1 });
  }, 180000);
});
