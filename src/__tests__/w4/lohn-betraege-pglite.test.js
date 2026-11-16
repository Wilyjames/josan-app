// ============================================================
//  W4 · 27.10.2026 — LES MONTANTS PAR PERSONNE : lohn.betraege_lesen.
//
//  Joue les migrations jusqu'à 20261027040400 (exclue), MESURE le rouge
//  d'avant, puis joue 040400 et 040500. Par la porte REST (rôle
//  authenticated, RLS active) :
//   ① master, chefin, lohn lisent les deux clés entières ;
//   ② les autres : la ligne cachée ; leur part = la valeur sans brut par
//     personne ; les totaux du mois pour abschluss.summen_lesen, pas pour le
//     Mitarbeiter ; les heures restent ;
//   ③ zeitbefunde s'écrit entier sans perdre ni poser de montant ;
//     monatsabschluss ne s'écrit pas par la part ;
//   ④ fichiers : sa Lohnabrechnung pour le Mitarbeiter, pas celle d'un
//     autre ; le Lohnbuch archivé avec montants pour le droit seul ;
//   ⑤ le signal temps réel de la clé reste visible ; la table zeitbefunde
//     n'est pas plus large que la clé ; retirer le droit = une ligne.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

const ERSTE = "20261027040400";
const U = (n) => `00000000-0000-4000-8000-0000000b5${String(n).padStart(3, "0")}`;
const MA1 = U(1), MA2 = U(2);
const DISPO = ["master", "chefin", "lohn", "teamleiter", "einsatzleiter", "qm", "kraftstoff"];
const DU = Object.fromEntries(DISPO.map((d, i) => [d, U(100 + i)]));
const LOHN = ["master", "chefin", "lohn"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const fehler = async (p) => { try { await p; return null; } catch (e) { return e; } };
const liest = (sub, key) => als(sub, async () => (await q("select key from public.app_state where key = $1", [key])).length === 1);
const eigen = (sub, key) => als(sub, async () => {
  const r = (await q("select public.app_state_eigen_lesen($1) r", [key]))[0].r;
  return r ? { value: JSON.parse(r.value), version: Number(r.version) } : null;
});
const schreibt = (sub, key, wert, version) => als(sub, () =>
  q("select public.app_state_eigen_schreiben($1, $2, $3) r", [key, JSON.stringify(wert), version]));
const voll = async (key) => JSON.parse((await q("select value from public.app_state where key = $1", [key]))[0].value);

const MONAT = {
  "2026-09": { monat: "2026-09", status: "geschlossen", geschlossenVon: "Chefin",
    schnappschuss: { monat: "2026-09",
      lohn: { mitarbeiter: 2, netMin: 9000, grund: 3000, zuschlaege: 200, brutto: 3200, abzuege: 100, auszahlung: 3100,
        jeMitarbeiter: [{ maId: "ma-1", name: "Anna Muster", netMin: 4800, brutto: 1700, abzuege: 50, auszahlung: 1650 },
          { maId: "ma-2", name: "Bert Beispiel", netMin: 4200, brutto: 1500, abzuege: 50, auszahlung: 1450 }] },
      rentabilitaet: { erloes: 9000, kosten: 3200, gewinn: 5800 } } },
  "2026-10": { monat: "2026-10", status: "offen" },
};
const BEFUNDE = {
  "s:1|p:anna": { sid: "1", tag: "2026-10-20", person: { name: "Anna Muster", maId: "ma-1" },
    quellen: { praesenz: { wer: "Anna" } },
    korrekturen: [{ id: "k1", art: "abrechnung", minuten: 480, abweichungMinuten: 30, satzCentProStunde: 1800, abweichungCent: 900 },
      { id: "k2", kategorie: "notiz", text: "ok" }] },
  "s:2|p:bert": { sid: "2", tag: "2026-10-20", person: { name: "Bert Beispiel", maId: "ma-2" },
    korrekturen: [{ id: "k3", art: "abrechnung", minuten: 420, satzCentProStunde: 2000, abweichungCent: -500 }] },
};
const LOHNLISTE = [{ id: "l1", maId: "ma-1", name: "Anna Muster", monat: "2026-09", fileId: "lohn-a" },
  { id: "l2", maId: "ma-2", name: "Bert Beispiel", monat: "2026-09", fileId: "lohn-b" }];
const DOKU = { eintraege: [{ id: "d1", abteilungId: "lohn", dateiId: "doku-lb" },
  { id: "d2", abteilungId: "lohn", dateiId: "doku-tl", variante: "ohneBetraege" }, { id: "d3", abteilungId: "fuhrpark", dateiId: "doku-fp" }] };
const DATEIEN = ["file:lohn-a", "file:lohn-b", "file:doku-lb", "file:doku-tl", "file:doku-fp", "file:bild-x"];

const vorher = {};
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = migrationsListe();
  for (const f of dateien.filter((x) => x < ERSTE)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1'), ('Bert Beispiel', 'ma-2')");
  for (const [sub, ref, name] of [[MA1, "ma-1", "Anna Muster"], [MA2, "ma-2", "Bert Beispiel"]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [sub, ref + "@w4b.test"]);
    await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', $3, $4)",
      [sub, ref + "@w4b.test", ref, name]);
  }
  for (const d of DISPO) {
    await q("insert into auth.users (id, email) values ($1, $2)", [DU[d], d + "@w4b.test"]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [DU[d], d + "@w4b.test", d]);
  }
  const setze = (k, v) => q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
    on conflict (key) do update set value = excluded.value, version = 1`, [k, JSON.stringify(v)]);
  await setze("state:monatsabschluss", MONAT);
  await setze("state:zeitbefunde", BEFUNDE);
  await setze("state:lohn", LOHNLISTE);
  await setze("state:dokumentationen", DOKU);
  for (const k of DATEIEN) await setze(k, { name: k, type: "application/pdf", data: "data:x" });

  vorher.tlMonat = await liest(DU.teamleiter, "state:monatsabschluss");
  vorher.maBefunde = await liest(MA1, "state:zeitbefunde");
  vorher.maFremdeAbrechnung = await liest(MA1, "file:lohn-b");
  vorher.tlLohnbuch = await liest(DU.teamleiter, "file:doku-lb");

  for (const f of dateien.filter((x) => x >= ERSTE)) await spielen(db, f);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("W4 · montants par personne", () => {
  it("le rouge d'avant : le brut, le taux, la fiche de paie d'un autre et le Lohnbuch se lisaient", () => {
    expect(vorher).toEqual({ tlMonat: true, maBefunde: true, maFremdeAbrechnung: true, tlLohnbuch: true });
  });

  it("① master, chefin, lohn lisent les deux clés entières", async () => {
    for (const d of LOHN) {
      expect(await liest(DU[d], "state:monatsabschluss"), d).toBe(true);
      expect(await liest(DU[d], "state:zeitbefunde"), d).toBe(true);
    }
  });

  it("② les autres : leur part, sans montant par personne ; les heures restent", async () => {
    for (const sub of [DU.teamleiter, DU.einsatzleiter, DU.qm, DU.kraftstoff, MA1]) {
      expect(await liest(sub, "state:monatsabschluss")).toBe(false);
      expect(await liest(sub, "state:zeitbefunde")).toBe(false);
      const m = (await eigen(sub, "state:monatsabschluss")).value;
      expect(m["2026-09"].status).toBe("geschlossen");
      expect(m["2026-10"]).toEqual({ monat: "2026-10", status: "offen" });
      const je = m["2026-09"].schnappschuss.lohn.jeMitarbeiter;
      expect(je.map((x) => x.netMin)).toEqual([4800, 4200]);
      expect(JSON.stringify(je)).not.toMatch(/brutto|abzuege|auszahlung/);
      const b = (await eigen(sub, "state:zeitbefunde")).value;
      expect(b["s:1|p:anna"].korrekturen[0]).toMatchObject({ id: "k1", minuten: 480, abweichungMinuten: 30 });
      expect(JSON.stringify(b)).not.toMatch(/satzCentProStunde|abweichungCent/);
    }
    const tl = (await eigen(DU.teamleiter, "state:monatsabschluss")).value["2026-09"].schnappschuss;
    expect(tl.lohn.brutto).toBe(3200);
    expect(tl.rentabilitaet.gewinn).toBe(5800);
    const ma = (await eigen(MA1, "state:monatsabschluss")).value["2026-09"].schnappschuss;
    expect(ma.lohn).toEqual({ mitarbeiter: 2, netMin: 9000,
      jeMitarbeiter: [{ maId: "ma-1", name: "Anna Muster", netMin: 4800 }, { maId: "ma-2", name: "Bert Beispiel", netMin: 4200 }] });
    expect(ma.rentabilitaet).toBeUndefined();
  });

  it("③ zeitbefunde s'écrit entier sans perdre ni poser de montant ; monatsabschluss pas par la part", async () => {
    // 27.10.2026 — l'écriture entière d'un écran non-paie (Dispo) ; celle du MA
    // passe aussi par le déclencheur W4 RLS-Schreiben (ses entrées de Block-Tag).
    for (const sub of [DU.teamleiter, DU.einsatzleiter]) {
      const { value, version } = await eigen(sub, "state:zeitbefunde");
      const neu = structuredClone(value);
      neu["s:1|p:anna"].quellen.praesenz = { wer: sub };
      neu["s:1|p:anna"].korrekturen[0].gesehenVon = [sub];
      const zu = "s:2|p:bert";
      neu[zu].korrekturen.push({ id: "k9", kategorie: "notiz", text: "neu", satzCentProStunde: 1, abweichungCent: 99999 });
      neu["s:3|p:anna"] = { sid: "3", person: { maId: "ma-1" }, korrekturen: [{ id: "k10", abweichungCent: 5 }] };
      await schreibt(sub, "state:zeitbefunde", neu, version);
      const v = await voll("state:zeitbefunde");
      expect(v["s:1|p:anna"].quellen.praesenz).toEqual({ wer: sub });
      expect(v["s:1|p:anna"].korrekturen[0]).toMatchObject({ satzCentProStunde: 1800, abweichungCent: 900, gesehenVon: [sub] });
      expect(v["s:2|p:bert"].korrekturen[0]).toMatchObject({ satzCentProStunde: 2000, abweichungCent: -500 });
      expect(v[zu].korrekturen.find((k) => k.id === "k9")).toEqual({ id: "k9", kategorie: "notiz", text: "neu" });
      expect(v["s:3|p:anna"].korrekturen).toEqual([{ id: "k10" }]);
      const zurueck = await voll("state:zeitbefunde");
      delete zurueck["s:3|p:anna"];
      zurueck[zu].korrekturen = zurueck[zu].korrekturen.filter((k) => k.id !== "k9");
      await q("update public.app_state set value = $1 where key = 'state:zeitbefunde'", [JSON.stringify(zurueck)]);
    }
    const alt = await eigen(DU.teamleiter, "state:zeitbefunde");
    expect((await fehler(schreibt(DU.teamleiter, "state:zeitbefunde", alt.value, alt.version - 1)))?.code).toBe("PT409");
    const m = await eigen(DU.teamleiter, "state:monatsabschluss");
    expect((await fehler(schreibt(DU.teamleiter, "state:monatsabschluss", m.value, m.version)))?.code).toBe("42501");
    expect((await voll("state:monatsabschluss"))["2026-09"].schnappschuss.lohn.jeMitarbeiter[0].brutto).toBe(1700);
  });

  it("④ fichiers : sa Lohnabrechnung, pas celle d'un autre ; le Lohnbuch avec montants pour le droit seul", async () => {
    expect(await liest(MA1, "file:lohn-a")).toBe(true);
    expect(await liest(MA1, "file:lohn-b")).toBe(false);
    expect(await liest(MA2, "file:lohn-b")).toBe(true);
    for (const d of LOHN) {
      for (const k of ["file:lohn-a", "file:lohn-b", "file:doku-lb"]) expect(await liest(DU[d], k), `${d} ${k}`).toBe(true);
    }
    for (const d of ["teamleiter", "einsatzleiter", "qm"]) {
      expect(await liest(DU[d], "file:lohn-a"), d).toBe(false);
      expect(await liest(DU[d], "file:doku-lb"), d).toBe(false);
    }
    // S1 (03.11.2026, 20261103180290 EIN) : les pièces de la Dokumentation Dispo ne sont pas au
    // Mitarbeiter — sa session ne les lit plus (C1) ; la Dispo, comme avant.
    const ein = (await q("select lesen_scharf from public.app_state_ma_schalter"))[0]?.lesen_scharf === true;
    for (const k of ["file:doku-tl", "file:doku-fp", "file:bild-x"]) {
      expect(await liest(DU.teamleiter, k), k).toBe(true);
      expect(await liest(MA1, k), k).toBe(!ein);
    }
  });

  it("⑤ le signal reste visible ; la table zeitbefunde suit le droit ; retirer le droit = une ligne", async () => {
    const signal = (sub) => als(sub, async () => (await q("select key from public.app_state_signal where key = 'state:zeitbefunde'")).length);
    expect(await signal(MA1)).toBeGreaterThan(0);
    const pol = (await q("select qual from pg_policies where tablename = 'zeitbefunde' and policyname = 'zeitbefunde_select'"))[0].qual;
    expect(pol).toMatch(/zeitbefund\.select/);
    expect(pol).toMatch(/lohn\.betraege_lesen/);
    await q("delete from public.role_permissions where rolle = 'lohn' and permission = 'lohn.betraege_lesen'");
    try {
      expect(await liest(DU.lohn, "state:zeitbefunde")).toBe(false);
      expect(await liest(DU.lohn, "file:lohn-a")).toBe(false);
    } finally {
      await q("insert into public.role_permissions (rolle, permission) values ('lohn', 'lohn.betraege_lesen')");
    }
    expect(await liest(DU.lohn, "state:zeitbefunde")).toBe(true);
  });
});
