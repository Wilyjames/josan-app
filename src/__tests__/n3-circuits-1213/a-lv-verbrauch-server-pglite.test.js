// ============================================================
//  Z1 · LOT N3 (13.12.2026) — HAUT 3 : l'alarme LV « Verbrauch » menée par le serveur (20261213200000).
//  PGlite, toutes les migrations, droits de production. DONNÉES INVENTÉES (ids « p-* », « los-* »).
//   ① AUS : {lauf: aus}, rien écrit
//   ② horloge arrêtée → uhr_aus ; magasin vide → leer (ni émission ni retrait)
//   ③ AN : parité avec le navigateur (lvVerbrauchAlarme) — mêmes ids, titres, textes, priorités ; destinataires = les
//      profils Projektmanager et chefin de l'app (glocke_empfaenger), et seulement eux
//   ④ un fait = une sonnerie ; le chiffre suit en place ; la sortie : retrait sans DELETE quand le Nachtrag est accordé
//   ⑤ droits : personne ne peut appeler le tick ; l'inverse refuse tant que la clé est AN
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, KONTEN, code } from "../droits-fuites/_basis.js";
import { lvVerbrauchAlarme } from "../../modules/projekte/lvVerbrauch1213.js";

const SCHLUESSEL = "business:lv_alarm_server_1213";
const POS = (nr, kurztext, mengeLV, extra = {}) => ({ nr, kurztext, mengeLV, preis: 10, ...extra });
const PROJEKTE = [
  { id: "p-1", titel: "Test Strecke Nord", lose: [
    { id: "los-a", projektNr: "4711", positionen: [POS("01.01.0010.", "[h] Sicherungsposten", 100), POS("01.01.0020", "[h] Sakra", 50), POS("01.01.0030", "[St] Bake", 10, { mengeNT: 5 })],
      // LN 1 payé, LN 2 RE offen, LN 3 sans facture : TOUS consomment
      abrufe: [{ ln: "LN-1", rechnungNr: "RE-1", mengen: { "01.01.0010": 40, "01.01.0020": 10 } },
        { ln: "LN-2", rechnungNr: "RE-2", mengen: { "01.01.0010.": 20, "01.01.0030": 15 } },
        { ln: "LN-3", mengen: { "01.01.0010": 20 } }] },
    { id: "los-b", projektNr: "4712", positionen: [POS("02.01", "[h] Posten", 100)], abrufe: [{ ln: "LN-9", mengen: { "02.01": 10 } }] },
  ] },
  { id: "p-2", titel: "Test Archiv", archiviert: true, lose: [{ id: "los-x", projektNr: "1", positionen: [POS("1", "x", 1)], abrufe: [{ mengen: { 1: 5 } }] }] },
  { id: "p-3", titel: "Test Schwelle", tracker: { alarm: 0.5 }, lose: [{ id: "los-c", projektNr: "9", positionen: [POS("9.1", "[h] Posten", 10)], abrufe: [{ mengen: { "9.1": 6 } }] }] },
];
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setzen = (k, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, typeof v === "string" ? v : JSON.stringify(v)]);
const schalter = (cle, wert) => db.exec(wert == null
  ? `update public.app_config set value = value - '${cle}' where key = 'read_from'`
  : `insert into public.app_config (key, value) values ('read_from', '{"${cle}": "${wert}"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${cle}": "${wert}"}'::jsonb`);
const ticken = async () => (await q("select public.n3_lv_verbrauch_ticken(now()) r"))[0].r;
const zeilen = () => q("select n.empfaenger_id, n.an, n.quelle_id, n.prioritaet::text p, n.titel, n.text, n.ziel, n.zurueckgezogen_am, p.drole from public.notifications n left join public.profiles p on p.id = n.empfaenger_id where n.typ = 'lv_alarm' order by n.quelle_id, n.empfaenger_id");
const offen = async () => (await zeilen()).filter((x) => !x.zurueckgezogen_am);
const alle = async () => (await q("select count(*)::int n from public.notifications"))[0].n;

beforeAll(async () => {
  db = await basisAufbauen();
  await setzen("state:projekte", PROJEKTE);
  await setzen("state:nachtraege", []);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("N3 · LV-Verbrauch serveur · ① AUS", () => {
  it("clé absente / « aus » : {lauf: aus}, aucune ligne", async () => {
    const n0 = await alle();
    expect(await ticken()).toEqual({ lauf: "aus" });
    await schalter(SCHLUESSEL, "aus");
    expect(await ticken()).toEqual({ lauf: "aus" });
    expect(await alle()).toBe(n0);
  });
});

describe("N3 · LV-Verbrauch serveur · ② horloge, magasin vide", () => {
  it("horloge arrêtée → uhr_aus ; magasin vide → leer, rien écrit", async () => {
    await schalter(SCHLUESSEL, "an");
    await q("update public.waechter_uhr set aktiv = false where id = 1");
    expect((await ticken()).lauf).toBe("uhr_aus");
    await q("update public.waechter_uhr set aktiv = true where id = 1");
    await setzen("state:projekte", []);
    const n0 = await alle();
    expect((await ticken()).lauf).toBe("leer");
    expect(await alle()).toBe(n0);
    await setzen("state:projekte", "kaputt{");
    expect((await ticken()).lauf).toBe("nicht_gelesen");
    await setzen("state:projekte", PROJEKTE);
  });
});

describe("N3 · LV-Verbrauch serveur · ③ parité navigateur, destinataires", () => {
  it("mêmes ids, titres, textes, priorités que lvVerbrauchAlarme ; profils Projektmanager et chefin seulement", async () => {
    const r = await ticken();
    expect(r.lauf).toBe("gelaufen");
    const js = lvVerbrauchAlarme(PROJEKTE, { nachtraege: [] }).meldungen;
    // los-a : 01.01.0010 → 80/100 = Rest 20 % (alarm, wichtig) ; 01.01.0030 → 15/15 = erschöpft (kritisch) ; 0020 → 10/50 ok
    // los-b : 10/100 → rien ; p-2 archivé → rien ; p-3 seuil 50 % : 6/10 → Rest 40 % → alarm
    expect(js.map((m) => m.id).sort()).toEqual(["lv-verbrauch:p-1:los-a:chefin", "lv-verbrauch:p-1:los-a:projektmanager", "lv-verbrauch:p-3:los-c:chefin", "lv-verbrauch:p-3:los-c:projektmanager"]);
    const o = await offen();
    // destinataires : la règle de distribution de l'app (glocke_empfaenger), rien d'autre — le profil projektmanager et la
    // chefin (et le master, qui voit ce qui va à la chefin) ; aucun autre profil, aucun MA
    expect(new Set(o.map((x) => x.drole))).toEqual(new Set(["projektmanager", "chefin", "master"]));
    for (const m of js) {
      const z = o.filter((x) => x.quelle_id === m.id);
      const soll = (await q("select g::text id from public.glocke_empfaenger($1) g order by 1", [m.an])).map((x) => x.id);
      expect(z.map((x) => x.empfaenger_id).sort()).toEqual(soll);
      for (const x of z) expect([x.p, x.titel, x.text, x.an, x.ziel]).toEqual([m.prioritaet, m.titel, m.text, m.an, m.ziel]);
    }
    expect(new Set(o.filter((x) => x.quelle_id.endsWith(":projektmanager")).map((x) => x.drole))).toEqual(new Set(["projektmanager", "master"]));
    const a = js.find((m) => m.id === "lv-verbrauch:p-1:los-a:chefin");
    expect(a.prioritaet).toBe("kritisch");
    expect(a.text).toContain("01.01.0010 Sicherungsposten".replace("Sicherungsposten", "[h] Sicherungsposten"));
    expect(a.text).toContain("verbraucht 80,0 von 100,0 · Rest 20,0 %");
    expect(a.text).toContain("verbraucht 15,0 von 15,0 · Rest 0,0 %");
    expect(js.find((m) => m.id === "lv-verbrauch:p-3:los-c:chefin").prioritaet).toBe("wichtig");
  });

  it("un fait = une sonnerie : un second tick ne pose rien de neuf", async () => {
    const n0 = await alle();
    const r = await ticken();
    expect(r.gesetzt).toBe(0);
    expect(await alle()).toBe(n0);
  });
});

describe("N3 · LV-Verbrauch serveur · ④ chiffre en place, sortie sans DELETE", () => {
  it("un LN de plus : texte mis à jour en place ; Nachtrag accordé : retrait (zurueckgezogen_am), aucune ligne effacée", async () => {
    const p = JSON.parse(JSON.stringify(PROJEKTE));
    p[2].lose[0].abrufe.push({ mengen: { "9.1": 1 } });
    await setzen("state:projekte", p);
    const n0 = await alle();
    await ticken();
    expect(await alle()).toBe(n0);
    const c = (await offen()).filter((x) => x.quelle_id.startsWith("lv-verbrauch:p-3:"));
    expect(c.every((x) => x.text.includes("verbraucht 7,0 von 10,0"))).toBe(true);
    await setzen("state:nachtraege", [{ id: "nt-1", ref: "lv:los-c", status: "genehmigt", positionen: [{ nr: "9.1", menge: 20 }] }]);
    await ticken();
    expect(await alle()).toBe(n0);
    const z = (await zeilen()).filter((x) => x.quelle_id.startsWith("lv-verbrauch:p-3:"));
    expect(z.length).toBeGreaterThan(0);
    expect(z.every((x) => x.zurueckgezogen_am)).toBe(true);
    expect(lvVerbrauchAlarme(p, { nachtraege: [{ id: "nt-1", ref: "lv:los-c", status: "genehmigt", positionen: [{ nr: "9.1", menge: 20 }] }] }).meldungen.some((m) => m.id.startsWith("lv-verbrauch:p-3:"))).toBe(false);
  });
});

describe("N3 · LV-Verbrauch serveur · ⑤ droits, inverse", () => {
  it("aucun profil (ni MA) ne peut appeler le tick ni la règle", async () => {
    for (const k of ["chefin", "projektmanager", "master", "ma"]) {
      expect(await als(db, k, () => code(db.query("select public.n3_lv_verbrauch_ticken(now())")))).toBe("42501");
      expect(await als(db, k, () => code(db.query("select * from public._n3_lv_verbrauch_soll('[]'::jsonb, '[]'::jsonb)")))).toBe("42501");
    }
    expect(KONTEN.chefin.drole).toBe("chefin");
  });
  it("l'inverse refuse tant que la clé est AN, puis retire les fonctions sans effacer une cloche", async () => {
    const inv = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261213200000_n3_lv_verbrauch_server_inverse.sql"), "utf8");
    expect(await code(db.exec(inv))).toBe("55000");
    const n0 = await alle();
    await schalter(SCHLUESSEL, null);
    await db.exec(inv);
    expect((await q("select to_regprocedure('public.n3_lv_verbrauch_ticken(timestamptz)') r"))[0].r).toBe(null);
    expect(await alle()).toBe(n0);
  });
});
