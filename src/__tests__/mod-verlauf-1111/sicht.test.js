// ============================================================
//  11.11.2026 · mod-verlauf — CE QUE L'ÉCRAN CALCULE (sicht.js).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { heuteZahl, bereichsWahl, ohneDoppelte, zeilenSchluessel } from "../../modules/verlauf/sicht.js";
import { verlaufSpanne } from "../../modules/verlauf/zeitraum.js";
import { berlinDatum } from "../../lib/dates.js";

const VUE = readFileSync(new URL("../../modules/verlauf/components/VerlaufView.jsx", import.meta.url), "utf8");

describe("① la tuile « heute » compte le jour de BERLIN, et se tait hors de la période lue", () => {
  const JETZT = Date.parse("2026-11-11T08:00:00.000Z");
  const e = (ts) => ({ id: ts, ts });
  it("00:30 à Berlin est aujourd'hui, 23:30 la veille ne l'est pas — quel que soit le fuseau du poste", () => {
    const alle = [e("2026-11-10T23:30:00.000Z"), e("2026-11-10T22:30:00.000Z"), e("2026-11-11T07:59:00.000Z"), e("2026-11-11T22:59:59.000Z"), e("2026-11-11T23:00:00.000Z")];
    expect(alle.map((x) => berlinDatum(x.ts))).toEqual(["11.11.2026", "10.11.2026", "11.11.2026", "11.11.2026", "12.11.2026"]);
    expect(heuteZahl(alle, JETZT)).toBe(3);
  });
  it("heure d'été : 22:30 UTC le 01.07 est déjà le 02.07 à Berlin", () => {
    const jetzt = Date.parse("2026-07-02T06:00:00.000Z");
    expect(heuteZahl([e("2026-07-01T22:30:00.000Z"), e("2026-07-01T21:59:00.000Z")], jetzt)).toBe(1);
  });
  it("le compte suit l'intertitre du jour : même nombre que les lignes rangées sous « aujourd'hui »", () => {
    const alle = [e("2026-11-10T23:05:00.000Z"), e("2026-11-11T10:00:00.000Z"), e("2026-11-09T10:00:00.000Z")];
    const sous = alle.filter((x) => berlinDatum(x.ts) === berlinDatum(new Date(JETZT).toISOString())).length;
    expect(heuteZahl(alle, JETZT)).toBe(sous);
  });
  it("période qui ne contient pas aujourd'hui : `null` (« — »), jamais un faux zéro", () => {
    expect(heuteZahl([], JETZT, verlaufSpanne("tag", { tag: "2026-11-10" }))).toBe(null);
    expect(heuteZahl([], JETZT, verlaufSpanne("monat", { monat: "2026-10" }))).toBe(null);
    expect(heuteZahl([], JETZT, verlaufSpanne("jahr", { jahr: "2027" }))).toBe(null);
  });
  it("période qui le contient, ou « alles » : le compte", () => {
    const alle = [e("2026-11-11T07:00:00.000Z")];
    expect(heuteZahl(alle, JETZT, verlaufSpanne("tag", { tag: "2026-11-11" }))).toBe(1);
    expect(heuteZahl(alle, JETZT, verlaufSpanne("woche", { woche: "2026-W46" }))).toBe(1);
    expect(heuteZahl(alle, JETZT, verlaufSpanne("alle", {}))).toBe(1);
    expect(heuteZahl(alle, JETZT, null)).toBe(1);
  });
  it("ne tombe jamais : horodatage illisible, entrée vide, liste absente, horloge pas encore ancrée", () => {
    expect(heuteZahl([null, {}, { ts: "kaputt" }, { ts: 12 }], JETZT)).toBe(0);
    expect(heuteZahl(undefined, JETZT)).toBe(0);
    expect(heuteZahl([e("2026-11-11T07:00:00.000Z")], 0)).toBe(0);
  });
  it("l'écran passe par elle et rend « — » pour l'inconnu", () => {
    expect(VUE).toContain("return heuteZahl(alle, jetzt, verlaufSpanne(fPeriode, { tag: fTag, woche: fWoche, monat: fMonat, jahr: fJahr }));");
    expect(VUE).toContain('<div className="kv">{heute == null ? "—" : unvollstaendig && !heute ? "–" : heute}</div>');
    expect(VUE).not.toContain("toDateString()");
  });
});

describe("② le filtre « Bereich » garde son choix visible", () => {
  it("le domaine choisi reste offert quand la période n'en porte plus", () => {
    expect(bereichsWahl(["lohn", "planung"], "kraftstoff")).toEqual(["kraftstoff", "lohn", "planung"]);
  });
  it("rien de choisi, ou déjà présent : la liste des données, la même", () => {
    const d = ["lohn", "planung"];
    expect(bereichsWahl(d, "")).toEqual(d);
    expect(bereichsWahl(d, null)).toEqual(d);
    expect(bereichsWahl(d, "lohn")).toEqual(d);
    expect(bereichsWahl(undefined, "")).toEqual([]);
    expect(bereichsWahl([], "lohn")).toEqual(["lohn"]);
  });
  it("la tuile « Bereiche » compte toujours les DONNÉES, le menu passe par la règle", () => {
    expect(VUE).toContain('<div className="kv">{unvollstaendig && !domaenen.length ? "–" : domaenen.length}</div>');
    expect(VUE).toContain("{bereichsWahl(domaenen, fDomaene).map((d) => <option key={d} value={d}>{dIc(d)} {dLabel(d)}</option>)}");
  });
});

describe("③ une entrée ne s'affiche qu'une fois", () => {
  it("la même entrée dans la fenêtre vive ET dans l'archive : une ligne, la première", () => {
    const live = [{ id: "c", v: "live" }, { id: "b" }];
    const archiv = [{ id: "b", v: "archiv" }, { id: "a" }];
    const aus = ohneDoppelte([...live, ...archiv]);
    expect(aus.map((e) => e.id)).toEqual(["c", "b", "a"]);
    expect(aus[1]).toBe(live[1]);
  });
  it("sans identifiant, rien n'est écarté ; `null` est sauté ; l'ordre ne bouge pas", () => {
    const l = [{ aktion: "x" }, null, { aktion: "x" }, { id: 0 }, { id: 0 }, { id: "" }];
    expect(ohneDoppelte(l)).toEqual([{ aktion: "x" }, { aktion: "x" }, { id: 0 }, { id: "" }]);
    expect(ohneDoppelte(undefined)).toEqual([]);
  });
  it("la clé d'une ligne : l'identifiant, sinon sa place — jamais `undefined`", () => {
    expect(zeilenSchluessel({ id: "ev-7" }, 0, 3)).toBe("ev-7");
    expect(zeilenSchluessel({}, 2, 5)).toBe("ohne-id-2-5");
    expect(zeilenSchluessel(null, 0, 0)).toBe("ohne-id-0-0");
    expect(zeilenSchluessel({}, 2, 5)).not.toBe(zeilenSchluessel({}, 2, 6));
  });
  it("l'écran dédouble AVANT de marquer les corrections et de masquer", () => {
    expect(VUE).toContain("mitKorrekturenDerSpanne(ohneDoppelte(mitArchiv ? [...alle, ...archiv] : alle), spaeteKorr).map((e) => gehaltMaskieren(e, drole, lsm))");   // rev-verlauf (fusion) : même ordre — dédoublonner, marquer (avec les corrections hors période, V4), masquer
    expect(VUE).toContain("<div key={zeilenSchluessel(e, i, j)} className=\"vlf-e\"");
  });
});

describe("④ l'écran ne tombe pas et ne ment pas sur une lecture", () => {
  it("un motif qui n'est pas un texte (journal append-only) passe par `personText`, comme l'auteur (n°128)", () => {
    expect(VUE).toContain('{personText(e.grund) && <div className="vlf-grund">💬 {personText(e.grund)}</div>}');
    expect(VUE).not.toContain("💬 {e.grund}");
    expect(VUE).not.toContain("${e.korrigiertDurch[0].akteur}");
  });
  it("une lecture tombée se DIT, une relecture en route aussi", () => {
    expect(VUE).toContain(".catch(() => { if (ok) { setUnvollstaendig(true); setLaedt(false); setLiest(false); } });");
    expect(VUE).not.toContain(".catch(() => setLaedt(false))");
    expect(VUE).toContain('{liest ? tt("Wird geladen …") : tt(unvollstaendig && !alle.length ? "Der Verlauf konnte gerade nicht gelesen werden." : "Keine Einträge für diese Auswahl.")}');
  });
  it("les deux champs de la Richtigstellung et le bouton d'archive se nomment", () => {
    expect(VUE).toContain('aria-label={tt("Was war falsch? (Pflicht)")}');
    expect(VUE).toContain('aria-label={tt("Was ist richtig?")}');
    expect(VUE).toContain("aria-pressed={mitArchiv}");
  });
});

describe("⑤ la semaine tapée à la main (champ texte sous Firefox / Safari de bureau)", () => {
  it("une KW53 qui n'existe pas ne montre pas la KW01 de l'année suivante : aucune borne, comme toute semaine illisible", () => {
    for (const j of [2025, 2027, 2028, 2029, 2030, 2031]) {
      expect(verlaufSpanne("woche", { woche: `${j}-W53` }), `${j} n'a que 52 semaines`).toEqual({});
    }
  });
  it("les années à 53 semaines la gardent", () => {
    expect(verlaufSpanne("woche", { woche: "2026-W53" })).toEqual({ von: "2026-12-28", bis: "2027-01-03" });
    expect(verlaufSpanne("woche", { woche: "2032-W53" })).toEqual({ von: "2032-12-27", bis: "2033-01-02" });
  });
  it("toutes les semaines réelles de 2024 à 2033 gardent leurs bornes : lundi → dimanche, sept jours", () => {
    for (let j = 2024; j <= 2033; j++) {
      for (let kw = 1; kw <= 52; kw++) {
        const s = verlaufSpanne("woche", { woche: `${j}-W${String(kw).padStart(2, "0")}` });
        expect(new Date(s.von + "T12:00:00").getDay(), `${j}-W${kw}`).toBe(1);
        expect(Math.round((Date.parse(s.bis + "T12:00:00Z") - Date.parse(s.von + "T12:00:00Z")) / 86400000)).toBe(6);
      }
    }
    expect(verlaufSpanne("woche", { woche: "2026-W01" })).toEqual({ von: "2025-12-29", bis: "2026-01-04" });
    expect(verlaufSpanne("woche", { woche: "2021-W01" })).toEqual({ von: "2021-01-04", bis: "2021-01-10" });
  });
  it("« w » minuscule et un seul chiffre se lisent", () => {
    expect(verlaufSpanne("woche", { woche: "2026-w46" })).toEqual({ von: "2026-11-09", bis: "2026-11-15" });
    expect(verlaufSpanne("woche", { woche: " 2026-W7 " })).toEqual({ von: "2026-02-09", bis: "2026-02-15" });
  });
});
