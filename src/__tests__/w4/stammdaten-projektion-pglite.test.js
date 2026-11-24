// ============================================================
//  W4 · 27.10.2026 — app:stammdaten SANS PIN NI PART PERSONNELLE DES AUTRES.
//
//  Joue les migrations jusqu'à 20261027040750 (exclue), MESURE le rouge
//  d'avant (le Mitarbeiter lisait PIN, anniversaires et contacts d'urgence de
//  tous), puis joue 040750 et 040760. Par la porte REST (rôle authenticated) :
//   ① master, chefin (config.write) lisent la ligne entière ;
//   ② chaque profil Dispo : sans dispoPin, rollen, pin ; la part personnelle
//     des autres selon ses droits nommés ; tel et email restent pour tous ;
//   ③ le Mitarbeiter : SA fiche entière (sans PIN), les autres sans part
//     personnelle ni adresse — tel et email des collègues restent ;
//   ④ les écritures entières (MA par trg_15, Verwaltung, Einsatzleitung)
//     reprennent du serveur ce qu'elles ne voient pas ; un PIN ne se pose pas
//     sans config.write ; stammdaten_fichen_lesen ne rend le PIN qu'à lui.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

const ERSTE = "20261027040750";
const KEY = "app:stammdaten";
const U = (n) => `00000000-0000-4000-8000-0000000b8${String(n).padStart(3, "0")}`;
const MA1 = U(1);
const DISPO = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "qm"];
const DU = Object.fromEntries(DISPO.map((d, i) => [d, U(100 + i)]));
const VOLL = ["master", "chefin"];
const PERSONAL = ["master", "chefin", "teamleiter", "verwaltung"];               // personal.select | mitarbeiter.write
const LOHNTEIL = [...PERSONAL, "lohn"];                                          // + lohn.betraege_lesen

const FICHE = (id, name, extra = {}) => ({ id, name, tel: "T-" + id, email: id + "@w4s.test", start: "Weg " + id,
  geo: { lat: 1 }, pin: "P-" + id, setupOk: true, funktionen: ["sakra"], geburtstag: "1990-01-01", notfallName: "N-" + id,
  notfallTel: "NT-" + id, ausweisNr: "A-" + id, steuerklasse: "1", vertrag: "voll", urlaubTage: 28, personalnr: "PN-" + id, ...extra });
const WERT = { dispoPin: "DP", rollen: { teamleiter: "RP" }, chefTel: "C", urlaubTage: 26,
  mitarbeiter: [FICHE("ma-1", "Anna Muster"), FICHE("ma-2", "Bert Beispiel")] };
const PERS = ["geburtstag", "notfallName", "notfallTel", "ausweisNr"];
const LOHNF = ["steuerklasse", "urlaubTage"];
// HOTFIX 24.11 (20261124130000) : la Vertragsart (`vertrag`, un type, aucun montant) se lit aussi avec plan.anlegen —
// l'Einsatzleiter planifie « nach Vertrag » et lisait « kein Vertrag ». steuerklasse et urlaubTage ne bougent pas.
const VERTRAG_LESER = [...LOHNTEIL, "einsatzleiter"];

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
const liest = (sub) => als(sub, async () => (await q("select key from public.app_state where key = $1", [KEY])).length === 1);
const eigen = (sub) => als(sub, async () => {
  const r = (await q("select public.app_state_eigen_lesen($1) r", [KEY]))[0].r;
  return r ? { value: JSON.parse(r.value), version: Number(r.version) } : null;
});
const schreibt = (sub, wert, version) => als(sub, () =>
  q("select public.app_state_eigen_schreiben($1, $2, $3) r", [KEY, JSON.stringify(wert), version]));
const voll = async () => JSON.parse((await q("select value from public.app_state where key = $1", [KEY]))[0].value);
const setze = (v) => q("update public.app_state set value = $1 where key = $2", [JSON.stringify(v), KEY]);

const vorher = {};
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const dateien = migrationsListe();
  for (const f of dateien.filter((x) => x < ERSTE)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1'), ('Bert Beispiel', 'ma-2')");
  await q("insert into auth.users (id, email) values ($1, 'ma-1@w4s.test')", [MA1]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma-1@w4s.test', 'mitarbeiter', 'ma-1', 'Anna Muster')", [MA1]);
  for (const d of DISPO) {
    await q("insert into auth.users (id, email) values ($1, $2)", [DU[d], d + "@w4s.test"]);
    await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [DU[d], d + "@w4s.test", d]);
  }
  await q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
           on conflict (key) do update set value = excluded.value, version = 1`, [KEY, JSON.stringify(WERT)]);
  vorher.maLiest = await liest(MA1);
  vorher.kraftstoffLiest = await liest(DU.kraftstoff);
  for (const f of dateien.filter((x) => x >= ERSTE)) await spielen(db, f);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("W4 · app:stammdaten projetée", () => {
  it("le rouge d'avant : le Mitarbeiter et tout profil lisaient le blob entier (PIN compris)", () => {
    expect(vorher).toEqual({ maLiest: true, kraftstoffLiest: true });
  });

  it("① master, chefin lisent la ligne entière ; les autres ne la voient plus", async () => {
    for (const d of DISPO) expect(await liest(DU[d]), d).toBe(VOLL.includes(d));
    expect(await liest(MA1)).toBe(false);
  });

  it("② chaque profil Dispo : sans PIN ; la part personnelle des autres selon ses droits ; tel, email, start, personalnr pour la Dispo", async () => {
    for (const d of DISPO.filter((x) => !VOLL.includes(x))) {
      const v = (await eigen(DU[d])).value;
      expect(v.dispoPin, d).toBeUndefined();
      expect(v.rollen, d).toBeUndefined();
      expect(v.chefTel, d).toBe("C");
      for (const m of v.mitarbeiter) {
        expect(m.pin, d).toBeUndefined();
        expect(m, d).toMatchObject({ tel: "T-" + m.id, email: m.id + "@w4s.test", start: "Weg " + m.id, personalnr: "PN-" + m.id,
          setupOk: true, funktionen: ["sakra"] });
        for (const f of PERS) expect(m[f] !== undefined, `${d} ${f}`).toBe(PERSONAL.includes(d));
        for (const f of LOHNF) expect(m[f] !== undefined, `${d} ${f}`).toBe(LOHNTEIL.includes(d));
        expect(m.vertrag !== undefined, `${d} vertrag`).toBe(VERTRAG_LESER.includes(d));
      }
    }
  });

  it("③ le Mitarbeiter : sa fiche entière sans PIN ; des autres (r35 : hors de ses Schichten) id et nom seulement", async () => {
    const v = (await eigen(MA1)).value;
    expect(v.dispoPin).toBeUndefined();
    const [ich, bert] = v.mitarbeiter;
    const ohnePin = FICHE("ma-1", "Anna Muster");
    delete ohnePin.pin;
    expect(ich).toEqual(ohnePin);
    // r35 (20261029180600, E8) : tel et fonctions seulement pour les collègues de ses
    // Schichten (banc r35-ma-nur-eigene-zeilen-pglite) ; ici pas de plan → {id, name}.
    expect(bert).toEqual({ id: "ma-2", name: "Bert Beispiel" });
    expect(v.chefTel).toBe("C");
  });

  it("④ les écritures entières reprennent ce qu'elles ne voient pas ; un PIN ne se pose pas sans config.write", async () => {
    // MA (updMe) : son tel, par la RPC, à travers trg_15
    let p = await eigen(MA1);
    p.value.mitarbeiter[0].tel = "T-neu";
    await schreibt(MA1, p.value, p.version);
    let s = await voll();
    expect(s.mitarbeiter[0]).toMatchObject({ tel: "T-neu", pin: "P-ma-1" });
    expect(s.mitarbeiter[1]).toEqual(FICHE("ma-2", "Bert Beispiel"));
    expect(s.dispoPin).toBe("DP");
    expect(s.rollen).toEqual({ teamleiter: "RP" });
    // le MA ne touche pas un collègue
    p = await eigen(MA1);
    p.value.mitarbeiter[1].name = "X";
    expect((await fehler(schreibt(MA1, p.value, p.version)))?.code).toBe("42501");
    // Einsatzleitung (porte plan) : le tel d'une fiche ; la part personnelle reste.
    // 27.10.2026 (R3.2, E1) : les fonctions → funktionen.write, l'Einsatzleitung ne les écrit plus.
    p = await eigen(DU.einsatzleiter);
    p.value.mitarbeiter[1].funktionen = ["sakra", "bahnerder"];
    expect((await fehler(schreibt(DU.einsatzleiter, p.value, p.version)))?.code).toBe("42501");
    p = await eigen(DU.einsatzleiter);
    p.value.mitarbeiter[1].tel = "T-neu2";
    await schreibt(DU.einsatzleiter, p.value, p.version);
    // un PIN inventé ne se pose pas (refusé ou repris du serveur, selon trg_17)
    p = await eigen(DU.einsatzleiter);
    p.value.mitarbeiter[1].pin = "erfunden";
    const e = await fehler(schreibt(DU.einsatzleiter, p.value, p.version));
    if (e) expect(e.code).toBe("42501");
    s = await voll();
    expect(s.mitarbeiter[1]).toEqual({ ...FICHE("ma-2", "Bert Beispiel"), tel: "T-neu2" });
    // Verwaltung : une fiche neuve avec PIN — le PIN ne passe pas, la fiche passe
    p = await eigen(DU.verwaltung);
    const neu = { id: "ma-3", name: "Cem Neu", tel: "T-3", geburtstag: "2000-02-02" };
    p.value.mitarbeiter.push({ ...neu, pin: "P-3" });
    if (await fehler(schreibt(DU.verwaltung, p.value, p.version))) {
      p = await eigen(DU.verwaltung);
      p.value.mitarbeiter.push(neu);
      await schreibt(DU.verwaltung, p.value, p.version);
    }
    s = await voll();
    expect(s.mitarbeiter[2]).toEqual({ id: "ma-3", name: "Cem Neu", tel: "T-3", geburtstag: "2000-02-02" });
    expect(s.dispoPin).toBe("DP");
    // version périmée → collision ; un profil sans porte d'écriture → refus
    expect((await fehler(schreibt(DU.verwaltung, p.value, p.version)))?.code).toBe("PT409");
    // 27.10.2026 (R3.2, 020700) : kraftstoff tient le groupe `oeffnet` kraftstoff (E1) —
    // sa porte s'ouvre comme app_state_schreibbar ; le Statistiker n'en a aucune.
    const k = await eigen(DU.kraftstoff);
    expect(await fehler(schreibt(DU.kraftstoff, k.value, k.version))).toBeNull();
    const st = await eigen(DU.statistiker);
    expect((await fehler(schreibt(DU.statistiker, st.value, st.version)))?.code).toBe("42501");
    await setze(WERT);
  });

  it("⑤ mode tables : stammdaten_fichen_lesen rend la fiche à mitarbeiter.write, le PIN à config.write seul", async () => {
    await q("update public.mitarbeiter set pin = '9999' where source_key = 'ma-1'");
    const pin = (sub) => als(sub, async () =>
      ((await q("select public.stammdaten_fichen_lesen(array['ma-1']) r"))[0].r || [])[0]?.pin ?? null);
    expect(await pin(DU.master)).toBe("9999");
    expect(await pin(DU.teamleiter)).toBeNull();
    expect(await pin(DU.verwaltung)).toBeNull();
  });
});
