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
//  LE DÉCOR D'UN ENVOI est celui que planAnAlleSenden écrit (src/modules/einsatzsteuerung/planSenden.js:876-911) :
//    · state:msgs : une Mitteilung par homme { maId, name (nom envoyé), from: "dispo", ts: <now>, text } ;
//    · state:wa   : « <tag>_<nom envoyé> » → <now> ;
//    · la copie   : index 17 du jour (lib/planKopie.js kopieStempeln), clé = le nom envoyé, { s: sid, am: <now>, i }.
//  La réécriture de la Dispo garde le sid, la maId et la copie (kopieTragen), et date le jour (stand.am).
//  PORTES : lecture rpc public.app_state_eigen_lesen (src/lib/kvEigen.js:84) sous la session du Mitarbeiter,
//  pour plan:week:<tag> ET state:wa ; puis l'ÉCRAN : weltFuerMa (planSenden.js:241) sur ces deux parts.
//  ROUGE sur eab71a3d38 : ①, ③ (pk-1), ⑥, ⑦.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { packWeek, unpackWeek, weekEinsaetze } from "../../lib/woche.js";
import { kopieStempeln } from "../../lib/planKopie.js";
import { berlinTag } from "../../lib/dates.js";
import { weltFuerMa } from "../../modules/einsatzsteuerung/planSenden.js";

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
const zeilen = (k, wer, name, bi = 0) => k.tage.map((d) => ({ bi, pi: 0, d, name, maId: wer.maId }));

/** « Plan senden » (planSenden.js:876-911) : copie, Mitteilung et clé state:wa, toutes à l'heure `am`. */
function senden(w, empfaenger, am) {
  const w1 = kopieStempeln(w, empfaenger.map((e) => e.name), am);
  const msgs = empfaenger.map((e, i) => ({ id: `m-${am}-${i}`, maId: e.maId, name: e.name, from: "dispo", topic: "allgemein",
    text: `*JOSAN-BAHNBETRIEB · Einsatzplan KW ${w.tag}*\n_${w.tag}_\n*Mitarbeiter:* ${e.name}\n\n`, ts: am, rd: true, rm: false }));
  const wa = Object.fromEntries(empfaenger.map((e) => [`${w.tag}_${nk(e.name)}`, am]));
  return { w: w1, msgs, wa };
}
/** La Dispo réécrit, dans le Kasten `bi`, chaque case portant `vonMaId` : nom (et maId) neufs ; sid, copie gardés ; jour daté. */
function umschreiben(w, { bi = 0, vonMaId, name, maId = vonMaId }, am) {
  return { ...w, blocks: w.blocks.map((b, i) => (i !== bi ? b : {
    ...b,
    pers: b.pers.map((p) => ({ ...p, perDay: p.perDay.map((z) => (z && z.maId === vonMaId ? { ...z, gemeldet: name, maId } : z)) })),
    days: b.days.map((D, d) => (b.pers.some((p) => p.perDay[d] && p.perDay[d].maId === vonMaId) ? { ...D, stand: { am } } : D)),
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
const erwartet = (k, bi = 0) => k.tage.map((d) => `b${bi}:t${d}:p0`);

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
  it("la copie de l'envoi reste sous l'ancienne graphie après la réécriture (même sid, même maId)", () => {
    const s = senden(woche(KW46, zeilen(KW46, EINS, ALT)), [{ name: ALT, maId: EINS.maId }], ENVOI);
    const w = unpackWeek(packWeek(umschreiben(s.w, { vonMaId: EINS.maId, name: EINS.name }, REECRIT)));
    const D = w.blocks[0].days[KW46.tage[0]];
    expect(Object.keys(D.gesendet)).toEqual([nk(ALT)]);
    expect(w.blocks[0].pers[0].perDay[KW46.tage[0]]).toMatchObject({ gemeldet: EINS.name, maId: EINS.maId });
  });
});

describe("B6bis · envoyée sous une ANCIENNE graphie de SA case, case réécrite avant la fin de la semaine", () => {
  it("① KW46 à venir : envoyée sous « Probe Ein » (pk-1), réécrite « Probe Eins » → ses 3 cases, au serveur ET à l'écran", async () => {
    uhr(JETZT);
    const s = senden(woche(KW46, zeilen(KW46, EINS, ALT)), [{ name: ALT, maId: EINS.maId }], ENVOI);
    await lage({ ...s, w: umschreiben(s.w, { vonMaId: EINS.maId, name: EINS.name }, REECRIT) });
    const p = await plan(EINS, KW46);
    expect(istLeer(p), "semaine vidée").toBe(false);
    expect(zellen(p, EINS.maId), "serveur").toEqual(erwartet(KW46));
    expect(await bildschirm(EINS, KW46), "écran").toEqual(KW46.tage);
  });

  it("② semaine PASSÉE (KW43 au 04.11), même histoire : visible (variante b), serveur et écran", async () => {
    uhr(JETZT);
    const s = senden(woche(KW43, zeilen(KW43, EINS, ALT)), [{ name: ALT, maId: EINS.maId }], "2026-10-16T15:00:00.000Z");
    await lage({ ...s, w: umschreiben(s.w, { vonMaId: EINS.maId, name: EINS.name }, "2026-10-17T08:00:00.000Z") });
    expect(zellen(await plan(EINS, KW43), EINS.maId)).toEqual(erwartet(KW43));
    expect(await bildschirm(EINS, KW43)).toEqual(KW43.tage);
  });

  it("③ deux MA (Kasten 0 : pk-1 réécrit ; Kasten 1 : pk-2 envoyé sous sa fiche) : chacun les siennes, RIEN de l'autre", async () => {
    uhr(JETZT);
    const w0 = woche(KW46, [...zeilen(KW46, EINS, ALT, 0), ...zeilen(KW46, ZWEI, ZWEI.name, 1)]);
    const s = senden(w0, [{ name: ALT, maId: EINS.maId }, { name: ZWEI.name, maId: ZWEI.maId }], ENVOI);
    await lage({ ...s, w: umschreiben(s.w, { vonMaId: EINS.maId, name: EINS.name }, REECRIT) });
    const p1 = await plan(EINS, KW46), p2 = await plan(ZWEI, KW46);
    expect(zellen(p2, ZWEI.maId), "pk-2 : les siennes").toEqual(erwartet(KW46, 1));
    expect(zellen(p2, EINS.maId), "rien de pk-1 chez pk-2").toEqual([]);
    expect(await bildschirm(ZWEI, KW46, EINS.maId), "écran de pk-2 : rien de pk-1").toEqual([]);
    expect(zellen(p1, ZWEI.maId), "rien de pk-2 chez pk-1").toEqual([]);
    expect(await bildschirm(EINS, KW46, ZWEI.maId), "écran de pk-1 : rien de pk-2").toEqual([]);
    expect(zellen(p1, EINS.maId), "pk-1 : les siennes").toEqual(erwartet(KW46, 0));
    expect(await bildschirm(EINS, KW46), "écran de pk-1").toEqual(KW46.tage);
  });

  it("④ semaine NON envoyée : vide, même si l'ancienne graphie traîne (clé, Mitteilung et copie d'une AUTRE semaine ; case encore sous « Probe Ein »)", async () => {
    uhr(JETZT);
    const alt45 = senden(woche(KW45, zeilen(KW45, EINS, ALT)), [{ name: ALT, maId: EINS.maId }], "2026-10-30T10:00:00.000Z");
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
    const s = senden(woche(KW46, zeilen(KW46, ZWEI, "Probe Zwo")), [{ name: "Probe Zwo", maId: ZWEI.maId }], ENVOI);
    await lage({ ...s, w: umschreiben(s.w, { vonMaId: ZWEI.maId, name: EINS.name, maId: EINS.maId }, REECRIT) });
    const p = await plan(EINS, KW46);
    expect(istLeer(p)).toBe(true);
    expect(zellen(p, EINS.maId)).toEqual([]);
    expect(await bildschirm(EINS, KW46)).toEqual([]);
    expect(zellen(await plan(ZWEI, KW46), EINS.maId), "pk-2 ne voit pas la case de pk-1").toEqual([]);
  });

  it("⑥ nom de la case changé vers un nom SANS RAPPORT (« Quirin Rabe »), même maId : ses 3 cases, serveur et écran", async () => {
    uhr(JETZT);
    const s = senden(woche(KW46, zeilen(KW46, EINS, ALT)), [{ name: ALT, maId: EINS.maId }], ENVOI);
    await lage({ ...s, w: umschreiben(s.w, { vonMaId: EINS.maId, name: "Quirin Rabe" }, REECRIT) });
    expect(zellen(await plan(EINS, KW46), EINS.maId), "serveur").toEqual(erwartet(KW46));
    expect(await bildschirm(EINS, KW46), "écran").toEqual(KW46.tage);
  });

  it("⑦ graphie changée DEUX fois (« Probe Ein » → « Probe Einz » → « Probe Eins ») : ses 3 cases — envoyée sous la 1re seule, ou sous la 1re puis la 2e", async () => {
    uhr(JETZT);
    const s1 = senden(woche(KW46, zeilen(KW46, EINS, ALT)), [{ name: ALT, maId: EINS.maId }], ENVOI);
    const mitte = umschreiben(s1.w, { vonMaId: EINS.maId, name: "Probe Einz" }, REECRIT);
    // (a) envoyée sous la première seulement
    await lage({ ...s1, w: umschreiben(mitte, { vonMaId: EINS.maId, name: EINS.name }, REECRIT2) });
    expect(zellen(await plan(EINS, KW46), EINS.maId), "(a) serveur").toEqual(erwartet(KW46));
    expect(await bildschirm(EINS, KW46), "(a) écran").toEqual(KW46.tage);
    // (b) renvoyée sous la deuxième, puis réécrite sous la troisième
    const s2 = senden(mitte, [{ name: "Probe Einz", maId: EINS.maId }], ENVOI2);
    await lage({ w: umschreiben(s2.w, { vonMaId: EINS.maId, name: EINS.name }, REECRIT2), msgs: [...s1.msgs, ...s2.msgs], wa: { ...s1.wa, ...s2.wa } });
    expect(zellen(await plan(EINS, KW46), EINS.maId), "(b) serveur").toEqual(erwartet(KW46));
    expect(await bildschirm(EINS, KW46), "(b) écran").toEqual(KW46.tage);
  });

  it("témoin : envoyée sous la graphie de la fiche, rien réécrit → ses 3 cases (le chemin d'aujourd'hui)", async () => {
    uhr(JETZT);
    await lage(senden(woche(KW46, zeilen(KW46, EINS, EINS.name)), [{ name: EINS.name, maId: EINS.maId }], ENVOI));
    expect(zellen(await plan(EINS, KW46), EINS.maId)).toEqual(erwartet(KW46));
    expect(await bildschirm(EINS, KW46)).toEqual(KW46.tage);
  });
});
