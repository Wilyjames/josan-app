// ============================================================
//  HF 19.11 · R9 — trois réserves vues à l'essai réel (clés AN en prod).
//  ① planung:bestaetigte_schicht_schutz_1119 : la case VIDÉE ne dit plus
//     « Jemand anderes ist als „abgerechnet als“ eingetragen. » ; le motif
//     d'hier reste quand quelqu'un d'autre est vraiment inscrit ; AUS = hier.
//  ② planung:vertrag_kontingent_1119 : la pastille longue du quota se replie
//     dans sa cellule (elle n'écrase plus « Gemeldet als ») ; texte entier en
//     title ET aria-label.
//  ③ planung:tag_mit_personen_sichtbar_1119 : dans la GRILLE, « ohne Uhrzeit »
//     est gris et italique (le ton de .sx-ohne-uhrzeit) ; AUS = hier.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { css } from "../../styles.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { schichtSchutzSetzen, entzugMeldung, SCHUTZ_TEXT } from "../../lib/planung/bestaetigteSchichtSchutz.js";
import { empfaengerWechsel, entzugGrund, ENTZUG_GRUND } from "../../modules/einsatzsteuerung/personen.js";
import { STUFE } from "../../lib/planung/vertragsKontingent.js";
import KontingentMarke from "../../modules/einsatzsteuerung/components/KontingentMarke.jsx";
import { tagMitPersonenSichtbarSetzen } from "../../lib/tagMarken.js";

const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const APP = lies("../../legacy/App.jsx");

afterEach(() => { schichtSchutzSetzen(null); tagMitPersonenSichtbarSetzen(null); schalterLeserSetzen(null); });

/** Les déclarations de toutes les règles dont un sélecteur contient `teil`. */
function regeln(teil) {
  const out = [];
  const re = /([^{}]+)\{([^{}]*)\}/g; let m;
  while ((m = re.exec(css))) if (m[1].includes(teil)) out.push({ sel: m[1].trim(), decl: m[2].replace(/\s+/g, "") });
  return out;
}

// ------------------------------------------------------------
//  ① Le motif de la cloche quand la case est vidée
// ------------------------------------------------------------
const SD = { mitarbeiter: [{ id: "ma-x", name: "Testa Eins" }, { id: "ma-y", name: "Testo Zwei" }, { id: "ma-z", name: "Testi Drei" }] };
const zelle = (gemeldet, abgerechnet = "") => ({ funktion: "100 SI", gemeldet, abgerechnet, maId: "", abMaId: "" });
const ORT = { tag: 2, tagWort: "Mi", datum: "2026-11-18", datumKurz: "18.11.", uhrzeit: "07:00-15:00", baustelle: "BST-TEST" };
const glocke = (vorher, nachher) => {
  const w = empfaengerWechsel(vorher, nachher, SD);
  return { w, m: entzugMeldung({ maId: "ma-y", ort: ORT, wi: 0, weekTag: "KW47", bi: 0, grund: entzugGrund(w) }) };
};

describe("① Schutz AN : la case vidée", () => {
  it("abgerechnet vidé (gemeldet vide aussi) : le motif dit « ausgetragen », jamais « Jemand anderes »", () => {
    schichtSchutzSetzen(true);
    const { w, m } = glocke(zelle("", "Testo Zwei"), zelle("", ""));
    expect(w.neu).toEqual([]);
    expect(m.text).not.toContain("Jemand anderes");
    expect(m.text).toContain("Du bist aus dieser Schicht ausgetragen worden.");
    expect(SCHUTZ_TEXT.ausgetragen).toBe("Du bist aus dieser Schicht ausgetragen worden.");
  });
  it("gemeldet vidé : même motif", () => {
    schichtSchutzSetzen(true);
    const { m } = glocke(zelle("Testo Zwei"), zelle(""));
    expect(m.text).toContain(SCHUTZ_TEXT.ausgetragen);
  });
  it("quelqu'un d'autre VRAIMENT inscrit en « abgerechnet als » : le motif d'hier reste", () => {
    schichtSchutzSetzen(true);
    const { m } = glocke(zelle("Testa Eins", "Testo Zwei"), zelle("Testa Eins", "Testi Drei"));
    expect(m.text).toContain(ENTZUG_GRUND.abgerechnet);
    expect(m.text).not.toContain(SCHUTZ_TEXT.ausgetragen);
  });
  it("quelqu'un d'autre inscrit en « gemeldet als » : le motif d'hier reste", () => {
    schichtSchutzSetzen(true);
    const { m } = glocke(zelle("Testo Zwei"), zelle("Testi Drei"));
    expect(m.text).toContain(ENTZUG_GRUND.gemeldet);
  });
  it("AUS : rien ne change (le motif d'hier, même sur une case vidée)", () => {
    schichtSchutzSetzen(false);
    const w = empfaengerWechsel(zelle("", "Testo Zwei"), zelle("", ""), SD);
    expect(entzugGrund(w)).toBe(ENTZUG_GRUND.abgerechnet);
    expect(entzugGrund({ wegen: "abgerechnet" })).toBe(ENTZUG_GRUND.abgerechnet);
  });
  it("AN : un `wechsel` sans liste `neu` (ancien appelant) garde le motif d'hier", () => {
    schichtSchutzSetzen(true);
    expect(entzugGrund({ wegen: "abgerechnet" })).toBe(ENTZUG_GRUND.abgerechnet);
    expect(entzugGrund(null)).toBe(ENTZUG_GRUND.standard);
  });
  it("le chemin d'App.jsx est celui-ci (setP → meldeEntfernt(…, entzugGrund(wechsel)))", () => {
    expect(APP).toContain("meldeEntfernt(bi,pi,d,p.name,p.maId,entzugGrund(wechsel));");
  });
});

// ------------------------------------------------------------
//  ② La pastille du quota dans la cellule
// ------------------------------------------------------------
describe("② Kontingent : la pastille longue reste dans sa cellule", () => {
  const U = { stufe: STUFE.UEBER, istMin: 750, sollMin: 600, prozent: 25, quelle: "plan" };
  it("elle porte la classe du repli, et le texte entier en title ET aria-label", () => {
    const html = renderToStaticMarkup(h(KontingentMarke, { urteil: U, voll: true }));
    expect(html).toMatch(/class="[^"]*\bkontingent-marke\b/);
    expect(html).toContain("12,5 h / 10,0 h Wochenkontingent (+25 %)");
    const t = /title="([^"]*)"/.exec(html)[1];
    expect(/aria-label="([^"]*)"/.exec(html)?.[1]).toBe(t);
  });
  it("la feuille la laisse se replier et la borne à sa cellule, plus fort que le nowrap du plan", () => {
    const r = regeln(".kontingent-marke");
    expect(r.length).toBeGreaterThan(0);
    const alle = r.map((x) => x.decl).join(";");
    expect(alle).toContain("white-space:normal");
    expect(alle).toContain("max-width:100%");
    expect(alle).toMatch(/overflow-wrap:(break-word|anywhere)/);
    // la règle d'hier « .dispo-plan .k2-team .wchip{white-space:nowrap} » doit perdre
    expect(r.some((x) => x.sel.split(",").some((s) => s.includes(".dispo-plan") && s.includes(".wchip.kontingent-marke")))).toBe(true);
  });
  it("AUS : l'appelant ne rend pas la pastille (jugement null) — rien ne change", () => {
    expect(renderToStaticMarkup(h(KontingentMarke, { urteil: null, voll: true }))).toBe("");
    // 20.11.2026 · hotfix « Planung nach Vertrag durchgehend » : l'appel reçoit `kontext` seulement sous la clé
    // planung:vertrag_kontingent_durchgehend_1120 (AUS → kontext null → la pastille d'hier, octet pour octet,
    // prouvé par src/__tests__/hf-kontingent-durchgehend-1120/aus-identisch.test.jsx). AUS de la clé du 19.11 :
    // ku = null, l'appelant ne rend toujours rien.
    expect(APP).toContain("const km=ku?<KontingentMarke urteil={ku} tt={tt} voll={voll} kontext={kontingentDurchgehendAn()?{");
    expect(APP).toContain(":null}/>:null;/* 20.11 (clé durchgehend, AUS = null) : la pastille cliquable */");
  });
});

// ------------------------------------------------------------
//  ③ « ohne Uhrzeit » dans la grille
// ------------------------------------------------------------
describe("③ Tag sichtbar : « ohne Uhrzeit » gris et italique dans la grille", () => {
  it("la classe existe dans la feuille, au ton de .sx-ohne-uhrzeit", () => {
    const decl = regeln(".wm-ohne-uhrzeit").map((x) => x.decl).join(";");
    expect(decl).toContain("color:var(--tx-muted)");
    expect(decl).toContain("font-style:italic");
    expect(decl).toContain("font-weight:var(--fw-text)");
  });
  it("la carte de la grille la pose sous AN seulement ; AUS garde le texte nu d'hier", () => {
    const i = APP.indexOf('<b className="wm-zeit">');
    expect(i).toBeGreaterThan(0);
    const zeile = APP.slice(i, APP.indexOf("</b>", i));
    expect(zeile).toContain('tagMitPersonenSichtbarAn()?<span className="wm-ohne-uhrzeit">{tt("ohne Uhrzeit")}</span>:tt("ohne Uhrzeit")');
  });
});
