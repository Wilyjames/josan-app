// ============================================================
//  K4-RECHTE-SCHIRM (30.10.2026, Koordinator #43 6521766779 Punkt 6 und
//  6521880390) — « Der Rechte-Schirm funktioniert nicht gut, auch die
//  Zuordnung der Module nicht » ; « Rechte gelten je Profil, nicht je Person ».
//
//  Lokal durchgespielt (keine Staging-/Prod-Schreibung) : PGlite mit ALLEN
//  Migrationen, Testkonten je Profil, das Écran über seine reinen Funktionen
//  und sein statisches Rendu. Kein Rechtewert wird im Code gesetzt : die Bank
//  ändert nur die lokale Testbasis und stellt sie wieder her.
//   ① je Profil, nicht je Person : Profil X bekommt R → Konto A und B (X)
//     haben R, Konto C (Y) nicht ; ein Profilwechsel schaltet R.
//   ② Module je Profil liest die Rechte des Profils VOLLSTÄNDIG (auch die
//     Server-Rechte `plan.select`, `kraftstoff.select` …).
//   ③ „Kein Zugriff“ nimmt das Leserecht auch am Server (RLS).
//   ④ die Vorschau meldet kein „dazu“ für ein Recht, das schon da ist.
//   ⑤ eine ältere Lesung der Tabelle überschreibt keine neuere.
//   ⑥ „Mein Konto“ ist im Schirm fest, wie in Module je Profil.
//   (⑦ Menü ohne Neuladen: geliefert von K3 fix/w1m-rechte-live, useRechteStand.)
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { setRechteZeilen, setRechteKatalog, ROLLE_ZU_DROLE, DROLE_ZU_ROLLE, rechteTabelle } from "../../lib/rechteSpeicher.js";
import { hatRecht, rechteLaden } from "../../lib/rechte.js";
import { ansichtenVon } from "../../lib/roles.js";
import { modulListe, modusVon, modiFuer } from "../../lib/rechteModule.js";
import { rechteVonRolle, vorschauBerechnen } from "../../lib/rechteModule.js";
import RechteMatrix from "../../modules/rechte/RechteMatrix.jsx";
import { KONTEN_ROLLE_OHNE_PROFIL_SQL } from "../../../scripts/rechte/konten-rolle-ohne-profil.mjs";   // FEHLER 20, zweite Auflage

const ERSTE = "20261028030000_w4_rechte_einheit.sql";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const uid = (i) => `00000000-0000-4000-8000-0000000064${String(i).padStart(2, "0")}`;
const ADMIN = uid(0), A = uid(1), B = uid(2), C = uid(3);
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const hat = async (sub, recht) => (await als(sub, () => q("select public.hat_recht($1) as h", [recht])))[0].h;
const setzen = (liste) => als(ADMIN, () => q("select public.rechte_setzen($1::jsonb)", [JSON.stringify(liste)]));
const rechteVon = async (rolle) => new Set((await q("select permission from public.role_permissions where rolle = $1", [rolle])).map((x) => x.permission));
async function tabelleLaden() {
  setRechteKatalog((await q("select recht from public.rechte_katalog")).map((x) => x.recht));
  setRechteZeilen(await q("select rolle::text as rolle, permission from public.role_permissions"));
}
async function wiederherstellen(rolle, ursprung) {
  const jetzt = await rechteVon(rolle);
  await q("delete from public.role_permissions where rolle = $1 and permission = any($2::text[])", [rolle, [...jetzt].filter((p) => !ursprung.has(p))]);
  for (const p of [...ursprung].filter((x) => !jetzt.has(x)))
    await q("insert into public.role_permissions (rolle, permission) values ($1, $2) on conflict do nothing", [rolle, p]);
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = migrationsListe();
  for (const f of dateien.filter((x) => x < ERSTE)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const f of dateien.filter((x) => x >= ERSTE)) await spielen(db, f);
  const konten = [[ADMIN, "master"], [A, "fuhrpark"], [B, "fuhrpark"], [C, "kraftstoff"]];
  for (const [id, d] of konten) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, `${id.slice(-4)}@k4.test`]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', $3)", [id, `${id.slice(-4)}@k4.test`, d]);
  }
}, 300000);
afterAll(() => { setRechteZeilen([]); setRechteKatalog(null); });

describe("K4-RECHTE-SCHIRM ① Rechte gelten je Profil, nicht je Person", () => {
  it("keine Tabelle trägt ein Recht je Konto: role_permissions kennt nur Rolle × Recht", async () => {
    const spalten = (await q(`select column_name from information_schema.columns
      where table_schema = 'public' and table_name = 'role_permissions' order by column_name`)).map((x) => x.column_name);
    expect(spalten.filter((s) => /user|konto|profil|person|uid|_id$/.test(s))).toEqual([]);
    // keine Tabelle mit einer Konto-Spalte UND einer Recht-Spalte (Rechte-Kopie je Person)
    const kopie = await q(`select c1.table_name from information_schema.columns c1
      join information_schema.columns c2 on c2.table_schema = c1.table_schema and c2.table_name = c1.table_name
      where c1.table_schema = 'public' and c1.column_name in ('user_id', 'profil_id', 'profile_id', 'konto_id', 'account_id')
        and c2.column_name in ('permission', 'recht', 'rechte') group by c1.table_name`);
    expect(kopie).toEqual([]);
  });

  it("Profil X bekommt R → Konto A und B (X) haben R, Konto C (Y) nicht; Profilwechsel schaltet R", async () => {
    const R = "sonder.uk_suche_sehen";
    const ursprung = await rechteVon("fuhrpark");
    expect([await hat(A, R), await hat(B, R), await hat(C, R)]).toEqual([false, false, false]);
    // das Écran schreibt nur das Profil (drole → rolle), nie ein Konto
    await setzen([{ rolle: DROLE_ZU_ROLLE.fuhrpark, recht: R, an: true }]);
    expect([await hat(A, R), await hat(B, R), await hat(C, R)]).toEqual([true, true, false]);
    // Client, aus derselben Quelle
    await tabelleLaden();
    expect([hatRecht(R, "fuhrpark"), hatRecht(R, "kraftstoff")]).toEqual([true, false]);
    // Profilwechsel von C: X → R da ; zurück zu Y → R weg
    await q("update public.profiles set drole = 'fuhrpark' where id = $1", [C]);
    expect(await hat(C, R)).toBe(true);
    await q("update public.profiles set drole = 'kraftstoff' where id = $1", [C]);
    expect(await hat(C, R)).toBe(false);
    // Mehrere Profile auf einem Konto (A03): die Summe — und nichts je Person
    await q("update public.profiles set droles = array['kraftstoff'] where id = $1", [C]);
    await q("update public.profiles set drole = 'kraftstoff', droles = array['fuhrpark'] where id = $1", [C]);
    expect(await hat(C, R)).toBe(true);
    await q("update public.profiles set droles = '{}' where id = $1", [C]);
    expect(await hat(C, R)).toBe(false);
    await wiederherstellen("fuhrpark", ursprung);
    expect(await hat(A, R)).toBe(false);
  });
});

describe("K4-RECHTE-SCHIRM ②–④ Module je Profil", () => {
  it("② die Rechte des Profils sind vollständig, auch die Server-Rechte", async () => {
    await tabelleLaden();
    const fehlt = [];
    for (const [rolle, d] of Object.entries(ROLLE_ZU_DROLE)) {
      const db_ = await rechteVon(rolle);
      const schirm = rechteVonRolle(d);
      const weg = [...db_].filter((p) => !schirm.has(p));
      if (weg.length) fehlt.push(`${d}: ${weg.length} (${weg.slice(0, 3).join(", ")})`);
    }
    expect(fehlt).toEqual([]);
  });

  it("③ „Kein Zugriff“ nimmt Menü UND Leserecht am Server (Kraftstoff › fuel)", async () => {
    await tabelleLaden();
    const ursprung = await rechteVon("kraftstoff");
    expect(ursprung.has("kraftstoff.select")).toBe(true);
    const v = vorschauBerechnen("kraftstoff", { fuel: "kein" }, rechteVonRolle("kraftstoff"));
    expect(v.aenderungen).toContainEqual({ drole: "kraftstoff", recht: "kraftstoff.select", an: false });
    await setzen(v.aenderungen.map((a) => ({ rolle: DROLE_ZU_ROLLE[a.drole], recht: a.recht, an: a.an })));
    expect([await hat(C, "ansicht.fuel"), await hat(C, "kraftstoff.select")]).toEqual([false, false]);
    await tabelleLaden();
    expect(ansichtenVon("kraftstoff").includes("fuel")).toBe(false);
    await wiederherstellen("kraftstoff", ursprung);
    expect(await hat(C, "kraftstoff.select")).toBe(true);
  });

  it("④ die Vorschau „Lesen + Schreiben → Lesen“ meldet nur, was wirklich wegfällt", async () => {
    await tabelleLaden();
    const falsch = [];
    for (const d of Object.values(ROLLE_ZU_DROLE)) {
      if (d === "master") continue;
      const hatSet = rechteVonRolle(d);
      for (const m of modulListe()) {
        if (!m.liest.length || !modiFuer(d, m).includes("lesen") || modusVon(m.ansicht, hatSet) !== "beides") continue;
        const v = vorschauBerechnen(d, { [m.ansicht]: "lesen" }, hatSet);
        const dazu = v.aenderungen.filter((a) => a.an).map((a) => a.recht);
        if (dazu.length) falsch.push(`${d} ${m.ansicht}: ${dazu.join(", ")} dazu`);
      }
    }
    expect(falsch).toEqual([]);
  });
});

describe("K4-RECHTE-SCHIRM ⑤ eine ältere Lesung überschreibt keine neuere", () => {
  it("zwei Haken kurz nacheinander: die zweite Lesung bleibt stehen", async () => {
    const alt = [{ rolle: "teamleiter", permission: "ansicht.plan" }];
    const neu = [{ rolle: "teamleiter", permission: "ansicht.plan" }, { rolle: "teamleiter", permission: "ansicht.fuel" }];
    const fake = (zeilen, ms) => ({
      from: (t) => {
        const b = { select: () => b, order: () => b,
          range: () => new Promise((res) => setTimeout(() => res({ data: t === "role_permissions" ? zeilen : [], error: null }), ms)) };
        return b;
      },
    });
    setRechteKatalog(null); setRechteZeilen([]);
    const erste = rechteLaden(fake(alt, 40));     // Lesung vor dem zweiten Haken, langsam
    const zweite = rechteLaden(fake(neu, 1));     // Lesung nach dem zweiten Haken, schnell
    await Promise.all([erste, zweite]);
    expect(rechteTabelle().get("ansicht.fuel")?.has("teamleiter")).toBe(true);
    setRechteZeilen([]);
  });
});

describe("K4-RECHTE-SCHIRM ⑥ Schirm", () => {
  it("⑥ „Menü: Mein Konto“ ist im Schirm fest (wirkt nie, also kein Haken zum Abwählen)", () => {
    setRechteZeilen([]);
    const h = renderToStaticMarkup(createElement(RechteMatrix, { rolleStart: "teamleiter" }));
    const box = h.match(/<input[^>]*data-anker="recht\.ansicht\.konto\.teamleiter"[^>]*>/);
    expect(box && box[0]).toMatch(/checked=""/);
    expect(box && box[0]).toMatch(/disabled=""/);
  });

});

// FEHLER 20 · zweite Auflage K4-PRÜFER-RS (#43 6525688016 §3) : der Zähler
// `konten_rolle_ohne_profil` ist F2 wortgleich (scripts/rechte/konten-rolle-ohne-profil.mjs).
// Gemessen wird, um wie viel er je hinzugefügtem Konto steigt.
// C13 (Inhaber, 20261031123710) : ein Profilwechsel zieht `rolle` jetzt mit — neue Drift
// entsteht so nicht mehr. Die Drift, die VOR C13 in der Datenbank liegt, räumt C13 bewusst
// nicht auf, sie zählt dieser Zähler. Darum legt `konto` sie so an, wie sie dort liegt :
// erst der Profilwechsel, dann `rolle` allein (ein UPDATE ohne Profilwechsel lässt sie stehen).
describe("FEHLER 20 · Zähler konten_rolle_ohne_profil = F2", () => {
  const zaehlen = async () => Number((await q(KONTEN_ROLLE_OHNE_PROFIL_SQL))[0].count);
  async function konto(i, { drole, rolle, aktiv = true }) {
    const id = uid(i);
    await q("insert into auth.users (id, email) values ($1, $2)", [id, `${id.slice(-4)}@k4.test`]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', 'lohn')", [id, `${id.slice(-4)}@k4.test`]);
    await q("update public.profiles set drole = $2, aktiv = $3 where id = $1", [id, drole, aktiv]);
    await q("update public.profiles set rolle = $2::public.rolle where id = $1", [id, rolle]);
    const z = (await q("select drole, rolle::text as rolle, coalesce(aktiv, true) as aktiv from public.profiles where id = $1", [id]))[0];
    expect(z, "die Ausgangslage des Kontos steht wie gesetzt").toEqual({ drole, rolle, aktiv });
  }
  const neue = [uid(20), uid(21), uid(22), uid(23)];
  afterAll(async () => {
    await q("delete from public.profiles where id = any($1::uuid[])", [neue]);
    await q("delete from auth.users where id = any($1::uuid[])", [neue]);
  });

  it("lohn → material (rolle bleibt lohn) : +1", async () => {
    const vor = await zaehlen();
    await konto(20, { drole: "material", rolle: "lohn" });
    expect(await zaehlen()).toBe(vor + 1);
  });
  it("(i) ein Profil, das auf NULL abbildet : das Konto zählt (+1), es fällt nicht heraus", async () => {
    const vor = await zaehlen();
    await konto(21, { drole: null, rolle: "lohn" });
    expect(await zaehlen()).toBe(vor + 1);
  });
  it("(ii) ein deaktiviertes Konto mit veralteter rolle zählt nicht (+0)", async () => {
    const vor = await zaehlen();
    await konto(22, { drole: "material", rolle: "lohn", aktiv: false });
    expect(await zaehlen()).toBe(vor);
  });
  it("(iii) C13 : ein Profilwechsel allein hinterlässt keine Drift (+0), rolle folgt dem Profil", async () => {
    const vor = await zaehlen();
    const id = uid(23);
    await q("insert into auth.users (id, email) values ($1, $2)", [id, `${id.slice(-4)}@k4.test`]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', 'lohn')", [id, `${id.slice(-4)}@k4.test`]);
    await q("update public.profiles set drole = 'material' where id = $1", [id]);
    const z = (await q("select rolle::text as rolle from public.profiles where id = $1", [id]))[0];
    expect(z.rolle, "rolle folgt dem neuen Profil").toBe("materialwirtschaft");
    expect(await zaehlen()).toBe(vor);
  });
});
