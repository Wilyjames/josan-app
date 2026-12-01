// ============================================================
//  M9 (01.12.2026) · f3 (réserve M3, lot urlaub:nicht_negativ_1201) — LES ÉVÉNEMENTS DU VRAI ZahlFeld DANS UN VRAI
//  CHROMIUM, case Anspruch/Genommen telle que UrlaubTab la pose : punktIstDezimal, six décimales,
//  min={urlaubMinNull(basis)}, value contrôlée, onChange → le brouillon ; SANS onGueltig (UrlaubTab n'en passe pas).
//  Gestes : frappe « - » puis « -3 », collage d'un négatif (insertText : un seul événement input), signe moins Unicode
//  (U+2212), blur. Pour chacun : ce que l'utilisateur VOIT (texte de la case, aria-invalid, message) et ce qui PART dans
//  onChange (journal), AUS (hier) contre AN. Case déjà négative (f1) : bornée à sa valeur, « -9 » refusé, rien réécrit.
//  Outil : mod-gemeinsam-1111/_chromium.js (buendeln, chromiumOeffnen). Sans Chromium : le banc le dit et se tait.
//  Valeurs inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buendeln, chromiumOeffnen } from "../mod-gemeinsam-1111/_chromium.js";

const EINGANG = `
import { createRoot } from "react-dom/client";
import { useState } from "react";
import ZahlFeld from "src/components/ZahlFeld.jsx";
import { urlaubMinNull, urlaubNichtNegativAn, URLAUB_NICHT_NEGATIV_SCHALTER } from "src/modules/verwaltung/urlaubNichtNegativ.js";   // M9 (01.12) R2 : + urlaubNichtNegativAn (hier : sans)
import { schalterLeserSetzen } from "src/lib/schalterKarte.js";
function Feld({ basis, ohneExakt }) {   // M9 (01.12) R2 : ohneExakt = un AUTRE appelant de ZahlFeld (sans vorherExakt) (hier : basis seul)
  const [wert, setWert] = useState(basis);
  return (<div>
    <ZahlFeld id="feld" className="inp cell w-menge" punktIstDezimal nachkomma={6} min={urlaubMinNull(basis)} value={wert} vorherExakt={ohneExakt ? undefined : urlaubNichtNegativAn() || undefined}
      onChange={(e) => { window.__journal.push(e.target.value); setWert(e.target.value); }} />
    <span id="entwurf">{String(wert)}</span><button id="ailleurs" type="button">ailleurs</button>
  </div>);
}
window.__start = (an, basis, ohneExakt) => {   // M9 (01.12) R2 : + ohneExakt (hier : (an, basis))
  schalterLeserSetzen(() => (an ? { [URLAUB_NICHT_NEGATIV_SCHALTER]: "an" } : {}));
  window.__journal = []; window.__min = String(urlaubMinNull(basis));
  createRoot(document.getElementById("wurzel")).render(<Feld basis={basis} ohneExakt={!!ohneExakt} />);
};
`;

let c = null, skript = "", grund = "";
beforeAll(async () => {
  try { skript = await buendeln(EINGANG); } catch (e) { grund = "bundle : " + String((e && e.message) || e).split("\n")[0]; return; }
  c = await chromiumOeffnen();
  if (c.grund) { grund = c.grund; c = null; }
}, 120000);
afterAll(async () => { if (c) await c.browser.close(); });

/** Ce que l'utilisateur voit, et ce qui est parti. */
async function bild(page) {
  return page.evaluate(() => {
    const f = document.getElementById("feld"), a = document.querySelector(".zahl-feld-fehler");
    return { sieht: f.value, ungueltig: f.getAttribute("aria-invalid") || "", meldung: a ? a.textContent : "", journal: [...window.__journal], entwurf: document.getElementById("entwurf").textContent };
  });
}
async function oeffnen(an, basis, ohneExakt = false) {   // M9 (01.12) R2 : + ohneExakt (hier : (an, basis))
  const page = await c.seite(skript, { breite: 390, hoehe: 400 });
  await page.evaluate(([a, b, o]) => window.__start(a, b, o), [an, basis, ohneExakt]);
  await page.click("#feld");
  await page.keyboard.press("Control+A");
  return page;
}
const blur = (page) => page.click("#ailleurs");

describe("ZahlFeld · case Urlaub (Anspruch/Genommen) — les événements, AUS contre AN", () => {
  it("Chromium et le bundle sont là (sinon le banc le dit)", () => {
    if (grund) console.warn("[zahlfeld-urlaub-ereignisse] navigateur absent : " + grund);
    expect(skript.length > 0 || grund !== "").toBe(true);
  });

  it("frappe « - » puis « -3 » sur 12, puis blur", async () => {
    if (!c) return;
    const r = {};
    for (const an of [false, true]) {
      const page = await oeffnen(an, "12");
      await page.keyboard.type("-"); const nachMinus = await bild(page);
      await page.keyboard.type("3"); const nachDrei = await bild(page);
      await blur(page); const nachBlur = await bild(page);
      r[an ? "an" : "aus"] = { nachMinus, nachDrei, nachBlur, fehler: page.fehler };
      await page.context().close();
    }
    // « - » seul : une frappe en cours — ni message, ni émission, des deux côtés
    for (const k of ["aus", "an"]) expect(r[k].nachMinus, k).toEqual({ sieht: "-", ungueltig: "", meldung: "", journal: [], entwurf: "12" });
    // AUS (hier) : « -3 » part tel quel, reste au blur
    expect(r.aus.nachDrei).toEqual({ sieht: "-3", ungueltig: "", meldung: "", journal: ["-3"], entwurf: "-3" });
    expect(r.aus.nachBlur).toEqual({ sieht: "-3", ungueltig: "", meldung: "", journal: ["-3"], entwurf: "-3" });
    // AN : la case montre « -3 » en rouge (« Mindestens 0 »), le brouillon revient à la valeur d'avant (« 12 ») ;
    //  au blur la case reprend « 12 » et le dit (« Wert unverändert »). Rien d'autre ne part.
    expect(r.an.nachDrei).toEqual({ sieht: "-3", ungueltig: "true", meldung: "Mindestens 0", journal: ["12"], entwurf: "12" });
    expect(r.an.nachBlur).toEqual({ sieht: "12", ungueltig: "true", meldung: "Mindestens 0 — Wert unverändert", journal: ["12"], entwurf: "12" });
    expect([...r.aus.fehler, ...r.an.fehler]).toEqual([]);
  }, 60000);

  it("collage d'un négatif (« -2,5 », un seul événement) et signe moins Unicode (« −3 », U+2212), puis blur", async () => {
    if (!c) return;
    const r = {};
    for (const text of ["-2,5", "−3"]) for (const an of [false, true]) {
      const page = await oeffnen(an, "12");
      await page.keyboard.insertText(text); const nach = await bild(page);
      await blur(page); const nachBlur = await bild(page);
      r[`${text}|${an ? "an" : "aus"}`] = { nach, nachBlur };
      await page.context().close();
    }
    expect(r["-2,5|aus"].nach).toEqual({ sieht: "-2,5", ungueltig: "", meldung: "", journal: ["-2.5"], entwurf: "-2.5" });
    expect(r["-2,5|aus"].nachBlur.sieht).toBe("-2,5");
    expect(r["−3|aus"].nach).toEqual({ sieht: "−3", ungueltig: "", meldung: "", journal: ["-3"], entwurf: "-3" });
    expect(r["−3|aus"].nachBlur).toEqual({ sieht: "-3", ungueltig: "", meldung: "", journal: ["-3"], entwurf: "-3" });
    for (const text of ["-2,5", "−3"]) {
      expect(r[`${text}|an`].nach, text).toEqual({ sieht: text, ungueltig: "true", meldung: "Mindestens 0", journal: ["12"], entwurf: "12" });
      expect(r[`${text}|an`].nachBlur, text).toEqual({ sieht: "12", ungueltig: "true", meldung: "Mindestens 0 — Wert unverändert", journal: ["12"], entwurf: "12" });
    }
  }, 60000);

  it("f1 — case DÉJÀ négative (stockée -3) : AN borne à -3 — « -9 » refusé, « -1 » accepté ; ouvrir/fermer ne réécrit rien", async () => {
    if (!c) return;
    const r = {};
    for (const an of [false, true]) {
      // ouvrir, toucher, quitter sans rien taper : rien ne part
      let page = await c.seite(skript, { breite: 390, hoehe: 400 });
      await page.evaluate(([a, b]) => window.__start(a, b), [an, "-3"]);
      const min = await page.evaluate(() => window.__min);
      await page.click("#feld"); await blur(page); const still = await bild(page);
      await page.context().close();
      // « -9 », puis blur
      page = await oeffnen(an, "-3");
      await page.keyboard.type("-9"); const neun = await bild(page);
      await blur(page); const neunBlur = await bild(page);
      await page.context().close();
      // « -1 » (entre la valeur stockée et 0), puis blur
      page = await oeffnen(an, "-3");
      await page.keyboard.insertText("-1"); await blur(page); const eins = await bild(page);
      await page.context().close();
      r[an ? "an" : "aus"] = { min, still, neun, neunBlur, eins };
    }
    for (const k of ["aus", "an"]) expect(r[k].still, k).toEqual({ sieht: "-3", ungueltig: "", meldung: "", journal: [], entwurf: "-3" });
    expect(r.aus.min).toBe("undefined");
    expect(r.an.min).toBe("-3");
    // AUS (hier) : « -9 » passe
    expect(r.aus.neunBlur).toEqual({ sieht: "-9", ungueltig: "", meldung: "", journal: ["-9"], entwurf: "-9" });   // « - » seul n'émet rien
    // AN : « -9 » refusé (« Mindestens -3 »), le brouillon reste -3, la case le reprend au blur
    expect(r.an.neun).toEqual({ sieht: "-9", ungueltig: "true", meldung: "Mindestens -3", journal: ["-3"], entwurf: "-3" });
    expect(r.an.neunBlur).toEqual({ sieht: "-3", ungueltig: "true", meldung: "Mindestens -3 — Wert unverändert", journal: ["-3"], entwurf: "-3" });
    for (const k of ["aus", "an"]) expect(r[k].eins, k).toEqual({ sieht: "-1", ungueltig: "", meldung: "", journal: ["-1"], entwurf: "-1" });
  }, 90000);

  // M9 (01.12) Nachbesserung 2 · R2 (réserve M3) : un refus ne réémet JAMAIS une valeur arrondie. Stockée -0.1234567 (la case
  //  montre « -0,123457 », six décimales) ; frappe « -9 » puis blur : ce qui part dans onChange est la valeur stockée EXACTE.
  //  Hier (ef-2) : ["-0.123457"] — l'affichée relue, qui partait au brouillon puis à l'enregistrement.
  it("R2 — stockée -0.1234567, frappe « -9 » puis blur : le journal onChange ne contient que -0.1234567 exact (AN) ; un autre appelant de ZahlFeld ne change pas", async () => {
    if (!c) return;
    const r = {};
    for (const [k, an, ohne] of [["aus", false, false], ["an", true, false], ["anderer", true, true]]) {
      const page = await oeffnen(an, "-0.1234567", ohne);
      await page.keyboard.type("-9"); const neun = await bild(page);
      await blur(page); const neunBlur = await bild(page);
      r[k] = { neun, neunBlur, fehler: page.fehler };
      await page.context().close();
    }
    // AN (la case Urlaub) : refus, et seule la valeur stockée exacte part ; la case la reprend au blur
    expect(r.an.neun).toEqual({ sieht: "-9", ungueltig: "true", meldung: "Mindestens -0,123457", journal: ["-0.1234567"], entwurf: "-0.1234567" });
    expect(r.an.neunBlur).toEqual({ sieht: "-0,123457", ungueltig: "true", meldung: "Mindestens -0,123457 — Wert unverändert", journal: ["-0.1234567"], entwurf: "-0.1234567" });
    // AUS (hier) : aucune borne, « -9 » part
    expect(r.aus.neunBlur).toEqual({ sieht: "-9", ungueltig: "", meldung: "", journal: ["-9"], entwurf: "-9" });
    // un AUTRE appelant (même borne, sans vorherExakt) : le comportement d'hier, à l'identique (la valeur affichée relue)
    expect(r.anderer.neunBlur.journal).toEqual(["-0.123457"]);
    expect([...r.aus.fehler, ...r.an.fehler, ...r.anderer.fehler]).toEqual([]);
  }, 90000);
});
