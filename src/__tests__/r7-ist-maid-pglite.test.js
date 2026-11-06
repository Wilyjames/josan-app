// ============================================================
//  R7 · ist-maid (06.11.2026) — LA RÈGLE « SÛR », EN JS ET EN SQL, LES MÊMES COMPTES.
//
//  Un monde inventé où chaque motif apparaît (semaines empaquetées ET
//  dépliées). On exige :
//   ① r7Plan rend, motif par motif, les comptes attendus ;
//   ② la requête docs/IST-MAID/r7-comptage-ist-maid-sur.sql, jouée sur le
//     même monde dans PGlite, rend EXACTEMENT les mêmes comptes ;
//   ③ la requête n'est qu'une lecture (select/with, aucun mot d'écriture) et
//     ne rend que des comptes (deux colonnes : motif, anzahl) ;
//   ④ r7Anwenden ne pose maId que sur les cases sûres encore sans maId, et
//     ne touche rien d'autre.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { packWeek, emptyBlock } from "../lib/woche.js";
import { r7Plan, r7Anwenden, R7_MOTIFS } from "../lib/reparatur/r7IstMaId.js";
import { createHash } from "node:crypto";

//  Les empreintes de la règle : l'outil R7 (coord/ist-maid-r7) en porte une COPIE IDENTIQUE,
//  et son banc (reparatur-r7-ist-maid-pglite) exige les mêmes valeurs. Changer la règle ici
//  sans la recopier là-bas fait rougir l'un des deux bancs.
export const R7_REGEL_SHA256 = "2f138bd453119f439d859ce7b66e872e426cfb53b81903eb9038e8f83bbc8899";
export const IST_MAID_SHA256 = "53eec88be6429c5214f0fc7c6095ca1b03118d603ceed28212fccf578e744be7";
export const R7_SQL_SHA256 = "b9f2f31b36c89f77ec06daddd2a885d55d9eb200b1ed0b3e602367e3448ead8f";

const SQL = readFileSync(new URL("../../docs/IST-MAID/r7-comptage-ist-maid-sur.sql", import.meta.url), "utf8");

const T1 = "02.11-08.11.26";   // empaquetée
const T2 = "09.11-15.11.26";   // dépliée
const leer = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
const zelle = (z) => ({ funktion: "100 SI", auto: "", gemeldet: "", abgerechnet: "", maId: "", abMaId: "", ...z });
function woche(tag, personen) {
  const b = emptyBlock();
  b.titles[0] = "R7-PRÜFSTAND";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00" };
  b.pers = personen.map((z) => ({ perDay: Array(7).fill(null).map((_, d) => (d === 0 ? zelle(z) : { ...leer })) }));
  return { tag, monday: "2026-11-02T00:00:00.000Z", blocks: [b] };
}
const P = [
  { gemeldet: "Anna Erfunden", maId: "id-a" },                                     // 0 sicher
  { gemeldet: "Bert Erfunden", maId: "id-b", abgerechnet: "Carl Ersatz", abMaId: "id-c" }, // 1 sicher (abMaId)
  { gemeldet: "Dora Ohneid" },                                                     // 2 zelle_ohne_maid
  { gemeldet: "Emil Ohnefiche", maId: "id-e" },                                    // 3 fiche_fehlt
  { gemeldet: "Fritz Doppelt", maId: "id-f" },                                     // 4 fiche_doppelt
  { gemeldet: "Gina   ANDERS", maId: "id-g" },                                     // 5 fiche_name_weicht_ab
  { gemeldet: "Hana Erfunden", maId: "id-h" },                                     // 6 eintrag_name_weicht_ab
  { gemeldet: "  Ida   Leerzeichen ", maId: "id-i" },                              // 7 sicher (nom normalisé)
];
const W1 = packWeek(woche(T1, P));
const W2 = woche(T2, P.slice(0, 2));
const STAMM = { mitarbeiter: [
  { id: "id-a", name: "Anna Erfunden" }, { id: "id-b", name: "Bert Erfunden" }, { id: "id-c", name: "Carl Ersatz" },
  { id: "id-f", name: "Fritz Doppelt" }, { id: "id-f", name: "Fritz Doppelt" },
  { id: "id-g", name: "Gina Fiche" }, { id: "id-h", name: "Hana Erfunden" }, { id: "id-i", name: "ida leerzeichen" },
] };
const h = (extra = {}) => ({ von: "07:00", bis: "15:00", ts: "2026-11-02T15:00:00.000Z", ...extra });
const IST = {
  [`${T1}_0_0_0`]: h(), [`${T1}_0_0_1`]: h({ name: "Carl Ersatz" }), [`${T1}_0_0_2`]: h(),
  [`${T1}_0_0_3`]: h(), [`${T1}_0_0_4`]: h(), [`${T1}_0_0_5`]: h(),
  [`${T1}_0_0_6`]: h({ name: "Jemand Anderes" }), [`${T1}_0_0_7`]: h(),
  [`${T1}_0_0_9`]: h(),                                   // zelle_fehlt
  [`${T1}_0_0_0x`]: h(),                                  // schluessel_unlesbar
  [`${T2}_0_0_0`]: h(), [`${T2}_0_0_1`]: h({ maId: "id-c" }),   // sicher (dépliée), schon_maid
  [`16.11-22.11.26_0_0_0`]: h(),                          // woche_fehlt
  [`${T1}_0_1_0`]: "kaputt",                              // kein_objekt
};
const ERWARTET = { sicher: 4, schon_maid: 1, kein_objekt: 1, schluessel_unlesbar: 1, woche_fehlt: 1,
  zelle_fehlt: 1, zelle_ohne_maid: 1, fiche_fehlt: 1, fiche_doppelt: 1, fiche_name_weicht_ab: 1,
  eintrag_name_weicht_ab: 1 };

let db;
beforeAll(async () => {
  db = new PGlite();
  await db.exec("create table public.app_state (key text primary key, value text, version bigint default 1)");
  const rows = [["state:ist", IST], ["app:stammdaten", STAMM], [`plan:week:${T1}`, W1], [`plan:week:${T2}`, W2],
    ["plan:week:kaputt", { blocks: "nein" }]];
  for (const [k, v] of rows) await db.query("insert into public.app_state(key, value) values ($1, $2)", [k, JSON.stringify(v)]);
});
afterAll(async () => { await db.close(); });

describe("R7 ist-maid — la règle « sûr »", () => {
  it("① r7Plan : les comptes attendus, motif par motif", () => {
    const p = r7Plan({ ist: IST, wochen: { [T1]: W1, [T2]: W2 }, stammdaten: STAMM });
    expect(p.zaehler).toEqual(ERWARTET);
    expect(p.gesamt).toBe(Object.keys(IST).length);
    expect(p.sicher).toEqual([
      { key: `${T1}_0_0_0`, maId: "id-a" }, { key: `${T1}_0_0_1`, maId: "id-c" },
      { key: `${T1}_0_0_7`, maId: "id-i" }, { key: `${T2}_0_0_0`, maId: "id-a" }]);
    expect(Object.keys(ERWARTET).sort()).toEqual([...R7_MOTIFS].sort());
  });

  it("② la requête SQL rend EXACTEMENT les mêmes comptes", async () => {
    const r = await db.query(SQL);
    const sql = Object.fromEntries(r.rows.map((x) => [x.motif, x.anzahl]));
    const js = r7Plan({ ist: IST, wochen: { [T1]: W1, [T2]: W2 }, stammdaten: STAMM });
    const erwartet = { gesamt: js.gesamt };
    for (const [m, n] of Object.entries(js.zaehler)) if (n) erwartet[m] = n;
    expect(sql).toEqual(erwartet);
  });

  it("③ la requête est une lecture, et ne rend que des comptes", async () => {
    const code = SQL.replace(/--.*$/gm, "");
    expect(code.trim()).toMatch(/^with\b/i);
    expect(code).not.toMatch(/\b(insert|update|delete|merge|truncate|alter|create|drop|grant|revoke|copy|call|do)\b/i);
    expect(code).not.toMatch(/\bset_config\b|\bpublic\.\w+\s*\(/i);
    const r = await db.query(SQL);
    expect(r.fields.map((f) => f.name)).toEqual(["motif", "anzahl"]);
  });

  it("④ r7Anwenden : maId posé sur les cases sûres seulement, rien d'autre ne bouge", () => {
    const p = r7Plan({ ist: IST, wochen: { [T1]: W1, [T2]: W2 }, stammdaten: STAMM });
    const { ist, gesetzt } = r7Anwenden(IST, p.sicher);
    expect(gesetzt).toBe(4);
    for (const k of Object.keys(IST)) {
      const s = p.sicher.find((x) => x.key === k);
      if (s) expect(ist[k]).toEqual({ ...IST[k], maId: s.maId });
      else expect(ist[k]).toBe(IST[k]);
    }
    // rejoué sur la carte réparée : plus rien de sûr, rien de posé
    const p2 = r7Plan({ ist, wochen: { [T1]: W1, [T2]: W2 }, stammdaten: STAMM });
    expect(p2.zaehler.sicher).toBe(0);
    expect(r7Anwenden(ist, p.sicher).gesetzt).toBe(0);
  });
  it("⑤ identité : la règle, son module et la requête ont les empreintes que l'outil R7 exige", () => {
    const h = (p) => createHash("sha256").update(readFileSync(new URL(p, import.meta.url))).digest("hex");
    expect(h("../lib/reparatur/r7IstMaId.js")).toBe(R7_REGEL_SHA256);
    expect(h("../modules/zeitbefund/istMaId.js")).toBe(IST_MAID_SHA256);
    expect(h("../../docs/IST-MAID/r7-comptage-ist-maid-sur.sql")).toBe(R7_SQL_SHA256);
  });
});
