// ============================================================
//  HOTFIX 29.11.2026 · NON-RÉGRESSION « un Mitarbeiter ne voit pas ses Schichten » — KW PAR KW.
//  Monde de la matrice RLS (m2-s-droits/_welt.js : TOUTES les migrations, droits de PRODUCTION),
//  read_from["ma:schichten_nur_versendet"] = "an" comme en prod. DONNÉES INVENTÉES (« Probe Eins »,
//  « Probe Zwei », pk-1, pk-2 ; app:stammdaten et profils posés ici, jamais relus par le banc).
//  Horloge : Date feinte (vi.setSystemTime) APRÈS la naissance du monde — PGlite prend son now()
//  à la même horloge (mesuré), le client (heuteIso, zellUrteil) aussi.
//  Plage : KW43 (19.10-25.10.26, passage à l'heure d'hiver le dim. 25.10), KW44 (26.10-01.11.26,
//  à cheval sur octobre/novembre), KW45 (02.11-08.11.26), KW46 (09.11-15.11.26).
//  PORTES :
//   · lecture : rpc public.app_state_eigen_lesen(p_key) sous la session du Mitarbeiter — celle de
//     l'app (src/lib/kvEigen.js:84) ; projection app_state_ma_projektion → app_state_b6_woche_sichtbar
//     (20261113433655 + 20261129901800) → app_state_ma_plan_sicht. Puis, pour l'écran, le juge par
//     case du client : weltFuerMa (src/modules/einsatzsteuerung/planSenden.js:241) sur la valeur
//     projetée et la part projetée de state:wa — comme App.jsx:19537.
//   · écriture d'une réponse : rpc public.app_state_eigen_schreiben(p_key, p_wert, p_version) sur
//     state:conf2 (session Mitarbeiter) → déclencheur trg_15y_conf2_vorbei (conf2_vorbei_garde,
//     20261129950000).
//   · réponse côté client : bestaetigungRepository.antwort (src/modules/bestaetigung/repository.js:357)
//     → planTor (src/modules/bestaetigung/planTor.js:119) ; statut Dispo : wochenStatus (logic.js).
//  ROUGE sans le hotfix (901800, 950000 retirées, planTor.js de 77a670c038) : (a) B6 et la matrice
//  « nom de la case » sur les KW non passées, (c), (d).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { packWeek, unpackWeek, weekEinsaetze, setBestaetigungsTor } from "../../lib/woche.js";
import { kopieStempeln } from "../../lib/planKopie.js";
import { berlinTag } from "../../lib/dates.js";
import { MEM, setDemo, sSet, sGet } from "../../lib/storage.js";
import { weltFuerMa } from "../../modules/einsatzsteuerung/planSenden.js";
import { bestaetigungRepository } from "../../modules/bestaetigung/repository.js";
import { sKey, schnappschuss, alleSchichtenVon, wochenStatus, wKey } from "../../modules/bestaetigung/logic.js";
import { planTorSetzen } from "../../modules/bestaetigung/planTorSchalter.js";

// ---- la plage : lundi = minuit de BERLIN (CEST le 19.10, CET ensuite) -----------------------------
const KWS = [
  { kw: 43, tag: "19.10-25.10.26", monday: "2026-10-18T22:00:00.000Z", mo: "2026-10-19", tage: [0, 2, 6], wort: "heure d'hiver le dim. 25.10" },
  { kw: 44, tag: "26.10-01.11.26", monday: "2026-10-25T23:00:00.000Z", mo: "2026-10-26", tage: [0, 5, 6], wort: "31.10 → 01.11" },
  { kw: 45, tag: "02.11-08.11.26", monday: "2026-11-01T23:00:00.000Z", mo: "2026-11-02", tage: [0, 2, 4], wort: "KW45" },
  { kw: 46, tag: "09.11-15.11.26", monday: "2026-11-08T23:00:00.000Z", mo: "2026-11-09", tage: [1, 3, 5], wort: "KW46" },
];
const KW = Object.fromEntries(KWS.map((k) => [k.kw, k]));
const sonntag = (k) => { const d = new Date(k.mo + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + 6); return d.toISOString().slice(0, 10); };
// ---- les horloges (instant UTC → jour de Berlin) -------------------------------------------------
const UHREN = [
  { id: "20.10 10:00 (KW43 en cours)", iso: "2026-10-20T08:00:00.000Z", heute: "2026-10-20" },
  { id: "lun. 26.10 00:30 Berlin = 25.10 23:30Z", iso: "2026-10-25T23:30:00.000Z", heute: "2026-10-26" },
  { id: "04.11 12:00 (KW45 en cours)", iso: "2026-11-04T11:00:00.000Z", heute: "2026-11-04" },
  { id: "lun. 09.11 00:30 Berlin = 08.11 23:30Z", iso: "2026-11-08T23:30:00.000Z", heute: "2026-11-09" },
  { id: "29.11 (tout passé)", iso: "2026-11-29T11:00:00.000Z", heute: "2026-11-29" },
];
const UHR = Object.fromEntries(UHREN.map((u) => [u.heute, u]));
const vorbei = (k, u) => sonntag(k) < u.heute;   // la variante b : semaine ENTIÈREMENT passée au jour de Berlin

const EINS = { name: "Probe Eins", maId: "pk-1", konto: () => KONTEN.ma };
const ZWEI = { name: "Probe Zwei", maId: "pk-2", konto: () => KONTEN.ma2 };
const ALT_NAME = "Probe Ein";   // la graphie de la case de pk-1 au moment de l'envoi (fiche renommée depuis)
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
/** La part que l'app lit (kvEigen.js:84) : { value (objet), version } ou null. */
const teil = (konto, key) => alsMa(konto, async () => {
  const r = (await db.query("select public.app_state_eigen_lesen($1) r", [key])).rows[0].r;
  return r && r.value != null ? { value: JSON.parse(r.value), version: r.version == null ? null : Number(r.version) } : null;
});

// ---- une semaine du plan : `belegung` = [{ bi, pi, d, name, maId }] -------------------------------
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
function woche(k, belegung, { uhrzeit = {} } = {}) {
  const nB = Math.max(1, ...belegung.map((x) => x.bi + 1));
  const blocks = Array.from({ length: nB }, (_, bi) => {
    const hier = belegung.filter((x) => x.bi === bi);
    const nP = Math.max(1, ...hier.map((x) => x.pi + 1));
    return {
      addr: `Probeweg ${bi + 1}`, rechnr: "", titles: Array(7).fill(`Baustelle ${bi ? "Sued" : "Nord"}`),
      days: Array(7).fill(null).map((_, d) => {
        const belegt = hier.some((x) => x.d === d);
        const u = uhrzeit[d] || (k.kw === 43 && d === 6 ? "01:00-05:00" : "07:00-15:00");   // dim. 25.10 : à travers l'heure répétée
        return { sid: `s${k.kw}-${bi}-${d}`, uhrzeit: belegt ? u : "", kunde: belegt ? "Kunde X" : "" };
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
const nurEr = (k, wer, name = wer.name) => k.tage.map((d) => ({ bi: 0, pi: 0, d, name, maId: wer.maId }));

/** Les cases projetées (forme packWeek : p[pi][d] = [funktion, gemeldet, abgerechnet, auto, maId…]) qui portent `maId`. */
const zellen = (p, maId) => ((p && p.blocks) || []).flatMap((b, bi) => (b.p || []).flatMap((row, pi) => (row || [])
  .map((c, d) => (Array.isArray(c) && c[4] === maId && c[1] ? `b${bi}:t${d}:p${pi}` : null)).filter(Boolean)));
const istLeer = (p) => !!p && Array.isArray(p.blocks) && p.blocks.every((b) => b.a === "" && Array.isArray(b.d) && b.d.length === 0);
const plan = async (wer, k) => (await teil(wer.konto(), "plan:week:" + k.tag))?.value ?? null;
/** L'ÉCRAN : la valeur projetée et la part projetée de state:wa passées au juge par case du client. */
async function bildschirm(wer, k) {
  const p = await plan(wer, k);
  const wa = (await teil(wer.konto(), "state:wa"))?.value || {};
  const w = weltFuerMa({ weeks: [unpackWeek(p)] }, wer.name, wa).weeks[0];
  return weekEinsaetze(w).filter((e) => e.maId === wer.maId).map((e) => ({ d: e.tag, uhrzeit: e.uhrzeit }));
}
const gesendet = (tag, name, am = "2026-10-16T15:00:00.000Z") => ({ [`${tag}_${nk(name)}`]: am });

beforeAll(async () => {
  db = await weltAufbauen();
  await db.exec("set session_replication_role = replica");
  await db.query(`insert into public.app_config (key, value) values ('read_from', '{"ma:schichten_nur_versendet":"an"}'::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`);
  await setze("app:stammdaten", { mitarbeiter: [{ id: EINS.maId, name: EINS.name }, { id: ZWEI.maId, name: ZWEI.name }] });   // écrite, jamais lue par ce banc
  await setze("state:wa", {});
  await setze("state:conf2", {});
  await db.query("update public.profiles set mitarbeiter_id = $2, name = $3 where id = $1", [KONTEN.ma.sub, EINS.maId, EINS.name]);
  await db.query("update public.profiles set mitarbeiter_id = $2, name = $3 where id = $1", [KONTEN.ma2.sub, ZWEI.maId, ZWEI.name]);
  await db.exec("set session_replication_role = origin");
  vi.useFakeTimers({ toFake: ["Date"] });
}, 600000);
afterAll(async () => { vi.useRealTimers(); await db?.close(); });

describe("décor : la plage, les lundis de Berlin, les horloges", () => {
  it("chaque lundi est minuit à Berlin (été puis hiver), chaque horloge tombe sur le jour de Berlin voulu", () => {
    for (const k of KWS) expect(berlinTag(k.monday), k.tag).toBe(k.mo);
    for (const k of KWS) expect(berlinTag(k.mo), "un jour seul reste tel quel").toBe(k.mo);
    for (const u of UHREN) expect(berlinTag(u.iso), u.id).toBe(u.heute);
    expect(sonntag(KW[43])).toBe("2026-10-25");
    expect(KW[44].tag.slice(0, 5) + "→" + KW[44].tag.slice(6, 11)).toBe("26.10→01.11");
  });
  it("PGlite suit l'horloge feinte : now() au jour de Berlin", async () => {
    uhr(UHR["2026-11-09"].iso);
    expect((await db.query("select (now() at time zone 'Europe/Berlin')::date::text d")).rows[0].d).toBe("2026-11-09");
  });
});

describe("(a) toute Schicht ENVOYÉE ou PASSÉE qui porte sa maId lui est rendue", () => {
  for (const u of [UHR["2026-10-20"], UHR["2026-11-04"]]) {
    it(`B6 · KW45 envoyée sous le NOM DE SA CASE (« ${ALT_NAME} », sa maId), fiche renommée « ${EINS.name} » — ${u.id}`, async () => {
      uhr(u.iso);
      await setze("plan:week:" + KW[45].tag, packWeek(woche(KW[45], nurEr(KW[45], EINS, ALT_NAME))));
      await setze("state:wa", gesendet(KW[45].tag, ALT_NAME, "2026-10-18T16:00:00.000Z"));
      const p = await plan(EINS, KW[45]);
      expect(istLeer(p), "semaine vidée (avant 901800)").toBe(false);
      expect(zellen(p, EINS.maId)).toEqual(["b0:t0:p0", "b0:t2:p0", "b0:t4:p0"]);
      expect((await bildschirm(EINS, KW[45])).map((x) => x.d), "l'écran ne les vide pas").toEqual([0, 2, 4]);
    });
  }

  it("case RÉÉCRITE après l'envoi (KW45, envoyée le 30.10, heure changée le 03.11) — 04.11 : il voit ce qu'il a REÇU", async () => {
    uhr(UHR["2026-11-04"].iso);
    const envoi = "2026-10-30T10:00:00.000Z";
    const w0 = kopieStempeln(woche(KW[45], nurEr(KW[45], EINS)), [EINS.name], envoi);
    const w1 = { ...w0, blocks: w0.blocks.map((b) => ({ ...b, days: b.days.map((D, d) => (d >= 2 && D.uhrzeit ? { ...D, uhrzeit: "09:00-17:00", stand: { am: "2026-11-03T08:00:00.000Z" } } : D)) })) };
    await setze("plan:week:" + KW[45].tag, packWeek(w1));
    await setze("state:wa", gesendet(KW[45].tag, EINS.name, envoi));
    expect(zellen(await plan(EINS, KW[45]), EINS.maId)).toEqual(["b0:t0:p0", "b0:t2:p0", "b0:t4:p0"]);
    // lun. 02.11 passé : tel qu'il est ; mer. 04.11 (aujourd'hui) et ven. 06.11 : la copie reçue (07:00-15:00)
    expect(await bildschirm(EINS, KW[45])).toEqual([{ d: 0, uhrzeit: "07:00-15:00" }, { d: 2, uhrzeit: "07:00-15:00" }, { d: 4, uhrzeit: "07:00-15:00" }]);
  });

  it("case RÉÉCRITE après l'envoi, la semaine déjà passée (KW45 réécrite le 26.11, comme en prod) — 29.11 : visible, telle qu'elle est", async () => {
    uhr(UHR["2026-11-29"].iso);
    const envoi = "2026-10-30T10:00:00.000Z";
    const w0 = kopieStempeln(woche(KW[45], nurEr(KW[45], EINS)), [EINS.name], envoi);
    const w1 = { ...w0, blocks: w0.blocks.map((b) => ({ ...b, days: b.days.map((D) => (D.uhrzeit ? { ...D, uhrzeit: "06:00-14:00", stand: { am: "2026-11-26T09:00:00.000Z" } } : D)) })) };
    await setze("plan:week:" + KW[45].tag, packWeek(w1));
    for (const wa of [gesendet(KW[45].tag, EINS.name, envoi), gesendet(KW[45].tag, ALT_NAME, envoi)]) {
      await setze("state:wa", wa);
      expect(zellen(await plan(EINS, KW[45]), EINS.maId)).toEqual(["b0:t0:p0", "b0:t2:p0", "b0:t4:p0"]);
      expect((await bildschirm(EINS, KW[45])).map((x) => x.uhrzeit)).toEqual(["06:00-14:00", "06:00-14:00", "06:00-14:00"]);
    }
  });

  it("deux Mitarbeiter dans la KW44 (31.10 → 01.11) : chacun voit les SIENNES, pas celles de l'autre", async () => {
    uhr(UHR["2026-10-20"].iso);
    const k = KW[44];
    const bel = [
      ...nurEr(k, EINS),                                                   // Kasten 0 : pk-1 lun., sam. 31.10, dim. 01.11
      { bi: 0, pi: 1, d: 3, name: ZWEI.name, maId: ZWEI.maId },            // Kasten 0, jeu. : pk-2 seul ce jour-là
      ...[1, 5, 6].map((d) => ({ bi: 1, pi: 0, d, name: ZWEI.name, maId: ZWEI.maId })),   // Kasten 1 : pk-2
    ];
    await setze("plan:week:" + k.tag, packWeek(woche(k, bel)));
    await setze("state:wa", { ...gesendet(k.tag, EINS.name), ...gesendet(k.tag, ZWEI.name) });
    const p1 = await plan(EINS, k), p2 = await plan(ZWEI, k);
    expect(zellen(p1, EINS.maId)).toEqual(["b0:t0:p0", "b0:t5:p0", "b0:t6:p0"]);
    expect(zellen(p1, ZWEI.maId), "rien de pk-2 chez pk-1").toEqual([]);
    expect(zellen(p2, ZWEI.maId).sort()).toEqual(["b0:t3:p1", "b1:t1:p0", "b1:t5:p0", "b1:t6:p0"]);
    expect(zellen(p2, EINS.maId), "rien de pk-1 chez pk-2").toEqual([]);
    expect((await bildschirm(EINS, k)).map((x) => x.d)).toEqual([0, 5, 6]);
    expect((await bildschirm(ZWEI, k)).map((x) => x.d).sort()).toEqual([1, 3, 5, 6]);
    // envoyée à pk-1 seulement : pk-2 n'a rien, pk-1 a toujours les siennes
    await setze("state:wa", gesendet(k.tag, EINS.name));
    expect(istLeer(await plan(ZWEI, k))).toBe(true);
    expect(zellen(await plan(EINS, k), EINS.maId)).toHaveLength(3);
  });

  it("règle figée : le collègue du MÊME Kasten-jour reste visible (l'équipe de sa Schicht), jamais ailleurs", async () => {
    uhr(UHR["2026-10-20"].iso);
    const k = KW[46];
    await setze("plan:week:" + k.tag, packWeek(woche(k, [...nurEr(k, EINS), { bi: 0, pi: 1, d: 1, name: ZWEI.name, maId: ZWEI.maId }, { bi: 0, pi: 1, d: 2, name: ZWEI.name, maId: ZWEI.maId }])));
    await setze("state:wa", { ...gesendet(k.tag, EINS.name), ...gesendet(k.tag, ZWEI.name) });
    expect(zellen(await plan(EINS, k), ZWEI.maId), "mar. 10.11 : même Kasten-jour → visible ; mer. 11.11 : pk-1 absent → non").toEqual(["b0:t1:p1"]);
  });

  it("Schicht PASSÉE d'une semaine envoyée plus tôt : KW43 envoyée le 16.10 — le 20.10 (lun. 19.10 passé) et le 29.11 (tout passé)", async () => {
    const k = KW[43];
    await setze("plan:week:" + k.tag, packWeek(woche(k, nurEr(k, EINS))));
    await setze("state:wa", gesendet(k.tag, EINS.name));
    for (const u of [UHR["2026-10-20"], UHR["2026-11-29"]]) {
      uhr(u.iso);
      expect(zellen(await plan(EINS, k), EINS.maId), u.id).toEqual(["b0:t0:p0", "b0:t2:p0", "b0:t6:p0"]);
      expect(await bildschirm(EINS, k), u.id).toEqual([{ d: 0, uhrzeit: "07:00-15:00" }, { d: 2, uhrzeit: "07:00-15:00" }, { d: 6, uhrzeit: "01:00-05:00" }]);
    }
  });
});

describe("(b) une semaine NON envoyée reste vide — sauf la semaine ENTIÈREMENT passée (variante b, règle figée)", () => {
  it("20.10 : KW43 en cours non envoyée → vide, MÊME son lundi 19.10 passé ; KW44-46 → vides (serveur et écran)", async () => {
    uhr(UHR["2026-10-20"].iso);
    await setze("state:wa", {});
    for (const k of KWS) {
      await setze("plan:week:" + k.tag, packWeek(woche(k, nurEr(k, EINS))));
      const p = await plan(EINS, k);
      expect(istLeer(p), k.tag).toBe(true);
      expect(zellen(p, EINS.maId), k.tag).toEqual([]);
      expect(await bildschirm(EINS, k), k.tag).toEqual([]);
    }
  });
  it("29.11 : les quatre semaines, jamais envoyées, sont ENTIÈREMENT passées → ses cases visibles (lecture seule)", async () => {
    uhr(UHR["2026-11-29"].iso);
    await setze("state:wa", {});
    for (const k of KWS) {
      await setze("plan:week:" + k.tag, packWeek(woche(k, nurEr(k, EINS))));
      expect(zellen(await plan(EINS, k), EINS.maId), k.tag).toHaveLength(3);
      expect((await bildschirm(EINS, k)).map((x) => x.d), k.tag).toEqual(k.tage);
    }
  });
  it("la bascule se juge au jour de BERLIN : dim. 08.11 23:59 → KW45 vide ; lun. 09.11 00:30 (= 08.11 23:30Z) → visible ; KW46 vide", async () => {
    await setze("state:wa", {});
    for (const k of [KW[45], KW[46]]) await setze("plan:week:" + k.tag, packWeek(woche(k, nurEr(k, EINS))));
    uhr("2026-11-08T22:59:00.000Z");
    expect(istLeer(await plan(EINS, KW[45]))).toBe(true);
    uhr(UHR["2026-11-09"].iso);
    expect(zellen(await plan(EINS, KW[45]), EINS.maId)).toHaveLength(3);
    expect(istLeer(await plan(EINS, KW[46]))).toBe(true);
  });
  it("même bascule au passage à l'heure d'hiver : lun. 26.10 00:30 (= 25.10 23:30Z) → KW43 visible ; dim. 25.10 23:30 CET (22:30Z) → vide", async () => {
    await setze("state:wa", {});
    await setze("plan:week:" + KW[43].tag, packWeek(woche(KW[43], nurEr(KW[43], EINS))));
    uhr("2026-10-25T22:30:00.000Z");
    expect(istLeer(await plan(EINS, KW[43]))).toBe(true);
    uhr(UHR["2026-10-26"].iso);
    expect(zellen(await plan(EINS, KW[43]), EINS.maId)).toHaveLength(3);
  });
  it("la clé d'envoi sous le nom de la case ne vaut pas pour une case qui porte la maId d'un AUTRE", async () => {
    uhr(UHR["2026-10-20"].iso);
    await setze("plan:week:" + KW[45].tag, packWeek(woche(KW[45], nurEr(KW[45], ZWEI, ALT_NAME))));
    await setze("state:wa", gesendet(KW[45].tag, ALT_NAME));
    expect(istLeer(await plan(EINS, KW[45]))).toBe(true);
  });
});

describe("matrice : chaque KW × chaque horloge, (a) et (b) sur le même décor", () => {
  for (const u of UHREN) {
    for (const k of KWS) {
      const past = vorbei(k, u);
      it(`${k.tag} (${k.wort}) à ${u.id} : envoyée (fiche) → 3 ; envoyée (nom de la case) → 3 ; non envoyée → ${past ? "3 (passée)" : "vide"}`, async () => {
        uhr(u.iso);
        // ses cases sous la graphie d'envoi (Kasten 0) + une case de pk-2 dans un autre Kasten : jamais chez pk-1
        const bel = (name) => [...nurEr(k, EINS, name), { bi: 1, pi: 0, d: k.tage[0], name: ZWEI.name, maId: ZWEI.maId }];
        const faelle = [
          { id: "fiche", name: EINS.name, wa: gesendet(k.tag, EINS.name), soll: 3 },
          { id: "case", name: ALT_NAME, wa: gesendet(k.tag, ALT_NAME), soll: 3 },
          { id: "non envoyée", name: EINS.name, wa: {}, soll: past ? 3 : 0 },
        ];
        const ist = {};
        for (const f of faelle) {
          await setze("plan:week:" + k.tag, packWeek(woche(k, bel(f.name))));
          await setze("state:wa", { ...f.wa, ...gesendet(k.tag, ZWEI.name) });
          const p = await plan(EINS, k);
          ist[f.id] = { n: zellen(p, EINS.maId).length, fremd: zellen(p, ZWEI.maId).length, leer: istLeer(p) };
        }
        expect(ist).toEqual({
          fiche: { n: 3, fremd: 0, leer: false },
          case: { n: 3, fremd: 0, leer: false },
          "non envoyée": { n: past ? 3 : 0, fremd: 0, leer: !past },
        });
      });
    }
  }
});

// ---- (c) F1 : le client (magasin démo), la porte du plan juge la copie reçue -------------------
describe("(c) F1 · copie reçue, Dispo modifie sans renvoyer : confirmable UNE fois, la seconde sans effet", () => {
  const k = KW[46];
  const ENVOI = "2026-11-03T16:00:00.000Z";
  const zeile = (name, d) => ({ perDay: Array(7).fill(null).map((_, i) => (i === d ? { ...leer(), funktion: "SAS", gemeldet: name } : leer())) });
  function wocheC() {
    const b = { addr: "Probeweg 1", rechnr: "", titles: Array(7).fill(""), days: Array(7).fill(null).map((_, d) => ({ sid: `c-${d}`, uhrzeit: "", kunde: "" })), pers: [], mat: [] };
    b.titles[1] = "BAU-PROBE-NORD"; b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "Kunde X" };
    b.pers.push(zeile(EINS.name, 1), zeile(ZWEI.name, 1));
    return { tag: k.tag, monday: k.monday, blocks: [b] };
  }
  const geste = (w, name) => {
    const e = weekEinsaetze(w).find((x) => x.name === name);
    return { tag: w.tag, name, schichtKey: sKey(e), snap: schnappschuss(e, w.monday), alleSchichten: alleSchichtenVon(w, name), status: "bestaetigt", grund: null, quelle: "app" };
  };
  async function lage(aendern) {
    const w0 = kopieStempeln(wocheC(), [EINS.name, ZWEI.name], ENVOI);
    const wa = { [wKey(k.tag, EINS.name)]: ENVOI, [wKey(k.tag, ZWEI.name)]: ENVOI };
    await sSet("state:wa", wa);
    const w1 = aendern(w0);
    await sSet("plan:week:" + k.tag, packWeek(w1));                       // la Dispo modifie, sans « Plan senden »
    return { w1, sicht: weltFuerMa({ weeks: [w1] }, ZWEI.name, wa).weeks[0] };
  }
  const dispo = async (w, name) => {
    const { conf, conf2 } = await bestaetigungRepository.list(k.tag);
    return wochenStatus(w, conf, conf2).get(weekEinsaetze(w).find((x) => x.name === name).id) || {};
  };
  beforeEach(() => { uhr(UHR["2026-11-04"].iso); setDemo(true); for (const x of Object.keys(MEM)) delete MEM[x]; setBestaetigungsTor(null); planTorSetzen(true); });

  it("heure changée (07:00-15:00 → 09:00-17:00) : 1re confirmation écrite ; 2e acceptée SANS EFFET ; la Dispo voit « bestätigt » + l'heure confirmée", async () => {
    const { w1, sicht } = await lage((w) => ({ ...w, blocks: w.blocks.map((b) => ({ ...b, days: b.days.map((D, d) => (d === 1 ? { ...D, uhrzeit: "09:00-17:00", stand: { am: "2026-11-04T08:00:00.000Z" } } : D)) })) }));
    expect(weekEinsaetze(sicht).find((x) => x.name === ZWEI.name).uhrzeit, "il voit ce qu'il a reçu").toBe("07:00-15:00");
    const g = geste(sicht, ZWEI.name);
    const e1 = await bestaetigungRepository.antwort(g);                  // avant F1 : « Der Plan wurde geändert — bitte neu ansehen »
    expect(e1).toMatchObject({ st: "bestaetigt", snap: { u: "07:00-15:00" } });
    const nach1 = JSON.stringify((await sGet("state:conf2", {}))[wKey(k.tag, ZWEI.name)].schichten[g.schichtKey]);
    uhr("2026-11-04T11:05:00.000Z");
    const e2 = await bestaetigungRepository.antwort(g);                  // la seconde : PAS refusée
    const { ts: t1, ...r1 } = JSON.parse(nach1); const { ts: t2, ...r2 } = e2;
    expect(r2, "même statut, même empreinte, même snap : sans effet").toEqual(r1);
    expect(t2 > t1, "seule l'heure de la réponse avance").toBe(true);
    const s = await dispo(w1, ZWEI.name);
    expect({ st: s.st, uhrzeitAlt: s.uhrzeitAlt, uhrzeitNeu: s.uhrzeitNeu, ts: s.ts }).toEqual({ st: "bestaetigt", uhrzeitAlt: "07:00-15:00", uhrzeitNeu: "09:00-17:00", ts: t2 });
  });

  it("lieu changé : il confirme ce qu'il a reçu, la Dispo voit « geändert » (à renvoyer) — même après une 2e confirmation", async () => {
    const { w1, sicht } = await lage((w) => ({ ...w, blocks: w.blocks.map((b) => ({ ...b, titles: b.titles.map((t, d) => (d === 1 ? "BAU-PROBE-SUED" : t)) })) }));
    const g = geste(sicht, ZWEI.name);
    await expect(bestaetigungRepository.antwort(g)).resolves.toMatchObject({ st: "bestaetigt" });
    expect((await dispo(w1, ZWEI.name)).st).toBe("geaendert");
    await expect(bestaetigungRepository.antwort(g)).resolves.toMatchObject({ st: "bestaetigt" });
    expect((await dispo(w1, ZWEI.name)).st).toBe("geaendert");
  });
});

// ---- (d) F3 : le serveur, par le vrai rpc ---------------------------------------------------------
describe("(d) F3 · une réponse sur une semaine NON envoyée → 42501, par app_state_eigen_schreiben", () => {
  const eintrag = (k, d, st = "bestaetigt") => {
    const tagIso = new Date(Date.parse(k.mo + "T12:00:00Z") + d * 864e5).toISOString().slice(0, 10);
    return { st, ts: new Date().toISOString(), quelle: "app", v: `${tagIso}|B|T|F`, snap: { d: tagIso, u: "07:00-15:00", b: "B", t: "T", f: "F" }, ...(st === "abgelehnt" ? { grund: "krank" } : {}) };
  };
  async function antworten(wer, k, d, st) {
    const vor = await teil(wer.konto(), "state:conf2");
    const wk = `${k.tag}_${nk(wer.name)}`;
    const neu = { ...(vor?.value || {}), [wk]: { ts: new Date().toISOString(), schichten: { [`b0:t${d}:p0`]: eintrag(k, d, st) } } };
    return alsMa(wer.konto(), () => db.query("select public.app_state_eigen_schreiben($1, $2, $3)", ["state:conf2", JSON.stringify(neu), vor?.version ?? null]))
      .then(() => "ok", (e) => `${e.code} ${String(e.message || e).split("\n")[0]}`);
  }
  beforeEach(async () => { uhr(UHR["2026-11-04"].iso); await setze("state:conf2", {}); });

  for (const st of ["bestaetigt", "abgelehnt"]) {
    it(`KW46 à venir, jamais envoyée : « ${st} » → 42501 Noch nicht freigegeben ; rien d'écrit`, async () => {
      const k = KW[46];
      await setze("plan:week:" + k.tag, packWeek(woche(k, nurEr(k, EINS))));
      await setze("state:wa", gesendet(KW[45].tag, EINS.name));            // une AUTRE semaine envoyée : ne vaut pas pour celle-ci
      expect(await antworten(EINS, k, 1, st)).toMatch(/^42501 Noch nicht freigegeben/);
      expect(JSON.parse((await db.query("select value from public.app_state where key = 'state:conf2'")).rows[0].value)).toEqual({});
    });
  }
  it("témoins : la même réponse passe une fois la semaine envoyée — sous la fiche, ou sous le nom de SA case (B6)", async () => {
    const k = KW[46];
    await setze("plan:week:" + k.tag, packWeek(woche(k, nurEr(k, EINS))));
    await setze("state:wa", gesendet(k.tag, EINS.name, "2026-11-03T16:00:00.000Z"));
    expect(await antworten(EINS, k, 1, "bestaetigt")).toBe("ok");
    await setze("state:conf2", {});
    await setze("plan:week:" + k.tag, packWeek(woche(k, nurEr(k, EINS, ALT_NAME))));
    await setze("state:wa", gesendet(k.tag, ALT_NAME, "2026-11-03T16:00:00.000Z"));
    expect(await antworten(EINS, k, 1, "bestaetigt")).toBe("ok");
  });
  it("témoin : semaine ENTIÈREMENT passée non envoyée — refusée aussi (« vorbei » : seule l'Einsatzleitung)", async () => {
    uhr(UHR["2026-11-29"].iso);
    const k = KW[45];
    await setze("plan:week:" + k.tag, packWeek(woche(k, nurEr(k, EINS))));
    await setze("state:wa", {});
    expect(await antworten(EINS, k, 2, "bestaetigt")).toMatch(/^42501 /);
  });
});
