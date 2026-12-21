// ============================================================
//  I167b · C2-ZWILLING-ECHT-ZUGANG (COMPTE 2, 19.12.2026) — fix:v2_zwilling_echt_zugang_1219.
//  Relais compte 2 : src/modules/v2/ansicht/zwilling/echtZugang.jsx (nouveau). Branchement dans V2Zwilling.jsx (code C1) :
//  patch docs/plan-1217/compte2/besoins/I167b/zwilling-echt-zugang/01-V2Zwilling-echt-zugang.patch. Le banc joue les DEUX
//  états de l'arbre, sans rien sauter : patch posé → l'hôte V2Szenarien ; patch non posé → le relais sur l'élément même de
//  l'hôte (copié du code) + `git apply --check` du patch.
//  Lecteur réel simulé : appStandMelden(echtStand()) + setRechteZeilen(standardZeilen()).
//   ① AUS = octet : clé AUS, ou zwilling_echt AUS, ou echte_daten AUS, ou compte hors bureau → le MÊME objet.
//   ② AN + echte + bureau : « Szenarien · nicht gelesen » gardé, puis Büro et Strategie RÉELS ; 0 Kopie ; Strategie sans
//      lecture → « nicht gelesen » ; Mitarbeiter (et profil absent) : rien de plus que l'élément d'hier.
//   ③ statique : 0 CSS, 0 lookbehind, aucun import de paie (PAIE_NAME testé sur le CHEMIN, jamais ouvert).
//   ④ contre-épreuve : une Strategie de copie passée au relais → trace rouge.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, vi } from "vitest";
// SURVEILLANT DE PAIE (C, COORD 08:13Z) : banc lancé sous `node --import paie-garde.wache.mjs`. La table standard des droits
// (rechteKatalog → roles.js) importe lohnKontoProfile.js : COUPÉ par vi.mock (jamais ouvert ; dans roles.js il ne sert qu'au
// domaine « lohn » de darfSchreiben, non joué ici). Ni _rechte.js ni backendFlag.js importés (copie locale ci-dessous).
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => (d ? [d] : []) }));
import { createElement as h, Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../lib/akteurKarte.js";
import { setRechteZeilen, DROLE_ZU_ROLLE } from "../../lib/rechteSpeicher.js";
import { standardRollen } from "../../lib/rechteKatalog.js";
import { VERLAUF_RECHT } from "../../modules/v2/anschluss/sicht.js";
import { appStandMelden, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
// copie locale de _rechte.js standardZeilen (COORD 08:13Z)
const standardZeilen = () => { const z = []; for (const recht of [...new Set(Object.values(VERLAUF_RECHT).flat())]) for (const d of standardRollen(recht) || []) if (DROLE_ZU_ROLLE[d]) z.push({ rolle: DROLE_ZU_ROLLE[d], permission: recht }); return z; };
import { OhneKopie } from "../../modules/v2/anschluss/OhneKopie.jsx";
import { V2Stil } from "../../modules/v2/ansicht/Teile.jsx";
import { V2Szenarien, StrategieEcht } from "../../modules/v2/ansicht/zwilling/V2Zwilling.jsx";
import { BueroEcht } from "../../modules/v2/ansicht/zwilling/BueroEcht.jsx";   // I170e : passé par l'hôte, comme StrategieEcht
import { strategieEcht } from "../../modules/v2/ansicht/zwilling/echt.js";
import { echtZugangDazu, echtZugangOffen, EchtZugang, V2_ZWILLING_ECHT_ZUGANG } from "../../modules/v2/ansicht/zwilling/echtZugang.jsx";

const WURZEL = process.cwd();
// Règle C1 07:44Z : le nom est testé AVANT toute lecture (PAIE_NAME de C, concordance : docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs)
const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/;
const lesen = (rel) => { if (PAIE_NAME.test(rel)) throw new Error(`paie : ${rel}`); return fs.readFileSync(path.join(WURZEL, rel), "utf8"); };
const ZUGANG = "src/modules/v2/ansicht/zwilling/echtZugang.jsx";
const HOST = "src/modules/v2/ansicht/zwilling/V2Zwilling.jsx";
const PATCH = "docs/plan-1217/compte2/besoins/I167b/zwilling-echt-zugang/01-V2Zwilling-echt-zugang.patch";
const GEPATCHT = lesen(HOST).includes("echtZugangDazu(");

const ECHT = "concept:v2_echte_daten_1217", SANS = "fix:v2_sans_kopie_1219", ZE = "concept:v2_zwilling_echt_1218", SZ = "concept:v2_ecran_szenarien_1218";
const karte = ({ zugang = true, zwEcht = true, echt = true } = {}) => {
  const k = { [SZ]: "an", [SANS]: "an", [ECHT]: echt ? "an" : "aus", [ZE]: zwEcht ? "an" : "aus", [V2_ZWILLING_ECHT_ZUGANG]: zugang ? "an" : "aus" };
  schalterLeserSetzen(() => k); return k;
};
const WER = { chefin: { name: "", rolle: "chefin", drole: "chefin" }, ma: { name: "Person MA-01", rolle: "mitarbeiter", drole: "mitarbeiter" }, keiner: null };
const welt = (wer = "chefin", stand = true) => { akteurLeserSetzen(WER[wer] ? () => WER[wer] : null); setRechteZeilen(standardZeilen()); _appStandLeeren(); if (stand) appStandMelden(echtStand()); };
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); setRechteZeilen(null); _appStandLeeren(); });

// l'élément de l'hôte, copié de V2Zwilling.jsx (branche kopieGesperrt) ; le banc vérifie que la copie est fidèle (③)
const hostEl = () => h("section", { className: "v2e", "data-anker": "v2.szenarien" }, h(V2Stil), h(OhneKopie, { was: "Szenarien" }));
const rendern = (el) => { const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } }); return renderToStaticMarkup(h(QueryClientProvider, { client: qc }, el)); };
// le rendu de l'écran : l'hôte si le patch est posé, sinon le relais sur l'élément de l'hôte
const szenarien = () => rendern(GEPATCHT ? h(V2Szenarien, { hier: true }) : echtZugangDazu(hostEl(), { Strategie: StrategieEcht, Buero: BueroEcht }));
const gestern = () => rendern(hostEl());
const SPUR = /erfunden|Kopie|data-v2-kopie=|Baustellen? [ABC](?![\p{L}\d])|v2·36cd/u;
const HINWEIS = "Die Übung auf erfundenen Daten wird nicht gezeigt.";
const spur = (t) => SPUR.test(String(t).split(HINWEIS).join(""));

describe("① AUS = octet : le relais rend l'élément lui-même", () => {
  const FAELLE = [
    ["clé AUS", { zugang: false }, "chefin"], ["zwilling_echt AUS", { zwEcht: false }, "chefin"], ["echte_daten AUS", { echt: false }, "chefin"],
    ["Mitarbeiter", {}, "ma"], ["profil absent", {}, "keiner"],
  ];
  it.each(FAELLE)("%s : même objet, même rendu qu'hier", (_n, k, wer) => {
    karte(k); welt(wer);
    const el = hostEl();
    expect(echtZugangDazu(el, { Strategie: StrategieEcht, Buero: BueroEcht })).toBe(el);
    expect(echtZugangOffen()).toBe(false);
    if (k.echt !== false) expect(szenarien()).toBe(gestern());
  });
});

describe("② AN + echte_daten + bureau : Büro et Strategie réels, jamais la Kopie", () => {
  it("l'écran garde « Szenarien · nicht gelesen » et ajoute les deux questions réelles", () => {
    karte(); welt("chefin");
    expect(echtZugangOffen()).toBe(true);
    const t = szenarien();
    expect(t.startsWith(gestern())).toBe(true);
    expect(t).toMatch(/data-v2-echt-zugang=/);
    expect(t).toMatch(/data-frage="buero"/); expect(t).toMatch(/data-frage="strategie"/);
    expect(t).not.toMatch(/data-frage="(belastung|1640|plaene|krise|vergleich|neu|ziel)"/);
    expect(spur(t)).toBe(false);
  });
  it("Büro ouvert : BueroEcht (lecture serveur, « Wird gelesen … ») ; Strategie ouverte : le plan réel « wie er geladen ist »", () => {
    karte(); welt("chefin");
    const b = rendern(h(EchtZugang, { Strategie: StrategieEcht, Buero: BueroEcht, anfang: "buero" }));
    expect(b).toMatch(/data-anker="v2\.szenarien\.buero"/); expect(spur(b)).toBe(false);
    const s = rendern(h(EchtZugang, { Strategie: StrategieEcht, Buero: BueroEcht, anfang: "strategie" }));
    expect(s).toMatch(/data-anker="v2\.szenarien\.strategie"/); expect(s).toMatch(/Auf dem echten Plan, wie er in dieser Sitzung geladen ist/);
    expect(spur(s)).toBe(false);
  });
  it("Strategie sans lecture : « nicht gelesen » (jamais la copie) ; avec la lecture réelle : gelesen", () => {
    karte(); welt("chefin");
    const leer = strategieEcht(null, { heute: "2026-12-14", horizontTage: 30, optionen: [] });
    expect(leer.gelesen).toBe(false); expect(String(leer.grund)).toMatch(/nicht gelesen|nicht geladen/);
    const voll = strategieEcht(echtStand(), { heute: "2026-12-14", horizontTage: 30, optionen: [] });
    expect(voll.gelesen).toBe(true); expect(spur(JSON.stringify(voll))).toBe(false);
  });
  it("Mitarbeiter et profil absent, clé AN : rien de plus que l'écran d'hier (le MA ne voit que lui-même)", () => {
    for (const wer of ["ma", "keiner"]) { karte(); welt(wer); expect(szenarien()).toBe(gestern()); }
  });
});

describe("③ statique : 0 CSS, 0 lookbehind, 0 paie ; le patch du compte 1", () => {
  it("echtZugang.jsx : aucun <style>, aucune règle CSS, aucun lookbehind", () => {
    const q = lesen(ZUGANG);
    expect(q).not.toMatch(/<style|_CSS\b|\bcss\b|style=\{/);
    expect(q.includes("(?<")).toBe(false);
  });
  it("imports de echtZugang.jsx : aucun chemin de paie (noms testés, jamais ouverts)", () => {
    const imp = [...lesen(ZUGANG).matchAll(/from\s+"([^"]+)"/g)].map((m) => m[1]).filter((x) => x.startsWith("."));
    const abs = imp.map((x) => path.posix.normalize(path.posix.join(path.posix.dirname(ZUGANG), x)));
    expect(abs.filter((x) => PAIE_NAME.test(x))).toEqual([]);
    expect(abs.length).toBeGreaterThan(3);
  });
  it("l'élément copié par le banc est celui de l'hôte (branche kopieGesperrt)", () => {
    const K1220 = "{szenarienKnopfStilAn() ? <style>{V2Z_CSS}</style> : null}"; expect(lesen(HOST).split(K1220).length - 1).toBe(1);   // fix:v2_szenarien_knopf_stil_1220 (c3/szenarien-knopf-stil-1220, AUS : rien rendu) : son complément nommé, retiré une fois
    expect(lesen(HOST).replace(K1220, "")).toContain('<section className="v2e" data-anker="v2.szenarien"><V2Stil /><OhneKopie was="Szenarien" /></section>');
  });
  it(GEPATCHT ? "patch posé : l'hôte appelle echtZugangDazu avec StrategieEcht" : "patch non posé : il s'applique proprement sur l'hôte (git apply --check)", () => {
    if (GEPATCHT) { expect(lesen(HOST)).toMatch(/return echtZugangDazu\(<section className="v2e" data-anker="v2\.szenarien">.*\{ Strategie: StrategieEcht, Buero: BueroEcht \}\)/); return; }
    expect(() => execFileSync("git", ["apply", "--check", PATCH], { cwd: WURZEL, stdio: "pipe" })).not.toThrow();
  });
  it("le patch ne touche que V2Zwilling.jsx, 2 lignes", () => {
    const p = lesen(PATCH);
    expect([...p.matchAll(/^\+\+\+ b\/(.+)$/gm)].map((m) => m[1])).toEqual([HOST]);
    expect(p.split("\n").filter((l) => /^\+[^+]/.test(l))).toHaveLength(2);
    expect(p.split("\n").filter((l) => /^-[^-]/.test(l))).toHaveLength(2);
  });
});

describe("④ contre-épreuve : une Strategie de copie passée au relais → rouge", () => {
  it("le détecteur voit la Kopie", () => {
    karte(); welt("chefin");
    const KopieStrategie = () => h("div", { "data-v2-kopie": "" }, "Übung auf einer Kopie · Baustelle A");
    expect(spur(rendern(h(EchtZugang, { Strategie: KopieStrategie, anfang: "strategie" })))).toBe(true);
    expect(spur(rendern(h(Fragment, null, h(KopieStrategie))))).toBe(true);
  });
});
