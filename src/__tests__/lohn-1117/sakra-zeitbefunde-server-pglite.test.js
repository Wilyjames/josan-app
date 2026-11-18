// ============================================================
//  LOHN 18.11.2026 — HOTFIX M6 : les détails de décompte de state:zeitbefunde ne partent plus vers un compte sans
//  zeitbefund.select (le Mitarbeiter = la vue Sakra). Migration 20261118150000, clé lohn:sakra_zeitbefunde_server_1118 (AUS).
//  Deux mondes : SANS la migration (= la prod d'aujourd'hui) et AVEC. Droits de prod, 16 comptes. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { basisAufbauen, als, DROLES } from "../droits-fuites/_basis.js";
import { emptyBlock, packWeek } from "../../lib/woche.js";
import { letzteAbrechnung, abrechnungVon } from "../../modules/zeitbefund/abrechnung.js";

const MIG = "20261118150000_lohn_sakra_zeitbefunde_server.sql";
const SCHALTER = "lohn:sakra_zeitbefunde_server_1118";
const ROLLEN = [...DROLES, "ma"];
const TAG = "16.11-22.11.26";
const ORT = { weekTag: TAG, bi: 0, d: 0 };
const KOLLEGE = `s:s0|p:Bert Beispiel`, EIGEN = `s:s0|p:Anna Arndt`;
const GEHEIM = ["kategorie", "text", "beleg", "akteur", "ts", "version", "mindestGrund"];
const KORR = { id: "k1", art: "abrechnung", feld: "abrechnung", kategorie: "verspaetung", text: "Freitext erfunden", beleg: { id: "beleg-1" },
  akteur: "Lohn (erfunden)", rolle: "lohn", ts: "2026-11-16T10:00:00Z", version: 2, mindestGrund: "Minimum erfunden",
  minuten: 465, vorschlagMinuten: 480, abweichungMinuten: -15, satzCentProStunde: 1500, abweichungCent: -375, clientRequestId: "r1",
  nachtrag: { grund: "Nachtrag erfunden", von: "Lohn (erfunden)", ts: "2026-11-16T12:00:00Z", monat: "2026-11" },
  gesehen: { von: "Chefin (erfunden)", rolle: "chefin", ts: "2026-11-16T11:00:00Z", kommentar: "Kommentar erfunden" },
  gesehenVon: { chefin: { von: "Chefin (erfunden)", rolle: "chefin", ts: "2026-11-16T11:00:00Z", kommentar: "Kommentar erfunden" } },
  zurueckgenommen: null };
const WERT = {
  [KOLLEGE]: { sid: "s0", tag: "2026-11-16", person: { name: "Bert Beispiel", maId: "bert-b" }, ort: ORT, korrekturen: [KORR] },
  [EIGEN]: { sid: "s0", tag: "2026-11-16", person: { name: "Anna Arndt", maId: "anna-a" }, ort: ORT, korrekturen: [] },
};
function woche() {
  const b = emptyBlock();
  b.titles[0] = "BANK-SAKRA";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00" };
  b.pers = ["Anna Arndt", "Bert Beispiel"].map((n, i) => ({ perDay: Array(7).fill(null).map((_, d) => (d === 0
    ? { funktion: "100 SI", gemeldet: n, maId: i ? "bert-b" : "anna-a", abgerechnet: "", auto: "" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }));
  return { tag: TAG, monday: new Date(2026, 10, 16).toISOString(), blocks: [b] };
}

let alt, neu;
async function decor(db) {
  await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1)", ["plan:week:" + TAG, JSON.stringify(packWeek(woche()))]);
  await db.query("insert into public.app_state (key, value, version) values ('state:zeitbefunde', $1, 1)", [JSON.stringify(WERT)]);
}
const schalter = (db, an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"${SCHALTER}": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${SCHALTER}": "an"}'::jsonb`
  : `update public.app_config set value = value - '${SCHALTER}' where key = 'read_from'`);
const lesen = (db, wer) => als(db, wer, async () => {
  const t = (await db.query("select public.app_state_eigen_lesen('state:zeitbefunde') v")).rows[0].v;
  return t ? JSON.parse(t.value) : null;
});
//  La Meldung du Sakra : il relit ce qu'il reçoit, pose la présence de sa case d'équipe, renvoie la map ENTIÈRE.
async function melden(db, wer = "ma") {
  await db.exec("begin");
  try {
    const r = await als(db, wer, async () => {
      const t = (await db.query("select public.app_state_eigen_lesen('state:zeitbefunde') v")).rows[0].v;
      const lu = JSON.parse(t.value);
      const neuW = { ...lu, [KOLLEGE]: { ...lu[KOLLEGE], praesenz: { status: "da", quelle: { kanal: "sakra", wer: "Anna Arndt" } } } };
      await db.exec("savepoint s");
      try { return (await db.query("select public.app_state_eigen_schreiben('state:zeitbefunde', $1, $2) r", [JSON.stringify(neuW), t.version])).rows[0].r; }
      catch (e) { await db.exec("rollback to savepoint s"); return { fehler: e.code, text: e.message }; }
    });
    const nach = JSON.parse((await db.query("select value from public.app_state where key = 'state:zeitbefunde'")).rows[0].value);
    return { r, nach };
  } finally { await db.exec("rollback"); }
}

beforeAll(async () => {
  alt = await basisAufbauen({ ohne: [MIG] });
  neu = await basisAufbauen();
  await decor(alt); await decor(neu);
}, 300000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("state:zeitbefunde · détails de décompte fermés au serveur (lohn:sakra_zeitbefunde_server_1118)", () => {
  it("AVANT (monde SANS) : constat — le compte MA (Sakra) reçoit catégorie, texte, nom, heure, Beleg, Nachtrag et commentaire du collègue", async () => {
    const v = await lesen(alt, "ma");
    const k = v[KOLLEGE].korrekturen[0];
    for (const f of GEHEIM) expect(k[f], f).toEqual(KORR[f]);
    expect(k.nachtrag).toEqual(KORR.nachtrag);
    expect(k.gesehen.kommentar).toBe("Kommentar erfunden");
    expect(k.satzCentProStunde).toBeUndefined();   // seuls les cents partaient déjà
  });
  it("AUS (défaut) : lecture identique à aujourd'hui, 16 comptes, à l'octet", async () => {
    for (const w of ROLLEN) expect(JSON.stringify(await lesen(neu, w)), w).toBe(JSON.stringify(await lesen(alt, w)));
  });
  it("AN : le MA ne reçoit plus les détails ; minutes, Vorschlag, écart, pastilles et Nachtrag (le mois) restent", async () => {
    await schalter(neu, true);
    try {
      const k = (await lesen(neu, "ma"))[KOLLEGE].korrekturen[0];
      for (const f of GEHEIM) expect(k[f], f).toBeUndefined();
      expect(k).toMatchObject({ id: "k1", art: "abrechnung", feld: "abrechnung", minuten: 465, vorschlagMinuten: 480, abweichungMinuten: -15, rolle: "lohn" });
      expect(k.nachtrag).toEqual({ monat: "2026-11" });
      expect(k.gesehen).toEqual({ rolle: "chefin", ts: "2026-11-16T11:00:00Z" });
      expect(k.gesehenVon).toEqual({ chefin: { rolle: "chefin", ts: "2026-11-16T11:00:00Z" } });
      expect(JSON.stringify(k)).not.toMatch(/erfunden/);
      //  l'écran (knapp) lit le décompte en vigueur sur la donnée projetée : les mêmes minutes qu'avec la donnée entière
      const v = (await lesen(neu, "ma"))[KOLLEGE];
      expect(letzteAbrechnung(v.korrekturen).minuten).toBe(465);
      expect(abrechnungVon(v) && abrechnungVon(v).minuten).toBe(abrechnungVon(WERT[KOLLEGE]).minuten);
    } finally { await schalter(neu, false); }
  });
  it("AN : master, chefin, lohn, einsatzleiter, qm (et tout porteur de zeitbefund.select) lisent comme aujourd'hui", async () => {
    const aus = {}; for (const w of ROLLEN) aus[w] = JSON.stringify(await lesen(neu, w));
    await schalter(neu, true);
    try {
      for (const w of ["master", "chefin", "lohn", "einsatzleiter", "qm", "teamleiter", "verwaltung", "statistiker"]) expect(JSON.stringify(await lesen(neu, w)), w).toBe(aus[w]);
      const geaendert = []; for (const w of ROLLEN) if (JSON.stringify(await lesen(neu, w)) !== aus[w]) geaendert.push(w);
      console.log("AN · comptes dont la lecture change :", geaendert.join(", "));
      expect(geaendert).toContain("ma");
    } finally { await schalter(neu, false); }
  });
  it("AN : la Meldung du Sakra s'écrit comme aujourd'hui, et la refusion ne perd AUCUN champ du collègue", async () => {
    const heute = await melden(alt);
    await schalter(neu, true);
    try {
      const an = await melden(neu);
      expect(typeof an.r.fehler === "string").toBe(typeof heute.r.fehler === "string");
      expect(an.r.fehler, JSON.stringify(an.r)).toBeUndefined();
      expect(an.nach[KOLLEGE].korrekturen).toEqual(WERT[KOLLEGE].korrekturen);
      expect(an.nach[KOLLEGE].praesenz).toEqual({ status: "da", quelle: { kanal: "sakra", wer: "Anna Arndt" } });
      expect(an.nach).toEqual(heute.nach);
    } finally { await schalter(neu, false); }
  });
  it("AUS : la Meldung s'écrit comme aujourd'hui (même résultat, même valeur)", async () => {
    const a = await melden(alt), n = await melden(neu);
    expect(n.nach).toEqual(a.nach);
    expect(!!n.r.fehler).toBe(!!a.r.fehler);
  });
  it("la migration est additive et rejouable : jouée deux fois, une seule règle ; aucun DELETE", async () => {
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
    expect(sql.replace(/--[^\n]*/g, "")).not.toMatch(/\bdelete\s+from\b|\btruncate\b|\bdrop\s+table\b/i);
    await neu.exec(sql); await neu.exec(sql);
    const n = (await neu.query(`select count(*)::int n from public.app_state_eigen_spec s, jsonb_array_elements(s.spec -> 'ohne') x
      where s.grundschluessel = 'state:zeitbefunde' and x ->> 'recht' = 'zeitbefund.details_lesen_1118'`)).rows[0].n;
    expect(n).toBe(1);
    await schalter(neu, true);
    try { expect((await lesen(neu, "ma"))[KOLLEGE].korrekturen[0].text).toBeUndefined(); } finally { await schalter(neu, false); }
  });
});
