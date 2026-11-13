// ============================================================
//  AUDIT M2.a2-plan (13.11.2026) — banc ROUGE, la porte ArbZG du client et
//  celle du serveur (20261112402110) ne jugent pas la même chose.
//  « Il n'y a pas de seconde porte : un seul juge » (arbzgZelle.js:9) ;
//  « Le serveur porte le même contrôle » (arbzgSchreiben.js:17-18).
//
//  FAUTE-A2-plan-02 : le client compte les minutes NETTES (pause déduite,
//    woche.js:837 → lohn.js netMinutes), le serveur la durée BRUTE
//    (ende - beginn, migration l.78). 06:00-17:00 (1 h de pause, 10 h de
//    travail) : client « frei », serveur « tag_plafond ».
//  FAUTE-A2-plan-03 : le client ne lit pas la semaine précédente (aucun
//    `vorwoche` passé, arbzgSchreiben.js:68/72) ; le serveur lit ±2 jours.
//    Dimanche 14-23 puis lundi 06-14 (7 h de repos) : client « frei »,
//    serveur « ruhe ».
//  Cas inventés, noms fictifs.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { emptyBlock } from "../../lib/woche.js";
import { arbzgSchreibPruefung } from "../../lib/arbzgSchreiben.js";

const MA = "00000000-0000-4000-8000-0000000a2a01";
const BAU = "00000000-0000-4000-8000-0000000a2b01";
const NAME = "Person Alpha";

const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
function kasten(stunden, name = "") {
  const b = emptyBlock();
  for (const [d, u] of Object.entries(stunden)) { b.titles[d] = "Musterstadt"; b.days[d] = { ...b.days[d], uhrzeit: u, kunde: "Musterbahn" }; }
  const zeile = (n) => ({ perDay: Array.from({ length: 7 }, (_, d) => (stunden[d] && n ? { ...leer(), funktion: "100 SI", gemeldet: n } : leer())) });
  b.pers = [zeile(name)];
  return b;
}
const MONTAG = new Date(2026, 11, 7).toISOString();   // lundi 07.12.2026
const vorher = { tag: "KW50", monday: MONTAG, blocks: [kasten({})] };

let db;
async function schicht(datum, von, bis, key) {
  const s = await db.query(`insert into public.schichten (baustelle_id, datum, von, bis, source_key)
    values ($1, $2, $3, $4, $5) returning id`, [BAU, datum, von, bis, key]);
  await db.query("insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2)", [s.rows[0].id, MA]);
}
const befund = async (datum) => (await db.query("select public.arbzg_tag_befund($1, $2::date) as r", [MA, datum])).rows[0].r;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.query("insert into public.mitarbeiter (id, name) values ($1, 'P-A2 Muster')", [MA]);
  await db.query("insert into public.baustellen (id, name) values ($1, 'P-A2-Baustelle')", [BAU]);
  // l'interrupteur reste AUS : on interroge le juge du serveur directement (arbzg_tag_befund)
  await schicht("2026-12-08", "06:00", "17:00", "a2:pause");   // mardi : 11 h brutes, 10 h de travail
  await schicht("2026-12-06", "14:00", "23:00", "a2:so");      // dimanche (semaine d'avant)
  await schicht("2026-12-07", "06:00", "14:00", "a2:mo");      // lundi
}, 240000);

describe("client et serveur jugent la même journée de la même façon", () => {
  it("FAUTE-A2-plan-02 — mardi 06:00-17:00 (pause 60 min) : même verdict", async () => {
    const neu = { tag: "KW50", monday: MONTAG, blocks: [kasten({ 1: "06:00-17:00" }, NAME)] };
    const client = arbzgSchreibPruefung({ alt: vorher, neu }).verstoesse.filter((v) => v.tag === 1).flatMap((v) => v.regeln);
    const serveur = await befund("2026-12-08");
    expect(client).toEqual([]);                 // le client : 600 min nettes, pas plus de dix heures
    // ROUGE : le serveur rend ['tag_plafond'] (660 min brutes) — l'écran dit oui, l'écriture est refusée.
    expect(serveur).toEqual(client);
  });

  it("FAUTE-A2-plan-03 — lundi 06:00 après dimanche 23:00 : même verdict", async () => {
    const neu = { tag: "KW50", monday: MONTAG, blocks: [kasten({ 0: "06:00-14:00" }, NAME)] };
    const client = arbzgSchreibPruefung({ alt: vorher, neu }).verstoesse.filter((v) => v.tag === 0).flatMap((v) => v.regeln);
    const serveur = await befund("2026-12-07");
    expect(serveur).toContain("ruhe");          // le serveur voit les 7 h de repos
    // ROUGE : le client rend [] — il ne lit jamais la semaine précédente.
    expect(client).toEqual(serveur);
  });
});
