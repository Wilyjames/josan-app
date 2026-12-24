// 12.1 l. 893 « Hébergement annulé : coûts résiduels identifiés » · K-CONCEPT-FIN-C lot 11 — clé concept:v2_unterkunft_storno_1220.
// Décision du Chef (20.12, 21:22Z) : les frais restants s'affichent SEULEMENT s'ils ont été saisis à la main ; sinon « Preis nicht festgelegt ».
// Montants, maisons et motifs de ce banc : INVENTÉS.
import { describe, it, expect, afterEach, beforeEach } from "vitest";
import fs from "node:fs";
import { echtStand } from "../../anschluss/__tests__/_echtWelt.js";
import { alsProfil } from "../../anschluss/__tests__/_rechte.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { v2MeineSignale } from "../../anschluss/signaleTor.js";
import { v2ZusatzMelden, _zusatzLeeren } from "../../anschluss/zusatz.js";
import {
  V2_UNTERKUNFT_STORNO, unterkunftStornoAn, stornoZeilen, restIndex, stornoLesen, stornoAnstossen, stornoZeilenFuer, stornoLeserSetzen,
  euroText, PREIS_NICHT_FESTGELEGT, VERTRAEGE_SCHLUESSEL, REST_RPC, _stornoLeeren, _stornoLeser,
} from "../unterkunftStorno1220.js";
import { stornoRestLesen } from "../../anschluss/unterkunftStornoTor1220.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";

const min = (iso) => Math.floor(Date.parse(iso) / 60000);
const DI_MITTAG = min("2026-12-15T11:00:00Z");       // heute (Berlin) = 2026-12-15
const AN = () => schalterLeserSetzen(() => ({ [V2_UNTERKUNFT_STORNO]: "an" }));
const AUS = () => schalterLeserSetzen(() => ({}));

const VERTRAEGE = [
  { id: "uv-1", unterkunftId: "Haus Testname", von: "2027-01-14", bis: "2027-01-20", status: "Storniert", storniertAm: "2026-12-10", storniertGrund: "Grund-Erfunden" },
  { id: "uv-2", unterkunftId: "Haus Testname", von: "2026-12-20", bis: "", status: "Storniert", storniertAm: "2026-12-11", storniertGrund: "Grund-Erfunden" },
  { id: "uv-3", unterkunftId: "Haus Testname", von: "2026-12-01", bis: "2026-12-10", status: "Storniert", storniertAm: "2026-11-20" },   // fini : ignoré
  { id: "uv-4", unterkunftId: "Haus Testname", von: "2027-02-01", bis: "2027-02-05", status: "Aktiv" },                                   // non annulé : ignoré
];
const REST = [{ vertrag_id: "uv-1", betrag_cent: 9000, erfasst_am: "2026-12-12" }, { vertrag_id: "uv-9", betrag_cent: 5000, erfasst_am: "2026-12-12" }];
const lesenFalsch = (calls) => async (k, d) => { calls.push(k); return k === VERTRAEGE_SCHLUESSEL ? { vertraege: VERTRAEGE } : d; };
const sbFalsch = (calls, antwort = { data: REST, error: null }) => () => ({ rpc: async (n) => { calls.push(n); return antwort; } });
const basis = (extra = {}) => ({ an: () => true, stand: () => echtStand(), jetzt: () => DI_MITTAG, zustaende: () => false, ...extra });

beforeEach(() => { _stornoLeeren(); _zusatzLeeren(); });
afterEach(() => { schalterLeserSetzen(null); _stornoLeeren(); _zusatzLeeren(); });

describe("clé", () => {
  it("absente ou ≠ « an » → AUS ; carte passée lue telle quelle", () => {
    schalterLeserSetzen(null); expect(unterkunftStornoAn()).toBe(false);
    schalterLeserSetzen(() => ({ [V2_UNTERKUNFT_STORNO]: "aus" })); expect(unterkunftStornoAn()).toBe(false);
    AN(); expect(unterkunftStornoAn()).toBe(true);
    expect(unterkunftStornoAn({ [V2_UNTERKUNFT_STORNO]: "an" })).toBe(true);
    expect(unterkunftStornoAn({})).toBe(false);
  });
});

describe("AUS = octet, rien lu, rien gardé", () => {
  it("zusatz.js : clé AUS → aucune porte gardée ; AN → la porte de l'hôte est gardée (aucune lecture de plus)", async () => {
    alsProfil("unterkunft");
    const calls = [];
    AUS();
    await v2ZusatzMelden(lesenFalsch(calls), { an: () => true, jetzt: () => 0 });
    expect(_stornoLeser()).toBe(null);
    const ohneStorno = [...calls];
    expect(ohneStorno).not.toContain(VERTRAEGE_SCHLUESSEL);
    _zusatzLeeren(); calls.length = 0;
    AN();
    const l = lesenFalsch(calls);
    await v2ZusatzMelden(l, { an: () => true, jetzt: () => 0 });
    expect(_stornoLeser()).toBe(l);
    expect(calls).toEqual(ohneStorno);                       // le relais lit exactement les mêmes clés : rien de calculé ni lu en plus
  });
  it("signaleTor : clé AUS → même objet sérialisé que sans données d'annulation, aucune lecture, pour chaque profil", async () => {
    for (const p of ["unterkunft", "verwaltung", "einsatzleiter"]) {
      alsProfil(p);
      _stornoLeeren();
      AUS();
      const sansDonnees = JSON.stringify(v2MeineSignale(p, basis()));
      const calls = [];
      stornoLeserSetzen(lesenFalsch(calls), { an: () => true });   // données prêtes : AUS ne doit pas les lire
      const aus = v2MeineSignale(p, basis());
      expect(JSON.stringify(aus)).toBe(sansDonnees);
      expect(calls).toEqual([]);
      expect(aus.some((z) => String(z.typ).startsWith("v2:unterkunft_storno"))).toBe(false);
    }
  });
  it("stornoZeilenFuer : clé AUS → [] sans lancer de lecture", () => {
    let n = 0;
    AUS();
    expect(stornoZeilenFuer("unterkunft", { heute: "2026-12-15", anstossen: () => { n += 1; } })).toEqual([]);
    expect(n).toBe(0);
  });
});

describe("AN · lignes", () => {
  it("frais saisis → montant + date de saisie ; rien de saisi → « Preis nicht festgelegt » ; fini et non annulé ignorés", () => {
    const z = stornoZeilen(VERTRAEGE, restIndex(REST), "2026-12-15");
    expect(z.map((x) => x.typ)).toEqual(["v2:unterkunft_storno:uv-2", "v2:unterkunft_storno:uv-1"]);   // ordre : début croissant
    expect(z[1]).toEqual({ typ: "v2:unterkunft_storno:uv-1", signalName: "Unterkunft storniert · Restkosten", kanal: "still", ablauf: null, v2: true,
      funktion: "ohne Ton · eine Unterkunft · 14.01.2027 – 20.01.2027 · storniert am 10.12.2026 · Restkosten: 90,00 € (vom Büro erfasst am 12.12.2026)" });
    expect(z[0].funktion).toBe(`ohne Ton · eine Unterkunft · 20.12.2026 – offen · storniert am 11.12.2026 · Restkosten: ${PREIS_NICHT_FESTGELEGT}`);
  });
  it("sans migration (frais non lus) → « Preis nicht festgelegt » partout, jamais 0", () => {
    const z = stornoZeilen(VERTRAEGE, null, "2026-12-15");
    expect(z.length).toBe(2);
    for (const x of z) { expect(x.funktion.endsWith(`Restkosten: ${PREIS_NICHT_FESTGELEGT}`)).toBe(true); expect(x.funktion).not.toMatch(/0,00/); }
  });
  it("un 0 saisi à la main est un montant saisi (0,00 €) ; une ligne invalide est ignorée, jamais devinée", () => {
    const m = restIndex([{ vertrag_id: "uv-1", betrag_cent: 0, erfasst_am: "2026-12-12" }, { vertrag_id: "uv-2", betrag_cent: -5 }, { vertrag_id: "uv-2", betrag_cent: 12.5 }, null, { betrag_cent: 3 }]);
    expect([...m.keys()]).toEqual(["uv-1"]);
    const z = stornoZeilen(VERTRAEGE, m, "2026-12-15");
    expect(z[1].funktion).toMatch(/Restkosten: 0,00 € \(vom Büro erfasst am 12\.12\.2026\)$/);
    expect(z[0].funktion).toMatch(/Preis nicht festgelegt$/);
  });
  it("dernier jour de la période = aujourd'hui : encore affiché ; la veille : non", () => {
    expect(stornoZeilen(VERTRAEGE, null, "2027-01-20").map((x) => x.typ)).toEqual(["v2:unterkunft_storno:uv-1"]);
    expect(stornoZeilen(VERTRAEGE, null, "2027-01-21")).toEqual([]);
  });
  it("contrats non lus ou date absente → aucune ligne affirmée", () => {
    expect(stornoZeilen(null, restIndex(REST), "2026-12-15")).toEqual([]);
    expect(stornoZeilen(VERTRAEGE, restIndex(REST), "")).toEqual([]);
  });
  it("écran : ni nom de maison, ni motif, ni id de maison", () => {
    const t = JSON.stringify(stornoZeilen(VERTRAEGE, restIndex(REST), "2026-12-15").map((x) => [x.signalName, x.funktion]));
    expect(t).not.toMatch(/Testname|Grund-Erfunden|Haus/);
  });
  it("euroText : format allemand", () => {
    expect(euroText(123450)).toBe("1.234,50 €");
    expect(euroText(5)).toBe("0,05 €");
  });
});

describe("AN · lecture au montage seulement", () => {
  it("stornoLesen : contrats par la porte, frais par la RPC ; RPC absente ou en erreur → frais non lus (null)", async () => {
    const c = [], r = [];
    const s = await stornoLesen({ lesen: lesenFalsch(c), rest: () => stornoRestLesen({ client: sbFalsch(r) }) });
    expect(c).toEqual([VERTRAEGE_SCHLUESSEL]); expect(r).toEqual([REST_RPC]);
    expect(s.vertraege).toBe(VERTRAEGE); expect(s.rest.get("uv-1")).toEqual({ cent: 9000, am: "2026-12-12" });
    expect((await stornoLesen({ lesen: lesenFalsch([]), rest: () => stornoRestLesen({ client: sbFalsch([], { data: null, error: { code: "PGRST202" } }) }) })).rest).toBe(null);
    expect((await stornoLesen({ lesen: lesenFalsch([]), rest: () => stornoRestLesen({ client: () => null }) })).rest).toBe(null);
    expect((await stornoLesen({ lesen: lesenFalsch([]), rest: () => stornoRestLesen({ client: () => ({ rpc: async () => { throw new Error("x"); } }) }) })).rest).toBe(null);
    expect((await stornoLesen({ lesen: null, rest: () => stornoRestLesen({ client: () => null }) })).vertraege).toBe(null);
  });
  it("profil non destinataire (ou MA) : rien lu, rien rendu", () => {
    let n = 0;
    AN();
    for (const p of ["einsatzleiter", "chefin", "mitarbeiter", ""]) expect(stornoZeilenFuer(p, { heute: "2026-12-15", anstossen: () => { n += 1; } })).toEqual([]);
    expect(n).toBe(0);
  });
  it("1re ouverture : la lecture part, puis les lignes ; au plus une lecture par 5 min", async () => {
    AN();
    const c = [], r = [];
    const lesen = () => stornoLesen({ lesen: lesenFalsch(c), rest: () => stornoRestLesen({ client: sbFalsch(r) }) });
    const anstossen = ({ jetzt }) => stornoAnstossen({ jetzt, lesen });
    expect(stornoZeilenFuer("unterkunft", { heute: "2026-12-15", jetzt: 1000, anstossen })).toEqual([]);
    await stornoAnstossen({ jetzt: 1000, lesen });   // la même promesse (en cours) ou rien
    await new Promise((res) => setTimeout(res, 0));
    const z = stornoZeilenFuer("verwaltung", { heute: "2026-12-15", jetzt: 2000, anstossen });
    expect(z.map((x) => x.typ)).toEqual(["v2:unterkunft_storno:uv-2", "v2:unterkunft_storno:uv-1"]);
    expect(c.length).toBe(1);
    stornoZeilenFuer("unterkunft", { heute: "2026-12-15", jetzt: 1000 + 5 * 60 * 1000 - 1, anstossen });
    expect(c.length).toBe(1);
    stornoZeilenFuer("unterkunft", { heute: "2026-12-15", jetzt: 1000 + 5 * 60 * 1000, anstossen });
    await new Promise((res) => setTimeout(res, 0)); await new Promise((res) => setTimeout(res, 0));
    expect(c.length).toBe(2);
  });
  it("signaleTor (porte réelle) : AN = les lignes d'hier + les lignes d'annulation à la fin, rien d'autre ne change", async () => {
    alsProfil("unterkunft");
    AUS();
    const hier = v2MeineSignale("unterkunft", basis());
    AN();
    stornoLeserSetzen(lesenFalsch([]));
    v2MeineSignale("unterkunft", basis());                     // 1re ouverture : lance la lecture
    await new Promise((res) => setTimeout(res, 0)); await new Promise((res) => setTimeout(res, 0));
    const an = v2MeineSignale("unterkunft", basis());
    expect(JSON.stringify(an.slice(0, hier.length))).toBe(JSON.stringify(hier));
    expect(an.slice(hier.length).map((x) => x.funktion)).toEqual([
      `ohne Ton · eine Unterkunft · 20.12.2026 – offen · storniert am 11.12.2026 · Restkosten: ${PREIS_NICHT_FESTGELEGT}`,   // pas de client Supabase déposé : frais non lus
      `ohne Ton · eine Unterkunft · 14.01.2027 – 20.01.2027 · storniert am 10.12.2026 · Restkosten: ${PREIS_NICHT_FESTGELEGT}`,
    ]);
  });
});

describe("pureté : le noyau anschluss n'atteint pas kern/appTor (banc vertretung-porte-1219 ①)", () => {
  it("unterkunftStorno1220.js et zusatz.js : aucun client de base atteint, rien d'interdit ; seule la porte unterkunftStornoTor1220.js lit", () => {
    for (const f of ["../unterkunftStorno1220.js", "../../anschluss/zusatz.js"]) {
      const r = reinheit(new URL(f, import.meta.url).pathname);
      expect(r.dateien.some((d) => /kern\/appTor\.js$/.test(d)), f).toBe(false);
      expect(r.lohn, f).toEqual([]);
    }
    expect(reinheit(new URL("../unterkunftStorno1220.js", import.meta.url).pathname).verboten).toEqual([]);
  });
});

describe("garde-fous du lot", () => {
  const src = fs.readFileSync(new URL("../unterkunftStorno1220.js", import.meta.url), "utf8");
  it("aucun calcul de montant, aucun repli sur le prix de l'offre, aucun lookbehind, aucune écriture", () => {
    expect(src).not.toMatch(/stornoEuro|kosten_monat|\(\?<[=!]/);
    expect(src).not.toMatch(/\.insert\(|\.update\(|\.upsert\(|\.delete\(|sSet|_setzen/);
  });
  it("plan.js : exactement une ligne pour la clé ; la fiche cite la décision du Chef", () => {
    const plan = fs.readFileSync(new URL("../../pilot/plan.js", import.meta.url), "utf8");
    expect(plan.split("\n").filter((l) => l.includes(`"${V2_UNTERKUNFT_STORNO}"`)).length).toBe(1);
    const fiche = fs.readFileSync(new URL("../../../../../docs/schalter/concept-v2-unterkunft-storno-1220.md", import.meta.url), "utf8");
    expect(fiche).toMatch(/Décision du Chef \(20\.12\.2026, 21:22Z/);
    expect(fiche).toMatch(/\*\*Profil\*\* :/);
    expect(fiche).toMatch(/Empfehlung: an/);
  });
});

describe("besoin SQL (banc statique : pas de PGlite, ordre n°46)", () => {
  const d = new URL("../../../../../docs/plan-1217/compte3/besoins/", import.meta.url);
  const hin = fs.readFileSync(new URL("concept_v2_unterkunft_storno_1220.sql", d), "utf8");
  const rueck = fs.readFileSync(new URL("concept_v2_unterkunft_storno_1220.inverse.sql", d), "utf8");
  const code = (s) => s.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
  it("aller : table neuve sous RLS sans politique, 3 fonctions derrière la clé et les droits, montant ≥ 0, auteur posé par le serveur", () => {
    const c = code(hin);
    expect(c).toMatch(/create table if not exists public\.v2_unterkunft_storno_rest \(/);
    expect(c).toMatch(/betrag_cent\s+integer not null check \(betrag_cent >= 0/);
    expect(c).toMatch(/enable row level security/);
    expect(c).not.toMatch(/create policy/i);
    expect(c).toMatch(/revoke all on table public\.v2_unterkunft_storno_rest from public, anon, authenticated/);
    for (const f of ["v2_unterkunft_storno_rest_an()", "v2_unterkunft_storno_rest_lesen()", "v2_unterkunft_storno_rest_setzen(p_vertrag_id text, p_betrag_cent integer)"])
      expect(c).toContain(`create or replace function public.${f}`);
    expect((c.match(/security definer set search_path = ''/g) || []).length).toBe(3);
    expect((c.match(/errcode = '55000'/g) || []).length).toBe(2);
    expect(c).toMatch(/hat_recht\('ansicht\.unterkunft'\)/);
    expect(c).toMatch(/hat_recht\('schreiben\.unterkunft'\)/);
    expect(c).toMatch(/auth\.uid\(\)/);
    expect(c).toMatch(/'concept:v2_unterkunft_storno_1220'/);
    expect(c).not.toMatch(/lohn|abwesen|grund/i);
    expect(c).not.toMatch(/\b(alter|drop) (table|function) (if exists )?public\.(?!v2_unterkunft_storno_rest)/);
  });
  it("inverse : retire exactement ce que l'aller crée, et rien d'autre", () => {
    const crees = [...code(hin).matchAll(/create (?:table if not exists|or replace function) public\.([a-z0-9_]+)/g)].map((m) => m[1]).sort();
    const retires = [...code(rueck).matchAll(/drop (?:table|function) if exists public\.([a-z0-9_]+)/g)].map((m) => m[1]).sort();
    expect(retires).toEqual(crees);
    expect(code(rueck).split("\n").filter((l) => l.trim()).every((l) => /^drop (table|function) if exists public\.v2_unterkunft_storno_rest/.test(l))).toBe(true);
  });
  it("supabase/ : le seul fichier du lot, au texte écrit depuis « create table »", () => {
    expect(fs.existsSync(new URL("../../../../../supabase/migrations/", import.meta.url))).toBe(true);
    const neu = fs.readdirSync(new URL("../../../../../supabase/migrations/", import.meta.url)).filter((n) => /unterkunft_storno/.test(n));
    // en production depuis, rangé dans supabase/ le 24.12.2026 (20261223635000 ajoute seulement la classe de la table)
    expect(neu).toEqual(["20261223635000_unterkunft_storno_rest_1223.sql"]);
    const abgelegt = fs.readFileSync(new URL("../../../../../supabase/migrations/20261223635000_unterkunft_storno_rest_1223.sql", import.meta.url), "utf8");
    expect(abgelegt).toContain(hin.slice(hin.indexOf("create table if not exists")).trim());
  });
});
