// ============================================================
//  W4 · 27.10.2026 — ANTRÄGE, € DU KRAFTSTOFF, CLÉS QUE LE MA NE LIT PAS,
//  dispoprofiles (Rollen-Prüfung A2, A3, A8 ; 040770 + 040780).
//
//  Joue les migrations jusqu'à 20261027040770 (exclue), MESURE le rouge
//  d'avant, puis joue la suite. Par la porte REST (rôle authenticated) et
//  les deux RPC de part, pour les 16 rôles :
//   ① A8 : finanzen, projekte, kundenkataloge, unterkunft_zahlungen — toute
//     la Dispo, pas le MA ; eventlog reste (le MA l'écrit, 040200) ;
//   ② A2 : fuelreq — la ligne au Leitstand et à la paie ; la Dispo le reste
//     sans les € des autres ; le MA SES € ; l'écriture reprend ce qu'elle ne voit pas ;
//   ③ A3 : antraege — le MA les siens entiers (maId, sinon nom), des autres
//     l'absence seule ; Krank-détails par personal.gesundheit_lesen ; € par
//     lohn.betraege_lesen ; écritures MA (trg_15) et Lohn sans perte ;
//   ④ A3 : sonstige_antraege — le MA les siens et le Tausch qui le vise ;
//     le Vorschuss € des autres pour lohn.betraege_lesen seul ;
//   ⑤ dispoprofiles : pas de part pour le MA ; tel et geburtstag le sien ;
//   ⑥ kv_tabellen_lesen suit app_state_lesbar ;
//   ⑦ Vorschuss : seuls GF et Lohn décident (040785).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

const ERSTE = "20261027040770";
const U = (n) => `00000000-0000-4000-8000-0000000b9${String(n).padStart(3, "0")}`;
const MA1 = U(1), MA2 = U(2);
const DISPO = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "qm"];
const DU = Object.fromEntries(DISPO.map((d, i) => [d, U(100 + i)]));
const GESUND = ["master", "chefin", "teamleiter", "einsatzleiter", "verwaltung"];   // personal.gesundheit_lesen
const BETRAG = ["master", "chefin", "lohn"];                                         // lohn.betraege_lesen
const LEITSTAND = ["master", "chefin", "kraftstoff", "lohn"];                        // kraftstoff.bearbeiten|lohn.betraege_lesen

const FUEL = {
  anfragen: [{ id: "f1", maId: "ma-1", name: "Anna Muster", betragFreigegeben: 40 },
             { id: "f2", maId: "ma-2", name: "Bert Beispiel", betragFreigegeben: 50, status: "offen" }],
  transaktionen: [], belege: [], chats: [], verbrauchRegeln: {},
  konten: { "ma-1": { saldo: 7, aufrechnungFreigeschaltet: true }, "ma-2": { saldo: 9, aufrechnungFreigeschaltet: false } },
  bewegungen: [{ id: "b1", maId: "ma-1", betrag: 7, grund: "x" }, { id: "b2", maId: "ma-2", betrag: 9, grund: "y" }],
  lohnabzuege: [{ id: "l1", maId: "ma-1", maName: "Anna Muster", betrag: 11 }, { id: "l2", maId: "ma-2", maName: "Bert Beispiel", betrag: 13 }],
  rueckzahlungen: [{ id: "r2", maId: "ma-2", maName: "Bert Beispiel", betrag: 5 }],
};
const ANTRAEGE = [
  { id: "a1", typ: "urlaub", name: "Anna Muster", von: "2026-11-02", bis: "2026-11-06", status: "eingereicht", detail: "Familie" },
  { id: "a2", typ: "krank", name: "Anna  Muster", von: "2026-10-20", bis: "2026-10-21", status: "genehmigt", detail: "Grippe", fileId: "au-a" },
  { id: "a3", typ: "krank", name: "Bert Beispiel", maId: "ma-2", von: "2026-10-22", bis: "2026-10-23", status: "genehmigt",
    detail: "Rücken", fileId: "au-b", fname: "au.pdf", grund: "x" },
  { id: "a4", typ: "urlaub", name: "Bert Beispiel", maId: "ma-2", von: "2026-12-01", bis: "2026-12-03", status: "genehmigt",
    art: "Urlaub", detail: "Reise" },
  { id: "a5", typ: "vorschuss", name: "Bert Beispiel", maId: "ma-2", status: "eingereicht", betrag: 300, erstellt: "2026-10-01" },
];
// 27.10.2026 · R3.3 F2 (20261029110000) : un Krank déposé avec son AU porte
// désormais le fait `auVorhanden` (posé par la migration sur les données
// existantes) — c'est la seule différence avec la ligne semée.
const NACH_R33 = (a) => (a.typ === "krank" && a.fileId ? { ...a, auVorhanden: true } : a);
const ANTRAEGE_JETZT = ANTRAEGE.map(NACH_R33);
const SONST = {
  antraege: [
    { id: "s1", typ: "vorschuss", mitarbeiterId: "ma-1", name: "Anna Muster", betrag: 100, status: "beantragt" },
    { id: "s2", typ: "vorschuss", mitarbeiterId: "ma-2", name: "Bert Beispiel", betrag: 200, abzugBetrag: 50, abzuege: [{ betrag: 50 }], status: "beantragt" },
    { id: "s3", typ: "tausch", mitarbeiterId: "ma-2", name: "Bert Beispiel", zielMitarbeiterId: "ma-1", schichtRef: "z1", status: "kollege" },
  ],
  checkins: [{ id: "c1", mitarbeiterId: "ma-1", am: "2026-10-26" }, { id: "c2", mitarbeiterId: "ma-2", am: "2026-10-26" }],
};
const PROFILE = {
  "teamleiter@w4m.test": { email: "teamleiter@w4m.test", drole: "teamleiter", name: "Tina", tel: "T-TL", geburtstag: "1980-01-01" },
  "lohn@w4m.test": { email: "lohn@w4m.test", drole: "lohn", name: "Lars", tel: "T-L", geburtstag: "1981-02-02" },
};
const A8 = ["state:finanzen", "state:projekte", "state:kundenkataloge", "state:unterkunft_zahlungen"];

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
const setze = (key, v) => q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
  on conflict (key) do update set value = excluded.value, version = 1`, [key, JSON.stringify(v)]);
const nachId = (l) => Object.fromEntries(l.map((x) => [x.id, x]));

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
    await q("insert into auth.users (id, email) values ($1, $2)", [sub, ref + "@w4m.test"]);
    await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', $3, $4)",
      [sub, ref + "@w4m.test", ref, name]);
  }
  for (const d of DISPO) {
    await q("insert into auth.users (id, email) values ($1, $2)", [DU[d], d + "@w4m.test"]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [DU[d], d + "@w4m.test", d]);
  }
  await setze("state:fuelreq", FUEL);
  await setze("state:antraege", ANTRAEGE);
  await setze("state:sonstige_antraege", SONST);
  await setze("state:dispoprofiles", PROFILE);
  await setze("state:eventlog", [{ id: "e1", ts: "2026-10-26" }]);
  for (const k of A8) await setze(k, { x: 1 });

  vorher.ma = {};
  for (const k of [...A8, "state:antraege", "state:sonstige_antraege", "state:dispoprofiles"]) vorher.ma[k] = await liest(MA1, k);
  vorher.materialFuel = await liest(DU.material, "state:fuelreq");

  for (const f of dateien.filter((x) => x >= ERSTE)) await spielen(db, f);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("W4 · Anträge, Kraftstoff-€, clés hors du monde MA", () => {
  it("le rouge d'avant : le MA lisait Anträge, finances, projets, dispoprofiles ; material les € du Kraftstoff", () => {
    expect(Object.values(vorher.ma).every(Boolean), JSON.stringify(vorher.ma)).toBe(true);
    expect(vorher.materialFuel).toBe(true);
  });

  it("① A8 : toute la Dispo lit, le MA non ; eventlog reste au MA (il l'écrit)", async () => {
    for (const k of A8) {
      for (const d of DISPO) expect(await liest(DU[d], k), `${d} ${k}`).toBe(true);
      expect(await liest(MA1, k), k).toBe(false);
    }
    // S1 (03.11.2026, 20261103180290 EIN) : verlauf = tables — le MA écrit le journal par
    // verlauf_anhaengen, il ne lit plus state:eventlog* au KV (liste blanche « zu »).
    expect(await liest(MA1, "state:eventlog")).toBe(false);
  });

  it("② A2 : fuelreq — la ligne au Leitstand et à la paie ; la Dispo sans les € des autres ; le MA ses €", async () => {
    for (const d of DISPO) expect(await liest(DU[d], "state:fuelreq"), d).toBe(LEITSTAND.includes(d));
    for (const d of DISPO.filter((x) => !LEITSTAND.includes(x))) {
      const v = (await eigen(DU[d], "state:fuelreq")).value;
      expect(v.anfragen.map((a) => a.betragFreigegeben), d).toEqual([40, 50]);   // coûts par Baustelle
      for (const t of ["bewegungen", "lohnabzuege", "rueckzahlungen"]) for (const e of v[t]) expect(e.betrag, `${d} ${t}`).toBeUndefined();
      expect(v.bewegungen.map((b) => b.id), d).toEqual(["b1", "b2"]);
      expect(v.konten, d).toEqual({ "ma-1": {}, "ma-2": {} });            // le compte (saldo) des autres
    }
    for (const d of LEITSTAND) expect((await eigen(DU[d], "state:fuelreq")).value.konten, d).toEqual(FUEL.konten);
    const ma = (await eigen(MA1, "state:fuelreq")).value;
    expect(ma.anfragen.map((a) => a.id)).toEqual(["f1"]);
    expect(ma.bewegungen).toEqual([FUEL.bewegungen[0]]);
    expect(ma.lohnabzuege).toEqual([FUEL.lohnabzuege[0]]);
    expect(ma.rueckzahlungen).toEqual([]);
    expect(ma.konten).toEqual({ "ma-1": FUEL.konten["ma-1"] });
    // la Dispo sans le droit réécrit ce qu'elle a lu : les € reviennent du serveur,
    // rien ne change (sa part d'écriture, 050000, ne touche pas anfragen : refus juste)
    const p = await eigen(DU.teamleiter, "state:fuelreq");
    expect((await schreibt(DU.teamleiter, "state:fuelreq", p.value, p.version))[0].r).toMatchObject({ unveraendert: true });
    p.value.anfragen[1].status = "gesehen";
    expect((await fehler(schreibt(DU.teamleiter, "state:fuelreq", p.value, p.version)))?.code).toBe("42501");
    const s = await voll("state:fuelreq");
    expect(s.bewegungen).toEqual(FUEL.bewegungen);
    expect(s.lohnabzuege).toEqual(FUEL.lohnabzuege);
    expect(s.rueckzahlungen).toEqual(FUEL.rueckzahlungen);
    expect(s.konten).toEqual(FUEL.konten);
    await setze("state:fuelreq", FUEL);
  });

  it("③ A3 : antraege — lecture par rôle", async () => {
    for (const d of DISPO) expect(await liest(DU[d], "state:antraege"), d).toBe(["master", "chefin"].includes(d));
    expect(await liest(MA1, "state:antraege")).toBe(false);
    // le MA : les siens entiers (a1 par nom, a2 par nom aux espaces doublés)
    const ma = nachId((await eigen(MA1, "state:antraege")).value);
    expect(ma.a1).toEqual(ANTRAEGE[0]);
    expect(ma.a2).toEqual(ANTRAEGE_JETZT[1]);
    // r35 (20261029180600, E2) : plus rien des autres — l'absence d'un collègue ne
    // se montre qu'au Sakra de son Block-Tag (r35-ma-nur-eigene-zeilen-pglite) ; ici, pas de plan.
    expect(Object.keys(ma).sort()).toEqual(["a1", "a2"]);
    for (const d of DISPO.filter((x) => !["master", "chefin"].includes(x))) {
      const v = nachId((await eigen(DU[d], "state:antraege")).value);
      expect(v.a4.detail, d).toBe("Reise");                                   // antraege.daten_lesen
      for (const k of ["a2", "a3"]) {
        expect(v[k].detail !== undefined, `${d} ${k} detail`).toBe(GESUND.includes(d));
        expect(v[k].fileId !== undefined, `${d} ${k} fileId`).toBe(GESUND.includes(d));
        // « krank » pour la santé et la paie (Lohnfortzahlung), « abwesend » pour les autres
        expect(v[k].typ, `${d} ${k} typ`).toBe(GESUND.includes(d) || BETRAG.includes(d) ? "krank" : "abwesend");
      }
      expect(v.a5.betrag !== undefined, `${d} betrag`).toBe(BETRAG.includes(d));
      expect(v.a5.erstellt, d).toBe("2026-10-01");
    }
  });

  it("③ A3 : antraege — le MA écrit le sien (trg_15), pas celui d'un autre ; la paie décide sans rien perdre", async () => {
    let p = await eigen(MA1, "state:antraege");
    p.value.push({ id: "a6", typ: "urlaub", name: "Anna Muster", von: "2027-01-04", bis: "2027-01-05", status: "eingereicht" });
    await schreibt(MA1, "state:antraege", p.value, p.version);
    let s = await voll("state:antraege");
    expect(s.map((a) => a.id)).toEqual(["a1", "a2", "a3", "a4", "a5", "a6"]);
    expect(s.slice(0, 5)).toEqual(ANTRAEGE_JETZT);
    p = await eigen(MA1, "state:antraege");
    // r35 : a3 (Bert) n'est plus dans sa vue ; l'écrire quand même, sous son id, est refusé.
    p.value.push({ ...ANTRAEGE_JETZT[2], von: "2026-01-01" });
    expect((await fehler(schreibt(MA1, "state:antraege", p.value, p.version)))?.code).toBe("42501");
    // Lohn (lohn.betraege_lesen, sans gesundheit) accorde l'Urlaub de Bert
    p = await eigen(DU.lohn, "state:antraege");
    p.value.find((a) => a.id === "a4").status = "abgelehnt";
    await schreibt(DU.lohn, "state:antraege", p.value, p.version);
    s = nachId(await voll("state:antraege"));
    expect(s.a4.status).toBe("abgelehnt");
    expect(s.a3).toEqual(ANTRAEGE_JETZT[2]);
    expect(s.a2).toEqual(ANTRAEGE_JETZT[1]);
    await setze("state:antraege", ANTRAEGE);
  });

  it("④ A3 : sonstige_antraege — le MA les siens et le Tausch qui le vise ; le Vorschuss € des autres à lohn.betraege_lesen", async () => {
    for (const d of DISPO) expect(await liest(DU[d], "state:sonstige_antraege"), d).toBe(BETRAG.includes(d));
    const ma = (await eigen(MA1, "state:sonstige_antraege")).value;
    expect(ma.antraege.map((a) => a.id)).toEqual(["s1", "s3"]);
    expect(ma.antraege[0].betrag).toBe(100);
    expect(ma.checkins.map((c) => c.id)).toEqual(["c1"]);
    for (const d of DISPO.filter((x) => !BETRAG.includes(x))) {
      const v = nachId((await eigen(DU[d], "state:sonstige_antraege")).value.antraege);
      expect(Object.keys(v), d).toEqual(["s1", "s2", "s3"]);
      for (const f of ["betrag", "abzugBetrag", "abzuege"]) expect(v.s2[f], `${d} ${f}`).toBeUndefined();
      expect(v.s3.zielMitarbeiterId, d).toBe("ma-1");
    }
    // le MA pointe : un checkin à lui passe, les autres restent
    const p = await eigen(MA1, "state:sonstige_antraege");
    p.value.checkins.push({ id: "c3", mitarbeiterId: "ma-1", am: "2026-10-27" });
    await schreibt(MA1, "state:sonstige_antraege", p.value, p.version);
    const s = await voll("state:sonstige_antraege");
    expect(s.checkins.map((c) => c.id)).toEqual(["c1", "c2", "c3"]);
    expect(s.antraege).toEqual(SONST.antraege);
    // l'Einsatzleitung (sans le droit) traite le Tausch : le Vorschuss € de Bert reste
    const v = await eigen(DU.einsatzleiter, "state:sonstige_antraege");
    v.value.antraege.find((a) => a.id === "s3").status = "abgelehnt";
    await schreibt(DU.einsatzleiter, "state:sonstige_antraege", v.value, v.version);
    const nach = (await voll("state:sonstige_antraege")).antraege;
    expect(nach[2].status).toBe("abgelehnt");
    expect(nach[1]).toEqual(SONST.antraege[1]);
    await setze("state:sonstige_antraege", SONST);
  });

  it("⑦ Vorschuss : seuls GF et Lohn décident (antraege.vorschuss_entscheiden, trg_17)", async () => {
    const entscheide = async (sub, id, status) => {
      const p = await eigen(sub, "state:sonstige_antraege");
      p.value.antraege.find((a) => a.id === id).status = status;
      return fehler(schreibt(sub, "state:sonstige_antraege", p.value, p.version));
    };
    expect((await entscheide(DU.teamleiter, "s2", "genehmigt"))?.code).toBe("42501");
    expect((await entscheide(DU.verwaltung, "s2", "abgelehnt"))?.code).toBe("42501");
    expect(await entscheide(DU.lohn, "s2", "genehmigt")).toBeNull();
    expect((await voll("state:sonstige_antraege")).antraege[1].status).toBe("genehmigt");
    // reprendre la décision : refusé au Teamleiter, permis à la GF ; la coupe (abgezogen) n'est pas une décision
    expect((await entscheide(DU.teamleiter, "s2", "pruefung"))?.code).toBe("42501");
    expect(await entscheide(DU.chefin, "s2", "pruefung")).toBeNull();
    await setze("state:sonstige_antraege", { ...SONST, antraege: SONST.antraege.map((a) => (a.id === "s2" ? { ...a, status: "genehmigt" } : a)) });
    const r = await q("select count(*)::int n from public.role_permissions where permission = 'antraege.vorschuss_entscheiden'");
    expect(r[0].n).toBe(3);
    await setze("state:sonstige_antraege", SONST);
  });

  it("⑤ dispoprofiles : pas de part pour le MA ; tel et geburtstag, le sien seul", async () => {
    for (const d of DISPO) expect(await liest(DU[d], "state:dispoprofiles"), d).toBe(["master", "chefin"].includes(d));
    expect(await eigen(MA1, "state:dispoprofiles")).toBeNull();
    expect((await fehler(schreibt(MA1, "state:dispoprofiles", {}, null)))?.code).toBe("42501");
    const tl = await eigen(DU.teamleiter, "state:dispoprofiles");
    // 03.11.2026 (20261103140100) : chaque entrée porte aussi l'id du compte (clé du canal de présence)
    expect(tl.value["teamleiter@w4m.test"]).toEqual({ ...PROFILE["teamleiter@w4m.test"], id: DU.teamleiter });
    expect(tl.value["lohn@w4m.test"]).toEqual({ email: "lohn@w4m.test", drole: "lohn", name: "Lars", id: DU.lohn });
    // KontoView : son tel change, celui des autres reste
    tl.value["teamleiter@w4m.test"].tel = "T-TL2";
    await schreibt(DU.teamleiter, "state:dispoprofiles", tl.value, tl.version);
    const s = await voll("state:dispoprofiles");
    expect(s["teamleiter@w4m.test"].tel).toBe("T-TL2");
    expect(s["lohn@w4m.test"]).toEqual({ ...PROFILE["lohn@w4m.test"], id: DU.lohn });
  });

  it("⑥ kv_tabellen_lesen juge par app_state_lesbar (les lignes armées le suivent)", async () => {
    const src = (await q(`select string_agg(pg_get_functiondef(p.oid), ' ') s from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = 'kv_tabellen_lesen'`))[0].s;
    expect(src).toMatch(/app_state_lesbar\(/);
  });
});
