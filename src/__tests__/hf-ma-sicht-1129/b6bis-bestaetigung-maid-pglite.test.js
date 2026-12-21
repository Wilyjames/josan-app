// ============================================================
//  HOTFIX 30.11.2026 · B6bis-2 ② — VISIBLE PAR LA maId ⇒ CONFIRMABLE ; NON ENVOYÉE ⇒ NI L'UN NI L'AUTRE.
//  B6bis (δ, 71ac4810df) montre au Mitarbeiter la case envoyée à SA maId (« <tag>#<maId> », jour = sid) même
//  quand la Dispo l'a réécrite sous une autre graphie. Mais la confirmation jugeait encore par le NOM :
//  schichtFreigegeben (porte du plan, App.jsx:20006 → MaPlan « noch nicht freigegeben »), zelleBestaetigbar
//  (weltFuerMa → nurLesenIds, appelé SANS pi) et la cloche glockeFuerMaGesendet (durchfuehrung) disaient non.
//  Ici, pour chaque cas VERT du banc b6bis-graphie (① ③ ⑥ ⑦ ⑫ ⑯) : visible ⇒ porte ouverte, case hors lecture
//  seule, zelleBestaetigbar vrai, la VRAIE bestaetigungRepository.antwort passe (magasin démo), et le serveur
//  accepte la même réponse par le VRAI rpc app_state_eigen_schreiben('state:conf2') sous la session du MA.
//  Non envoyée (④, ⑩ ; ⑪ pour le jour ajouté) : ni visible ni confirmable. Puis la cloche.
//  Monde de la matrice RLS (m2-s-droits/_welt.js, toutes les migrations), read_from["ma:schichten_nur_versendet"]
//  = "an". DONNÉES INVENTÉES (« Probe Eins », « Probe Zwei », pk-1, pk-2).
//  ROUGE sur 71ac4810df (planSenden.js et durchfuehrung/repository.js de la base) ; VERT sur la pointe.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
const MAE = vi.hoisted(() => ({ an: true }));
vi.mock("../../modules/bestaetigung/maeClient.js", () => ({ MAE_CLIENT: "mae:client", maeClientAn: () => MAE.an }));
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { packWeek, unpackWeek, weekEinsaetze, setBestaetigungsTor } from "../../lib/woche.js";
import { kopieStempeln } from "../../lib/planKopie.js";
import { MEM, setDemo, sSet, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { weekTagFor, isoDay } from "../../lib/dates.js";
import { setActiveLang } from "../../i18n.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { weltFuerMa, planAnAlleSenden, waGesendet, zelleBestaetigbar, schichtFreigegeben, glockeFuerMaGesendet } from "../../modules/einsatzsteuerung/planSenden.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { planTorSetzen } from "../../modules/bestaetigung/planTorSchalter.js";
import { sKey, schnappschuss, alleSchichtenVon, wKey } from "../../modules/bestaetigung/logic.js";
import { durchfuehrungRepository } from "../../modules/durchfuehrung/repository.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";

const KW45 = { kw: 45, tag: "02.11-08.11.26", monday: "2026-11-01T23:00:00.000Z", tage: [0, 2, 4] };
const KW46 = { kw: 46, tag: "09.11-15.11.26", monday: "2026-11-08T23:00:00.000Z", tage: [1, 3, 5] };
const JETZT = "2026-11-04T11:00:00.000Z", HEUTE = "2026-11-04";
const ENVOI = "2026-11-03T16:00:00.000Z", ENVOI2 = "2026-11-03T18:30:00.000Z";
const REECRIT = "2026-11-04T08:00:00.000Z", REECRIT2 = "2026-11-04T09:00:00.000Z";
const EINS = { name: "Probe Eins", maId: "pk-1", konto: () => KONTEN.ma };
const ZWEI = { name: "Probe Zwei", maId: "pk-2", konto: () => KONTEN.ma2 };
const ALT = "Probe Ein";
const nk = (n) => n.toLowerCase();

let db;
const uhr = (iso) => vi.setSystemTime(new Date(iso));
const setze = (key, value) => db.query(`insert into public.app_state (key, value, updated_at) values ($1, $2, now())
  on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(value)]);
async function alsMa(konto, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: konto.sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const teilRoh = (konto, key) => alsMa(konto, async () => (await db.query("select public.app_state_eigen_lesen($1) r", [key])).rows[0].r);
const teil = async (konto, key) => { const r = await teilRoh(konto, key); return r && r.value != null ? JSON.parse(r.value) : null; };

const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
function woche(k, belegung) {
  const nB = Math.max(1, ...belegung.map((x) => x.bi + 1));
  return { tag: k.tag, monday: k.monday, blocks: Array.from({ length: nB }, (_, bi) => {
    const hier = belegung.filter((x) => x.bi === bi);
    return {
      addr: `Probeweg ${bi + 1}`, rechnr: "", titles: Array(7).fill(`Baustelle ${bi ? "Sued" : "Nord"}`),
      days: Array(7).fill(null).map((_, d) => ({ sid: `s${k.kw}-${bi}-${d}`, uhrzeit: hier.some((x) => x.d === d) ? "07:00-15:00" : "", kunde: hier.some((x) => x.d === d) ? "Kunde X" : "" })),
      pers: [{ perDay: Array(7).fill(null).map((_, d) => { const x = hier.find((y) => y.d === d); return x ? { funktion: "SAS", gemeldet: x.name, abgerechnet: "", auto: "", maId: x.maId } : leer(); }) }],
      mat: [],
    };
  }) };
}
const zeilen = (k, wer, name, bi = 0, tage = k.tage) => tage.map((d) => ({ bi, d, name, maId: wer.maId }));
async function senden(w, empfaenger, am, { wa: wa0 = {} } = {}) {
  const stammdaten = { mitarbeiter: empfaenger.map((e) => ({ id: e.maId, name: e.name })) };
  let week = w, msgs = [], wa = { ...wa0 }, ohne = {};
  const vorher = Date.now(); uhr(am);
  try {
    const r = await planAnAlleSenden({ week: w, wi: 0, hinweise: {}, stammdaten, wochen: [], eins: null,
      setMsgs: (f) => { msgs = typeof f === "function" ? f(msgs) : f; return true; },
      setWaState: (f) => { wa = typeof f === "function" ? f(wa) : f; return true; },
      setWaOhne: async (f) => { ohne = f(ohne); return true; },
      kopieSchreiben: async (tag, namen, t) => { week = kopieStempeln(week, namen, t); },
      toast: () => {}, bestaetigen: async () => true, meldeAlle: async () => {}, antraege: [], freigaben: null, statusMap: new Map() });
    expect(r).toBe(true);
  } finally { vi.setSystemTime(vorher); }
  return { w: week, msgs, wa };
}
function umschreiben(w, { bi = 0, vonMaId, name, maId = vonMaId }, am) {
  return { ...w, blocks: w.blocks.map((b, i) => (i !== bi ? b : {
    ...b,
    pers: b.pers.map((p) => ({ ...p, perDay: p.perDay.map((z) => (z && z.maId === vonMaId ? { ...z, gemeldet: name, maId } : z)) })),
    days: b.days.map((D, d) => (b.pers.some((p) => p.perDay[d] && p.perDay[d].maId === vonMaId) ? { ...D, stand: { am } } : D)),
  })) };
}
function hinzufuegen(w, { bi = 0, d, name, maId }, am) {
  return { ...w, blocks: w.blocks.map((b, i) => (i !== bi ? b : {
    ...b,
    pers: b.pers.map((p, pi) => (pi ? p : { ...p, perDay: p.perDay.map((z, dd) => (dd === d ? { funktion: "SAS", gemeldet: name, abgerechnet: "", auto: "", maId } : z)) })),
    days: b.days.map((D, dd) => (dd === d ? { ...D, uhrzeit: "07:00-15:00", kunde: "Kunde X", stand: { am } } : D)),
  })) };
}
async function lage({ w, msgs = [], wa = {} }) {
  await setze("plan:week:" + w.tag, packWeek(w));
  await setze("state:msgs", msgs);
  await setze("state:wa", wa);
  await setze("state:conf2", {});
}

/** CE QUE LE MITARBEITER VOIT ET PEUT CONFIRMER : sa part (rpc app_state_eigen_lesen) → weltFuerMa, sous SA session. */
async function maSicht(wer, k) {
  const p = await teil(wer.konto(), "plan:week:" + k.tag);
  const wa = (await teil(wer.konto(), "state:wa")) || {};
  setVerlaufAkteur({ name: wer.name, rolle: "Mitarbeiter", drole: "mitarbeiter", maId: wer.maId });
  const w = weltFuerMa({ weeks: [unpackWeek(p)] }, wer.name, wa).weeks[0];
  const eins = weekEinsaetze(w).filter((e) => e.maId === wer.maId);
  return { p, wa, w, eins };
}
/** Le serveur : la réponse du client (conf2 du magasin démo) écrite par le MA, par le vrai rpc. */
async function serverNimmt(wer, conf2) {
  const vor = await teilRoh(wer.konto(), "state:conf2");
  const neu = { ...(vor && vor.value ? JSON.parse(vor.value) : {}), ...conf2 };
  return alsMa(wer.konto(), () => db.query("select public.app_state_eigen_schreiben($1, $2, $3)", ["state:conf2", JSON.stringify(neu), vor?.version ?? null]))
    .then(() => "ok", (e) => `${e.code} ${String(e.message || e).split("\n")[0]}`);
}
/** visible ⇒ confirmable, case par case, de l'écran au serveur. */
async function sichtbarHeisstBestaetigbar(wer, k, tage = k.tage, { server = "ok" } = {}) {
  const { p, wa, w, eins } = await maSicht(wer, k);
  expect(eins.map((e) => e.tag).sort(), "visible : les jours envoyés").toEqual(tage);
  expect(schichtFreigegeben({ tag: w.tag, monday: w.monday, name: wer.name, waState: wa }), "la porte du plan (App.jsx:20006 → MaPlan)").toBe(true);
  for (const e of eins) {
    expect((w.nurLesenIds || []).includes(e.id), `${e.id} : pas en lecture seule`).toBe(false);
    expect(zelleBestaetigbar({ week: w, block: w.blocks[e.block], d: e.tag, zellName: e.name, waState: wa, heute: HEUTE, pi: e.pi }), `${e.id} : zelleBestaetigbar`).toBe(true);
  }
  // le client réel (magasin démo : sa part de plan:week et de state:wa), puis le serveur réel
  for (const x of Object.keys(MEM)) delete MEM[x];
  await sSet("plan:week:" + k.tag, p); await sSet("state:wa", wa);
  for (const e of eins) {
    const g = { tag: w.tag, name: e.name, maId: e.maId, schichtKey: sKey(e), snap: schnappschuss(e, w.monday), alleSchichten: alleSchichtenVon(w, e.name), status: "bestaetigt", grund: null, quelle: "app" };
    await expect(bestaetigungRepository.antwort(g), `${e.id} : bestaetigungRepository.antwort`).resolves.toMatchObject({ st: "bestaetigt" });
  }
  const conf2 = await sGet("state:conf2", {});
  expect(Object.keys(conf2).length, "le client a écrit sa réponse").toBeGreaterThan(0);
  if (server === "ok") expect(await serverNimmt(wer, conf2), "le serveur accepte (app_state_eigen_schreiben('state:conf2'))").toBe("ok");
  else expect(await serverNimmt(wer, conf2)).toMatch(server);
}
/** non envoyée ⇒ ni visible ni confirmable (client), et le serveur refuse. */
async function nichtGesendet(wer, k, roh, { tage = k.tage, server = true } = {}) {
  const { wa, eins } = await maSicht(wer, k);
  for (const d of tage) {
    expect(eins.some((e) => e.tag === d), `jour ${d} : invisible`).toBe(false);
    const b = roh.blocks[0];
    expect(zelleBestaetigbar({ week: roh, block: b, d, zellName: b.pers[0].perDay[d].gemeldet, waState: wa, heute: HEUTE, pi: 0 }), `jour ${d} : pas confirmable`).toBe(false);
  }
  if (!server) return;
  const tagIso = (d) => new Date(Date.parse(k.monday) + d * 864e5 + 12 * 3600e3).toISOString().slice(0, 10);
  const d = tage[0];
  const conf2 = { [`${k.tag}_${nk(wer.name)}`]: { ts: new Date().toISOString(), schichten: { [`b0:t${d}:p0`]: { st: "bestaetigt", ts: new Date().toISOString(), quelle: "app", v: `${tagIso(d)}|B|T|F`, snap: { d: tagIso(d), u: "07:00-15:00", b: "B", t: "T", f: "F" } } } } };
  expect(await serverNimmt(wer, conf2)).toMatch(/^42501 /);
}

beforeAll(async () => {
  db = await weltAufbauen();
  await db.exec("set session_replication_role = replica");
  await db.query(`insert into public.app_config (key, value) values ('read_from', '{"ma:schichten_nur_versendet":"an"}'::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`);
  await setze("app:stammdaten", { mitarbeiter: [{ id: EINS.maId, name: EINS.name }, { id: ZWEI.maId, name: ZWEI.name }] });   // inventée, écrite pour le serveur
  await setze("state:wa", {}); await setze("state:msgs", []); await setze("state:conf2", {});
  await db.query("update public.profiles set mitarbeiter_id = $2, name = $3 where id = $1", [KONTEN.ma.sub, EINS.maId, EINS.name]);
  await db.query("update public.profiles set mitarbeiter_id = $2, name = $3 where id = $1", [KONTEN.ma2.sub, ZWEI.maId, ZWEI.name]);
  await db.exec("set session_replication_role = origin");
  vi.useFakeTimers({ toFake: ["Date"] });
}, 600000);
afterAll(async () => { vi.useRealTimers(); setVerlaufAkteur(null); await db?.close(); });
beforeEach(() => { uhr(JETZT); setDemo(true); for (const x of Object.keys(MEM)) delete MEM[x]; setBestaetigungsTor(null); planTorSetzen(true); MAE.an = true; });

describe("② visible par la maId ⇒ confirmable (les cas verts de b6bis-graphie)", () => {
  it("① envoyée sous « Probe Ein », réécrite « Probe Eins » avant la fin", async () => {
    const s = await senden(woche(KW46, zeilen(KW46, EINS, ALT)), [{ name: ALT, maId: EINS.maId }], ENVOI);
    await lage({ ...s, w: umschreiben(s.w, { vonMaId: EINS.maId, name: EINS.name }, REECRIT) });
    await sichtbarHeisstBestaetigbar(EINS, KW46);
  });
  it("③ deux MA (pk-1 réécrit, pk-2 sous sa fiche) : chacun confirme les siennes", async () => {
    const w0 = woche(KW46, [...zeilen(KW46, EINS, ALT, 0), ...zeilen(KW46, ZWEI, ZWEI.name, 1)]);
    const s = await senden(w0, [{ name: ALT, maId: EINS.maId }, { name: ZWEI.name, maId: ZWEI.maId }], ENVOI);
    await lage({ ...s, w: umschreiben(s.w, { vonMaId: EINS.maId, name: EINS.name }, REECRIT) });
    await sichtbarHeisstBestaetigbar(EINS, KW46);
    await setze("state:conf2", {});
    await sichtbarHeisstBestaetigbar(ZWEI, KW46);
  });
  it("⑥ nom de la case changé vers un nom sans rapport (« Quirin Rabe »), même maId", async () => {
    const s = await senden(woche(KW46, zeilen(KW46, EINS, ALT)), [{ name: ALT, maId: EINS.maId }], ENVOI);
    await lage({ ...s, w: umschreiben(s.w, { vonMaId: EINS.maId, name: "Quirin Rabe" }, REECRIT) });
    // témoin, limite CONF2-2 d'AVANT B6bis (docs/schalter/bestaetigung-zellname-fiche-1121.md) : sous AUS, le client répond sous la clé
    // de la CASE (« <tag>_quirin rabe ») et le serveur la refuse au compte « Probe Eins » (endet:_{name}) — B6bis n'y change rien
    await sichtbarHeisstBestaetigbar(EINS, KW46, KW46.tage, { server: /^42501 .*fremder Eintrag 09\.11-15\.11\.26_quirin rabe/ });
    // sous bestaetigung:zellname_fiche_1121 = an : la réponse va sous la clé de la FICHE, le serveur l'accepte
    await setze("state:conf2", {});
    _readFromFuerBank({ "bestaetigung:zellname_fiche_1121": "an" });
    try { await sichtbarHeisstBestaetigbar(EINS, KW46); } finally { _readFromFuerBank(null); }
  });
  it("⑦ graphie changée deux fois — envoyée sous la 1re seule, puis sous la 1re et la 2e", async () => {
    const s1 = await senden(woche(KW46, zeilen(KW46, EINS, ALT)), [{ name: ALT, maId: EINS.maId }], ENVOI);
    const mitte = umschreiben(s1.w, { vonMaId: EINS.maId, name: "Probe Einz" }, REECRIT);
    await lage({ ...s1, w: umschreiben(mitte, { vonMaId: EINS.maId, name: EINS.name }, REECRIT2) });
    await sichtbarHeisstBestaetigbar(EINS, KW46);
    const s2 = await senden(mitte, [{ name: "Probe Einz", maId: EINS.maId }], ENVOI2, { wa: s1.wa });
    await lage({ w: umschreiben(s2.w, { vonMaId: EINS.maId, name: EINS.name }, REECRIT2), msgs: [...s1.msgs, ...s2.msgs], wa: s2.wa });
    await sichtbarHeisstBestaetigbar(EINS, KW46);
  });
  it("⑫ sous mae:client AUS (l'écriture du 38)", async () => {
    MAE.an = false;
    let s;
    try { s = await senden(woche(KW46, zeilen(KW46, EINS, ALT)), [{ name: ALT, maId: EINS.maId }], ENVOI); } finally { MAE.an = true; }
    await lage({ ...s, w: umschreiben(s.w, { vonMaId: EINS.maId, name: EINS.name }, REECRIT) });
    await sichtbarHeisstBestaetigbar(EINS, KW46);
  });
  it("⑯ le lien wa.me (waGesendet), réécrite ensuite", async () => {
    const w0 = woche(KW46, zeilen(KW46, EINS, ALT));
    let wa = {}, ohne = {};
    uhr(ENVOI);
    expect(await waGesendet({ week: w0, eins: weekEinsaetze(w0), name: ALT, stammdaten: { mitarbeiter: [{ id: EINS.maId, name: ALT }] }, waState: {},
      setWaState: (f) => { wa = f(wa); return true; }, setWaOhne: async (f) => { ohne = f(ohne); return true; } })).toBe(true);
    uhr(JETZT);
    await lage({ w: umschreiben(w0, { vonMaId: EINS.maId, name: EINS.name }, REECRIT), wa });
    await sichtbarHeisstBestaetigbar(EINS, KW46);
  });
});

describe("② non envoyée ⇒ ni visible ni confirmable", () => {
  it("④ semaine non envoyée (clé d'une AUTRE semaine qui traîne) : rien, et le serveur refuse", async () => {
    const alt45 = await senden(woche(KW45, zeilen(KW45, EINS, ALT)), [{ name: ALT, maId: EINS.maId }], "2026-10-30T10:00:00.000Z");
    const roh = woche(KW46, zeilen(KW46, EINS, EINS.name));
    await lage({ w: roh, msgs: alt45.msgs, wa: alt45.wa });
    await nichtGesendet(EINS, KW46, roh);
  });
  it("⑩ clé « # » d'une AUTRE semaine (pk-1) et d'un AUTRE MA (pk-2) : rien, et le serveur refuse", async () => {
    const s45 = await senden(woche(KW45, zeilen(KW45, EINS, EINS.name)), [{ name: EINS.name, maId: EINS.maId }], "2026-10-30T10:00:00.000Z");
    const wa = { ...s45.wa, [`${KW46.tag}#${ZWEI.maId}`]: { am: ENVOI, s: KW46.tage.map((d) => `s46-0-${d}`) } };
    const roh = woche(KW46, zeilen(KW46, EINS, EINS.name));
    await lage({ w: roh, msgs: s45.msgs, wa });
    await nichtGesendet(EINS, KW46, roh);
    setVerlaufAkteur({ name: EINS.name, drole: "mitarbeiter", maId: EINS.maId });
    expect(schichtFreigegeben({ tag: KW46.tag, name: EINS.name, waState: wa }), "la clé de pk-2 n'ouvre pas la porte de pk-1").toBe(false);
  });
  it("⑪ un jour AJOUTÉ après l'envoi (même maId) : ni visible ni confirmable ; les jours envoyés le restent", async () => {
    const s = await senden(woche(KW46, zeilen(KW46, EINS, ALT)), [{ name: ALT, maId: EINS.maId }], ENVOI);
    const neu = hinzufuegen(umschreiben(s.w, { vonMaId: EINS.maId, name: EINS.name }, REECRIT), { d: 6, name: EINS.name, maId: EINS.maId }, REECRIT);
    await lage({ ...s, w: neu });
    await nichtGesendet(EINS, KW46, neu, { tage: [6], server: false });   // le serveur juge à la semaine (B6, comme la règle par nom) : limite connue
    await sichtbarHeisstBestaetigbar(EINS, KW46);
  });
  it("la porte du plan hors session Mitarbeiter (Dispo) : par le nom seul, comme hier, sauf maId donnée", () => {
    const wa = { [`${KW46.tag}#${EINS.maId}`]: { am: ENVOI, s: ["s46-0-1"] } };
    setVerlaufAkteur({ name: "Dispo Probe", drole: "einsatzleiter" });
    expect(schichtFreigegeben({ tag: KW46.tag, name: EINS.name, waState: wa })).toBe(false);
    expect(schichtFreigegeben({ tag: KW46.tag, name: EINS.name, waState: wa, maId: EINS.maId })).toBe(true);
    expect(schichtFreigegeben({ tag: KW46.tag, name: EINS.name, waState: { [`${KW46.tag}#${EINS.maId}`]: { am: ENVOI, s: [] } }, maId: EINS.maId }), "aucun jour : non").toBe(false);
  });
});

describe("② la cloche « Schicht erfasst » (glockeFuerMaGesendet, durchfuehrung/repository.js:463)", () => {
  const ID = "pk-glocke";
  const montag = (() => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d; })();
  let TAG;
  let n = 0; let id = ID;
  const fall = (name) => ({ tag: TAG, name, maId: id, schichtKey: "b0:t0:p0", status: "durchgefuehrt",
    akteur: "Dispo Probe", baustelle: "P-1 Baustelle", datumLabel: "Mo", schichtDatum: isoDay(montag) });
  const erfasst = async () => (await notificationsRepository.list({ art: "ma", id })).filter((x) => x.typ === "schicht_erfasst");
  beforeAll(() => { vi.useRealTimers(); TAG = weekTagFor(montag); });
  afterAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); });
  beforeEach(() => { vi.useRealTimers(); for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setActiveLang("de"); setVerlaufAkteur(null); id = `${ID}-${++n}`; });

  it("semaine vue par la maId (clé par nom d'une ANCIENNE graphie + « <tag>#<maId> ») : la cloche part, une fois", async () => {
    const t = new Date(montag.getTime() - 86400000).toISOString();
    await sSet("state:wa", { [wKey(TAG, ALT)]: t, [`${TAG}#${id}`]: { am: t, s: ["s-x"] } });
    await durchfuehrungRepository.setzen(fall(EINS.name));
    expect(await erfasst()).toHaveLength(1);
  });
  it("clé par nom ET clé « # » : UNE cloche, pas deux", async () => {
    const t = new Date(montag.getTime() - 86400000).toISOString();
    await sSet("state:wa", { [wKey(TAG, EINS.name)]: t, [`${TAG}#${id}`]: { am: t, s: ["s-x"] } });
    await durchfuehrungRepository.setzen(fall(EINS.name));
    expect(await erfasst()).toHaveLength(1);
  });
  it("la clé « # » d'un AUTRE MA, ou d'une autre semaine : aucune cloche", async () => {
    const t = new Date(montag.getTime() - 86400000).toISOString();
    await sSet("state:wa", { [`${TAG}#autre-ma`]: { am: t, s: ["s-x"] }, [`01.01-07.01.26#${id}`]: { am: t, s: ["s-x"] } });
    await durchfuehrungRepository.setzen(fall(EINS.name));
    expect(await erfasst()).toEqual([]);
  });
  it("le juge, pur : par la maId (au moins un jour), jamais par une clé « # » vide", () => {
    const wa = { [`${KW46.tag}#${EINS.maId}`]: { am: ENVOI, s: ["s46-0-1"] } };
    expect(glockeFuerMaGesendet({ tag: KW46.tag, name: EINS.name, waState: wa, heute: HEUTE, maId: EINS.maId })).toBe(true);
    expect(glockeFuerMaGesendet({ tag: KW46.tag, name: EINS.name, waState: wa, heute: HEUTE })).toBe(false);
    expect(glockeFuerMaGesendet({ tag: KW46.tag, name: EINS.name, waState: { [`${KW46.tag}#${EINS.maId}`]: { am: ENVOI, s: [] } }, heute: HEUTE, maId: EINS.maId })).toBe(false);
  });
});
