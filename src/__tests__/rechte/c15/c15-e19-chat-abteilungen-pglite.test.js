// ============================================================================
//  B-07 · K1E-03 · C15 · TÜR E19 (Befund 38-6) — die Chat-Abteilungspostfächer
//  serverseitig getrennt. Schalter `e19`, Standard AUS.
// ============================================================================
//  ⓪ wörtlich: app_state_lese_urteil ist die Fassung 20261027040700 plus EIN
//    erster Zweig ; die Zuordnung Abteilung → Rolle ist CHAT_ABTEILUNGEN ;
//  ① AUS (Standard): jede gemessene Lesung (5 Profile × 7 Schlüssel, Zeile,
//    Tür und chat_kv_nachrichten) und jedes Schreiben ist byte-gleich wie ohne
//    die Migration ;
//  ② EIN: a_<abteilung>_* nur für die eigene Abteilung oder
//    sonder.chat_alle_abteilungen — Lesen UND Schreiben ; alles andere wie heute ;
//  ③ der Schalter: Zeile e19 AUS ; kein Client liest Tafel oder Zuordnung ;
//    AUS → EIN → AUS kehrt zurück ;
//  ④ nur Entzug, nie ein Zugewinn (FEHLER 81, #43 6541459136 B1): eine
//    armierte Lesematrix-Zeile auf a_lohn_* mit einem Recht, das niemand hat,
//    bleibt bei EIN zu — auch für Lohn (eigene Abteilung) und GF
//    (sonder.chat_alle_abteilungen).
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../../bugs947/l15/_pglite-dekor.js";
import { CHAT_ABTEILUNGEN } from "../../../modules/chat/logic.js";
import { DROLE_ZU_ROLLE } from "../../../lib/rechteSpeicher.js";

const NEU = "20261031160500_c15_e19_chat_abteilungen.sql";
const ALT = "20261027040700_app_state_gesundheit_dateien.sql";
const OHNE_ENV = (process.env.C15_OHNE || "").split(",").filter(Boolean);
const U = {
  einsatzleiter: "00000000-0000-4000-8000-0000c15e1901",
  lohn: "00000000-0000-4000-8000-0000c15e1902",
  chefin: "00000000-0000-4000-8000-0000c15e1903",
  statistiker: "00000000-0000-4000-8000-0000c15e1904",
  ma: "00000000-0000-4000-8000-0000c15e1905",
};
const LOHN = ["chat:konv:a_lohn_anna-muster", "demo:chat:konv:a_lohn_anna-muster"];
const EL = ["chat:konv:a_einsatzleitung_anna-muster"];
const ANDERE = ["chat:konv:a_unbekannt_anna-muster", "chat:konv:w44-baustelle", "state:projekte", "chat:konv:a_ln_anna-muster"];
const ALLE = [...LOHN, ...EL, ...ANDERE];
const faden = (k) => ({ messages: [{ id: "m-" + k.length, vonId: "m-1", text: "Frage an " + k, ts: "2026-10-31T08:00:00Z" }] });

async function bauen(mitNeu) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if ((mitNeu || f !== NEU) && !OHNE_ENV.includes(f)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  for (const [drole, id] of Object.entries(U)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, drole + "@c15.test"]);
    if (drole === "ma") await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'm-1', 'Anna Muster')", [id, drole + "@c15.test"]);
    else await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [id, drole + "@c15.test", drole]);
  }
  for (const k of ALLE)
    await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(k.startsWith("chat:") || k.startsWith("demo:chat:") ? faden(k) : { p: 1 })]);
  const als = async (sub, fn) => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { return await fn(); } catch (e) { return { fehler: String(e.message || e) }; } finally {
      await db.exec("reset role");
      await db.query("select set_config('request.jwt.claims', '', false)");
    }
  };
  const liest = (sub, key) => als(sub, async () => {
    const z = await q("select value from public.app_state where key = $1", [key]);
    const [t] = await q("select value, da from public.kv_tabellen_lesen($1::text[])", [[key]]);
    const n = await q("select count(*)::int n from public.chat_kv_nachrichten where quelle = $1", [key]);
    return { zeile: z.length ? z[0].value : null, tuer: t && t.da ? t.value : null, spiegel: n[0].n };
  });
  // Schreiben: derselbe Wert zurück (kein Inhalt geändert) — zählt, ob RLS die Zeile hergibt.
  const schreibt = (sub, key) => als(sub, async () => {
    await db.exec("begin");
    try {
      const r = await q("update public.app_state set value = value where key = $1 returning key", [key]);
      return { zeilen: r.length };
    } catch (e) { return { fehler: String(e.message || e).slice(0, 80) }; } finally { await db.exec("rollback"); }
  });
  const messen = async () => {
    const r = {};
    for (const [n, sub] of Object.entries(U)) for (const k of ALLE) {
      r["L|" + n + "|" + k] = await liest(sub, k);
      r["S|" + n + "|" + k] = await schreibt(sub, k);
    }
    return r;
  };
  const schalte = (an) => q("update public.app_state_c15_schalter set scharf = $1 where tuer = 'e19'", [an]);
  return { db, q, als, liest, schreibt, messen, schalte };
}

let A, heute, aus, ein, zuordnung, alleLeser, clientSicht, sondeAus, sondeEin;
beforeAll(async () => {
  const OHNE = await bauen(false);
  heute = await OHNE.messen();
  await OHNE.db.close();
  A = await bauen(true);
  aus = await A.messen();
  await A.schalte(true); ein = await A.messen(); await A.schalte(false);
  zuordnung = await A.q("select abteilung, rolle from public.c15_e19_abteilung_rollen order by abteilung, rolle");
  alleLeser = (await A.q("select array_agg(rolle::text order by rolle) r from public.role_permissions where permission = 'sonder.chat_alle_abteilungen'"))[0].r;
  clientSicht = {};
  for (const [n, sub] of Object.entries(U)) {
    clientSicht[n] = await A.als(sub, async () => {
      const out = {};
      for (const sql of ["select * from public.app_state_c15_schalter", "select * from public.c15_e19_abteilung_rollen", "select public.c15_e19_urteil('chat:konv:a_lohn_x')"]) {
        // Der PGlite-Dekor gibt jede Tabelle an authenticated (Supabase-Standard) ; zu heißt dann: RLS ohne Policy, 0 Zeilen.
        try { const r = await A.q(sql); out[sql] = r.length ? "offen" : "zu"; } catch (e) { out[sql] = /permission denied/.test(String(e.message)) ? "zu" : String(e.message); }
      }
      return out;
    });
  }
  // ④ Sonde: eine armierte Matrix-Zeile, deren Recht kein Profil hat (Fixture, nur in dieser PGlite).
  await A.q("insert into public.app_state_lesematrix (grundschluessel, permission, scharf, notiz) values ('chat:konv:a_lohn_*', 'c15.sonde.niemand', true, 'Bank C15 E19 Sonde')");
  const sonde = async () => {
    const r = {};
    for (const n of ["lohn", "chefin", "einsatzleiter"]) for (const k of LOHN) {
      r["L|" + n + "|" + k] = await A.liest(U[n], k);
      r["S|" + n + "|" + k] = await A.schreibt(U[n], k);
    }
    return r;
  };
  sondeAus = await sonde();
  await A.schalte(true); sondeEin = await sonde(); await A.schalte(false);
  await A.q("delete from public.app_state_lesematrix where grundschluessel = 'chat:konv:a_lohn_*'");
}, 1_800_000);
afterAll(async () => { if (A) await A.db.close(); });

const koerper = (sql) => {
  const m = sql.match(/create or replace function public\.app_state_lese_urteil\(p_key text\)[\s\S]*?as \$\$([\s\S]*?)\$\$;/);
  return m && m[1];
};

describe("C15 · E19 · ⓪ wörtlich", () => {
  it("app_state_lese_urteil = Fassung 20261027040700 plus genau ein erster Zweig", () => {
    const alt = koerper(fs.readFileSync(path.join(MIG, ALT), "utf8"));
    const neu = koerper(fs.readFileSync(path.join(MIG, NEU), "utf8"));
    expect(alt && neu).toBeTruthy();
    // Nur schließen: die Tür sagt false → false ; sonst die Fassung 040700 wie heute (FEHLER 81, UND statt ersetzen).
    const kopf = "\n  select case when public.c15_e19_urteil(p_key) is false then false\n  else (";
    const fuss = "\n  ) end;\n";
    expect(neu.startsWith(kopf)).toBe(true);
    expect(neu.endsWith(fuss)).toBe(true);
    expect(neu.slice(kopf.length, -fuss.length) + ";\n").toBe(alt);
  });
  it("die Zuordnung ist CHAT_ABTEILUNGEN (drole → rolle wie im Client), sonder.chat_alle_abteilungen bei Admin und GF", () => {
    const erwartet = CHAT_ABTEILUNGEN.flatMap((a) => a.rollen.map((d) => ({ abteilung: a.id, rolle: DROLE_ZU_ROLLE[d] })))
      .sort((x, y) => (x.abteilung + "|" + x.rolle).localeCompare(y.abteilung + "|" + y.rolle));
    expect(erwartet.every((z) => z.rolle)).toBe(true);
    expect(zuordnung).toEqual(erwartet);
    expect(alleLeser).toEqual(["administrator", "geschaeftsfuehrung"]);
  });
});

describe("C15 · E19 · ① Schalter AUS = heute", () => {
  it("heute liest und schreibt die EL das Lohn-Postfach (der Befund)", () => {
    expect(heute["L|einsatzleiter|chat:konv:a_lohn_anna-muster"].zeile).not.toBe(null);
    expect(heute["S|einsatzleiter|chat:konv:a_lohn_anna-muster"]).toEqual({ zeilen: 1 });
  });
  it("alle Lesungen und Schreibproben sind byte-gleich wie ohne die Migration", () => {
    expect(Object.keys(aus).length).toBe(5 * ALLE.length * 2);
    expect(aus).toEqual(heute);
  });
});

describe("C15 · E19 · ② Schalter EIN", () => {
  const zu = (n, k) => {
    expect(ein["L|" + n + "|" + k], "L " + n + " " + k).toEqual({ zeile: null, tuer: null, spiegel: 0 });
    expect(ein["S|" + n + "|" + k], "S " + n + " " + k).toEqual({ zeilen: 0 });
  };
  const wieHeute = (n, k) => {
    expect(ein["L|" + n + "|" + k], "L " + n + " " + k).toEqual(heute["L|" + n + "|" + k]);
    expect(ein["S|" + n + "|" + k], "S " + n + " " + k).toEqual(heute["S|" + n + "|" + k]);
  };
  it("EL und Statistiker: das Lohn-Postfach ist zu — Zeile, Tür, Spiegel und Schreiben, auch demo:", () => {
    for (const n of ["einsatzleiter", "statistiker"]) for (const k of LOHN) zu(n, k);
  });
  it("Lohn und Statistiker: das Einsatzleitungs-Postfach ist zu", () => {
    for (const n of ["lohn", "statistiker"]) for (const k of EL) zu(n, k);
  });
  it("die eigene Abteilung bleibt offen: Lohn ↔ a_lohn, EL ↔ a_einsatzleitung", () => {
    for (const k of LOHN) wieHeute("lohn", k);
    for (const k of EL) wieHeute("einsatzleiter", k);
    expect(ein["L|lohn|chat:konv:a_lohn_anna-muster"].zeile).not.toBe(null);
  });
  it("GF (sonder.chat_alle_abteilungen) liest und schreibt alle Postfächer wie heute", () => {
    for (const k of [...LOHN, ...EL]) wieHeute("chefin", k);
  });
  it("unbekannte Abteilung, gewöhnliche Fäden, andere Schlüssel, `a_ln` für Nicht-LN und die MA-Sitzung: wie heute bzw. nur die Abteilungsregel", () => {
    for (const n of Object.keys(U)) for (const k of ANDERE.filter((x) => x !== "chat:konv:a_ln_anna-muster")) wieHeute(n, k);
    for (const k of ALLE) wieHeute("ma", k);
    for (const n of ["einsatzleiter", "lohn", "statistiker"]) zu(n, "chat:konv:a_ln_anna-muster");
    wieHeute("chefin", "chat:konv:a_ln_anna-muster");
  });
});

describe("C15 · E19 · ③ der Schalter", () => {
  it("eine Zeile e19, Standard AUS", async () => {
    expect(await A.q("select tuer, scharf from public.app_state_c15_schalter where tuer = 'e19'")).toEqual([{ tuer: "e19", scharf: false }]);
  });
  it("kein Client liest die Tafel, die Zuordnung oder das Urteil", () => {
    for (const n of Object.keys(U)) for (const v of Object.values(clientSicht[n])) expect(v, n).toBe("zu");
  });
  it("AUS → EIN → AUS: wieder wie heute", async () => {
    await A.schalte(true); await A.schalte(false);
    expect(await A.messen()).toEqual(heute);
  });
});

describe("C15 · E19 · ④ nur Entzug, nie ein Zugewinn (FEHLER 81)", () => {
  it("armierte Matrix-Zeile ohne Träger: bei AUS zu, und bei EIN genauso zu — auch für Lohn und GF", () => {
    expect(Object.keys(sondeAus).length).toBe(3 * LOHN.length * 2);
    for (const [k, v] of Object.entries(sondeAus)) expect(v, "AUS " + k).toEqual(k.startsWith("L|") ? { zeile: null, tuer: null, spiegel: 0 } : { zeilen: 0 });
    expect(sondeEin).toEqual(sondeAus);
  });
});
