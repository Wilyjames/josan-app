// ============================================================
//  P3 P89 (train 42) · 20261113433810 — le juge serveur lit state:wa_ohne et
//  juge PAR CELLULE, sous read_from["plan:sicht_pro_zelle"] (AUS).
//    ① AUS : le même monde jugé avec et sans 433810 rend la MÊME réponse,
//      case par case, avec et sans liste d'orphelines (= 20261107138000) ;
//    ② AN : une cellule listée → « nie_gesendet » ; une cellule non listée → « ok » ;
//    ③ AN, deux lignes de cet homme le même (bloc, jour) : une seule listée →
//      « ok » ; les deux → « nie_gesendet » ;
//    ④ AN, contre-épreuves : liste PÉRIMÉE (introuvable) → plus rien ne vaut
//      « reçu » sous cette clé ; liste vide ou illisible → rien ne change ;
//      un autre homme n'est pas touché ;
//    ⑤ le corps est celui de 138000 À L'OCTET hors des lignes P89 ;
//    ⑥ droits : service_role seul (anon, authenticated → 42501) ;
//    ⑦ la migration : ni DELETE, ni DROP, ni TRUNCATE ; la clé est dans ETAT-CIBLE.
//  NOMS INVENTÉS, aucune paie.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { wKey } from "../../modules/bestaetigung/logic.js";
import { packWeek, unpackWeek } from "../../lib/woche.js";

const K = await import("../../lib/planKopie.js").catch(() => ({}));
const kopieStempeln = K.kopieStempeln || ((w) => w);

const DATEI = "20261113433810_p89_schicht_sicht_pro_zelle.sql";
const ALT = "20261107138000_hotfix_plansenden_kopie_richter.sql";
const MA = "00000000-0000-4000-8000-00000000c891";
const MB = "00000000-0000-4000-8000-00000000c892";
const NAME = "MA-1 Test";
const ANDERER = "MA-2 Test";
const TAG = "09.11-15.11.26";
const MONTAG = "2026-11-08T23:00:00.000Z";
const ENVOI = "2026-11-06T16:30:00.000Z";
const HEUTE = "2026-11-07";
let mit, ohne;

//  NAME : lun–jeu, une ligne ; mercredi (d = 2) une 2e ligne. ANDERER : lun–jeu.
function woche() {
  const zelle = (name, id, tage) => ({ perDay: Array(7).fill(null).map((_, d) => (tage.includes(d)
    ? { funktion: "SAS", gemeldet: name, abgerechnet: "", auto: "", maId: id, abMaId: "" }
    : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
  const w0 = unpackWeek(packWeek({ tag: TAG, monday: MONTAG, blocks: [{
    addr: "Musterweg 1", rechnr: "", titles: Array(7).fill("Baustelle Muster"),
    days: Array(7).fill(null).map((_, d) => ({ sid: `s${d}`, uhrzeit: d < 5 ? "07:00-15:00" : "" })),
    pers: [zelle(NAME, MA, [0, 1, 2, 3]), zelle(NAME, MA, [2]), zelle(ANDERER, MB, [0, 1, 2, 3])], mat: [] }] }));
  return unpackWeek(packWeek(kopieStempeln(w0, [NAME, ANDERER], ENVOI)));
}

async function welt(mitFix) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (mitFix || f !== DATEI) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.query("insert into public.mitarbeiter (id, name) values ($1, $2), ($3, $4)", [MA, NAME, MB, ANDERER]);
  await db.query("insert into public.app_state (key, value) values ($1, $2)", ["plan:week:" + TAG, JSON.stringify(packWeek(woche()))]);
  await db.query("insert into public.app_state (key, value) values ('state:wa', $1)",
    [JSON.stringify({ [wKey(TAG, NAME)]: ENVOI, [wKey(TAG, ANDERER)]: ENVOI })]);
  return db;
}
const ohneListe = async (db, v) => db.query(
  "insert into public.app_state (key, value) values ('state:wa_ohne', $1) on conflict (key) do update set value = excluded.value",
  [JSON.stringify(v)]);
const schalter = async (db, an) => {
  if (an) await db.query("insert into public.app_config (key, value) values ('read_from', '{\"plan:sicht_pro_zelle\":\"an\"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value");
  else await db.query("update public.app_config set value = value - 'plan:sicht_pro_zelle' where key = 'read_from'");
};
const sicht = async (db, d, ma = MA) => (await db.query("select public.schicht_sicht_fuer_ma($1, $2, $3::date) s",
  [`plan:${TAG}:b0:t${d}`, ma, HEUTE])).rows[0].s;
const alle = async (db) => { const r = []; for (const ma of [MA, MB]) for (const d of [0, 1, 2, 3, 4]) r.push(await sicht(db, d, ma)); return r; };
const fehlerCode = async (p) => { try { await p; return null; } catch (e) { return String(e.code || e.message); } };
const K_NAME = () => wKey(TAG, NAME);

beforeAll(async () => {
  mit = await welt(true);
  ohne = await welt(false);
}, 900_000);
afterAll(async () => { await mit?.close(); await ohne?.close(); });

describe("P89 · 433810 · le serveur juge par cellule sous plan:sicht_pro_zelle", () => {
  it("① AUS : même réponse avec et sans 433810, avec et sans liste d'orphelines", async () => {
    await schalter(mit, false);
    const basis = await alle(ohne);
    expect(basis.slice(0, 4)).toEqual(["ok", "ok", "ok", "ok"]);
    expect(await alle(mit)).toEqual(basis);
    for (const liste of [`b0:t1:p0@${MA}`, `b0:t2:p0@${MA},b0:t2:p1@${MA}`, `b9:t9:p9@${MA}`]) {
      await ohneListe(mit, { [K_NAME()]: liste });
      await ohneListe(ohne, { [K_NAME()]: liste });
      expect(await alle(mit), liste).toEqual(await alle(ohne));
    }
  }, 120000);

  it("② AN : la cellule listée → nie_gesendet ; les autres jours → ok", async () => {
    await schalter(mit, true);
    await ohneListe(mit, { [K_NAME()]: `b0:t1:p0@${MA}` });
    expect(await sicht(mit, 1)).toBe("nie_gesendet");
    for (const d of [0, 2, 3]) expect(await sicht(mit, d), `jour ${d}`).toBe("ok");
  }, 120000);

  it("③ AN : deux lignes le même jour — une seule listée → ok ; les deux → nie_gesendet", async () => {
    await schalter(mit, true);
    await ohneListe(mit, { [K_NAME()]: `b0:t2:p1@${MA}` });
    expect(await sicht(mit, 2)).toBe("ok");
    await ohneListe(mit, { [K_NAME()]: `b0:t2:p0@${MA},b0:t2:p1@${MA}` });
    expect(await sicht(mit, 2)).toBe("nie_gesendet");
  }, 120000);

  it("④ AN, contre-épreuves : liste périmée, vide, illisible ; un autre homme", async () => {
    await schalter(mit, true);
    //  introuvable (aucune cellule à cette position ni de ce contenu) → périmée : plus rien ne vaut « reçu »
    await ohneListe(mit, { [K_NAME()]: `b0:t5:p0@${MA}` });
    for (const d of [0, 1, 2, 3]) expect(await sicht(mit, d), `périmée, jour ${d}`).toBe("nie_gesendet");
    for (const d of [0, 1, 2, 3]) expect(await sicht(mit, d, MB), `autre homme, jour ${d}`).toBe("ok");
    //  vide → rien ne change
    await ohneListe(mit, { [K_NAME()]: "" });
    for (const d of [0, 1, 2, 3]) expect(await sicht(mit, d)).toBe("ok");
    //  illisible (pas un objet) → rien ne change
    await ohneListe(mit, ["kaputt"]);
    for (const d of [0, 1, 2, 3]) expect(await sicht(mit, d)).toBe("ok");
    //  contre-épreuve de la clé : la même liste à AUS ne refuse rien
    await ohneListe(mit, { [K_NAME()]: `b0:t1:p0@${MA}` });
    await schalter(mit, false);
    expect(await sicht(mit, 1)).toBe("ok");
  }, 120000);

  it("⑤ le corps est celui de 20261107138000 à l'octet, hors des lignes P89", () => {
    const fn = (f) => { const s = fs.readFileSync(path.join("supabase/migrations", f), "utf8");
      return s.slice(s.indexOf("create or replace function public.schicht_sicht_fuer_ma(")).split("\n"); };
    const neu = fn(DATEI);
    const a = neu.findIndex((l) => l.startsWith("  -- ①bis P89"));
    const b = neu.findIndex((l, i) => i > a && l === "    if coalesce(v_nichts, false) then return 'nie_gesendet'; end if;");
    expect(a).toBeGreaterThan(0);
    expect(b).toBeGreaterThan(a);
    expect(neu[b + 1]).toBe("  end if;");
    const ohneP89 = [...neu.slice(0, a - 1), ...neu.slice(b + 3)].filter((l) => !/--\s*P89\s*$/.test(l));
    expect(ohneP89.join("\n")).toBe(fn(ALT).join("\n"));
    //  les espaces Unicode de la normalisation du nom sont là
    for (const c of ["\u00a0", "\u1680", "\u2000", "\u200a", "\u2028", "\u2029", "\u202f", "\u205f", "\u3000"]) expect(neu.join("\n"), `U+${c.codePointAt(0).toString(16)}`).toContain(c);
  });

  it("⑥ droits : anon et authenticated refusés", async () => {
    for (const rolle of ["anon", "authenticated"]) {
      for (const sql of ["select public.plan_sicht_pro_zelle_an()",
        `select public.schicht_sicht_fuer_ma('plan:${TAG}:b0:t1', '${MA}'::uuid, '${HEUTE}'::date)`]) {
        await mit.exec("begin");
        try {
          await mit.exec(`set local role ${rolle}`);
          expect(await fehlerCode(mit.query(sql)), `${rolle} : ${sql}`).toBe("42501");
        } finally { await mit.exec("rollback"); }
      }
    }
  });

  it("⑦ ni DELETE, ni DROP, ni TRUNCATE ; la clé est dans ETAT-CIBLE avec sa fiche", () => {
    const sql = fs.readFileSync(path.join("supabase/migrations", DATEI), "utf8")
      .split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(sql).not.toMatch(/\bdelete\s+from\b/i);
    expect(sql).not.toMatch(/\bdrop\s+(table|function|column|trigger|policy|index|view|schema)\b/i);
    expect(sql).not.toMatch(/\btruncate\b/i);
    const cible = JSON.parse(fs.readFileSync("docs/schalter/ETAT-CIBLE.json", "utf8"));
    const e = cible.eintraege.find((x) => x.quelle === "read_from" && x.cle === "plan:sicht_pro_zelle");
    expect(e).toBeTruthy();
    expect(e.migration).toBe(DATEI);
    expect(fs.existsSync(e.fiche)).toBe(true);
  });
});
