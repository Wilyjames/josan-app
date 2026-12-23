// ============================================================
//  PLANSPIEL A5 17.12. — banc PGlite du MIROIR (clé planspiel:spiegel_1217), sur l'arbre ENTIER des migrations (monde
//  _welt.js) : AUCUNE fonction serveur neuve (garde-serveur) — le miroir de l'hôte (host/spiegel.js) se nourrit des deux
//  lectures RÉELLES qui existent déjà :
//   · public.netz_zwilling_verlauf(28)  — ce que l'hôte lit déjà (q.netzVerlauf) : les Vorgänge ouverts par le Netz ;
//   · public.zwilling_fakten_lesen()    — la file unique déjà tenue par le navigateur (zustandStand()).
//   ① aucune migration du Planspiel ; le miroir n'appelle aucun réseau (host/spiegel.js : ni tor, ni rpc, ni supabase)
//   ② envois exacts : Vorgänge sur 7 jours par signal (« glocke:<typ> » lu comme sig.<typ>) ; hors période, paie : jamais
//   ③ file exacte : faits ouverts par règle ; fait fermé, fait protégé, règle de paie : jamais ; ponts réels (Bedingungen)
//   ④ pas lu (lecture refusée) : « nicht gemessen », jamais 0
//  DONNÉES INVENTÉES (comptes et faits de banc) ; aucune personne réelle, aucune donnée de paie lue.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";
import { spiegelAus, brueckenAus, spiegelZeilen, SPIEGEL_SCHALTER } from "../../host/spiegel.js";

const J = (x) => JSON.stringify(x);
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
let W;

const als = async (k, sql, p) => {
  await W.exec("begin");
  try {
    await W.query("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const r = (await W.query(sql, p)).rows[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
};
const schalter = (o) => W.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const VERLAUF = "select public.netz_zwilling_verlauf(28) r";
const FAKTEN = "select public.zwilling_fakten_lesen() r";
let verlauf, stand, jetzt;

beforeAll(async () => {
  W = await weltAufbauen();
  // la carte de prod (fixture du dépôt) : le Netz et les Abläufe tels qu'ils tournent ; puis les trois clés lues ici
  await schalter(JSON.parse(lies("src/lib/zwilling/__tests__/fixtures/carte-prod-20261205-0810.json")));
  await schalter({ [SPIEGEL_SCHALTER]: "an", "netz:motor_1201": "an", "netz:zwilling_verlauf_1201": "an", "zwilling:ein_zustand_1213": "an" });
  // Vorgänge inventés : 3 × glocke:signal_a (1 h, 5 h, 30 h), 1 × glocke:signal_b il y a 10 jours (hors période),
  // 1 × glocke:lohn_hinweis (paie : jamais)
  for (const [i, sig, h] of [[1, "glocke:signal_a", 1], [2, "glocke:signal_a", 5], [3, "glocke:signal_a", 30], [4, "glocke:signal_b", 240], [5, "glocke:lohn_hinweis", 2]]) {
    await W.query(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, signal, herkunft, eroeffnet_am)
      values ('banc_a5', $1, $2, $3, 'motor', now() - make_interval(hours => $4))`, [i, `banc:${i}`, sig, h]);
  }
  // faits inventés de la file, au poste de la Chefin : einweisung_fehlt ×2 ouverts, material_nicht_bereit ×1 ouvert + 1 fermé,
  // un fait protégé (absence), un fait de paie
  const meine = (await W.query("select public.zwilling_verteil_profile($1) p", [KONTEN.chefin.sub])).rows[0].p;
  const fakt = (id, regel, offen = true, geschuetzt = false) => W.query(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, inhaber, geschuetzt, offen)
    values ($1, 'assistent', 'banc', $2, 'Banc', $5, $3, $4)`, [id, regel, geschuetzt, offen, meine]);
  await fakt("banc:1", "einweisung_fehlt"); await fakt("banc:2", "einweisung_fehlt"); await fakt("banc:3", "material_nicht_bereit");
  await fakt("banc:4", "material_nicht_bereit", false); await fakt("banc:5", "abwesenheit_offen", true, true); await fakt("banc:6", "lohn_pruefung");
  verlauf = await als("chefin", VERLAUF);
  stand = await als("chefin", FAKTEN);
  jetzt = Date.now();
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① aucune fonction serveur, aucun réseau", () => {
  it("aucune migration du Planspiel ; le miroir est pur", () => {
    const mig = fs.readdirSync(path.join(process.cwd(), "supabase/migrations"));
    expect(mig.filter((f) => /planspiel.*spiegel/i.test(f))).toEqual([]);   // 23.12 (K1) : le direct a ses migrations (planspiel_…_1223) ; le miroir, lui, n’en a toujours aucune
    const code = lies("src/modules/planspiel1215/host/spiegel.js").split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
    expect(code).not.toMatch(/\btor\(|\.rpc\(|supabase|fetch\(|Date\.now\(/);
  });
});

describe("② les envois réels du Netz", () => {
  it("par signal sur 7 jours ; hors période et paie : jamais", () => {
    expect(typeof verlauf).toBe("object");
    const s = spiegelAus({ verlauf, jetzt });
    expect(s.offen).toBe(null);
    expect(Object.keys(s.versand).sort()).toEqual(["glocke:signal_a"]);
    expect(s.versand["glocke:signal_a"].anzahl).toBe(3);
    expect(Date.parse(s.versand["glocke:signal_a"].zuletzt)).toBeGreaterThan(jetzt - 2 * 3600000);
    const z = spiegelZeilen("sig.signal_a", s);
    expect(z[0][0]).toBe("Vom Netz gesendet in 7 Tagen");
    expect(z[0][1]).toMatch(/^3 · zuletzt \d{2}\.\d{2}\. \d{2}:\d{2}$/);
    expect(z[1]).toEqual(["Offen in der Liste (Kompass)", "nicht gemessen"]);   // file pas tenue : jamais 0
    expect(spiegelZeilen("sig.signal_b", s)[0][1]).toBe("keins");
    expect(spiegelZeilen("sig.lohn_hinweis", s)).toEqual([]);
    expect(J(s)).not.toMatch(/lohn|banc/);
  });
});

describe("③ la file réelle et les ponts", () => {
  it("faits ouverts par règle ; fermé, protégé, paie : jamais ; ponts Einweisung 2, Material 1, System gris", () => {
    expect(Array.isArray(stand.fakten)).toBe(true);
    const s = spiegelAus({ stand, verlauf, jetzt });
    expect(s.offen).toEqual({ einweisung_fehlt: { anzahl: 2, aelteste: expect.any(String) }, material_nicht_bereit: { anzahl: 1, aelteste: expect.any(String) } });
    const b = brueckenAus(s);
    expect(Object.keys(b).sort()).toEqual(["einweisung", "fahrt", "fahrzeug", "kraftstoff", "material", "person_regel", "unterkunft"]);
    expect(b.einweisung.offen).toBe(2);
    expect(b.material.offen).toBe(1);
    expect(b.fahrzeug.offen).toBe(0);
    expect(spiegelZeilen("sig.einweisung_fehlt", s)[1][1]).toMatch(/^2 · seit /);
    expect(spiegelZeilen("bed.einweisung", s)).toEqual([["Offen in der Liste (Kompass)", "2"]]);
    expect(spiegelZeilen("bed.fahrzeug", s)).toEqual([["Offen in der Liste (Kompass)", "nichts offen"]]);
    expect(spiegelZeilen("bed.system", s)).toEqual([["Offen in der Liste (Kompass)", "nicht gemessen"]]);
    expect(J(s)).not.toMatch(/lohn|abwesen|Banc/);
  });
});

describe("④ pas lu", () => {
  it("lecture refusée (clé AUS) : null, « nicht gemessen », jamais 0", async () => {
    await W.query("update public.app_config set value = value - 'zwilling:ein_zustand_1213' - 'netz:zwilling_verlauf_1201' where key = 'read_from'");
    const v2 = await als("chefin", VERLAUF), f2 = await als("chefin", FAKTEN);
    expect([v2, f2]).toEqual(["55000", "55000"]);
    const s = spiegelAus({ stand: null, verlauf: null, jetzt });
    expect(s).toBe(null);
    expect(brueckenAus(s)).toBe(null);
    expect(spiegelZeilen("sig.signal_a", s)).toBe(null);
    expect(spiegelZeilen("bed.einweisung", s)).toEqual([["Offen in der Liste (Kompass)", "nicht gemessen"]]);
  }, 120000);
});
