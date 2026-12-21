// ============================================================
//  I148g (COMPTE 2, 19.12.2026) — RALLUMAGE DES 6 MOTEURS 1216 SUR LA PROD 1ec2cda549 (hotfix7b), SANS LA KOPIE.
//  Clés : concept:v2_{l0,personal,propagation,ressourcen,szenario,zeit}_1216 (gedaechtnis_1216 et resilienz_1216 = clés C1,
//  hors de ce banc). Règle HOTFIX7 : clé echte_daten AN → vraies données, sinon « nicht gelesen », JAMAIS la Kopie.
//   ① lecture statique : aucun chemin de l'app (hors __tests__) ne lit ces 6 clés — la chaîne n'existe que dans le
//      dossier du moteur, la porte (v2*An / tor de index.js) n'est importée par aucun fichier de l'app, aucune lecture
//      par préfixe « concept:v2_ ». Les écrans importent les fichiers PURS du moteur (motor.js…), non gardés par la clé.
//   ② portes et datenWahl (sans écran) : les portes v2*An suivent la carte ; datenWahl ne dépend pas des 6 clés.
//   OPTION (a) COORD2 (I148k, 19.12) : la partie DYNAMIQUE (écrans V2 rendus, contre-épreuve Kopie) est RETIRÉE de ce banc —
//      les écrans de la prod chargent la paie (zwillingRegler / leitstandPremium / modell.js). La preuve dynamique reste au banc
//      tête (src/__tests__/c2-seul-moteurs-1216-tete-1219/). Ici : contrôles statiques, portes, datenWahl, 0 paie.
//  Ce banc n'ouvre ni n'importe aucun fichier de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";
// PAIE (COORD 19.12) : la liste complète, appliquée AVANT toute lecture. Sur la prod 1ec2cda549, docs/ablaeufe-1216/dissection/
// d2-alt-spuren.mjs n'exporte pas PAIE_NAME : la même expression, recopiée de la tête (export const PAIE_NAME) ; l'égalité est vérifiée
// plus bas dès que le fichier l'exporte (tête).
const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|^src\/__tests__\/(?:[^/]+\/)*[^/]*lohn[^/]*\/|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/i;   // /i : règle reprise/c2-seul-paie-name-i-1219 (32300e1ecc)
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { V2_ECHTE_DATEN, datenWahl } from "../../modules/v2/anschluss/schalter.js";
import { v2PersonalAn } from "../../modules/v2/personal/schalter.js";
import { v2SzenarioAn } from "../../modules/v2/szenario/schalter.js";
import { v2PropagationAn } from "../../modules/v2/propagation/index.js";
import { v2RessourcenAn } from "../../modules/v2/ressourcen/index.js";

const WURZEL = process.cwd();
const SRC = path.join(WURZEL, "src");
const MOTOREN = { l0: "concept:v2_l0_1216", personal: "concept:v2_personal_1216", propagation: "concept:v2_propagation_1216",
  ressourcen: "concept:v2_ressourcen_1216", szenario: "concept:v2_szenario_1216", zeit: "concept:v2_zeit_1216" };
const TORE = { personal: "v2PersonalAn", propagation: "v2PropagationAn", ressourcen: "v2RessourcenAn", szenario: "v2SzenarioAn" };
const LESER_ERLAUBT = ["src/modules/v2/pilot/plan.js"];   // comme le banc tête : la liste des clés du pilote (affichage) ; absente de la prod 1ec2cda549

const paieName = (p) => { const r = path.relative(WURZEL, p).split(path.sep).join("/"); return /(^|\/)lohn/i.test(r) || PAIE_NAME.test(r) || PAIE_NAME.test(`${r}/`); };
const dateien = (() => { const aus = []; const geh = (d) => { for (const n of fs.readdirSync(d)) { const p = path.join(d, n); if (paieName(p)) continue;   // PAIE : exclu par son NOM, AVANT stat et lecture
  if (fs.statSync(p).isDirectory()) { if (n !== "__tests__" && n !== "lohn") geh(p); } else if (/\.(js|jsx)$/.test(n) && !/lohn/i.test(n)) aus.push(p); } }; geh(SRC); return aus; })();
const rel = (p) => path.relative(WURZEL, p).split(path.sep).join("/");
const quellenLesen = () => new Map(dateien.map((p) => [rel(p), fs.readFileSync(p, "utf8")]));
const QUELLE = quellenLesen();

const ALLE_V2 = (() => { const s = new Set(); for (const q of QUELLE.values()) for (const m of q.matchAll(/"(concept:v2_[a-z0-9_]+)"/g)) s.add(m[1]); return [...s].filter((k) => !/lohn/i.test(k)); })();
const karte = ({ echt, motoren }) => { const k = {}; for (const s of ALLE_V2) k[s] = "an"; for (const s of Object.values(MOTOREN)) k[s] = motoren ? "an" : "aus"; k[V2_ECHTE_DATEN] = echt ? "an" : "aus"; schalterLeserSetzen(() => k); return k; };

afterEach(() => { schalterLeserSetzen(null); });

describe("① lecture statique de 1ec2cda549 : aucun chemin de l'app ne lit les 6 clés", () => {
  it("les 6 clés sont lues par le banc (dans ALLE_V2) et echte_daten aussi", () => {
    for (const k of [...Object.values(MOTOREN), V2_ECHTE_DATEN]) expect(ALLE_V2).toContain(k);
  });
  it.each(Object.entries(MOTOREN))("%s : la chaîne de la clé n'existe que dans src/modules/v2/<moteur>/", (m, k) => {
    const hors = [...QUELLE].filter(([f, q]) => q.includes(k) && !f.startsWith(`src/modules/v2/${m}/`) && !LESER_ERLAUBT.includes(f)).map(([f]) => f);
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

describe("② portes et datenWahl (option (a) : sans écran) : les 6 clés AUS → AN", () => {
  it("la carte bascule bien (les portes des moteurs suivent)", () => {
    karte({ echt: true, motoren: false }); expect([v2PersonalAn(), v2SzenarioAn(), v2PropagationAn(), v2RessourcenAn()]).toEqual([false, false, false, false]);
    karte({ echt: true, motoren: true }); expect([v2PersonalAn(), v2SzenarioAn(), v2PropagationAn(), v2RessourcenAn()]).toEqual([true, true, true, true]);
  });
  it("datenWahl ne dépend pas des 6 clés : AN + lecteur null → null + « nicht gelesen »", () => {
    karte({ echt: true, motoren: true });
    const w = datenWahl({ fiktiv: () => ({ kopie: true }), echt: () => null });
    expect(w.daten).toBeNull(); expect(w.grund).toMatch(/nicht gelesen/);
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
    for (const f of ["src/lib/WOCHE.JS", "src/modules/zeitbefund/MaLohnSicht.js", "src/modules/abwesenheit/components/abwesenheitenview.jsx", "src/modules/tagesbericht/VertretungQuelle.js"]) expect(PAIE_NAME.test(f), f).toBe(true);
  });
  it("la copie en ligne de PAIE_NAME est identique à l'export de d2-alt-spuren.mjs (quand il existe)", async () => {
    const d2 = await import("../../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs");
    if (d2.PAIE_NAME) { expect(PAIE_NAME.source).toBe(d2.PAIE_NAME.source); for (const fl of d2.PAIE_NAME.flags) expect(PAIE_NAME.flags).toContain(fl); expect(PAIE_NAME.flags).toContain("i"); }
  });
});
