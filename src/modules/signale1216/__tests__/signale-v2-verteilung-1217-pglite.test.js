// ============================================================
//  C8 K2 (REPRISE, 17.12.2026) — 20261217201500 : la distribution des deux signaux restés sans pas (décision de la coordination).
//  Arbre ENTIER. DONNÉES INVENTÉES. L'état prod est reconstruit comme au banc K1 : catalogue = katalog-waisen-sql.mjs
//  prodZustand (1 442 lignes), plan des signaux sur ses 12 anciens renvois (l'inverse de 201200) ; puis 201400 (K1).
//   ① l'état prod : tagesbericht_erinnerung sans pas après 201400 ; ln_freigabe_ohne_empfaenger n'a pas de ligne au serveur ;
//   ② 201500 : tagesbericht_erinnerung → d2_tagesbericht_tagesbericht_schreiben#1, profils inchangés ('{}' : la personne seule) ;
//      le plan ENTIER = celui d'une base neuve (300000 régénérée) ; rien d'autre ne bouge ;
//   ③ rejouée : rien ; une valeur réglée autrement n'est pas touchée ;
//   ④ l'inverse rend l'état d'avant ; re-aller = après ;
//   ⑤ le client : Chefin (pas 4 de LN-Versand einrichten, sa décision) et la personne seule (SONDER « mitarbeiter »).
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";
import { prodZustand } from "../../../../scripts/adapt-jumeau-1216/katalog-waisen-sql.mjs";
import { SIGNALE } from "../signalPlan.js";

const DATEI = "20261217201500_signale_v2_verteilung.sql";
const MIG = fs.readFileSync(`supabase/migrations/${DATEI}`, "utf8");
const INV = fs.readFileSync("supabase/rollback/20261217201500_signale_v2_verteilung_inverse.sql", "utf8");
const K1 = fs.readFileSync("supabase/migrations/20261217201400_jumeau_katalog_waisen.sql", "utf8");
const PLAN_ALT = fs.readFileSync("supabase/rollback/20261217201200_signale_v2_plan_ablauf_inverse.sql", "utf8");
const NEU = "d2_tagesbericht_tagesbericht_schreiben#1";
const lit = (x) => `'${String(x).replace(/'/g, "''")}'`;
const ZEILE = (r) => `(${lit(r.ablauf_id)}, ${lit(r.ablauf_name)}, ${r.nr}, ${lit(r.titel)}, ${lit(r.profil)}, ${r.auch.length ? `array[${r.auch.map(lit).join(", ")}]::text[]` : "'{}'::text[]"}, ${r.frist_werktage ?? "null"})`;
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const plan = () => q("select typ, neu_typ, profile, kanal, ablauf, frist_std::text, frist_wt from public.signale_v2_plan order by 1");
const tb = async () => (await q("select profile, kanal, ablauf from public.signale_v2_plan where typ = 'tagesbericht_erinnerung'"))[0];
const rest = async () => ({
  katalog: (await q("select count(*)::int n from public.jumeau_katalog_1216"))[0].n,
  stufen: await q("select art, element, aktion, stufe from public.netz_motor_stufen order by 1, 2, 3"),
});

beforeAll(async () => {
  W = await weltAufbauen({ ohne: ["20261217201400_jumeau_katalog_waisen.sql", DATEI] });
  await W.exec("delete from public.jumeau_katalog_1216");   // banc seulement (PGlite) : l'état prod reconstruit
  await W.exec(`insert into public.jumeau_katalog_1216 (ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage) values ${[...prodZustand().values()].map(ZEILE).join(",\n")}`);
  await W.exec(PLAN_ALT);
  // C8 K4 : 300000 régénérée porte désormais les profils du bureau ; la prod d'avant K4 n'en porte aucun
  await W.exec("update public.signale_v2_plan set profile = '{}'::text[] where typ = 'tagesbericht_erinnerung'");
  await W.exec(K1);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("201500 : tagesbericht_erinnerung à la personne seule, ln_freigabe_ohne_empfaenger à la Chefin", () => {
  let vorher, nach, restVorher;
  it("① l'état prod (après K1) : tagesbericht_erinnerung sans pas ; ln_freigabe_ohne_empfaenger hors du serveur", async () => {
    expect(await tb()).toEqual({ profile: [], kanal: "digest", ablauf: null });
    expect(await q("select typ from public.signale_v2_plan where typ = 'ln_freigabe_ohne_empfaenger' or neu_typ = 'ln_freigabe_ohne_empfaenger'")).toEqual([]);
    expect((await q("select count(*)::int n from public.jumeau_katalog_1216 where ablauf_id || '#' || nr = $1", [NEU]))[0].n).toBe(1);
    vorher = await plan();
    restVorher = await rest();
  });

  it("② 201500 : le pas du code, profils inchangés ; le plan entier = celui d'une base neuve ; rien d'autre", async () => {
    await W.exec(MIG);
    expect(await tb()).toEqual({ profile: [], kanal: "digest", ablauf: NEU });
    nach = await plan();
    expect(nach.filter((r, i) => JSON.stringify(r) !== JSON.stringify(vorher[i])).map((r) => r.typ)).toEqual(["tagesbericht_erinnerung"]);
    const neu = await weltAufbauen();
    try {
      const frisch = (await neu.query("select typ, neu_typ, profile, kanal, ablauf, frist_std::text, frist_wt from public.signale_v2_plan order by 1")).rows;
      // une base neuve passe aussi par 20261217201600 (C8 K4) : les profils du bureau sur ce seul signal, le reste identique
      const k4 = frisch.find((r) => r.typ === "tagesbericht_erinnerung");
      expect(k4.profile).toEqual(["teamleiter", "master", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "projektmanager", "qm", "lohn"]);
      expect(frisch.map((r) => (r === k4 ? { ...r, profile: [] } : r))).toEqual(nach);
    } finally { await neu.close(); }
    expect(await rest()).toEqual(restVorher);
  }, 900000);

  it("③ rejouée : rien ; une valeur réglée autrement n'est pas touchée", async () => {
    await W.exec(MIG);
    expect(await plan()).toEqual(nach);
    await W.exec("update public.signale_v2_plan set ablauf = 'banc_c8_k2#1' where typ = 'tagesbericht_erinnerung'");   // banc seulement
    await W.exec(MIG);
    expect((await tb()).ablauf).toBe("banc_c8_k2#1");
    await W.exec(INV);
    expect((await tb()).ablauf).toBe("banc_c8_k2#1");
    await W.exec(`update public.signale_v2_plan set ablauf = '${NEU}' where typ = 'tagesbericht_erinnerung'`);
  });

  it("④ l'inverse rend l'état d'avant ; re-aller = après", async () => {
    await W.exec(INV);
    expect(await plan()).toEqual(vorher);
    await W.exec(INV);
    expect(await plan()).toEqual(vorher);
    await W.exec(MIG);
    expect(await plan()).toEqual(nach);
  });

  it("⑤ le client : la Chefin (sa décision, pas 4) ; la personne seule ; et le texte de la migration", () => {
    const s = Object.fromEntries(SIGNALE.map((x) => [x.typ, x]));
    expect(s.ln_freigabe_ohne_empfaenger).toMatchObject({ an: ["chefin"], ablauf: "projekte_ablauf_ln_versand_einrichten#4", eigene: true });
    expect(s.ln_freigabe_ohne_empfaenger.ohneAblauf).toBeUndefined();
    expect(s.tagesbericht_erinnerung).toMatchObject({ ablauf: NEU });   // destinataires : C8 K4 (le bureau, chacun son rapport ; banc tagesbericht-erinnerung-buero-1217)
    expect(s.tagesbericht_erinnerung.an).not.toContain("mitarbeiter");
    expect(s.tagesbericht_erinnerung.ohneAblauf).toBeUndefined();
    const sql = MIG.replace(/^\s*--.*$/gm, "");
    expect([...sql.matchAll(/\bupdate\s+public\.(\w+)/gi)].map((m) => m[1])).toEqual(["signale_v2_plan"]);
    expect(sql).not.toMatch(/\b(delete|insert|drop|truncate)\b/i);
    expect(sql).toMatch(/where p\.typ = 'tagesbericht_erinnerung' and p\.ablauf is null/);
  });
});
