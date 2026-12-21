// V2-TERRAIN · ZielVier (essai, 19.12.2026) — « Gleiches Ziel, vier Blickwinkel » avec concept:v2_echte_daten_1217 AN :
//   ① ziel_echt AN (toutes les clés V2 AN), plan réel lu, chaque profil : le bloc est là, sur le plan réel ;
//      0 « Übung auf erfundenen Daten », 0 Baustelle A/B/C, 0 « erfunden », 0 « Kopie », 0 v2·36cd ;
//      chaque colonne : une valeur mesurée ou « nicht gemessen » / « Nicht gelesen »
//   ② ziel_echt AN, plan réel PAS chargé : rien de l'exercice (le bloc dit « nicht gelesen » ou n'est pas là)
//   ③ ziel_echt AUS : le bloc n'est pas rendu (hotfix7 : jamais l'exercice avec echte AN)
//   ④ echte_daten AUS : l'exercice d'hier, à l'identique (l'Übung est là)
// TZ : UTC et Europe/Berlin.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { appStandMelden, _appStandLeeren } from "../appStand.js";
import { _laufLeeren } from "../echt.js";
import { V2_ZIEL_ECHT_SCHALTER } from "../../ansicht/zwilling/zielEcht.jsx";
import { V2Steuerung } from "../../ansicht/zwilling/V2Zwilling.jsx";
import { echtStand } from "./_echtWelt.js";
import { alsProfil, rechteLeeren } from "./_rechte.js";

const WURZEL = process.cwd();
const ALLE_V2 = (() => {
  const aus = new Set();
  // Paie intouchable : le chemin est testé AVANT toute lecture (PAIE_NAME de docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs) ;
  // rien dont le chemin contient « lohn » (dossier ou fichier, toute casse) n'est parcouru ni lu. Un fichier de paie n'est donc jamais ouvert par ce banc.
  const PAIE_NAME = /(^|\/)lohn[^/]*$|(^|\/)lohnsaetze[^/]*$|^src\/modules\/lohn\/|^src\/lib\/lohn|(^|\/)(AbwesenheitenView\.jsx|woche\.js|vertretungQuelle\.js|lohnPruefung\.js|maLohnSicht\.js)$/;
  const geh = (d) => { for (const n of fs.readdirSync(d)) { const p = path.join(d, n); const rel = path.relative(WURZEL, p).split(path.sep).join("/");
    if (fs.statSync(p).isDirectory()) { if (n !== "__tests__" && !/lohn/i.test(rel)) geh(p); }
    else if (/\.(js|jsx)$/.test(n) && !PAIE_NAME.test(rel) && !/lohn/i.test(rel)) for (const m of fs.readFileSync(p, "utf8").matchAll(/"(concept:v2_[a-z0-9_]+)"/g)) aus.add(m[1]); } };
  geh(path.join(WURZEL, "src"));
  return [...aus].filter((k) => !/lohn/i.test(k));
})();
// K-STEUERUNG-ECHT (c3) : concept:v2_steuerung_echt_1219 montre AUSSI le bloc réel (jamais l'exercice) ; « ziel AUS » = les DEUX clés
// réelles AUS, sauf `steuerungEcht` explicite (③bis).
const karte = ({ echt, ziel, steuerungEcht = ziel }) => { const k = {}; for (const s of ALLE_V2) k[s] = "an"; k["concept:v2_echte_daten_1217"] = echt ? "an" : "aus"; k[V2_ZIEL_ECHT_SCHALTER] = ziel ? "an" : "aus"; k["concept:v2_steuerung_echt_1219"] = steuerungEcht ? "an" : "aus"; schalterLeserSetzen(() => k); };
afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); _laufLeeren(); rechteLeeren(); });

const ANKER = 'data-anker="v2.steuerung.ziel"';
const SPUR = /Übung auf erfundenen Daten|erfunden|Kopie|Baustellen? [ABC](?![\p{L}\d])|v2·36cd/u;
const steuerung = () => r(h(V2Steuerung, { tabs: [] }));
const block = (html) => { const i = html.indexOf(ANKER); return i < 0 ? null : html.slice(i, i + html.slice(i).indexOf('class="v2z-vier"') + 4000); };
const PROFILE = ["chefin", "einsatzleiter", "teamleiter", "verwaltung", "disposition", "fuhrpark"];

describe("① echte AN + ziel_echt AN, plan réel lu : seulement le réel", () => {
  it("toutes les clés relevées contiennent ziel_echt et echte_daten", () => {
    expect(ALLE_V2).toContain(V2_ZIEL_ECHT_SCHALTER); expect(ALLE_V2).toContain("concept:v2_echte_daten_1217");
  });
  it.each(PROFILE)("%s : le bloc est sur le plan réel, 0 trace de l'exercice", (p) => {
    alsProfil(p); karte({ echt: true, ziel: true });
    appStandMelden(echtStand(), { an: () => true });
    const html = steuerung();
    expect(html).not.toMatch(SPUR);
    const b = block(html);
    expect(b).not.toBeNull();
    expect(b).toContain("data-v2-ziel-echt");
    const felder = [...b.matchAll(/<div class="v2z-feld"[^>]*>([\s\S]*?)<\/div>/g)].map((m) => m[1]);
    if (b.includes("Keine Berechtigung")) expect(felder).toEqual([]); else expect(felder.length).toBe(4);   // pas de cas vide caché
    for (const f of felder) expect(f).toMatch(/Std\.|nicht gemessen|Nicht gelesen|nicht gelesen/);
  });
});

describe("② echte AN + ziel_echt AN, plan réel PAS chargé", () => {
  it("rien de l'exercice", () => {
    alsProfil("chefin"); karte({ echt: true, ziel: true });
    const html = steuerung();
    expect(html).not.toMatch(SPUR);
  });
  // Repris du banc de compte 2 (I158f/02, steuerung-ziel-echt-10-6) : relais vide → le bloc RÉEL est là et dit « nicht gelesen »,
  // sans aucun chiffre (ni « n Std. », ni valeur de l'exercice : « A, B und C », « S1 fällt aus », « 48 Std. »).
  it.each(["chefin", "einsatzleiter"])("%s : bloc réel, « nicht gelesen », aucun chiffre", (p) => {
    alsProfil(p); karte({ echt: true, ziel: true });
    const b = block(steuerung());
    expect(b).not.toBeNull();
    expect(b).toContain("data-v2-ziel-echt");
    const text = b.replace(/<[^>]+>/g, " ");
    expect(text).toMatch(/[Nn]icht gelesen/);
    expect(text).not.toMatch(/\d+(,\d+)? Std\./);
    for (const k of ["A, B und C vollständig besetzen", "S1 fällt aus", "48 Std."]) expect(text).not.toContain(k);
  });
});

describe("③ echte AN + ziel_echt AUS : pas de bloc", () => {
  it("le bloc ZielVier n'est pas rendu, 0 trace", () => {
    alsProfil("chefin"); karte({ echt: true, ziel: false });
    appStandMelden(echtStand(), { an: () => true });
    const html = steuerung();
    expect(html).not.toContain(ANKER);
    expect(html).not.toMatch(SPUR);
  });
  it("③bis K-STEUERUNG-ECHT : ziel_echt AUS mais steuerung_echt AN → le bloc RÉEL seul, 0 trace d'exercice", () => {
    alsProfil("chefin"); karte({ echt: true, ziel: false, steuerungEcht: true });
    appStandMelden(echtStand(), { an: () => true });
    const html = steuerung();
    const b = block(html);
    expect(b).not.toBe(null);
    expect(b).toContain("data-v2-ziel-echt");
    expect(html).not.toMatch(SPUR);
  });
});

describe("④ echte_daten AUS : l'exercice d'hier", () => {
  it("l'Übung est là, ziel_echt AN ou AUS (même rendu)", () => {
    karte({ echt: false, ziel: true }); const a = steuerung();
    karte({ echt: false, ziel: false }); const b = steuerung();
    expect(block(a)).toMatch(/Übung auf erfundenen Daten/);
    expect(a).toBe(b);
  });
});
