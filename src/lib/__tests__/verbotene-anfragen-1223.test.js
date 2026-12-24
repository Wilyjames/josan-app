// ============================================================
//  23.12.2026 — SIX DEMANDES QUE LE SERVEUR REFUSE NE PARTENT PLUS (relevées en staging) : admin-accounts « list », verbandbuch_lesen,
//  planspiel_tagesberichte_kurz_1223, lohnkosten_je_baustelle, ma_status_lesen, bautagebuch_liste.
//  Cause : « alles lesen » déclare la personne « chefin » au moteur du Planspiel ; la règle disait donc oui, et la réserve d'ouverture partait sans regarder.
//  Un banc par demande : sans le droit → rien ne part, un refus et jamais une liste vide ; avec le droit → elle part ; la personne qui LIT comme la direction
//  reste elle-même ; la suppléance du jour garde son droit ; clé AUS → hier. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
const rufe = [];
let antwort = () => ({ data: [], error: null });
const rpc = (n, a) => { rufe.push(n); return Promise.resolve(antwort(n, a)); };
const invoke = (n, a) => { rufe.push(n); return Promise.resolve(antwort(n, a)); };
vi.mock("../../supabase.js", () => ({ supabase: { rpc: (...a) => rpc(...a), functions: { invoke: (...a) => invoke(...a) } } }));
import { _refusVorabSetzen, vorabOffen } from "../refusVorab1218.js";
import { kontenListeRufen } from "../kontenListe1223.js";
import { kontenLeseHinweis } from "../../modules/diagnose/sammler.js";
import { arbeitsunfallRepository } from "../../modules/arbeitsunfall/repository.js";
import { bautagebuchRepository } from "../../modules/bautagebuch/repository.js";
import { statusLesen } from "../../modules/antraege/checkinStatus.js";
import { lohnkostenLaden } from "../../modules/statistik/lohnkosten.js";
import { teil as anschluss } from "../../modules/planspielFassung/direkt/teile/anschluss.js";
import { leseAkteur } from "../../modules/planspielFassung/direkt/lesesicht.js";
import { nurMitRecht, RECHT } from "../../modules/planspielFassung/direkt/arbeiter/vorratTor.js";
import { RUFE } from "../../modules/planspielFassung/direkt/arbeiter/vorrat.gen.js";
import { setVerlaufAkteur, verlaufAkteur } from "../verlauf.js";
import { supabase } from "../../supabase.js";
import { selbstPorten } from "../../modules/zwillingRegler/selbst/selbst.js";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { automatikRepository } from "../../modules/tagesbericht/netzVorschlaege.js";
import { gruppenServer } from "../../modules/chat/gruppen.js";

const RECHTE = { "sonder.vollzugriff": ["chefin", "master"], "sonder.mitarbeiter_einladen": ["chefin", "master", "verwaltung"], "ansicht.diagnose": ["master", "qm"], "lesen.verbandbuch": ["chefin", "master", "verwaltung"],
  "baustellen.write": ["chefin", "master", "einsatzleiter"], "schreiben.plan": ["chefin", "master", "einsatzleiter"], "personalkosten.select": ["chefin", "master", "statistiker"], "lohn.select": ["chefin", "master", "lohn"] };
const KARTE = { "ma:arbeitsunfall": "an", "doku:bautagebuch": "an" };
const person = (drole) => ({ name: "Ada Muster", drole, droles: [drole], email: `${drole}@example.invalid` });
/** La personne telle que le moteur du Planspiel la déclare quand « alles lesen » est allumé : elle passe par verlauf.js, comme au Worker. */
const liestAlles = (drole) => { setVerlaufAkteur(leseAkteur(person(drole), drole, { an: (k) => k === "planspiel:alles_lesen_1223", rollen: () => null })); return verlaufAkteur(); };
const welt = (akteur, o = {}) => _refusVorabSetzen({ an: () => true, geladen: () => true, rollen: (r) => RECHTE[r] || null, karte: () => KARTE, akteur: () => akteur, buero: () => true, schlafen: async () => {}, ...o });
const ergebnis = async (f) => { try { return { ok: await f() }; } catch (e) { return { fehler: String(e.code || e.message) }; } };
const teilRuf = (q) => async () => { const K = { werte: new Map(), einmal: (_n, f) => f(), sb: supabase, profil: "chefin", heute: "2026-03-04", montag: "2026-03-02", IQ: { weeks: [], mitarbeiter: [] } }; const r = await anschluss.rechne(K); return (r.ANSCHLUSS.luecken || []).filter((l) => l.was === q); };
afterEach(() => { _refusVorabSetzen(null); setVerlaufAkteur(null); rufe.length = 0; antwort = () => ({ data: [], error: null }); });

// [demande, sans le droit, avec le droit, la lecture de l'app, ce que l'appelant reçoit à la place]
const FAELLE = [
  ["admin-accounts", "einsatzleiter", "verwaltung", () => kontenListeRufen(supabase), (r) => { expect(r.ok.data).toBeNull(); expect(r.ok.error.code).toBe("42501"); expect(kontenLeseHinweis(r.ok.error)).toContain("Keine Berechtigung"); }],
  ["verbandbuch_lesen", "teamleiter", "verwaltung", () => arbeitsunfallRepository.verbandbuch(), (r) => expect(r).toEqual({ fehler: "42501" })],
  ["planspiel_tagesberichte_kurz_1223", "einsatzleiter", "chefin", teilRuf("Tagesberichte"), null],
  ["lohnkosten_je_baustelle", "einsatzleiter", "statistiker", () => lohnkostenLaden(["2026-02", "2026-03"], { an: true }), (r) => expect(r.fehler).toMatch(/^lohnkosten_je_baustelle: Keine Berechtigung/)],
  ["ma_status_lesen", "qm", "einsatzleiter", () => statusLesen("2026-03-02"), (r) => expect(r).toEqual({ ok: null })],
  ["bautagebuch_liste", "qm", "einsatzleiter", () => bautagebuchRepository.liste("2026-03-01", "2026-03-04"), (r) => expect(r).toEqual({ fehler: "42501" })],
];
// 24.12.2026, relevé profil par profil sur c4/h98-essai-1224 : deux de plus, hors réserve d'ouverture
const OEFFNEN = FAELLE.length;
FAELLE.push(
  ["netz_automatik_heute", "qm", "chefin", () => automatikRepository.heute(), (r) => expect(r.ok.code).toBe("42501")],
  ["team_unterweisung_offen_buero", "teamleiter", "einsatzleiter", () => gruppenServer.unterweisungOffenBuero(), (r) => expect(r).toEqual({ fehler: "42501" })],
);
const zahl = (name) => rufe.filter((n) => n === name).length;
describe.each(FAELLE)("%s", (name, ohne, mit, lesen, statt) => {
  it("ohne das Recht geht nichts hinaus, und es kommt ein Nein, keine leere Liste", async () => { welt(person(ohne)); const r = await ergebnis(lesen); expect(zahl(name)).toBe(0); if (statt) statt(r); });
  it("wer im Planspiel alles liest, bleibt dafür die Person", async () => { const a = liestAlles(ohne); expect(a.drole).toBe("chefin"); welt(a); const r = await ergebnis(lesen); expect(zahl(name)).toBe(0); if (statt) statt(r); });
  it("mit dem Recht geht sie hinaus, auch beim Alles-Lesen", async () => {
    welt(person(mit)); await ergebnis(lesen); expect(zahl(name)).toBeGreaterThan(0); const n = zahl(name); rufe.length = 0;
    welt(liestAlles(mit)); await ergebnis(lesen); expect(zahl(name)).toBe(n);
  });
  it("Vertretung heute: das geliehene Recht zählt", async () => {
    const o = { karte: () => ({ ...KARTE, "fix:vertretung_recht_1217": "an" }), vertretung: async () => [mit] }; welt(person(ohne), o);
    if (name !== "lohnkosten_je_baustelle") { await ergebnis(lesen); expect(zahl(name)).toBeGreaterThan(0); rufe.length = 0; }
    welt(liestAlles(ohne), o); await ergebnis(lesen); expect(zahl(name)).toBeGreaterThan(0);
  });
  it("Rechte noch nicht gelesen oder Schalter aus: der Server urteilt, wie gestern", async () => {
    welt(person(ohne), { rollen: () => null }); await ergebnis(lesen); expect(zahl(name)).toBeGreaterThan(0); rufe.length = 0;
    welt(person(ohne), { an: () => false }); await ergebnis(lesen); expect(zahl(name)).toBeGreaterThan(0);
  });
  if (RECHT[name]) it("der Vorrat beim Öffnen", () => {
    const l = [...RUFE, ["POST", `/rest/v1/rpc/${name}`, "{}", ""]], da = (leitung) => nurMitRecht(l, leitung).filter(([, p]) => p.endsWith("/" + name)).length, alle = l.filter(([, p]) => p.endsWith("/" + name)).length;
    welt(liestAlles(ohne)); expect(da(false)).toBe(0); welt(liestAlles(mit)); expect(da(false)).toBe(alle); welt(person("chefin")); expect(nurMitRecht(l, true)).toEqual(l);
    welt(null); expect(da(false)).toBe(0); expect(da(true)).toBe(alle);   // Rechte noch nicht da: die Leitung fragt, die anderen fragen später selbst
    welt(liestAlles(ohne), { an: () => false }); expect(da(false)).toBe(alle);
  });
});
describe("« alles lesen » gibt der Person kein Recht mehr", () => {
  const PROFILE = ["teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker", "projektmanager", "lohn", "kraftstoff", "fuhrpark", "verwaltung", "material", "lnb", "qm"];
  it("je Profil und je Anfrage: dasselbe Urteil wie ohne Alles-Lesen", () => {
    for (const p of PROFILE) for (const [name, regel] of Object.entries(RECHT)) { welt(person(p)); const allein = vorabOffen(regel, null); welt(liestAlles(p)); expect(vorabOffen(regel, null), `${p} ${name}`).toBe(allein); }
  });
  it("die Person kommt nur vom Motor des Planspiels: der Akteur der App trägt kein « selbst »", () => {
    setVerlaufAkteur(person("lohn")); expect(verlaufAkteur()).not.toHaveProperty("selbst"); expect(leseAkteur(person("lohn"), "lohn", { an: () => false })).not.toHaveProperty("selbst");
  });
});
it("Selbstständigkeit: die Zahl von heute fragt nur die Leitung ; ein anderer bekommt ein Nein, keine 0", async () => {
  schalterLeserSetzen(() => ({ "hotfix:lesbar_1215": "an", "hotfix:automatik_alle_1216": "an" }));
  try {
    const da = [], T = selbstPorten(async (n) => { da.push(n); return {}; }); welt(liestAlles("qm")); expect(await T.heute()).toEqual({ fehler: true, code: "42501" }); expect(da).toEqual([]);
    welt(person("chefin")); expect(await T.heute()).toEqual({ alle: {} }); expect(da.sort()).toEqual(["netz_automatik_heute", "zwilling_automatik_alle_heute"]);
  } finally { schalterLeserSetzen(null); }
});
describe("die Regeln sind die des Servers", () => {
  const sql = (f, fn) => fs.readFileSync(`supabase/migrations/${f}`, "utf8").split(`function public.${fn}(`)[1].split(/\$\$;|\$f\$;|\$function\$;/)[0];
  it("wörtlich", () => {
    expect(Object.keys(RECHT).sort()).toEqual(FAELLE.slice(0, OEFFNEN).map((f) => f[0]).sort());
    expect(sql("20261108208100_ma_checkin_status.sql", "ma_status_lesen")).toContain("hat_recht('schreiben.plan')");
    expect(sql("20261223154000_planspiel_tagesberichte_kurz_1223.sql", "planspiel_tagesberichte_kurz_1223")).toContain("tagesbericht_konto() <> 'leitung'");
    expect(sql("20261213730800_team_unterweisung_offen_buero.sql", "team_unterweisung_offen_buero")).toContain("hat_recht('schreiben.plan')");
    expect(sql("20261214120100_autopilot_netz.sql", "netz_automatik_heute")).toContain("tagesbericht_ablauf_konto() is distinct from 'leitung'");
    const l = sql("20261113433299_t41_st12_lohnkosten_je_baustelle.sql", "lohnkosten_je_baustelle"); expect(l).toContain("personalkosten.select"); expect(l).toContain("lohn.select");
    const k = fs.readFileSync("supabase/functions/admin-accounts/index.ts", "utf8"); for (const r of ["sonder.vollzugriff", "sonder.mitarbeiter_einladen", "ansicht.diagnose"]) expect(k).toContain(`rechtFuer("${r}"`);
  });
  it("« alles lesen » öffnet keine dieser sechs am Server", () => {
    const offen = ["20261223149100_planspiel_alles_lesen_1_1223.sql", "20261223156000_planspiel_alles_lesen_felder_1223.sql", "20261223659100_planspiel_alles_lesen_schluessel_1223.sql"].map((f) => fs.readFileSync(`supabase/migrations/${f}`, "utf8")).join("\n").replace(/^\s*--.*$/gm, "");
    for (const [n] of FAELLE) expect(offen).not.toContain(`'${n}'`);
  });
  it("keine Datei der App fragt die Kontenliste an der Regel vorbei", () => {
    const alle = []; const geh = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = `${d}/${e.name}`; if (e.isDirectory()) { if (e.name !== "__tests__") geh(p); } else if (/\.jsx?$/.test(p) && !p.endsWith("planspiel.gen.js") && /invoke\("admin-accounts", \{ ?body: ?\{ ?action: "list"/.test(fs.readFileSync(p, "utf8"))) alle.push(p); } }; geh("src");
    expect(alle.sort()).toEqual(["src/lib/kontenListe1223.js", "src/modules/diagnose/components/DiagnoseView.jsx"]);   // System-Health : seulement ouvert à qui porte « ansicht.diagnose », l’un des trois droits
  });
});
