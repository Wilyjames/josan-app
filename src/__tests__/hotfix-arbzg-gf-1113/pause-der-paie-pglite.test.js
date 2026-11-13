// ============================================================
//  HOTFIX PAUSE (13.11.2026, ordre du propriétaire 17:24Z ; règle A.mig …15l7) —
//  LE JUGE ArbZG DU SERVEUR (arbzg_tag_befund, 20261113432660) DÉDUIT PAR SERVICE
//  greatest(légale, paie) : ≥ 600 → 60 ; > 540 → 45 ; > 360 → 30 ; sinon 0.
//  ① bornes : 360/361, 540/541, 599/600/601, 660/661 min — serveur = client
//     (arbzgArbeitsMinuten) pour chaque borne : tag_plafond ⇔ net > 600.
//  ② 07–18 (660) : OK avec le correctif ; sans (432220) : refus (le rouge).
//  ③ Teildienst 2 × 5 h 30 : 660 → refus des deux côtés (pas de pause sous 6 h).
//  ④ nuit 22–08 (600) : 540 → OK des deux côtés.
//  ⑤ le fichier : 432220 mot pour mot sauf la ligne « >= 600 → -60 » ; pas de
//     netto_minuten ; revoke ; aucun DELETE ; rejoué ×2.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const DATEI = "20261113432660_hotfix_arbzg_pause_der_paie.sql";
const MA = "00000000-0000-4000-8000-00000000e771";
const BAU = "00000000-0000-4000-8000-00000000e7b1";

async function welt({ mitFix = true, zweimal = false } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (mitFix || f < DATEI) await spielen(db, f);
  if (mitFix && zweimal) await spielen(db, DATEI);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.query("insert into public.mitarbeiter (id, name) values ($1, 'P-PAUSE Muster')", [MA]);
  await db.query("insert into public.baustellen (id, name) values ($1, 'P-PAUSE-Baustelle')", [BAU]);
  return db;
}
const schicht = (db, datum, von, bis, key) => db.exec(`select set_config('josan.intern', 'on', false);
  with s as (insert into public.schichten (baustelle_id, datum, von, bis, source_key) values ('${BAU}', '${datum}', '${von}', '${bis}', '${key}') returning id)
  insert into public.zuweisungen (schicht_id, mitarbeiter_id) select id, '${MA}' from s; select set_config('josan.intern', '', false);`);
const befund = async (db, datum) => (await db.query("select public.arbzg_tag_befund($1, $2) as r", [MA, datum])).rows[0].r;

const minZeit = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const BORNEN = [360, 361, 540, 541, 599, 600, 601, 660, 661];
const tagVon = (i) => { const d = new Date(Date.UTC(2027, 8, 6 + 4 * i)); return d.toISOString().slice(0, 10); };

describe("hotfix PAUSE — greatest(légale, paie), serveur = client aux bornes", () => {
  let db, ohne, arbzgArbeitsMinuten;
  beforeAll(async () => {
    ({ arbzgArbeitsMinuten } = await import("../../lib/arbzg.js"));
    db = await welt({ zweimal: true }); ohne = await welt({ mitFix: false });
    for (const w of [db, ohne]) {
      for (const [i, b] of BORNEN.entries()) await schicht(w, tagVon(i), "06:00", minZeit(360 + b), `p:b${b}`);
      await schicht(w, "2028-01-03", "07:00", "18:00", "p:a");
      await schicht(w, "2028-01-10", "05:00", "10:30", "p:t1");
      await schicht(w, "2028-01-10", "12:00", "17:30", "p:t2");
      await schicht(w, "2028-01-17", "22:00", "08:00", "p:n");
    }
  }, 240000);

  it("① chaque borne : tag_plafond du serveur ⇔ net du client > 600", async () => {
    const net = BORNEN.map((b) => [b, arbzgArbeitsMinuten(b)]);
    expect(net).toEqual([[360, 360], [361, 331], [540, 510], [541, 496], [599, 554], [600, 540], [601, 541], [660, 600], [661, 601]]);
    for (const [i, b] of BORNEN.entries()) {
      const r = await befund(db, tagVon(i));
      expect([b, r.includes("tag_plafond")]).toEqual([b, arbzgArbeitsMinuten(b) > 600]);
    }
  });
  it("② 07–18 : OK avec le correctif ; refus sans (432220)", async () => {
    expect(await befund(db, "2028-01-03")).not.toContain("tag_plafond");
    expect(await befund(ohne, "2028-01-03")).toContain("tag_plafond");
    expect(arbzgArbeitsMinuten(660)).toBe(600);
  });
  it("③ Teildienst 2 × 5 h 30 : 660 → refus, serveur et client", async () => {
    expect(await befund(db, "2028-01-10")).toContain("tag_plafond");
    expect(arbzgArbeitsMinuten(330) * 2).toBeGreaterThan(600);
  });
  it("④ nuit 22–08 (600 brut) : 540 → OK, serveur et client", async () => {
    expect(await befund(db, "2028-01-17")).not.toContain("tag_plafond");
    expect(arbzgArbeitsMinuten(600)).toBe(540);
  });
  it("⑤ le fichier : 432220 mot pour mot sauf une ligne ; pas de netto_minuten ; revoke ; aucun DELETE", () => {
    const corps = (f) => { const t = fs.readFileSync(path.join(MIG, f), "utf8"); return t.slice(t.indexOf("create or replace function public.arbzg_tag_befund("), t.indexOf("revoke all on function public.arbzg_tag_befund(uuid, date) from public, anon, authenticated;")); };
    const alt = corps("20261113432220_a2_arbzg_tag_befund_pause_teildienst.sql");
    const neu = corps(DATEI);
    expect(neu.replace("sum(case when brutto >= 600 then brutto - 60\n                                         when brutto > 540", "sum(case when brutto > 540")).toBe(alt);
    const sql = fs.readFileSync(path.join(MIG, DATEI), "utf8").replace(/--.*$/gm, "");
    expect(sql).not.toMatch(/\bdelete\b/i);
    expect(sql).not.toContain("netto_minuten");
    expect(sql).toContain("revoke all on function public.arbzg_tag_befund(uuid, date) from public, anon, authenticated;");
  });
});
