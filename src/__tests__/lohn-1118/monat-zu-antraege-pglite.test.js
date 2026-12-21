// ============================================================
//  LOHN 18.11.2026 — ticket M3 (a), train suivant : le mois clos fermé au SERVEUR pour les absences
//  (state:antraege). Migration 20261118160000, interrupteur read_from["lohn:monat_zu_antraege_1118"] = "an" (AUS).
//  Deux mondes : SANS (la migration retirée = la prod d'aujourd'hui) et AVEC. Octobre 2026 clos, novembre ouvert.
//  DONNÉES INVENTÉES (« Bert Beispiel », dates fictives).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, DROLES } from "../droits-fuites/_basis.js";

const MIG = "20261118160000_lohn_monat_zu_antraege.sql";
const AN = "state:antraege", SCHALTER = "lohn:monat_zu_antraege_1118";
const ROLLEN = [...DROLES, "ma"];
const NAME = "Bert Beispiel";
const DEL = "2026-11-05T08:00:00.000Z";
const ant = (id, typ, status, von, bis, o = {}) => ({ id, name: NAME, typ, status, von, bis, eingereichtAm: "2026-10-01T08:00:00.000Z", ...o });
const U_OKT = (s, o) => ant("a-okt", "urlaub", s, "2026-10-12", "2026-10-14", o);
const U_NOV = (s, o) => ant("a-nov", "urlaub", s, "2026-11-16", "2026-11-18", o);
const K_OKT = (s) => ant("k-okt", "krank", s, "2026-10-20", "2026-10-21");

const FAELLE = {
  "Urlaub Okt : eingereicht → genehmigt": [[U_OKT("eingereicht")], [U_OKT("genehmigt")]],
  "Krank Okt : sofort genehmigt (neu)": [[], [K_OKT("genehmigt")]],
  "Urlaub Okt : genehmigt → storniert": [[U_OKT("genehmigt")], [U_OKT("storniert")]],
  "Urlaub Okt : genehmigt, nach November verschoben": [[U_OKT("genehmigt")], [{ ...U_OKT("genehmigt"), von: "2026-11-02", bis: "2026-11-03" }]],
  "Urlaub Nov : genehmigt, nach Oktober verschoben": [[U_NOV("genehmigt")], [{ ...U_NOV("genehmigt"), von: "2026-10-26", bis: "2026-10-27" }]],
  "Urlaub Okt : genehmigt, Eintrag entfernt": [[U_OKT("genehmigt")], []],
  "Urlaub Okt : genehmigt → Krank": [[U_OKT("genehmigt")], [{ ...U_OKT("genehmigt"), typ: "krank" }]],
  "Urlaub 30.10–02.11 : genehmigt (Monatswechsel)": [[], [ant("a-w", "urlaub", "genehmigt", "2026-10-30", "2026-11-02")]],
  "Urlaub Nov : eingereicht → genehmigt": [[U_NOV("eingereicht")], [U_NOV("genehmigt")]],
  "Urlaub Nov : genehmigt neu, Okt genehmigt unverändert": [[U_OKT("genehmigt")], [U_OKT("genehmigt"), U_NOV("genehmigt")]],
  "Urlaub Okt : eingereicht (neu)": [[], [U_OKT("eingereicht")]],
  "Urlaub Okt : eingereicht → abgelehnt": [[U_OKT("eingereicht")], [U_OKT("abgelehnt")]],
  "Urlaub Okt : genehmigt, nur Kommentar": [[U_OKT("genehmigt")], [U_OKT("genehmigt", { kommentar: "erfunden" })]],
  "Urlaub Okt : genehmigt, identisch neu geschrieben": [[U_OKT("genehmigt")], [U_OKT("genehmigt")]],
  "Gespräch Okt : genehmigt (kein Abwesenheitstyp)": [[], [ant("g-okt", "gespraech", "genehmigt", "2026-10-12", "")]],
  // M3.paie (bus 4fqi) : le tuple de paie entier — un cas par trou
  "T1 Urlaub Okt : genehmigt → Papierkorb (deletedAt gesetzt)": [[U_OKT("genehmigt")], [U_OKT("genehmigt", { deletedAt: DEL })]],
  "T1 Urlaub Okt : aus dem Papierkorb zurück (deletedAt entfernt)": [[U_OKT("genehmigt", { deletedAt: DEL })], [U_OKT("genehmigt")]],
  "T2 Urlaub Okt : art bezahlt → unbezahlt": [[U_OKT("genehmigt")], [U_OKT("genehmigt", { art: "unbezahlt" })]],
  "T3 Krank Okt : AU nachgereicht (fileId, auVorhanden)": [[K_OKT("genehmigt")], [{ ...K_OKT("genehmigt"), fileId: "f-erfunden-1", auVorhanden: true }]],
  "T4 Urlaub Okt : name geändert": [[U_OKT("genehmigt")], [U_OKT("genehmigt", { name: "Bert Beispiel-Erfunden" })]],
  "T5 Urlaub Okt ohne id : genehmigt neu": [[], [{ ...U_OKT("genehmigt"), id: undefined }]],
  "T5 Urlaub Okt ohne id : genehmigt entfernt": [[{ ...U_OKT("genehmigt"), id: undefined }], []],
  "T1 Urlaub Okt : schon im Papierkorb, Kommentar": [[U_OKT("genehmigt", { deletedAt: DEL })], [U_OKT("genehmigt", { deletedAt: DEL, kommentar: "erfunden" })]],
  // M3.paie (R-x3) : déjà à la corbeille, ses dates déplacées dans le mois clos — il ne compte pas pour la paie : passe
  "R-x3 Urlaub Nov im Papierkorb : Daten nach Oktober verschoben": [[U_NOV("genehmigt", { deletedAt: DEL })], [{ ...U_NOV("genehmigt", { deletedAt: DEL }), von: "2026-10-19", bis: "2026-10-20" }]],
  "T3 Urlaub Okt eingereicht : Datei angehängt": [[U_OKT("eingereicht")], [U_OKT("eingereicht", { fileId: "f-erfunden-2" })]],
  "T5 Urlaub Okt ohne id : identisch neu geschrieben": [[{ ...U_OKT("genehmigt"), id: undefined }], [{ ...U_OKT("genehmigt"), id: undefined }]],
  "Urlaub Okt : genehmigt, null statt fehlend (art: null)": [[U_OKT("genehmigt")], [U_OKT("genehmigt", { art: null })]],
  // M3.paie (R-x1, R-x2) : krankMitAU = fileId OU auVorhanden — chacun SEUL change la paie
  "R-x1 Krank Okt : AU nachgereicht, fileId seul": [[K_OKT("genehmigt")], [{ ...K_OKT("genehmigt"), fileId: "f-erfunden-3" }]],
  "R-x2 Krank Okt : AU nachgereicht, auVorhanden seul": [[K_OKT("genehmigt")], [{ ...K_OKT("genehmigt"), auVorhanden: true }]],
};
const ZU = new Set(["Urlaub Okt : eingereicht → genehmigt", "Krank Okt : sofort genehmigt (neu)", "Urlaub Okt : genehmigt → storniert",
  "Urlaub Okt : genehmigt, nach November verschoben", "Urlaub Nov : genehmigt, nach Oktober verschoben", "Urlaub Okt : genehmigt, Eintrag entfernt",
  "Urlaub Okt : genehmigt → Krank", "Urlaub 30.10–02.11 : genehmigt (Monatswechsel)",
  "T1 Urlaub Okt : genehmigt → Papierkorb (deletedAt gesetzt)", "T1 Urlaub Okt : aus dem Papierkorb zurück (deletedAt entfernt)",
  "T2 Urlaub Okt : art bezahlt → unbezahlt", "T3 Krank Okt : AU nachgereicht (fileId, auVorhanden)", "T4 Urlaub Okt : name geändert",
  "T5 Urlaub Okt ohne id : genehmigt neu", "T5 Urlaub Okt ohne id : genehmigt entfernt",
  "R-x1 Krank Okt : AU nachgereicht, fileId seul", "R-x2 Krank Okt : AU nachgereicht, auVorhanden seul"]);

// Mesuré : le retrait d'un Antrag AVEC id est refusé aujourd'hui à tous (P0001 Listen-Wache) ; le jugement de la garde est prouvé à part.
const OHNE_SCHREIBER = ["Urlaub Okt : genehmigt, Eintrag entfernt"];
let alt, neu;
async function decor(db) {
  await db.query("insert into public.app_state (key, value, version) values ('state:monatsabschluss', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ "2026-10": { status: "geschlossen", geschlossenAm: "2026-11-03T08:00:00.000Z", von: "Erfunden" }, "2026-08": { status: "offen" } })]);
}
async function schreibe(db, wer, start, wert, key = AN) {
  await db.exec("begin");
  try {
    await db.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [key, JSON.stringify(start)]);
    const r = await als(db, wer, async () => {
      await db.exec("savepoint s");
      try { await db.query("update public.app_state set value = $1, version = 2 where key = $2 and version = 1", [JSON.stringify(wert), key]); return "ok"; }
      catch (e) { await db.exec("rollback to savepoint s"); return e.code || String(e.message); }
    });
    if (r !== "ok") return r;
    const v = (await db.query("select value from public.app_state where key = $1", [key])).rows[0];
    return v && JSON.stringify(JSON.parse(v.value)) === JSON.stringify(wert) ? "ok" : "ok·still";
  } finally { await db.exec("rollback"); }
}
const schalter = (db, an) => db.exec(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"${SCHALTER}": "an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || '{"${SCHALTER}": "an"}'::jsonb`
  : `update public.app_config set value = value - '${SCHALTER}' where key = 'read_from'`);
async function matrix(db, wer) { const o = {}; for (const [k, [a, b]] of Object.entries(FAELLE)) o[k] = await schreibe(db, wer, a, b); return o; }

beforeAll(async () => {
  alt = await basisAufbauen({ ohne: [MIG] });
  neu = await basisAufbauen();
  await decor(alt); await decor(neu);
}, 300000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("mois clos · absences (state:antraege) fermées au serveur (lohn:monat_zu_antraege_1118)", () => {
  it("AVANT (monde SANS) : constat — un compte décideur approuve, annule, déplace une absence d'octobre (clos)", async () => {
    const schreibend = [];
    for (const w of ROLLEN) { const m = await matrix(alt, w); if (["Urlaub Okt : eingereicht → genehmigt", "Urlaub Okt : genehmigt → storniert", "Krank Okt : sofort genehmigt (neu)"].every((k) => m[k] === "ok")) schreibend.push(w); }
    expect(schreibend.length).toBeGreaterThan(0);
  });
  it("AUS (défaut) : identique à aujourd'hui, 16 profils × tous les cas", async () => {
    for (const w of ROLLEN) expect(await matrix(neu, w), w).toEqual(await matrix(alt, w));
  });
  it("AN : chaque écrivain d'aujourd'hui — absence genehmigt touchant un mois clos → 42501 ; novembre, demande, refus, commentaire, identique, Gespräch → passe", async () => {
    await schalter(neu, true);
    try {
      let geprueft = 0; const pro = {};
      for (const w of ROLLEN) {
        const an = await matrix(neu, w), aus = await matrix(alt, w); pro[w] = an;
        for (const k of Object.keys(FAELLE)) {
          if (aus[k] !== "ok") { expect(an[k], `${w} · ${k}`).toBe(aus[k]); continue; }   // ce qu'une autre garde refuse déjà reste refusé
          expect(an[k], `${w} · ${k}`).toBe(ZU.has(k) ? "42501" : "ok");
          if (ZU.has(k)) geprueft++;
        }
      }
      expect(geprueft).toBeGreaterThan(0);
      const ohneSchreiber = [...ZU].filter((k) => !ROLLEN.some((w) => pro[w] && pro[w][k] === "42501"));
      expect(ohneSchreiber).toEqual(OHNE_SCHREIBER);
    } finally { await schalter(neu, false); }
  });
  it("AN : le retrait d'un Antrag genehmigt (avec id) d'un mois clos est jugé aussi — Listen-Wache coupée le temps du cas (transaction annulée)", async () => {
    const o = {};
    for (const an of [false, true]) {
      await schalter(neu, an);
      await neu.exec("begin");
      try {
        await neu.exec("alter table public.app_state disable trigger trg_19_app_state_listen_wache");
        await neu.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [AN, JSON.stringify([U_OKT("genehmigt"), U_NOV("genehmigt")])]);
        for (const [k, wert] of [["Okt entfernt", [U_NOV("genehmigt")]], ["Nov entfernt", [U_OKT("genehmigt")]]]) {
          o[`${an ? "AN" : "AUS"} ${k}`] = await als(neu, "master", async () => {
            await neu.exec("savepoint s");
            try { await neu.query("update public.app_state set value = $1 where key = $2", [JSON.stringify(wert), AN]); await neu.exec("rollback to savepoint s"); return "ok"; }
            catch (e) { await neu.exec("rollback to savepoint s"); return e.code; }
          });
        }
      } finally { await neu.exec("rollback"); await schalter(neu, false); }
    }
    expect(o).toEqual({ "AUS Okt entfernt": "ok", "AUS Nov entfernt": "ok", "AN Okt entfernt": "42501", "AN Nov entfernt": "ok" });
  });
  it("AN : le refus NOMME le mois clos (texte de l'écran) ; demo:state:antraege juge le mois clos du monde démo", async () => {
    await schalter(neu, true);
    await neu.exec("begin");
    try {
      await neu.query("insert into public.app_state (key, value) values ('demo:state:monatsabschluss', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify({ "2026-09": { status: "geschlossen" } })]);
      const versuch = async (key, wert) => als(neu, "master", async () => {
        await neu.exec("savepoint s");
        try { await neu.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(wert)]); return "ok"; }
        catch (e) { await neu.exec("rollback to savepoint s"); return `${e.code} ${e.message}`; }
      });
      const o = {
        okt: await versuch(AN, [K_OKT("genehmigt")]),
        demoOkt: await versuch("demo:" + AN, [K_OKT("genehmigt")]),
        demoSep: await versuch("demo:" + AN, [ant("k-sep", "krank", "genehmigt", "2026-09-29", "2026-10-01")]),
      };
      expect(o).toEqual({
        okt: "42501 Monat 2026-10 ist abgeschlossen — zuerst den Monat wieder öffnen",
        demoOkt: "ok",
        demoSep: "42501 Monat 2026-09 ist abgeschlossen — zuerst den Monat wieder öffnen",
      });
    } finally { await neu.exec("rollback"); await schalter(neu, false); }
  });
  it("AN : le mois rouvert (Abschluss « wieder öffnen ») laisse passer ; service_role et SQL ne sont pas jugés", async () => {
    await schalter(neu, true);
    try {
      await neu.exec("begin");
      try {
        await neu.query("update public.app_state set value = $1 where key = 'state:monatsabschluss'", [JSON.stringify({ "2026-10": { status: "offen" } })]);
        expect(await schreibe(neu, "master", [U_OKT("eingereicht")], [U_OKT("genehmigt")])).toBe("ok");
      } finally { await neu.exec("rollback"); }
      await neu.exec("begin");
      try {
        await neu.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ role: "service_role" })]);
        await neu.query("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [AN, JSON.stringify([K_OKT("genehmigt")])]);
        await neu.query("select set_config('request.jwt.claims', '', true)");
        await neu.query("update public.app_state set value = $1 where key = $2", [JSON.stringify([K_OKT("storniert")]), AN]);
        expect(JSON.parse((await neu.query("select value from public.app_state where key = $1", [AN])).rows[0].value)[0].status).toBe("storniert");
      } finally { await neu.exec("rollback"); }
    } finally { await schalter(neu, false); }
  });
  it("AN : dates (M3.paie shjg, arbitrage M6) — forme AAAA-MM-JJ impossible = la date valide qui se trie au même endroit ; sans forme = null ; R-x4/R-x5 ; jamais 22008", async () => {
    //  la conversion elle-même
    const tag = async (x) => (await neu.query("select public.lohn_monat_zu_antraege_tag($1)::text t", [x])).rows[0].t;
    const KONV = { "2026-10-12": "2026-10-12", "2026-02-30": "2026-02-28", "2028-02-30": "2028-02-29", "2026-09-31": "2026-09-30", "2026-10-32": "2026-10-31",
      "2026-10-00": "2026-10-01", "2026-00-15": "2026-01-01", "2026-13-01": "2026-12-31", "2026-13-45": "2026-12-31", "irgendwann": null, "": null, "2026-1-5": null };
    for (const [ein, aus] of Object.entries(KONV)) expect(await tag(ein), ein).toBe(aus);
    await schalter(neu, true);
    try {
      const fall = async (name, start, wert, soll) => {
        const aus = await schreibe(alt, "master", start, wert), an = await schreibe(neu, "master", start, wert);
        expect(aus, `constat AUS · ${name}`).toBe("ok");
        expect(an, name).toBe(soll);
      };
      //  shjg : une entrée « irgendwann » (aucun jour compté) se corrige ; ses nouvelles dates sont jugées
      const vage = ant("y", "urlaub", "genehmigt", "irgendwann", "");
      await fall("irgendwann → November", [vage], [{ ...vage, von: "2026-11-16", bis: "2026-11-17" }], "ok");
      await fall("irgendwann → Oktober (zu)", [vage], [{ ...vage, von: "2026-10-19", bis: "2026-10-20" }], "42501");
      await fall("irgendwann storniert", [vage], [{ ...vage, status: "storniert" }], "ok");
      await fall("irgendwann neu genehmigt", [], [vage], "ok");
      //  shjg : 2026-09-31 → 2026-10-32 se compte 30.09..31.10 — octobre clos
      const quer = ant("z", "krank", "genehmigt", "2026-09-31", "2026-10-32");
      await fall("09-31→10-32 storniert", [quer], [{ ...quer, status: "storniert" }], "42501");
      await fall("09-31→10-32 Papierkorb", [quer], [{ ...quer, deletedAt: DEL }], "42501");
      await fall("neu 2026-10-00→2026-10-32", [], [ant("n", "urlaub", "genehmigt", "2026-10-00", "2026-10-32")], "42501");
      //  R-x4 / R-x5 (gardés) : une borne illisible vaut l'autre
      await fall("R-x4 von Okt, bis irgendwann", [], [ant("r4", "urlaub", "genehmigt", "2026-10-12", "irgendwann")], "42501");
      await fall("R-x5 von irgendwann, bis Okt", [], [ant("r5", "urlaub", "genehmigt", "irgendwann", "2026-10-13")], "42501");
      await fall("R-x5 von irgendwann, bis Nov", [], [ant("r6", "urlaub", "genehmigt", "irgendwann", "2026-11-17")], "ok");
      //  une date impossible d'un mois ouvert passe ; jamais 22008
      for (const [von, bis] of [["2026-02-30", ""], ["2026-11-31", "2026-12-02"], ["2026-11-00", "2026-11-31"]])
        await fall(`ouvert ${von}..${bis}`, [], [ant("o", "urlaub", "genehmigt", von, bis)], "ok");
      //  une demande (eingereicht) et une absence déjà à la corbeille ne comptent pas
      await fall("eingereicht 2026-10-32", [], [ant("e", "urlaub", "eingereicht", "2026-10-32", "")], "ok");
    } finally { await schalter(neu, false); }
  });
  it("AN : shjg — bis 2026-13-01 se compte jusqu'au 31.12 : décembre clos → 42501", async () => {
    const ZU12 = { "2026-10": { status: "geschlossen", geschlossenAm: "2026-11-03T08:00:00.000Z", von: "Erfunden" }, "2026-12": { status: "geschlossen" }, "2026-08": { status: "offen" } };
    const ZU10 = { "2026-10": { status: "geschlossen", geschlossenAm: "2026-11-03T08:00:00.000Z", von: "Erfunden" }, "2026-08": { status: "offen" } };
    for (const db of [alt, neu]) await db.query("update public.app_state set value = $1 where key = 'state:monatsabschluss'", [JSON.stringify(ZU12)]);
    await schalter(neu, true);
    try {
      const wert = [ant("d", "urlaub", "genehmigt", "2026-12-21", "2026-13-01")];
      expect(await schreibe(alt, "master", [], wert), "constat AUS").toBe("ok");
      expect(await schreibe(neu, "master", [], wert)).toBe("42501");
    } finally {
      await schalter(neu, false);
      for (const db of [alt, neu]) await db.query("update public.app_state set value = $1 where key = 'state:monatsabschluss'", [JSON.stringify(ZU10)]);
    }
  });
  it("AN : M3.paie 7gno — une valeur NON VIDE sans forme de date est comptée par la paie (tri de TEXTE) : jugée comme la paie la compte", async () => {
    await schalter(neu, true);
    try {
      const fall = async (name, start, wert, soll) => {
        expect(await schreibe(alt, "master", start, wert), `constat AUS · ${name}`).toBe("ok");
        expect(await schreibe(neu, "master", start, wert), name).toBe(soll);
      };
      //  les 5 trous (octobre clos) : la paie compte octobre entier → 42501
      await fall("neu von 2026-1-5, bis 2026-11-20", [], [ant("t1", "urlaub", "genehmigt", "2026-1-5", "2026-11-20")], "42501");
      await fall("neu von 2026-10, bis 2026-11-20", [], [ant("t2", "urlaub", "genehmigt", "2026-10", "2026-11-20")], "42501");
      await fall("neu von 2026-09-28, bis irgendwann", [], [ant("t3", "krank", "genehmigt", "2026-09-28", "irgendwann")], "42501");
      const b = ant("t4", "urlaub", "genehmigt", "2026-09-28", "2026-09-29");
      await fall("bis 2026-09-29 → irgendwann", [b], [{ ...b, bis: "irgendwann" }], "42501");
      const v = ant("t5", "urlaub", "genehmigt", "2026-11-02", "2026-11-20");
      await fall("von 2026-11-02 → 2026-1-5 (bis 2026-11-20)", [v], [{ ...v, von: "2026-1-5" }], "42501");
      //  contrôle : « irgendwann » seul, ou von « irgendwann », ne touche aucun mois (la paie ne compte rien) → se corrige sans impasse
      const vage = ant("t6", "urlaub", "genehmigt", "irgendwann", "");
      await fall("irgendwann seul → November", [vage], [{ ...vage, von: "2026-11-16", bis: "2026-11-17" }], "ok");
      await fall("irgendwann seul storniert", [vage], [{ ...vage, status: "storniert" }], "ok");
      const vage2 = ant("t7", "urlaub", "genehmigt", "irgendwann", "irgendwann");
      await fall("von irgendwann, bis irgendwann → Papierkorb", [vage2], [{ ...vage2, deletedAt: DEL }], "ok");
      //  novembre seul (texte) : pas d'octobre
      await fall("neu 2026-11-02..2026-11-20", [], [ant("t8", "urlaub", "genehmigt", "2026-11-02", "2026-11-20")], "ok");
      //  CTRL 0jbx : trois formes qui se trient AVANT les chiffres — la paie compte octobre ET les mois d'avant → 42501
      //  (genehmigt neu, storno, correction)
      for (const [i, von] of [[1, " 2026-10-15"], [2, "0000-01-01"], [3, "2026-1-05"]]) {
        const x = ant(`c${i}`, "urlaub", "genehmigt", von, "2026-11-20");
        await fall(`CTRL 0jbx neu genehmigt von «${von}»`, [], [x], "42501");
        await fall(`CTRL 0jbx storno von «${von}»`, [x], [{ ...x, status: "storniert" }], "42501");
        const y = ant(`d${i}`, "urlaub", "genehmigt", "2026-11-16", "2026-11-20");
        await fall(`CTRL 0jbx correction → von «${von}»`, [y], [{ ...y, von }], "42501");
      }
      //  témoins : la paie ne compte rien → pas de 42501
      for (const [i, von] of [[1, "irgendwann"], [2, ""], [3, "26-10-15"], [4, "2026/10/15"], [5, "2026-10-5"]])
        await fall(`témoin von «${von}», bis vide`, [], [ant(`w${i}`, "urlaub", "genehmigt", von, "")], "ok");
      //  « 2026-10-15T08:00:00 » : 42501 accepté (plus strict)
      await fall("von 2026-10-15T08:00:00", [], [ant("w6", "urlaub", "genehmigt", "2026-10-15T08:00:00", "")], "42501");
    } finally { await schalter(neu, false); }
  });

  //  Tickets bas M3 f41a / M3.paie 763t (mutants survivants de la branche texte)
  it("ticket B · l'ANCIENNE valeur est jugée par la règle texte : von 2026-1-5 (bis 2026-11-20) → von 2026-11-02, octobre clos → 42501", async () => {
    await schalter(neu, true);
    try {
      const x = ant("tb1", "urlaub", "genehmigt", "2026-1-5", "2026-11-20");
      expect(await schreibe(alt, "master", [x], [{ ...x, von: "2026-11-02" }]), "constat AUS").toBe("ok");
      expect(await schreibe(neu, "master", [x], [{ ...x, von: "2026-11-02" }])).toBe("42501");
    } finally { await schalter(neu, false); }
  });
  it("ticket B · un mois clos APRÈS les dates (décembre) : bis absent, von et bis absents, von et bis vides → ok (la paie ne compte rien en décembre)", async () => {
    const ZU12 = { "2026-10": { status: "geschlossen", geschlossenAm: "2026-11-03T08:00:00.000Z", von: "Erfunden" }, "2026-12": { status: "geschlossen" }, "2026-08": { status: "offen" } };
    const ZU10 = { "2026-10": { status: "geschlossen", geschlossenAm: "2026-11-03T08:00:00.000Z", von: "Erfunden" }, "2026-08": { status: "offen" } };
    for (const db of [alt, neu]) await db.query("update public.app_state set value = $1 where key = 'state:monatsabschluss'", [JSON.stringify(ZU12)]);
    await schalter(neu, true);
    try {
      const ohne = (o, ...k) => { const c = { ...o }; for (const f of k) delete c[f]; return c; };
      const faelle = {
        "von 2026-11-16, bis absent": ohne(ant("tb2", "urlaub", "genehmigt", "2026-11-16", ""), "bis"),
        "von et bis absents": ohne(ant("tb3", "urlaub", "genehmigt", "", ""), "von", "bis"),
        "von et bis vides": ant("tb4", "urlaub", "genehmigt", "", ""),
        "von vide, bis 2026-11-20": ant("tb5", "krank", "genehmigt", "", "2026-11-20"),
      };
      for (const [name, x] of Object.entries(faelle)) {
        expect(await schreibe(alt, "master", [], [x]), `constat AUS · ${name}`).toBe("ok");
        expect(await schreibe(neu, "master", [], [x]), name).toBe("ok");
      }
      //  témoin : décembre touché pour de vrai → 42501
      expect(await schreibe(neu, "master", [], [ant("tb6", "urlaub", "genehmigt", "2026-12-14", "2026-12-15")]), "décembre réel").toBe("42501");
    } finally {
      await schalter(neu, false);
      for (const db of [alt, neu]) await db.query("update public.app_state set value = $1 where key = 'state:monatsabschluss'", [JSON.stringify(ZU10)]);
    }
  });

  it("la migration est additive et rejouable : jouée deux fois, même résultat ; aucun DELETE ; sonde réalignée", async () => {
    const fs = await import("node:fs"); const path = await import("node:path");
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8");
    expect(sql.replace(/--[^\n]*/g, "")).not.toMatch(/\bdelete\s+from\b|\btruncate\b|\bdrop\s+table\b/i);
    expect(sql).toMatch(/dokumente_probe_wachen_angleichen/);
    await neu.exec(sql); await neu.exec(sql);
    await schalter(neu, true);
    try {
      const m = await matrix(neu, "master"), aus = await matrix(alt, "master");
      for (const k of Object.keys(FAELLE)) if (aus[k] === "ok") expect(m[k], k).toBe(ZU.has(k) ? "42501" : "ok");
    } finally { await schalter(neu, false); }
    const t = (await neu.query("select count(*)::int n from pg_trigger where tgname = 'trg_19z_lohn_monat_antraege' and tgrelid = 'public.app_state'::regclass")).rows[0].n;
    expect(t).toBe(1);
  });
});
