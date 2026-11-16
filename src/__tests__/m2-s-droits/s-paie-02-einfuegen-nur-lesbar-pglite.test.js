// ============================================================
//  M2.s-droits · S-PAIE-02 (11.11.2026, trouvée par M2.s-paie) — migration 20261111424300,
//  porte e42_43 (AUS) : l'INSERT dans app_state par la table exige aussi app_state_lesbar(key).
//  Pour CHAQUE compte × CHAQUE clé du KV (181, dont state:warueck de 20261111400000) : on supprime
//  la clé, puis le compte la crée par la table.
//    AUS : le résultat = celui d'aujourd'hui (rouge de la fuite : le Teamleiter crée des clés de
//          paie qu'il ne lit pas).
//    EIN : même résultat, sauf qu'une création réussie par qui NE LIT PAS la clé est refusée (42501).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN, SPALTEN } from "./_welt.js";
import { kvSchluessel } from "./_matrice.js";

const KONTO = SPALTEN.filter((s) => s !== "anon");
const R = { aus: {}, ein: {}, lesbar: {} };
let db, keys;

async function versuche(ziel, mitLesbar) {
  for (const sp of KONTO) {
    for (const k of keys) {
      await db.exec("begin");
      try {
        await db.query("delete from public.app_state where key = $1", [k]);
        await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[sp].sub, role: "authenticated" })]);
        await db.exec("set local role authenticated");
        if (mitLesbar) R.lesbar[`${sp}|${k}`] = (await db.query("select public.app_state_lesbar($1) l", [k])).rows[0].l;
        await db.exec("savepoint s");
        try { await db.query("insert into public.app_state (key, value, version, updated_at) values ($1, '{}', 1, now())", [k]); ziel[`${sp}|${k}`] = "ok"; }
        catch (e) { ziel[`${sp}|${k}`] = e.code || "?"; }
      } finally { await db.exec("rollback"); }
    }
  }
}

beforeAll(async () => {
  db = await weltAufbauen();
  await db.exec("set max_stack_depth = '400MB'");
  keys = await kvSchluessel(db);
  await versuche(R.aus, true);
  await db.exec("update public.app_state_c15_schalter set scharf = true where tuer = 'e42_43'");
  await versuche(R.ein, false);
}, 900000);
afterAll(async () => { await db?.close(); });

describe("S-PAIE-02 · porte AUS : la fuite (rouge)", () => {
  it("le Teamleiter crée state:azkkorrektur / state:azkeinstellungen / state:monatsabschluss sans les lire", () => {
    for (const k of ["state:azkkorrektur", "state:azkeinstellungen", "state:monatsabschluss"]) {
      expect(R.lesbar[`teamleiter|${k}`], k).toBe(false);
      expect(R.aus[`teamleiter|${k}`], k).toBe("ok");
    }
  });
  it("la ligne de 400000 (state:warueck) est dans la mesure", () => {
    expect(keys).toContain("state:warueck");
  });
});

describe("S-PAIE-02 · porte EIN", () => {
  it("chaque compte × chaque clé : inchangé, sauf création par qui ne lit pas → 42501", () => {
    const abw = [];
    for (const id of Object.keys(R.aus)) {
      const soll = R.aus[id] === "ok" && !R.lesbar[id] ? "42501" : R.aus[id];
      if (R.ein[id] !== soll) abw.push(`${id} : ${R.ein[id]} (attendu ${soll})`);
    }
    expect(abw).toEqual([]);
  });
  it("les trois clés de paie : refusées au Teamleiter ; la Lohnbuchhaltung les crée toujours", () => {
    for (const k of ["state:azkkorrektur", "state:azkeinstellungen", "state:monatsabschluss"]) {
      expect(R.ein[`teamleiter|${k}`], k).toBe("42501");
      expect(R.ein[`lohn|${k}`], k).toBe(R.aus[`lohn|${k}`]);
    }
  });
  it("state:warueck : la Verwaltung, si elle le lit, le crée comme avant", () => {
    const id = "verwaltung|state:warueck";
    expect(R.ein[id]).toBe(R.lesbar[id] ? R.aus[id] : R.aus[id] === "ok" ? "42501" : R.aus[id]);
  });
});
