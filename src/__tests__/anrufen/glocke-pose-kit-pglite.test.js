// ============================================================
//  LE KIT DE POSE DE 20261106140200 (anrufen-glocke), JOUÉ SUR PGLITE.
//  docs/AUTOPILOT/VT2609/LAUF-4/POSE-GLOCKE-140200/ : KIT.md, kontrolle.json,
//  rollback.sql. Ce banc établit :
//   ① les requêtes de contrôle sont des lectures et ne rendent que des
//     nombres, des booléens et des empreintes ;
//   ② la pose donne les empreintes attendues ; le REJEU ne change rien ;
//   ③ les droits d'exécution sont les mêmes avant et après ;
//   ④ rollback.sql rend EXACTEMENT les empreintes d'avant ; une nouvelle pose
//     redonne celles d'après ;
//   ⑤ une ligne forgée AVANT la pose n'est pas nettoyée, et k3 la compte.
//  DONNÉES FICTIVES SEULEMENT.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { join } from "node:path";
import { RACINE } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const KIT = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "POSE-GLOCKE-140200");
const K = JSON.parse(fs.readFileSync(join(KIT, "kontrolle.json"), "utf8"));
const ROLLBACK = fs.readFileSync(join(KIT, "rollback.sql"), "utf8");
const ABFRAGEN = Object.entries(K).filter(([n]) => !n.startsWith("_"));

//  Les empreintes (md5 de prosrc), mesurées sur la chaîne entière des migrations du dépôt.
const VOR = { glocke_meldungen: "372aad6757ffabfdd93c13dda76f5158", glocke_senden: "d7331cbcd90754cfec27c3b869508e11", glocke_uebernehmen: "79be6925db6cf1626f264d137243f72f" };
const NACH = { glocke_meldungen: "279bae54ac5da2b0ecf0c0d3a731575b", glocke_senden: "7e74bd8714a196fb02ca4da190f47878", glocke_uebernehmen: "9bd401ab0ac15de6c88d9ba56443c77d" };

let db, ziel;
const rows = async (q) => (await db.query(q)).rows;
const hashes = async () => Object.fromEntries((await rows(K.k1_fonctions)).map((r) => [r.proname, r.md5]));
const lecture = (q) => {
  const ohne = String(q).replace(/'(?:[^']|'')*'/g, "''").trim();
  return /^(select|with)\b/i.test(ohne) && !/;\s*\S/.test(ohne)
    && !/\b(insert|update|delete|merge|truncate|drop|alter|create|grant|revoke|copy|call|do)\b/i.test(ohne)
    && !/(senden|uebernehmen|setzen|schreiben|set_config)\s*\(/i.test(ohne.replace(/'[^']*'/g, ""));
};
let vorDroits, forgee;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const L = migrationsListe();
  ziel = L.find((f) => f.includes("20261106140200"));
  for (const f of L) {
    if (f === ziel) {
      vorDroits = (await rows(K.k2_droits))[0];
      //  ⑤ : une ligne forgée par l'ancienne porte, avant la pose (un MA y aurait mis le Melder d'un collègue)
      await rows("insert into auth.users (id, email) values ('00000000-0000-4000-8000-0000000a1001', 'k@pose.test')");
      await rows("insert into public.profiles (id, email, role, drole, aktiv) values ('00000000-0000-4000-8000-0000000a1001', 'k@pose.test', 'disposition', 'disponent', true)");
      await rows(`insert into public.notifications (empfaenger_id, typ, titel, an, quelle_id, daten)
        values ('00000000-0000-4000-8000-0000000a1001', 'ma_notfall', 'Notfall', 'dispo', 'pose-forgee-1', '{"anrufen_ma": "FREMD-01"}'::jsonb)`);
      forgee = (await rows(K.k3_table))[0];
      expect(await hashes(), "empreintes AVANT la pose").toEqual(VOR);
    }
    await spielen(db, f);
  }
}, 240000);
afterAll(async () => { if (db) await db.close(); });

describe("kit de pose 20261106140200", () => {
  it("① cinq requêtes de contrôle, toutes des lectures, sans aucune colonne de contenu", async () => {
    expect(ABFRAGEN.map(([n]) => n)).toEqual(["k1_fonctions", "k2_droits", "k3_table", "k4_kv", "k5_seit_pose"]);
    for (const [n, q] of ABFRAGEN) {
      expect(lecture(q), n).toBe(true);
      const r = await rows(q);
      for (const z of r) for (const [col, v] of Object.entries(z)) {
        expect(["proname", "md5", "cfg", "prosecdef"].includes(col) || typeof v === "number" || typeof v === "bigint" || typeof v === "boolean" || /^\d+$/.test(String(v)), `${n}.${col}`).toBe(true);
      }
    }
  });

  it("② la pose donne les empreintes attendues, search_path vide ; le rejeu ne change rien", async () => {
    expect(await hashes()).toEqual(NACH);
    for (const r of await rows(K.k1_fonctions)) { expect(r.prosecdef, r.proname).toBe(true); expect(r.cfg, r.proname).toBe('{"search_path=\\"\\""}'); }
    await spielen(db, ziel);
    expect(await hashes(), "rejeu").toEqual(NACH);
  });

  it("③ les droits d'exécution ne bougent pas", async () => {
    const nach = (await rows(K.k2_droits))[0];
    expect(nach).toEqual(vorDroits);
    expect(nach).toEqual({ senden_anon: false, senden_auth: true, uebernehmen_auth: false, meldungen_anon: false, meldungen_auth: true });
  });

  it("④ rollback.sql rend les empreintes d'avant et les droits ; une nouvelle pose redonne celles d'après", async () => {
    await db.exec(ROLLBACK);
    expect(await hashes()).toEqual(VOR);
    expect((await rows(K.k2_droits))[0]).toEqual(vorDroits);
    await spielen(db, ziel);
    expect(await hashes()).toEqual(NACH);
  });

  it("⑤ une ligne forgée avant la pose reste après (la migration ne nettoie pas), et k3 la compte", async () => {
    expect(Number(forgee.mit_anrufen_ma)).toBe(1);
    expect(Number(forgee.anrufen_ma_ohne_fiche)).toBe(1);
    const nach = (await rows(K.k3_table))[0];
    expect(Number(nach.mit_anrufen_ma)).toBe(1);
    expect(Number(nach.anrufen_ma_ohne_fiche)).toBe(1);
  });
});
