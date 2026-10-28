// ============================================================
//  EXT-13 (28.10.2026) · LE TOR DE LA BASCULE C2/C3 — kv_tabellen_lesen en
//  tables, < 20 ms Ø et < 100 ms max par appel, à la taille de la Production.
//  Migrations 20261030130000 (un passage), 20261030130100 (le texte gardé) et
//  20261030130200 (la mesure du Deploy-Agent).
//
//  Le monde : _ext13-welten.js, prodGroesse (86 MA ; material 368 entrées /
//  307 Ko, conf2 528 / 247 Ko, fuelreq 498 / 179 Ko, fuhrpark 250 / 55 Ko,
//  notation 461 / 68 Ko). Le geste mesuré, comme en vrai : une écriture KV
//  (une entrée change : nouvelle version, miroir et forme suivent), puis les
//  lectures des trois comptes (master, lohn, Mitarbeiter), plusieurs tours.
//  Le temps est celui de l'appel de la porte seul (une clé par appel, comme
//  le Staging l'a mesurée).
//   ① chaque domaine, chaque compte qui lit la clé ENTIÈRE : Ø < 20 ms,
//     max < 100 ms (la première lecture après l'écriture comprise), et —
//     indépendant de la machine et de la charge — les lectures suivantes de
//     la même version < 3 × Ø KV + 3 ms (la lecture du mode kv, app_state
//     sous la RLS du compte, mesurée juste après chacune) ;
//   ② la part du Mitarbeiter (fuelreq, fuhrpark, notation, material) : la porte n'y
//     ajoute rien — au plus le coût de la part elle-même (app_state_eigen_lesen,
//     son chemin en mode kv) ; ses chiffres sont rapportés, le Los les traite à part ;
//     material/ma (part depuis r35 A4/A8) : < 20 ms Ø, < 100 ms max (130300, 130400) ;
//   ③ la mesure du Deploy-Agent (kv_lese_messen, kv_lese_erklaeren) tourne
//     dans une transaction en lecture seule, n'écrit rien, et dit « égal ».
//  ROUGE SANS LE CORRECTIF : EXT13_OHNE_FIX=1 bâtit la base sans 20261030130*
//  (material Ø ≈ 48 ms, fuelreq ≈ 33, conf2 ≈ 18, notation ≈ 18, fuhrpark ≈ 17,
//  pour un KV à 2–7 ; train-r35 : material/ma Ø ≈ 110 ms, sans 130400 seule ≈ 24).
//  EXT13_BERICHT=<fichier.json> écrit les
//  chiffres avant/après (deux bases) pour le RENDU.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { weltVT2609, prodGroesse, groesse, basisBauen, kvSchreiben, modusSetzen, als, KONTEN, DOMAENEN, SCHLUESSEL } from "./_ext13-welten.js";

const OHNE_FIX = process.env.EXT13_OHNE_FIX === "1";
// EXT13_OHNE=<préfixes,…> : une base sans ces migrations (ex. sans 20261030130100 : le seul passage, sans mémoire)
const OHNE = process.env.EXT13_OHNE ? process.env.EXT13_OHNE.split(",") : null;
const BERICHT = process.env.EXT13_BERICHT || "";
const FIX = "20261030130";
const RUNDEN = 4, LESER = 3;   // 4 écritures, après chacune 3 lectures par compte

let db, PROD;
const eins = async (sql, p) => (await db.query(sql, p)).rows[0];

/** Une entrée de la valeur change (la première d'une liste, ou une clé d'objet) : une vraie écriture. */
function geaendert(d, w, n) {
  const c = JSON.parse(JSON.stringify(w));
  const ziel = d.startsWith("bestaetigungen") ? c : c[Object.keys(c).find((k) => Array.isArray(c[k]) && c[k].length)];
  if (Array.isArray(ziel)) ziel[0] = { ...ziel[0], ext13Runde: n };
  else { const k = Object.keys(ziel)[0]; ziel[k] = { ...ziel[k], ext13Runde: n }; }
  return c;
}

/** Le temps de l'appel de la porte, sous le compte, une clé. */
const tuerZeit = (base, k, key) => als(base, k, async () => {
  const t0 = performance.now();
  const r = (await base.query("select quelle, octet_length(value) b from public.kv_tabellen_lesen(array[$1])", [key])).rows[0];
  return { ms: performance.now() - t0, quelle: r && r.quelle, b: r && r.b };
});
/** La référence : la lecture du mode kv (app_state sous la RLS du compte), même clé, même instant. */
const kvZeit = (base, k, key) => als(base, k, async () => {
  const t0 = performance.now();
  await base.query("select value, version from public.app_state where key = $1", [key]);
  return performance.now() - t0;
});
const eigenZeit = (base, k, key) => als(base, k, async () => {
  const t0 = performance.now();
  await base.query("select public.app_state_eigen_lesen($1)", [key]);
  return performance.now() - t0;
});

/** Le geste mesuré, sur une base en tables : { "<d>/<compte>": { avg, max, quelle, n } } (+ la part en mode kv). */
async function messen(base) {
  await modusSetzen(base, "kv");
  await kvSchreiben(base, PROD);
  await modusSetzen(base, "tables");
  const zeiten = {};
  for (const d of DOMAENEN) {
    for (let n = 1; n <= RUNDEN; n++) {
      await kvSchreiben(base, { [d]: geaendert(d, PROD[d], n) });
      for (let i = 0; i < LESER; i++) {
        for (const [r, k] of Object.entries(KONTEN)) {
          const z = await tuerZeit(base, k, SCHLUESSEL[d]);
          const e = (zeiten[`${d}/${r}`] ||= { t: [], folge: [], kv: [], part: [], quelle: z.quelle });
          e.t.push(z.ms);
          if (i > 0 || r !== "master") {   // pas la première lecture après l'écriture
            e.folge.push(z.ms);
            if (z.quelle !== "eigen") e.kv.push(await kvZeit(base, k, SCHLUESSEL[d]));   // la référence, juste après
            // 28.10.2026 · EXT-13 : la part seule aussi juste après (mesurée en fin de tour, elle dérivait sous la charge
            // de la suite : fuelreq/ma porte 58 contre part 31 mesurée plus tard) — même borne, même instant
            else e.part.push(await eigenZeit(base, k, SCHLUESSEL[d]));
          }
        }
      }
    }
  }
  const aus = {};
  for (const [k, e] of Object.entries(zeiten)) {
    const avg = (t) => +(t.reduce((a, b) => a + b, 0) / t.length).toFixed(1);
    aus[k] = { avg: avg(e.t), max: +Math.max(...e.t).toFixed(1), folge_avg: avg(e.folge), quelle: e.quelle, n: e.t.length,
      kv_avg: e.kv.length ? avg(e.kv) : null };
    if (e.part.length) aus[k].kv_part_avg = avg(e.part);
  }
  return aus;
}

let NACHHER;
beforeAll(async () => {
  PROD = prodGroesse(await weltVT2609());
  db = await basisBauen({ ohne: OHNE || (OHNE_FIX ? [FIX] : []) });
  NACHHER = await messen(db);
  if (BERICHT) {
    const alt = await basisBauen({ ohne: [FIX] });
    const VORHER = await messen(alt);
    await alt.close();
    const groessen = Object.fromEntries(DOMAENEN.map((d) => [d, groesse(PROD[d])]));
    fs.writeFileSync(BERICHT, JSON.stringify({ am: new Date().toISOString(), runden: RUNDEN, leser: LESER, groessen, vorher: VORHER, nachher: NACHHER }, null, 1));
  }
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("EXT-13 · ① la clé entière : < 20 ms Ø, < 100 ms max, chaque domaine et chaque compte", () => {
  for (const d of DOMAENEN) {
    it(d, () => {
      for (const r of Object.keys(KONTEN)) {
        const m = NACHHER[`${d}/${r}`];
        if (m.quelle === "eigen") continue;
        expect(m.quelle, `${d}/${r}`).toBe("tabellen");
        expect(m.avg, `${d}/${r} Ø (ms, ${m.n} appels)`).toBeLessThan(20);
        expect(m.max, `${d}/${r} max (ms)`).toBeLessThan(100);
        // indépendant de la machine et de la charge : les lectures qui suivent la première (la même version)
        // coûtent le KV lu juste après, à peu de chose près (Staging : KV Ø 7,8 ms) — elles ne recomposent plus
        expect(m.folge_avg, `${d}/${r} Ø lectures suivantes vs Ø KV (${m.kv_avg})`).toBeLessThan(m.kv_avg * 3 + 3);
      }
    });
  }
});

describe("EXT-13 · ② la part du Mitarbeiter", () => {
  it("fuelreq, fuhrpark, notation : la part par la porte ne coûte pas plus que la part seule", () => {
    const parts = DOMAENEN.filter((d) => NACHHER[`${d}/ma`].quelle === "eigen");
    // 28.10.2026 · train-r35 : avec fix/r34-lesen-a4-a8 (20261029180000, « le Mitarbeiter lit material par SA part »),
    // material rejoint les parts du MA — gewollt (A4/A8). La même borne de coût vaut désormais aussi pour material.
    expect(parts.sort()).toEqual(["fuelreq", "fuhrpark", "material", "notation"]);
    for (const d of parts) {
      const m = NACHHER[`${d}/ma`];
      expect(m.max, `${d}/ma max`).toBeLessThan(100);
      expect(m.avg, `${d}/ma Ø porte vs part seule (${m.kv_part_avg})`).toBeLessThan(m.kv_part_avg * 1.5 + 5);
    }
  });

  // 28.10.2026 · EXT-13 (coordination, PR #16, après A4/A8 : material/ma par la porte Ø 96 ms) : la part de
  // material se lit sous le Tor des clés entières — la session MA en un appel des rôles (130300), la part gardée (130400).
  it("material/ma : < 20 ms Ø, < 100 ms max", () => {
    const m = NACHHER["material/ma"];
    expect(m.quelle).toBe("eigen");
    expect(m.avg, "material/ma Ø").toBeLessThan(20);
    expect(m.max, "material/ma max").toBeLessThan(100);
  });
});

describe("EXT-13 · ③ la mesure du Deploy-Agent : lecture seule, égale", () => {
  it("kv_lese_messen et kv_lese_erklaeren dans une transaction read only", async () => {
    const zaehlen = async () => (await eins(`select (select count(*) from public.kv_lese_wert)::int w, (select count(*) from public.kv_lese_form)::int f,
      (select count(*) from public.kv_lese_abweichungen)::int a, (select max(version) from public.app_state)::bigint v`));
    const vorher = await zaehlen();
    await db.exec("begin read only");
    let rows, plan;
    try {
      rows = (await db.query("select * from public.kv_lese_messen($1::text[], 3, $2::uuid[])",
        [DOMAENEN, [KONTEN.master.id, KONTEN.lohn.id, KONTEN.ma.id]])).rows;
      plan = (await db.query("select * from public.kv_lese_erklaeren('material')")).rows.map((z) => Object.values(z)[0]);
    } finally { await db.exec("commit"); }
    expect(await zaehlen()).toEqual(vorher);
    const schl = rows.filter((z) => z.konto == null);
    expect(schl.map((z) => z.domaene).sort()).toEqual([...DOMAENEN].sort());
    for (const z of schl) {
      expect({ d: z.domaene, kv: z.gleich_kv, alt: z.gleich_alt, spiegel: z.spiegel_an, fehler: z.spiegel_fehler })
        .toEqual({ d: z.domaene, kv: true, alt: true, spiegel: true, fehler: 0 });
      expect(Number(z.neu_ms), z.domaene).toBeLessThan(Number(z.alt_ms));
    }
    const ma = rows.filter((z) => z.konto === KONTEN.ma.id);
    // 28.10.2026 · train-r35 : material est une part du MA depuis 20261029180000 (A4/A8, gewollt).
    expect(ma.filter((z) => !z.lesbar).map((z) => z.domaene).sort()).toEqual(["fuelreq", "fuhrpark", "material", "notation"]);
    for (const z of ma.filter((x) => !x.lesbar)) expect(Number(z.eigen_bytes), z.domaene).toBeGreaterThan(0);
    expect(plan.join("\n")).toMatch(/Execution Time/);
  });
});
