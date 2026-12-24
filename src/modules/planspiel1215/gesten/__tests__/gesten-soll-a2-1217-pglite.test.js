// ============================================================
//  PLANSPIEL A2 17.12. — banc PGlite du Soll dans la ville (clé planspiel:soll_gesten_1217) : bestätigen / ersetzen / zurück
//  et « Alle abgeleiteten Sollwerte bestätigen », par le setter réel du Leitstand (gesten/soll.js → leitstandPorten().sollSetzen
//  → zwilling_leitstand_soll_setzen → zwilling_soll_setzen), sur l'arbre ENTIER des migrations (monde _welt.js).
//   ① Probe : rien n'est écrit ; « alle » : un appel par Bahnhof mesuré, relu dans zwilling_soll_lesen, Verlauf du serveur
//   ② zurück : le Wert der Leitung s'éteint, la règle redonne le abgeleitete Wert ; ersetzen : une autre valeur
//   ③ la garde du serveur : Bahnhof non mesuré 23514 (même en forçant l'entrée), hors Leitung 42501 ; « alle » s'arrête au
//      premier refus et dit combien étaient faits avant
//   ④ les lignes de la ville (host/gestenBruecke.js sollZusatz) : clé AUS → rien ; AN → lues sur les mêmes réponses
//  DONNÉES INVENTÉES (comptes de banc, heures de banc) ; aucune personne réelle, aucune donnée de paie lue.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

vi.mock("../../../../lib/verlauf.js", () => ({ logEreignis: async () => {}, verlaufAkteur: () => null }));   // le Verlauf de l'app : hors base ici

import { leitstandPorten, REFUS } from "../../../zwillingRegler/leitstand/laden.js";
import { sollLesen } from "../../../zwillingRegler/stundenKetteLaden.js";
import * as soll from "../soll.js";
import { sollZusatz, sollQuellen, eingabeAus, SOLL_GESTEN_SCHALTER } from "../../host/gestenBruecke.js";

const J = (x) => JSON.stringify(x);
const SCHALTER = { "zwilling:stundenkette_1213": "an", "zwilling:leitstand_voll_1213": "an" };
const RECHTE = { sollRegeln: true };
let W;

/** Le rpc de supabase-js, joué dans PGlite sous le compte `k` (arguments nommés, erreur → e.code). */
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

/** Ce que l'hôte lit (zwilling_soll_lesen + zwilling_kette_woche_lesen), sous la forme de quellen.js. */
async function lesen(k = "chefin") {
  const rpc = rpcAls(k);
  const s = await sollLesen({ rpc });
  const h = await leitstandPorten(rpc).historieLesen();
  return { soll: s, leitstand: { historie: h } };
}
const zeilenSoll = async () => (await W.query("select ziel, wert::float8 wert, art, aktiv from public.zwilling_soll order by ziel")).rows;
const verlaufAnzahl = async () => (await W.query("select count(*)::int n from public.zwilling_soll_verlauf")).rows[0].n;

beforeAll(async () => {
  // 20261223150300 pose des objectifs standard (but global 95 %, un par profil) : ce banc part d'une table vide ; elle a son propre banc
  W = await weltAufbauen({ ohne: ["20261223150300_ziele_standard_1223.sql"] });
  await W.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(SCHALTER)]);
  // une semaine close mesurée (heures de banc) : Bahnhöfe 1, 2, 3, 5, 7 ; le Bahnhof 4 n'est PAS mesuré
  const mo = String((await W.query("select (public.zwilling_montag_heute() - 7)::text m")).rows[0].m);
  for (const [g, h] of [[1, 100], [2, 98], [3, 95], [5, 90], [7, 88]]) {
    await W.query("insert into public.zwilling_kette_woche (montag, glied, stunden) values ($1::date, $2, $3)", [mo, g, h]);
  }
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① Probe puis « Alle abgeleiteten Sollwerte bestätigen »", () => {
  it("la liste = les Bahnhöfe mesurés hors Leitung ; Probe sans écriture ; Ja : un appel par Bahnhof, relu", async () => {
    const q = await lesen();
    expect(q.soll.darf_regeln).toBe(true);
    const liste = soll.alleListe(sollQuellen(q));
    expect(liste.map((b) => b.ziel)).toEqual(["glied:2", "glied:3", "glied:5", "glied:7"]);   // jamais 1, 4 (non mesuré), 6
    for (const b of liste) { expect(b.wert).toBeGreaterThan(0); expect(b.wert).toBeLessThanOrEqual(1); expect(b.abgeleitet.quelle).not.toBe("leitung"); }
    const e = eingabeAus("soll.alle_bestaetigen", "alle", q);
    expect(e).toEqual({ id: "soll", eingabe: { ziel: "alle", geste: "bestaetigen", liste } });
    const p = soll.probe(e.eingabe, sollQuellen(q));
    expect(p).toMatchObject({ ok: true, geschrieben: false });
    expect(p.satz).toMatch(/^Probe · nichts wird gespeichert: Bahnhof 2 /);
    expect(await zeilenSoll()).toEqual([]);
    expect(await verlaufAnzahl()).toBe(0);
    const r = await soll.ja(e.eingabe, { profil: "chefin", rechte: RECHTE, porten: leitstandPorten(rpcAls("chefin")) });
    expect(r).toEqual({ anzahl: 4, glieder: ["glied:2", "glied:3", "glied:5", "glied:7"] });
    const z = await zeilenSoll();
    expect(z.map((x) => [x.ziel, x.art, x.aktiv])).toEqual(liste.map((b) => [b.ziel, "bestaetigt", true]));
    for (const b of liste) expect(z.find((x) => x.ziel === b.ziel).wert).toBeCloseTo(b.wert, 6);
    expect(await verlaufAnzahl()).toBe(4);
    // relu : tout vient de la Leitung → plus rien à bestätigen ; la ville propose « zurück » à la place
    const q2 = await lesen();
    expect(soll.alleListe(sollQuellen(q2))).toEqual([]);
    expect(soll.abgeleitetJeBahnhof(sollQuellen(q2)).filter((b) => b.quelle === "leitung").map((b) => b.nr)).toEqual([2, 3, 5, 7]);
  }, 120000);
});

describe("② zurück et ersetzen", () => {
  it("zurück (Bahnhof 3) : le Wert der Leitung s'éteint ; ersetzen (Bahnhof 5) : une autre valeur, art « ersetzt »", async () => {
    const P = leitstandPorten(rpcAls("chefin"));
    const q = await lesen();
    const ez = eingabeAus("soll.zurueck.glied.3", "zurueck", q);
    expect(ez.eingabe).toEqual({ ziel: "glied:3", geste: "zuruecksetzen", wert: null });
    expect(await soll.ja(ez.eingabe, { profil: "chefin", rechte: RECHTE, porten: P })).toMatchObject({ ziel: "glied:3", geste: "zuruecksetzen" });
    expect((await zeilenSoll()).find((x) => x.ziel === "glied:3").aktiv).toBe(false);
    const q2 = await lesen();
    const b3 = soll.abgeleitetJeBahnhof(sollQuellen(q2)).find((b) => b.nr === 3);
    expect(b3.quelle).not.toBe("leitung");
    expect(soll.alleListe(sollQuellen(q2)).map((b) => b.ziel)).toEqual(["glied:3"]);
    // bestätigen d'un seul Bahnhof : la valeur exacte de la règle, avec { wert, quelle } comme « Übernehmen » du Leitstand
    const eb = eingabeAus("soll.bestaetigen.glied.3", 1, q2);
    expect(eb.eingabe).toMatchObject({ ziel: "glied:3", geste: "bestaetigen", wert: b3.wert, abgeleitet: { wert: b3.wert, quelle: b3.quelle } });
    expect(await soll.ja(eb.eingabe, { profil: "chefin", rechte: RECHTE, porten: P })).toMatchObject({ ziel: "glied:3", geste: "bestaetigen" });
    expect((await zeilenSoll()).find((x) => x.ziel === "glied:3")).toMatchObject({ art: "bestaetigt", aktiv: true });
    // ersetzen : le geste d'hier (soll.glied.5, en %)
    expect(await soll.ja({ ziel: "glied:5", geste: "ersetzen", wert: 0.8 }, { profil: "chefin", rechte: RECHTE, porten: P })).toMatchObject({ ziel: "glied:5" });
    expect((await zeilenSoll()).find((x) => x.ziel === "glied:5")).toMatchObject({ art: "ersetzt", wert: 0.8, aktiv: true });
  }, 120000);
});

describe("③ la garde du serveur gagne", () => {
  it("Bahnhof 4 non mesuré : 23514 ; hors Leitung : 42501 ; « alle » s'arrête au premier refus", async () => {
    const C = leitstandPorten(rpcAls("chefin"));
    const r4 = await soll.ja({ ziel: "glied:4", geste: "bestaetigen", wert: 0.9, abgeleitet: { wert: 0.9, quelle: "start" } }, { profil: "chefin", rechte: RECHTE, porten: C });
    expect(r4).toMatchObject({ fehler: true, code: "23514" });
    expect(soll.neinText(r4)).toBe(REFUS["23514"]);
    expect((await zeilenSoll()).some((x) => x.ziel === "glied:4")).toBe(false);
    // même en prêtant localement le profil et le droit, le serveur dit non au compte Einsatzleitung
    const E = leitstandPorten(rpcAls("einsatzleiter"));
    const re = await soll.ja({ ziel: "glied:2", geste: "zuruecksetzen" }, { profil: "chefin", rechte: RECHTE, porten: E });
    expect(re).toMatchObject({ fehler: true, code: "42501" });
    // « alle » forcé avec le Bahnhof 4 au milieu : 2 faits, puis le refus, rien après
    const vor = await verlaufAnzahl();
    const liste = [{ ziel: "glied:2", wert: 0.97, abgeleitet: { wert: 0.97, quelle: "historie" } }, { ziel: "glied:7", wert: 0.9, abgeleitet: { wert: 0.9, quelle: "historie" } },
      { ziel: "glied:4", wert: 0.9, abgeleitet: { wert: 0.9, quelle: "start" } }, { ziel: "glied:5", wert: 0.9, abgeleitet: { wert: 0.9, quelle: "historie" } }];
    const ra = await soll.ja({ ziel: "alle", geste: "bestaetigen", liste }, { profil: "chefin", rechte: RECHTE, porten: C });
    expect(ra).toMatchObject({ fehler: true, code: "23514", gespeichert: 2, bei: "glied:4" });
    expect(soll.neinText(ra)).toBe(`${REFUS["23514"]} (2 davor gespeichert)`);
    expect(await verlaufAnzahl()).toBe(vor + 2);
    expect((await zeilenSoll()).find((x) => x.ziel === "glied:5")).toMatchObject({ art: "ersetzt", wert: 0.8 });   // pas touché après le refus
    // sans le droit lu : rien n'est appelé
    const spion = { sollSetzen: vi.fn() };
    expect(await soll.ja({ ziel: "alle", geste: "bestaetigen", liste }, { profil: "chefin", rechte: {}, porten: spion })).toMatchObject({ fehler: true, code: "42501" });
    expect(spion.sollSetzen).not.toHaveBeenCalled();
  }, 120000);
});

describe("④ les lignes de la ville", () => {
  it("clé AUS : aucune ligne ; AN : zurück / bestätigen par Bahnhof, Bahnhof 4 sous Schloss, « alle »", async () => {
    expect(SOLL_GESTEN_SCHALTER).toBe("planspiel:soll_gesten_1217");
    const q = await lesen();
    const el = { id: "bhf", einstellungen: [{ k: "soll.glied.2" }, { k: "soll.glied.3" }, { k: "soll.glied.4" }, { k: "soll.glied.6" }, { k: "soll.gesamt" }] };
    expect(sollZusatz(el, q, { an: false })).toEqual([]);
    expect(sollZusatz({ id: "x", einstellungen: [{ k: "selbst.global" }] }, q, { an: true })).toEqual([]);
    const z = sollZusatz(el, q, { an: true });
    expect(z.map((x) => x.key)).toEqual(["soll.zurueck.glied.2", "soll.zurueck.glied.3", "soll.bestaetigen.glied.4", "soll.alle_bestaetigen"]);
    expect(z[2].optionen[0].zu).toBe(true);   // Bahnhof 4 : pas mesuré → Schloss
    expect(z[3].name).toBe("Alle abgeleiteten Sollwerte bestätigen");
    expect(z.every((x) => !/\bGlied\b|\bSoll\b/.test(`${x.name} ${x.optionen.map((o) => o.n).join(" ")}`))).toBe(true);
  }, 120000);
});
