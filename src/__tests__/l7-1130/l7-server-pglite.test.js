// ============================================================
//  L7 · 30.11.2026 — QUALITÉ, COORDINATION, COMMUNICATION : les trois portes serveur du lot.
//   ① C46 : team_anforderung_antworten refuse « Tankbeleg / LN senden » sans pièce (20261130130000) ;
//   ② C43 : l'escalade d'une Aufgabe sans réponse part de la Wächter-Uhr, même cloche que le navigateur,
//      derrière read_from["koordination:eskalation_server_1130"] (20261130131000) ;
//   ③ C44 : une Vertagung échue sonne chez son besitzer (notify:auto_taeglich_vertagung_1130) ;
//   ④ C48 : un Aushang non signé est relancé aux Mitarbeiter actifs (notify:auto_taeglich_aushang_1130)
//      (20261130132000).
//  L7_ROT=1 : le monde SANS les trois migrations — le banc doit être rouge.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";
import { eskalationsFaelligeAufgaben, aufgabePoseur } from "../../modules/koordination/logic.js";
import { aufgabeEskalationNotifikationen } from "../../modules/notifications/ereignisse.js";

const L7 = ["20261130130000_l7_anforderung_beleg_pflicht.sql", "20261130131000_l7_aufgabe_eskalation_server.sql",
  "20261130132000_l7_rappels_vertagung_aushang.sql"];
const ROT = process.env.L7_ROT === "1";
const TAG = "2026-12-10";
const JETZT = "2026-12-10T09:00:00.000Z";
let db;
let ver = 71130;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function kv(key, wert) {
  ver += 1;
  await db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(wert), ver]);
}
const schalter = (k, w) => db.exec(`update public.app_config set value = ${w == null ? `value - '${k}'` : `value || '{"${k}":"${w}"}'::jsonb`} where key = 'read_from'`);
const glocken = (praefix) => q(`select n.empfaenger_id, n.an, n.quelle_id, n.typ, n.prioritaet::text p, n.titel, n.text, n.ziel, n.zurueckgezogen_am is null lebt
  from public.notifications n where n.quelle_id like $1 order by n.quelle_id, n.empfaenger_id`, [praefix]);
const inStunden = (h) => new Date(Date.now() + h * 3600e3).toISOString();

const TODOS = [
  { id: "e1", quelle: "zugewiesen", status: "offen", zugewiesenVon: "teamleiter", besitzerRolle: "lohn", titel: "Abrechnung prüfen",
    createdAt: "2026-12-09T07:00:00.000Z", deadline: "2026-12-12T00:00:00.000Z" },                               // 26 h : due
  { id: "e2", quelle: "zugewiesen", status: "in_arbeit", zugewiesenVon: "teamleiter", titel: "Läuft", createdAt: "2026-12-01T07:00:00.000Z" },
  { id: "e3", quelle: "zugewiesen", status: "offen", zugewiesenVon: "teamleiter", titel: "Frisch", createdAt: "2026-12-10T07:00:00.000Z" },
  { id: "e4", quelle: "zugewiesen", status: "offen", zugewiesenVon: "teamleiter", titel: "Organisiert", organisationStatus: "vorgeschlagen",
    createdAt: "2026-12-01T07:00:00.000Z" },
  { id: "e5", quelle: "selbst", status: "offen", titel: "Eigene", createdAt: "2026-12-01T07:00:00.000Z" },
  { id: "e6", quelle: "zugewiesen", status: "zugewiesen", gesetztVon: "Kein Profil", titel: "", createdAt: "2026-12-08T07:00:00.000Z" },
];

beforeAll(async () => {
  for (const f of L7) expect(migrationsListe()).toContain(f);
  db = await weltAufbauen({ ohne: ROT ? L7 : [] });
  await db.exec(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing`);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("① C46 · une Anforderung Tankbeleg / LN ne se ferme qu'avec sa pièce", () => {
  it("réponse vide refusée (22023) pour ln et tankbeleg ; avec beleg : erledigt ; les autres types inchangés", async () => {
    const stellen = (id, typ) => als(db, "tom", () => eins(db, "select public.team_anforderung_stellen($1, $2, $3::timestamptz, $4::text[], '{}'::jsonb) r",
      [id, typ, inStunden(30), [KONTEN.anna.sub]]));
    await stellen("l7-ln", "ln_anfordern");
    await stellen("l7-tb", "tankbeleg_anfordern");
    await stellen("l7-vf", "verfuegbarkeit_abfragen");
    const antw = (id, a) => als(db, "anna", () => code(db.query("select public.team_anforderung_antworten($1, $2::jsonb)", [id, JSON.stringify(a)])));
    expect(await antw("l7-ln", {})).toBe("22023");
    expect(await antw("l7-tb", { text: "erledigt" })).toBe("22023");
    const st = async (id) => (await eins(db, "select status from public.team_anforderung_empfaenger where anforderung_id = $1", [id])).status;
    expect(await st("l7-ln")).toBe("offen");
    expect(await st("l7-tb")).toBe("offen");
    expect(await antw("l7-ln", { beleg: "datei-1" })).toBe("ok");
    expect(await antw("l7-tb", { beleg: "tx-9" })).toBe("ok");
    expect(await st("l7-ln")).toBe("erledigt");
    expect(await antw("l7-vf", {})).toBe("ok");                 // un autre type : comme avant
    expect(await st("l7-vf")).toBe("erledigt");
  });
});

describe("② C43 · l'escalade d'une Aufgabe sans réponse part du serveur", () => {
  it("le soll serveur = la règle et la fabrique du navigateur, cloche pour cloche", async () => {
    await kv("state:koordination", { todos: TODOS, ziele: [], berichte: [] });
    const js = aufgabeEskalationNotifikationen(eskalationsFaelligeAufgaben(TODOS, new Date(JETZT)), { poseurVon: aufgabePoseur })
      .map((n) => ({ quelle_id: n.id, an: n.an, titel: n.titel, text: n.text })).sort((a, b) => (a.quelle_id < b.quelle_id ? -1 : a.quelle_id > b.quelle_id ? 1 : 0));   // ordre octet (collate "C")
    expect(js.map((x) => x.quelle_id)).toEqual(["aufgabe-eskal:e1:chefin:lohn", "aufgabe-eskal:e1:teamleiter:lohn",   // F1 (30.11, 193000) : le porteur dans l'id
      "aufgabe-eskal:e6:Kein Profil", "aufgabe-eskal:e6:chefin"]);   // un poseur qui n'est pas un profil : la règle du navigateur, telle quelle
    const srv = await q("select quelle_id, an, titel, text from public.aufgabe_eskalation_soll($1::timestamptz) order by quelle_id collate \"C\"", [JETZT]);
    expect(srv).toEqual(js);
  });

  it("AUS : rien n'est écrit ; EIN : la cloche kritisch chez le poseur, une seule même au second passage ; l'Aufgabe qui répond la retire", async () => {
    const lauf = async () => (await eins(db, "select public.aufgabe_eskalation_fuehren($1::timestamptz) r", [JETZT])).r;
    expect(await lauf()).toEqual({ lauf: "aus" });
    expect(await glocken("aufgabe-eskal:%")).toHaveLength(0);
    await schalter("koordination:eskalation_server_1130", "an");
    const r1 = await lauf();
    expect(r1).toMatchObject({ lauf: "gelaufen", soll: 4, geschrieben: 1 });   // dispo:teamleiter = tom ; ni chefin ni « Kein Profil » n'ont de compte
    const g = await glocken("aufgabe-eskal:%");
    expect(g).toEqual([expect.objectContaining({ empfaenger_id: KONTEN.tom.sub, an: "dispo:teamleiter", quelle_id: "aufgabe-eskal:e1:teamleiter:lohn",
      typ: "aufgabe_eskaliert", p: "kritisch", ziel: { view: "ueberwachung" }, lebt: true })]);
    expect(g[0].text).toBe("Abrechnung prüfen — Lohnbuchhaltung hat seit über 24 Stunden nicht reagiert: keine Organisation vorgeschlagen, kein Status gesetzt. Frist: 12.12.2026.");
    expect(await lauf()).toMatchObject({ geschrieben: 0, unveraendert: 1 });
    await kv("state:koordination", { todos: TODOS.map((t) => (t.id === "e1" ? { ...t, status: "in_arbeit" } : t)), ziele: [], berichte: [] });
    expect(await lauf()).toMatchObject({ zurueckgezogen: 1 });
    expect((await glocken("aufgabe-eskal:%"))[0].lebt).toBe(false);
  });

  it("la Wächter-Uhr porte l'étape (letzte_zahlen.aufgabe_eskalation)", async () => {
    await db.exec("update public.waechter_uhr set aktiv = true where id = 1");
    await eins(db, "select public.waechter_uhr_ticken() r");
    const z = (await eins(db, "select letzte_zahlen z from public.waechter_uhr where id = 1")).z;
    expect(z).toHaveProperty("aufgabe_eskalation");
    expect(z.aufgabe_eskalation).toMatchObject({ lauf: "gelaufen" });
  });
});

describe("③ C44 · une Vertagung échue revient à son Abteilung", () => {
  const V = (id, bis, extra = {}) => ({ lfd: `${id}|vertagt|${bis}`, id, art: "vertagt", bis, grund: "Angebot abwarten",
    wer: "GF", zeit: "2026-12-01T10:00:00.000Z", besitzer: "teamleiter", text: `Fall ${id}`, ...extra });
  it("AUS : rien ; EIN : seule la Vertagung échue, vivante et non fermée sonne, une fois par jour", async () => {
    await kv("state:koordination", { todos: [], ziele: [], berichte: [],
      entscheidungen: [{ id: "D4", grund: "erledigt" }],
      entscheidungAufschuebe: [
        V("D1", "2026-12-08"),                                                   // échue depuis 2 jours → sonne
        V("D2", "2026-12-11"),                                                   // demain
        V("D3", "2026-11-20"),                                                   // trop ancienne
        V("D4", "2026-12-10"),                                                   // fermée
        V("D5", "2026-12-09"), V("D5", "2026-12-20", { zeit: "2026-12-05T10:00:00.000Z" }),   // re-vertagée
        V("D6", "2026-12-10", { zurueckgezogen: true }),                         // retirée
        { ...V("D7", "2026-12-10"), art: "abgelehnt" },                          // un refus n'a pas de retour
      ] });
    await schalter("notify:auto_taeglich", "an");
    const lauf = async () => (await eins(db, "select public.notify_auto_taeglich($1::date) r", [TAG])).r;
    const r0 = await lauf();
    expect(r0.arten || {}).not.toHaveProperty("vertagung");
    await schalter("notify:auto_taeglich_vertagung_1130", "an");
    const r1 = await lauf();
    expect(r1.arten).toMatchObject({ vertagung: 1 });
    const g = await glocken("auto-taeglich:%:vertagung:%");
    expect(g).toEqual([expect.objectContaining({ an: "dispo:teamleiter", empfaenger_id: KONTEN.tom.sub,
      quelle_id: `auto-taeglich:${TAG}:vertagung:D1:2026-12-08`, typ: "entscheidung_vertagung_faellig", ziel: { view: "koord" }, lebt: true })]);
    expect(g[0].titel).toBe("Vertagung abgelaufen — Entscheidung wieder offen");
    expect(g[0].text).toBe("„Fall D1“ war bis 08.12.2026 vertagt und steht wieder zur Entscheidung (Grund der Vertagung: Angebot abwarten).");
    expect((await lauf()).arten).toMatchObject({ vertagung: 0 });            // second passage : rien de neuf
    await schalter("notify:auto_taeglich_vertagung_1130", null);
  });
});

describe("④ C48 · un Aushang non signé est relancé aux Mitarbeiter actifs", () => {
  it("AUS : rien ; EIN : jours 1..7, la version en vigueur, comptes actifs seulement, pas de doublon avec « Erinnern »", async () => {
    await kv("state:anschlaege", { items: [
      { id: "A1", titel: "Neue PSA-Regel", zielgruppe: "alle", ts: "2026-12-08T08:00:00.000Z", gueltigBis: null },
      { id: "A2", titel: "Nur Büro", zielgruppe: ["dispo"], ts: "2026-12-08T08:00:00.000Z" },
      { id: "A3", titel: "Abgelaufen", zielgruppe: "alle", ts: "2026-12-08T08:00:00.000Z", gueltigBis: "09.12.2026" },
      { id: "A4", titel: "Heute neu", zielgruppe: "alle", ts: "2026-12-10T06:00:00.000Z" },
      { id: "A5", titel: "Geändert", zielgruppe: ["mitarbeiter"], ts: "2026-11-01T08:00:00.000Z", inhaltGeaendertAm: "2026-12-07T08:00:00.000Z" },
      { id: "A6", titel: "Zu alt", zielgruppe: "alle", ts: "2026-11-01T08:00:00.000Z" },
    ] });
    await kv("state:anschlag_lesungen", {
      A1: { "ben-b": "2026-12-08T09:00:00.000Z" },
      A5: { "anna-a": { wann: "2026-12-08T09:00:00.000Z", stand: "2026-12-07T08:00:00.000Z" }, "ben-b": "2026-11-02T09:00:00.000Z" },
    });
    const lauf = async () => (await eins(db, "select public.notify_auto_taeglich($1::date) r", [TAG])).r;
    expect((await lauf()).arten || {}).not.toHaveProperty("aushang");
    await schalter("notify:auto_taeglich_aushang_1130", "an");
    const r = await lauf();
    expect(r.arten).toMatchObject({ aushang: 2 });
    const g = await glocken("auto-taeglich:%:aushang:%");
    expect(g.map((x) => [x.quelle_id, x.empfaenger_id, x.typ, x.titel, x.text])).toEqual([
      [`auto-taeglich:${TAG}:aushang:A1:ma:anna-a`, KONTEN.anna.sub, "anschlag_erinnerung", "Lesebestätigung fehlt", "Neue PSA-Regel"],
      [`auto-taeglich:${TAG}:aushang:A5:ma:ben-b`, KONTEN.ben.sub, "anschlag_erinnerung", "Lesebestätigung fehlt", "Geändert"],
    ]);
    expect(g.every((x) => x.ziel && x.ziel.tab === "chat")).toBe(true);
    // le clic « Erinnern » du jour (anschlag_erinnerung:<id>:<an>) : pas de second rappel le lendemain matin du même jour
    await db.exec(`select set_config('josan.intern', 'on', false);
      insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, ziel, quelle_id, created_at)
      values ('${KONTEN.anna.sub}', 'ma:anna-a', 'anschlag_erinnerung', 'wichtig', 'Lesebestätigung fehlt', 'Neue PSA-Regel', '{"tab":"chat"}',
              'anschlag_erinnerung:A1:ma:anna-a', '2026-12-11T07:00:00Z');
      select set_config('josan.intern', '', false);`);
    const r2 = (await eins(db, "select public.notify_auto_taeglich('2026-12-11'::date) r")).r;
    expect(r2.arten).toMatchObject({ aushang: 3 });                         // A4 entre dans sa fenêtre (jour 1) ; A1 chez anna : déjà relancé ce jour
    const g2 = (await glocken("auto-taeglich:2026-12-11:aushang:%")).map((x) => x.quelle_id);
    expect(g2).toEqual(["auto-taeglich:2026-12-11:aushang:A4:ma:anna-a", "auto-taeglich:2026-12-11:aushang:A4:ma:ben-b",
      "auto-taeglich:2026-12-11:aushang:A5:ma:ben-b"]);
    expect((await glocken(`auto-taeglich:${TAG}:aushang:%`)).every((x) => !x.lebt)).toBe(true);   // la veille : retirée, jamais supprimée
  });
});
