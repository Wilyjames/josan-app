// ============================================================
//  M2.s-paie · S-PAIE-01 (11.11.2026) — migration
//  20261111420000_s_paie_01_ist_garde_nur_geaenderte_zellen.sql
//
//  La garde trg_15z de state:ist (app_state_ist_pruefung_garde) parcourait
//  TOUTES les cases à chaque écriture, et, pour chaque case changée d'une
//  session Dispo, redéroulait tout l'ancien document. Le nouveau corps ne
//  regarde que les cases qui diffèrent.
//
//  DEUX MONDES du même décor (droits-fuites/_basis.js : toutes les migrations,
//  droits de PRODUCTION, interrupteurs de prod) : « avant » sans la migration,
//  « après » avec.
//   ① MÊME JUGEMENT : 400 écritures tirées au hasard (graine fixe) — sessions
//      Mitarbeiter, Dispo avec et sans sonder.zeit_abrechnen ; Prüfung posée /
//      retirée, « ok », Meldung changée / omise, cases neuves / retirées,
//      déplacements purs (rangée effacée, Kasten dupliqué) — jouées dans les
//      deux mondes, la garde SEULE active : même code, même message, même
//      valeur écrite.
//   ② MÊME JUGEMENT par la vraie porte (UPDATE REST d'une session Dispo, tous
//      les déclencheurs) sur un échantillon.
//   ③ MESURE : state:ist de 20 000 cases, session Dispo, 1 puis 30 cases
//      changées. « après » doit coûter au plus le tiers d'« avant » pour 30
//      cases. PGlite : c'est la FORME du travail qui est prouvée, pas les
//      millisecondes du staging.
//  ROUGE sans la migration : S_PAIE_ROT=1 joue « après » sans elle → ③ tombe.
//  S_PAIE_BERICHT=<fichier.json> écrit les chiffres.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { basisAufbauen, als, KONTEN } from "../droits-fuites/_basis.js";

const MIG = "20261111420000_s_paie_01_ist_garde_nur_geaenderte_zellen.sql";
const ROT = process.env.S_PAIE_ROT === "1";
const BERICHT = process.env.S_PAIE_BERICHT || "";
const TRG = "trg_15z_app_state_ist_pruefung";

// --- hasard à graine fixe (mulberry32)
function zufall(saat) {
  let a = saat >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

const LEUTE = [["anna-a", "Anna Arndt"], ["carl-c", "Carl Cohn"], ["dora-d", "Dora Dahl"], ["emil-e", "Emil Ernst"], ["fine-f", "Fine Falk"], ["gerd-g", "Gerd Gold"]];
const BLOECKE = 3, REIHEN = 4, TAGE = 5;
/** La semaine du plan : blocks[bi].p[pi][d] = [fonction, nom, "", "", maId, ""]. */
function woche(ohneReihe = null) {
  return { tag: "KW45", monday: "2026-11-02T00:00:00.000Z", blocks: Array.from({ length: BLOECKE }, (_, bi) => ({
    a: "B" + bi, rn: "R" + bi, t: ["", "", "", "", "", "", ""], d: Array.from({ length: 7 }, (_, d) => (d < TAGE ? ["07:00-15:30", "Kunde"] : null)),
    p: Array.from({ length: REIHEN }, (_, pi) => pi).filter((pi) => !(ohneReihe && ohneReihe[0] === bi && ohneReihe[1] === pi))
      .map((pi) => Array.from({ length: 7 }, (_, d) => (d < TAGE ? ["250", LEUTE[(bi + pi) % LEUTE.length][1], "", "", LEUTE[(bi + pi) % LEUTE.length][0], ""] : null))), m: [] })) };
}
const zelle = (bi, d, pi) => `KW45_${bi}_${d}_${pi}`;
function basisIst(r) {
  const o = {};
  for (let bi = 0; bi < BLOECKE; bi++) for (let pi = 0; pi < REIHEN; pi++) for (let d = 0; d < TAGE; d++) {
    if (r() < 0.2) continue;
    const [id, name] = LEUTE[(bi + pi) % LEUTE.length];
    const e = { von: "07:00", bis: `15:${String(Math.floor(r() * 6) * 10).padStart(2, "0")}`, pause: 30, maId: id, name };
    const w = r();
    if (w < 0.2) e.geprueft = { von: "Lohn", rolle: "lohn", am: 1 };
    else if (w < 0.4) e.st = "ok";
    else if (w < 0.5) e.abgleich = "ok";
    if (r() < 0.3) e.meldung = { von: "06:55", bis: "15:20", wer: "Sakra" };
    o[zelle(bi, d, pi)] = e;
  }
  if (r() < 0.2) o["KW45_notiz"] = "texte libre";   // une valeur qui n'est pas un objet
  return o;
}
/** Une écriture : { neu, plan } à partir de l'ancien. */
function mutieren(alt, r) {
  const neu = JSON.parse(JSON.stringify(alt));
  const ks = Object.keys(neu).filter((k) => /_\d+_\d+_\d+$/.test(k));
  const wahl = () => ks[Math.floor(r() * ks.length)];
  let plan = woche();
  const art = Math.floor(r() * 12);
  const k = wahl();
  if (!k) return { neu, plan, art: "leer" };
  const harmlos = () => { for (let i = 0, n = Math.floor(r() * 4); i < n; i++) { const h = wahl(); if (neu[h] && !neu[h].geprueft && !neu[h].meldung && neu[h].st !== "ok" && neu[h].abgleich !== "ok") neu[h].pause = 45; } };
  switch (art) {
    case 0: neu[k].bis = "16:45"; break;                                        // heures changées
    case 1: neu[k].geprueft = { von: "X", rolle: "lohn", am: 2 }; break;         // Prüfung posée / changée
    case 2: delete neu[k].geprueft; neu[k].bis = "16:15"; break;                 // Prüfung retirée
    case 3: neu[k].st = "ok"; break;                                            // « ok » posé
    case 4: neu[k].st = "ok"; neu[k].von = "06:30"; break;                       // « ok » + heures
    case 5: neu[k].meldung = { von: "01:00", bis: "02:00", wer: "?" }; break;    // Meldung changée
    case 6: delete neu[k].meldung; neu[k].bis = "17:00"; break;                  // Meldung omise (se garde)
    case 7: delete neu[k]; break;                                               // case retirée
    case 8: { const [id, name] = LEUTE[Math.floor(r() * LEUTE.length)]; neu[`KW45_${Math.floor(r() * BLOECKE)}_${Math.floor(r() * TAGE)}_${REIHEN + 1}`] = { von: "08:00", bis: "12:00", maId: id, name, ...(r() < 0.3 ? { geprueft: { von: "Y", rolle: "lohn", am: 3 } } : {}), ...(r() < 0.3 ? { meldung: { von: "1" } } : {}) }; break; }
    case 9: {   // rangée effacée : tout le Kasten remonte d'un cran, le plan aussi
      const bi = Math.floor(r() * BLOECKE), weg = Math.floor(r() * (REIHEN - 1));
      for (let d = 0; d < TAGE; d++) { for (let pi = weg; pi < REIHEN; pi++) { const q = neu[zelle(bi, d, pi + 1)]; if (q) neu[zelle(bi, d, pi)] = q; else delete neu[zelle(bi, d, pi)]; } }
      plan = woche([bi, weg]); break; }
    case 10: {  // Kasten dupliqué : les cases du bloc bi arrivent aussi en bi2, la source bouge
      const bi = Math.floor(r() * BLOECKE), bi2 = (bi + 1) % BLOECKE, d = Math.floor(r() * TAGE);
      for (let pi = 0; pi < REIHEN; pi++) { const q = neu[zelle(bi, d, pi)]; if (q) { neu[zelle(bi2, d, pi)] = q; delete neu[zelle(bi, d, pi)]; } }
      break; }
    default: { const a = wahl(), b = wahl(); const t = neu[a]; neu[a] = neu[b]; neu[b] = t; break; }   // deux cases échangées
  }
  if (art <= 8) harmlos();
  return { neu, plan, art };
}

const WELT = {};
const SITZ = ["ma", "master", "lohn", "teamleiter", "einsatzleiter", "kraftstoff"];

async function welt(mitMig) {
  const db = await basisAufbauen({ ohne: mitMig ? [] : [MIG] });
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: LEUTE.map(([id, name], i) => ({ id, name, email: i === 0 ? "ma@df.test" : null })) })]);
  await db.exec("set session_replication_role = origin");
  return db;
}
const roh = async (db, k, v) => {
  await db.exec("set session_replication_role = replica");
  await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [k, JSON.stringify(v)]);
  await db.exec("set session_replication_role = origin");
};
/** Joue l'écriture avec la garde SEULE active, sous les claims de `wer` (sans changer de rôle SQL). */
async function nurGarde(db, wer, alt, neu, plan) {
  await roh(db, "plan:week:KW45", plan); await roh(db, "state:ist", alt);
  await db.exec(`alter table public.app_state disable trigger user; alter table public.app_state enable trigger "${TRG}"`);
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
  let aus;
  try {
    await db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:ist'", [JSON.stringify(neu)]);
    aus = { ok: true, wert: JSON.parse((await db.query("select value from public.app_state where key = 'state:ist'")).rows[0].value) };
  } catch (e) { aus = { ok: false, code: e.code, text: String(e.message) }; }
  await db.query("select set_config('request.jwt.claims', '', false)");
  await db.exec("alter table public.app_state enable trigger user");
  return aus;
}
/** La vraie porte : UPDATE REST de la session, tous les déclencheurs. */
async function rest(db, wer, alt, neu, plan) {
  await roh(db, "plan:week:KW45", plan); await roh(db, "state:ist", alt);
  try {
    const n = await als(db, wer, async () => (await db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:ist' returning version", [JSON.stringify(neu)])).rows.length);
    return { ok: true, zeilen: n, wert: JSON.parse((await db.query("select value from public.app_state where key = 'state:ist'")).rows[0].value) };
  } catch (e) { return { ok: false, code: e.code, text: String(e.message) }; }
}

beforeAll(async () => {
  WELT.vor = await welt(false);
  WELT.nach = await welt(!ROT);
}, 240000);
afterAll(async () => { for (const d of [WELT.vor, WELT.nach]) if (d) await d.close(); });

describe("S-PAIE-01 — la garde de state:ist ne parcourt que les cases changées", () => {
  it("① 400 écritures au hasard : même code, même message, même valeur écrite (garde seule)", async () => {
    const r = zufall(20261111);
    const zaehler = { ok: 0, refus: {}, meldungGehalten: 0, verschiebung: 0, art: {} };
    for (let i = 0; i < 400; i++) {
      const alt = basisIst(r);
      const { neu, plan, art } = mutieren(alt, r);
      const wer = SITZ[Math.floor(r() * SITZ.length)];
      const a = await nurGarde(WELT.vor, wer, alt, neu, plan);
      const b = await nurGarde(WELT.nach, wer, alt, neu, plan);
      expect(b, `écriture ${i} (${wer}, art ${art})`).toEqual(a);
      zaehler.art[art] = (zaehler.art[art] || 0) + 1;
      if (a.ok) {
        zaehler.ok++;
        if (JSON.stringify(a.wert) !== JSON.stringify(neu)) zaehler.meldungGehalten++;
        if ((art === 9 || art === 10) && wer !== "ma") zaehler.verschiebung++;
      } else {
        const s = a.text.replace(/\(.*\)$/, "").trim();
        zaehler.refus[s] = (zaehler.refus[s] || 0) + 1;
      }
    }
    WELT.zaehler = zaehler;
    // le tirage couvre bien les branches de la garde
    expect(zaehler.ok).toBeGreaterThan(100);
    expect(zaehler.meldungGehalten).toBeGreaterThan(5);
    expect(zaehler.verschiebung).toBeGreaterThan(10);
    const refus = Object.keys(zaehler.refus).join(" | ");
    for (const mot of ["nur lesend", "setzt nur der Lohn-Manager", "bestätigt nur die Einsatzleitung", "wer Zeiten abrechnet", "Meldung von Sakra/Team bleibt"]) expect(refus).toContain(mot);
  }, 600000);

  it("② la vraie porte (UPDATE REST, tous les déclencheurs) : même issue sur 60 écritures Dispo", async () => {
    const r = zufall(4711);
    let ok = 0, refus = 0;
    for (let i = 0; i < 60; i++) {
      const alt = basisIst(r);
      const { neu, plan, art } = mutieren(alt, r);
      const wer = ["master", "lohn", "teamleiter", "einsatzleiter"][Math.floor(r() * 4)];
      const a = await rest(WELT.vor, wer, alt, neu, plan);
      const b = await rest(WELT.nach, wer, alt, neu, plan);
      expect(b, `écriture ${i} (${wer}, art ${art})`).toEqual(a);
      if (a.ok) ok++; else refus++;
    }
    expect(ok).toBeGreaterThan(10);
    expect(refus).toBeGreaterThan(3);
  }, 600000);

  it("③ mesure : 20 000 cases, 30 cases changées — au plus le tiers du temps d'avant", async () => {
    const gross = {};
    for (let i = 0; i < 20000; i++) gross[`KW${10 + (i % 52)}_${Math.floor(i / 52) % 40}_${i % 7}_${Math.floor(i / (52 * 40 * 7))}`] = { von: "07:00", bis: "15:00", pause: 30 };
    expect(Object.keys(gross).length).toBe(20000);
    const faelle = {
      eine: (v) => { v.KW10_0_0_0.bis = "16:00"; },
      dreissig: (v) => { let n = 0; for (const k of Object.keys(v)) if (k.startsWith("KW11_")) { v[k] = { ...v[k], bis: "17:00" }; if (++n >= 30) break; } },
      dreissigNeu: (v) => { for (let j = 0; j < 30; j++) v[`KW70_${j}_1_0`] = { von: "06:00", bis: "14:00" }; },
    };
    const zeiten = {};
    for (const [name, db] of Object.entries({ vor: WELT.vor, nach: WELT.nach })) {
      zeiten[name] = {};
      for (const [f, mut] of Object.entries(faelle)) {
        const neu = JSON.parse(JSON.stringify(gross)); mut(neu);
        let best = Infinity, letzte;
        for (let i = 0; i < 3; i++) {
          await roh(db, "state:ist", gross);
          const t = performance.now();
          letzte = await als(db, "master", async () => (await db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:ist' returning version", [JSON.stringify(neu)])).rows.length);
          best = Math.min(best, performance.now() - t);
        }
        expect(letzte).toBe(1);
        expect(JSON.parse((await db.query("select value from public.app_state where key = 'state:ist'")).rows[0].value)).toEqual(neu);
        zeiten[name][f] = Math.round(best);
      }
    }
    if (BERICHT) fs.writeFileSync(BERICHT, JSON.stringify({ rot: ROT, zeiten, zaehler: WELT.zaehler || null }, null, 1));
    console.log("S-PAIE-01 ms (PGlite) :", JSON.stringify(zeiten));
    expect(zeiten.nach.dreissig * 3).toBeLessThan(zeiten.vor.dreissig);
    expect(zeiten.nach.dreissigNeu * 3).toBeLessThan(zeiten.vor.dreissigNeu);
    expect(zeiten.nach.eine).toBeLessThan(zeiten.vor.eine);
  }, 600000);
});
