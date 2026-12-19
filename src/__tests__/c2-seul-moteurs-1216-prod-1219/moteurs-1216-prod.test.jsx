// ============================================================
//  I148g (COMPTE 2, 19.12.2026) — RALLUMAGE DES 6 MOTEURS 1216 SUR LA PROD 1ec2cda549 (hotfix7b), SANS LA KOPIE.
//  Clés : concept:v2_{l0,personal,propagation,ressourcen,szenario,zeit}_1216 (gedaechtnis_1216 et resilienz_1216 = clés C1,
//  hors de ce banc). Règle HOTFIX7 : clé echte_daten AN → vraies données, sinon « nicht gelesen », JAMAIS la Kopie.
//   ① lecture statique : aucun chemin de l'app (hors __tests__) ne lit ces 6 clés — la chaîne n'existe que dans le
//      dossier du moteur, la porte (v2*An / tor de index.js) n'est importée par aucun fichier de l'app, aucune lecture
//      par préfixe « concept:v2_ ». Les écrans importent les fichiers PURS du moteur (motor.js…), non gardés par la clé.
//   ② banc dynamique : TOUTES les clés concept:v2_* lues par src AN + echte_daten AN ; les 6 clés AUS puis AN ; les
//      écrans V2 rendus (SSR) dans trois mondes — lecteur réel (appStandMelden(echtStand()) + droits standard), aucun
//      état lu (« nicht gelesen »), profil Mitarbeiter ; empreinte sha256 AUS === AN, 0 trace de la copie.
//   ③ contre-épreuve : echte_daten AUS (les 6 AN) → la copie revient (le détecteur voit bien la Kopie) ; Kopie forcée
//      en prop dans la Lage voll → trace rouge.
//  Ce banc n'ouvre ni n'importe aucun fichier de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { describe, it, expect, afterEach, vi } from "vitest";
// PAIE (règle C1 07:44Z, COMPTE2 I148g-b) : le graphe d'import de l'app atteint trois modules de paie (data/backendFlag.js →
// lib/lohnEntscheide1111.js et modules/lohn/lohnGruppeQuelle.js ; lib/roles.js et lib/rechte.js → lib/lohnKontoProfile.js).
// Ils sont remplacés par des bouchons AVANT tout chargement : le fichier réel n'est jamais ouvert (prouvé par strace -f, rapport).
// Les noms viennent des lignes d'import des importeurs, jamais de la paie. Bouchons neutres : clé de paie AUS, aucun droit de paie.
vi.mock("../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "lohn:entscheide_1111", lohnEntscheideQuelle: () => {} }));
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => (d == null || d === "" ? [] : [String(d)]), istLohnRecht: () => false }));
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
// PAIE (COORD 19.12) : la liste complète, appliquée AVANT toute lecture. Sur la prod 1ec2cda549, docs/ablaeufe-1216/dissection/
// d2-alt-spuren.mjs n'exporte pas encore PAIE_NAME : la même expression, recopiée de la tête (export const PAIE_NAME).
const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/;
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../lib/akteurKarte.js";
import { setRechteZeilen } from "../../lib/rechteSpeicher.js";
import { V2_ECHTE_DATEN, datenWahl } from "../../modules/v2/anschluss/schalter.js";
import { appStandMelden, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { standardZeilen } from "../../modules/v2/anschluss/__tests__/_rechte.js";
import { v2PersonalAn } from "../../modules/v2/personal/schalter.js";
import { v2SzenarioAn } from "../../modules/v2/szenario/schalter.js";
import { v2PropagationAn } from "../../modules/v2/propagation/index.js";
import { v2RessourcenAn } from "../../modules/v2/ressourcen/index.js";
import * as KW from "../../modules/zwillingRegler/__tests__/hotfix-kette-1213.welt.js";
import * as RW from "../../modules/zwillingRegler/__tests__/hotfix-regler-1213.welt.js";
import { V2LageKopf } from "../../modules/v2/ansicht/V2LageKopf.jsx";
import { LageVollAnsicht, V2LageVoll } from "../../modules/v2/ansicht/lage/V2LageVoll.jsx";
import { kopieVerdikte, KOPIE_JETZT, KOPIE_STAND } from "../../modules/v2/ansicht/lage/kopie.js";
import { V2WochenplanBand } from "../../modules/v2/ansicht/V2WochenplanBand.jsx";
import { V2Dossier } from "../../modules/v2/ansicht/V2Dossier.jsx";
import { V2Vergleich } from "../../modules/v2/ansicht/V2Vergleich.jsx";
import { V2Krise } from "../../modules/v2/ansicht/V2Krise.jsx";
import { V2StadtSchicht } from "../../modules/v2/ansicht/stadt/V2StadtSchicht.jsx";
import { V2TerrainMa } from "../../modules/v2/ansicht/terrain/V2TerrainMa.jsx";
import { V2Ergebniskontrolle } from "../../modules/v2/ansicht/ergebnis/V2Ergebniskontrolle.jsx";
import { V2MeinZwilling } from "../../modules/v2/ansicht/mz/V2MeinZwilling.jsx";
import { V2Steuerung, V2Szenarien, V2Modi, ZielSuchen, PlaeneNebeneinander } from "../../modules/v2/ansicht/zwilling/V2Zwilling.jsx";

const WURZEL = process.cwd();
const SRC = path.join(WURZEL, "src");
const MOTOREN = { l0: "concept:v2_l0_1216", personal: "concept:v2_personal_1216", propagation: "concept:v2_propagation_1216",
  ressourcen: "concept:v2_ressourcen_1216", szenario: "concept:v2_szenario_1216", zeit: "concept:v2_zeit_1216" };
const TORE = { personal: "v2PersonalAn", propagation: "v2PropagationAn", ressourcen: "v2RessourcenAn", szenario: "v2SzenarioAn" };

const paieName = (p) => { const r = path.relative(WURZEL, p).split(path.sep).join("/"); return /(^|\/)lohn/i.test(r) || PAIE_NAME.test(r) || PAIE_NAME.test(`${r}/`); };
const dateien = (() => { const aus = []; const geh = (d) => { for (const n of fs.readdirSync(d)) { const p = path.join(d, n); if (paieName(p)) continue;   // PAIE : exclu par son NOM, AVANT stat et lecture
  if (fs.statSync(p).isDirectory()) { if (n !== "__tests__" && n !== "lohn") geh(p); } else if (/\.(js|jsx)$/.test(n) && !/lohn/i.test(n)) aus.push(p); } }; geh(SRC); return aus; })();
const rel = (p) => path.relative(WURZEL, p).split(path.sep).join("/");
const quellenLesen = () => new Map(dateien.map((p) => [rel(p), fs.readFileSync(p, "utf8")]));
const QUELLE = quellenLesen();

const ALLE_V2 = (() => { const s = new Set(); for (const q of QUELLE.values()) for (const m of q.matchAll(/"(concept:v2_[a-z0-9_]+)"/g)) s.add(m[1]); return [...s].filter((k) => !/lohn/i.test(k)); })();
const karte = ({ echt, motoren }) => { const k = {}; for (const s of ALLE_V2) k[s] = "an"; for (const s of Object.values(MOTOREN)) k[s] = motoren ? "an" : "aus"; k[V2_ECHTE_DATEN] = echt ? "an" : "aus"; schalterLeserSetzen(() => k); return k; };

const KETTE = { glieder: [{ nr: 1, gemessen: true, wirksam: 280.5 }, { nr: 2, gemessen: false }] };
const SZENEN = {
  lage: () => h(V2LageKopf, { daten: RW.leitstand(KW.HEUTE), faelle: [], heute: KW.HEUTE, onGehZu: () => {} }),
  lageLeer: () => h(V2LageKopf, { daten: null, faelle: [], heute: "2026-12-18", onGehZu: () => {} }),
  lageVoll: () => h(V2LageVoll, { daten: RW.leitstand(KW.HEUTE), faelle: [], heute: KW.HEUTE, onGehZu: () => {} }),
  wochenplan: () => h(V2WochenplanBand),
  dossier: () => h(V2Dossier, null),
  vergleich: () => h(V2Vergleich, null),
  krise: () => h(V2Krise, null),
  stadt: () => h(V2StadtSchicht, null),
  terrainMa: () => h(V2TerrainMa, { q: null, name: "MA-T", zeit: new Date("2026-12-18T08:00:00Z") }),
  ergebnis: () => h(V2Ergebniskontrolle, { onGehZu: () => {} }),
  mz: () => h(V2MeinZwilling, { profile: ["einsatzleiter", "fuhrpark", "unterkunft", "material"] }),
  mzMa: () => h(V2MeinZwilling, { profile: ["mitarbeiter"] }),
  steuerung: () => h(V2Steuerung, { tabs: [["ziele", "Ziele"], ["vergleich", "Vergleich"]], zuTab: () => {} }),
  szenarien: () => h(V2Szenarien, { hier: true }),
  modi: () => h(V2Modi),
  zielSuchen: () => h(ZielSuchen),
  plaene: () => h(PlaeneNebeneinander),
};
const WELTEN = {
  echt: { akteur: { name: "", rolle: "chefin", drole: "chefin" }, stand: true, rechte: true },
  leer: { akteur: { name: "", rolle: "chefin", drole: "chefin" }, stand: false, rechte: false },
  ma: { akteur: { name: "", rolle: "mitarbeiter", drole: "mitarbeiter" }, stand: true, rechte: true },
};
const SPUR = /erfunden|Kopie|data-v2-kopie=|data-v2-arbeitsstand="kopie"|Baustellen? [ABC](?![\p{L}\d])|v2·36cd/u;
const zeigen = (szene, welt) => {
  const w = WELTEN[welt]; akteurLeserSetzen(() => w.akteur); _appStandLeeren(); setRechteZeilen(w.rechte ? standardZeilen() : null);
  if (w.stand) appStandMelden(echtStand());
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  try { return renderToStaticMarkup(h(QueryClientProvider, { client: qc }, SZENEN[szene]())); } catch (e) { return `FEHLER ${(e && e.message) || e}`; }
};
const sha = (t) => crypto.createHash("sha256").update(t).digest("hex").slice(0, 16);
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); setRechteZeilen(null); _appStandLeeren(); });

describe("① lecture statique de 1ec2cda549 : aucun chemin de l'app ne lit les 6 clés", () => {
  it("les 6 clés sont lues par le banc (dans ALLE_V2) et echte_daten aussi", () => {
    for (const k of [...Object.values(MOTOREN), V2_ECHTE_DATEN]) expect(ALLE_V2).toContain(k);
  });
  it.each(Object.entries(MOTOREN))("%s : la chaîne de la clé n'existe que dans src/modules/v2/<moteur>/", (m, k) => {
    const hors = [...QUELLE].filter(([f, q]) => q.includes(k) && !f.startsWith(`src/modules/v2/${m}/`)).map(([f]) => f);
    expect(hors).toEqual([]);
  });
  it.each(Object.entries(TORE))("%s : la porte %s n'est importée par aucun fichier de l'app", (m, tor) => {
    const leser = [...QUELLE].filter(([f, q]) => !f.startsWith(`src/modules/v2/${m}/`) && new RegExp(`\\b${tor}\\b`).test(q)).map(([f]) => f);
    expect(leser).toEqual([]);
  });
  it.each(Object.keys(MOTOREN))("%s : l'index gardé du moteur n'est importé par aucun fichier de l'app", (m) => {
    const re = new RegExp(`from ["'][^"']*/${m}(/index(\\.js)?)?["']`);
    const leser = [...QUELLE].filter(([f, q]) => !f.startsWith(`src/modules/v2/${m}/`) && re.test(q)).map(([f]) => f);
    expect(leser).toEqual([]);
  });
  it("aucune lecture des clés par préfixe (« concept:v2_ » seul, startsWith, regex ^concept:v2)", () => {
    const re = /["'`]concept:v2_["'`]|startsWith\(["'`]concept:|\/\^concept:v2|concept:v2_\$\{/;
    expect([...QUELLE].filter(([, q]) => re.test(q)).map(([f]) => f)).toEqual([]);
  });
});

describe("② toutes les clés V2 AN + echte_daten AN : 6 moteurs AUS → AN, écrans identiques à l'octet, 0 Kopie", () => {
  it("la carte bascule bien (les portes des moteurs suivent)", () => {
    karte({ echt: true, motoren: false }); expect([v2PersonalAn(), v2SzenarioAn(), v2PropagationAn(), v2RessourcenAn()]).toEqual([false, false, false, false]);
    karte({ echt: true, motoren: true }); expect([v2PersonalAn(), v2SzenarioAn(), v2PropagationAn(), v2RessourcenAn()]).toEqual([true, true, true, true]);
  });
  const FAELLE = Object.keys(WELTEN).flatMap((welt) => Object.keys(SZENEN).map((szene) => [welt, szene]));
  const PROTOKOLL = [];
  it.each(FAELLE)("%s · %s", (welt, szene) => {
    karte({ echt: true, motoren: false }); const aus = zeigen(szene, welt);
    karte({ echt: true, motoren: true }); const an = zeigen(szene, welt);
    PROTOKOLL.push(`${welt}\t${szene}\t${sha(aus)}\t${sha(an)}\t${an.length}`);
    expect(an).toBe(aus);
    expect(an).not.toMatch(SPUR);
    expect(an).not.toMatch(/^FEHLER/);
  });
  it("le lecteur réel est bien lu (monde echt : la Lage voll n'est pas vide) et le monde leer dit « nicht gelesen »", () => {
    karte({ echt: true, motoren: true });
    expect(zeigen("lageVoll", "echt")).toMatch(/data-anker="v2\.lage\.voll/);
    const leer = Object.keys(SZENEN).map((s) => zeigen(s, "leer")).join("\n");
    expect(leer).toMatch(/nicht gelesen/);
    if (process.env.I148G_PROTOKOLL) fs.writeFileSync(process.env.I148G_PROTOKOLL, PROTOKOLL.join("\n") + "\n");
  });
  it("datenWahl ne dépend pas des 6 clés : AN + lecteur null → null + « nicht gelesen »", () => {
    karte({ echt: true, motoren: true });
    const w = datenWahl({ fiktiv: () => ({ kopie: true }), echt: () => null });
    expect(w.daten).toBeNull(); expect(w.grund).toMatch(/nicht gelesen/);
  });
});

describe("③ contre-épreuve : le détecteur voit la Kopie quand elle est là", () => {
  it("echte_daten AUS (les 6 AN) : la copie revient sur les écrans « copie par construction »", () => {
    karte({ echt: false, motoren: true });
    const alle = ["szenarien", "modi", "zielSuchen", "plaene", "stadt", "steuerung"].map((s) => zeigen(s, "echt")).join("\n");
    expect(alle).toMatch(SPUR);
  });
  it("Kopie forcée en prop dans la Lage voll (ancienne scène) : trace rouge", () => {
    karte({ echt: true, motoren: true });
    const t = renderToStaticMarkup(h(LageVollAnsicht, { quelle: { verdikte: kopieVerdikte(), kopie: true, jetzt: KOPIE_JETZT, bis: KOPIE_JETZT + 6 * 1440, stand: KOPIE_STAND, kopf: null, quellen: {} },
      kette: KETTE, einsaetze: null, heute: "2026-12-16", onGehZu: () => {}, dossierAn: true }));
    expect(t).toMatch(SPUR);
  });
});

describe("PAIE (COORD 19.12) : aucun fichier de paie n'est jamais ouvert", () => {
  it("lecture sous fs espionné : 0 fichier de paie lu ; la liste exclut bien de vrais fichiers", () => {
    const spion = vi.spyOn(fs, "readFileSync");
    let gelesen;
    try { quellenLesen(); gelesen = spion.mock.calls.map(([f]) => path.relative(WURZEL, String(f)).split(path.sep).join("/")); } finally { spion.mockRestore(); }
    expect(gelesen.length).toBeGreaterThan(100);
    expect(gelesen.filter((f) => PAIE_NAME.test(f) || /(^|\/)lohn/i.test(f))).toEqual([]);
    for (const f of ["src/lib/woche.js", "src/modules/abwesenheit/components/AbwesenheitenView.jsx", "src/modules/tagesbericht/vertretungQuelle.js", "src/modules/zeitbefund/maLohnSicht.js", "src/lib/lohnPruefung.js", "src/modules/lohn/a.js", "src/x/lohnsaetze.js"]) expect(PAIE_NAME.test(f) || /(^|\/)lohn/i.test(f), f).toBe(true);
  });
});
