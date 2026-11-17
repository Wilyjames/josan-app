// ============================================================
//  LAUF 4 · ma-erreichbarkeit · TOUR 9 — LA LISTE DES ORPHELINES SORT DE state:wa.
//  Mesure prod du coordinateur (06.11, lecture seule) : app_config.kv_spiegel.wa = « an ».
//  Le miroir kvs_wa découpe CHAQUE clé de state:wa au premier « _ » : la liste
//  « ohne:<tag>_<nom> » du tour 8 (m1) y devenait une ligne wochenplan_versand de
//  semaine « ohne:<tag> ». Décision du coordinateur : option (a), une clé à elle,
//  `state:wa_ohne` (migration 20261113432940 : droit d'écriture de state:wa, MA fermé).
//  Ce banc garde :
//   ① le client n'écrit plus AUCUNE clé « ohne: » dans state:wa (wa.me et in-app) ;
//   ② la liste part dans state:wa_ohne, et m1 tient toujours par elle ;
//   ③ pglite, miroir wa = « an » : ce que le client écrit dans state:wa ne fait
//     AUCUNE ligne de semaine « ohne:% » ; state:wa_ohne ne fait aucune ligne ;
//   ④ la porte : une Dispo qui écrit state:wa l'écrit ; un MA ne la lit pas.
//  DONNÉES INVENTÉES.
// ============================================================
/* global process */
process.env.TZ = "Europe/Berlin";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { vi } from "vitest";
vi.mock("../../modules/bestaetigung/maeClient.js", () => ({ MAE_CLIENT: "mae:client", maeClientAn: () => true }));   // D5 (39) : les parties CLIENT de ce banc jugent le lot SOUS la clé mae:client (EIN)

//  Les modules de l'app veulent un `window` à l'import ; pglite (emscripten) se croit alors dans
//  un navigateur. Les doublures ne vivent que le temps de l'import.
const vorher = { window: globalThis.window, document: globalThis.document };
globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.document = globalThis.document
  || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
const PS = await import("../../modules/einsatzsteuerung/planSenden.js");
if (!vorher.window) delete globalThis.window;
if (!vorher.document) delete globalThis.document;
const { baseAufbauen, schreiben, setzen, lesen, U } = await import("../w4/_ma-schreiben.js");

const TAG = "09.11-15.11.26"; const MON = "2026-11-08T23:00:00.000Z";
const tp = () => ({ uhrzeit: "07:00-15:00", kunde: "K", status: "" });
const z = (gm, maId) => ({ funktion: "SAKRA", gemeldet: gm, ...(maId ? { maId } : {}) });
const leer = () => [{}, {}, {}, {}, {}, {}, {}];
//  ma-7 (fiche « John Doe ») : lundi « Jon Doe », mardi « John Doe » ; mercredi une cellule
//  « Jon Doe » SANS maId et sans fiche à ce nom (« ohne Akte ») : la clé `jon doe` s'écrit,
//  et la cellule du mercredi va dans la liste des orphelines.
const W = () => {
  const p = leer(); p[0] = z("Jon Doe", "ma-7"); p[1] = z("John Doe", "ma-7");
  const q = leer(); q[2] = z("Jon Doe");
  return { tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "B", "B", "", "", "", ""],
    days: [tp(), tp(), tp(), {}, {}, {}, {}], pers: [{ perDay: p }, { perDay: q }] }] };
};
const STAMM = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }] };
const sicht = (ws, ohne) => (PS.waSicht ? PS.waSicht(ws, ohne) : ws);

async function inApp(ws = {}, ohne = {}, stamm = STAMM) {
  const lage = PS.planSendenLage({ week: W(), waState: sicht(ws, ohne), stammdaten: stamm });
  let neu = ws; let neuOhne = ohne; let msgs = [];
  await PS.planAnAlleSenden({ week: W(), wi: 0, hinweise: {}, stammdaten: stamm, wochen: [W()], eins: lage.einsaetze,
    nurNeue: true, waState: sicht(ws, ohne), setMsgs: (f) => { msgs = f([]); return true; },
    setWaState: (f) => { neu = f(ws); return true; },
    setWaOhne: (f) => { neuOhne = f(ohne); return true; },
    toast: () => {}, bestaetigen: async () => true, meldeAlle: async () => {}, antraege: [], freigaben: {}, statusMap: new Map() });
  return { wa: neu, ohne: neuOhne, envoyes: msgs.map((m) => m.name) };
}
const ohnePraefix = (o) => Object.keys(o || {}).filter((k) => k.startsWith("ohne:"));

describe("① le client n'écrit plus « ohne: » dans state:wa", () => {
  it("in-app : state:wa ne porte que des clés de semaine ; la liste part dans state:wa_ohne", async () => {
    const { wa, ohne, envoyes } = await inApp();
    expect(envoyes).toEqual(["John Doe"]);
    expect(ohnePraefix(wa)).toEqual([]);
    expect(Object.keys(wa).every((k) => k.startsWith(`${TAG}_`))).toBe(true);
    expect(ohne).toEqual({ [`${TAG}_jon doe`]: "b0:t2:p1@", [`${TAG}_john doe`]: "" });
  });
  it("wa.me : ce que le lien écrit dans state:wa n'a aucune clé « ohne: » ; la liste est à part", () => {
    const eins = PS.personenKanon(PS.planSendenLage({ week: W(), waState: {}, stammdaten: STAMM }).einsaetze, STAMM).eins;
    const e = PS.waEintraege(W(), eins, "John Doe", STAMM, "T");
    expect(ohnePraefix(e)).toEqual([]);
    expect(e).toEqual({ [`${TAG}_jon doe`]: "T", [`${TAG}_john doe`]: "T" });
    expect(PS.waOhneEintraege(W(), eins, "John Doe", STAMM)).toEqual({ [`${TAG}_jon doe`]: "b0:t2:p1@", [`${TAG}_john doe`]: "" });
  });
});

describe("① le geste wa.me (App.jsx 13024) : waGesendet", () => {
  const eins = () => PS.personenKanon(PS.planSendenLage({ week: W(), waState: {}, stammdaten: STAMM }).einsaetze, STAMM).eins;
  it("la liste part d'abord, puis les clés ; state:wa sans « ohne: »", async () => {
    const ordre = []; let wa = { autre: "x" }; let ohne = {};
    const ok = await PS.waGesendet({ week: W(), eins: eins(), name: "John Doe", stammdaten: STAMM, waState: wa,
      setWaOhne: (f) => { ordre.push("ohne"); ohne = f(ohne); return true; }, setWaState: (f) => { ordre.push("wa"); wa = f(wa); return true; } });
    expect(ok).toBe(true);
    expect(ordre).toEqual(["ohne", "wa"]);
    expect(Object.keys(wa).sort()).toEqual(["autre", `${TAG}_john doe`, `${TAG}_jon doe`].sort());
    expect(ohne).toEqual({ [`${TAG}_jon doe`]: "b0:t2:p1@", [`${TAG}_john doe`]: "" });
  });
  it("liste refusée → aucune clé, verdict false (l'écran le dit)", async () => {
    let gerufen = false;
    const ok = await PS.waGesendet({ week: W(), eins: eins(), name: "John Doe", stammdaten: STAMM, waState: {},
      setWaOhne: () => false, setWaState: () => { gerufen = true; return true; } });
    expect(ok).toBe(false);
    expect(gerufen).toBe(false);
  });
});

describe("② m1 tient par state:wa_ohne", () => {
  it("l'orpheline du mercredi gagne une fiche « Jon Doe » : elle redevient « à envoyer » ; sans la liste, elle passerait pour reçue", async () => {
    const { wa, ohne } = await inApp();
    const S2 = { mitarbeiter: [...STAMM.mitarbeiter, { id: "ma-9", name: "Jon Doe" }] };
    expect(PS.planSendenLage({ week: W(), waState: PS.waSicht(wa, ohne), stammdaten: S2 }).zuSenden).toContain("Jon Doe");
    expect(PS.planSendenLage({ week: W(), waState: PS.waSicht(wa, {}), stammdaten: S2 }).zuSenden).not.toContain("Jon Doe");   // témoin : c'est bien la liste qui garde
  });
  it("la liste n'est pas écrite → les clés ne le sont pas non plus (l'envoi reste « à envoyer »)", async () => {
    const lage = PS.planSendenLage({ week: W(), waState: {}, stammdaten: STAMM });
    let neu = {}; const fehler = [];
    await PS.planAnAlleSenden({ week: W(), wi: 0, hinweise: {}, stammdaten: STAMM, wochen: [W()], eins: lage.einsaetze,
      nurNeue: true, waState: {}, setMsgs: () => true, setWaState: (f) => { neu = f({}); return true; },
      setWaOhne: () => false, toast: (t, art) => { if (art === "err") fehler.push(t); },
      bestaetigen: async () => true, meldeAlle: async () => {}, antraege: [], freigaben: {}, statusMap: new Map() });
    expect(neu).toEqual({});
    expect(fehler.length).toBeGreaterThan(0);
  });
});

//  Relecture T8 (PREUVE-T8, mi-1) — l'identité de cellule par POSITION.
const welt = (zeilen) => ({ tag: TAG, monday: MON, blocks: [{ addr: "S", titles: ["B", "B", "B", "B", "B", "B", "B"],
  days: [tp(), tp(), tp(), tp(), tp(), tp(), tp()], pers: zeilen.map((p) => ({ perDay: p })) }] });
async function klickW(Wt, S, st) {
  const lage = PS.planSendenLage({ week: Wt, waState: PS.waSicht(st.wa, st.ohne), stammdaten: S });
  let wa = st.wa; let ohne = st.ohne; let msgs = [];
  if (lage.zuSenden.length) await PS.planAnAlleSenden({ week: Wt, wi: 0, hinweise: {}, stammdaten: S, wochen: [Wt], eins: lage.einsaetze,
    nurNeue: true, waState: PS.waSicht(st.wa, st.ohne), setMsgs: (f) => { msgs = f([]); return true; },
    setWaState: (f) => { wa = f(st.wa); return true; }, setWaOhne: (f) => { ohne = f(st.ohne); return true; },
    toast: () => {}, bestaetigen: async () => true, meldeAlle: async () => {}, antraege: [], freigaben: {}, statusMap: new Map() });
  return { an: msgs.map((m) => `${m.name}->${m.maId}`), wa, ohne };
}
describe("mi-1 · une ligne insérée ou échangée après l'envoi", () => {
  const SD1 = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }, { id: "ma-1", name: "Ali" }] };
  const SD2 = { mitarbeiter: [...SD1.mitarbeiter, { id: "ma-9", name: "Jon Doe" }] };
  const john = () => { const p = leer(); p[0] = z("John Doe", "ma-7"); p[1] = z("Jon Doe", "ma-7"); return p; };
  const orph = () => { const q = leer(); q[2] = z("Jon Doe"); return q; };
  const ali = () => { const r = leer(); r[0] = z("Ali", "ma-1"); return r; };
  it("H3b : ligne insérée EN TÊTE, puis l'Akte de l'orpheline → ma-9 reçoit son mercredi, puis tout est soldé", async () => {
    const r1 = await klickW(welt([john(), orph()]), SD1, { wa: {}, ohne: {} });
    expect(r1.an).toEqual(["John Doe->ma-7"]);
    expect(r1.ohne[`${TAG}_jon doe`]).toBe("b0:t2:p1@");
    const W2 = welt([ali(), john(), orph()]);   //  l'orpheline passe de p1 à p2
    const r2 = await klickW(W2, SD1, r1);
    expect(r2.an).toEqual(["Ali->ma-1"]);   //  pas de renvoi à John : l'orpheline est retrouvée en p2
    const r3 = await klickW(W2, SD2, r2);
    expect(r3.an).toContain("Jon Doe->ma-9");
    const r4 = await klickW(W2, SD2, r3);
    expect(r4.an).toEqual([]);
    expect(PS.planSendenLage({ week: W2, waState: PS.waSicht(r4.wa, r4.ohne), stammdaten: SD2 }).zuSenden).toEqual([]);
  });
  it("maId POSÉE sur l'orpheline après l'envoi : introuvable par contenu → liste périmée → renvoi (bénin), Jon servi, puis soldé", async () => {
    const r1 = await klickW(welt([john(), orph()]), SD1, { wa: {}, ohne: {} });
    const q = leer(); q[2] = z("Jon Doe", "ma-9");
    const W2 = welt([john(), q]);
    const r2 = await klickW(W2, SD2, r1);
    expect(r2.an).toContain("Jon Doe->ma-9");
    expect((await klickW(W2, SD2, r2)).an).toEqual([]);
  });
  it("la maId fait l'identité : le mercredi « Jon Doe » de John (ma-7) et l'orpheline du même jour ne se confondent pas après une insertion", async () => {
    const p = john(); p[2] = z("Jon Doe", "ma-7");   //  John a aussi un « Jon Doe » le mercredi
    const r1 = await klickW(welt([p, orph()]), SD1, { wa: {}, ohne: {} });
    expect(r1.ohne[`${TAG}_jon doe`]).toBe("b0:t2:p1@");
    const W2 = welt([ali(), p, orph()]);
    const r2 = await klickW(W2, SD1, r1);
    expect(r2.an).toEqual(["Ali->ma-1"]);   //  orpheline retrouvée (une seule candidate SANS maId) : John n'est pas renvoyé
    const r3 = await klickW(W2, SD2, r2);
    expect(r3.an).toEqual(["Jon Doe->ma-9"]);
  });
  it("ambigu : deux orphelines le même jour, une seule listée → liste périmée (jamais un « reçu » deviné)", () => {
    const q = leer(); q[2] = z("Jon Doe"); const q2 = leer(); q2[2] = z("Jon Doe");
    const W2 = welt([john(), q, q2]);
    const wa = { [`${TAG}_jon doe`]: "T", [`${TAG}_john doe`]: "T" };
    const ohne = { [`${TAG}_jon doe`]: "b0:t2:p9@", [`${TAG}_john doe`]: "" };
    expect(PS.planSendenLage({ week: W2, waState: PS.waSicht(wa, ohne), stammdaten: SD2 }).zuSenden).toContain("Jon Doe");
  });
  it("H3b · la grille et la ligne disent « à envoyer » dès l'Akte créée (avant le clic)", async () => {
    const r1 = await klickW(welt([john(), orph()]), SD1, { wa: {}, ohne: {} });
    const W2 = welt([ali(), john(), orph()]);
    const r2 = await klickW(W2, SD1, r1);
    const v = PS.waSicht(r2.wa, r2.ohne);
    expect(PS.planSendenLage({ week: W2, waState: v, stammdaten: SD2 }).zuSenden).toContain("Jon Doe");
    expect(PS.nichtGesendeteSchichten({ week: W2, waState: v, stammdaten: SD2 }).get(`${TAG}_0_2_2`)).toBe("neu");
  });
  it("H3 : lignes ÉCHANGÉES → l'orpheline est retrouvée par son contenu : Jon seul, sans renvoi à John, puis soldé", async () => {
    const r1 = await klickW(welt([john(), orph()]), SD1, { wa: {}, ohne: {} });
    const W2 = welt([orph(), john()]);
    const r2 = await klickW(W2, SD2, r1);
    expect(r2.an).toEqual(["Jon Doe->ma-9"]);
    const r3 = await klickW(W2, SD2, r2);
    expect(r3.an).toEqual([]);
  });
});

//  Relecture T8 (mi-2) — la sonde H6 : une Schicht déjà reçue puis CHANGÉE (stand.am après
//  l'envoi) ne laisse pas un wa.me VOISIN, qui partage la clé, la réécrire. Tue le mutant T6
//  (`aktuell` qui oublie stand.am, planSenden.js `waSchluesselSchreibbar`).
describe("mi-2 · H6 : la Schicht reçue puis changée", () => {
  it("wa.me de Jon (ma-9) après le changement du lundi de John (ma-7) : la clé jon doe ne s'écrit pas, John est à envoyer", async () => {
    const SD = { mitarbeiter: [{ id: "ma-7", name: "John Doe" }, { id: "ma-9", name: "Jon Doe" }] };
    const p = leer(); p[0] = z("Jon Doe", "ma-7"); p[1] = z("John Doe", "ma-7");
    const q = leer(); q[2] = z("Jon Doe", "ma-9");
    const W1 = welt([p, q]);
    const r1 = await klickW(W1, SD, { wa: {}, ohne: {} });
    expect(r1.an.sort()).toEqual(["John Doe->ma-7", "Jon Doe->ma-9"]);
    const W2 = JSON.parse(JSON.stringify(W1));
    W2.blocks[0].days[0].stand = { am: new Date(Date.parse(r1.wa[`${TAG}_jon doe`]) + 60000).toISOString() };   //  le lundi de ma-7 change
    const v1 = PS.waSicht(r1.wa, r1.ohne);
    const e2 = PS.planSendenLage({ week: W2, waState: v1, stammdaten: SD }).einsaetze;
    const neu = PS.waEintraege(W2, e2, "Jon Doe", SD, new Date(Date.parse(r1.wa[`${TAG}_jon doe`]) + 120000).toISOString(), v1);
    expect(Object.keys(neu)).toEqual([]);
    const lage = PS.planSendenLage({ week: W2, waState: PS.waSicht({ ...r1.wa, ...neu }, r1.ohne), stammdaten: SD });
    expect(lage.zuSenden).toContain("John Doe");
  });
});

describe("③ ④ pglite : miroir wa « an », porte de state:wa_ohne", () => {
  let db;
  beforeAll(async () => {
    db = await baseAufbauen();
    await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"wa": "an"}'::jsonb)
                    on conflict (key) do update set value = public.app_config.value || excluded.value`);
    await setzen(db, "state:wa", {});
  }, 600000);
  afterAll(async () => { if (db) await db.close(); });

  it("③ ce que le client écrit dans state:wa ne fait aucune ligne de semaine « ohne:% »", async () => {
    const { wa } = await inApp();
    expect(await schreiben(db, "dispo", "state:wa", wa)).toMatchObject({ ok: true });
    const r = (await db.query("select woche_tag, name_schluessel from public.wochenplan_versand where daten is not null order by 1, 2")).rows;
    expect(r.filter((x) => x.woche_tag.startsWith("ohne:"))).toEqual([]);
    expect(r).toEqual([{ woche_tag: TAG, name_schluessel: "john doe" }, { woche_tag: TAG, name_schluessel: "jon doe" }]);
    expect((await db.query("select public.kvs_wa_paritaet() p")).rows[0].p).toMatchObject({ fehlt: 0, ueberzaehlig: 0, abweichend: 0 });
  });
  it("④ la Dispo écrit state:wa_ohne (droit de state:wa) ; aucune ligne de miroir ; le MA ne la lit pas", async () => {
    const { ohne } = await inApp();
    const vor = Number((await db.query("select count(*) n from public.wochenplan_versand")).rows[0].n);
    expect(await schreiben(db, "dispo", "state:wa_ohne", ohne)).toMatchObject({ ok: true });
    expect((await lesen(db, "state:wa_ohne")).value).toEqual(ohne);
    expect(Number((await db.query("select count(*) n from public.wochenplan_versand")).rows[0].n)).toBe(vor);
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U.anna, user_role: "mitarbeiter", role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { expect((await db.query("select 1 from public.app_state where key = 'state:wa_ohne'")).rows).toEqual([]); }
    finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
    expect(await schreiben(db, "anna", "state:wa_ohne", {})).toMatchObject({ ok: false });
  });
  it("④ la porte est bien la ligne de 20261113432940 : même droit que state:wa", async () => {
    const r = (await db.query(`select (select recht from public.app_state_schreibmatrix_ergaenzung where muster = 'state:wa_ohne') o,
      (select recht from public.app_state_schreibmatrix_ergaenzung where muster = 'state:wa') w`)).rows[0];
    expect(r.o).toBe(r.w);
  });
});
