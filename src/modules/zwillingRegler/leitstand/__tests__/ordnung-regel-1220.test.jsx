// ============================================================
//  Lot 9 (n°105, train 8, compte 3) — banc de concept:v2_ordnung_regel_1220 (concept 6.5 l.434 : « l'écran explique la règle qui a
//  fixé l'ordre — une urgence irréversible avant un écart de la semaine »). Hôte : « Jetzt zuerst » du Leitstand V1
//  (ProfilZieleVoll.jsx, et sa forme premium ProfilZieleVollPremium.jsx ; LeitstandPremium épinglé : non touché).
//  Scène : celle du banc messung/__tests__/messung-soll-198.test.js (profil Material, a1…a4, heute 14.12 et 15.12.2026).
//   ① clé AUS : le modèle `r` ET le rendu (vue simple et premium, mesure AN et AUS, deux jours) identiques À L'OCTET (toEqual) à la
//      capture de la tête du train 7 99b9508554 faite AVANT le lot (fixtures/ordnung-regel-1220.vorher.json) ;
//   ② clé AN : la règle est écrite, chaque cas dit sa Stufe ; l'ordre n'est PAS changé (mêmes ids qu'AUS) ;
//   ③ le rouge seulement avec une date ET fix:v2_rot_datum_1220 AN (concept 6.5) ; sinon « warnung » ; dates TT.MM.JJJJ ; aucun nom.
//  TZ=UTC et TZ=Europe/Berlin. DONNÉES INVENTÉES. Aucune paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect, vi, afterEach } from "vitest";

const KEY = "concept:v2_ordnung_regel_1220", MESS = "zwilling:messung_alles_1213", ROT = "fix:v2_rot_datum_1220";
const PREMIUM = { "zwilling:premium_ueberall_1213": "an", "zwilling:leitstand_voll_1213": "an" };
const FIX = path.resolve(__dirname, "fixtures/ordnung-regel-1220.vorher.json");
const E = (sid, iso, hh = 8) => ({ sid, iso, stunden: hh, baustelle: "A7", geplant: true, e: { name: "Person (erfunden)" } });
const EINSAETZE = [E("s-mi", "2026-12-16"), E("s-do", "2026-12-17"), E("s-mo2", "2026-12-21"), E("s-alt", "2026-12-11")];
const K = { gelesen: true, stumm: [], aufgaben: [
  { id: "a1", regel: "material_nicht_bereit", sid: "s-mi", text: "Material A" },
  { id: "a2", regel: "material_nicht_bereit", sid: "s-mo2", text: "Material B" },
  { id: "a3", regel: "bestand_niedrig", text: "Bestand C" },
  { id: "a4", regel: "material_nicht_bereit", sid: "s-alt", text: "Material D" },
] };
const MESSUNG = { gelesen: true, seit: "2026-12-01", quellen: {}, lokal: {} };
afterEach(() => { vi.resetModules(); });
const ERWARTET_15 = [["a1", "plan", 0], ["a4", "plan", 0], ["a3", "spaet", 1]];   // a1 : Frist du plan atteinte le 15.12 ; a4 : Schicht passée ; a3 : Frist fixe dépassée

// A1 (24.12.2026) : les mots changés de la vue (« nach 2 Werktagen », « hängen daran ») entrent dans la capture d'hier ; le reste à l'octet.
const neueWorte = (x) => { const o = JSON.parse(x); for (const [k, v] of Object.entries(o)) { v.html = v.html.replace(/((?:Frist: |Frist )?nach (?!1 )\d+ (?:Werktage|Tage))(?!n)/g, "$1n"); if (k.startsWith("premium")) v.html = v.html.replaceAll("nach freigegebenen Stunden", "nach Stunden, die daran hängen").replaceAll("werden frei", "hängen daran").replaceAll("Std. frei", "Std. hängen daran"); } return JSON.stringify(o); };

async function szene(karte, { heute = "2026-12-14", messung = true } = {}) {
  vi.resetModules();
  const F = await import("../../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const Z = await import("../ziele.js");
  const { ProfilZieleVollAnsicht } = await import("../ProfilZieleVoll.jsx");
  const r = Z.profilZieleVoll("material", K, { heute, einsaetze: EINSAETZE, ...(messung ? { messung: MESSUNG } : {}) });
  const html = renderToStaticMarkup(h(ProfilZieleVollAnsicht, { drole: "material", r, porten: {} }));
  return { r, html };
}
const FAELLE = [];
for (const premium of [false, true]) for (const mess of [true, false]) for (const heute of ["2026-12-14", "2026-12-15"]) FAELLE.push({ premium, mess, heute });
const name = (f) => `${f.premium ? "premium" : "einfach"}/${f.mess ? "messung" : "ohne"}/${f.heute}`;
const karte = (f, extra = {}) => ({ ...(f.premium ? PREMIUM : {}), ...(f.mess ? { [MESS]: "an" } : {}), ...extra });
const ohneText = (html) => html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ");

// LAGE KLAR 23.12 : capture relevée à nouveau ; un seul mot change (« nicht gemessen » → « noch ohne Zahl », 4 cas premium)
describe("① clé AUS : octet (modèle et rendu)", () => {
  it("8 cas (einfach/premium × Messung an/aus × 14.12/15.12) identiques à la capture de 99b9508554", async () => {
    const out = {};
    for (const f of FAELLE) { const { r, html } = await szene(karte(f), { heute: f.heute, messung: f.mess }); out[name(f)] = { r: JSON.parse(JSON.stringify(r)), html }; }
    if (process.env.ORDNUNG_CAPTURE) { fs.writeFileSync(process.env.ORDNUNG_CAPTURE, JSON.stringify(out, null, 1)); return; }
    expect(out).toEqual(JSON.parse(neueWorte(fs.readFileSync(FIX, "utf8"))));
    for (const v of ["aus", "AN", "1"]) {
      const f = FAELLE[0]; const { html } = await szene(karte(f, { [KEY]: v }), { heute: f.heute });
      expect(html, v).toEqual(out[name(f)].html);
    }
  }, 120000);
});

describe("② clé AN : la règle est dite, l'ordre ne change pas", () => {
  it("Messung AN : la règle à trois Stufen ; chaque cas sa Stufe ; mêmes ids, même ordre qu'AUS", async () => {
    for (const f of FAELLE.filter((x) => x.mess)) {
      const aus = await szene(karte(f), { heute: f.heute }), an = await szene(karte(f, { [KEY]: "an" }), { heute: f.heute });
      expect(an.r.aktionen.map((a) => a.id), name(f)).toEqual(aus.r.aktionen.map((a) => a.id));
      expect(an.html, name(f)).toContain("Reihenfolge: 1. was vor der nächsten Schicht geregelt sein muss · 2. was über der Frist liegt oder keine Frist hat · 3. was noch Zeit hat.");
      expect(an.html, name(f)).toContain('data-ordnung-regel=""');
      expect(an.html, name(f)).toContain(f.premium ? "nach Dringlichkeit, dann nach Stunden" : "nach Dringlichkeit, dann freigegebenen Stunden");
      if (process.env.ORDNUNG_BILD && f.heute === "2026-12-15") { fs.writeFileSync(`${process.env.ORDNUNG_BILD}/an-${f.premium ? "premium" : "einfach"}.html`, an.html); fs.writeFileSync(`${process.env.ORDNUNG_BILD}/aus-${f.premium ? "premium" : "einfach"}.html`, aus.html); }
    }
    const { r } = await szene({ [MESS]: "an", [KEY]: "an" }, { heute: "2026-12-15" });
    expect(r.aktionen.map((a) => [a.id, a.ordnung.art, a.ordnung.rang])).toEqual(ERWARTET_15);
    expect(r.aktionen[0]).toMatchObject({ id: "a1", ordnung: { rang: 0, art: "plan", frist: "2026-12-15", schicht: "2026-12-16" } });
    const { html } = await szene({ [MESS]: "an", [KEY]: "an" }, { heute: "2026-12-15" });
    expect(html).toContain("Frist aus dem Plan am 15.12.2026 erreicht · Schicht am 16.12.2026");
  }, 120000);
  it("Messung AUS : la règle dit « die meisten Stunden » et que l'urgence n'est pas mesurée", async () => {
    const { html, r } = await szene({ [KEY]: "an" }, { messung: false });
    expect(r.ordnungRegel).toBe("Reihenfolge: die meisten Stunden. Die Dringlichkeit ist hier nicht gemessen.");
    expect(html).toContain("Die Dringlichkeit ist hier nicht gemessen.");
  }, 60000);
});

describe("③ le rouge seulement avec une date (concept 6.5)", () => {
  it("rot : date + fix:v2_rot_datum_1220 AN ; sans la clé de la date : warnung ; aucun nom, dates TT.MM.JJJJ", async () => {
    const mit = await szene({ [MESS]: "an", [KEY]: "an", [ROT]: "an" }, { heute: "2026-12-15" });
    const ohne = await szene({ [MESS]: "an", [KEY]: "an" }, { heute: "2026-12-15" });
    expect(mit.html).toMatch(/data-ordnung-grund="plan" data-ton="rot"/);
    expect(ohne.html).not.toMatch(/data-ton="rot"/);
    expect(ohne.html).toMatch(/data-ordnung-grund="plan" data-ton="warnung"/);
    expect(mit.html).toMatch(/data-ordnung-grund="spaet" data-ton="warnung"/);
    const t = ohneText(mit.html);
    expect(t).not.toContain("Person (erfunden)");
    expect(t).not.toMatch(/\d{4}-\d{2}-\d{2}/);
    const { ordnungGrund } = await import("../ordnungRegel1220.js");
    expect(ordnungGrund({ art: "plan", frist: null, schicht: null }, { rotDatum: true }).ton).toBe("warnung");   // pas de date : jamais rouge
  }, 120000);
});
