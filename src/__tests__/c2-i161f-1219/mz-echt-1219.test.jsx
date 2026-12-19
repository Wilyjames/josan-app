// ============================================================
//  C2-I161f — « Mein Zwilling » (V2MeinZwilling, zone mz, LECTURE SEULE) sous concept:v2_echte_daten_1217 = "an".
//  ① BESOIN (5) d'I160d : mz/modell.js importe la copie (l.22, kopieVerdikte l.126-129) — peut-elle s'afficher sous AN ?
//     Lecteur réel simulé : appStandMelden(echtStand()) (le relevé de l'app) + alsProfil (droits standard, portes de l'app).
//     Contre-épreuve : echte_daten absente → la copie (le juge rougit).
//  ② vollstaendigGelesen (mz/modell.js:215) sur le chemin réel : droits non lus → AUJOURD'HUI « Keine eigene Aufgabe offen »
//     (constat) ; correctif c2 `ansicht/mzRechte/rechteUngelesen.js` (clé fix:v2_mz_rechte_ungelesen_1219 AUS) monté par le patch C1
//     besoins/I161f/mz-kopie/01. Mode I161F_STRENG=1 (arbre patché) : AN → « Noch nicht vollständig geprüft ».
//  Porte A61 remplie (_buehne.jsx) ; « faul est une fonction » ; écran monté non vide.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { appStandMelden, _appStandLeeren } from "../../modules/v2/anschluss/appStand.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";
import { alsProfil, rechteLeeren } from "../../modules/v2/anschluss/__tests__/_rechte.js";
import { A61, faulImTor, text, kopieMarken } from "../c2-echt-r-serie-1219/_buehne.jsx";
import { V2MeinZwilling } from "../../modules/v2/ansicht/mz/V2MeinZwilling.jsx";
import { mitRechten, V2_MZ_RECHTE, RECHTE_GRUND } from "../../modules/v2/ansicht/mzRechte/rechteUngelesen.js";

const STRENG = process.env.I161F_STRENG === "1";
const ECHT = "concept:v2_echte_daten_1217";
afterEach(() => { schalterLeserSetzen(null); _appStandLeeren(); rechteLeeren(); });
function mz({ karte = { [ECHT]: "an" }, stand = echtStand(), rechte = true, profil = "einsatzleiter" } = {}) {
  _appStandLeeren(); schalterLeserSetzen(() => karte);
  if (stand) appStandMelden(stand, { an: () => true });
  if (rechte) alsProfil(profil); else rechteLeeren();
  const html = renderToStaticMarkup(h(V2MeinZwilling, { profile: [profil], jetzt: 29000000 }));
  return { html, text: text(html), kopf: text(html).slice(0, 140) };
}
const ECHT_WERT = [/Echte Daten · nur lesen/, /Baustelle Nord/, /Wochenplan: gelesen/];
const KOPIE_WERT = [/alle Daten erfunden/, /Baustelle B · Mo 14\.12\./, /· Kopie/];
const fehlt = (t, m) => m.filter((x) => !x.test(t)).map(String);

describe("① la copie peut-elle s'afficher sous echte_daten AN ?", () => {
  it("porte A61 : faul est une fonction ; écran monté non vide", () => {
    expect(A61.faul).toBe("function"); expect(faulImTor()).toBe("function");
    expect(mz().text.length).toBeGreaterThan(200);
  });
  it("AN, relevé réel, droits lus : les valeurs réelles, aucune de la copie, 0 marque de copie", () => {
    const s = mz();
    expect(fehlt(s.text, ECHT_WERT), s.text).toEqual([]);
    expect(KOPIE_WERT.filter((m) => m.test(s.text)).map(String)).toEqual([]);
    expect(kopieMarken(s.html)).toEqual([]);
  });
  it("AN, relevé absent / source obligatoire manquante : « nicht gelesen », jamais la copie", () => {
    for (const stand of [null, echtStand({ qualis: null }), echtStand({ weeks: [] })]) {
      const s = mz({ stand });
      expect(s.text).toMatch(/Noch nicht vollständig geprüft|nicht gelesen/);
      expect(KOPIE_WERT.filter((m) => m.test(s.text)).map(String)).toEqual([]);
      expect(kopieMarken(s.html)).toEqual([]);
    }
  });
  it("contre-épreuve : echte_daten absente (ou « aus ») → la copie s'affiche ; le juge ROUGIT", () => {
    for (const karte of [{}, { [ECHT]: "aus" }]) {
      const s = mz({ karte });
      expect(fehlt(s.text, KOPIE_WERT)).toEqual([]);
      expect(kopieMarken(s.html).length).toBeGreaterThan(0);
      expect(fehlt(s.text, ECHT_WERT).length).toBeGreaterThan(0);
    }
  });
});

describe("② vollstaendigGelesen sur le chemin réel : droits non lus", () => {
  it("pur : AUS → la même entrée ; AN et droits lus → la même entrée ; AN, droits non lus → aucune donnée, le motif", () => {
    const w = { daten: [{ id: "x" }], echt: true, grund: null, gelesen: true };
    schalterLeserSetzen(() => ({ [ECHT]: "an" }));
    expect(mitRechten(w, { gelesen: false })).toBe(w);
    schalterLeserSetzen(() => ({ [ECHT]: "an", [V2_MZ_RECHTE]: "an" }));
    expect(mitRechten(w, { gelesen: true })).toBe(w);
    expect(mitRechten({ ...w, echt: false }, { gelesen: false }).daten).toEqual([{ id: "x" }]);   // la copie / non lu : inchangé
    expect(mitRechten(w, { gelesen: false })).toEqual({ ...w, daten: [], grund: RECHTE_GRUND });
    schalterLeserSetzen(() => ({ [V2_MZ_RECHTE]: "an" }));
    expect(mitRechten(w, { gelesen: false })).toBe(w);   // echte_daten absente : rien
  });
  it("clé AUS : droits non lus → l'en-tête dit « Keine eigene Aufgabe offen » (le FAUX « rien à faire », constat)", () => {
    const s = mz({ rechte: false });
    expect(s.text).toContain("Rechte nicht gelesen");
    expect(s.kopf).toMatch(/Keine eigene Aufgabe offen/);
    expect(s.kopf).not.toMatch(/Noch nicht vollständig geprüft/);
  });
  it("clé AN : droits non lus → « Noch nicht vollständig geprüft » (STRENG = l'arbre patché ; sinon le constat reste)", () => {
    const s = mz({ rechte: false, karte: { [ECHT]: "an", [V2_MZ_RECHTE]: "an" } });
    if (STRENG) {
      expect(s.kopf).toMatch(/Noch nicht vollständig geprüft/);
      expect(s.text).toContain(RECHTE_GRUND);
      expect(s.kopf).not.toMatch(/Keine eigene Aufgabe offen/);
    } else {
      expect(s.kopf).toMatch(/Keine eigene Aufgabe offen/);   // sans le patch C1, la clé n'est pas montée
    }
  });
  it("contre-épreuve : clé AN, droits lus → les tâches réelles, rien de changé (même HTML qu'en AUS)", () => {
    const aus = mz().html;
    const an = mz({ karte: { [ECHT]: "an", [V2_MZ_RECHTE]: "an" } }).html;
    expect(an).toBe(aus);
    expect(text(an)).toMatch(/\d+ eigene Aufgaben? offen/);
  });
  it("AUS = octet : sans la clé, droits non lus, relevé réel ou absent, copie → le même HTML qu'avec la clé « aus »", () => {
    for (const o of [{ rechte: false }, { stand: null }, { karte: {} }]) {
      const a = mz({ ...o, karte: o.karte || { [ECHT]: "an" } }).html;
      const b = mz({ ...o, karte: { ...(o.karte || { [ECHT]: "an" }), [V2_MZ_RECHTE]: "aus" } }).html;
      expect(b).toBe(a);
    }
  });
});
