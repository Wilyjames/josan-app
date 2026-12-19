// C2-SICHT-MA-PGLITE (compte 2, lot interne I97, 19.12.2026) — le « non couvert » de C2-SICHT-MA-N, de bout en bout :
// chaîne de migrations ENTIÈRE de l'arbre (pose n c66236039a), droits de PRODUCTION, monde m2-s-droits (_welt.js, même
// chargeur que fix-profils-1216/2-vertretung-pglite). Aucune migration nouvelle, aucune porte de droits redéfinie.
// JWT Mitarbeiter = rôle authenticated, sub = compte « ma » (profil mitarbeiter, Anna Arndt) ; contre-épreuve JWT « chefin ».
//   ① les RPC des migrations ajoutées dans n et ouvertes à authenticated, APPELÉES : le Mitarbeiter est refusé (42501),
//      toutes les clés de fonction allumées pour que le refus vienne de la GARDE et non d'une clé éteinte ; la chefin passe la garde ;
//   ② SELECT direct des tables nouvelles de n et de profiles : le Mitarbeiter ne lit rien d'autrui, ni motif, ni ville, ni montant ;
//   ③ mutation : la garde retirée d'une copie EN MÉMOIRE (transaction annulée) → le Mitarbeiter passe → le banc le voit.
// DONNÉES INVENTÉES. Paie : aucun fichier de paie lu.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const SCHLUESSEL = {
  "zwilling:regler_1213": "an", "zwilling:ein_zustand_1213": "an", "concept:v2_dossier_1218": "an", "fix:v2_dossier_zwei_tabs_1218": "an",
  "v2audit:g7_vorpruefung_1218": "an", "v2audit:k1_zweiter_1218": "an", "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an",
  "concept:v2_ueberwachung_1218": "an", "tagesbericht:ablauf": "an", "tagesbericht:modul": "an", "zwilling:autopilot_1214": "an", "concept:v2_zwilling_echt_1218": "an", "zwilling:katalog_verteilung_1213": "an",
};
const AUFTRAG = "00000000-0000-4000-8000-00000000a001";
/** Les RPC des migrations ajoutées dans n, ouvertes à authenticated (même liste que le banc statique sicht-ma-n). */
const RPC = [
  ["zwilling_entscheidung_vorpruefen", "select public.zwilling_entscheidung_vorpruefen('d-x', '{}'::jsonb)"],
  ["zwilling_entscheidung_entscheiden", "select public.zwilling_entscheidung_entscheiden('d-x', 'o1', 'nichts', null)"],
  ["zwilling_entscheidung_zweiter_setzen", `select public.zwilling_entscheidung_zweiter_setzen('d-x', '${KONTEN.einsatzleiter.sub}')`],
  ["zwilling_entscheidungen_meine", "select public.zwilling_entscheidungen_meine()"],
  ["zwilling_entscheidung_zweite_lesen", "select public.zwilling_entscheidung_zweite_lesen(array['d-x'])"],
  ["zwilling_selbststaendigkeit_zuruecknehmen", "select public.zwilling_selbststaendigkeit_zuruecknehmen(1, 'global', 1)"],
  ["zwilling_auftrag_rueckgaengig_reservieren", `select public.zwilling_auftrag_rueckgaengig_reservieren('${AUFTRAG}')`],
  ["zwilling_auftrag_rueckgaengig_abschliessen", `select public.zwilling_auftrag_rueckgaengig_abschliessen('${AUFTRAG}', true, null)`],
  ["zwilling_entscheidung_reservieren", "select public.zwilling_entscheidung_reservieren('d-x', 'o1')"],
  ["zwilling_ueberwachung_stand", "select public.zwilling_ueberwachung_stand()"],
  ["zwilling_ereignis_melden", "select public.zwilling_ereignis_melden('planaenderung', 'schicht', 's-1', 'Plan', null)"],
];
const MIGRATIONEN_N = fs.readdirSync("supabase/migrations").filter((f) => f >= "20261218540200" && f <= "20261219503600_v2_chat_ereignis.sql"
  && ["540200", "540300", "550000", "560000", "570000", "580000", "581000", "590000", "595000", "595100", "595200", "595300", "595400", "595600", "600000", "503600"].some((n) => f.includes(`_${n}_`) || f.startsWith(`2026121${f[7]}${n}`)));
const offenImBaum = () => {
  const s = new Set();
  for (const f of MIGRATIONEN_N) for (const m of fs.readFileSync(`supabase/migrations/${f}`, "utf8").matchAll(/grant execute on function public\.([a-z0-9_]+)\([^)]*\) to ([^;]+);/g))
    if (/\bauthenticated\b/.test(m[2])) s.add(m[1]);
  return [...s].sort();
};
const VERBOTEN = /Bernd|Baum|krank|Krankheit|wohnort|stadt|stundenlohn|lohnsatz|brutto|netto/i;


/** Une transaction TOUJOURS annulée ; `schritte` = [[konto | null, sql], …] (null = superutilisateur, ex. mutation).
 *  JWT LOCAL (set_config …, true ; set local role) : rien ne survit au rollback. Rend la valeur du dernier pas, ou son SQLSTATE
 *  (« ok:<code> » si `nurCode`). Le message du refus est gardé dans `zuletzt`. */
let zuletzt = "";
async function rufe(schritte, { nurCode = false } = {}) {
  await W.exec("begin");
  try {
    let r;
    for (const [konto, sql] of schritte) {
      if (konto) {
        await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[konto].sub, role: "authenticated" })]);
        await W.exec("set local role authenticated");
      } else await W.exec("reset role");
      try { r = await q(sql); } catch (e) { zuletzt = e.message; return e.code || String(e.message); }
    }
    return nurCode ? "ok" : r;
  } finally { await W.exec("rollback"); }
}
const code = (konto, sql) => rufe([[konto, sql]], { nurCode: true });

beforeAll(async () => {
  W = await weltAufbauen();
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(SCHLUESSEL)]);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("C2-SICHT-MA-PGLITE · ① les RPC nouvelles de n, appelées sous un JWT", () => {
  it("la liste appelée = toutes les fonctions des migrations de n ouvertes à authenticated", () => {
    expect(MIGRATIONEN_N.length).toBe(16);
    expect(RPC.map(([f]) => f).sort()).toEqual(offenImBaum());
  });
  for (const [fn, sql] of RPC) {
    it(`${fn} : Mitarbeiter → 42501 (garde), chefin → passe la garde`, async () => {
      const ma = await code("ma", sql);
      const chefin = await code("chefin", sql);
      expect({ fn, ma }).toEqual({ fn, ma: "42501" });
      expect(chefin, `${fn} chefin`).not.toBe("42501");
      expect(chefin, `${fn} chefin`).not.toBe("55000");   // aucune clé éteinte : la garde est bien ce qui juge
    });
  }
  it("le message du refus est celui de la garde du bureau (« Nur für das Büro »)", async () => {
    expect(await code("ma", RPC[3][1])).toBe("42501");
    expect(zuletzt).toBe("Nur für das Büro");
  });
  it("zwilling_ereignis_melden pour la chefin : id + profils seulement, aucun motif, ville ni montant", async () => {
    const r = (await rufe([["chefin", RPC[10][1]]]))[0].zwilling_ereignis_melden;
    expect(Object.keys(r).sort()).toEqual(["id", "profile"]);
    expect(J(r)).not.toMatch(VERBOTEN);
  });
});

describe("C2-SICHT-MA-PGLITE · ② ce que le Mitarbeiter lit en SELECT", () => {
  for (const t of ["zwilling_entscheidung_zweite", "zwilling_entscheidung_reservierung", "zwilling_entscheidung_vorpruefungen"]) {
    it(`${t} (née dans n) : aucune ligne lisible par le Mitarbeiter`, async () => {
      const z = await rufe([["ma", `select * from public.${t}`]]);
      const r = Array.isArray(z) ? z.length : z;
      expect(r === "42501" || r === 0, String(r)).toBe(true);
    });
  }
  it("profiles : le Mitarbeiter ne lit que sa ligne ; jamais le collègue Bernd Baum", async () => {
    const r = await rufe([["ma", "select * from public.profiles"]]);
    if (Array.isArray(r)) {
      expect(r.map((z) => z.id)).toEqual(r.length ? [KONTEN.ma.sub] : []);
      expect(J(r)).not.toMatch(VERBOTEN);
    } else expect(r).toBe("42501");
  });
  it("zwilling_fakten : un fait posé par la chefin (planaenderung) n'est pas lisible par le Mitarbeiter", async () => {
    const z = await rufe([["chefin", RPC[10][1]], ["ma", "select * from public.zwilling_fakten"]]);
    const r = Array.isArray(z) ? z.length : z;
    expect(r === "42501" || r === 0, String(r)).toBe(true);
  });
  it("contre-épreuve : la chefin, elle, voit le fait (le piège est réel)", async () => {
    const n = (await rufe([["chefin", RPC[10][1]], [null, "select count(*)::int n from public.zwilling_fakten where id like 'ereignis:planaenderung:%'"]]))[0].n;
    expect(n).toBe(1);
  });
});

describe("C2-SICHT-MA-PGLITE · ③ mutation : sans la garde, le Mitarbeiter passerait", () => {
  it("zwilling_entscheidungen_meine sans zwilling_regler_garde (copie en mémoire, annulée) → le Mitarbeiter n'est plus refusé", async () => {
    const sql = fs.readFileSync("supabase/migrations/20261218550000_v2_dossier_zweiter.sql", "utf8");
    const a = sql.indexOf("create or replace function public.zwilling_entscheidungen_meine()");
    const body = sql.slice(a, sql.indexOf("$$;", a) + 3);
    expect(body).toContain("ich := public.zwilling_regler_garde();");
    const mutant = body.replace("ich := public.zwilling_regler_garde();", "ich := auth.uid();");
    const r = await rufe([[null, mutant], ["ma", RPC[3][1]]], { nurCode: true });
    expect(r).toBe("ok");   // le banc ① aurait donc rougi
    expect(await code("ma", RPC[3][1])).toBe("42501");   // l'original est intact (rollback)
  });
});

// ── C2-SICHT-MA-DELTA (I103) : la tête 453bb89053 — l'écran A32 « Zweite Verantwortung » (ansicht/zweiter/) ──────────────────
describe("C2-SICHT-MA-DELTA · A32 sous JWT : ce que lit l'écran « Zweite Verantwortung »", () => {
  it("droits de PRODUCTION : ansicht.entscheidungen n'est porté par aucun Mitarbeiter", async () => {
    const r = (await q("select rolle::text r from public.role_permissions where permission = 'ansicht.entscheidungen'")).map((z) => z.r);
    expect(r).not.toContain("mitarbeiter");
  });
  it("zwilling_buero_offen_lesen (les candidats de l'écran) : Mitarbeiter → 42501, chefin → lit", async () => {
    expect(await code("ma", "select public.zwilling_buero_offen_lesen()")).toBe("42501");
    expect(await code("chefin", "select public.zwilling_buero_offen_lesen()")).toBe("ok");
  });
  it("…et pour la chefin : seulement des comptes du bureau, jamais un Mitarbeiter (Anna Arndt, Bernd Baum)", async () => {
    const r = (await rufe([["chefin", "select public.zwilling_buero_offen_lesen() r"]]))[0].r;
    const ids = (r.profile || []).flatMap((p) => (p.konten || []).map((k) => k.id));
    expect(ids).not.toContain(KONTEN.ma.sub);
    expect(ids).not.toContain(KONTEN.ma2.sub);
    expect(J(r)).not.toMatch(VERBOTEN);
    expect(ids.length).toBeGreaterThan(0);   // contre-épreuve : la liste n'est pas vide
  });
  it("zwilling_entscheidung_zweiter_setzen / zweite_lesen : le Mitarbeiter est refusé, même nommé en second", async () => {
    expect(await code("ma", `select public.zwilling_entscheidung_zweiter_setzen('d-x', '${KONTEN.ma.sub}')`)).toBe("42501");
    expect(await code("ma", "select public.zwilling_entscheidung_zweite_lesen(array['d-x'])")).toBe("42501");
  });
});
