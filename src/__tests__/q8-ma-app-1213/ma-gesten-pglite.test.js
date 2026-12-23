// ============================================================
//  Q8 · 13.12.2026 — CHAQUE GESTE DU MITARBEITER, DE BOUT EN BOUT.
//
//  Base PGlite aux droits de PRODUCTION (m2-s-droits/_welt.js), client RÉEL par-dessus
//  (src/supabase.js, storage.js, repositories ; seul @supabase/supabase-js est la porte
//  PostgREST jouée en SQL, cf. _ma-app-welt.js). Le compte qui agit est `ma` (Anna Arndt,
//  profil Mitarbeiter, AUCUN profil Dispo). Pour chaque geste :
//   (a) il passe par le chemin d'écriture que l'écran du Mitarbeiter emprunte ;
//   (b) la bonne adresse du bureau reçoit la cloche (règle client des destinataires,
//       puis la ligne dans public.notifications — carte de prod : cloche en table) ;
//   (c) le Mitarbeiter relit et voit l'état ; un compte du bureau voit l'entrée ;
//   (d) réseau coupé (`G.netzWeg` : chaque requête rend « TypeError: Failed to fetch »),
//       le texte montré est une phrase allemande claire — la fonction / constante RÉELLE.
//  Les gestes (d) sont joués À LA FIN : une écriture gardée en file reste dans SA session.
//  Ce que l'écran fait inline dans legacy/App.jsx ou MaPlan.jsx (setMsgs, setAntraege,
//  submit) est rejoué ici avec la même porte (sSet + verdict) ; les textes et la liste
//  ANTRAG_ZIELE de ces écrans sont pesés sur leur source (ma-gesten-texte.test.js).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { welt, schliessen, KONTEN, MA_UUID } from "./_ma-app-welt.js";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4Rest || (globalThis.__k4Rest = await import("../w4/_pglite-rest.js"));
  const { glockeKlient } = await import("../k4/_glocke-rest.js");
  const { netzKlient } = await import("./_ma-app-welt.js");
  const modul = m.supabaseModul();
  return { ...modul, createClient: (...a) => netzKlient(glockeKlient(modul.createClient(...a), m.G), m.G) };
});
// la boîte « Warum kannst du nicht? » : la réponse tapée par le Mitarbeiter
vi.mock("../../lib/frage.js", () => ({ frage: async () => globalThis.__q8Frage || { ok: true, text: "Kind krank" } }));

let W;
const ANNA = { id: "anna-a", name: "Anna Arndt" };
const TECHNISCH = /TypeError|fetch|Failed|PGRST|SQLSTATE|42501|23505|undefined|null|\[object|Error:|rpc|app_state/i;
const fang = async (fn) => { try { return { ok: await fn() }; } catch (e) { return { fehler: String((e && e.message) || e) }; } };
/** Les lignes de cloche (vue du service) d'un type, avec leur adresse et leur destinataire. */
const zeilen = async (typ, mehr = "") => (await W.dienst(`select an, empfaenger_id, typ, prioritaet, titel, text, absender_id from public.notifications where typ = $1 ${mehr}`, [typ])).rows;
const adressen = (rows) => [...new Set(rows.map((r) => r.an))].sort();

// la semaine à venir (dans deux semaines, lundi UTC) : jamais « vorbei », quel que soit le jour joué
const MONTAG = (() => { const d = new Date(); d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) + 14); return d; })();
let TAG, WOCHE_ROH;

beforeAll(async () => {
  W = await welt();
  const { packWeek } = await import("../../lib/woche.js");
  const { weekTagFor } = await import("../../lib/dates.js");
  const { wKey } = await import("../../modules/bestaetigung/logic.js");
  TAG = weekTagFor(MONTAG.toISOString());
  WOCHE_ROH = { tag: TAG, monday: MONTAG.toISOString(), blocks: [{ titles: Array(7).fill("BS Q8 Nord"), addr: "", rechnr: "",
    days: Array(7).fill(null).map((_, d) => ({ uhrzeit: "07:00-15:00", sid: "q8s" + d })),
    pers: [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SAS", gemeldet: ANNA.name, maId: ANNA.id, abgerechnet: "", auto: "" })) }], mat: [] }] };
  await W.dienst("insert into public.app_state (key, value, version) values ($1, $2, 1)", ["plan:week:" + TAG, JSON.stringify(packWeek(WOCHE_ROH))]);
  // « Plan senden » : la semaine est envoyée à Anna (state:wa) — sinon la porte de l'écran refuse
  await W.dienst("insert into public.app_state (key, value, version) values ('state:wa', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ [wKey(TAG, ANNA.name)]: new Date(Date.now() - 3600000).toISOString() })]);
  // le plan en TABLES (pour le chemin RPC) : une Schicht par jour, Anna zugewiesen
  const bau = (await W.dienst("insert into public.baustellen (name) values ('BS Q8 Nord') returning id")).rows[0].id;
  for (let d = 0; d < 7; d++) {
    const dt = new Date(MONTAG.getTime() + d * 86400000).toISOString().slice(0, 10);
    const s = (await W.dienst("insert into public.schichten (baustelle_id, datum, von, bis, source_key) values ($1, $2, '07:00', '15:00', $3) returning id", [bau, dt, `plan:${TAG}:b0:t${d}`])).rows[0].id;
    await W.dienst("insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2)", [s, MA_UUID]);
  }
  // la Schicht d'AUJOURD'HUI (check-in) : commencée il y a 5 minutes, Anna sur la ligne 0
  const pw = (await W.dienst("insert into public.plan_wochen (tag, monday) values ('Q8-heute', current_date) returning id")).rows[0].id;
  const sh = (await W.dienst(`insert into public.schichten (baustelle_id, datum, von, bis, typ, status, woche_id, block_index, wochentag)
    values ($1, (now() at time zone 'Europe/Berlin')::date, ((now() - interval '5 minutes') at time zone 'Europe/Berlin')::time(0), null, 'Tag', 'geplant', $2, 0, 3) returning id`, [bau, pw])).rows[0].id;
  await W.dienst("insert into public.schicht_zeilen (schicht_id, zeilen_index, gemeldet_name, gemeldet_mitarbeiter_id) values ($1, 0, $2, $3)", [sh, ANNA.name, MA_UUID]);
  // Mein Fahrzeug : le bus attribué à Anna
  await W.dienst("insert into public.app_state (key, value, version) values ('state:fuhrpark', $1, 1)", [JSON.stringify({
    fahrzeuge: [{ id: "F-Q8", kennzeichen: "B-Q 8", name: "Bus", mitarbeiterId: ANNA.id }, { id: "F-FREMD", kennzeichen: "B-F 1", name: "Fremd", mitarbeiterId: "bernd-b" }],
    zuordnungen: [{ id: "z-q8", fahrzeugId: "F-Q8", mitarbeiterId: ANNA.id, mitarbeiterName: ANNA.name, von: "2026-11-01", bis: null }],
    protokolle: [], ereignisse: [], fuehrerscheine: {}, einstellungen: {} })]);
  // Dokumente : un LN envoyé à Anna, un autre à Bernd
  const jetzt = new Date().toISOString();
  const dok = (id, an) => ({ id, vorlage: "ln", version: 1, zustand: "verteilt", baustelle: `${id}|0`, zeitraum: { tage: [1] }, unterschriften: [], felder: {},
    umlauf: [{ art: "app_gesendet", am: jetzt, von: "Büro", version: 1, an: [an] }] });
  await W.dienst("insert into public.app_state (key, value, version) values ('state:dokumente', $1, 1)", [JSON.stringify([dok("d-q8-a", ANNA.id), dok("d-q8-b", ANNA.id), dok("d-q8-c", ANNA.id), dok("d-q8-fremd", "bernd-b")])]);
}, 600000);
afterAll(async () => { await schliessen(W && W.G); }, 20000);

const wocheAls = async (D) => {
  const { unpackWeek } = await W.im(D, () => import("../../lib/woche.js"));
  return W.im(D, async () => unpackWeek(await D.S.sGet("plan:week:" + TAG, null)));
};
const einsaetzeVon = async (D, wk) => (await W.im(D, () => import("../../lib/woche.js"))).weekEinsaetze(wk);

// ------------------------------------------------------------
describe("① Schicht bestätigen / absagen (MaPlan → befehle.schichtBestaetigen → bestaetigungRepository)", () => {
  it("(a) Anna confirme lundi et refuse mardi (avec motif) : state:conf2 porte les deux réponses, par SA part", async () => {
    const D = await W.sitzung("ma");
    const wk = await wocheAls(D);
    expect(wk && wk.tag).toBe(TAG);
    const ein = await einsaetzeVon(D, wk);
    expect(ein[0]).toMatchObject({ name: ANNA.name, maId: ANNA.id, block: 0, tag: 0, pi: 0 });
    const B = await W.im(D, () => import("../../modules/bestaetigung/befehle.js"));
    const b = await W.im(D, () => fang(() => B.schichtBestaetigen({ week: wk, einsatz: ein[0], name: ein[0].name, status: "bestaetigt", grund: null })));
    const a = await W.im(D, () => fang(() => B.schichtBestaetigen({ week: wk, einsatz: ein[1], name: ein[1].name, status: "abgelehnt", grund: "Arzttermin" })));
    expect(b.fehler).toBeUndefined();
    expect(a.fehler).toBeUndefined();
    expect(b.ok.ergebnis.st).toBe("bestaetigt");
    expect(a.ok.ergebnis).toMatchObject({ st: "abgelehnt", grund: "Arzttermin" });
  }, 120000);
  it("(b) la cloche « zuweisung_status » va à dispo:einsatzleiter (règle client zuweisungStatusNotif), au compte einsatzleiter", async () => {
    const { zuweisungStatusNotif } = await import("../../modules/notifications/ereignisse.js");
    expect(zuweisungStatusNotif({ name: ANNA.name, status: "abgelehnt", tag: TAG }).an).toBe("dispo:einsatzleiter");
    const rows = await zeilen("zuweisung_status");
    expect(adressen(rows)).toEqual(["dispo:einsatzleiter"]);
    expect(rows.every((r) => r.absender_id === KONTEN.ma.sub)).toBe(true);
    expect(rows.some((r) => r.empfaenger_id === KONTEN.einsatzleiter.sub && /hat bestätigt/.test(r.text))).toBe(true);
    expect(rows.some((r) => r.empfaenger_id === KONTEN.einsatzleiter.sub && /hat abgesagt \(Arzttermin\)/.test(r.text))).toBe(true);
    // le compte einsatzleiter LIT ses cloches (RLS)
    const sicht = await W.glocke("einsatzleiter", "typ = 'zuweisung_status' and empfaenger_id = $1", [KONTEN.einsatzleiter.sub]);
    expect(sicht.map((r) => r.titel).sort()).toEqual(["Anna Arndt: abgesagt", "Anna Arndt: bestätigt"]);
  }, 120000);
  it("(c) Anna relit sa semaine (list) ; l'Einsatzleitung lit la même réponse", async () => {
    const lies = async (konto) => { const D = await W.sitzung(konto); const R = await W.im(D, () => import("../../modules/bestaetigung/repository.js")); return W.im(D, () => R.bestaetigungRepository.list(TAG)); };
    const { wKey } = await import("../../modules/bestaetigung/logic.js");
    for (const konto of ["ma", "einsatzleiter"]) {
      const l = await lies(konto);
      const e = l.conf2[wKey(TAG, ANNA.name)];
      expect(e, konto).toBeTruthy();
      expect(e.schichten["b0:t0:p0"].st, konto).toBe("bestaetigt");
      expect(e.schichten["b0:t1:p0"], konto).toMatchObject({ st: "abgelehnt", grund: "Arzttermin" });
    }
  }, 120000);
  it("(a) chemin TABLES (v2:write_to=tables) : schicht_bestaetigen, schicht_ablehnen et woche_bestaetigen passent pour Anna (200)", async () => {
    const D = await W.sitzung("ma");
    await W.im(D, () => localStorage.setItem("v2:write_to", "tables"));
    expect(await W.im(D, () => D.S.dualSchreiben())).toBe(true);
    const wk = await wocheAls(D);
    const ein = await einsaetzeVon(D, wk);
    const { schnappschuss } = await import("../../lib/woche.js");
    const B = await W.im(D, () => import("../../modules/bestaetigung/befehle.js"));
    const vor = W.G.protokoll.length;
    expect((await W.im(D, () => fang(() => B.schichtBestaetigen({ week: wk, einsatz: ein[2], name: ANNA.name, status: "bestaetigt", grund: null })))).fehler).toBeUndefined();
    expect((await W.im(D, () => fang(() => B.schichtBestaetigen({ week: wk, einsatz: ein[3], name: ANNA.name, status: "abgelehnt", grund: "Familienfeier" })))).fehler).toBeUndefined();
    const faellige = ein.slice(4).map((e) => ({ schichtKey: `b0:t${e.tag}:p0`, snap: schnappschuss(e, wk.monday), maId: ANNA.id }));
    const w = await W.im(D, () => fang(() => B.wocheBestaetigen({ week: wk, name: ANNA.name, faellige })));
    expect(w.fehler).toBeUndefined();
    expect(w.ok.ergebnis).toBe(3);
    const rpcs = W.G.protokoll.slice(vor).filter((x) => x.rpc && /^(schicht_|woche_)/.test(x.rpc));
    expect(rpcs.map((x) => [x.rpc, x.status])).toEqual([["schicht_bestaetigen", 200], ["schicht_ablehnen", 200], ["woche_bestaetigen", 200]]);
    const st = (await W.dienst(`select s.source_key k, z.status::text st from public.zuweisungen z join public.schichten s on s.id = z.schicht_id
      where s.source_key like $1 order by 1`, [`plan:${TAG}:%`])).rows.map((r) => r.st);
    expect(st.slice(2)).toEqual(["bestaetigt", "abgelehnt", "bestaetigt", "bestaetigt", "bestaetigt"]);
    // la Woche sonne aussi chez l'Einsatzleitung
    expect((await zeilen("zuweisung_status", "and empfaenger_id = '" + KONTEN.einsatzleiter.sub + "'")).length).toBeGreaterThanOrEqual(5);
  }, 120000);
});

// ------------------------------------------------------------
describe("② « Kann nicht » (planGesten.kannNicht → state:msgs + maMeldungSenden)", () => {
  it("(a)(b) la ligne ✋ ABSAGE s'écrit dans state:msgs ; la cloche ma_absage part à CHAQUE profil qui écrit le plan (schreibRollen(\"plan\")), einsatzleiter compris", async () => {
    const D = await W.sitzung("ma");
    const setMsgs = (fn) => W.im(D, async () => { await D.S.sSet("state:msgs", fn((await D.S.sGet("state:msgs", [])) || [])); return true; });
    const P = await W.im(D, () => import("../../modules/maDesign2/plan/planGesten.js"));
    const { maMeldungEmpfaenger } = await W.im(D, () => import("../../modules/notifications/maMeldung.js"));
    const rollen = await W.im(D, () => maMeldungEmpfaenger());
    expect(rollen).toContain("einsatzleiter");
    const toasts = [];
    await W.im(D, () => P.kannNicht({ e: { baustelle: "BS Q8 Nord", tag: 4 }, dd: null, name: ANNA.name, me: ANNA, setMsgs, toast: (t, art) => toasts.push([t, art]) }));
    expect(toasts).toEqual([["Absage gemeldet — die Einsatzleitung plant um", undefined]]);
    const rows = await zeilen("ma_absage", "and text like '%Freitag: Kind krank'");
    expect(adressen(rows)).toEqual(rollen.map((r) => "dispo:" + r).sort());
    expect(rows.find((r) => r.an === "dispo:einsatzleiter" && r.empfaenger_id === KONTEN.einsatzleiter.sub)).toMatchObject({ prioritaet: "wichtig", titel: "✋ Absage einer Schicht" });
  }, 120000);
  it("(c) Anna relit sa ligne ; l'Einsatzleitung lit la ligne et sa cloche ; Bernd ne lit pas la ligne d'Anna", async () => {
    const lies = async (konto) => { const D = await W.sitzung(konto); return W.im(D, async () => (await D.S.sGet("state:msgs", [])) || []); };
    const istAbsage = (m) => m && m.maId === ANNA.id && /^✋ ABSAGE · BS Q8 Nord · Freitag: Kind krank/.test(m.text);
    expect((await lies("ma")).some(istAbsage)).toBe(true);
    expect((await lies("einsatzleiter")).some(istAbsage)).toBe(true);
    expect((await lies("ma2")).some(istAbsage)).toBe(false);
    expect((await W.glocke("einsatzleiter", "typ = 'ma_absage' and empfaenger_id = $1", [KONTEN.einsatzleiter.sub])).length).toBeGreaterThan(0);
  }, 120000);
});

// ------------------------------------------------------------
describe("③ Urlaub beantragen / Krank melden (App submit → abwesenheitTor.erfassen → state:antraege ; sendeAlle)", () => {
  // les cloches de submit (legacy/App.jsx) : union antragGlockenEmpfaenger + ANTRAG_ZIELE, une par adresse
  const ANTRAG_ZIELE = { krank: ["dispo:einsatzleiter"], urlaub: ["dispo:verwaltung", "dispo:lohn", "dispo:teamleiter", "dispo:chefin"] };
  const ANTRAG_WORT = { krank: "Krankmeldung", urlaub: "Urlaubsantrag" };
  async function einreichen(D, neu) {
    const { abwesenheitTor } = await W.im(D, () => import("../../modules/abwesenheit/repository.js"));
    const { antragMitMaId } = await W.im(D, () => import("../../modules/abwesenheit/antragMaId.js"));
    const L = await W.im(D, () => import("../../modules/antraege/logic.js"));
    const setAntraege = (l) => W.im(D, () => D.S.sSet("state:antraege", l).then(() => true));
    const tor = await W.im(D, () => abwesenheitTor.erfassen({ neu: antragMitMaId(neu, ANNA), schreibe: setAntraege }));
    const glocken = [...new Set([...L.antragGlockenEmpfaenger(neu.typ).map((d) => "dispo:" + d), ...ANTRAG_ZIELE[neu.typ], ...L.antragGlockeAuch(neu.typ, neu)])]
      .map((an) => ({ an, typ: "antrag_neu", prioritaet: neu.typ === "krank" ? "kritisch" : "wichtig", id: L.antragGlockenId(neu.id, an.split(":")[1]),
        titel: "Neu: " + ANTRAG_WORT[neu.typ], text: `${neu.name} · ab ${neu.von}`, ziel: { view: "antr" } }));
    if (tor.ok) await W.im(D, () => D.N.sendeAlle(glocken));
    return { tor, glocken };
  }
  const KRANK = { id: "a-q8-krank", typ: "krank", name: ANNA.name, status: "eingereicht", erstellt: new Date().toISOString(), von: "2027-01-11", bis: "2027-01-12", maId: ANNA.id };
  const URLAUB = { id: "a-q8-urlaub", typ: "urlaub", name: ANNA.name, status: "eingereicht", erstellt: new Date().toISOString(), von: "2027-03-01", bis: "2027-03-05", maId: ANNA.id };
  it("(a) la Krankmeldung et l'Urlaubsantrag passent la porte et s'écrivent (part d'Anna)", async () => {
    const D = await W.sitzung("ma");
    const k = await einreichen(D, KRANK);
    expect(k.tor).toMatchObject({ ok: true, konflikt: null, datumFehler: null, doppelt: false });
    const u = await einreichen(D, URLAUB);
    expect(u.tor).toMatchObject({ ok: true, konflikt: null, datumFehler: null, doppelt: false });
  }, 120000);
  it("(b) krank → dispo:einsatzleiter en « kritisch » ; urlaub → verwaltung, lohn, teamleiter, chefin (et les décideurs de la règle)", async () => {
    const krank = await zeilen("antrag_neu", "and titel = 'Neu: Krankmeldung'");
    const ein = krank.filter((r) => r.an === "dispo:einsatzleiter");
    expect(ein.some((r) => r.empfaenger_id === KONTEN.einsatzleiter.sub)).toBe(true);
    // la priorité « kritisch » que le client envoie doit rester la plus haute à l'arrivée
    expect([...new Set(ein.map((r) => r.prioritaet))]).toEqual(["kritisch"]);
    const urlaub = adressen(await zeilen("antrag_neu", "and titel = 'Neu: Urlaubsantrag'"));
    for (const d of ["verwaltung", "lohn", "teamleiter", "chefin"]) expect(urlaub).toContain("dispo:" + d);
    expect(urlaub).not.toContain("dispo:einsatzleiter");
    for (const d of ["verwaltung", "lohn", "teamleiter", "chefin"])
      expect((await W.glocke(d, "titel = 'Neu: Urlaubsantrag' and empfaenger_id = $1", [KONTEN[d].sub])).length, d).toBe(1);
  }, 120000);
  it("(c) Anna relit ses deux demandes ; einsatzleiter et verwaltung les lisent", async () => {
    for (const konto of ["ma", "einsatzleiter", "verwaltung"]) {
      const D = await W.sitzung(konto);
      const l = await W.im(D, async () => (await D.S.sGet("state:antraege", [])) || []);
      expect(l.find((a) => a.id === KRANK.id), konto).toMatchObject({ typ: "krank", status: "eingereicht", name: ANNA.name });
      expect(l.find((a) => a.id === URLAUB.id), konto).toMatchObject({ typ: "urlaub", status: "eingereicht" });
    }
  }, 120000);
});

// ------------------------------------------------------------
describe("④ Check-in (checkinStatus.statusMelden → RPC ma_status_melden)", () => {
  const REF = "Q8-heute:0:3:anna-a";
  it("(a) unterwegs puis vor Ort : le serveur horodate, minutes = écart au début du plan", async () => {
    const D = await W.sitzung("ma");
    const { statusMelden } = await W.im(D, () => import("../../modules/antraege/checkinStatus.js"));
    const u = await W.im(D, () => statusMelden({ ref: REF, status: "unterwegs" }));
    expect(u).toMatchObject({ ok: true, zeile: { ref: REF, status: "unterwegs" } });
    const v = await W.im(D, () => statusMelden({ ref: REF, status: "vorort" }));
    expect(v.ok).toBe(true);
    expect(v.zeile.vorOrtAm).toBeTruthy();
    expect(v.zeile.minuten).toBeGreaterThanOrEqual(4);
    expect(v.zeile.minuten).toBeLessThanOrEqual(7);
  }, 120000);
  it("(b) aucune cloche (par conception) : le bureau qui écrit le plan LIT le statut (statusLesen) ; un profil sans plan n'y a pas accès", async () => {
    expect(await zeilen("ma_checkin")).toEqual([]);
    const E = await W.sitzung("einsatzleiter");
    const { statusLesen } = await W.im(E, () => import("../../modules/antraege/checkinStatus.js"));
    const l = await W.im(E, () => statusLesen(null));
    expect(l.find((x) => x.ref === REF)).toMatchObject({ mitarbeiterId: ANNA.id, baustelle: "BS Q8 Nord" });
    await expect(W.als("lohn", "select public.ma_status_lesen(null)")).rejects.toThrow(/keine Berechtigung/);
  }, 120000);
  it("(c) Anna relit sa ligne (eigeneStatusLesen)", async () => {
    const D = await W.sitzung("ma");
    const { eigeneStatusLesen, aktuellerStatus } = await W.im(D, () => import("../../modules/antraege/checkinStatus.js"));
    const m = await W.im(D, () => eigeneStatusLesen([REF]));
    expect(aktuellerStatus(m[REF])).toBe("vorort");
  }, 120000);
});

// ------------------------------------------------------------
describe("⑤ Chat (DispoFaden → dispoSenden → state:msgs)", () => {
  it("(a)(c) le message part (verdict vrai, « nachher » appelé) ; Anna le relit, l'Einsatzleitung le lit, Bernd non", async () => {
    const D = await W.sitzung("ma");
    const F = await W.im(D, () => import("../../modules/maTeamB1/dispoFaden.js"));
    const n = F.dispoNachricht({ me: ANNA, name: ANNA.name, topic: "allgemein", text: "Komme 10 Minuten später" });
    const setMsgs = (fn) => W.im(D, async () => { await D.S.sSet("state:msgs", fn((await D.S.sGet("state:msgs", [])) || [])); return true; });
    let nachher = 0;
    expect(await W.im(D, () => F.dispoSenden({ n, setMsgs, sperre: { current: false }, nachher: () => { nachher++; } }))).toBe(true);
    expect(nachher).toBe(1);
    const lies = async (konto) => { const X = await W.sitzung(konto); return W.im(X, async () => ((await X.S.sGet("state:msgs", [])) || []).some((m) => m.id === n.id)); };
    expect(await lies("ma")).toBe(true);
    expect(await lies("einsatzleiter")).toBe(true);
    expect(await lies("ma2")).toBe(false);
  }, 120000);
  it("(b) le fil Disposition n'envoie pas de cloche côté client (le bureau lit state:msgs) — aucune ligne « nachricht » d'Anna", async () => {
    expect((await W.dienst("select count(*)::int n from public.notifications where absender_id = $1 and typ in ('nachricht', 'mitteilung')", [KONTEN.ma.sub])).rows[0].n).toBe(0);
  }, 120000);
});

// ------------------------------------------------------------
describe("⑥ Dokumente (dokumentAblage.geoeffnet → dokument_ma_setzen / sSet)", () => {
  const lesen = async () => JSON.parse((await W.dienst("select value from public.app_state where key = 'state:dokumente'")).rows[0].value);
  it("(a) interrupteur e16_01 AUS (monde de prod) : la geste d'Anna s'écrit sur la ligne (sSet)", async () => {
    const D = await W.sitzung("ma");
    const A = await W.im(D, () => import("../../lib/dokument/ablage.js"));
    const r = await W.im(D, () => fang(() => A.dokumentAblage.geoeffnet("d-q8-a", { von: ANNA.name, maId: ANNA.id })));
    expect(r.fehler).toBeUndefined();
    expect(r.ok.refus).toBeUndefined();
    expect((await lesen()).find((d) => d.id === "d-q8-a").umlauf.map((u) => u.art)).toEqual(["app_gesendet", "app_geoeffnet"]);
  }, 120000);
  it("(a) interrupteur e16_01 EIN : la ligne est cachée, la geste passe par dokumente_ketten_der_ids + dokument_ma_setzen (200) ; la fiche de Bernd est introuvable", async () => {
    await W.dienst("update public.app_state_c15_schalter set scharf = true where tuer = 'e16_01'");
    try {
      const D = await W.sitzung("ma");
      const A = await W.im(D, () => import("../../lib/dokument/ablage.js"));
      const vor = W.G.protokoll.length;
      const r = await W.im(D, () => fang(() => A.dokumentAblage.geoeffnet("d-q8-b", { von: ANNA.name, maId: ANNA.id })));
      expect(r.fehler).toBeUndefined();
      expect(r.ok.wiederholung).toBe(false);
      expect(W.G.protokoll.slice(vor).filter((x) => x.rpc).map((x) => [x.rpc, x.status])).toContainEqual(["dokument_ma_setzen", 200]);
      const f = await W.im(D, () => fang(() => A.dokumentAblage.geoeffnet("d-q8-fremd", { von: ANNA.name, maId: ANNA.id })));
      expect(f.ok.refus).toMatchObject({ code: "unbekanntes_dokument", text: "Dieses Dokument gibt es nicht" });
      const l = await lesen();
      expect(l.find((d) => d.id === "d-q8-b").umlauf.map((u) => u.art)).toEqual(["app_gesendet", "app_geoeffnet"]);
      expect(l.find((d) => d.id === "d-q8-fremd").umlauf.map((u) => u.art)).toEqual(["app_gesendet"]);
    } finally { await W.dienst("update public.app_state_c15_schalter set scharf = false where tuer = 'e16_01'"); }
  }, 120000);
  it("(b)(c) pas de cloche (dokument_ma_setzen n'en écrit pas, par conception) ; Anna relit sa fiche ; la Verwaltung lit le fait « geöffnet »", async () => {
    expect((await W.dienst("select count(*)::int n from public.notifications where absender_id = $1 and typ like 'dok%'", [KONTEN.ma.sub])).rows[0].n).toBe(0);
    for (const konto of ["ma", "verwaltung"]) {
      const D = await W.sitzung(konto);
      const l = await W.im(D, async () => (await D.S.sGet("state:dokumente", [])) || []);
      const d = l.find((x) => x.id === "d-q8-b");
      expect(d && d.umlauf.some((u) => u.art === "app_geoeffnet" && u.maId === ANNA.id), konto).toBe(true);
    }
  }, 120000);
});

// ------------------------------------------------------------
describe("⑦ Panne melden — Mein Fahrzeug (fuhrparkRepository.panneMelden → state:fuhrpark)", () => {
  it("(a) la panne entre dans les événements du véhicule d'Anna (sa part)", async () => {
    const D = await W.sitzung("ma");
    const { fuhrparkRepository } = await W.im(D, () => import("../../modules/fuhrpark/repository.js"));
    const r = await W.im(D, () => fang(() => fuhrparkRepository.panneMelden({ fahrzeugId: "F-Q8", maId: ANNA.id, maName: ANNA.name, beschreibung: "Reifen platt", clientRequestId: "r-q8-1" })));
    expect(r.fehler).toBeUndefined();
    expect(r.ok).toMatchObject({ typ: "panne", panneStatus: "gemeldet", meldungMaId: ANNA.id, fahrzeugId: "F-Q8" });
  }, 120000);
  it("(b) la cloche fz_panne va à dispo:fuhrpark, au compte fuhrpark", async () => {
    const rows = await zeilen("fz_panne");
    expect(adressen(rows)).toEqual(["dispo:fuhrpark"]);
    expect(rows.find((r) => r.empfaenger_id === KONTEN.fuhrpark.sub)).toMatchObject({ titel: "Panne gemeldet", text: "B-Q 8 · Anna Arndt — Reifen platt", absender_id: KONTEN.ma.sub });
    expect((await W.glocke("fuhrpark", "typ = 'fz_panne' and empfaenger_id = $1", [KONTEN.fuhrpark.sub])).length).toBe(1);
  }, 120000);
  it("(c) Anna relit la panne ; le Fuhrpark la lit", async () => {
    for (const konto of ["ma", "fuhrpark"]) {
      const D = await W.sitzung(konto);
      const s = await W.im(D, async () => (await D.S.sGet("state:fuhrpark", {})) || {});
      expect((s.ereignisse || []).find((e) => e.clientRequestId === "r-q8-1"), konto).toMatchObject({ beschreibung: "Reifen platt", meldungVon: ANNA.name });
    }
  }, 120000);
});

// ------------------------------------------------------------
describe("⑧ Profil (ProfilMaquette.speichern → mutiereStammdaten → stammdatenSchreiben → app:stammdaten)", () => {
  it("(a)(c) Anna change son téléphone : écrit, relu par elle ; la Verwaltung lit le nouveau numéro ; la fiche de Bernd intacte", async () => {
    const D = await W.sitzung("ma");
    const { stammdatenLesen, stammdatenSchreiben } = await W.im(D, () => import("../../lib/lohnsaetze.js"));
    const { rueckmeldung } = await W.im(D, () => import("../../lib/ehrlicheRueckmeldung.js"));
    const zusage = W.im(D, async () => { const sd = await stammdatenLesen(); return stammdatenSchreiben({ ...sd, mitarbeiter: sd.mitarbeiter.map((m) => (m.id === ANNA.id ? { ...m, tel: "0170 4242" } : m)) }, { schreiben: D.S.sSet, drole: null }); });
    expect(await W.im(D, () => rueckmeldung(zusage, "app:stammdaten"))).toEqual({ ok: true, wartet: false });
    const tel = async (konto, id) => { const X = await W.sitzung(konto); const { stammdatenLesen: l } = await W.im(X, () => import("../../lib/lohnsaetze.js")); return W.im(X, async () => ((await l()).mitarbeiter.find((m) => m.id === id) || {}).tel); };
    expect(await tel("ma", ANNA.id)).toBe("0170 4242");
    expect(await tel("verwaltung", ANNA.id)).toBe("0170 4242");
    const roh = JSON.parse((await W.dienst("select value from public.app_state where key = 'app:stammdaten'")).rows[0].value);
    expect(roh.mitarbeiter.find((m) => m.id === "bernd-b").tel).toBe("0151 000002");
  }, 120000);
  it("(b) changer son téléphone ne sonne nulle part (par conception) : aucune cloche d'Anna « stamm »", async () => {
    expect((await W.dienst("select count(*)::int n from public.notifications where absender_id = $1 and typ ilike '%stamm%'", [KONTEN.ma.sub])).rows[0].n).toBe(0);
  }, 120000);
});

// ------------------------------------------------------------
describe("⑨ La cloche écrite par le Mitarbeiter sous la carte KV (notificationsRepository → state:notifv2)", () => {
  it("(a)(b)(c) Anna AJOUTE sa cloche à state:notifv2 sans perdre celle du bureau ; l'Einsatzleitung la lit", async () => {
    await W.dienst("insert into public.app_state (key, value, version) values ('state:notifv2', $1, 1) on conflict (key) do update set value = excluded.value",
      [JSON.stringify([{ id: "buero-q8", an: "ma:bernd-b", typ: "nachricht", titel: "Hallo Bernd", text: "Bitte melden", created_at: new Date().toISOString() }])]);
    await W.dienst(`update public.app_config set value = value || '{"notifications":"kv","notifications:kv":"ein"}'::jsonb where key = 'read_from'`);
    try {
      const D = await W.sitzung("ma");
      expect(D.BF.backendFuer("notifications")).toBe("kv");
      const r = await W.im(D, () => fang(() => D.N.sende({ id: "ma-meldung:q8-kv:dispo:einsatzleiter", an: "dispo:einsatzleiter", typ: "ma_absage", prioritaet: "wichtig", titel: "✋ Absage einer Schicht", text: "Q8 KV" })));
      expect(r.fehler).toBeUndefined();
      const roh = JSON.parse((await W.dienst("select value from public.app_state where key = 'state:notifv2'")).rows[0].value);
      expect(roh.map((n) => n.id).sort()).toEqual(["buero-q8", "ma-meldung:q8-kv:dispo:einsatzleiter"]);
      const E = await W.sitzung("einsatzleiter");
      const l = await W.im(E, async () => (await E.S.sGet("state:notifv2", [])) || []);
      expect(l.find((n) => n.id === "ma-meldung:q8-kv:dispo:einsatzleiter")).toMatchObject({ an: "dispo:einsatzleiter", text: "Q8 KV" });
    } finally {
      await W.dienst(`update public.app_config set value = value || '{"notifications":"tables","notifications:kv":"aus"}'::jsonb where key = 'read_from'`);
    }
  }, 120000);
});

// ------------------------------------------------------------
//  (d) RÉSEAU COUPÉ — en dernier : ce qui part en file reste dans sa session.
// ------------------------------------------------------------
describe("(d) réseau coupé : le Mitarbeiter lit une phrase allemande claire", () => {
  const WARTET_TEXT = "Noch nicht gesendet — wird übertragen, sobald wieder Netz da ist.";   // le texte attendu, écrit en clair
  const klar = (t) => { expect(typeof t).toBe("string"); expect(t).not.toMatch(TECHNISCH); expect(t.length).toBeGreaterThan(15); };
  const netzWeg = async (fn) => { W.G.netzWeg = true; try { return await fn(); } finally { W.G.netzWeg = false; } };
  async function vorbereitet(keys) { const D = await W.sitzung("ma"); await W.im(D, async () => { for (const k of keys) await D.S.sGet(k, null); }); return D; }

  it("① Bestätigen : la réponse attend dans la file → MaPlan dit WARTET_TEXT (wartetInSchlange(state:conf2))", async () => {
    const D = await vorbereitet(["state:conf2", "state:conf", "plan:week:" + TAG]);
    const wk = await wocheAls(D);
    const ein = await einsaetzeVon(D, wk);
    const B = await W.im(D, () => import("../../modules/bestaetigung/befehle.js"));
    const E = await W.im(D, () => import("../../lib/ehrlicheRueckmeldung.js"));
    expect(E.WARTET_TEXT).toBe(WARTET_TEXT);
    const r = await netzWeg(() => W.im(D, () => fang(() => B.schichtBestaetigen({ week: wk, einsatz: ein[6], name: ANNA.name, status: "bestaetigt", grund: null }))));
    expect(r.fehler).toBeUndefined();
    expect(await W.im(D, () => E.wartetInSchlange("state:conf2"))).toBe(true);
    klar(E.WARTET_TEXT);
  }, 120000);
  // MA-TELEFON (23.12) : sans réseau l'Absage reste sur le téléphone et part seule ; la phrase dit que la Einsatzleitung ne sait encore rien.
  it("② Kann nicht : sans réseau l'Absage attend sur le téléphone, et la phrase dit d'appeler (warn)", async () => {
    const D = await vorbereitet(["state:msgs"]);
    const setMsgs = (fn) => W.im(D, async () => { await D.S.sSet("state:msgs", fn((await D.S.sGet("state:msgs", [])) || [])); return true; });
    const P = await W.im(D, () => import("../../modules/maDesign2/plan/planGesten.js"));
    const toasts = [];
    await netzWeg(() => W.im(D, () => P.kannNicht({ e: { baustelle: "BS Q8 Nord", tag: 5 }, dd: null, name: ANNA.name, me: ANNA, setMsgs, toast: (t, art) => toasts.push([t, art]) })));
    expect(toasts).toEqual([["Kein Netz — die Absage liegt auf deinem Telefon und geht von allein raus. Die Einsatzleitung weiß noch nichts: ruf bitte an.", "warn"]]);
    klar(toasts[0][0]);
  }, 120000);
  it("③ Urlaub / Krank : la demande attend dans la file → submit dit WARTET_TEXT (wartetInSchlange(state:antraege))", async () => {
    const D = await vorbereitet(["state:antraege"]);
    const { abwesenheitTor } = await W.im(D, () => import("../../modules/abwesenheit/repository.js"));
    const E = await W.im(D, () => import("../../lib/ehrlicheRueckmeldung.js"));
    const neu = { id: "a-q8-offline", typ: "urlaub", name: ANNA.name, status: "eingereicht", erstellt: new Date().toISOString(), von: "2027-05-03", bis: "2027-05-07", maId: ANNA.id };
    const tor = await netzWeg(() => W.im(D, () => abwesenheitTor.erfassen({ neu, schreibe: (l) => D.S.sSet("state:antraege", l).then(() => true) })));
    expect(tor.ok).toBe(true);
    expect(await W.im(D, () => E.wartetInSchlange("state:antraege"))).toBe(true);
    klar(E.WARTET_TEXT);
  }, 120000);
  it("④ Check-in : sans réseau le geste attend sur le téléphone avec son heure (wartet), jamais le message du fetch", async () => {
    const D = await W.sitzung("ma");
    const { statusMelden } = await W.im(D, () => import("../../modules/antraege/checkinStatus.js"));
    const r = await netzWeg(() => W.im(D, () => statusMelden({ ref: "Q8-heute:0:3:anna-a", status: "feierabend" })));
    expect(r).toEqual({ ok: true, wartet: true });
    expect(JSON.stringify(r)).not.toMatch(TECHNISCH);
  }, 120000);
  it("⑤ Chat, appareil hors ligne (navigator.onLine = false) : « Gespeichert (Allgemein) — wird gesendet, sobald wieder Netz da ist »", async () => {
    const D = await vorbereitet(["state:msgs"]);
    const F = await W.im(D, () => import("../../modules/maTeamB1/dispoFaden.js"));
    const { themenSatz, GESENDET_AN_STELLE } = await import("../../modules/schale/mitteilung-themen.js");
    const setMsgs = (fn) => W.im(D, async () => { await D.S.sSet("state:msgs", fn((await D.S.sGet("state:msgs", [])) || [])); return true; });
    const n = F.dispoNachricht({ me: ANNA, name: ANNA.name, topic: "allgemein", text: "Offline gesendet" });
    let satz = null;
    W.offline(true);
    try { await W.im(D, () => F.dispoSenden({ n, setMsgs, nachher: () => { satz = themenSatz(F.offline() ? F.GESPEICHERT_OFFLINE : GESENDET_AN_STELLE, "Allgemein"); } })); }
    finally { W.offline(false); }
    expect(satz).toBe("Gespeichert (Allgemein) — wird gesendet, sobald wieder Netz da ist");
    klar(satz);
  }, 120000);
  it("⑤bis Chat, réseau mort mais téléphone « en ligne » (le rouge de Q8, corrigé dans DispoFaden.jsx:62) : le message attend dans la file → « Gespeichert … », jamais « Gesendet … sieht es sofort »", async () => {
    const D = await vorbereitet(["state:msgs"]);
    const F = await W.im(D, () => import("../../modules/maTeamB1/dispoFaden.js"));
    const E = await W.im(D, () => import("../../lib/ehrlicheRueckmeldung.js"));
    const { themenSatz, GESENDET_AN_STELLE } = await import("../../modules/schale/mitteilung-themen.js");
    const setMsgs = (fn) => W.im(D, async () => { await D.S.sSet("state:msgs", fn((await D.S.sGet("state:msgs", [])) || [])); return true; });
    const n = F.dispoNachricht({ me: ANNA, name: ANNA.name, topic: "allgemein", text: "Netz weg, Telefon glaubt online" });
    let satz = null;
    await netzWeg(() => W.im(D, () => F.dispoSenden({ n, setMsgs, nachher: () => {
      // la formule de DispoFaden.jsx:62, telle quelle
      satz = themenSatz(F.offline() || E.wartetInSchlange("state:msgs") ? F.GESPEICHERT_OFFLINE : GESENDET_AN_STELLE, "Allgemein");
    } })));
    expect(F.offline()).toBe(false);
    expect(satz).toBe("Gespeichert (Allgemein) — wird gesendet, sobald wieder Netz da ist");
    klar(satz);
  }, 120000);
  it("⑤ter Ancien MaChat (App.jsx:21407/21419, couche Z1MACHAT) : réseau mort, téléphone « en ligne » → rueckmeldung(zusage, state:msgs) rend wartet → « Gespeichert … »", async () => {
    const D = await vorbereitet(["state:msgs"]);
    const E = await W.im(D, () => import("../../lib/ehrlicheRueckmeldung.js"));
    const { themenSatz, GESENDET_AN_STELLE, GESPEICHERT_OHNE_NETZ } = await import("../../modules/schale/mitteilung-themen.js");
    const neuM = { id: "alt-1", maId: ANNA.id, name: ANNA.name, from: "ma", topic: "allgemein", text: "Altes Chatfenster, Netz weg", ts: new Date().toISOString(), rd: false, rm: true };
    const gesagt = [];
    await netzWeg(() => W.im(D, async () => {
      // l'écriture de setMsgs (sSet de state:msgs), puis l'instruction de la ligne 21419, telle quelle
      const zusage = (async () => { await D.S.sSet("state:msgs", [...((await D.S.sGet("state:msgs", [])) || []), neuM]); return true; })();
      await E.rueckmeldung(zusage, "state:msgs").then((r) => { if (r.ok) gesagt.push(r.wartet || (typeof navigator !== "undefined" && navigator.onLine === false) ? themenSatz(GESPEICHERT_OHNE_NETZ, "Allgemein") : themenSatz(GESENDET_AN_STELLE, "Allgemein")); });
    }));
    expect(gesagt).toEqual(["Gespeichert (Allgemein) — wird gesendet, sobald wieder Netz da ist"]);
    klar(gesagt[0]);
    // et la source porte bien cette instruction
    const app = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(app).toContain('setTxt("");rueckmeldung(zusage,"state:msgs").then(r=>{if(r.ok)toast(r.wartet||typeof navigator!=="undefined"&&navigator.onLine===false?themenSatz(GESPEICHERT_OHNE_NETZ,TOPICS[dtopic]):themenSatz(GESENDET_AN_STELLE,TOPICS[dtopic]));});};');
  }, 120000);
  it("⑥ Dokumente : sans réseau, « geöffnet » (un constat muet, sans toast) ne lève rien ; il attend dans la file (wartetInSchlange) — aucune erreur technique ne remonte", async () => {
    const D = await vorbereitet(["state:dokumente"]);
    const A = await W.im(D, () => import("../../lib/dokument/ablage.js"));
    const r = await netzWeg(() => W.im(D, () => fang(() => A.dokumentAblage.geoeffnet("d-q8-c", { von: ANNA.name, maId: ANNA.id }))));
    const E = await W.im(D, () => import("../../lib/ehrlicheRueckmeldung.js"));
    expect(r.fehler).toBeUndefined();
    expect(r.ok.refus).toBeUndefined();
    expect(r.ok.eintrag).toMatchObject({ art: "app_geoeffnet", maId: ANNA.id });
    expect(await W.im(D, () => E.wartetInSchlange("state:dokumente"))).toBe(true);
  }, 120000);
  it("⑦ Panne : la panne attend dans la file → « ⚠ Panne nicht gesendet — … Der Fuhrpark weiß noch nichts. »", async () => {
    const D = await vorbereitet(["state:fuhrpark"]);
    const { fuhrparkRepository } = await W.im(D, () => import("../../modules/fuhrpark/repository.js"));
    const { fuhrparkStempel, fuhrparkNichtGesendet } = await import("../../modules/fuhrpark/logic.js");
    const { panneQuittung } = await import("../../modules/fuhrpark/fotoAnhang.js");
    const vorher = await W.im(D, () => fuhrparkStempel(D.S.ausstehendeSchreibungen(), "state:fuhrpark"));
    const r = await netzWeg(() => W.im(D, () => fang(() => fuhrparkRepository.panneMelden({ fahrzeugId: "F-Q8", maId: ANNA.id, maName: ANNA.name, beschreibung: "Licht defekt", clientRequestId: "r-q8-off" }))));
    expect(r.fehler).toBeUndefined();
    const wartet = await W.im(D, () => fuhrparkNichtGesendet(D.S.ausstehendeSchreibungen(), "state:fuhrpark", vorher));
    expect(wartet).toBe(true);
    const q = panneQuittung({ wartet, fotoOhneNetz: false, mitFoto: false, fotoWartet: false });
    expect(q.art).toBe("warn");
    expect(q.text).toMatch(/^⚠ Panne nicht gesendet — sie liegt nur auf diesem Gerät .* Der Fuhrpark weiß noch nichts\.$/);
    klar(q.text);
    // et la cloche n'a pas été promise : aucune ligne fz_panne pour « Licht defekt »
    expect((await zeilen("fz_panne", "and text like '%Licht defekt%'")).length).toBe(0);
  }, 120000);
  it("⑧ Profil : l'écriture attend dans la file → rueckmeldung dit « wartet » → l'écran montre WARTET_TEXT", async () => {
    const D = await vorbereitet(["app:stammdaten"]);
    const { stammdatenLesen, stammdatenSchreiben } = await W.im(D, () => import("../../lib/lohnsaetze.js"));
    const E = await W.im(D, () => import("../../lib/ehrlicheRueckmeldung.js"));
    const sd = await W.im(D, () => stammdatenLesen());
    const r = await netzWeg(() => W.im(D, () => E.rueckmeldung(stammdatenSchreiben({ ...sd, mitarbeiter: sd.mitarbeiter.map((m) => (m.id === ANNA.id ? { ...m, tel: "0170 0000" } : m)) }, { schreiben: D.S.sSet, drole: null }), "app:stammdaten")));
    expect(r).toEqual({ ok: true, wartet: true });
    expect(E.erfolgsText("Gespeichert", r)).toBe(WARTET_TEXT);
    klar(E.erfolgsText("Gespeichert", r));
  }, 120000);
});
