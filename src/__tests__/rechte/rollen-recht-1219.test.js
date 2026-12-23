// ============================================================
//  DROITS PAR NOM DE RÔLE (fenêtre V2-RECETTE, plan 1217, 19.12.2026) — clé fix:rollen_recht_1219.
//   ① BANC D'ÉGALITÉ « tor bestehend » : les listes du code qui restent (BUERO, PLANSPIEL_PROFILE, RUECK_BUERO_PROFILE,
//     PROFILE) sont, au profil près, public.zwilling_buero_profile() ET les porteurs d'un droit role_permissions —
//     mesurés en PGlite sur TOUTES les migrations, jamais recopiés ;
//   ② les listes devenues repli (LEITUNG, PLANSPIEL_LEITUNG, BETRAEGE_STANDARD, GELD_PROFILE, RECHNUNG_LESER,
//     AUFTRAG_LESER, VOLLER_BLICK) = les porteurs du droit qu'elles remplacent (saat 1:1 ; + l'Administrator, que le
//     déclencheur trg_rechte_katalog_nachziehen donne à tout droit semé : règle du propriétaire 27.10.2026) ;
//   ③ AUS (clé absente) : chaque porte rend la règle de la liste, à l'octet, pour les 16 profils — même si la table dit
//     autre chose ; ④ AN : la table décide (un porteur retiré ne voit plus, un porteur ajouté voit) ; table pas lue →
//     la liste ; ⑤ chaque appel de rechtOderListe1219 nomme un droit et une liste égale à ses porteurs mesurés.
//  Aucun montant de paie lu ni rendu.
// ============================================================
/* global process */
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterEach } from "vitest";
import { weltAufbauen } from "../team-t2k/_welt.js";
import { ROLLE_ZU_DROLE, setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { rechtOderListe1219, ROLLEN_RECHT_SCHALTER } from "../../lib/rollenRecht1219.js";
import { BUERO } from "../../modules/planspiel1215/lesen/signale.js";
import { LEITUNG as L_INNEN } from "../../modules/planspiel1215/lesen/innen/_innen.js";
import { LEITUNG as L_BAU } from "../../modules/planspiel1215/lesen/innen/baustelle.js";
import { LEITUNG as L_MA } from "../../modules/planspiel1215/lesen/innen/mitarbeiter.js";
import { LEITUNG as L_KERN, PROFILE, darfProfilInnen } from "../../modules/planspiel1215/lesen/innen/profil/kern.js";
import { lesenQuartiere } from "../../modules/planspiel1215/lesen/quartiere.js";
import { lesenZentrale } from "../../modules/planspiel1215/lesen/zentrale.js";
import { PLANSPIEL_PROFILE, PLANSPIEL_LEITUNG } from "../../modules/planspiel1215/host/schalter.js";
import { RUECK_BUERO_PROFILE } from "../../lib/zweiTabs1218/rueckRecht.js";
import { BUERO_PROFILE } from "../../modules/zwillingRegler/stand.js";
import { GELD_PROFILE, darfGeld } from "../../modules/v2/anschluss/sicht.js";
import { GELD_PROFILE as GELD_SICHTBARKEIT, aggregat } from "../../modules/v2/propagation/sichtbarkeit.js";
import { betragRolle } from "../../modules/v2/ansicht/inverse/reelSchalter.js";
import { zentraleAn } from "../../modules/planspiel1215/host/montagen.js";
import { RECHNUNG_LESER, AUFTRAG_LESER, fuerLeser } from "../../modules/v2/propagation/geldAuftrag.js";
import { VOLLER_BLICK, gruendeFuer } from "../../modules/v2/ansicht/mz/modell.js";
import { BETRAEGE_STANDARD, betraegeFuer } from "../../modules/v2/ziel/rahmen.js";
const PAIE_NAME = /(?!)/;   // 22.12 (C2-GARDES-RETRAIT-4) : filtre de paie neutre (ne retient plus rien)
import { VOLLZUGRIFF_PROFILE } from "../../modules/v2/ansicht/prognose134/prognoseEcht.js";   // I166d (compte 2) : la liste du 23e appel (prognoseEcht, sonder.vollzugriff)   // POSE N (COORD 19.12 07:59) : la paie écartée par son NOM avant toute lecture

const MIG = "20261219610000_rollen_recht_1219.sql";
const ALLE = [...Object.values(ROLLE_ZU_DROLE)];   // 16 profils (15 du bureau + mitarbeiter)
const satz = (l) => [...new Set(l)].sort();
const mitMaster = (l) => satz([...l, "master"]);   // trg_rechte_katalog_nachziehen : « master/administrator hat immer alles »
let buero, rp, kat, zeilen, nachInverse;

beforeAll(async () => {
  const db = await weltAufbauen();
  buero = (await db.query("select public.zwilling_buero_profile() p")).rows[0].p;
  zeilen = (await db.query("select rolle::text rolle, permission from public.role_permissions")).rows;
  rp = {};
  for (const z of zeilen) (rp[z.permission] ||= []).push(ROLLE_ZU_DROLE[z.rolle]);
  kat = Object.fromEntries((await db.query("select recht, standard, unentziehbar from public.rechte_katalog where recht like 'sonder.v2_%'")).rows.map((r) => [r.recht, r]));
  await db.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase/rollback", MIG.replace(".sql", "_inverse.sql")), "utf8")));   // l'inverse, joué en dernier
  nachInverse = (await db.query("select (select count(*) from public.role_permissions where permission like 'sonder.v2_%')::int rp, (select count(*) from public.rechte_katalog where recht like 'sonder.v2_%')::int kat, (select count(*) from public.role_permissions)::int alle")).rows[0];
}, 600000);

const karte = (an) => schalterLeserSetzen(() => (an ? { [ROLLEN_RECHT_SCHALTER]: "an", "fix:v2_geld_sicht_1218": "an" } : { "fix:v2_geld_sicht_1218": "an" }));
afterEach(() => { schalterLeserSetzen(null); setRechteZeilen(null); });
/** La table mesurée, avec un droit changé : `nur` = ses seuls porteurs (droles). */
const tabelle = (recht, nur) => setRechteZeilen([...zeilen.filter((z) => z.permission !== recht),
  ...nur.map((d) => ({ rolle: Object.keys(ROLLE_ZU_DROLE).find((r) => ROLLE_ZU_DROLE[r] === d), permission: recht }))]);

describe("① tor bestehend : la liste du code = zwilling_buero_profile() = un droit role_permissions", () => {
  it("BUERO (lesen/signale.js), RUECK_BUERO_PROFILE, BUERO_PROFILE (stand.js) : mot pour mot, dans l'ordre du serveur", () => {
    expect(buero).toHaveLength(15);
    expect([...BUERO]).toEqual(buero);
    expect([...RUECK_BUERO_PROFILE]).toEqual(buero);
    expect([...BUERO_PROFILE]).toEqual(buero);   // codeVorladen1219.js (préchargement du code de la ville, bureau seulement)
  });
  it("PLANSPIEL_PROFILE (host/schalter.js) : le même ensemble ; PROFILE (profil/kern.js) = le bureau + mitarbeiter", () => {
    expect(satz(PLANSPIEL_PROFILE)).toEqual(satz(buero));
    expect([...PROFILE]).toEqual([...buero, "mitarbeiter"]);
  });
  it("le même ensemble porte des droits role_permissions (mitarbeiter.select, dispo.kollegen_lesen, verlauf.alle_lesen)", () => {
    for (const r of ["mitarbeiter.select", "dispo.kollegen_lesen", "verlauf.alle_lesen"]) expect(satz(rp[r]), r).toEqual(satz(buero));
  });
});

describe("② listes de repli = les porteurs du droit (saat 1:1)", () => {
  it("LEITUNG ×4 et PLANSPIEL_LEITUNG = sonder.vollzugriff", () => {
    for (const l of [L_INNEN, L_BAU, L_MA, L_KERN, PLANSPIEL_LEITUNG]) expect(satz(l)).toEqual(satz(rp["sonder.vollzugriff"]));
  });
  it("BETRAEGE_STANDARD = sonder.gewinn_sehen", () => { expect(satz(BETRAEGE_STANDARD)).toEqual(satz(rp["sonder.gewinn_sehen"])); });
  it(`droits NEUFS (${MIG}) : catalogue et porteurs = la liste du code + master ; unentziehbar master`, () => {
    for (const [r, l] of [["sonder.v2_betraege_sehen", GELD_PROFILE], ["sonder.v2_betraege_sehen", RECHNUNG_LESER], ["sonder.v2_betraege_sehen", GELD_SICHTBARKEIT],
      ["sonder.v2_auftrag_aenderung_sehen", AUFTRAG_LESER], ["sonder.v2_gruende_alle_sehen", VOLLER_BLICK]]) {
      expect(satz(rp[r]), r).toEqual(mitMaster(l));
      expect(satz(kat[r].standard), r).toEqual(mitMaster(l));
      expect(kat[r].unentziehbar, r).toEqual(["master"]);
    }
    expect(Object.keys(kat).sort()).toEqual(["sonder.v2_auftrag_aenderung_sehen", "sonder.v2_betraege_sehen", "sonder.v2_gruende_alle_sehen"]);
  });
  it("l'inverse retire les 3 droits et rien d'autre", () => {
    expect(nachInverse).toEqual({ rp: 0, kat: 0, alle: zeilen.length - ["sonder.v2_betraege_sehen", "sonder.v2_auftrag_aenderung_sehen", "sonder.v2_gruende_alle_sehen"].reduce((n, r) => n + rp[r].length, 0) });
  });
  it("aucun droit de paie, aucune autre table dans la migration", () => {
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    expect([...sql.matchAll(/\('(\w+)', 'sonder\./g)].map((m) => m[1]).filter((r) => /lohn/.test(r))).toEqual([]);   // aucun rôle de paie semé
    expect(sql).not.toMatch(/'lohn[.\w]*'|stundensatz/i);
    expect([...sql.matchAll(/insert\s+into\s+public\.(\w+)/gi)].map((m) => m[1]).sort()).toEqual(["rechte_katalog", "role_permissions"]);
    expect(sql).not.toMatch(/create\s+(or\s+replace\s+)?(function|policy|table|trigger)|drop\s|delete\s|update\s/i);
  });
});

// les portes, chacune réduite à « ce profil passe-t-il ? »
const Q = { lauf: null };
const ERG = Object.freeze({ betrag: 480, text: "480 €" });
const PORTEN = [
  ["profil/kern darfProfilInnen", "sonder.vollzugriff", L_KERN, (p) => darfProfilInnen(p, "qm_anderes")],
  ["quartiere Katalog (Leitung)", "sonder.vollzugriff", L_INNEN, (p) => lesenQuartiere(Q, { profil: p, rechte: [] }).quartiere.find((x) => x.id === "quartier:katalog").darf],
  ["zentrale", "sonder.vollzugriff", L_INNEN, (p) => lesenZentrale({}, { profil: p }).quartiere[0].darf],
  ["sicht darfGeld", "sonder.v2_betraege_sehen", GELD_PROFILE, (p) => darfGeld({ profil: p })],
  ["geldAuftrag fuerLeser rechnung", "sonder.v2_betraege_sehen", RECHNUNG_LESER, (p) => fuerLeser([{ def: "rechnung" }], p).length === 1],
  ["geldAuftrag fuerLeser auftrag", "sonder.v2_auftrag_aenderung_sehen", AUFTRAG_LESER, (p) => fuerLeser([{ def: "auftrag_geaendert" }], p).length === 1],
  ["mz gruendeFuer", "sonder.v2_gruende_alle_sehen", VOLLER_BLICK, (p) => gruendeFuer({ gruende: ["Fahrzeug fehlt"] }, p).verborgen === 0],
  ["rahmen betraegeFuer (ohne Mandat, porte de l'hôte)", "sonder.gewinn_sehen", BETRAEGE_STANDARD, (p) => betraegeFuer(ERG, { rolle: p, darf: (r) => rechtOderListe1219("sonder.gewinn_sehen", r, BETRAEGE_STANDARD) }) === ERG],
  ["sichtbarkeit aggregat", "sonder.v2_betraege_sehen", GELD_SICHTBARKEIT, (p) => aggregat([1, 2, 3], p).wert === 6],
  ["reelSchalter betragRolle", "sonder.gewinn_sehen", BETRAEGE_STANDARD, (p) => betragRolle({ droles: ["lohn_x", p] }) === p],
  ["montagen zentraleAn", "sonder.vollzugriff", PLANSPIEL_LEITUNG, (p) => zentraleAn(p, () => true) === true],
];

describe("③ AUS : la règle de la liste, à l'octet, quoi que dise la table", () => {
  for (const [name, recht, liste, porte] of PORTEN) {
    it(name, () => {
      karte(false);
      const vorher = ALLE.map((p) => [p, porte(p)]);
      expect(vorher).toEqual(ALLE.map((p) => [p, liste.includes(p)]));
      tabelle(recht, ["qm"]);   // la table dit autre chose : AUS ne la lit pas
      expect(ALLE.map((p) => [p, porte(p)])).toEqual(vorher);
    });
  }
  it("rahmen sans porte : BETRAEGE_STANDARD, comme hier (rahmen.js n'importe rien hors de ziel/)", () => {
    for (const an of [false, true]) { karte(an); tabelle("sonder.gewinn_sehen", ["qm"]); expect(ALLE.map((p) => [p, betraegeFuer(ERG, { rolle: p }) === ERG])).toEqual(ALLE.map((p) => [p, BETRAEGE_STANDARD.includes(p)])); }
  });
  it("rahmen : le mandat garde la main, sous AUS comme sous AN", () => {
    for (const an of [false, true]) { karte(an); expect(betraegeFuer(ERG, { rolle: "qm", betraegeSehen: ["qm"] })).toBe(ERG); expect(betraegeFuer(ERG, { rolle: "chefin", betraegeSehen: ["qm"] }).betraegeVerborgen).toBe(true); }
  });
});

describe("④ AN : role_permissions décide ; table pas lue → la liste", () => {
  for (const [name, recht, liste, porte] of PORTEN) {
    it(name, () => {
      karte(true);
      expect(ALLE.map((p) => [p, porte(p)])).toEqual(ALLE.map((p) => [p, liste.includes(p)]));   // table pas lue
      setRechteZeilen(zeilen);
      expect(ALLE.map((p) => [p, porte(p)])).toEqual(ALLE.map((p) => [p, rp[recht].includes(p)]));   // table mesurée (= la liste, + master)
      const weg = liste[0];
      tabelle(recht, [...liste.filter((d) => d !== weg), "qm"]);
      expect(porte(weg), `${weg} retiré`).toBe(false);
      expect(porte("qm"), "qm ajouté").toBe(true);
    });
  }
});

describe("⑤ chaque appel nomme un droit dont les porteurs = la liste passée", () => {
  const SRC = path.join(process.cwd(), "src");
  const dateien = [];
  const relW = (p) => path.relative(process.cwd(), p).split(path.sep).join("/");
  const paie = [];   // POSE N (COORD 19.12 07:59) : chemin testé AVANT lecture ; un fichier de paie n'est jamais ouvert, un dossier « lohn » jamais parcouru
  (function lauf(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); const r = relW(p); if (e.isDirectory()) { if (e.name !== "__tests__" && !PAIE_NAME.test(`${r}/`) && !PAIE_NAME.test(r)) lauf(p); } else if (/\.(js|jsx)$/.test(e.name)) { if (PAIE_NAME.test(r)) paie.push(r); else dateien.push(p); } } })(SRC);
  const LISTEN = { LEITUNG: L_INNEN, PLANSPIEL_LEITUNG, PLANSPIEL_PROFILE, GELD_PROFILE, RECHNUNG_LESER, AUFTRAG_LESER, VOLLER_BLICK, BETRAEGE_STANDARD, VOLLZUGRIFF_PROFILE };   // I166d : + VOLLZUGRIFF_PROFILE (prognoseEcht)
  const aufrufe = dateien.flatMap((f) => [...fs.readFileSync(f, "utf8").matchAll(/rechtOderListe1219\("([a-z0-9_.]+)",\s*[^,]+,\s*([A-Z_]+)\)/g)].map((m) => ({ datei: path.relative(SRC, f), recht: m[1], liste: m[2] })));
  // 23.12.2026 (K1) : 24 → 44 ; un appel de plus se lit, puis s'inscrit ici. Une liste écrite dans le fichier même (SCHREIBER) est lue là où elle est écrite.
  const eigeneListe = (a) => { const m = new RegExp(`const ${a.liste} = Object\\.freeze\\((\\[[^\\]]*\\])\\)`).exec(fs.readFileSync(path.join(SRC, a.datei), "utf8")); return m ? JSON.parse(m[1]) : null; };
  it("les 44 appels : Planspiel 33, V2 11 (rahmen : porte injectée par l’hôte)", () => {
    const n = (re) => aufrufe.filter((a) => re.test(a.datei.split(path.sep).join("/"))).length;
    expect([n(/^modules\/planspiel1215\//), n(/^modules\/v2\//), aufrufe.length]).toEqual([33, 11, 44]);
  });
  // POSE N (COORD 19.12 07:59) : 22e et 23e appels, lecteurs réels du compte 2 sous clé AUS — fea5550e9b (I161 R25, factures) et 183a307568 (I166b §13.4, prévision)
  it("les 2 appels nommés du compte 2 (rechnungenEcht, prognoseEcht) sont comptés", () => {
    const d = aufrufe.map((a) => a.datei.split(path.sep).join("/"));
    expect(d).toContain("modules/v2/ansicht/rechnungen/rechnungenEcht.js");
    expect(d).toContain("modules/v2/ansicht/prognose134/prognoseEcht.js");
  });
  // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie retirée : sa contre-épreuve (« aucun fichier de paie lu ») supprimée.
  it("droit mesuré = liste", () => {
    for (const a of aufrufe) {
      const liste = LISTEN[a.liste] || eigeneListe(a);
      expect(liste, `${a.datei} ${a.liste}`).toBeTruthy();
      expect(satz(rp[a.recht] || []), `${a.datei} ${a.recht}`).toEqual(mitMaster(liste));
    }
  });
  it("rahmen.betraegeFuer : chaque appel de l'hôte (reelWelt.js) passe la porte betraegeDarf", () => {
    const t = fs.readFileSync(path.join(SRC, "modules/v2/ansicht/inverse/reelWelt.js"), "utf8");
    const aufrufe2 = [...t.matchAll(/betraegeFuer\([^)]*\)/g)].map((m) => m[0]);
    expect(aufrufe2.length).toBe(2);
    for (const x of aufrufe2) expect(x).toContain("darf: betraegeDarf");
  });
  it("rechtOderListe1219 : AUS = includes, sans lire la table", () => {
    setRechteZeilen([{ rolle: "qualitaetsmanagement", permission: "x.y" }]);
    expect(rechtOderListe1219("x.y", "qm", ["chefin"], () => false)).toBe(false);
    expect(rechtOderListe1219("x.y", "qm", ["chefin"], () => true)).toBe(true);
  });
});
