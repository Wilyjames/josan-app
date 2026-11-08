// ============================================================
//  07.11.2026 · PLAN-MINEURS — la projection du MA (app_state_ma_plan_sicht,
//  migration 20261107138100) lit la copie envoyée et n'en montre que la sienne.
//   · limite du hotfix : MA-1 retiré du mardi après l'envoi garde ce jour
//     (case + titre ; aucune ligne de collègue) jusqu'au renvoi ;
//   · m2 (C.aud-plan v6km) : l'index 17 ne montre que SA copie ;
//   · un Kasten où seule sa copie le porte ne montre pas son matériel.
//  ROUGE sans le fichier, VERT avec ; parité avec le client (weltFuerMa).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { packWeek, unpackWeek } from "../../lib/woche.js";
import { kopieStempeln } from "../../lib/planKopie.js";
import { weltFuerMa } from "../../modules/einsatzsteuerung/planSenden.js";
import { wKey } from "../../modules/bestaetigung/logic.js";

const DATEI = "20261107138100_plan_mineurs_projektion_kopie.sql";
const MA1 = "MA-1 Test";
const KOLL = "Kollege Test";
const TAG = "09.11-15.11.26";
const AM = "2026-11-06T16:30:00.000Z";
const HEUTE = "2026-11-07";
const T = 120000;
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
const zeile = (name, tage) => ({ perDay: Array(7).fill(null).map((_, d) => (tage.includes(d) ? { funktion: "SAS", gemeldet: name, abgerechnet: "", auto: "" } : leer())) });
const kasten = (n, pers) => ({ addr: `Musterweg ${n}`, rechnr: "", titles: Array(7).fill(`Baustelle ${n}`),
  days: Array(7).fill(null).map((_, d) => ({ sid: `k${n}-${d}`, uhrzeit: d < 4 ? "07:00-15:00" : "", kunde: "Kunde X" })),
  pers, mat: [{ tag: 0, name: "Leitbake", menge: 3, status: "", standort: "" }] });

//  Kasten 1 : le collègue et MA-1 lun–jeu ; Kasten 2 : MA-1 le vendredi.
//  Envoi aux deux ; puis MA-1 retiré du mardi (Kasten 1) et du vendredi (Kasten 2).
function woche() {
  const w0 = unpackWeek(packWeek({ tag: TAG, monday: "2026-11-08T23:00:00.000Z", blocks: [
    kasten(1, [zeile(KOLL, [0, 1, 2, 3]), zeile(MA1, [0, 1, 2, 3])]),
    { ...kasten(2, [zeile(MA1, [4])]), days: Array(7).fill(null).map((_, d) => ({ sid: `k2-${d}`, uhrzeit: d === 4 ? "06:00-14:00" : "", kunde: "Kunde Y" })) },
  ] }));
  const w = JSON.parse(JSON.stringify(kopieStempeln(w0, [MA1, KOLL], AM)));
  w.blocks[0].pers[1].perDay[1] = leer();
  w.blocks[1].pers[0].perDay[4] = leer();
  return w;
}
async function welt({ mitFix = true } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (mitFix || f !== DATEI) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  return db;
}
const sicht = async (db, w) => {
  const r = await db.query("select public.app_state_ma_plan_sicht($1::jsonb, null, public.app_state_ma_namensschluessel($2)) s",
    [JSON.stringify(packWeek(w)), MA1]);
  const v = r.rows[0].s;
  return typeof v === "string" ? JSON.parse(v) : v;
};
const kopieKeys = (p, bi, d) => Object.keys(((p.blocks[bi].d[d] || [])[17]) || {}).sort();

describe("projection MA : la copie envoyée, la sienne seulement", () => {
  it("SANS le fichier : le mardi retiré disparaît, et le lundi montre la copie du collègue — le défaut", async () => {
    const db = await welt({ mitFix: false });
    const p = await sicht(db, woche());
    expect(p.blocks[0].d[1]).toBe(null);
    expect(kopieKeys(p, 0, 0)).toEqual([KOLL, MA1].map((x) => x.toLowerCase()).sort());
  }, T);
  it("AVEC : mardi gardé (case + titre, sans ligne de collègue) ; index 17 réduit à sa clé ; Kasten 2 sans matériel", async () => {
    const db = await welt();
    const p = await sicht(db, woche());
    expect(p.blocks[0].d[1][0]).toBe("07:00-15:00");
    expect(p.blocks[0].t[1]).toBe("Baustelle 1");
    expect(p.blocks[0].p.map((r) => r[1]), "aucune ligne de collègue ce mardi-là").toEqual([null, null]);
    for (const d of [0, 1, 2, 3]) expect(kopieKeys(p, 0, d), `jour ${d}`).toEqual([MA1.toLowerCase()]);
    expect(p.blocks[0].p[0][0][1], "le lundi, le collègue de la même Schicht reste (E1)").toBe(KOLL);
    expect(p.blocks[1].d[4][0]).toBe("06:00-14:00");
    expect(p.blocks[1].m, "Kasten où seule sa copie le porte : pas de matériel").toEqual([]);
    expect(p.blocks[0].m.length, "son Kasten garde son matériel").toBe(1);
    //  parité client : il voit ses deux cases retirées, en lecture seule
    const wo = unpackWeek(p);
    const m = weltFuerMa({ weeks: [wo] }, MA1, { [wKey(TAG, MA1)]: AM }, HEUTE).weeks[0];
    expect(m.nurLesenIds.sort()).toEqual([`${TAG}_0_1_2`, `${TAG}_1_4_1`].sort());
    expect(m.blocks[1].days[4].uhrzeit).toBe("06:00-14:00");
  }, T);
  it("un homme sans copie et sans ligne : rien (la projection d'hier)", async () => {
    const db = await welt();
    const r = await db.query("select public.app_state_ma_plan_sicht($1::jsonb, null, 'quelqu un d autre') s", [JSON.stringify(packWeek(woche()))]);
    const v = typeof r.rows[0].s === "string" ? JSON.parse(r.rows[0].s) : r.rows[0].s;
    expect(v.blocks.every((b) => Array.isArray(b.d) && b.d.length === 0)).toBe(true);
  }, T);
});
