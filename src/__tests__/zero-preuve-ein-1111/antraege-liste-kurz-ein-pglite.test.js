// ============================================================
//  ZÉRO-PREUVE EIN (11.11.2026) — interrupteur read_from.antraege_daten_nur_ansicht
//  (migration 20261111111970, docs/schalter/lot-l-sicherheit.md) joué EIN.
//
//  Les NEUF profils sans vue Anträge (materialwirtschaft, statistiker, qm,
//  kraftstoff, fuhrpark, ln_manager, projektmanager, unterkunft,
//  fahrgemeinschaft) ne reçoivent plus que la liste courte (id, name, maId,
//  typ, art, von, bis, status, + deletedAt depuis 428510) — sauf ln_manager,
//  qui écrit des absences (schreiben.zeitbefund, 428500) et garde sa lecture
//  d'AUS. Pour CHACUN, de bout en bout :
//   ① le vrai supabase.js + le vrai storage.js lisent state:antraege sous la
//     session du profil (porte PostgREST simulée, w4/_pglite-rest.js) : liste
//     courte, aucune erreur >= 400 ;
//   ② cette liste passe dans les fonctions réelles des écrans que le profil
//     ouvre (Plan, Bilanz, cloche AU, recherche, Abweichungen, Dokumentation,
//     Datencenter, LN, Lohn-Monat, Antraege-Liste…) : pas d'exception, rendu ;
//   ③ ÉCRITURE : le profil renvoie la liste courte (telle quelle, avec une
//     absence ajoutée — le geste de zeitbefund.abwesenheitEintragen —, avec un
//     statut d'autrui changé) : la ligne complète en base garde detail, grund,
//     fileId, deletedAt de chacun — rien n'est écrasé par la version courte.
//   ④ (les neuf, corrigé par 20261111428510) : en EIN la liste courte porte
//     aussi deletedAt — une absence archivée (verwaltung/repository.js:171)
//     reste hors Plan, Bilanz et Übersicht, comme en AUS. Avant le correctif :
//     elle revenait « en vigueur » (abwesenheitInKraft, regeln.js:32).
//   ⑥ (lnb, corrigé par 20261111428500) : LN-Management → Zeiterfassung
//     « Abwesenheit über einen Zeitraum » (zeitbefund/repository.js:550-589,
//     code client réel) passe en AUS ET en EIN ; ln_manager (schreiben.zeitbefund)
//     lit en EIN ce qu'il lit en AUS. Avant le correctif : EIN = 42501
//     « … gehört nicht zum eigenen Schreibbereich ».
//  Droits de PRODUCTION (supabase/baseline/rollenrechte-produktion.json).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";
import { buildAbsences, isAbsent } from "../../lib/woche.js";
import { abwesenheitsListe, auMahnungen, krankOhneAU, abwesenheitUeberschneidung, heuteAbwesend, abwesenheitenCsv } from "../../modules/abwesenheit/logic.js";
import { abwesenheitsPruefer } from "../../modules/abwesenheit/deckung.js";
import { antragDetailTeile, detailZumZeigen, antragZiel, siehtAltAntrag, antragSpanne, kannBearbeiten } from "../../modules/antraege/logic.js";
import { darfSchreiben } from "../../lib/roles.js";
import { antragSuchQuellen } from "../../modules/antraege/sucheQuellen.js";
import { zeitbefundAus, antraegeMaTeil, antragFuerTag } from "../../modules/zeitbefund/adapter.js";
import { lnFehltFuerMa } from "../../modules/ln/logic.js";
import { personalbuch } from "../../modules/dokumentation/buecher/verwaltung.js";
import { sammleDokumente } from "../../modules/datencenter/logic.js";
import { kategorienAusDaten, kategorienVerlauf } from "../../modules/lohn/nachweis.js";
import { abwesenheitsTage } from "../../modules/lohn/stundenkontoGutschrift.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const A = "state:antraege";
const uid = (i) => `00000000-0000-4000-8000-0000111197${String(i).padStart(2, "0")}`;
// drole (profiles) → rolle serveur (role_permissions), d'après la migration et le banc l15
const NEUN = [
  ["material", "materialwirtschaft"], ["statistiker", "statistiker"], ["qm", "qualitaetsmanagement"],
  ["kraftstoff", "kraftstoff"], ["fuhrpark", "fuhrpark"], ["lnb", "ln_manager"],
  ["projektmanager", "projektmanager"], ["unterkunft", "unterkunft"], ["fahrgemeinschaft", "fahrgemeinschaft"],
];
const KONTEN = Object.fromEntries([...NEUN.map(([d]) => d), "verwaltung"].map((d, i) => [d, uid(i + 1)]));
const MA = [{ id: "m-1", name: "Dora Probe" }, { id: "m-2", name: "Emil Beispiel" }, { id: "m-3", name: "Frida Muster" }, { id: "m-4", name: "Gustav Fiktiv" }];
const ANTRAEGE = [
  { id: "a-1", name: "Dora Probe", maId: "m-1", typ: "urlaub", art: "Urlaub", von: "2026-11-16", bis: "2026-11-20", status: "genehmigt",
    detail: "Urlaub – Familienfeier in Musterstadt", grund: "privat", erstellt: "2026-11-02T08:00:00Z", ts: "2026-11-02T08:00:00Z", createdAt: "2026-11-02T08:00:00Z", entschiedenVon: "Chefin" },
  { id: "a-2", name: "Emil Beispiel", maId: "m-2", typ: "tausch", art: "Schicht-Tausch", von: "2026-11-18", bis: "2026-11-18", status: "eingereicht",
    detail: "Tausch mit Dora wegen Arzttermin", erstellt: "2026-11-05T09:00:00Z" },
  { id: "a-3", name: "Frida Muster", maId: "m-3", typ: "krank", art: "Krank", von: "2026-11-09", bis: "2026-11-11", status: "genehmigt",
    detail: "Grippe", grund: "Fieber", fileId: "f-au-3", fname: "au.pdf", auVorhanden: true, erstellt: "2026-11-09T06:00:00Z" },
  { id: "a-4", name: "Gustav Fiktiv", maId: "m-4", typ: "urlaub", art: "Urlaub", von: "2026-11-17", bis: "2026-11-19", status: "genehmigt",
    detail: "Umzug", deletedAt: "2026-11-10T12:00:00Z", archiviertGrund: "mitarbeiter_entfernt" },
  { id: "a-5", name: "Dora Probe", maId: "m-1", typ: "urlaub", art: "Unbezahlt frei", von: "2026-12-01", bis: "2026-12-02", status: "eingereicht",
    detail: "Unbezahlt frei – Behördengang", halbtag: false, clientRequestId: "cr-5", erstellt: "2026-11-10T10:00:00Z" },
];
const KURZ = ["art", "bis", "deletedAt", "id", "maId", "name", "status", "typ", "von"];   // deletedAt : 20261111428510
const GANZ_IN_EIN = new Set(["lnb"]);   // schreiben.zeitbefund : 20261111428500
const schalterAus = () => roh("update public.app_config set value = value - 'antraege_daten_nur_ansicht' where key = 'read_from'");
const WEEK = { monday: "2026-11-16", tag: "KW47", baustellen: [] };
const SD = { firma: "Josan Test", schreibrechte: {}, mitarbeiter: MA, baustellen: [] };

const roh = (text, p) => G.reihe(async () => { await G.db.query("select set_config('request.jwt.claims', '', false)"); return (await G.db.query(text, p)).rows; });
const ruhe = async () => { for (let i = 0; i < 12; i++) await new Promise((r) => setTimeout(r, 20)); };
const voll = async () => JSON.parse((await roh("select value from public.app_state where key = $1", [A]))[0].value);
const zuruecksetzen = () => roh("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(ANTRAEGE), A]);
const schalterEin = () => roh(`insert into public.app_config (key, value) values ('read_from', '{"antraege_daten_nur_ansicht": "ein"}')
  on conflict (key) do update set value = public.app_config.value || excluded.value`);
// Les appels qui portent state:antraege (table app_state, RPC app_state_*). Hors champ : la lecture de
// role_permissions par lib/rechte.js (.order().range()), que la porte simulée ne joue pas (400 pour TOUS les
// profils, Verwaltung comprise, interrupteur ou non) — elle n'a rien à voir avec la liste courte.
const fehlerProtokoll = () => G.protokoll.filter((p) => p.status >= 400 && (p.tabelle === "app_state" || /^app_state/.test(p.rpc || "")))
  .map((p) => `${p.rpc || p.tabelle}:${p.status}:${p.fehler}`);

let S, Z, E;
async function liesAls(drole) {
  G.anmelden(KONTEN[drole]);
  S._resetFuerTests && S._resetFuerTests();
  Z._eigenZeileVergessen(); E._eigenEintragVergessen();
  G.protokoll.length = 0;
  return S.sGet(A, null, { frisch: true });
}

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await G.db.exec("set session_replication_role = replica");
  await G.db.exec("delete from public.role_permissions");
  await G.db.query("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await G.db.exec("set session_replication_role = origin");
  for (const [d, id] of Object.entries(KONTEN)) {
    await roh("insert into auth.users (id, email) values ($1, $2)", [id, `${d}@zp1111.test`]);
    await roh("insert into public.profiles (id, email, role, drole, aktiv) values ($1, $2, 'disposition', $3, true)", [id, `${d}@zp1111.test`, d]);
  }
  await roh("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(SD)]);
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [A, JSON.stringify(ANTRAEGE)]);
  await schalterEin();
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  Z = await import("../../lib/kvEigenZeile.js");
  E = await import("../../lib/kvEigenEintrag.js");
  S.setDemo(false);
  await ruhe(); await ruhe();
}, 600000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.schliessen) await G.schliessen(); else if (G.db) await G.db.close(); });

/** Les fonctions réelles des écrans que ces profils ouvrent, sur la liste lue. */
function ecransRendern(drole, liste) {
  const jetzt = new Date("2026-11-18T09:00:00Z");
  const out = {};
  // Plan / Cockpit (App.jsx:7155, 6235) — les absences du Wochenplan
  const abs = buildAbsences(liste);
  out.plan = MA.map((m) => isAbsent(abs, m.name, new Date("2026-11-18T12:00:00")) || null);
  // Coque : pastille Anträge (App.jsx:4314, 4334) et compteur du menu (4554)
  out.badge = liste.filter((a) => siehtAltAntrag(drole, a.typ) && !a.deletedAt && ["eingereicht", "in_pruefung", "rueckfrage"].includes(a.status)).length;
  // Cloche AU (AbwesenheitWaechter, App.jsx:5568) et volet « AU fehlt » d'Abwesenheiten
  out.auMahnungen = auMahnungen(liste, MA, jetzt).meldungen.length;
  out.krankOhneAU = krankOhneAU(liste, jetzt).length;
  // Bilanz (App.jsx:12345 useAbwesenheitsPruefer → deckung.abwesenheitsPruefer)
  const pr = abwesenheitsPruefer({ antraege: liste, freigaben: null, monday: WEEK.monday });
  out.bilanz = typeof pr;
  // Abwesenheiten (AbwesenheitenView : abwesenheitsListe, heuteAbwesend, CSV)
  const al = abwesenheitsListe({ antraege: liste, verf: {}, mitarbeiter: MA, heute: "2026-11-18" });
  out.abwesenheiten = heuteAbwesend(al).length; out.csv = abwesenheitenCsv(al).length > 0;
  // Liste « Anträge » (App.jsx:13531-13541 : antragDetailTeile → detailZumZeigen, antragZiel)
  out.antr = liste.map((a) => { const d = antragDetailTeile(a); return [d.art || "", String(detailZumZeigen(d.text) || ""),
    antragZiel(a.typ).entscheiden.length, antragSpanne(a.von, a.bis)]; });
  // Recherche globale (GlobalSearch, App.jsx:5602 → antragSuchQuellen)
  out.suche = antragSuchQuellen({ antraege: liste, typen: ["urlaub", "krank", "abwesend", "tausch"], oeffnen: () => {} })
    .flatMap((q) => q.lesen().map((a) => [q.felder(a).join("|"), q.zeile(a).titel])).length;
  // Abweichungen / Zeitbefund (App.jsx:2487, 2551)
  out.zeitbefund = zeitbefundAus({ antraege: liste, week: WEEK }).length;
  out.tag = MA.map((m) => !!antragFuerTag(liste, m.name, "2026-11-18"));
  out.maTeil = antraegeMaTeil(liste, { maId: "m-1", name: "Dora Probe" }).length;
  // Überschneidung (Zeiterfassung abwesenheitEintragen, zeitbefund/repository.js:586)
  out.ueberschneidung = !!abwesenheitUeberschneidung(liste, { typ: "urlaub", name: "Dora Probe", von: "2026-11-18", bis: "2026-11-18" });
  // LN (lnb : LnManagementView / ln/logic.js:105)
  out.ln = lnFehltFuerMa({ weeks: [], name: "Dora Probe", heute: jetzt, antraege: liste }).length;
  // Dokumentation (Personalbuch) et Datencenter
  out.buch = typeof personalbuch({ antraege: liste, verwaltung: {}, mitarbeiter: MA }, { spanne: { von: "2026-11-01", bis: "2026-11-30" }, jetzt, mitGesundheit: false });
  out.datencenter = sammleDokumente({ antraege: liste, mitarbeiter: MA }).length;
  // Lohn-Monat (qm lit lohnmonat : App.jsx:16611 kategorienVerlauf) et Statistik (stundenkonto)
  out.lohn = kategorienAusDaten({ monat: "2026-11", ma: MA[0], antraege: liste }).length + kategorienVerlauf({ ma: MA[0], antraege: liste }).length;
  out.tage = abwesenheitsTage({ ma: MA[0], antraege: liste }).length;
  return out;
}

describe("ZÉRO-PREUVE EIN · state:antraege liste courte — les neuf profils sans vue Anträge (avec 428500 + 428510)", { timeout: 120000 }, () => {
  it("⓪ témoin : la Verwaltung (vue Anträge) lit toujours la liste complète", async () => {
    await zuruecksetzen();
    const w = await liesAls("verwaltung");
    expect(w.find((a) => a.id === "a-1").detail).toBe("Urlaub – Familienfeier in Musterstadt");
    expect(fehlerProtokoll()).toEqual([]);
  });

  for (const [drole, rolle] of NEUN) {
    describe(`${drole} (${rolle})`, () => {
      let liste;
      it(GANZ_IN_EIN.has(drole) ? "① lecture sous sa session : EIN = AUS (liste entière), aucune erreur >= 400"
        : "① lecture sous sa session : liste courte (+ deletedAt), aucune erreur >= 400", async () => {
        await zuruecksetzen();
        await schalterAus(); const aus = await liesAls(drole); await schalterEin();
        liste = await liesAls(drole);
        expect(Array.isArray(liste), drole).toBe(true);
        expect(liste.map((a) => a.id)).toEqual(ANTRAEGE.map((a) => a.id));
        // le Krank d'autrui reste masqué « abwesend » (règle santé, inchangée depuis AUS)
        expect(liste.find((a) => a.id === "a-3")).toMatchObject({ typ: "abwesend", status: "genehmigt" });
        expect(JSON.stringify(liste), drole).not.toContain("Grippe");
        // l'archivage se lit, en AUS comme en EIN
        expect(liste.find((a) => a.id === "a-4").deletedAt, drole).toBe("2026-11-10T12:00:00Z");
        if (GANZ_IN_EIN.has(drole)) {
          expect(liste, `${drole} : EIN lit exactement AUS`).toEqual(aus);
          expect(liste.find((a) => a.id === "a-1").detail).toBe(ANTRAEGE[0].detail);
        } else {
          for (const a of liste) for (const k of Object.keys(a)) expect(KURZ, `${drole} ${a.id}.${k}`).toContain(k);
          expect(liste.filter((a) => "deletedAt" in a).map((a) => a.id), drole).toEqual(["a-4"]);
          const t = JSON.stringify(liste);
          for (const geheim of ["Familienfeier", "Arzttermin", "f-au-3", "Behördengang", "mitarbeiter_entfernt"]) expect(t, drole).not.toContain(geheim);
          expect(aus.find((a) => a.id === "a-1").detail, `${drole} : AUS inchangé`).toBe(ANTRAEGE[0].detail);
        }
        expect(fehlerProtokoll(), drole).toEqual([]);
      });

      it("② la liste courte traverse les fonctions réelles de ses écrans sans exception", () => {
        let r;
        expect(() => { r = ecransRendern(drole, liste); }, drole).not.toThrow();
        expect(r.plan.slice(0, 3), drole + " Plan 18.11").toEqual(["Urlaub", null, null]);
        expect(r.antr.length).toBe(ANTRAEGE.length);
        expect(r.auMahnungen, "aucune relance AU fabriquée").toBe(0);
        for (const [art, text] of r.antr) expect(typeof art + typeof text).toBe("stringstring");
      });

      it("③ aucune écriture depuis la version courte n'écrase la liste complète", async () => {
        const vorher = await voll();
        const gesten = [
          ["telle quelle", (l) => l],
          ["absence ajoutée (abwesenheitEintragen)", (l) => [...l, { id: "neu-" + drole, name: "Emil Beispiel", maId: "m-2", typ: "urlaub", von: "2026-12-07", bis: "2026-12-07", status: "genehmigt", quelle: "buero" }]],
          ["statut d'autrui changé", (l) => l.map((a) => (a.id === "a-5" ? { ...a, status: "genehmigt" } : a))],
        ];
        for (const [name, geste] of gesten) {
          await zuruecksetzen();
          const l = await liesAls(drole);
          const err = await S.sSet(A, geste(l)).then(() => null, (x) => x);
          const nachher = await voll();
          for (const alt of vorher) {
            const jetzt = nachher.find((a) => a.id === alt.id);
            expect(jetzt, `${drole} · ${name} · ${alt.id} disparu`).toBeTruthy();
            for (const f of ["detail", "grund", "fileId", "fname", "auVorhanden", "deletedAt", "erstellt", "clientRequestId"]) {
              expect(jetzt[f], `${drole} · ${name} · ${alt.id}.${f} (err=${err && (err.code || err.message)})`).toEqual(alt[f]);
            }
          }
        }
      });

      it("④ une absence ARCHIVÉE (deletedAt) ne revient ni au Plan ni à l'Übersicht (428510)", () => {
        // Avant 428510, la liste courte « !id,name,maId,typ,art,von,bis,status » (spec 20261027040770:359)
        // perdait deletedAt : abwesenheitInKraft (abwesenheit/regeln.js:32) la croyait en vigueur.
        expect(liste.find((a) => a.id === "a-4").deletedAt, drole).toBeTruthy();
        const abs = buildAbsences(liste);
        expect(isAbsent(abs, "Gustav Fiktiv", new Date("2026-11-18T12:00:00")) || null, `${drole} : a-4 archivée le 10.11`).toBeNull();
        const ue = abwesenheitsListe({ antraege: liste, verf: {}, mitarbeiter: MA, heute: "2026-11-18" });
        const zeilen = Object.values(ue).filter(Array.isArray).flat();
        expect(zeilen.some((z) => z && z.name === "Dora Probe"), `${drole} : l'Übersicht se remplit`).toBe(true);
        expect(zeilen.some((z) => z && z.name === "Gustav Fiktiv"), `${drole} : Abwesenheiten-Übersicht`).toBe(false);
        expect(heuteAbwesend(ue).some((z) => z && z.name === "Gustav Fiktiv"), `${drole} : heute abwesend`).toBe(false);
      });
    });
  }

  it("⑤ seul lnb ouvre une porte d'écriture de state:antraege à l'écran (Zeiterfassung, domaine « zeitbefund ») ; les huit autres non", () => {
    // Zeiterfassung.jsx:161 darf = rechteDienst.darf("zeitbefund") → bouton « Abwesenheit über einen Zeitraum » (l.1052).
    const mit = NEUN.map(([d]) => d).filter((d) => darfSchreiben("zeitbefund", d, null));
    expect(mit).toEqual(["lnb"]);
    // Antraege-Liste / AuFehlt : rien à décider ni à nachreichen pour ces profils
    for (const [d] of NEUN) expect(["urlaub", "krank", "sonstige"].some((t) => kannBearbeiten(d, t)), d).toBe(false);
  });

  it("⑥ lnb, LN-Management → Zeiterfassung « Abwesenheit über einen Zeitraum » : passe en AUS ET en EIN (428500)", async () => {
    // Code client réel : zeitbefund/repository.js:550 abwesenheitEintragen (sGet → +1 entrée → sSet de la liste).
    const ZR = (await import("../../modules/zeitbefund/repository.js")).zeitbefundRepository;
    const geste = (ruf) => ZR.abwesenheitEintragen({ person: { name: "Emil Beispiel" }, maId: "m-2", art: "Urlaub",
      von: "2026-12-07", bis: "2026-12-08", akteur: "Lena Netz", rolle: "lnb", kanal: "lnb", clientRequestId: ruf })
      .then((x) => ({ ok: !!(x && x.id) }), (x) => ({ ok: false, code: x && (x.code || x.message) }));
    await schalterAus();
    await zuruecksetzen(); await liesAls("lnb");
    const aus = await geste("cr-zp-aus");
    expect(aus, "AUS : le geste passe aujourd'hui").toEqual({ ok: true });
    expect((await voll()).length).toBe(ANTRAEGE.length + 1);
    await schalterEin();
    await zuruecksetzen(); await liesAls("lnb");
    const ein = await geste("cr-zp-ein");
    const nachher = await voll();
    expect(ein, "EIN : le même geste passe (avant 428500 : 42501)").toEqual({ ok: true });
    expect(nachher.length).toBe(ANTRAEGE.length + 1);
    const neu = nachher.find((a) => a.clientRequestId === "cr-zp-ein");
    expect(neu).toMatchObject({ name: "Emil Beispiel", maId: "m-2", typ: "urlaub", von: "2026-12-07", bis: "2026-12-08", quelle: "buero", herkunft: "zeiterfassung" });
    // rien n'est écrasé
    for (const alt of ANTRAEGE) expect(nachher.find((a) => a.id === alt.id), alt.id).toEqual(alt);
  });

  it("⑦ un profil à écriture sur state:antraege mais sans liste entière (unterkunft) : statut changé depuis la liste courte — deletedAt et le caché restent", async () => {
    await schalterEin(); await zuruecksetzen();
    const l = await liesAls("unterkunft");
    expect(await S.sSet(A, l.map((a) => (a.id === "a-5" ? { ...a, status: "genehmigt" } : a))).then(() => null, (x) => x)).toBeNull();
    const nachher = await voll();
    expect(nachher.find((a) => a.id === "a-5")).toEqual({ ...ANTRAEGE[4], status: "genehmigt" });
    for (const alt of ANTRAEGE.filter((a) => a.id !== "a-5")) expect(nachher.find((a) => a.id === alt.id), alt.id).toEqual(alt);
  });
});
