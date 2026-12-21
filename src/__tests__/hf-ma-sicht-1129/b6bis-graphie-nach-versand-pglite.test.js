// ============================================================
//  HOTFIX 29.11.2026 · B6bis — UNE SEMAINE ENVOYÉE SOUS UNE ANCIENNE GRAPHIE, CASE RÉÉCRITE AVANT LA FIN.
//  Monde de la matrice RLS (m2-s-droits/_welt.js : TOUTES les migrations, droits de PRODUCTION),
//  read_from["ma:schichten_nur_versendet"] = "an" comme en prod. DONNÉES INVENTÉES (« Probe Eins »,
//  « Probe Zwei », pk-1, pk-2 ; app:stammdaten et profils posés ici, jamais relus par le banc).
//  Horloge : Date feinte (vi.setSystemTime) APRÈS la naissance du monde — PGlite prend son now() à la même
//  horloge, le client (heuteIso, zellUrteil) aussi (même montage que ma-kw-nichtregression-pglite).
//  LE DÉFAUT (mesuré après 20261129901800) : une semaine À VENIR est envoyée alors que la case porte la maId du
//  Mitarbeiter sous une ANCIENNE graphie (« Probe Ein ») ; avant la fin de la semaine, la Dispo réécrit la case
//  sous la graphie de la fiche (« Probe Eins »). La clé state:wa de l'envoi (« <tag>_probe ein ») ne correspond
//  plus ni au nom de la fiche, ni à aucun nom de case actuel : la semaine est VIDÉE (0 case, écran vide).
//  M9 B6bis (29.11) — LE DÉCOR D'UN ENVOI PASSE PAR LA VRAIE FONCTION : planAnAlleSenden
//  (src/modules/einsatzsteuerung/planSenden.js), sous mae:client = an comme en prod (un cas sous AUS), avec ses
//  portes injectées (Mitteilungen, state:wa, state:wa_ohne, copie : lib/planKopie.js kopieStempeln).
//  La fiche CLIENT au moment de l'envoi porte la graphie envoyée (`senden(w, empfaenger, …)` : la fiche telle
//  qu'elle était) ; la fiche du SERVEUR (app:stammdaten, plus tard) porte « Probe Eins ». Sous mae:client, si la
//  fiche porte déjà une autre graphie à l'envoi, l'envoi écrit AUSSI la clé de la fiche (M3) : témoin ⑬.
//  Après (β), l'envoi écrit en plus « <tag>#<maId> » → { am, s: [sid des jours partis] }.
//  La réécriture de la Dispo garde le sid, la maId et la copie (kopieTragen), et date le jour (stand.am).
//  PORTES : lecture rpc public.app_state_eigen_lesen (src/lib/kvEigen.js:84) sous la session du Mitarbeiter,
//  pour plan:week:<tag> ET state:wa ; puis l'ÉCRAN : weltFuerMa (planSenden.js:241) sur ces deux parts.
//  ROUGE sur cafbf413a4 (fichiers de prod d'eab71a3d38, sans 20261129960000/960100) : ①, ③ (pk-1), ⑥, ⑦ ; et les cas
//  neufs de (β) ⑤b, ⑩, ⑪, ⑫, ⑭, ⑮ (la clé « # » n'existe pas encore). VERT sur la pointe m9/hf-b6bis-maid.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
const MAE = vi.hoisted(() => ({ an: true }));
vi.mock("../../modules/bestaetigung/maeClient.js", () => ({ MAE_CLIENT: "mae:client", maeClientAn: () => MAE.an }));   // M9 B6bis : mae:client = an comme en prod ; ⑫ sous AUS
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { packWeek, unpackWeek, weekEinsaetze } from "../../lib/woche.js";
import { kopieStempeln } from "../../lib/planKopie.js";
import { berlinTag } from "../../lib/dates.js";
import { weltFuerMa, planAnAlleSenden, planSendenLage, nichtGesendeteSchichten, letzterVersand, waPersonGesendet, schichtFreigegeben, waGesendet } from "../../modules/einsatzsteuerung/planSenden.js";
import { offeneEmpfaenger } from "../../modules/einsatzsteuerung/planStille.js";

// ---- la plage : lundi = minuit de BERLIN -------------------------------------------------------------
const KW43 = { kw: 43, tag: "19.10-25.10.26", monday: "2026-10-18T22:00:00.000Z", mo: "2026-10-19", tage: [0, 2, 6] };
const KW45 = { kw: 45, tag: "02.11-08.11.26", monday: "2026-11-01T23:00:00.000Z", mo: "2026-11-02", tage: [0, 2, 4] };
const KW46 = { kw: 46, tag: "09.11-15.11.26", monday: "2026-11-08T23:00:00.000Z", mo: "2026-11-09", tage: [1, 3, 5] };
const JETZT = "2026-11-04T11:00:00.000Z";          // mer. 04.11 12:00 à Berlin : KW46 à venir, KW43 entièrement passée
const ENVOI = "2026-11-03T16:00:00.000Z";          // « Plan senden » (mar. 03.11 17:00 à Berlin)
const ENVOI2 = "2026-11-03T18:30:00.000Z";         // un second « Plan senden »
const REECRIT = "2026-11-04T08:00:00.000Z";        // la Dispo réécrit la case (mer. 04.11 09:00 à Berlin)
const REECRIT2 = "2026-11-04T09:00:00.000Z";

const EINS = { name: "Probe Eins", maId: "pk-1", konto: () => KONTEN.ma };
const ZWEI = { name: "Probe Zwei", maId: "pk-2", konto: () => KONTEN.ma2 };
const ALT = "Probe Ein";                            // la graphie de la case de pk-1 au moment de l'envoi
const nk = (n) => n.toLowerCase();
const rauten = (wa) => Object.keys(wa || {}).filter((k) => k.includes("#")).sort();
const ohneRauten = (wa) => Object.fromEntries(Object.entries(wa || {}).filter(([k]) => !k.includes("#")));

let db;
const uhr = (iso) => vi.setSystemTime(new Date(iso));
const setze = (key, value) => db.query(`insert into public.app_state (key, value, updated_at) values ($1, $2, now())
  on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(value)]);
async function alsMa(konto, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: konto.sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
/** La part que l'app lit (kvEigen.js:84) : la valeur (objet) ou null. */
const teil = (konto, key) => alsMa(konto, async () => {
  const r = (await db.query("select public.app_state_eigen_lesen($1) r", [key])).rows[0].r;
  return r && r.value != null ? JSON.parse(r.value) : null;
});

// ---- une semaine du plan : `belegung` = [{ bi, pi, d, name, maId }] -----------------------------------
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
function woche(k, belegung) {
  const nB = Math.max(1, ...belegung.map((x) => x.bi + 1));
  const blocks = Array.from({ length: nB }, (_, bi) => {
    const hier = belegung.filter((x) => x.bi === bi);
    const nP = Math.max(1, ...hier.map((x) => x.pi + 1));
    return {
      addr: `Probeweg ${bi + 1}`, rechnr: "", titles: Array(7).fill(`Baustelle ${bi ? "Sued" : "Nord"}`),
      days: Array(7).fill(null).map((_, d) => {
        const belegt = hier.some((x) => x.d === d);
        return { sid: `s${k.kw}-${bi}-${d}`, uhrzeit: belegt ? "07:00-15:00" : "", kunde: belegt ? "Kunde X" : "" };
      }),
      pers: Array.from({ length: nP }, (_, pi) => ({ perDay: Array(7).fill(null).map((_, d) => {
        const x = hier.find((y) => y.pi === pi && y.d === d);
        return x ? { funktion: "SAS", gemeldet: x.name, abgerechnet: "", auto: "", maId: x.maId } : leer();
      }) })),
      mat: [],
    };
  });
  return { tag: k.tag, monday: k.monday, blocks };
}
const zeilen = (k, wer, name, bi = 0, tage = k.tage) => tage.map((d) => ({ bi, pi: 0, d, name, maId: wer.maId }));

/** « Plan senden » PAR LA VRAIE FONCTION (planSenden.js:821) à l'heure `am`. `empfaenger` = les fiches CLIENT au
 *  moment de l'envoi ({ name, maId }) — sauf `fiche` donnée. Rend la semaine copiée, les Mitteilungen et state:wa. */
async function senden(w, empfaenger, am, { fiche = null, wa: wa0 = {} } = {}) {
  const stammdaten = { mitarbeiter: (fiche || empfaenger).map((e) => ({ id: e.maId, name: e.name })) };
  let week = w, msgs = [], wa = { ...wa0 }, ohne = {};
  const vorher = Date.now(); uhr(am);
  try {
    const r = await planAnAlleSenden({ week: w, wi: 0, hinweise: {}, stammdaten, wochen: [], eins: null,
      setMsgs: (f) => { msgs = typeof f === "function" ? f(msgs) : f; return true; },
      setWaState: (f) => { wa = typeof f === "function" ? f(wa) : f; return true; },
      setWaOhne: async (f) => { ohne = f(ohne); return true; },
      kopieSchreiben: async (tag, namen, t) => { week = kopieStempeln(week, namen, t); },
      toast: () => {}, bestaetigen: async () => true, meldeAlle: async () => {}, antraege: [], freigaben: null, statusMap: new Map() });
    expect(r, "l'envoi part").toBe(true);
  } finally { vi.setSystemTime(vorher); }
  expect(msgs.map((m) => m.name).sort(), "les destinataires").toEqual(empfaenger.map((e) => e.name).sort());
  return { w: week, msgs, wa };
}
/** La Dispo réécrit, dans le Kasten `bi`, chaque case portant `vonMaId` : nom (et maId) neufs ; sid, copie gardés ; jour daté. */
function umschreiben(w, { bi = 0, vonMaId, name, maId = vonMaId }, am) {
  return { ...w, blocks: w.blocks.map((b, i) => (i !== bi ? b : {
    ...b,
    pers: b.pers.map((p) => ({ ...p, perDay: p.perDay.map((z) => (z && z.maId === vonMaId ? { ...z, gemeldet: name, maId } : z)) })),
    days: b.days.map((D, d) => (b.pers.some((p) => p.perDay[d] && p.perDay[d].maId === vonMaId) ? { ...D, stand: { am } } : D)),
  })) };
}
/** La Dispo AJOUTE, après l'envoi, une case (ligne 0 du Kasten `bi`) au jour `d` : jour daté. */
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
}

/** Les cases projetées (p[pi][d] = [funktion, gemeldet, abgerechnet, auto, maId…]) qui portent `maId`. */
const zellen = (p, maId) => ((p && p.blocks) || []).flatMap((b, bi) => (b.p || []).flatMap((row, pi) => (row || [])
  .map((c, d) => (Array.isArray(c) && c[4] === maId && c[1] ? `b${bi}:t${d}:p${pi}` : null)).filter(Boolean)));
const istLeer = (p) => !!p && Array.isArray(p.blocks) && p.blocks.every((b) => b.a === "" && Array.isArray(b.d) && b.d.length === 0);
const plan = (wer, k) => teil(wer.konto(), "plan:week:" + k.tag);
/** L'ÉCRAN : la valeur projetée et la part projetée de state:wa passées au juge par case du client. */
async function bildschirm(wer, k, maId = wer.maId) {
  const p = await plan(wer, k);
  const wa = (await teil(wer.konto(), "state:wa")) || {};
  const w = weltFuerMa({ weeks: [unpackWeek(p)] }, wer.name, wa).weeks[0];
  return weekEinsaetze(w).filter((e) => e.maId === maId).map((e) => e.tag).sort();
}
const erwartet = (k, bi = 0, tage = k.tage) => tage.map((d) => `b${bi}:t${d}:p0`);

beforeAll(async () => {
  db = await weltAufbauen();
  await db.exec("set session_replication_role = replica");
  await db.query(`insert into public.app_config (key, value) values ('read_from', '{"ma:schichten_nur_versendet":"an"}'::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`);
  await setze("app:stammdaten", { mitarbeiter: [{ id: EINS.maId, name: EINS.name }, { id: ZWEI.maId, name: ZWEI.name }] });   // écrite, jamais lue par ce banc
  await setze("state:wa", {});
  await setze("state:msgs", []);
  await db.query("update public.profiles set mitarbeiter_id = $2, name = $3 where id = $1", [KONTEN.ma.sub, EINS.maId, EINS.name]);
  await db.query("update public.profiles set mitarbeiter_id = $2, name = $3 where id = $1", [KONTEN.ma2.sub, ZWEI.maId, ZWEI.name]);
  await db.exec("set session_replication_role = origin");
  vi.useFakeTimers({ toFake: ["Date"] });
}, 600000);
afterAll(async () => { vi.useRealTimers(); await db?.close(); });

describe("décor", () => {
  it("lundis à minuit de Berlin ; 04.11 12:00 : KW46 à venir, KW43 entièrement passée ; un jour seul reste tel quel", async () => {
    for (const k of [KW43, KW45, KW46]) { expect(berlinTag(k.monday)).toBe(k.mo); expect(berlinTag(k.mo)).toBe(k.mo); }
    uhr(JETZT);
    expect((await db.query("select (now() at time zone 'Europe/Berlin')::date::text d")).rows[0].d).toBe("2026-11-04");
  });
  it("la copie de l'envoi reste sous l'ancienne graphie après la réécriture (même sid, même maId)", async () => {
    uhr(JETZT);
    const s = await senden(woche(KW46, zeilen(KW46, EINS, ALT)), [{ name: ALT, maId: EINS.maId }], ENVOI);
    const w = unpackWeek(packWeek(umschreiben(s.w, { vonMaId: EINS.maId, name: EINS.name }, REECRIT)));
    const D = w.blocks[0].days[KW46.tage[0]];
    expect(Object.keys(D.gesendet)).toEqual([nk(ALT)]);
    expect(w.blocks[0].pers[0].perDay[KW46.tage[0]]).toMatchObject({ gemeldet: EINS.name, maId: EINS.maId });
    expect(s.wa[`${KW46.tag}_${nk(ALT)}`], "la clé par nom, comme avant").toBe(ENVOI);
  });
});

describe("B6bis · envoyée sous une ANCIENNE graphie de SA case, case réécrite avant la fin de la semaine", () => {
  it("① KW46 à venir : envoyée sous « Probe Ein » (pk-1), réécrite « Probe Eins » → ses 3 cases, au serveur ET à l'écran", async () => {
    uhr(JETZT);
    const s = await senden(woche(KW46, zeilen(KW46, EINS, ALT)), [{ name: ALT, maId: EINS.maId }], ENVOI);
    await lage({ ...s, w: umschreiben(s.w, { vonMaId: EINS.maId, name: EINS.name }, REECRIT) });
    const p = await plan(EINS, KW46);
    expect(istLeer(p), "semaine vidée").toBe(false);
    expect(zellen(p, EINS.maId), "serveur").toEqual(erwartet(KW46));
    expect(await bildschirm(EINS, KW46), "écran").toEqual(KW46.tage);
  });

  it("② semaine PASSÉE (KW43 au 04.11), même histoire : visible (variante b), serveur et écran", async () => {
    uhr(JETZT);
    const s = await senden(woche(KW43, zeilen(KW43, EINS, ALT)), [{ name: ALT, maId: EINS.maId }], "2026-10-16T15:00:00.000Z");
    await lage({ ...s, w: umschreiben(s.w, { vonMaId: EINS.maId, name: EINS.name }, "2026-10-17T08:00:00.000Z") });
    expect(zellen(await plan(EINS, KW43), EINS.maId)).toEqual(erwartet(KW43));
    expect(await bildschirm(EINS, KW43)).toEqual(KW43.tage);
  });

  it("③ deux MA (Kasten 0 : pk-1 réécrit ; Kasten 1 : pk-2 envoyé sous sa fiche) : chacun les siennes, RIEN de l'autre", async () => {
    uhr(JETZT);
    const w0 = woche(KW46, [...zeilen(KW46, EINS, ALT, 0), ...zeilen(KW46, ZWEI, ZWEI.name, 1)]);
    const s = await senden(w0, [{ name: ALT, maId: EINS.maId }, { name: ZWEI.name, maId: ZWEI.maId }], ENVOI);
    await lage({ ...s, w: umschreiben(s.w, { vonMaId: EINS.maId, name: EINS.name }, REECRIT) });
    const p1 = await plan(EINS, KW46), p2 = await plan(ZWEI, KW46);
    expect(zellen(p2, ZWEI.maId), "pk-2 : les siennes").toEqual(erwartet(KW46, 1));
    expect(zellen(p2, EINS.maId), "rien de pk-1 chez pk-2").toEqual([]);
    expect(await bildschirm(ZWEI, KW46, EINS.maId), "écran de pk-2 : rien de pk-1").toEqual([]);
    expect(zellen(p1, ZWEI.maId), "rien de pk-2 chez pk-1").toEqual([]);
    expect(await bildschirm(EINS, KW46, ZWEI.maId), "écran de pk-1 : rien de pk-2").toEqual([]);
    expect(zellen(p1, EINS.maId), "pk-1 : les siennes").toEqual(erwartet(KW46, 0));
    expect(await bildschirm(EINS, KW46), "écran de pk-1").toEqual(KW46.tage);
    expect(rauten(await teil(EINS.konto(), "state:wa")), "la part state:wa de pk-1 : SA clé « # » seule").toEqual([`${KW46.tag}#${EINS.maId}`]);
    expect(rauten(await teil(ZWEI.konto(), "state:wa")), "la part state:wa de pk-2 : SA clé « # » seule").toEqual([`${KW46.tag}#${ZWEI.maId}`]);
  });

  it("④ semaine NON envoyée : vide, même si l'ancienne graphie traîne (clé, Mitteilung et copie d'une AUTRE semaine ; case encore sous « Probe Ein »)", async () => {
    uhr(JETZT);
    const alt45 = await senden(woche(KW45, zeilen(KW45, EINS, ALT)), [{ name: ALT, maId: EINS.maId }], "2026-10-30T10:00:00.000Z");
    for (const name of [EINS.name, ALT]) {
      await lage({ w: woche(KW46, zeilen(KW46, EINS, name)), msgs: alt45.msgs, wa: alt45.wa });
      const p = await plan(EINS, KW46);
      expect(istLeer(p), name).toBe(true);
      expect(zellen(p, EINS.maId), name).toEqual([]);
      expect(await bildschirm(EINS, KW46), name).toEqual([]);
    }
  });

  it("⑤ clé au nom d'une case qui portait la maId d'un AUTRE à l'envoi (« Probe Zwo », pk-2), case reprise par pk-1 : RIEN ne passe", async () => {
    uhr(JETZT);
    const s = await senden(woche(KW46, zeilen(KW46, ZWEI, "Probe Zwo")), [{ name: "Probe Zwo", maId: ZWEI.maId }], ENVOI);
    await lage({ ...s, w: umschreiben(s.w, { vonMaId: ZWEI.maId, name: EINS.name, maId: EINS.maId }, REECRIT) });
    const p = await plan(EINS, KW46);
    expect(istLeer(p)).toBe(true);
    expect(zellen(p, EINS.maId)).toEqual([]);
    expect(await bildschirm(EINS, KW46)).toEqual([]);
    expect(rauten(await teil(EINS.konto(), "state:wa")), "aucune clé « # » rendue à pk-1").toEqual([]);
    expect(zellen(await plan(ZWEI, KW46), EINS.maId), "pk-2 ne voit pas la case de pk-1").toEqual([]);
  });

  it("⑥ nom de la case changé vers un nom SANS RAPPORT (« Quirin Rabe »), même maId : ses 3 cases, serveur et écran", async () => {
    uhr(JETZT);
    const s = await senden(woche(KW46, zeilen(KW46, EINS, ALT)), [{ name: ALT, maId: EINS.maId }], ENVOI);
    await lage({ ...s, w: umschreiben(s.w, { vonMaId: EINS.maId, name: "Quirin Rabe" }, REECRIT) });
    expect(zellen(await plan(EINS, KW46), EINS.maId), "serveur").toEqual(erwartet(KW46));
    expect(await bildschirm(EINS, KW46), "écran").toEqual(KW46.tage);
  });

  it("⑦ graphie changée DEUX fois (« Probe Ein » → « Probe Einz » → « Probe Eins ») : ses 3 cases — envoyée sous la 1re seule, ou sous la 1re puis la 2e", async () => {
    uhr(JETZT);
    const s1 = await senden(woche(KW46, zeilen(KW46, EINS, ALT)), [{ name: ALT, maId: EINS.maId }], ENVOI);
    const mitte = umschreiben(s1.w, { vonMaId: EINS.maId, name: "Probe Einz" }, REECRIT);
    // (a) envoyée sous la première seulement
    await lage({ ...s1, w: umschreiben(mitte, { vonMaId: EINS.maId, name: EINS.name }, REECRIT2) });
    expect(zellen(await plan(EINS, KW46), EINS.maId), "(a) serveur").toEqual(erwartet(KW46));
    expect(await bildschirm(EINS, KW46), "(a) écran").toEqual(KW46.tage);
    // (b) renvoyée sous la deuxième, puis réécrite sous la troisième
    const s2 = await senden(mitte, [{ name: "Probe Einz", maId: EINS.maId }], ENVOI2, { wa: s1.wa });
    await lage({ w: umschreiben(s2.w, { vonMaId: EINS.maId, name: EINS.name }, REECRIT2), msgs: [...s1.msgs, ...s2.msgs], wa: s2.wa });
    expect(zellen(await plan(EINS, KW46), EINS.maId), "(b) serveur").toEqual(erwartet(KW46));
    expect(await bildschirm(EINS, KW46), "(b) écran").toEqual(KW46.tage);
  });

  it("témoin : envoyée sous la graphie de la fiche, rien réécrit → ses 3 cases (le chemin d'aujourd'hui)", async () => {
    uhr(JETZT);
    await lage(await senden(woche(KW46, zeilen(KW46, EINS, EINS.name)), [{ name: EINS.name, maId: EINS.maId }], ENVOI));
    expect(zellen(await plan(EINS, KW46), EINS.maId)).toEqual(erwartet(KW46));
    expect(await bildschirm(EINS, KW46)).toEqual(KW46.tage);
  });
});

describe("M9 B6bis · les bords de la clé « <tag>#<maId> »", () => {
  it("⑤b ⑤ reste fermé : la clé « # » écrite est celle de pk-2 (la maId de la case À L'ENVOI), jamais celle de pk-1 ; pk-2 la lit, pk-1 non", async () => {
    uhr(JETZT);
    const s = await senden(woche(KW46, zeilen(KW46, ZWEI, "Probe Zwo")), [{ name: "Probe Zwo", maId: ZWEI.maId }], ENVOI);
    expect(rauten(s.wa)).toEqual([`${KW46.tag}#${ZWEI.maId}`]);
    await lage({ ...s, w: umschreiben(s.w, { vonMaId: ZWEI.maId, name: EINS.name, maId: EINS.maId }, REECRIT) });
    expect(rauten(await teil(EINS.konto(), "state:wa")), "pk-1").toEqual([]);
    expect(rauten(await teil(ZWEI.konto(), "state:wa")), "pk-2").toEqual([`${KW46.tag}#${ZWEI.maId}`]);
    expect(istLeer(await plan(EINS, KW46))).toBe(true);
  });
  it("⑧ ANCIEN envoi (sans clé « # », l'écriture d'avant), graphie changée : reste VIDÉE — limite connue, la règle par nom", async () => {
    uhr(JETZT);
    const s = await senden(woche(KW46, zeilen(KW46, EINS, ALT)), [{ name: ALT, maId: EINS.maId }], ENVOI);
    const alt = ohneRauten(s.wa);
    expect(Object.keys(alt), "l'envoi d'avant : la clé par nom seule").toEqual([`${KW46.tag}_${nk(ALT)}`]);
    await lage({ ...s, wa: alt, w: umschreiben(s.w, { vonMaId: EINS.maId, name: EINS.name }, REECRIT) });
    const p = await plan(EINS, KW46);
    expect(istLeer(p), "limite connue : vidée").toBe(true);
    expect(await bildschirm(EINS, KW46)).toEqual([]);
  });

  it("⑨ case SANS maId (envoyée par le nom de la fiche) : aucune clé « # » écrite, réécrite → vide comme avant", async () => {
    uhr(JETZT);
    const ohne = { maId: "" };
    const s = await senden(woche(KW46, zeilen(KW46, ohne, ALT)), [{ name: ALT, maId: EINS.maId }], ENVOI);
    expect(rauten(s.wa), "rien de nouveau").toEqual([]);
    expect(Object.keys(s.wa)).toEqual([`${KW46.tag}_${nk(ALT)}`]);
    await lage({ ...s, w: umschreiben(s.w, { vonMaId: "", name: EINS.name }, REECRIT) });
    expect(istLeer(await plan(EINS, KW46))).toBe(true);
  });

  it("⑩ semaine NON envoyée qui porte une clé « # » d'une AUTRE semaine (KW45, pk-1) et d'un AUTRE MA (KW46, pk-2) : rien", async () => {
    uhr(JETZT);
    const s45 = await senden(woche(KW45, zeilen(KW45, EINS, EINS.name)), [{ name: EINS.name, maId: EINS.maId }], "2026-10-30T10:00:00.000Z");
    const wa = { ...s45.wa, [`${KW46.tag}#${ZWEI.maId}`]: { am: ENVOI, s: KW46.tage.map((d) => `s46-0-${d}`) } };
    expect(rauten(wa)).toEqual([`${KW45.tag}#${EINS.maId}`, `${KW46.tag}#${ZWEI.maId}`]);
    await lage({ w: woche(KW46, zeilen(KW46, EINS, EINS.name)), msgs: s45.msgs, wa });
    const p = await plan(EINS, KW46);
    expect(istLeer(p)).toBe(true);
    expect(await bildschirm(EINS, KW46)).toEqual([]);
    expect(rauten(await teil(EINS.konto(), "state:wa")), "pk-1 lit SA clé de la KW45, pas celle de pk-2").toEqual([`${KW45.tag}#${EINS.maId}`]);
  });

  it("⑪ aucune Schicht non envoyée n'est rendue À L'ÉCRAN : un jour AJOUTÉ après l'envoi (même maId) reste invisible — le sid du jour n'est pas dans la clé", async () => {
    uhr(JETZT);
    const s = await senden(woche(KW46, zeilen(KW46, EINS, ALT)), [{ name: ALT, maId: EINS.maId }], ENVOI);
    expect(s.wa[`${KW46.tag}#${EINS.maId}`]).toEqual({ am: ENVOI, s: KW46.tage.map((d) => `s46-0-${d}`) });
    const neu = hinzufuegen(umschreiben(s.w, { vonMaId: EINS.maId, name: EINS.name }, REECRIT), { d: 6, name: EINS.name, maId: EINS.maId }, REECRIT);
    await lage({ ...s, w: neu });
    expect(zellen(await plan(EINS, KW46), EINS.maId), "serveur : la semaine (B6, au grain de la semaine, comme la règle par nom)").toEqual(erwartet(KW46, 0, [...KW46.tage, 6]));
    expect(await bildschirm(EINS, KW46), "écran : les 3 jours envoyés, pas le dimanche ajouté").toEqual(KW46.tage);
  });

  it("⑫ sous mae:client AUS (l'écriture du 38) : même histoire que ① → ses 3 cases, serveur et écran", async () => {
    uhr(JETZT);
    MAE.an = false;
    try {
      const s = await senden(woche(KW46, zeilen(KW46, EINS, ALT)), [{ name: ALT, maId: EINS.maId }], ENVOI);
      expect(rauten(s.wa)).toEqual([`${KW46.tag}#${EINS.maId}`]);
      await lage({ ...s, w: umschreiben(s.w, { vonMaId: EINS.maId, name: EINS.name }, REECRIT) });
    } finally { MAE.an = true; }
    expect(zellen(await plan(EINS, KW46), EINS.maId), "serveur").toEqual(erwartet(KW46));
    expect(await bildschirm(EINS, KW46), "écran").toEqual(KW46.tage);
  });

  it("⑬ témoin mae:client : fiche déjà « Probe Eins » à l'envoi d'une case « Probe Ein » → l'envoi écrit AUSSI la clé de la fiche (M3), visible", async () => {
    uhr(JETZT);
    const s = await senden(woche(KW46, zeilen(KW46, EINS, ALT)), [{ name: ALT, maId: EINS.maId }], ENVOI, { fiche: [EINS] });
    expect(Object.keys(ohneRauten(s.wa)).sort()).toEqual([`${KW46.tag}_${nk(ALT)}`, `${KW46.tag}_${nk(EINS.name)}`]);
    await lage({ ...s, w: umschreiben(s.w, { vonMaId: EINS.maId, name: EINS.name }, REECRIT) });
    expect(zellen(await plan(EINS, KW46), EINS.maId)).toEqual(erwartet(KW46));
    expect(await bildschirm(EINS, KW46)).toEqual(KW46.tage);
  });

  it("⑭ aucun lecteur ne compte deux fois un envoi : Lage (bouton, compteur), nichtGesendete, letzter Versand, WhatsApp, cloche — identiques avec et sans les clés « # »", async () => {
    uhr(JETZT);
    const w0 = woche(KW46, [...zeilen(KW46, EINS, ALT, 0), ...zeilen(KW46, ZWEI, ZWEI.name, 1)]);
    const st = { mitarbeiter: [{ id: EINS.maId, name: ALT }, { id: ZWEI.maId, name: ZWEI.name }] };
    const s = await senden(w0, [{ name: ALT, maId: EINS.maId }, { name: ZWEI.name, maId: ZWEI.maId }], ENVOI);
    expect(rauten(s.wa)).toHaveLength(2);
    const w = umschreiben(s.w, { vonMaId: EINS.maId, name: EINS.name }, REECRIT);
    for (const week of [s.w, w]) {
      const mit = s.wa, ohne = ohneRauten(s.wa);
      const lage1 = planSendenLage({ week, waState: mit, stammdaten: st }), lage0 = planSendenLage({ week, waState: ohne, stammdaten: st });
      expect({ ...lage1, einsaetze: null }).toEqual({ ...lage0, einsaetze: null });
      expect([...nichtGesendeteSchichten({ week, waState: mit, stammdaten: st })]).toEqual([...nichtGesendeteSchichten({ week, waState: ohne, stammdaten: st })]);
      expect(letzterVersand(week, mit)).toBe(ENVOI);
      expect(letzterVersand(week, ohne)).toBe(ENVOI);
      const eins = weekEinsaetze(week);
      for (const n of [ALT, EINS.name, ZWEI.name]) {
        expect(waPersonGesendet(week, eins, n, mit, st), n).toBe(waPersonGesendet(week, eins, n, ohne, st));
        expect(schichtFreigegeben({ tag: week.tag, monday: week.monday, name: n, waState: mit }), n).toBe(schichtFreigegeben({ tag: week.tag, monday: week.monday, name: n, waState: ohne }));
      }
      expect(offeneEmpfaenger(eins, mit, week.tag)).toEqual(offeneEmpfaenger(eins, ohne, week.tag));
    }
    expect(planSendenLage({ week: s.w, waState: s.wa, stammdaten: st }).zuSenden, "le bouton : personne à renvoyer").toEqual([]);
  });

  it("⑮ le miroir kvs_wa (state:wa → wochenplan_versand) : les clés par nom seules font des lignes ; une clé « # » n'en fait AUCUNE (elle est notée en kv_spiegel_fehler — point ouvert)", async () => {
    uhr(JETZT);
    const s = await senden(woche(KW46, [...zeilen(KW46, EINS, ALT, 0), ...zeilen(KW46, ZWEI, ZWEI.name, 1)]), [{ name: ALT, maId: EINS.maId }, { name: ZWEI.name, maId: ZWEI.maId }], ENVOI);
    await db.exec("delete from public.wochenplan_versand; delete from public.kv_spiegel_fehler where domaene = 'wa'");
    const r = (await db.query("select public.kvs_wa(null, $1, 999999, 'state:wa') r", [JSON.stringify(s.wa)])).rows[0].r;
    expect(r).toMatchObject({ geschrieben: 2, fehler: 0 });   // M9 B6bis-2 (30.11) : 20261129960200, la clé « # » ne fait ni ligne ni erreur (hier : fehler 2, point ouvert)
    const zeilenT = (await db.query("select woche_tag || '_' || name_schluessel k from public.wochenplan_versand order by 1")).rows.map((x) => x.k);
    expect(zeilenT).toEqual(Object.keys(ohneRauten(s.wa)).sort());
    expect((await db.query("select count(*)::int n from public.wochenplan_versand where woche_tag like '%#%' or name_schluessel like '%#%'")).rows[0].n).toBe(0);
    await db.exec("delete from public.wochenplan_versand; delete from public.kv_spiegel_fehler where domaene = 'wa'");
  });

  it("⑯ le lien wa.me (waGesendet, App.jsx 13024 sous mae:client) écrit AUSSI la clé « # », réécrite → ses 3 cases ; ses clés par nom comme avant", async () => {
    uhr(JETZT);
    const w0 = woche(KW46, zeilen(KW46, EINS, ALT));
    const st = { mitarbeiter: [{ id: EINS.maId, name: ALT }] };
    let wa = {}, ohne = {};
    vi.setSystemTime(new Date(ENVOI));
    const ok = await waGesendet({ week: w0, eins: weekEinsaetze(w0), name: ALT, stammdaten: st, waState: {},
      setWaState: (f) => { wa = f(wa); return true; }, setWaOhne: async (f) => { ohne = f(ohne); return true; } });
    uhr(JETZT);
    expect(ok).toBe(true);
    expect(wa).toEqual({ [`${KW46.tag}_${nk(ALT)}`]: ENVOI, [`${KW46.tag}#${EINS.maId}`]: { am: ENVOI, s: KW46.tage.map((d) => `s46-0-${d}`) } });
    await lage({ w: umschreiben(w0, { vonMaId: EINS.maId, name: EINS.name }, REECRIT), wa });
    expect(zellen(await plan(EINS, KW46), EINS.maId), "serveur").toEqual(erwartet(KW46));
    expect(await bildschirm(EINS, KW46), "écran").toEqual(KW46.tage);
  });
});

describe("M9 B6bis · les deux migrations et leurs inverses (PGlite)", () => {
  const MIGS = ["20261129960000_hf_b6bis_woche_gesendet_per_maid.sql", "20261129960100_hf_b6bis_wkarte_maid_schluessel.sql"];
  const INV = MIGS.map((f) => f.replace(".sql", "_inverse.sql"));
  const FN = ["public.app_state_b6_woche_sichtbar(text,text)", "public.app_state_ma_wkarte_sicht(text,jsonb,text,text,boolean)"];
  const stand = async (w) => Object.fromEntries(await Promise.all(FN.map(async (f) => [f,
    (await w.query("select pg_get_functiondef($1::regprocedure) d, md5(p.prosrc) m, p.prosecdef s, p.proconfig::text c, p.provolatile v, coalesce(p.proacl::text, '') a from pg_proc p where p.oid = $1::regprocedure", [f])).rows[0]])));
  it("après 950000 → les deux fichiers (rejoués deux fois) → leurs inverses : chaque définition (et ses droits) redevient celle d'après 950000, octet pour octet ; les fichiers n'AJOUTENT que des lignes au corps", async () => {
    const w = await weltAufbauen({ bis: "20261129950000_hf_bestaetigung_vorbei_neue_fassung.sql" });
    try {
      const vor = await stand(w);
      expect(vor[FN[0]].m, "B6 d'avant : le corps de 901800 (md5 ec8f501c relevé en prod par la coordination)").toBe("ec8f501cb3ec551c4a61df4f86ad144f");
      expect(vor[FN[1]].m, "wkarte d'avant : la définition d'après 950000 (à relire contre la prod)").toBe("4b0e29ebb1c26cbe79a41c3d0cde1208");
      for (const f of [...MIGS, ...MIGS]) await w.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", f), "utf8")));
      const nach = await stand(w);
      for (const f of FN) {
        expect(nach[f].d, f).not.toBe(vor[f].d);
        expect({ ...nach[f], d: null, m: null }, `${f} : SECURITY DEFINER, search_path, volatilité, droits inchangés`).toEqual({ ...vor[f], d: null, m: null });
        const plus = nach[f].d.split("\n"), minus = vor[f].d.split("\n");
        expect(plus.filter((l) => !minus.includes(l)).length, `${f} : des lignes AJOUTÉES`).toBeGreaterThan(0);
        expect(minus.filter((l) => !plus.includes(l)), `${f} : aucune ligne retirée ni changée`).toEqual([]);
      }
      for (const f of INV) await w.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase/rollback", f), "utf8")));
      expect(await stand(w), "inverses : l'état d'après 950000").toEqual(vor);
    } finally { await w.close(); }
  }, 600000);
});
