// ============================================================
//  AUDIT 05.11.2026 · LOT E6 · ① — la cloche « Dein Dokument läuft ab » du
//  porteur part d'une tâche SERVEUR quotidienne, sans doublon avec la passe de
//  l'écran (migration 20261105040000_audit_e6_dokument_ablauf_ma_glocken.sql).
//
//  L'AUTORITÉ est la passe du client : le banc compose le lot du porteur
//  EXACTEMENT comme verwaltungRepository.dokumentAblaufMelden (mêmes fonctions
//  du module : laeuftAbListe, maAblaufFaellig, berlinDatum) ; une garde de
//  source vérifie que les gabarits recopiés sont ceux du repository.
//  Puis : ① dok_ablauf_ma_soll = le lot du porteur, champ pour champ ;
//  ② une ligne par (destinataire, id) ; rejouer n'écrit rien ; ③ la passe qui
//  renvoie son lot (glocke_senden) n'écrit RIEN, et dans l'autre ordre non plus ;
//  ④ chaque palier sonne une fois, l'ancien reste ; ⑤ le retrait suit
//  veralteteAblaufMeldungen ; ⑥ source illisible → rien ; ⑦ interrupteur ;
//  ⑧ trocken en lecture seule ; ⑨ push : la ligne est due à la chaîne.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { laeuftAbListe, maAblaufFaellig } from "../../modules/verwaltung/logic.js";
import { ablaufSperrtFrage, ERNEUERN_MA, NICHT_PLANBAR } from "../../modules/verwaltung/ablaufSperrt1223.js";
import { berlinDatum } from "../../lib/dates.js";
import { maZielTab } from "../../modules/notifications/maZiel.js";

const TAG = "2026-11-05";
const REPO = fs.readFileSync(path.join(process.cwd(), "src/modules/verwaltung/repository.js"), "utf8");

// --- le lot du PORTEUR, recopié de dokumentAblaufMelden (repository.js l.2647-2704) ---
function maLotWieClient(S, mitarbeiter, tag) {
  const now = new Date(tag + "T12:00:00");
  const liste = laeuftAbListe(S.maDokumente, S.dokumentTypen, mitarbeiter, now);
  const lot = [], sperrt = ablaufSperrtFrage(S, mitarbeiter, now);   // 23.12. : « nicht mehr planbar » seulement si une Sperre activée ferme
  for (const d of liste) {
    const weg = d.status === "abgelaufen";
    const stufe = d.stufe == null ? (weg ? "abgelaufen" : "0") : String(d.stufe);
    const faellig = maAblaufFaellig(d.ablaufAm, weg ? 0 : d.stufe);
    const maId = d.maFehlt || !faellig ? null : d.mitarbeiterId;
    const maBellId = `dok-ablauf-ma:${d.id}:${d.ablaufAm || ""}:${stufe}`;
    if (!maId) continue;
    const datum = d.ablaufAm ? berlinDatum(d.ablaufAm) : "—";
    lot.push({ an: "ma:" + maId, typ: "dokument_ablauf",
      prioritaet: weg ? "hoch" : "wichtig", id: maBellId,
      titel: weg ? "Dein Dokument ist abgelaufen" : "Dein Dokument läuft ab",
      text: weg
        ? `${d.typName || ""} — abgelaufen seit ${datum} · ${sperrt(d) ? NICHT_PLANBAR : ERNEUERN_MA}`
        : `${d.typName || ""} — gültig bis ${datum} · Bitte lade das neue Dokument in deiner Personalakte hoch.`,
      textTeile: weg
        ? [{ v: d.typName || "" }, { v: "—" }, { t: "abgelaufen seit" }, { v: datum },
          { v: "·" }, { t: sperrt(d) ? NICHT_PLANBAR : ERNEUERN_MA }]
        : [{ v: d.typName || "" }, { v: "—" }, { t: "gültig bis" }, { v: datum },
          { v: "·" }, { t: "Bitte lade das neue Dokument in deiner Personalakte hoch." }],
      ziel: { tab: "profil" } });
  }
  return lot;
}

// --- le monde ---
const TYPEN = [
  { id: "t1", name: "Bahnarzt", warnungTage: [60, 30, 7] },
  { id: "t2", name: "G25" },                                   // sans warnungTage : [30, 7]
  { id: "t3", name: "Führerschein", warnungTage: null },       // null : statut sur [0], palier sur [30, 7]
  { id: "t4", name: "", warnungTage: [] },                     // nom vide → « ? »
  { id: "t1", name: "Bahnarzt-Untersuchung", warnungTage: [60, 30, 7] },   // doublon : le DERNIER gagne (new Map)
];
const DOKS = [
  { id: "d1", mitarbeiterId: "m1", typId: "t1", ablaufAm: "2026-11-30", createdAt: "2026-07-01T08:00:00Z" },
  { id: "d2", mitarbeiterId: "m1", typId: "t2", ablaufAm: "2026-11-01", createdAt: "2026-10-01", pruefung: { status: "geprueft" } },
  { id: "d3", mitarbeiterId: "m2", typId: "t1", ablaufAm: "2026-11-08", createdAt: "2026-07-01" },
  { id: "d3b", mitarbeiterId: "m2", typId: "t1", ablaufAm: "2028-01-01", createdAt: "2026-11-01", pruefung: { status: "geprueft" } },
  { id: "d4", mitarbeiterId: "m2", typId: "t2", ablaufAm: "2026-11-10", createdAt: "2026-11-01" },
  { id: "d4alt", mitarbeiterId: "m2", typId: "t2", ablaufAm: "2026-10-01", createdAt: "2026-07-01" },
  { id: "d5", mitarbeiterId: "m3", typId: "t1", ablaufAm: "2026-11-06", createdAt: "2026-07-01" },   // plus de fiche : le bureau seul
  { id: "d6", mitarbeiterId: "m1", typId: "t3", ablaufAm: TAG, createdAt: "2026-07-01" },
  { id: "d7", mitarbeiterId: "m1", typId: "t1", ablaufAm: "2026-09-20", createdAt: "2026-07-01", deletedAt: "2026-10-01" },
  { id: "d8", mitarbeiterId: "m4", typId: "t1", ablaufAm: "2026-09-01", createdAt: "2026-07-01" },   // franchi avant le Stichtag
  { id: "d9", mitarbeiterId: "m1", typId: "tX", ablaufAm: "2026-11-20", createdAt: "2026-07-01" },   // type inconnu
  { id: "d10", mitarbeiterId: "m4", typId: "t4", ablaufAm: TAG, createdAt: "2026-07-01" },          // m4 sans compte
  { id: "d11", typId: "t1", ablaufAm: "2026-11-07", createdAt: "2026-07-01" },
  { id: "d12", mitarbeiterId: "m2", typId: "t2", ablaufAm: null, createdAt: "2026-11-02" },   // unbefristet mais NON contrôlé : ne fait pas taire d4
  { id: "d13", mitarbeiterId: "m2", typId: "t3", ablaufAm: "2026-11-09", createdAt: "2026-07-01", pruefung: { status: "unklar" } },
];
const MITARBEITER = [{ id: "m1", name: "Anna Eins" }, { id: "m2", name: "Bert Zwei" }, { id: "m4", name: "Doro Vier" }];
const WELT = { dokumentTypen: TYPEN, maDokumente: DOKS, schulungen: [] };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
let ver = 9100;
async function kv(key, wert) {
  ver += 1;
  await db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
    on conflict (key) do update set value = excluded.value, version = excluded.version`,
  [key, typeof wert === "string" ? wert : JSON.stringify(wert), ver]);
}
const MA1 = "00000000-0000-4000-8000-00000000e6a1";
const MA2 = "00000000-0000-4000-8000-00000000e6a2";
const VW = "00000000-0000-4000-8000-00000000e6a3";
const als = (sub) => db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
const ab = () => db.exec(`select set_config('request.jwt.claims', '', false)`);
const lauf = async (tag = TAG) => (await eins(`select public.dok_ablauf_ma_glocken($1::date) r`, [tag])).r;
const zeilen = async () => q(`select empfaenger_id, quelle_id, an, typ, prioritaet::text, titel, text, ziel, daten, zurueckgezogen_am is null as lebt
  from public.notifications where quelle_id like 'dok-ablauf-ma:%' order by 1, 2`);
const vgl = (a, b) => (a.quelle_id < b.quelle_id ? -1 : a.quelle_id > b.quelle_id ? 1 : 0);
const alsSoll = (lot) => lot.map((n) => ({ quelle_id: n.id, an: n.an, typ: n.typ,
  prioritaet: n.prioritaet === "hoch" ? "wichtig" : n.prioritaet, titel: n.titel, text: n.text, ziel: n.ziel,
  daten: { textTeile: n.textTeile } })).sort(vgl);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await db.exec(`
    insert into auth.users (id, email) values ('${MA1}', 'ma1@e6.test'), ('${MA2}', 'ma2@e6.test'), ('${VW}', 'vw@e6.test');
    insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id) values
      ('${MA1}', 'ma1@e6.test', 'mitarbeiter', null, '{}', true, 'm1'),
      ('${MA2}', 'ma2@e6.test', 'mitarbeiter', null, '{}', true, 'm2'),
      ('${VW}', 'vw@e6.test', 'disposition', 'verwaltung', '{}', true, null);
    insert into public.mitarbeiter (name, source_key) values ('Anna Eins', 'm1'), ('Bert Zwei', 'm2'), ('Doro Vier', 'm4');
  `);
  await kv("state:verwaltung", WELT);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("garde de source : le banc compose le lot du porteur comme la passe", () => {
  it("les gabarits recopiés sont ceux de dokumentAblaufMelden", () => {
    for (const stueck of [
      "const liste = laeuftAbListe(S.maDokumente, S.dokumentTypen, mitarbeiter, now);",
      'const stufe = d.stufe == null ? (weg ? "abgelaufen" : "0") : String(d.stufe);',
      "const faellig = maAblaufFaellig(d.ablaufAm, weg ? 0 : d.stufe);",
      "const maId = d.maFehlt || !faellig ? null : d.mitarbeiterId;",
      "const maBellId = `dok-ablauf-ma:${d.id}:${d.ablaufAm || \"\"}:${stufe}`;",
      'const datum = d.ablaufAm ? berlinDatum(d.ablaufAm) : "—";',
      'lot.push({ an: "ma:" + maId, typ: "dokument_ablauf",',
      'prioritaet: weg ? "hoch" : "wichtig", id: maBellId,',
      'titel: weg ? "Dein Dokument ist abgelaufen" : "Dein Dokument läuft ab",',
      "? `${d.typName || \"\"} — abgelaufen seit ${datum} · ${sperrt(d) ? NICHT_PLANBAR : ERNEUERN_MA}`",
      ": `${d.typName || \"\"} — gültig bis ${datum} · Bitte lade das neue Dokument in deiner Personalakte hoch.`,",
      '? [{ v: d.typName || "" }, { v: "—" }, { t: "abgelaufen seit" }, { v: datum },',
      '{ v: "·" }, { t: sperrt(d) ? NICHT_PLANBAR : ERNEUERN_MA }]',
      ': [{ v: d.typName || "" }, { v: "—" }, { t: "gültig bis" }, { v: datum },',
      '{ v: "·" }, { t: "Bitte lade das neue Dokument in deiner Personalakte hoch." }],',
      'ziel: { tab: "profil" } });',
    ]) expect(REPO.includes(stueck), stueck).toBe(true);
  });
});

describe("E6 ① · dok_ablauf_ma_soll = le lot du porteur", () => {
  it("monde varié (paliers, défaut [30, 7], null, [], renouvellement contrôlé, non contrôlé, fiche absente, Stichtag, type inconnu, doublon de type)", async () => {
    const js = maLotWieClient(WELT, MITARBEITER, TAG);
    const sql = (await q(`select quelle_id, an, typ, prioritaet, titel, text, ziel, daten from public.dok_ablauf_ma_soll($1::date)`, [TAG])).sort(vgl);
    expect(sql).toEqual(alsSoll(js));
    const ids = js.map((n) => n.id).sort();
    // d3 : le renouvellement d3b (contrôlé, 2028) vient APRÈS lui dans la liste. Constat E6 : la règle de
    // laeuftAbListe ne le préférait pas (les deux couvrent, l'un alarme). Corrigé le 05.11 (20261105050000) :
    // entre deux exemplaires qui couvrent, celui qui couvre le plus loin fait foi — d3 se tait.
    expect(ids).toEqual(["dok-ablauf-ma:d10:2026-11-05:7", "dok-ablauf-ma:d1:2026-11-30:30",
      "dok-ablauf-ma:d2:2026-11-01:abgelaufen", "dok-ablauf-ma:d4:2026-11-10:7",
      "dok-ablauf-ma:d6:2026-11-05:7", "dok-ablauf-ma:d9:2026-11-20:30"]);
    expect(js.find((n) => n.id.includes(":d9:")).text.startsWith("? — gültig bis 20.11.2026")).toBe(true);
    expect(js.find((n) => n.id.includes(":d1:")).text.startsWith("Bahnarzt-Untersuchung — gültig bis 30.11.2026")).toBe(true);
  });
  it("d'autres jours : chaque palier, le jour d'échéance, le lendemain", async () => {
    for (const tag of ["2026-10-01", "2026-10-31", "2026-11-23", "2026-11-24", "2026-11-30", "2026-12-01", "2027-03-01"]) {
      const sql = (await q(`select quelle_id, an, typ, prioritaet, titel, text, ziel, daten from public.dok_ablauf_ma_soll($1::date)`, [tag])).sort(vgl);
      expect(sql, tag).toEqual(alsSoll(maLotWieClient(WELT, MITARBEITER, tag)));
    }
  });
});

describe("E6 ① bis · le renouvellement fait taire l'alarme quel que soit l'ordre de la liste (20261105050000)", () => {
  // Constat du lot E6 : d3 (contrôlé, 08.11, dans la fenêtre) suivi de d3b (contrôlé, 2028) — l'alarme restait ;
  // dans l'ordre inverse elle se taisait. Règle : par personne|type, l'exemplaire VALABLE ET CONTRÔLÉ qui couvre
  // le plus loin fait foi ; à portée égale, le plus récent (createdAt, puis id) — sans dépendre de l'ordre.
  const D3 = { id: "d3", mitarbeiterId: "m2", typId: "t1", ablaufAm: "2026-11-08", createdAt: "2026-07-01" };
  const D3B = { id: "d3b", mitarbeiterId: "m2", typId: "t1", ablaufAm: "2028-01-01", createdAt: "2026-11-01", pruefung: { status: "geprueft" } };
  // deux exemplaires périmés le même jour (aucun ne couvre) : le plus récent parle, dans les deux ordres
  const E1 = { id: "e1", mitarbeiterId: "m1", typId: "t2", ablaufAm: "2026-11-01", createdAt: "2026-06-01" };
  const E2 = { id: "e2", mitarbeiterId: "m1", typId: "t2", ablaufAm: "2026-11-01", createdAt: "2026-07-01" };
  // deux qui couvrent, même date : le plus récent ; l'ancien ne sonne pas
  const F1 = { id: "f1", mitarbeiterId: "m1", typId: "t1", ablaufAm: "2026-11-20", createdAt: "2026-06-01" };
  const F2 = { id: "f2", mitarbeiterId: "m1", typId: "t1", ablaufAm: "2026-11-20", createdAt: "2026-07-01" };
  const soll = async (tag = TAG) => (await q(`select quelle_id, an, typ, prioritaet, titel, text, ziel, daten from public.dok_ablauf_ma_soll($1::date)`, [tag])).sort(vgl);
  for (const [name, liste, erwartet] of [
    ["d3 puis d3b", [D3, D3B], []],
    ["d3b puis d3", [D3B, D3], []],
    ["e1 puis e2", [E1, E2], ["dok-ablauf-ma:e2:2026-11-01:abgelaufen"]],
    ["e2 puis e1", [E2, E1], ["dok-ablauf-ma:e2:2026-11-01:abgelaufen"]],
    ["f1 puis f2", [F1, F2], ["dok-ablauf-ma:f2:2026-11-20:30"]],
    ["f2 puis f1", [F2, F1], ["dok-ablauf-ma:f2:2026-11-20:30"]],
  ]) {
    it(`${name} : le client et le serveur disent la même chose, indépendamment de l'ordre`, async () => {
      const welt = { ...WELT, maDokumente: liste };
      const js = maLotWieClient(welt, MITARBEITER, TAG);
      expect(js.map((n) => n.id).sort(), "client").toEqual(erwartet);
      await kv("state:verwaltung", welt);
      try {
        expect(await soll(), "serveur").toEqual(alsSoll(js));
      } finally { await kv("state:verwaltung", WELT); }
    });
  }
  it("sans renouvellement, d3 alarme toujours (on ne masque rien)", async () => {
    const welt = { ...WELT, maDokumente: [D3] };
    expect(maLotWieClient(welt, MITARBEITER, TAG).map((n) => n.id)).toEqual(["dok-ablauf-ma:d3:2026-11-08:7"]);
    await kv("state:verwaltung", welt);
    try { expect((await soll()).map((x) => x.quelle_id)).toEqual(["dok-ablauf-ma:d3:2026-11-08:7"]); }
    finally { await kv("state:verwaltung", WELT); }
  });
});

describe("E6 ① · une seule cloche par fait, quel que soit le chemin", () => {
  it("le serveur écrit une ligne par (destinataire, id) ; m4 sans compte : aucune ligne, compté", async () => {
    const r = await lauf();
    const lot = maLotWieClient(WELT, MITARBEITER, TAG);
    expect(r).toMatchObject({ lauf: "gelaufen", soll: lot.length, zurueckgezogen: 0, ohne_empfaenger: 1 });
    const z = await zeilen();
    expect(z.length).toBe(lot.length - 1);
    expect(new Set(z.map((x) => x.empfaenger_id + "|" + x.quelle_id)).size).toBe(z.length);
    expect(z.filter((x) => x.empfaenger_id === MA1).map((x) => x.quelle_id).sort()).toEqual(
      ["dok-ablauf-ma:d1:2026-11-30:30", "dok-ablauf-ma:d2:2026-11-01:abgelaufen", "dok-ablauf-ma:d6:2026-11-05:7", "dok-ablauf-ma:d9:2026-11-20:30"]);
  });
  it("rejouer n'écrit rien", async () => {
    const vor = await zeilen();
    const r = await lauf();
    expect(r.geschrieben).toBe(0);
    expect(r.unveraendert).toBe(vor.length);
    expect(await zeilen()).toEqual(vor);
  });
  it("la passe de l'écran (Verwaltung) qui renvoie SON lot par glocke_senden n'écrit rien : « unveraendert »", async () => {
    const vor = await zeilen();
    const lot = maLotWieClient(WELT, MITARBEITER, TAG);
    await als(VW);
    const r = (await eins(`select public.glocke_senden($1::jsonb) r`, [JSON.stringify(lot)])).r;
    await ab();
    expect(r.geschrieben).toBe(0);
    expect(r.unveraendert).toBe(lot.length - 1);
    expect(r.ohne_empfaenger).toEqual(["dok-ablauf-ma:d10:2026-11-05:7"]);
    expect(await zeilen()).toEqual(vor);
  });
  it("dans l'autre ordre (l'écran d'abord, le serveur ensuite) : pas de seconde ligne", async () => {
    const neu = { ...WELT, maDokumente: [...DOKS, { id: "d14", mitarbeiterId: "m2", typId: "t2", ablaufAm: "2026-11-12", createdAt: "2026-07-01" }] };
    await kv("state:verwaltung", neu);
    const lot = maLotWieClient(neu, MITARBEITER, TAG).filter((n) => n.id.includes(":d14:"));
    expect(lot).toHaveLength(1);
    await als(VW);
    const r1 = (await eins(`select public.glocke_senden($1::jsonb) r`, [JSON.stringify(lot)])).r;
    await ab();
    expect(r1.geschrieben).toBe(1);
    const vor = await zeilen();
    const r2 = await lauf();
    expect(r2.geschrieben).toBe(0);
    expect(await zeilen()).toEqual(vor);
    expect(vor.filter((x) => x.quelle_id.includes(":d14:"))).toHaveLength(1);
  });
  it("la ligne est due à la chaîne push (empfaenger_id, push_* vides, moins de 6 h) et son lien mène au profil", async () => {
    const z = await eins(`select empfaenger_id is not null as emp, push_gesendet_am is null and push_ergebnis is null as offen,
      created_at > now() - interval '6 hours' as frisch, ziel from public.notifications where quelle_id = 'dok-ablauf-ma:d2:2026-11-01:abgelaufen'`);
    expect(z).toMatchObject({ emp: true, offen: true, frisch: true });
    expect(maZielTab(z.ziel)).toBe("profil");
  });
});

describe("E6 ① · paliers, retrait, source illisible, interrupteur", () => {
  it("le palier suivant sonne une fois ; l'ancien reste (comme la passe)", async () => {
    const r = await lauf("2026-11-24");        // d1 : 6 jours → palier 7
    expect(r.geschrieben).toBeGreaterThanOrEqual(1);
    const z = await zeilen();
    expect(z.filter((x) => x.quelle_id.startsWith("dok-ablauf-ma:d1:")).map((x) => [x.quelle_id, x.lebt]).sort()).toEqual(
      [["dok-ablauf-ma:d1:2026-11-30:30", true], ["dok-ablauf-ma:d1:2026-11-30:7", true]]);
    const r2 = await lauf("2026-11-24");
    expect(r2.geschrieben).toBe(0);
  });
  it("un document prolongé ou supprimé : ses cloches partent (veralteteAblaufMeldungen), les autres restent", async () => {
    const neu = { ...WELT, maDokumente: DOKS.map((d) => (d.id === "d1" ? { ...d, ablaufAm: "2027-05-01" }
      : d.id === "d2" ? { ...d, deletedAt: "2026-11-05T09:00:00Z" } : d)) };
    await kv("state:verwaltung", neu);
    const r = await lauf();
    expect(r.zurueckgezogen).toBe(2 + 1 + 2);   // d1 :30 et :7 · d2 · d14 :7 et :abgelaufen (sorti du monde)
    const z = await zeilen();
    expect(z.filter((x) => (x.quelle_id.includes(":d1:") || x.quelle_id.includes(":d2:")) && x.lebt)).toHaveLength(0);
    expect(z.filter((x) => x.quelle_id.includes(":d6:") && x.lebt)).toHaveLength(2);   // :7 (05.11) et :abgelaufen (24.11) restent
    await kv("state:verwaltung", WELT);
    await lauf();
    const z2 = await zeilen();
    expect(z2.filter((x) => x.quelle_id === "dok-ablauf-ma:d1:2026-11-30:30" && x.lebt)).toHaveLength(1);
    expect(new Set(z2.map((x) => x.empfaenger_id + "|" + x.quelle_id)).size).toBe(z2.length);
  });
  it("une cloche du BUREAU (dok-ablauf:) n'est jamais touchée", async () => {
    await db.exec(`select set_config('josan.intern', 'on', false);
      insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, quelle_id)
      values ('${VW}', 'dispo:verwaltung', 'dokument_ablauf', 'wichtig', 'Dokument läuft ab', 'dok-ablauf:dX:2026-11-01:7');
      select set_config('josan.intern', '', false);`);
    await lauf();
    expect((await eins(`select zurueckgezogen_am is null as lebt from public.notifications where quelle_id = 'dok-ablauf:dX:2026-11-01:7'`)).lebt).toBe(true);
  });
  it("source illisible (texte cassé, maDokumente pas une liste) : ni sonner ni balayer (n°266)", async () => {
    const vor = await zeilen();
    await kv("state:verwaltung", "{kaputt");
    expect((await lauf()).lauf).toBe("quelle_unlesbar");
    await kv("state:verwaltung", { ...WELT, maDokumente: { kaputt: true } });
    expect((await lauf()).lauf).toBe("quelle_unlesbar");
    expect(await zeilen()).toEqual(vor);
    await kv("state:verwaltung", WELT);
  });
  it("interrupteur read_from[\"dokumente:fristen_server\"] = « aus » : rien", async () => {
    const n = (await eins(`select count(*)::int n from public.app_config where key = 'read_from'`)).n;
    if (n === 0) await db.exec(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb)`);
    await db.exec(`update public.app_config set value = value || '{"dokumente:fristen_server":"aus"}'::jsonb where key = 'read_from'`);
    expect((await lauf()).lauf).toBe("aus");
    await db.exec(`update public.app_config set value = value - 'dokumente:fristen_server' where key = 'read_from'`);
    expect((await lauf()).lauf).toBe("gelaufen");
  });
  it("le script trocken tourne en lecture seule et compte ce qui serait écrit", async () => {
    const sql = fs.readFileSync(path.join(process.cwd(), "docs/BUSINESS-AUDIT-20261104-E6/1-ma-fristen-glocken-trocken.sql"), "utf8")
      .replace(/,\s*'cron', \(select[^\n]*\n/, "\n")
      // AUDIT-SERVEUR 09.11 : le script de prod lit « aujourd'hui » (défaut de
      // p_heute) ; le banc compare à TAG. Sans fixer le jour ici, le banc
      // change de verdict avec le calendrier (vert le 05.11, rouge le 09.11 :
      // 7 au lieu de 6). Même comparaison, même exigence, jour figé.
      .replace("public.dok_ablauf_ma_soll()", `public.dok_ablauf_ma_soll('${TAG}'::date)`)
      .replace("public.uw_faellig_soll()", `public.uw_faellig_soll('${TAG}'::date)`);
    await db.exec("begin transaction read only");
    let r;
    try { r = (await db.exec(sql)).at(-1).rows[0].jsonb_build_object; } finally { await db.exec("rollback"); }
    expect(r.dokumente.soll).toBe(maLotWieClient(WELT, MITARBEITER, TAG).length);
    expect(r.dokumente.faelle.identisch).toBeGreaterThan(0);
    expect(r.schalter).toBeTruthy();
  });
  it("la tâche quotidienne est planifiée (pg_cron, heure décalée)", () => {
    const m = fs.readFileSync(path.join(MIG, "20261105040300_audit_e6_ma_fristen_takt.sql"), "utf8");
    expect(m).toMatch(/cron\.schedule\('ma-fristen-glocken', '23 6 \* \* \*',\s*\$job\$ select public\.ma_fristen_glocken\(\) \$job\$\)/);
  });
});
