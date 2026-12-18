// ============================================================
//  V2 · RESPONSABLE PAR CONFIRMATION (compte 2, lot F37 = audit P lot P-C) — concept 9.5 l. 694 et concept 9.5 l. 821.
//  Fichiers à moi : src/modules/v2/ansicht/verantwortlich/** ; ansicht/krise/** est une zone interdite : son branchement est le
//  patch docs/plan-1217/compte2/besoins/verantwortlich-kriseChronik.patch (pour le compte 1).
//  ① KriseChronik.jsx = la base à l'octet ; le patch s'applique ; KriseChronik patché, clé AUS (absente, « aus », « AN », « true »,
//     « », « ein ») = la base à l'octet au rendu, et clé AN montre les blocs ;
//  ② concept 9.5 (16:12) : chaque confirmation a une Stelle (défaut + source), le geste la fixe SUR LA COPIE ;
//  ③ concept 9.5 (échec partiel) : erhalten / gescheitert / offen / ohne Antwort, chiffrés sur la journée du ch. 09 ;
//  ④ clé AN : le rendu porte le geste, les quatre états et le responsable de reprise ; ni <select>, ni px, rien d'écrit.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { describe, it, expect, afterEach, afterAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { chronikBild, BEDINGUNGEN } from "../../krise/uebung.js";
import { BedingungenVerantwortlich, TeilstandVier } from "../KriseVerantwortlich.jsx";
import {
  V2_BESTAETIGUNG_VERANTWORTLICH, verantwortlichAn, bestaetigungsStand, verantwortlichSetzen, stelleVon, minuteVon,
  ANTWORT_MINUTEN, STELLEN, VORSCHLAG,
} from "../verantwortlich.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const BASIS = "975579de5c";
const DATEI = "src/modules/v2/ansicht/krise/KriseChronik.jsx";
const PATCH = path.join(WURZEL, "docs/plan-1217/compte2/besoins/verantwortlich-kriseChronik.patch");
const KRISE = path.join(WURZEL, "src/modules/v2/ansicht/krise");
const ANSICHT = path.join(WURZEL, "src/modules/v2/ansicht");
const TMP = (n) => path.join(__dirname, `_${n}.${process.pid}.tmp.jsx`);
const tmpDateien = [];
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
afterAll(() => { for (const f of tmpDateien) try { fs.unlinkSync(f); } catch { /* déjà parti */ } });

const basisText = () => execFileSync("git", ["show", `${BASIS}:${DATEI}`], { cwd: WURZEL, encoding: "utf8" });
/** Le texte de KriseChronik, posé hors de la zone (imports relatifs rendus absolus), puis importé. */
async function laden(name, text) {
  const f = TMP(name);
  fs.writeFileSync(f, text.replace(/from "\.\//g, `from "${KRISE}/`).replace(/from "\.\.\//g, `from "${ANSICHT}/`));
  tmpDateien.push(f);
  return (await import(/* @vite-ignore */ f)).KriseChronik;
}
function gepatcht() {
  const ein = TMP("basisRoh"), aus = TMP("gepatchtRoh");
  fs.writeFileSync(ein, basisText()); tmpDateien.push(ein, aus);
  execFileSync("patch", ["-s", "-o", aus, ein, PATCH]);
  return fs.readFileSync(aus, "utf8");
}
const c = chronikBild();
const idx = (zeit, art) => c.schritte.findIndex((s) => s.zeit.endsWith(zeit) && (!art || s.art === art));

describe("① concept 9.5 · KriseChronik intact sur ma branche ; patché et clé AUS = la base à l'octet", () => {
  it("la clé se lit seulement « an »", () => {
    for (const v of [undefined, "aus", "AN", "true", "", "ein"]) { karte(v === undefined ? {} : { [V2_BESTAETIGUNG_VERANTWORTLICH]: v }); expect(verantwortlichAn()).toBe(false); }
    karte({ [V2_BESTAETIGUNG_VERANTWORTLICH]: "an" }); expect(verantwortlichAn()).toBe(true);
  });
  it("KriseChronik.jsx = la base à l'octet tant que personne d'autre ne l'a changé ; sinon le patch y est en entier ou pas du tout", () => {
    const jetzt = fs.readFileSync(path.join(WURZEL, DATEI), "utf8");
    const letzter = execFileSync("git", ["log", "-1", "--format=%H", "--", DATEI], { cwd: WURZEL, encoding: "utf8" }).trim();
    let unveraendert = true;
    try { execFileSync("git", ["merge-base", "--is-ancestor", letzter, BASIS], { cwd: WURZEL }); } catch { unveraendert = false; }
    const dirty = execFileSync("git", ["status", "--porcelain", "--", DATEI], { cwd: WURZEL, encoding: "utf8" }).trim();
    if (unveraendert && !dirty) expect(jetzt).toBe(basisText());   // ma branche : à l'octet
    const plus = fs.readFileSync(PATCH, "utf8").split("\n").filter((l) => l.startsWith("+") && !l.startsWith("+++")).map((l) => l.slice(1));
    const da = plus.filter((l) => jetzt.includes(l)).length;
    expect([0, plus.length]).toContain(da);
  });
  it("le patch s'applique sur la base et ne touche que KriseChronik.jsx", () => {
    const p = fs.readFileSync(PATCH, "utf8");
    expect([...p.matchAll(/^diff --git a\/(\S+)/gm)].map((m) => m[1])).toEqual([DATEI]);
    expect(gepatcht()).not.toBe(basisText());
  });
  it("KriseChronik patché (start 0 → 9) = la base au rendu, pour chaque valeur AUS ; AN montre les blocs", async () => {
    const Basis = await laden("basis", basisText());
    const Neu = await laden("gepatcht", gepatcht());
    for (const v of [undefined, "aus", "AN", "true", "", "ein"]) {
      karte(v === undefined ? {} : { [V2_BESTAETIGUNG_VERANTWORTLICH]: v });
      for (let s = 0; s < 10; s++) expect(r(h(Neu, { start: s }))).toBe(r(h(Basis, { start: s })));
    }
    karte({ [V2_BESTAETIGUNG_VERANTWORTLICH]: "an" });
    const an = r(h(Neu, { start: 5 }));
    expect(an).not.toBe(r(h(Basis, { start: 5 })));
    expect(an.match(/Verantwortlich festlegen/g)).toHaveLength(3);
    expect(an).toMatch(/übernimmt Unterkunft \(vorgeschlagen\)/);
  });
});

describe("② concept 9.5 (16:12) · le responsable de chaque confirmation", () => {
  it("défauts : E-A Disposition (Dossier) ; V-L Fuhrpark et Bett-C Unterkunft « vorgeschlagen », avec leur source", () => {
    const z = Object.fromEntries(BEDINGUNGEN.map((b) => [b.option, stelleVon(b, {})]));
    expect(z["E-A"]).toEqual({ stelle: "Disposition", stand: "festgelegt", quelle: "Dossier" });
    expect(z["V-L"]).toEqual({ stelle: "Fuhrpark", stand: "vorgeschlagen", quelle: VORSCHLAG["V-L"].quelle });
    expect(z["Bett-C"]).toEqual({ stelle: "Unterkunft", stand: "vorgeschlagen", quelle: VORSCHLAG["Bett-C"].quelle });
    expect(BEDINGUNGEN.map((b) => b.verantwortlich)).toEqual(["Disposition", "nicht festgelegt", "nicht festgelegt"]);   // l'exercice d'avant, intact
  });
  it("« Verantwortlich festlegen » : sur la copie (l'ancienne table intacte), seulement une Stelle de la liste", () => {
    const alt = Object.freeze({});
    const neu = verantwortlichSetzen(alt, "V-L", "Einsatzleitung");
    expect(alt).toEqual({});
    expect(neu).toEqual({ "V-L": "Einsatzleitung" });
    expect(verantwortlichSetzen(neu, "V-L", "Frau Muster")).toEqual(neu);   // jamais une personne
    expect(stelleVon(BEDINGUNGEN[1], neu)).toEqual({ stelle: "Einsatzleitung", stand: "festgelegt", quelle: "auf der Kopie festgelegt" });
    expect(STELLEN).toEqual(["Disposition", "Einsatzleitung", "Fuhrpark", "Unterkunft"]);
  });
});

describe("③ concept 9.5 (échec partiel) · erhalten / gescheitert / offen / ohne Antwort, avec le responsable de reprise", () => {
  it("heures : 16:12 → 16:20 = 8 Min., 16:25 = 13 Min. ; délai 15 Min.", () => {
    expect(minuteVon("Mo 14.12., 16:20") - minuteVon("16:12")).toBe(8);
    expect(minuteVon("Mo 14.12., 16:25") - minuteVon("16:12")).toBe(13);
    expect(ANTWORT_MINUTEN).toBe(15);
  });
  it("16:00 : rien n'est demandé, tout est offen sans heure de demande", () => {
    const st = bestaetigungsStand(c.bedingungen, c.schritte, { n: 0 });
    expect(st.gruppen.offen).toEqual(["E-A", "V-L", "Bett-C"]);
    expect(st.zeilen.every((z) => z.angefragt === null)).toBe(true);
  });
  it("16:20 : E-A erhalten ; V-L et Bett-C offen (8 Min. < 15), pas « ohne Antwort »", () => {
    const st = bestaetigungsStand(c.bedingungen, c.schritte, { n: idx("16:20") });
    expect(st.gruppen).toEqual({ erhalten: ["E-A"], gescheitert: [], offen: ["V-L", "Bett-C"], ohne_antwort: [] });
    expect(st.zeilen[1]).toMatchObject({ angefragt: "16:12", antwortBis: "16:27" });
  });
  it("16:25 : E-A + V-L erhalten, Bett-C gescheitert → reprise par Unterkunft (vorgeschlagen)", () => {
    const st = bestaetigungsStand(c.bedingungen, c.schritte, { n: idx("16:25", "gescheitert") });
    expect(st.gruppen).toEqual({ erhalten: ["E-A", "V-L"], gescheitert: ["Bett-C"], offen: [], ohne_antwort: [] });
    expect(st.zeilen[2].reprise).toEqual({ stelle: "Unterkunft", stand: "vorgeschlagen" });
    expect(st.zeilen[0].reprise).toBe(null);
  });
  it("variante : le lit ne répond pas → à 16:30 « ohne Antwort » (18 Min.), DISTINCT de « offen », reprise par la Stelle fixée", () => {
    const ohneBett = c.schritte.filter((s) => s.option !== "Bett-C");
    const n = ohneBett.findIndex((s) => s.option === "V-L");
    const st = bestaetigungsStand(c.bedingungen, ohneBett, { n, jetzt: "16:30", stellen: { "Bett-C": "Disposition" } });
    expect(st.gruppen).toEqual({ erhalten: ["E-A", "V-L"], gescheitert: [], offen: [], ohne_antwort: ["Bett-C"] });
    expect(st.zeilen[2].reprise).toEqual({ stelle: "Disposition", stand: "festgelegt" });
    expect(bestaetigungsStand(c.bedingungen, ohneBett, { n, jetzt: "16:27" }).gruppen.offen).toEqual(["Bett-C"]);   // 15 Min. pile : encore offen
  });
  it("16:40 : la nouvelle offre remet Bett-C en attente (demande 16:40) ; 16:56 sans réponse → ohne Antwort ; 17:00 tout erhalten", () => {
    const n = idx("16:40");
    expect(bestaetigungsStand(c.bedingungen, c.schritte, { n }).zeilen[2]).toMatchObject({ zustand: "offen", angefragt: "16:40" });
    expect(bestaetigungsStand(c.bedingungen, c.schritte, { n, jetzt: "16:56" }).gruppen.ohne_antwort).toEqual(["Bett-C"]);
    expect(bestaetigungsStand(c.bedingungen, c.schritte, { n: idx("17:00") }).gruppen.erhalten).toEqual(["E-A", "V-L", "Bett-C"]);
  });
  it("rien n'est écrit", () => {
    expect(bestaetigungsStand(c.bedingungen, c.schritte, { n: 3 })).toMatchObject({ kopie: true, schreibt: false });
  });
});

describe("④ concept 9.5 · clé AN : le rendu", () => {
  it("16:25 : trois gestes « Verantwortlich festlegen », les Stellen, « Gescheitert », « … übernimmt Unterkunft (vorgeschlagen) »", () => {
    const n = idx("16:25", "gescheitert");
    const html = r(h("div", null, h(BedingungenVerantwortlich, { c, n, stellen: {}, setzen: () => {} }), h(TeilstandVier, { c, n, stellen: {} })));
    expect(html.match(/Verantwortlich festlegen/g)).toHaveLength(3);
    expect(html).toContain("Fuhrpark");
    expect(html).toContain("vorgeschlagen: Zuständigkeit des Profils Unterkunft");
    expect(html).toContain('data-liste="gescheitert"');
    expect(html).toMatch(/übernimmt Unterkunft \(vorgeschlagen\)/);
    expect(html).not.toMatch(/<select/);
    expect(html.replace(/\b1px\b/g, "")).not.toMatch(/\dpx/);
  });
  it("« ohne Antwort » et la Stelle fixée s'affichent (variante sans réponse du lit)", () => {
    const ohneBett = { ...c, schritte: c.schritte.filter((s) => s.option !== "Bett-C") };
    const n = ohneBett.schritte.findIndex((s) => s.option === "V-L");
    const html = r(h("div", null, h(BedingungenVerantwortlich, { c: ohneBett, n, stellen: { "Bett-C": "Disposition" }, setzen: () => {}, jetzt: "16:30" }), h(TeilstandVier, { c: ohneBett, n, stellen: { "Bett-C": "Disposition" }, jetzt: "16:30" })));
    expect(html).toContain('data-zustand="ohne_antwort"');
    expect(html).toContain("angefragt 16:12, Antwort bis 16:27 ausgeblieben");
    expect(html).toContain('data-liste="ohne_antwort"');
    expect(html).toContain("übernimmt Disposition");
    expect(html).not.toContain("übernimmt Disposition (vorgeschlagen)");
  });
});
