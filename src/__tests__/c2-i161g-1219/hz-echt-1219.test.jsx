// ============================================================
//  C2-I161g — « Heute zuerst » (audit104/HeuteZuerst.jsx, fichier du compte 1 : LECTURE SEULE) et l'en-tête de « Mein Zwilling »
//  (V2MeinZwilling, zone mz) sous concept:v2_echte_daten_1217 = "an".
//  ① HeuteZuerst.jsx:117 suit le chemin d'I161f (`useVerdikte` = useV2Verdikte injecté par tagesbericht/index.js:19, puis mzModell
//     avec `gelesen: true`) : droits non lus → `[]` pris pour une lecture → « Heute keine eigenen Schritte oder Aufträge offen » (FAUX
//     « rien à faire », constat mesuré ici). Correctif : la clé c2 fix:v2_mz_rechte_ungelesen_1219 élargie (même Rückweg), montée par
//     le patch C1 besoins/I161g/heute-zuerst/01 (via ansicht/mzRechte/useRechte.js : HeuteZuerst n'importe pas anschluss en direct).
//  ② Lecture incomplète (echtStand({ qualis: null })) ET tâches trouvées : l'en-tête compte les tâches (« 5 eigene Aufgaben offen »)
//     au-dessus de « Noch nicht vollständig geprüft ». Concept §10.2 (ligne « Mein digitaler Zwilling ») : « Quand la lecture est
//     incomplète, remplacer le premier message par Eigene Aufgaben noch nicht vollständig geprüft » ; §10.7 : montrer les étapes
//     exploitables. Même clé ; patch C1 besoins/I161g/mz/01 (avec ⓪).
//  ⓪ (I161f, réuni ici sans son historique) « Mein Zwilling », droits non lus → « Keine eigene Aufgabe offen » (constat) ; clé AN →
//     « Noch nicht vollständig geprüft » (patch mz/01). « Heute zuerst » hors suite : même constat
//     (« N eigene Schritte heute offen » au-dessus de « Nicht gelesen: Dossiers ») ; le corriger touche la ligne de BASE 124
//     (gardée par audit-10-4-suite « la version du compte 1 reste entière ») → RÉSIDUEL, décision du compte 1 (mesuré ici).
//  ③ I169 : le résiduel corrigé sous la même clé (`schirmMitKopf`, rechteUngelesen.js), monté par besoins/I169/heute-zuerst-124/
//     (la garde audit-10-4-suite tolère 2 lignes de base changées : 117 et 124, inchangée). Mode I169_STRENG=1 (avec I161G_STRENG=1).
//  Le patch heute-zuerst/01 ne touche que des lignes COMPTE2 (17 et 117, blame 4cf7d4cb31).
//  Mode I161G_STRENG=1 = l'arbre patché (besoins/I161g/mz/01 + besoins/I161g/heute-zuerst/01, sur la tête nue). Porte A61 lue sur le texte
//  (_kern.js, copie de _buehneKern) ; « faul est une fonction » ; écrans montés non vides. Sans paie : ni _rechte.js ni _buehne.jsx
//  (copies locales _rechteLokal.js et _kern.js) ; à lancer sous scripts/paie-garde.wache.mjs (« [wache] N lectures, 0 paie »). Données INVENTÉES. À lancer seul, --maxWorkers=1, TZ=UTC puis Europe/Berlin.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach, vi } from "vitest";
// RÈGLE C1 07:44Z : l'app tire la paie par backendFlag.js / roles.js / rechte.js (V2MeinZwilling → fixProfileSicht1216 → verlauf →
// backendFlag). Les modules de paie sont REMPLACÉS PAR LEUR NOM (factory vi.mock : le fichier n'est jamais lu ni chargé), avec les
// seuls noms que leurs importeurs (hors paie) demandent ; contrôle : scripts/paie-garde.wache.mjs « [wache] N lectures, 0 paie ».
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: (d) => [String(d == null ? "" : d)], istLohnRecht: () => false }));
vi.mock("../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheideQuelle: () => undefined, lohnEntscheidAn: () => false, LOHN_ENTSCHEIDE_SCHALTER: "" }));
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => undefined }));
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { akteurLeserSetzen } from "../../lib/akteurKarte.js";
import { appStandMelden, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "./_rechteLokal.js";   // RÈGLE C1 07:44Z : plus _rechte.js (rechteKatalog → roles → lohnKontoProfile)
import { useV2Verdikte } from "../../modules/v2/anschluss/EchtAnsicht.jsx";
import { a61AusText, text, kopieMarken } from "./_kern.js";   // RÈGLE C1 07:44Z : plus _buehne.jsx (FaulerBildschirm → … → paie ; woche.js, lohn.js)
import { mitAudit104 } from "../../modules/v2/audit104/HeuteZuerst.jsx";
import { V2_AUDIT_104 } from "../../modules/v2/audit104/schalter.js";
import { V2_AUDIT_104_SUITE } from "../../modules/v2/audit104/suite.js";
import { V2_ECRAN_MZ } from "../../modules/v2/ansicht/mz/schalter.js";
import { V2MeinZwilling } from "../../modules/v2/ansicht/mz/V2MeinZwilling.jsx";
import { V2_MZ_RECHTE, RECHTE_GRUND, KOPF_UNVOLLSTAENDIG, mitKopf, schirmMitKopf } from "../../modules/v2/ansicht/mzRechte/rechteUngelesen.js";

const STRENG = process.env.I161G_STRENG !== "0";   // C3 docs-bancs-oublis-2 : patch I161g heute-zuerst/01 posé → Heute zuerst patché par défaut ; I161G_STRENG=0 = constat (tête sans patch)
const STRENG_MZ = process.env.I161G_MZ_STRENG !== "0";   // A7 c3/mz01-hors-epingle-1219 : mz/01 posé HORS de V2MeinZwilling.jsx (EchtAnsicht useV2Verdikte + mz/modell.js mzModell) → MZ patché par défaut ; I161G_MZ_STRENG=0 = constat
const STRENG124 = process.env.I169_STRENG === "1";   // I169 : l'arbre patché par besoins/I169/heute-zuerst-124/01-02 (= I161g/01 + la ligne 124)
const { A61, faulImTor } = a61AusText(path.resolve(__dirname, "../../.."));
const ECHT = "concept:v2_echte_daten_1217";
const BASIS = { [ECHT]: "an", [V2_AUDIT_104]: "an", [V2_ECRAN_MZ]: "an" };
const HEUTE = "2026-12-16";
const LEER = { heute: HEUTE, schritte: [], auftraege: [] };   // Schritte et Aufträge lus, aucun : seul V2 peut dire « rien »
const ZWEI = { heute: HEUTE, schritte: [{ aufgabe_id: "s1", titel: "Bericht prüfen", funktion: "Einsatzleitung", frist: "2026-12-17" }],
  auftraege: [{ id: "a1", titel: "Ersatz für Baustelle 4", funktion: "Einsatzleitung", frist: "2026-12-18" }] };
const Schirm = () => h("p", { id: "alt" }, "hier");
const GEMEINSAM = { liste: () => [] };
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); _appStandLeeren(); rechteLeeren(); });

function welt({ karte, stand, rechte, profil }) {
  _appStandLeeren(); schalterLeserSetzen(() => karte);
  if (stand) appStandMelden(stand, { an: () => true });
  if (rechte) alsProfil(profil); else rechteLeeren();
}
function hz({ karte = BASIS, stand = echtStand(), rechte = true, profil = "einsatzleiter", start = LEER } = {}) {
  welt({ karte, stand, rechte, profil });
  const W = mitAudit104(Schirm, { gemeinsamQuelle: GEMEINSAM, useVerdikte: useV2Verdikte });
  const html = renderToStaticMarkup(h(W, { ich: { drole: profil }, start }));
  const satz = (html.match(/data-v2hz="satz">([^<]*)</) || [])[1] || "";
  return { html, text: text(html), satz };
}
function mz({ karte = { [ECHT]: "an" }, stand = echtStand(), rechte = true, profil = "einsatzleiter" } = {}) {
  welt({ karte, stand, rechte, profil });
  const html = renderToStaticMarkup(h(V2MeinZwilling, { profile: [profil], jetzt: 29000000 }));
  const satz = (html.match(/data-v2mz="satz"[^>]*>([^<]*)</) || [])[1] || "";
  return { html, text: text(html), satz };
}
const FALSCH_NICHTS = "Heute keine eigenen Schritte oder Aufträge offen";

describe("porte A61 et graphe", () => {
  it("faul est une fonction ; écrans montés non vides", () => {
    expect(A61.faul).toBe("function"); expect(faulImTor()).toBe("function");
    expect(hz().text.length).toBeGreaterThan(80);
    expect(mz().text.length).toBeGreaterThan(200);
  });
  it("useRechte.js et rechteUngelesen.js : aucun fichier de paie dans le graphe (un fichier de paie n'est jamais ouvert)", () => {
    const PAIE = /(^|\/)(lohn[^/]*|lohnsaetze[^/]*)\.(m?jsx?)$|\/src\/lib\/lohn|\/src\/modules\/lohn\/|AbwesenheitenView\.jsx$|\/src\/lib\/woche\.js$|vertretungQuelle\.js$|lohnPruefung\.js$|maLohnSicht\.js$/i;
    const wurzel = path.resolve(__dirname, "../../..");
    const gesehen = new Set(); const lohn = [];
    const loesen = (von, s) => { if (!s.startsWith(".")) return null; const b = path.resolve(path.dirname(von), s); for (const c of [b, `${b}.js`, `${b}.jsx`, `${b}/index.js`]) if (fs.existsSync(c) && fs.statSync(c).isFile()) return c; return null; };
    const gehen = (f) => {
      if (gesehen.has(f)) return; if (PAIE.test(f)) { lohn.push(f); return; } gesehen.add(f);
      for (const m of fs.readFileSync(f, "utf8").matchAll(/(?:^|\n)\s*(?:import|export)[^"'\n;]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g)) { const z = loesen(f, m[1] || m[2]); if (z) gehen(z); }
    };
    gehen(path.join(wurzel, "src/modules/v2/ansicht/mzRechte/useRechte.js"));
    expect(gesehen.size).toBeGreaterThan(3);
    expect(lohn).toEqual([]);
  });
});

describe("⓪ Mein Zwilling : droits non lus (I161f, réuni)", () => {
  it("constat (clé AUS) : droits non lus → l'en-tête dit « Keine eigene Aufgabe offen » sous « Rechte nicht gelesen »", () => {
    const s = mz({ rechte: false });
    expect(s.text).toContain("Rechte nicht gelesen");
    expect(s.satz).toMatch(/^Keine eigene Aufgabe offen/);
  });
  it("clé AN : droits non lus → « Noch nicht vollständig geprüft » + le motif (STRENG = arbre patché)", () => {
    const s = mz({ rechte: false, karte: { [ECHT]: "an", [V2_MZ_RECHTE]: "an" } });
    if (STRENG_MZ) {
      expect(s.satz).toBe("Noch nicht vollständig geprüft");
      expect(s.text).toContain(RECHTE_GRUND);
      expect(s.text).not.toMatch(/Keine eigene Aufgabe offen/);
    } else {
      expect(s.satz).toMatch(/^Keine eigene Aufgabe offen/);
    }
  });
});

describe("① Heute zuerst : droits non lus", () => {
  it("constat (clé AUS) : droits non lus → « Heute keine eigenen Schritte oder Aufträge offen », le FAUX « rien à faire »", () => {
    const s = hz({ rechte: false });
    expect(s.satz).toBe(FALSCH_NICHTS);
    expect(s.text).not.toMatch(/Nicht gelesen: Dossiers/);
  });
  it("contre-épreuve du constat : droits lus, même relevé → V2 compte les tâches (le « rien » vient bien des droits)", () => {
    const s = hz();
    expect(s.satz).toMatch(/^\d+ eigene Schritte? heute offen$/);
  });
  it("clé AN : droits non lus → « Eigene Aufgaben noch nicht vollständig geprüft » · « Nicht gelesen: Dossiers » (STRENG = arbre patché)", () => {
    const s = hz({ rechte: false, karte: { ...BASIS, [V2_MZ_RECHTE]: "an" } });
    if (STRENG) {
      expect(s.satz).toBe(KOPF_UNVOLLSTAENDIG);
      expect(s.text).toContain("Nicht gelesen: Dossiers");
      expect(s.text).toContain("Erneut prüfen");
      expect(s.text).not.toContain(FALSCH_NICHTS);
    } else {
      expect(s.satz).toBe(FALSCH_NICHTS);   // sans le patch C1, la clé n'est pas montée dans HeuteZuerst
    }
  });
  it("suite (concept:v2_audit_10_4_suite_1219 AN) : clé AN, droits non lus → « Eigene Aufgaben: nicht gelesen (Dossiers) » (STRENG)", () => {
    const s = hz({ rechte: false, karte: { ...BASIS, [V2_AUDIT_104_SUITE]: "an", [V2_MZ_RECHTE]: "an" } });
    if (STRENG) expect(s.text).toContain("Eigene Aufgaben: nicht gelesen (Dossiers)");
    else expect(s.text).not.toContain("Eigene Aufgaben: nicht gelesen");
  });
  it("aucune valeur de la copie sous echte_daten AN, droits lus ou non", () => {
    for (const rechte of [true, false]) expect(kopieMarken(hz({ rechte, karte: { ...BASIS, [V2_MZ_RECHTE]: "an" } }).html)).toEqual([]);
  });
});

describe("② lecture incomplète ET tâches : l'en-tête (concept §10.2)", () => {
  const QN = echtStand({ qualis: null });
  it("constat MZ (clé AUS) : « 5 eigene Aufgaben offen » au-dessus de « Noch nicht vollständig geprüft »", () => {
    const s = mz({ stand: QN });
    expect(s.satz).toMatch(/^\d+ eigene Aufgaben? offen$/);
    expect(s.text).toContain("Noch nicht vollständig geprüft");
    expect(s.text).toContain("Quelle nicht gelesen: Qualifikationen");
  });
  it("MZ clé AN : l'en-tête dit « Eigene Aufgaben noch nicht vollständig geprüft » ; les tâches restent listées (§10.7) (STRENG)", () => {
    const aus = mz({ stand: QN });
    const s = mz({ stand: QN, karte: { [ECHT]: "an", [V2_MZ_RECHTE]: "an" } });
    if (STRENG_MZ) {
      expect(s.satz).toBe(KOPF_UNVOLLSTAENDIG);
      expect(s.text).toContain("Quelle nicht gelesen: Qualifikationen");
      expect(s.html.replace(/data-v2mz="satz"[^>]*>[^<]*</, "")).toBe(aus.html.replace(/data-v2mz="satz"[^>]*>[^<]*</, ""));   // seul l'en-tête change
    } else {
      expect(s.html).toBe(aus.html);
    }
  });
  it("③ I169 — Heute zuerst hors suite : Dossiers non lus, tâches trouvées → clé AN : « Eigene Aufgaben noch nicht vollständig geprüft » (I169_STRENG = arbre patché, ligne 124) ; sinon le résiduel « N eigene Schritte heute offen »", () => {
    const aus = hz({ stand: QN, start: ZWEI });
    expect(aus.satz).toMatch(/^\d+ eigene Schritte? heute offen$/);
    expect(aus.text).toContain("Nicht gelesen: Dossiers");
    const an = hz({ stand: QN, start: ZWEI, karte: { ...BASIS, [V2_MZ_RECHTE]: "an" } });
    if (STRENG124) {
      expect(an.satz).toBe(KOPF_UNVOLLSTAENDIG);
      expect(an.text).toContain("Nicht gelesen: Dossiers");
      expect(an.text).not.toMatch(/eigene Schritte? heute offen/);
      const ohneSatz = (x) => x.html.replace(/data-v2hz="satz">[^<]*</, "");
      expect(ohneSatz(an)).toBe(ohneSatz(aus));   // seul l'en-tête change
    } else {
      expect(an.satz).toBe(aus.satz);   // sans le patch I169, la ligne 124 n'est pas montée
    }
    expect(an.text).toContain("Bestätigung nachfassen"); expect(an.text).toContain("Meine Aufgaben öffnen");   // les étapes exploitables restent montrées (§10.7)
  });
  it("③ pur : schirmMitKopf — AUS → même objet ; AN, complet ou sans étape → même objet ; AN, incomplet avec étapes → l'en-tête du concept", () => {
    const s = { satz: "2 eigene Schritte heute offen", eigene: 2, vollstaendig: false, fehlt: ["Dossiers"], unvollstaendigText: "Nicht gelesen: Dossiers." };
    schalterLeserSetzen(() => ({ [ECHT]: "an" }));
    expect(schirmMitKopf(s)).toBe(s);
    schalterLeserSetzen(() => ({ [ECHT]: "an", [V2_MZ_RECHTE]: "aus" }));
    expect(schirmMitKopf(s)).toBe(s);
    schalterLeserSetzen(() => ({ [ECHT]: "an", [V2_MZ_RECHTE]: "an" }));
    expect(schirmMitKopf(s)).toEqual({ ...s, satz: KOPF_UNVOLLSTAENDIG });
    for (const x of [{ ...s, vollstaendig: true }, { ...s, eigene: 0, satz: KOPF_UNVOLLSTAENDIG }, null]) expect(schirmMitKopf(x)).toBe(x);
    schalterLeserSetzen(() => ({ [V2_MZ_RECHTE]: "an" }));
    expect(schirmMitKopf(s)).toBe(s);   // echte_daten absente : rien
  });
  it("contre-épreuve : lecture complète, clé AN → l'en-tête compte les tâches, HTML identique à AUS (MZ et Heute zuerst)", () => {
    expect(mz({ karte: { [ECHT]: "an", [V2_MZ_RECHTE]: "an" } }).html).toBe(mz().html);
    expect(mz().satz).toMatch(/^\d+ eigene Aufgaben? offen$/);
    expect(hz({ start: ZWEI, karte: { ...BASIS, [V2_MZ_RECHTE]: "an" } }).html).toBe(hz({ start: ZWEI }).html);
  });
  it("pur : AUS → même objet ; AN, complet ou sans tâche → même objet ; AN, incomplet avec tâches → l'en-tête du concept", () => {
    const m = { satz: "5 eigene Aufgaben offen", eigene: 5, unvollstaendig: { text: "Noch nicht vollständig geprüft" } };
    schalterLeserSetzen(() => ({ [ECHT]: "an" }));
    expect(mitKopf(m)).toBe(m);
    schalterLeserSetzen(() => ({ [ECHT]: "an", [V2_MZ_RECHTE]: "an" }));
    expect(mitKopf(m)).toEqual({ ...m, satz: KOPF_UNVOLLSTAENDIG });
    for (const x of [{ ...m, unvollstaendig: null }, { ...m, eigene: 0 }]) expect(mitKopf(x)).toBe(x);
    const leer = { ...m, eigene: 0, satz: "Noch nicht vollständig geprüft", leer: { text: "Keine eigene Aufgabe offen" } };
    expect(mitKopf(leer)).toEqual({ ...leer, leer: null });   // lecture incomplète, aucune tâche : la conclusion dépendante est retirée
    const ganz = { ...leer, unvollstaendig: null }; expect(mitKopf(ganz)).toBe(ganz);
    schalterLeserSetzen(() => ({ [V2_MZ_RECHTE]: "an" }));
    expect(mitKopf(m)).toBe(m);   // echte_daten absente : rien
    expect(RECHTE_GRUND).toMatch(/^Rechte nicht gelesen/);
  });
});

describe("AUS = octet", () => {
  it("sans la clé ou avec « aus » : le même HTML (Heute zuerst et MZ ; droits non lus, relevé absent, incomplet, copie)", () => {
    const faelle = [{ rechte: false }, { stand: null }, { stand: echtStand({ qualis: null }), start: ZWEI }, { karte: { [V2_AUDIT_104]: "an", [V2_ECRAN_MZ]: "an" } }];
    for (const o of faelle) {
      const k = o.karte || BASIS;
      expect(hz({ ...o, karte: { ...k, [V2_MZ_RECHTE]: "aus" } }).html).toBe(hz({ ...o, karte: k }).html);
      const km = o.karte ? {} : { [ECHT]: "an" };
      const { start, ...om } = o; void start;
      expect(mz({ ...om, karte: { ...km, [V2_MZ_RECHTE]: "aus" } }).html).toBe(mz({ ...om, karte: km }).html);
    }
  });
  it("audit 10.4 éteint : HeuteZuerst rend l'élément d'hier, clé AN ou non", () => {
    const k = { [ECHT]: "an", [V2_ECRAN_MZ]: "an" };
    expect(hz({ rechte: false, karte: { ...k, [V2_MZ_RECHTE]: "an" } }).html).toBe(hz({ rechte: false, karte: k }).html);
    expect(hz({ karte: k }).html).toBe('<p id="alt">hier</p>');
  });
});
