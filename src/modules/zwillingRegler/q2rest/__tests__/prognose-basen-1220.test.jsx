// ============================================================
//  V2 · PROGNOSE GEGEN IST, DEUX BASES · banc (compte 3, 20.12.2026) — concept 2.4 (l. 169), clé concept:v2_prognose_ist_1220.
//  ① clé AN (avec concept:v2_echte_daten_1217 AN) : l'exigence est tenue — la prévision gardée est comparée SÉPARÉMENT au plan relu plus tard
//    et à l'exécution documentée ; le bloc dit lequel des deux est disponible ; l'exécution non lue → « nicht gelesen » (jamais 0, jamais le plan)
//  ② clé AUS (absente, « aus », autre valeur, illisible, AN sans données réelles) : l'app est celle de la prod 437ee538df à l'octet. Les « avant »
//    sont CALCULÉS ICI à l'exécution : le fichier de la prod est lu par `git show 437ee538df:<chemin>` ; PrognoseIstKarte.jsx doit lui être
//    identique, Vorausblick.jsx et bildschirme.js ne diffèrent que par les éditions nommées (chacune ne change rien clé AUS)
//  ③ lecture seule : aucune écriture, aucun réseau dans les fichiers du lot ; ④ texte : ni paie, ni motif d'absence, ni px, ni select
//  Données INVENTÉES, aucun nom de personne. Jours ISO seulement : même résultat en TZ=UTC et TZ=Europe/Berlin.
// ============================================================
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import * as F from "../../../../data/backendFlag.js";
import { prognoseGegenIst as zweiBasen } from "../../../v2/bildschirme/bildschirme.js";
import { PROGNOSE_IST_SCHALTER, prognoseBasenAn, basenSicht, BASEN_TEXT } from "../prognoseBasen.js";
import PrognoseBasenKarte, { BasenAnsicht } from "../PrognoseBasen.jsx";
import Vorausblick from "../../etape6/components/Vorausblick.jsx";

const PROD = "437ee538df";
const ECHT = "concept:v2_echte_daten_1217";
const VB = "zwilling:ablauf_kontrolle_1213";
const PI = "n3:q2_reste_1213";
const karte = (k) => { F._readFromFuerBank(k); schalterLeserSetzen(() => k); };
afterEach(() => { F._readFromFuerBank({}); schalterLeserSetzen(null); });
const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

// ---- la sortie de la carte d'hier (prognoseIst.js#prognoseGegenIst), forme réelle, données inventées
const abd = (stand, p, i) => ({ stand, prognose: { bedarf: 12, kapazitaet: 12 - p, defizit: p }, genommenAm: "2026-11-24", vorlaufTage: 14, ...(i == null ? {} : { ist: { bedarf: 12, kapazitaet: 12 - i, defizit: i } }) });
const abw = (stand, p, i) => ({ stand, prognose: { sicher: { personen: p, tage: p * 3 }, moeglich: { personen: 0, tage: 0 } }, genommenAm: "2026-11-24", vorlaufTage: 14, ...(i == null ? {} : { ist: { sicher: { personen: i, tage: i * 3 }, moeglich: { personen: 0, tage: 0 } } }) });
const KEINE = { stand: "keine_prognose", satz: "keine Prognose gespeichert." };
const V = { stand: "gemessen", wochen: [
  { montag: "2026-12-07", kw: 50, isoJahr: 2026, arten: { abdeckung: abd("verglichen", 3, 2), abwesenheit: abw("verglichen", 2, 2) } },
  { montag: "2026-11-30", kw: 49, isoJahr: 2026, arten: { abdeckung: abd("ist_nicht_gemessen", 4), abwesenheit: KEINE } },
  { montag: "2026-11-23", kw: 48, isoJahr: 2026, arten: { abdeckung: KEINE, abwesenheit: KEINE } },
] };

describe("① clé AN : deux bases séparées, laquelle existe", () => {
  const s = basenSicht(V);
  const abdWochen = s.arten.find((a) => a.art === "abdeckung").wochen;
  it("la semaine lue : plan relu = compare, exécution documentée = nicht gelesen ; le bloc dit « nur … verfügbar »", () => {
    expect(abdWochen.map((w) => w.kw)).toEqual([50, 49]);   // KW 48 sans prévision gardée : rien à comparer
    const w = abdWochen[0];
    expect(w.vergleiche.map((x) => x.key)).toEqual(["plan", "ausfuehrung"]);
    expect(w.vergleiche[0].text).toBe("gegen den später gelesenen Plan: Prognose 3 Schichten · Ist 2 Schichten · Abweichung -1 Schichten");
    expect(w.vergleiche[1].text).toBe("gegen die dokumentierte Ausführung: nicht gelesen");
    expect(w.verfuegbar).toEqual(["plan"]);
    expect(w.text).toBe("nur gegen den später gelesenen Plan verfügbar · getrennt, nie zusammengezählt");
  });
  it("plan non lu (Ist nicht gemessen) ET exécution non lue : « kein Vergleich verfügbar », jamais 0", () => {
    const w = abdWochen[1];
    expect(w.vergleiche.map((x) => x.stand)).toEqual(["nicht gelesen", "nicht gelesen"]);
    expect(w.verfuegbar).toEqual([]); expect(w.text).toContain("kein Vergleich verfügbar");
    expect(JSON.stringify(w)).not.toMatch(/Ist 0 /);
  });
  it("Abwesenheiten : personnes, pas de Schichten", () => {
    const w = s.arten.find((a) => a.art === "abwesenheit").wochen[0];
    expect(w.vergleiche[0].text).toBe("gegen den später gelesenen Plan: Prognose 2 Personen · Ist 2 Personen · Abweichung 0 Personen");
  });
  it("l'hôte fournit l'exécution documentée → deux comparaisons séparées, « beide Vergleiche verfügbar », jamais additionnées", () => {
    const mit = basenSicht(V, { ausfuehrung: (art, montag) => (art === "abdeckung" && montag === "2026-12-07" ? 4 : null) });
    const w = mit.arten.find((a) => a.art === "abdeckung").wochen[0];
    expect(w.vergleiche[1].text).toBe("gegen die dokumentierte Ausführung: Prognose 3 Schichten · Ist 4 Schichten · Abweichung +1 Schichten");
    expect(w.verfuegbar).toEqual(["plan", "ausfuehrung"]); expect(w.text).toContain("beide Vergleiche verfügbar");
    const w49 = mit.arten.find((a) => a.art === "abdeckung").wochen[1];
    expect(w49.vergleiche[1].stand).toBe("nicht gelesen");   // pour cette semaine l'hôte n'a rien lu
  });
  it("une lecture de l'exécution qui échoue → « nicht gelesen », la carte reste", () => {
    const k = basenSicht(V, { ausfuehrung: () => { throw new Error("boom"); } });
    expect(k.arten[0].wochen[0].vergleiche[1].stand).toBe("nicht gelesen");
  });
  it("carte d'hier absente, tombée ou illisible → « Prognose gegen Ist nicht gelesen »", () => {
    for (const x of [null, { fehler: true }, { wochen: "kaputt" }, 3]) { const r = basenSicht(x); expect(r.stand).toBe("nicht gelesen"); expect(r.text).toBe(BASEN_TEXT.nicht_gelesen); expect(r.arten).toEqual([]); }
  });
  it("aucune semaine avec prévision → « Noch keine Woche … » (une lecture vide est lue)", () => {
    expect(basenSicht({ stand: "gemessen", wochen: [] }).text).toBe(BASEN_TEXT.keine);
  });
  it("le moteur : « Std. » par défaut inchangé ; l'unité n'est qu'une option", () => {
    const o = { prognose: { stunden: 280.5 }, plan: { stunden: 270, gelesen: true }, ausfuehrung: { stunden: 211.5, gelesen: true }, abgeschlossen: true };
    expect(zweiBasen(o).vergleiche[0].text).toBe("gegen den später gelesenen Plan: Prognose 280,5 Std. · Ist 270 Std. · Abweichung -10,5 Std.");
    expect(zweiBasen({ ...o, einheit: "Std." })).toEqual(zweiBasen(o));
  });
  it("rendu : titre, deux phrases, aucun identifiant ; v non encore calculé → rien (la carte d'hier dit « Wird berechnet »)", () => {
    const t = text(renderToStaticMarkup(createElement(BasenAnsicht, { sicht: s })));
    expect(t).toContain("Zwei Vergleichsbasen"); expect(t).toContain("KW 50"); expect(t).toContain("gegen die dokumentierte Ausführung: nicht gelesen");
    expect(t).toContain("Deckung (Lücke in Schichten)"); expect(t).toContain("Abwesenheiten (sicher abwesende Personen)");
    expect(t).not.toMatch(/\b(undefined|null|NaN|\[object)\b|[0-9a-f]{8}-[0-9a-f]{4}/);
    expect(renderToStaticMarkup(createElement(PrognoseBasenKarte, { v: undefined }))).toBe("");
    expect(text(renderToStaticMarkup(createElement(PrognoseBasenKarte, { v: { fehler: true } })))).toContain("Prognose gegen Ist nicht gelesen");
  });
});

describe("② la clé : seul « an » ET des données réelles allument", () => {
  it("absente, « aus », autre valeur, illisible → éteinte", () => {
    karte({}); expect(prognoseBasenAn()).toBe(false);
    karte({ [PROGNOSE_IST_SCHALTER]: "aus", [ECHT]: "an" }); expect(prognoseBasenAn()).toBe(false);
    karte({ [PROGNOSE_IST_SCHALTER]: "ja", [ECHT]: "an" }); expect(prognoseBasenAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("illisible"); }); expect(prognoseBasenAn()).toBe(false);
  });
  it("AN sans concept:v2_echte_daten_1217 → éteinte ; avec → allumée", () => {
    karte({ [PROGNOSE_IST_SCHALTER]: "an" }); expect(prognoseBasenAn()).toBe(false);
    karte({ [PROGNOSE_IST_SCHALTER]: "an", [ECHT]: "aus" }); expect(prognoseBasenAn()).toBe(false);
    karte({ [PROGNOSE_IST_SCHALTER]: "an", [ECHT]: "an" }); expect(prognoseBasenAn()).toBe(true);
  });
});

// ---- ② l'octet : les « avant » sont lus dans git, à l'exécution
const prod = (chemin) => execFileSync("git", ["show", `${PROD}:${chemin}`], { encoding: "utf8", maxBuffer: 1 << 25 });
const aktuell = (chemin) => fs.readFileSync(new URL(`../../../../../${chemin}`, import.meta.url), "utf8");
const KARTE = "src/modules/zwillingRegler/q2rest/PrognoseIstKarte.jsx";
const VORAUS = "src/modules/zwillingRegler/etape6/components/Vorausblick.jsx";
const MOTOR = "src/modules/v2/bildschirme/bildschirme.js";

// R8 / R13 (A1, 23.12.2026) : correction sans clé — la Deckung et la Machbarkeit se taisent quand les Nachweise ne sont pas lisibles. Liste fermée.
const R8 = [
  ["rolle.js\"; import { vorausblickSicht } f", "rolle.js\"; import { medizinVorab } from \"../../../verwaltung/medizinUrteil.js\"; import { nichtLesbar, gross } from \"../../../../lib/nichtLesbar1223.js\"; import { vorausblickSicht } f"],
  ["aufGegenPlan(abl) };", "aufGegenPlan(abl) }; const { grund } = raus.abdeckung;   // R8 (23.12.2026) : la Machbarkeit juge les mêmes Nachweise — sans eux, elle se tait aussi"],
  ["o2 = { machbarkeit: machbarkeitJeKw({ wo", "o2 = { machbarkeit: grund ? { stand: NICHT_GEMESSEN, grund, wochen: [] } : machbarkeitJeKw({ wo"],
  ["        const r = vorausblickRechnen(q(), f); { if (lebt) setD(r)", "        const r = await medizinVorab(() => vorausblickRechnen(q(), f)); { if (lebt) setD(r)"],
  [" {ab.stand === NICHT_GEMESSEN ? <p className=\"z6v-hinweis\">{tt(\"Nicht gemessen — der Wochenplan ist nicht geladen.\")}</p", " {ab.stand === NICHT_GEMESSEN ? <p className=\"z6v-hinweis\">{nichtLesbar(ab) ? `${tt(gross(nichtLesbar(ab).kurz))} — ${tt(nichtLesbar(ab).satz)}` : tt(\"Nicht gemessen — der Wochenplan ist nicht geladen.\")}</p"],
  // A1 (de152eec4da) : le dossier pas encore lu se dit, et le calcul se refait dès qu'il est là au lieu d'attendre cinq minutes
  ["vorausblickMelden } from \"../../q2/bandPrognose.js\"; /*", "vorausblickMelden } from \"../../q2/bandPrognose.js\"; import { dossierDa, nochOffen } from \"../../q2/vorausNachholen1223.js\"; /*"],
  ["{ abdeckung: abdeckung4Wochen(bedarf), ablauf", "{ abdeckung: vw.laedt === true ? { stand: NICHT_GEMESSEN, grund: \"laedt\", wochen: [] } : abdeckung4Wochen(bedarf), ablauf"],
  ["    let lebt = true;\n    const rechne = async", "    let lebt = true, spaeter = 0; const nochmal = (ms) => { clearTimeout(spaeter); if (lebt) spaeter = setTimeout(() => (dossierDa(((quelleRef.current && quelleRef.current()) || {}).vw) ? rechne() : nochmal(1500)), ms); };   // 23.12 : le dossier pas encore lu → on refait dès qu'il est là, sans attendre 5 minutes\n    const rechne = async"],
  ["vorausblickMelden(r); }", "vorausblickMelden(r); if (nochOffen(r)) nochmal(dossierDa((qv || {}).vw) ? 30000 : 1500); }"],
  ["clearTimeout(t); clearInterval(iv)", "clearTimeout(t); clearTimeout(spaeter); clearInterval(iv)"],
  // C4 (23.12, serveur coupé) : une source tombée arrive comme « nicht gemessen », et le calcul se refait quand elle revient
  ["const q = () => (qv = q0());", "const q = () => (qv = quellenEhrlich(q0()));"],
  ["lvDaten = await lvCockpitLesen();", "lvDaten = lvEhrlich(await lvCockpitLesen());"],
  ["  const hatQuelle = !!quellen;\n", "  const hatQuelle = !!quellen, gelesen = usePlanUngelesen();\n"],
  ["fabriken, piAn, prognoseIstPorte]);", "fabriken, piAn, prognoseIstPorte, gelesen]);"],
  ["import { vorausblickSicht } f", "import { quellenEhrlich, lvEhrlich } from \"../quellenEhrlich1223.js\"; import { usePlanUngelesen } from \"../../../../lib/planUngelesenHook.js\"; import { vorausblickSicht } f"],
  // JUMEAU-2 (24.12) : « nur für Einsatzleitung und Verwaltung » a son bouton pour le leur demander
  ["import { nichtLesbar, gross }", "import FragWerEsWeiss from \"../../../planenSmart/gemeinsam/FragWerEsWeiss.jsx\"; import { nichtLesbar, gross }"],
  ["{ab.stand === NICHT_GEMESSEN ? <p className=\"z6v-hinweis\">", "{ab.stand === NICHT_GEMESSEN ? <><p className=\"z6v-hinweis\">"],
  ["tt(\"Nicht gemessen — der Wochenplan ist nicht geladen.\")}</p> : (", "tt(\"Nicht gemessen — der Wochenplan ist nicht geladen.\")}</p><FragWerEsWeiss grund={ab.grund} /></> : ("],
];

describe("③ clé AUS = l'octet de la prod 437ee538df", () => {
  it("PrognoseIstKarte.jsx : identique à la prod, caractère pour caractère", () => {
    expect(prod(KARTE).length).toBeGreaterThan(5000);
    expect(aktuell(KARTE)).toBe(prod(KARTE));
  });
  it("Vorausblick.jsx = la prod + six éditions nommées (maFunktionen, dossierGelesen, maFunktionen, deux imports, un « {null} » clé AUS, une carte de plus clé AUS)", () => {
    const a = 'import { prognoseIstAn } from "../../q2rest/prognoseIst.js"; import PrognoseIstKarte from "../../q2rest/PrognoseIstKarte.jsx";';
    const b = "<>{karte}<PrognoseIstKarte v={vg} /></>";
    const p = prod(VORAUS);
    expect(p).toContain(a); expect(p).toContain(b);
    const erwartet = p.replace(a, a + ' import { prognoseBasenAn } from "../../q2rest/prognoseBasen.js"; import PrognoseBasenKarte from "../../q2rest/PrognoseBasen.jsx";   // V2 (20.12) : concept:v2_prognose_ist_1220 (AUS : jamais monté)')
      // C4 23.12 : planspiel:prognose_datiert_1223 (AUS : mitVergleich rend mitIst tel quel)
      .replace('PrognoseBasenKarte from "../../q2rest/PrognoseBasen.jsx";', (x) => x + ' import { datiertAn } from "../../q2rest/prognoseDatiert.js"; import PrognoseDatiertKarte from "../../q2rest/PrognoseDatiertKarte.jsx";')
      .replace(/ {2}const mitVergleich = (.*)\n/, (_x, l) => `  const mitIst = ${l}\n  const mitVergleich = (karte) => (datiertAn() ? <>{mitIst(karte)}<PrognoseDatiertKarte /></> : mitIst(karte));   // C4 23.12 : planspiel:prognose_datiert_1223 — AUS : la ligne d'au-dessus, seule\n`)
      .replace(b, "<>{karte}<PrognoseIstKarte v={vg} />{prognoseBasenAn() ? <PrognoseBasenKarte v={vg} /> : null}</>")
      // A5 26.12 : la comparaison du jour se charge après les chiffres de la Lage (lib/nachDerLage.js)
      .replace('import { useEffect, useRef, useState } from "react";', (x) => x + ' import { ladenNachDerLage } from "../../../../lib/nachDerLage.js";').replace('await import("../../q2rest/prognoseIstLaden.js")', 'await ladenNachDerLage(() => import("../../q2rest/prognoseIstLaden.js"))')
      // C2-VITESSE 23.12 : le même calcul une seule fois par passage (r repris au lieu d'un second vorausblickRechnen), la semaine lue en mémoire (même liste)
      .replace("{ const r = vorausblickRechnen(q(), f); if (lebt)", "const r = vorausblickRechnen(q(), f); { if (lebt)").replace("d: vorausblickRechnen(qv, f), ", "d: r, ")
      .replace("{ weekEinsaetze }]", "{ weekEinsaetzeGemerkt }]").replace('import("../../../../lib/woche.js")]);', 'import("../../../../lib/weekEinsaetzeCache.js")]);').replace("weekEinsaetze(w).length", "weekEinsaetzeGemerkt(w).length");
    const mitR8 = R8.reduce((x, [alt, neu]) => { expect(x.split(alt)).toHaveLength(2); return x.replace(alt, () => neu); }, erwartet)
      // MA-3 23.12 : « Kein … » nur, wenn der Plan gelesen ist (lib/planUngelesen.js#leerSatz)
      .replace('import { useEffect, useRef, useState } from "react";', (x) => 'import { leerSatz } from "../../../../lib/planUngelesen.js"; ' + x)
      .replace('tt("Kein Bedarf in den nächsten 4 Wochen geplant.")', 'tt(leerSatz("Kein Bedarf in den nächsten 4 Wochen geplant."))').replace('tt("Kein Nachweis läuft vor einem geplanten Einsatz ab.")', 'tt(leerSatz("Kein Nachweis läuft vor einem geplanten Einsatz ab."))');
    // C2 23.12 (C2-BAUSTELLE-GANZ) : ein nicht gelesenes Personaldossier zählt nicht als leer — ein Import, eine Bedingung
    const c2 = (x) => { expect(x).toContain(' import { dossierGelesen } from "../../../verwaltung/dossierGelesen.js";'); expect(x).toContain("abl = q && q.vw && !dossierGelesen(vw) ? null : vorschau({ weeks");
      return x.replace(' import { dossierGelesen } from "../../../verwaltung/dossierGelesen.js";', "").replace("abl = q && q.vw && !dossierGelesen(vw) ? null : vorschau({ weeks", "abl = vorschau({ weeks"); };
    // MA-TELEFON 23.12 (R24) : la Lage compte avec les fonctions du personnel, comme la carte du Wochenplan
    const r24 = (x) => { const neu = " maFunktionen: vw.maFunktionen || null,", rem = "   // R24 : les fonctions du personnel, comme la carte du Wochenplan"; expect(x.split(neu)).toHaveLength(2); return x.replace(neu, "").replace(rem, ""); };
    expect(c2(r24(aktuell(VORAUS)))).toBe(mitR8);
  });
  it("bildschirme.js = la prod + le paramètre « einheit » (défaut « Std. ») : aucune autre ligne ne change", () => {
    const p = prod(MOTOR);
    const e1 = "export function prognoseGegenIst({ prognose = null, plan = null, ausfuehrung = null, abgeschlossen = false } = {}) {";
    const e2 = "text: `${titel}: Prognose ${de(p)} Std. · Ist ${de(ist)} Std. · Abweichung ${ab > 0 ? \"+\" : \"\"}${de(ab)} Std.` };";
    expect(p).toContain(e1); expect(p).toContain(e2);
    const heute = aktuell(MOTOR);
    expect(heute.replace("abgeschlossen = false, einheit = \"Std.\" } = {}) {   // einheit (20.12, concept:v2_prognose_ist_1220) : défaut « Std. » = la sortie d'hier, au caractère près", "abgeschlossen = false } = {}) {")
      .replace("${de(p)} ${einheit} · Ist ${de(ist)} ${einheit} · Abweichung ${ab > 0 ? \"+\" : \"\"}${de(ab)} ${einheit}`", "${de(p)} Std. · Ist ${de(ist)} Std. · Abweichung ${ab > 0 ? \"+\" : \"\"}${de(ab)} Std.`")
      .replace(" * @param o.einheit      l'unité des valeurs dans les textes (défaut « Std. » ; « Schichten », « Personen » pour les cartes de la Vorausblick)\n", "")).toBe(p);
  });
  const AUS = [["absente", {}], ["aus", { [PROGNOSE_IST_SCHALTER]: "aus", [ECHT]: "an" }], ["autre valeur", { [PROGNOSE_IST_SCHALTER]: "x", [ECHT]: "an" }],
    ["AN sans données réelles", { [PROGNOSE_IST_SCHALTER]: "an" }], ["données réelles seules", { [ECHT]: "an" }]];
  const START = { abdeckung: { stand: "gemessen", fehlend: [], wochen: [{ kw: 51, isoJahr: 2026, bedarf: 12, kapazitaet: 9, defizit: 3, funktionen: [{ funktion: "SAKRA", defizit: 3 }], ton: "gefahr" }] },
    ablauf: { stand: "gemessen", schichten: 0, treffer: [] } };
  for (const [nom, k] of AUS) {
    it(`${nom} : le Vorausblick (classique et premium) rend ce qu'il rend sans la clé, aucun bloc « Zwei Vergleichsbasen »`, () => {
      for (const extra of [{}, { "zwilling:premium_ueberall_1213": "an" }]) {
        karte({ [VB]: "an", [PI]: "an", ...extra });
        const ohne = renderToStaticMarkup(createElement(Vorausblick, { start: START }));
        karte({ [VB]: "an", [PI]: "an", ...extra, ...k });
        const mit = renderToStaticMarkup(createElement(Vorausblick, { start: START }));
        expect(mit.length).toBeGreaterThan(500);
        expect(mit).toBe(ohne); expect(mit).not.toContain("Zwei Vergleichsbasen");
        expect(mit).toContain("Prognose gegen Ist");   // la carte d'hier est bien là
      }
    });
  }
  it("contre-épreuve : clé AN + données réelles → le bloc existe quand la carte d'hier a ses chiffres (BasenAnsicht)", () => {
    const html = renderToStaticMarkup(createElement(PrognoseBasenKarte, { v: V }));
    expect(html).not.toBe(""); expect(text(html)).toContain("Zwei Vergleichsbasen");
  });
});

describe("④ lecture seule, texte propre", () => {
  const dir = new URL("..", import.meta.url).pathname;
  const quellen = ["prognoseBasen.js", "PrognoseBasen.jsx"].map((f) => fs.readFileSync(dir + f, "utf8"));
  it("aucun appel d'écriture ni réseau", () => {
    for (const q of quellen) expect(q).not.toMatch(/\.(rpc|insert|update|upsert|delete|schreiben|merken)\(|\bfetch\(|supabase/);
  });
  it("ni select, ni px (sauf 1px), ni lookbehind ; aucune paie, aucun motif d'absence, aucun Projekte", () => {
    const verboten = new RegExp([["Lo", "hn"].join(""), "Gehalt", "Brutto", "Urlaubsgrund", "Krankheit", "Projekte"].join("|"), "i");
    for (const q of quellen) {
      expect(q).not.toMatch(/<select|\(\?<[=!]/); expect((q.replace(/\b1px\b/g, "").match(/\d\s?px\b/g) || []).length).toBe(0);
      expect(q).not.toMatch(verboten);
    }
  });
});
