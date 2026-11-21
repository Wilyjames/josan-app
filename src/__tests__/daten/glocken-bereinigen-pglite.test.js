// ============================================================
//  NUIT 21.11.2026 (M8.projektierung, n°144 + n°227) — `scripts/daten/glocken-bereinigen.mjs`,
//  joué sur PGlite (toutes les migrations du dépôt, le seed, comptes INVENTÉS ; aucune base réelle).
//  Le propriétaire a autorisé le retrait des cloches `ist-abweichung:<case>` dont la case est RÉGLÉE ;
//  M6 exécute lui-même, staging puis prod, après CTRL. Ce banc tient les conditions M6 djmn / CTRL d1-d8 / M3 02b6 :
//   · la vue à blanc n'écrit RIEN (toute la base identique) et tourne en lecture seule ;
//   · critère : « ok » ou « abgelehnt » → retirée ; « offen », marque vide, case absente, KV ≠ miroir → RESTE ;
//   · retrait par la porte de l'app (glocke_zurueckziehen → zurueckgezogen_am) : aucun DELETE, aucune autre
//     colonne (hors updated_at du trigger), AUCUNE écriture hors notifications — state:ist, state:anwesen,
//     Zeitbefund, Lohn : octet pour octet ;
//   · --erwartet faux / --als absent ou Mitarbeiter / stand bougé → rien n'est écrit ;
//   · --nachher, --rollback (exactement les lignes du lauf), sauvegarde altérée refusée ;
//   · la sortie ne porte ni nom, ni destinataire, ni texte.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { weltAufbauen, KONTEN } from "../team-t2k/_welt.js";

const SKRIPT = new URL("../../../scripts/daten/glocken-bereinigen.mjs", import.meta.url);
const laden = () => import(/* @vite-ignore */ SKRIPT.href);

let db, ordner;
const tuer = () => ({
  async lesen(sql) {
    await db.exec("begin transaction read only");
    try { return (await db.query(sql)).rows; } finally { await db.exec("rollback"); }
  },
  async schreiben(sql) { const r = await db.exec(sql); return r[r.length - 1].rows; },
});
const q = (sql, p) => db.query(sql, p).then((r) => r.rows);

const W = "KW47-2026";
const K = { ok: `${W}_0_1_0`, ab: `${W}_0_2_0`, offen: `${W}_1_1_0`, leer: `${W}_1_2_0`, fehlt: `${W}_2_0_0`, alt: `${W}_2_1_0`, spiegel: `${W}_3_0_0` };
const IST = {
  [K.ok]: { von: "07:00", bis: "17:00", st: "ok", ts: "2026-11-18T18:00:00Z", plan: 480 },
  [K.ab]: { von: "06:00", bis: "19:00", st: "abgelehnt", ts: "2026-11-18T18:00:00Z" },
  [K.offen]: { von: "07:00", bis: "19:00", st: "offen", ts: "2026-11-18T18:00:00Z" },
  [K.leer]: { von: "07:00", bis: "15:30", ts: "2026-11-18T18:00:00Z" },
  [K.alt]: { von: "07:00", bis: "16:00", st: "ok", ts: "2026-11-18T18:00:00Z" },
  [K.spiegel]: { von: "07:00", bis: "16:00", st: "ok", ts: "2026-11-18T18:00:00Z" },
};
const EL = [KONTEN.tom.sub, KONTEN.eva.sub];
const glocke = (an, quelle, typ = "ist_abweichung", zurueck = false) => q(
  `insert into public.notifications (empfaenger_id, typ, titel, text, quelle_id, absender_id, zurueckgezogen_am)
   values ($1, $2, 'Abweichung Ist/Soll', 'Anna Arndt · Mi 18.11. · 07:00–17:00', $3, $4, ${zurueck ? "now() - interval '1 day'" : "null"})`,
  [an, typ, quelle, KONTEN.anna.sub]);

beforeAll(async () => {
  db = await weltAufbauen();
  await db.exec("select set_config('josan.intern', 'on', false)");
  await q("insert into public.app_state (key, value) values ('state:ist', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(IST)]);
  await q("insert into public.app_state (key, value) values ('state:anwesen', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify({ [K.ok]: { da: true } })]);
  for (const an of EL) await glocke(an, "ist-abweichung:" + K.ok);           // 2 lignes → retirées
  await glocke(KONTEN.eva.sub, "ist-abweichung:" + K.ab);                    // 1 → retirée (refusée)
  for (const an of EL) await glocke(an, "ist-abweichung:" + K.offen);        // 2 → restent (case ouverte)
  await glocke(KONTEN.eva.sub, "ist-abweichung:" + K.leer);                  // 1 → reste (ambiguë : pas de marque)
  await glocke(KONTEN.eva.sub, "ist-abweichung:" + K.fehlt);                 // 1 → reste (introuvable)
  await glocke(KONTEN.eva.sub, "ist-abweichung:" + K.alt, "ist_abweichung", true);   // déjà retirée : hors compte
  await glocke(KONTEN.eva.sub, "ist-abweichung:" + K.spiegel);               // 1 → reste (KV « ok », miroir « offen »)
  await glocke(KONTEN.eva.sub, "ist-abweichung-rueckwirkend:Eva Einsatz:2026-11-21");   // autre famille : intacte
  await glocke(KONTEN.eva.sub, "material:art-1:anna-a", "material_ausgegeben");         // autre type : intacte
  await q(`insert into public.ist_zeiten (woche_tag, block_idx, tag_idx, pos_idx, source_key, daten)
           values ($1, 3, 0, 0, $2, $3::jsonb)`, [W, "state:ist|" + K.spiegel, JSON.stringify({ ...IST[K.spiegel], st: "offen" })]);
  await db.exec("select set_config('josan.intern', '', false)");
}, 300000);
afterAll(async () => { await db.close(); });
beforeEach(() => { ordner = fs.mkdtempSync(path.join(os.tmpdir(), "glocken-bereinigen-")); });

/** Toute la base publique, table par table (empreinte), notifications à part. */
async function abdruck() {
  const tabellen = (await q(`select tablename from pg_tables where schemaname = 'public' order by tablename`)).map((r) => r.tablename);
  const m = {};
  for (const t of tabellen) m[t] = (await q(`select md5(coalesce(string_agg(x::text, '|' order by x::text), '')) as h from public.${t} x`))[0].h;
  return m;
}
const offene = async () => (await q(`select quelle_id from public.notifications where zurueckgezogen_am is null order by quelle_id, empfaenger_id`)).map((r) => r.quelle_id);
const notifOhneRueckzug = async () => q(`select (to_jsonb(n) - 'zurueckgezogen_am' - 'updated_at')::text as z from public.notifications n order by n.id`);
const jetztOffen = async () => q(`select id::text, zurueckgezogen_am::text from public.notifications order by id`);
const ALS = KONTEN.tom.sub;

describe("glocken-bereinigen — vue à blanc", () => {
  it("n'écrit RIEN (toute la base identique) et compte juste", async () => {
    const { bereinigen } = await laden();
    const vorher = await abdruck();
    const e = await bereinigen(tuer(), { ordner });
    expect(e.exit).toBe(0);
    expect(await abdruck(), "vue à blanc = aucune écriture, aucune table").toEqual(vorher);
    expect(fs.readdirSync(ordner), "et aucune sauvegarde").toEqual([]);
    expect(e.bericht).toMatchObject({
      modus: "vorschau",
      offen_gesamt: { zeilen: 8, faelle: 6 },
      zurueckziehen: { zeilen: 3, faelle: 2 },
      bleiben_case_offen: { zeilen: 2, faelle: 1 },
      bleiben_ambig: { zeilen: 2, faelle: 2 },
      bleiben_introuvable: { zeilen: 1, faelle: 1 },
      faelle_nach_marke: { ok: 2, abgelehnt: 1, offen: 1, "(leer)": 1, "(fehlt)": 1 },
      spiegel_ist_zeiten: 1,
      geschriebene_felder: ["public.notifications.zurueckgezogen_am"],
    });
    expect(e.bericht.schluessel, "la LISTE des clés écrites : cloches seulement").toEqual(["ist-abweichung:" + K.ok, "ist-abweichung:" + K.ab].sort());
    expect(e.bericht.beispiel).toEqual(e.bericht.schluessel);
    expect(e.weiter).toBe("--ja --erwartet 3 --als <uuid eines aktiven Büro-Profils>");
  }, 120000);

  it("la porte de lecture refuse toute écriture", async () => {
    await expect(tuer().lesen("update public.notifications set zurueckgezogen_am = now()")).rejects.toThrow(/read-only/i);
  });

  it("la sortie ne porte ni nom, ni destinataire, ni texte", async () => {
    const { bereinigen } = await laden();
    const t = JSON.stringify(await bereinigen(tuer(), { ordner }));
    for (const k of Object.values(KONTEN)) { expect(t).not.toContain(k.sub); expect(t).not.toContain(k.name); expect(t).not.toContain(k.email); }
    expect(t).not.toContain("Anna");
    expect(t).not.toContain("07:00");
  });

  it("critère pur : seules « ok » et « abgelehnt » partent ; KV ≠ miroir, clé sale, case absente restent", async () => {
    const { einordnen } = await laden();
    const kv = { a: { st: "ok" }, b: { st: "abgelehnt" }, c: { st: "offen" }, d: {}, e: { st: "OK" }, f: null, g: { st: "ok" } };
    const sp = new Map([["g", "offen"]]);
    expect(["a", "b", "c", "d", "e", "f", "g", "x", " a", "a'b", ""].map((k) => einordnen(k, kv, sp)))
      .toEqual(["zurueckziehen", "zurueckziehen", "offen", "ambig", "ambig", "introuvable", "ambig", "introuvable", "ambig", "ambig", "ambig"]);
  });

  it("state:ist illisible → Exit 1, rien", async () => {
    const { planen } = await laden();
    const kaputt = { lesen: async (sql) => (/state:ist'/.test(sql) ? [{ value: "[1,2" }] : tuer().lesen(sql)), schreiben: async () => { throw new Error("nie"); } };
    expect((await planen(kaputt)).unlesbar).toBe(true);
  });
});

describe("glocken-bereinigen — gardes avant écriture", () => {
  it("--erwartet absent ou faux, --als absent, Mitarbeiter ou inactif → rien n'est écrit", async () => {
    const { bereinigen } = await laden();
    const vorher = await abdruck();
    expect((await bereinigen(tuer(), { ja: true, als: ALS, ordner })).exit).toBe(2);
    expect((await bereinigen(tuer(), { ja: true, erwartet: "4", als: ALS, ordner })).exit).toBe(2);
    expect((await bereinigen(tuer(), { ja: true, erwartet: "3", ordner })).exit).toBe(1);
    expect((await bereinigen(tuer(), { ja: true, erwartet: "3", als: KONTEN.anna.sub, ordner })).exit).toBe(1);
    expect((await bereinigen(tuer(), { ja: true, erwartet: "3", als: KONTEN.alt.sub, ordner })).exit).toBe(1);
    expect(await abdruck()).toEqual(vorher);
    expect(fs.readdirSync(ordner)).toEqual([]);
  }, 120000);

  it("le stand bouge entre le plan et l'écriture (nouvelle cloche) → transaction annulée, Exit 2, rien", async () => {
    const { bereinigen } = await laden();
    const vorher = await jetztOffen();
    const e = await bereinigen(tuer(), { ja: true, erwartet: "3", als: ALS, ordner, lauf: "bewegt",
      vorDemSchreiben: async () => { await db.exec("select set_config('josan.intern','on',false)"); await glocke(KONTEN.probe.sub, "ist-abweichung:" + K.ok); await db.exec("select set_config('josan.intern','',false)"); } });
    expect(e.exit).toBe(2);
    expect(e.bericht.abbruch).toMatch(/bewegt/);
    const nachher = await jetztOffen();
    expect(nachher.filter((z) => vorher.some((v) => v.id === z.id))).toEqual(vorher);   // aucune ligne existante n'a bougé
    await q("delete from public.notifications where empfaenger_id = $1 and quelle_id = $2", [KONTEN.probe.sub, "ist-abweichung:" + K.ok]);   // nettoyage du banc seul
  }, 120000);
});

describe("glocken-bereinigen — écriture, --nachher, rollback", () => {
  let datei, stempelAlt;
  it("--nachher avant le lauf : Exit 2 (3 à retirer)", async () => {
    const { bereinigen } = await laden();
    expect((await bereinigen(tuer(), { nachher: true, ordner })).exit).toBe(2);
  });

  it("--ja --erwartet 3 --als : 3 lignes retirées par la porte de l'app ; AUCUNE autre écriture", async () => {
    const { bereinigen } = await laden();
    const vorher = await abdruck(), nv = await notifOhneRueckzug(), istVorher = await q("select value, version::text v from public.app_state where key in ('state:ist','state:anwesen') order by key");
    const e = await bereinigen(tuer(), { ja: true, erwartet: "3", als: ALS, ordner, lauf: "lauf1" });
    expect(e.exit, JSON.stringify(e.bericht)).toBe(0);
    expect(e.bericht).toMatchObject({ geschrieben: true, zurueckgezogen: 3, deckungsgleich: true, als_rolle: "disposition" });
    datei = e.bericht.sicherung;
    expect(e.rueckweg).toBe(`--rollback ${datei} --ja`);
    const nachher = await abdruck();
    const geaendert = Object.keys(vorher).filter((t) => vorher[t] !== nachher[t]);
    expect(geaendert, "écritures hors cloches = 0").toEqual(["notifications"]);
    expect(await notifOhneRueckzug(), "dans notifications : seul zurueckgezogen_am (et updated_at du trigger)").toEqual(nv);
    expect(await q("select value, version::text v from public.app_state where key in ('state:ist','state:anwesen') order by key"), "state:ist / state:anwesen octet pour octet").toEqual(istVorher);
    expect(await offene()).toEqual([
      "ist-abweichung-rueckwirkend:Eva Einsatz:2026-11-21",
      "ist-abweichung:" + K.offen, "ist-abweichung:" + K.offen,
      "ist-abweichung:" + K.leer, "ist-abweichung:" + K.fehlt, "ist-abweichung:" + K.spiegel,
      "material:art-1:anna-a",
    ].sort());
    expect((await q("select count(*)::int n from public.notifications"))[0].n, "aucun DELETE").toBe(11);
    const s = JSON.parse(fs.readFileSync(datei, "utf8"));
    expect(s.ergebnis.ids).toHaveLength(3);
    stempelAlt = s.ergebnis.stempel;
  }, 120000);

  it("--nachher après le lauf : Exit 0 ; un second --ja ne trouve plus rien", async () => {
    const { bereinigen } = await laden();
    expect((await bereinigen(tuer(), { nachher: true, ordner })).exit).toBe(0);
    const e = await bereinigen(tuer(), { ja: true, erwartet: "0", als: ALS, ordner, lauf: "lauf2" });
    expect(e.exit).toBe(0);
    expect(e.bericht.unveraendert).toBe(true);
  });

  it("sauvegarde altérée → Exit 1, rien", async () => {
    const { zurueck } = await laden();
    const kaputt = path.join(ordner, "kaputt.json");
    const s = JSON.parse(fs.readFileSync(datei, "utf8")); s.quelle_ids.push("ist-abweichung:erfunden");
    fs.writeFileSync(kaputt, JSON.stringify(s));
    const vorher = await jetztOffen();
    expect((await zurueck(tuer(), { datei: kaputt, ja: true })).exit).toBe(1);
    expect(await jetztOffen()).toEqual(vorher);
  });

  it("--rollback : vue, puis exactement les lignes du lauf ; une ligne retouchée depuis reste", async () => {
    const { zurueck } = await laden();
    const s = JSON.parse(fs.readFileSync(datei, "utf8"));
    await db.exec("select set_config('josan.intern','on',false)");
    await q("update public.notifications set zurueckgezogen_am = zurueckgezogen_am + interval '1 second' where id = $1", [s.ergebnis.ids[0]]);   // l'app l'a retirée à nouveau depuis
    await db.exec("select set_config('josan.intern','',false)");
    const vorher = await abdruck();
    const v = await zurueck(tuer(), { datei });
    expect(v).toMatchObject({ exit: 0, bericht: { modus: "rollback-vorschau", zeilen_lauf: 3, zuruecknehmbar: 2, seitdem_anders: 1 } });
    expect(await abdruck(), "la vue du rollback n'écrit rien").toEqual(vorher);
    const r = await zurueck(tuer(), { datei, ja: true });
    expect(r).toMatchObject({ exit: 0, bericht: { geschrieben: true, wieder_offen: 2 } });
    const nachher = await abdruck();
    expect(Object.keys(vorher).filter((t) => vorher[t] !== nachher[t])).toEqual(["notifications"]);
    const z = await q("select id::text, zurueckgezogen_am is null as offen from public.notifications where id = any($1::uuid[]) order by id", [s.ergebnis.ids]);
    expect(z.filter((x) => x.offen)).toHaveLength(2);
    expect(z.find((x) => x.id === s.ergebnis.ids[0]).offen, "la ligne retouchée reste retirée").toBe(false);
    expect(stempelAlt).toBeTruthy();
  }, 120000);
});
