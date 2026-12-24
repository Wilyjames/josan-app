// ============================================================
//  AUDIT 05.11.2026 · LOT E3 · AUD-D12-006 (partie 2) — les cloches Unterkunft
//  « Miete » / « Vertrag » produites CÔTÉ SERVEUR, sans doublon avec l'écran
//  (migration 20261105010200_audit_e3_unterkunft_fristen_glocken.sql).
//
//  L'AUTORITÉ est l'écran : le banc compose le lot EXACTEMENT comme l'effet de
//  UnterkunftUebersicht.jsx l.407-460 (mêmes fonctions du module : zahlungStatus,
//  zahlungDifferenz, datumDe, kuendigungsDeadline, vertragGlockeTitel, euro,
//  mêmes destinataires) ; une garde de source vérifie que les gabarits copiés
//  sont toujours ceux du JSX (si l'écran dérive, le banc rougit).
//  Puis : ① uk_fristen_soll = le lot de l'écran, champ pour champ ;
//  ② le serveur écrit une ligne par (destinataire, id) ; rejouer n'écrit rien ;
//  ③ l'écran qui renvoie son lot par glocke_senden n'écrit RIEN (« unveraendert »),
//  et dans l'autre ordre non plus : une seule cloche par fait ; ④ le retrait suit
//  raeumeAuf ; ⑤ source illisible → rien (n°266) ; ⑥ interrupteur.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { zahlungStatus, zahlungDifferenz, datumDe, kuendigungsDeadline, vertragGlockeTitel } from "../../modules/unterkunft/logic.js";
import { UNTERKUNFT_ZAHLUNG_EMPFAENGER, UNTERKUNFT_VERTRAG_EMPFAENGER } from "../../modules/unterkunft/repository.js";
import { euro } from "../../lib/format.js";
import { tt } from "../../i18n.js";

const TAG = "2026-11-05";
const JSX = fs.readFileSync(path.join(process.cwd(), "src/modules/unterkunft/components/UnterkunftUebersicht.jsx"), "utf8");

// --- le lot de l'écran, recopié de l'effet (UnterkunftUebersicht.jsx l.292-320 et l.413-460) ---
function vertragsAlarmWieSchirm(vertraege, unterkuenfte, regeln, tag) {
  const warnRoh = regeln.vertragWarnTage;
  const warnZahl = warnRoh == null || String(warnRoh).trim() === "" ? NaN : Number(warnRoh);
  const warnTage = Number.isFinite(warnZahl) && warnZahl >= 0 ? warnZahl : 60;
  const out = [];
  for (const v of vertraege || []) {
    if ((v.status || "Aktiv") === "Beendet" || v.status === "Storniert") continue;
    const haus = unterkuenfte.find((u) => u.id === v.unterkunftId);
    const rest = v.bis ? Math.round((new Date(v.bis + "T00:00:00") - new Date(tag + "T00:00:00")) / 86400000) : null;
    if (rest != null && rest >= 0 && rest <= warnTage) out.push({ v, haus, art: "ablauf", tage: rest });
    const kd = kuendigungsDeadline(v);
    if (kd) {
      const kr = Math.round((new Date(kd + "T00:00:00") - new Date(tag + "T00:00:00")) / 86400000);
      if (kr >= 0 && kr <= warnTage) out.push({ v, haus, art: "kuendigung", tage: kr, deadline: kd });
    }
  }
  return out.sort((a, b) => a.tage - b.tage);
}
function lotWieSchirm({ unterkuenfte, zahlungen, vertraege, regeln }, tag) {
  const lot = [];
  const faelligkeiten = (zahlungen || []).map((z) => ({ z, status: zahlungStatus(z, tag) }))
    .filter((x) => ["Fällig", "Überfällig", "Teilbezahlt", "In Klärung"].includes(x.status));
  for (const { z, status } of faelligkeiten) {
    if (status !== "Überfällig" && status !== "Fällig") continue;
    const haus = unterkuenfte.find((u) => u.id === z.unterkunftId);
    for (const drole of UNTERKUNFT_ZAHLUNG_EMPFAENGER) {
      lot.push({ id: `uk-zahlung:${drole}:${z.id}`, an: "dispo:" + drole,
        typ: status === "Überfällig" ? "unterkunft_zahlung_ueberfaellig" : "unterkunft_zahlung_faellig",
        prioritaet: status === "Überfällig" ? "wichtig" : "info",
        titel: `${tt("Miete")} ${tt(status)}: ${haus ? haus.name : z.monat}`,
        text: `${datumDe(z.monat || z.faelligAm)} · ${euro(zahlungDifferenz(z))} ${tt("offen")}`,
        ziel: { view: "unterkunft" } });
    }
  }
  for (const a of vertragsAlarmWieSchirm(vertraege, unterkuenfte, { vertragWarnTage: 60, ...regeln }, tag)) {
    for (const drole of UNTERKUNFT_VERTRAG_EMPFAENGER) {
      lot.push({ id: `uk-vertrag:${drole}:${a.art}:${a.v.id}`, an: "dispo:" + drole,
        typ: a.art === "ablauf" ? "unterkunft_vertrag_ablauf" : "unterkunft_kuendigungsfrist",
        prioritaet: a.tage <= 14 ? "wichtig" : "info",
        titel: vertragGlockeTitel(a),
        text: `${a.haus ? a.haus.name : a.v.unterkunftId} · ${a.v.partner || ""} · ${tt("bis")} ${a.v.bis || "—"}`,
        ziel: { view: "unterkunft" } });
    }
  }
  return lot;
}

// --- le monde ---
const WELT = {
  unterkuenfte: [{ id: "h1", name: "Haus Nord" }, { id: "h2" }, { id: 3, name: "Zahl-Haus" }],
  zahlungen: [
    { id: "z1", unterkunftId: "h1", monat: "2026-10", faelligAm: "2026-10-03", betragSoll: 1200, betragIst: 0 },
    { id: "z2", unterkunftId: "h2", monat: "2026-11", faelligAm: TAG, betragSoll: "850.5" },
    { id: "z3", unterkunftId: "h1", monat: "2026-09", faelligAm: "2026-09-03", betragSoll: 1200, betragIst: 100 },
    { id: "z4", unterkunftId: "h1", monat: "2026-08", faelligAm: "2026-08-03", betragSoll: 1200, status: " In  Klärung " },
    { id: "z5", unterkunftId: "h1", monat: "2026-07", faelligAm: "2026-07-03", betragSoll: 1200, betragIst: 1200 },
    { id: "z6", unterkunftId: "h1", monat: "2026-12", faelligAm: "2026-12-03", betragSoll: 1200 },
    { id: "z7", unterkunftId: "hX", monat: "", faelligAm: "2026-09-01", betragSoll: 1234567.891 },
    { id: "z8", unterkunftId: "h1", monat: "2026-06", faelligAm: "2026-06-03", betragSoll: 0, betragIst: -50 },
    { id: 9, unterkunftId: 3, faelligAm: "2026-11-04T23:00:00Z", betragSoll: "1.200" },
    { id: "z10", unterkunftId: "h1", monat: "2026-05", faelligAm: "2026-05-03", betragSoll: 0.285 },
    { id: "z11", unterkunftId: "h1", faelligAm: "", betragSoll: 500 },
  ],
  vertraege: [
    { id: "v1", unterkunftId: "h1", partner: "Vermieter A", bis: "2026-11-30", kuendigungsfristTage: 30, status: "Aktiv" },
    { id: "v2", unterkunftId: "h2", partner: "Vermieter B", bis: "2026-11-12", kuendigungsfristTage: 3 },
    { id: "v3", unterkunftId: "h1", bis: "2026-11-20", status: "Beendet" },
    { id: "v4", unterkunftId: "h1", bis: "2026-11-20", status: "Storniert" },
    { id: "v5", unterkunftId: "h1", partner: "ohne Ende" },
    { id: "v6", unterkunftId: "hZ", bis: "2027-01-03", kuendigungsfristTage: "10" },
    { id: "v7", unterkunftId: "h1", bis: "2027-01-05" },
    { id: "v8", unterkunftId: 3, partner: "Überlauf", bis: "2026-11-31" },
    { id: "v9", unterkunftId: "h1", bis: TAG, kuendigungsfristTage: 2.5 },
  ],
  regeln: {},
};

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
let ver = 8100;
async function kv(key, wert) {
  ver += 1;
  await db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
    on conflict (key) do update set value = excluded.value, version = excluded.version`,
  [key, typeof wert === "string" ? wert : JSON.stringify(wert), ver]);
}
async function weltSetzen(w) {
  await kv("state:unterkunft", { unterkuenfte: w.unterkuenfte });
  await kv("state:unterkunft_zahlungen", { zahlungen: w.zahlungen });
  await kv("state:unterkunft_vertraege", { vertraege: w.vertraege });
  await kv("state:unterkunft_regeln", w.regeln);
}
const UK = "00000000-0000-4000-8000-00000000e3a1";
const VW = "00000000-0000-4000-8000-00000000e3a2";
const MS = "00000000-0000-4000-8000-00000000e3a3";
const als = (sub) => db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
const lauf = async () => (await eins(`select public.uk_fristen_glocken($1::date) r`, [TAG])).r;
const ukZeilen = async () => q(`select empfaenger_id, quelle_id, typ, prioritaet::text, titel, text, ziel, zurueckgezogen_am is null as lebt
  from public.notifications where quelle_id like 'uk-zahlung:%' or quelle_id like 'uk-vertrag:%' order by 1, 2`);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await db.exec(`
    insert into auth.users (id, email) values ('${UK}', 'uk@e3.test'), ('${VW}', 'vw@e3.test'), ('${MS}', 'ms@e3.test');
    insert into public.profiles (id, email, role, drole, droles, aktiv) values
      ('${UK}', 'uk@e3.test', 'disposition', 'unterkunft', '{}', true),
      ('${VW}', 'vw@e3.test', 'disposition', 'verwaltung', '{}', true),
      ('${MS}', 'ms@e3.test', 'disposition', 'master', '{}', true);
  `);
  await weltSetzen(WELT);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("garde de source : le banc compose le lot comme le JSX", () => {
  it("les gabarits recopiés sont ceux de l'écran", () => {
    for (const stueck of [
      "const id = `uk-zahlung:${drole}:${z.id}`;",
      'typ: status === "Überfällig" ? "unterkunft_zahlung_ueberfaellig" : "unterkunft_zahlung_faellig",',
      'prioritaet: status === "Überfällig" ? "wichtig" : "info",',
      'titel: `${tt("Miete")} ${tt(status)}: ${haus ? haus.name : z.monat}`,',
      'text: `${datumDe(z.monat || z.faelligAm)} · ${euro(zahlungDifferenz(z))} ${tt("offen")}`,',
      "const id = `uk-vertrag:${drole}:${a.art}:${a.v.id}`;",
      'typ: a.art === "ablauf" ? "unterkunft_vertrag_ablauf" : "unterkunft_kuendigungsfrist",',
      'prioritaet: a.tage <= 14 ? "wichtig" : "info",',
      "titel: vertragGlockeTitel(a),",
      'text: `${a.haus ? a.haus.name : a.v.unterkunftId} · ${a.v.partner || ""} · ${tt("bis")} ${a.v.bis || "—"}`,',
      'if (status !== "Überfällig" && status !== "Fällig") continue;',
      'if ((v.status || "Aktiv") === "Beendet" || v.status === "Storniert" || vertragFortgesetzt(v, vertraege)) continue;',   // 24.12 : la suite déjà signée ne sonne plus ; même règle au serveur, 20261224005500
      "const warnTage = Number.isFinite(warnZahl) && warnZahl >= 0 ? warnZahl : 60;",
      'const rest = v.bis ? Math.round((new Date(v.bis + "T00:00:00") - new Date(tag + "T00:00:00")) / 86400000) : null;',
      "if (rest != null && rest >= 0 && rest <= warnTage)",
      'const kr = Math.round((new Date(kd + "T00:00:00") - new Date(tag + "T00:00:00")) / 86400000);',
      "if (kr >= 0 && kr <= warnTage) out.push({ v, haus, art: \"kuendigung\", tage: kr, deadline: kd });",
      'ziel: { view: "unterkunft" } });',
    ]) expect(JSX.includes(stueck), stueck).toBe(true);
    expect(UNTERKUNFT_ZAHLUNG_EMPFAENGER).toEqual(["unterkunft", "verwaltung"]);
    expect(UNTERKUNFT_VERTRAG_EMPFAENGER).toEqual(["unterkunft", "verwaltung"]);
  });
});

describe("AUD-D12-006 · uk_fristen_soll = le lot de l'écran", () => {
  const vergleich = async (welt) => {
    const js = lotWieSchirm(welt, TAG).map(({ id, an, typ, prioritaet, titel, text }) => ({ quelle_id: id, an, typ, prioritaet, titel, text }));
    const sql = await q(`select quelle_id, an, typ, prioritaet, titel, text from public.uk_fristen_soll($1::date)`, [TAG]);
    const ord = (a, b) => (a.quelle_id < b.quelle_id ? -1 : a.quelle_id > b.quelle_id ? 1 : 0);
    expect(sql.sort(ord)).toEqual(js.sort(ord));
    return js;
  };
  it("monde varié (Überfällig, Fällig, Teil/Bezahlt, In Klärung, milliers, flottants, ids nombre, maisons sans nom, fenêtres, débordement de date)", async () => {
    const js = await vergleich(WELT);
    expect(js.length).toBeGreaterThanOrEqual(20);
    expect(js.map((x) => x.titel)).toEqual(expect.arrayContaining(["Miete Überfällig: Haus Nord", "Miete Fällig: undefined", "Vertrag endet 01.12.2026: Zahl-Haus"]));
    expect(js.map((x) => x.text)).toEqual(expect.arrayContaining(["01.09.2026 · 1.234.567,89 € offen", "05.2026 · 0,28 € offen"]));
  });
  it("fenêtre réglée à 0 (« un zéro réglé est un réglage ») et à « 30 » (texte)", async () => {
    await weltSetzen({ ...WELT, regeln: { vertragWarnTage: 0 } });
    await vergleich({ ...WELT, regeln: { vertragWarnTage: 0 } });
    await weltSetzen({ ...WELT, regeln: { vertragWarnTage: "30" } });
    await vergleich({ ...WELT, regeln: { vertragWarnTage: "30" } });
    await weltSetzen({ ...WELT, regeln: { vertragWarnTage: "" } });
    await vergleich({ ...WELT, regeln: { vertragWarnTage: "" } });
    await weltSetzen(WELT);
  });
});

describe("AUD-D12-006 · une seule cloche par fait, quel que soit le chemin", () => {
  it("le serveur écrit une ligne par (destinataire, id) ; le master reçoit les deux familles", async () => {
    const r = await lauf();
    const lot = lotWieSchirm(WELT, TAG);
    expect(r).toMatchObject({ lauf: "gelaufen", soll: lot.length, zurueckgezogen: 0 });
    const z = await ukZeilen();
    // unterkunft + verwaltung reçoivent chacun leur moitié ; le master les deux
    expect(z.length).toBe(lot.length * 2);
    const paare = new Set(z.map((x) => x.empfaenger_id + "|" + x.quelle_id));
    expect(paare.size).toBe(z.length);
    expect(z.filter((x) => x.empfaenger_id === MS).length).toBe(lot.length);
  });
  it("rejouer le lot serveur n'écrit rien", async () => {
    const vor = await ukZeilen();
    const r = await lauf();
    expect(r.geschrieben).toBe(0);
    expect(r.unveraendert).toBe(vor.length);
    expect(await ukZeilen()).toEqual(vor);
  });
  it("l'écran qui renvoie SON lot (glocke_senden) n'écrit rien : « unveraendert », aucune ligne de plus", async () => {
    const vor = await ukZeilen();
    await als(UK);
    const r = (await eins(`select public.glocke_senden($1::jsonb) r`, [JSON.stringify(lotWieSchirm(WELT, TAG))])).r;
    await db.exec(`select set_config('request.jwt.claims', '', false)`);
    const nach = await ukZeilen();
    expect(nach.filter((x, i) => JSON.stringify(x) !== JSON.stringify(vor[i]))).toEqual([]);
    expect(r.geschrieben).toBe(0);
    expect(r.unveraendert).toBe(lotWieSchirm(WELT, TAG).length);
  });
  it("dans l'autre ordre (l'écran d'abord, le serveur ensuite) : pas de seconde ligne non plus", async () => {
    const neu = { ...WELT, zahlungen: [...WELT.zahlungen, { id: "z12", unterkunftId: "h1", monat: "2026-04", faelligAm: "2026-04-03", betragSoll: 99 }] };
    await weltSetzen(neu);
    await als(VW);
    const r1 = (await eins(`select public.glocke_senden($1::jsonb) r`, [JSON.stringify(lotWieSchirm(neu, TAG))])).r;
    await db.exec(`select set_config('request.jwt.claims', '', false)`);
    expect(r1.geschrieben).toBe(2);           // uk-zahlung:unterkunft:z12, uk-zahlung:verwaltung:z12
    const vor = await ukZeilen();
    const r2 = await lauf();
    expect(r2.geschrieben).toBe(0);
    expect(await ukZeilen()).toEqual(vor);
    const z12 = vor.filter((x) => x.quelle_id.endsWith(":z12"));
    expect(z12.length).toBe(4);               // unterkunft, verwaltung, master ×2
  });
});

describe("AUD-D12-006 · retrait (raeumeAuf), source illisible, interrupteur", () => {
  it("un loyer encaissé : SA cloche se retire, les autres restent, une autre famille n'est pas touchée", async () => {
    await db.exec(`select set_config('josan.intern', 'on', false);
      insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, quelle_id)
      values ('${UK}', 'dispo:unterkunft', 'unterkunft_kapazitaet_unzureichend', 'info', 'Kapazität', 'uk-kap:unterkunft:h1');
      select set_config('josan.intern', '', false);`);
    const welt = { ...WELT, zahlungen: WELT.zahlungen.map((z) => (z.id === "z1" ? { ...z, betragIst: 1200 } : z)) };
    await weltSetzen(welt);
    const r = await lauf();
    expect(r.zurueckgezogen).toBe(4 + 4);     // z1 et z12 (sorti du monde) : chacun unterkunft, verwaltung, master ×2
    const z = await ukZeilen();
    expect(z.filter((x) => x.quelle_id.endsWith(":z1") && x.lebt)).toHaveLength(0);
    expect(z.filter((x) => x.quelle_id.endsWith(":z2") && x.lebt).length).toBe(4);
    expect((await eins(`select zurueckgezogen_am is null as lebt from public.notifications where quelle_id = 'uk-kap:unterkunft:h1'`)).lebt).toBe(true);
    // le fait revient (impayé de nouveau) : la cloche revient, pas de doublon
    await weltSetzen(WELT);
    await lauf();
    const z2 = await ukZeilen();
    expect(z2.filter((x) => x.quelle_id.endsWith(":z1") && x.lebt).length).toBe(4);
    expect(new Set(z2.map((x) => x.empfaenger_id + "|" + x.quelle_id)).size).toBe(z2.length);
  });
  it("source illisible : le serveur ne sonne ni ne balaie (n°266)", async () => {
    const vor = await ukZeilen();
    await kv("state:unterkunft_zahlungen", "{kaputt");
    const r = await lauf();
    expect(r.lauf).toBe("quelle_unlesbar");
    expect(await ukZeilen()).toEqual(vor);
    await weltSetzen(WELT);
  });
  it("interrupteur read_from[\"unterkunft:fristen_server\"] = « aus » : rien", async () => {
    await db.exec(`update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"unterkunft:fristen_server":"aus"}'::jsonb where key = 'read_from'`);
    const n = (await eins(`select count(*)::int n from public.app_config where key = 'read_from'`)).n;
    if (n === 0) await db.exec(`insert into public.app_config (key, value) values ('read_from', '{"unterkunft:fristen_server":"aus"}'::jsonb)`);
    expect((await lauf()).lauf).toBe("aus");
    await db.exec(`update public.app_config set value = value - 'unterkunft:fristen_server' where key = 'read_from'`);
    expect((await lauf()).lauf).toBe("gelaufen");
  });
  it("le script trocken de la coordination tourne en lecture seule et compte le soll", async () => {
    const sql = fs.readFileSync(path.join(process.cwd(), "docs/BUSINESS-AUDIT-20261104-E3/3-unterkunft-fristen-glocken-trocken.sql"), "utf8")
      .replace(/,\s*'cron', \(select[^\n]*\n/, "\n");
    await db.exec("begin transaction read only");
    let r;
    try { r = (await db.exec(sql)).at(-1).rows[0].jsonb_build_object; } finally { await db.exec("rollback"); }
    const lot = lotWieSchirm(WELT, TAG);
    expect(r.soll_je_familie).toBeTruthy();
    expect(Object.values(r.soll_je_familie).reduce((a, b) => a + b, 0)).toBeGreaterThan(0);
    expect(lot.length).toBeGreaterThan(0);
  });
  it("la tâche quotidienne est planifiée par la migration (pg_cron, comme dokumente-blob-nachzug)", () => {
    const m = fs.readFileSync(path.join(MIG, "20261105010200_audit_e3_unterkunft_fristen_glocken.sql"), "utf8");
    expect(m).toMatch(/cron\.schedule\('unterkunft-fristen-glocken', '47 5 \* \* \*',\s*\$job\$ select public\.uk_fristen_glocken\(\) \$job\$\)/);
  });
});
