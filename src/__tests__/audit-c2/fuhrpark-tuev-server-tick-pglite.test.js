// ============================================================
//  AUDIT A2 (30.11.2026) — TÜV : le tick serveur fuhrpark_glocken_ticken()
//  (migration 20261130020000_fuhrpark_tuev_server_tick.sql), PGlite, toutes les migrations.
//  DONNÉES INVENTÉES (flotte, comptes, ids).
//   ① PARITÉ : pour la même flotte et la même heure, le serveur (_fz_tuev_soll) rend EXACTEMENT ce que
//     rend le vrai FuhrparkWaechter (effet exécuté) pour les paliers 30 / 7 / 0 / abgelaufen : ids,
//     destinataires, titres, textes, ziel ; « hoch » devient « wichtig » (glocke_senden)
//   ② une cloche à chaque palier (J-30, J-7, J, J+1), chez chaque profil, `an` renseigné ; le palier 60,
//     un stillgelegt, un TÜV sans date : rien
//   ③ rejouer le tick ne crée aucun doublon (0 ligne)
//   ④ après un retrait à tort (palier 7 le 27.11), le palier suivant (0 le 30.11, abgelaufen le 01.12)
//     naît quand même ; la ligne retirée, elle, ne ressuscite pas
//   ⑤ la porte du matin (06:00 Berlin, été comme hiver) ; waechter_uhr.aktiv = false → rien
//   ⑥ C4 : la Leitung se tait au palier 30 seulement
//   ⑦ fz_bedarf : une semaine entièrement passée est retirée (sans DELETE), la semaine en cours reste ;
//     la migration le fait une fois en se posant
//   ⑧ personne n'exécute ces fonctions
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

// Le vrai Wächter, effet exécuté (modèle rev-9-tuev-glocke-datum)
const Z = vi.hoisted(() => ({ query: null, sendeAlle: null }));
vi.mock("react", async (orig) => ({ ...(await orig()),
  useEffect: (f) => { f(); }, useMemo: (f) => f(), useRef: (v) => ({ current: v }),
  useState: (i) => [typeof i === "function" ? i() : i, () => {}],
}));
vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: () => Z.query }));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { raeumeAuf: vi.fn(async () => {}), sendeAlle: (...a) => Z.sendeAlle(...a) },
}));

const MIG = "20261130020000_fuhrpark_tuev_server_tick.sql";
const J = "2026-11-30T05:00:00.000Z";            // 06:00 à Berlin (hiver)
const FP = "00000000-0000-4000-8000-0000000a2f01", CH = "00000000-0000-4000-8000-0000000a2f02",
  M1 = "00000000-0000-4000-8000-0000000a2f03", M2 = "00000000-0000-4000-8000-0000000a2f04";
const FLOTTE = {
  fahrzeuge: [
    { id: "fz30", kennzeichen: "XX-A 30", name: "Kombi", status: "verfuegbar", tuevBis: "2026-12-30" },   // J-30
    { id: "fz7", kennzeichen: "XX-A 7", status: "verfuegbar", tuevBis: "2026-12-07" },                    // J-7
    { id: "fz0", kennzeichen: "XX-A 0", name: "Bus", status: "verfuegbar", tuevBis: "2026-11-30" },       // J
    { id: "fz1", kennzeichen: "XX-A 1", status: "verfuegbar", tuevBis: "2026-11-29", mitarbeiterId: "m-2" }, // J+1 : expiré
    { id: "fz60", kennzeichen: "XX-A 60", status: "verfuegbar", tuevBis: "2027-01-19" },                  // 50 j : navigateur seul
    { id: "fzst", kennzeichen: "XX-A ST", status: "stillgelegt", tuevBis: "2026-11-30" },
    { id: "fzohne", kennzeichen: "XX-A NO", status: "verfuegbar" },
  ],
  protokolle: [
    { id: "p1", fahrzeugId: "fz0", art: "uebernahme", maId: "m-1" },
    { id: "p2", fahrzeugId: "fz7", art: "uebernahme", maId: "m-1" },
    { id: "p3", fahrzeugId: "fz7", art: "rueckgabe", maId: "m-1" },                 // rendu : plus de conducteur
    { id: "p4", fahrzeugId: "fz30", art: "uebernahme", maId: "m-2", widerrufen: true },   // révoqué : ignoré
  ],
  zuordnungen: [],
};
const PRIO = { kritisch: "kritisch", hoch: "wichtig", normal: "info" };

let db, W;   // W : le vrai FuhrparkWaechter, importé une fois en beforeAll (hors horloge tenue)
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const ticken = async (jetzt = J, morgens = false) => (await eins("select public.fuhrpark_glocken_ticken($1::timestamptz, $2) r", [jetzt, morgens])).r;
const tuev = () => q("select empfaenger_id, an, quelle_id, prioritaet::text p, titel, text, ziel, zurueckgezogen_am from public.notifications where typ = 'fz_tuev' order by quelle_id, empfaenger_id");
const fahrzeugeSetzen = (s) => q("insert into public.app_state (key, value, version) values ('state:fuhrpark', $1, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [JSON.stringify(s)]);
const bedarf = (montag, an, emp) => q(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id)
  values ($1, $2, 'fz_bedarf', 'info', 'Fahrzeug benötigt', 'x', '{"view":"fzzuord"}', $3)`, [emp, an, `fz-bedarf:${montag}:m-9:${montag}_${montag}:${an}`]);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const alle = migrationsListe();
  expect(alle).toContain(MIG);
  for (const f of alle) if (f < MIG) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'fp@a2.test'), ($2, 'ch@a2.test'), ($3, 'm1@a2.test'), ($4, 'm2@a2.test')", [FP, CH, M1, M2]);
  await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'fp@a2.test', 'disposition', 'fuhrpark', 'Fuhr Park', true), ($2, 'ch@a2.test', 'disposition', 'chefin', 'Lei Tung', true)", [FP, CH]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values ($1, 'm1@a2.test', 'mitarbeiter', 'm-1', 'Ma Eins', true), ($2, 'm2@a2.test', 'mitarbeiter', 'm-2', 'Ma Zwei', true)", [M1, M2]);
  // ⑦ avant la pose : des fz_bedarf périmées (semaines du 16.11 et du 23.11) et une de la semaine en cours
  await q("select set_config('josan.intern', 'on', false)");
  await bedarf("2026-11-16", "dispo:fuhrpark", FP); await bedarf("2026-11-16", "dispo:chefin", CH);
  await bedarf("2026-11-23", "dispo:fuhrpark", FP);
  await bedarf("2026-11-30", "dispo:fuhrpark", FP);
  await q("select set_config('josan.intern', '', false)");
  await spielen(db, MIG);
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  await fahrzeugeSetzen(FLOTTE);
  W = (await import("../../modules/fuhrpark/components/FuhrparkWaechter.jsx")).default;
}, 600_000);
afterAll(async () => { vi.useRealTimers(); if (db) await db.close(); });

describe("Audit A2 · TÜV — le tick serveur", () => {
  it("⑦a la pose retire les fz_bedarf d'une semaine entièrement passée, sans DELETE ; la semaine en cours reste", async () => {
    const r = await q("select split_part(quelle_id, ':', 2) montag, zurueckgezogen_am is not null weg from public.notifications where typ = 'fz_bedarf' order by 1, quelle_id");
    expect(r.length).toBe(4);
    // la pose tourne à l'heure réelle : au-delà du 06.12.2026 la semaine du 30.11 est passée aussi
    const heute = new Date().toISOString().slice(0, 10);
    for (const x of r) expect(x.weg, x.montag).toBe(x.montag !== "2026-11-30" || heute > "2026-12-06");
  });

  it("① PARITÉ : le serveur rend ce que rend le vrai FuhrparkWaechter (30 / 7 / 0 / abgelaufen)", async () => {
    vi.useFakeTimers({ now: new Date(J), toFake: ["Date"] });
    try {
      Z.sendeAlle = vi.fn(async () => {});
      Z.query = { isLoading: false, isSuccess: true, data: { ...FLOTTE, fahrzeuge: FLOTTE.fahrzeuge.map((f) => ({ ...f })) } };
      W();
      for (let i = 0; i < 4; i++) await Promise.resolve();
    } finally { vi.useRealTimers(); }
    await new Promise((r) => setTimeout(r, 0));
    const lot = Z.sendeAlle.mock.calls.flatMap((c) => c[0]);
    expect(lot.some((n) => n.id.startsWith("fz-tuev:fz60:2027-01-19:60:")), "le palier 60 reste au navigateur").toBe(true);
    const client = lot.filter((n) => !n.id.includes(":60:"))
      .map((n) => ({ an: n.an, quelle: n.id, prio: PRIO[n.prioritaet], titel: n.titel, text: n.text, ziel: n.ziel }))
      .sort((a, b) => a.quelle.localeCompare(b.quelle));
    const server = (await q("select o_an an, o_quelle quelle, o_prio prio, o_titel titel, o_text text, o_ziel ziel from public._fz_tuev_soll($1::jsonb, $2::timestamptz, false) order by o_quelle", [JSON.stringify(FLOTTE), J]));
    expect(server).toEqual(client);
    expect(server.map((x) => x.quelle)).toEqual([
      "fz-tuev:fz0:2026-11-30:0:dispo:chefin", "fz-tuev:fz0:2026-11-30:0:dispo:fuhrpark", "fz-tuev:fz0:2026-11-30:0:ma:m-1",
      "fz-tuev:fz1:2026-11-29:abgelaufen:dispo:chefin", "fz-tuev:fz1:2026-11-29:abgelaufen:dispo:fuhrpark", "fz-tuev:fz1:2026-11-29:abgelaufen:ma:m-2",
      "fz-tuev:fz30:2026-12-30:30:dispo:chefin", "fz-tuev:fz30:2026-12-30:30:dispo:fuhrpark",
      "fz-tuev:fz7:2026-12-07:7:dispo:chefin", "fz-tuev:fz7:2026-12-07:7:dispo:fuhrpark"]);
    const heute = server.find((x) => x.quelle === "fz-tuev:fz0:2026-11-30:0:dispo:fuhrpark");
    expect(heute).toMatchObject({ prio: "kritisch", titel: "TÜV läuft HEUTE ab", text: "XX-A 0 · Bus — TÜV läuft HEUTE ab (30.11.2026)." });
   }, 120_000);

  it("② une cloche à chaque palier, chez chaque profil, avec son adresse ; ③ rejouer ne crée aucun doublon", async () => {
    const r1 = await ticken();
    expect(r1).toMatchObject({ lauf: "gelaufen", tuev_soll: 10, tuev_gesetzt: 10, tuev_ohne_empfaenger: 0 });
    const g = await tuev();
    expect(g.length).toBe(10);
    for (const x of g) { expect(x.an, x.quelle_id).toBeTruthy(); expect(x.quelle_id.endsWith(":" + x.an)).toBe(true); expect(x.zurueckgezogen_am).toBeNull(); }
    const paliers = [...new Set(g.map((x) => x.quelle_id.split(":")[3]))].sort();
    expect(paliers).toEqual(["0", "30", "7", "abgelaufen"]);
    expect(g.filter((x) => x.an === "ma:m-1").map((x) => x.empfaenger_id)).toEqual([M1]);
    expect(g.filter((x) => x.an === "ma:m-2").map((x) => x.empfaenger_id)).toEqual([M2]);
    expect(g.find((x) => x.quelle_id === "fz-tuev:fz0:2026-11-30:0:ma:m-1").ziel).toEqual({ tab: "profil" });
    // ③
    const r2 = await ticken();
    expect(r2).toMatchObject({ tuev_soll: 10, tuev_gesetzt: 0 });
    expect((await tuev()).length).toBe(10);
  });

  it("③b le tick ne réécrit pas une cloche du navigateur (lue, autre texte) : on conflict do nothing", async () => {
    await q("select set_config('josan.intern', 'on', false)");
    await q("update public.notifications set gelesen_am = now(), text = 'vom Browser' where quelle_id = 'fz-tuev:fz7:2026-12-07:7:dispo:fuhrpark'");
    await q("select set_config('josan.intern', '', false)");
    await ticken();
    const x = await eins("select gelesen_am, text from public.notifications where quelle_id = 'fz-tuev:fz7:2026-12-07:7:dispo:fuhrpark'");
    expect(x.gelesen_am).not.toBeNull();
    expect(x.text).toBe("vom Browser");
  });

  it("④ après un retrait à tort du palier 7, le palier 0 puis « abgelaufen » naissent quand même ; le retiré ne ressuscite pas", async () => {
    const W = "fz-tuev:w1";
    await fahrzeugeSetzen({ ...FLOTTE, fahrzeuge: [...FLOTTE.fahrzeuge, { id: "w1", kennzeichen: "XX-W 1", status: "verfuegbar", tuevBis: "2026-12-02" }] });
    // 27.11 : palier 7 posé, puis retiré à tort (lecture tombée)
    await ticken("2026-11-27T05:00:00.000Z");
    expect((await tuev()).filter((x) => x.quelle_id.startsWith(W + ":2026-12-02:7:")).length).toBe(2);
    await q("select set_config('josan.intern', 'on', false)");
    await q("update public.notifications set zurueckgezogen_am = now() where quelle_id like $1", [W + ":%"]);
    await q("select set_config('josan.intern', '', false)");
    // le lendemain, même palier : il reste retiré (garde 1064 respectée)
    await ticken("2026-11-28T05:00:00.000Z");
    expect((await tuev()).filter((x) => x.quelle_id.startsWith(W + ":") && !x.zurueckgezogen_am).length).toBe(0);
    // J (02.12) : le palier 0 naît
    await ticken("2026-12-02T05:00:00.000Z");
    const j = (await tuev()).filter((x) => x.quelle_id.startsWith(W + ":2026-12-02:0:"));
    expect(j.map((x) => x.an).sort()).toEqual(["dispo:chefin", "dispo:fuhrpark"]);
    for (const x of j) { expect(x.zurueckgezogen_am).toBeNull(); expect(x.titel).toBe("TÜV läuft HEUTE ab"); expect(x.p).toBe("kritisch"); }
    // on retire aussi le palier 0 à tort : J+1, « abgelaufen » naît
    await q("select set_config('josan.intern', 'on', false)");
    await q("update public.notifications set zurueckgezogen_am = now() where quelle_id like $1", [W + ":2026-12-02:0:%"]);
    await q("select set_config('josan.intern', '', false)");
    await ticken("2026-12-03T05:00:00.000Z");
    const ab = (await tuev()).filter((x) => x.quelle_id.startsWith(W + ":2026-12-02:abgelaufen:"));
    expect(ab.length).toBe(2);
    for (const x of ab) expect(x.zurueckgezogen_am).toBeNull();
    expect((await tuev()).filter((x) => x.quelle_id.startsWith(W + ":2026-12-02:7:") && !x.zurueckgezogen_am).length).toBe(0);
    await fahrzeugeSetzen(FLOTTE);
  });

  it("⑤ la porte du matin : 06:xx Berlin seulement (hiver 05:00Z, été 04:00Z) ; waechter_uhr aus → rien", async () => {
    expect((await ticken("2026-11-30T04:00:00.000Z", true)).lauf).toBe("nicht_jetzt");   // 05:00 Berlin
    expect((await ticken("2026-11-30T05:00:00.000Z", true)).lauf).toBe("gelaufen");      // 06:00 Berlin
    expect((await ticken("2026-11-30T06:00:00.000Z", true)).lauf).toBe("nicht_jetzt");   // 07:00 Berlin
    expect((await ticken("2027-07-01T04:00:00.000Z", true)).lauf).toBe("gelaufen");      // 06:00 Berlin (été)
    expect((await ticken("2027-07-01T05:00:00.000Z", true)).lauf).toBe("nicht_jetzt");
    const vor = (await tuev()).length;
    await q("update public.waechter_uhr set aktiv = false where id = 1");
    expect((await ticken("2026-12-20T05:00:00.000Z")).lauf).toBe("aus");
    expect((await tuev()).length).toBe(vor);
    await q("update public.waechter_uhr set aktiv = true where id = 1");
    const src = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8");
    expect(src).toMatch(/cron\.schedule\('fuhrpark-glocken', '0 4,5 \* \* \*',\s*\$job\$ select public\.fuhrpark_glocken_ticken\(now\(\), true\) \$job\$\)/);
  });

  it("⑥ C4 : la Leitung se tait au palier 30 seulement (jamais à 7, à 0, ni expiré)", async () => {
    const r = await q("select o_quelle from public._fz_tuev_soll($1::jsonb, $2::timestamptz, true) where o_an = 'dispo:chefin' order by 1", [JSON.stringify(FLOTTE), J]);
    expect(r.map((x) => x.o_quelle.split(":")[1])).toEqual(["fz0", "fz1", "fz7"]);
    // le monde du banc n'a pas le repos allumé : la Leitung reçoit
    expect((await eins("select public._fz_tuev_leitung_ruht($1::timestamptz) r", [J])).r).toBe(false);
  });

  it("⑦b le tick retire aussi les fz_bedarf d'une semaine passée (jamais de DELETE)", async () => {
    await q("select set_config('josan.intern', 'on', false)");
    await bedarf("2026-12-07", "dispo:chefin", CH);
    await q("select set_config('josan.intern', '', false)");
    const n0 = (await eins("select count(*)::int n from public.notifications where typ = 'fz_bedarf'")).n;
    const r = await ticken("2026-12-14T05:00:00.000Z");
    expect(r.bedarf_zurueckgezogen).toBeGreaterThanOrEqual(1);
    expect((await eins("select count(*)::int n from public.notifications where typ = 'fz_bedarf'")).n).toBe(n0);
    expect((await eins("select count(*)::int n from public.notifications where typ = 'fz_bedarf' and zurueckgezogen_am is null")).n).toBe(0);
    // une semaine encore en cours ne bouge pas
    await q("select set_config('josan.intern', 'on', false)");
    await bedarf("2026-12-14", "dispo:fuhrpark", FP);
    await q("select set_config('josan.intern', '', false)");
    expect((await ticken("2026-12-20T05:00:00.000Z")).bedarf_zurueckgezogen).toBe(0);
  });

  it("⑧ personne n'exécute le tick ni la règle", async () => {
    for (const f of ["public.fuhrpark_glocken_ticken(timestamptz, boolean)", "public._fz_tuev_soll(jsonb, timestamptz, boolean)", "public._fz_tuev_leitung_ruht(timestamptz)"])
      for (const r of ["anon", "authenticated", "service_role"])
        expect((await eins(`select has_function_privilege('${r}', '${f}', 'execute') d`)).d, `${r} ${f}`).toBe(false);
  });
});
