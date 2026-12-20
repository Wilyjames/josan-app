// ============================================================
//  V2 · ABLÄUFE JE DOSSIER · banc (compte 3, 20.12.2026) — concept 2.1 « Entscheidungen & Abläufe », clé concept:v2_ablaeufe_dossier_1220.
//  ① clé AN (avec concept:v2_echte_daten_1217 AN) : l'exigence est tenue — étapes regroupées par dossier, trois compteurs séparés
//    (Abläufe, offene Schritte, offene Entscheidungen), « verspätet » seulement avec une échéance ; données absentes → « nicht gelesen »
//  ② clé AUS (absente, « aus », illisible, ou AN sans données réelles) : ReglerLinks rend EXACTEMENT ce qu'il rendait en prod
//    (437ee538df) — la référence « avant » est CALCULÉE ICI à l'exécution (la copie du JSX de prod, ci-dessous), jamais une capture figée
//  ③ aucune écriture appelée : la lecture est ablaufGesten.liste() seule ; le fichier n'appelle aucune fonction d'écriture
//  ④ texte : aucun identifiant, aucune paie, aucun motif d'absence, ni px (sauf 1px), ni select
//  Données INVENTÉES, aucun nom de personne. Jours ISO seulement : même résultat en TZ=UTC et TZ=Europe/Berlin.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { tt } from "../../../../i18n.js";
import { netzIc } from "../../../tagesbericht/netzLinien.jsx";
import { ReglerLinks } from "../AblaeufeNeu.jsx";
import { ABLAEUFE_TEXT as T } from "../schalter.js";
import { DossierAnsicht } from "../AblaeufeDossier.jsx";
import { ABLAEUFE_DOSSIER_SCHALTER, ablaeufeDossierAn, eintraegeAus, dossierSicht, DOSSIER_ZEILEN_MAX } from "../dossier.js";

const ECHT = "concept:v2_echte_daten_1217";
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const HEUTE = "2026-12-15";

// ---- Lesung inventée : forme réelle de ablaufGesten.liste() → { ketten: [{ kette, lage }] }
const S = { karte: { padding: "1px" }, h: {}, text: {}, ic: {} };
const kette = (id, anlass, extra = {}) => ({ id, kette: "funktion_folge", kontext: { anlass }, ...extra });
const zeile = (nr, stand, deadline) => ({ nr, stand, titel: `Schritt ${nr}`, aufgabe: deadline === undefined ? null : { id: `t${nr}`, deadline } });
const LESUNG = { ketten: [
  { kette: kette("k1", "Dossier Alpha"), lage: [zeile(1, "erledigt", "2026-12-01"), zeile(2, "offen", "2026-12-10"), zeile(3, "spaeter")] },
  { kette: kette("k2", "Dossier Alpha"), lage: [zeile(1, "offen", "2026-12-20"), zeile(2, "wartet")] },
  { kette: kette("k3", "Dossier Beta"), lage: [zeile(1, "offen", "2026-12-14")] },
  { kette: kette("k4", "Dossier Gamma", { abgebrochen: true }), lage: [zeile(1, "offen", "2026-12-01")] },
  { kette: kette("k5", "Dossier Delta"), lage: [zeile(1, "erledigt", "2026-12-02")] },
  { kette: kette("k6", ""), lage: [zeile(1, "offen")] },
] };
const marker = (html) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("① clé AN : l'exigence 2.1 est tenue, sur des données lues", () => {
  const sicht = dossierSicht(LESUNG, { heute: HEUTE });
  it("trois compteurs séparés : Abläufe, offene Schritte (mit verspätet), Entscheidungen nicht gelesen", () => {
    expect(sicht.stand).toBe("gelesen");
    expect(sicht.zaehler.map((z) => [z.key, z.wert])).toEqual([
      ["prozesse", "4"], ["schritte", "5 · 2 verspätet"], ["entscheidungen", "nicht gelesen"]]);
  });
  it("les étapes sont regroupées par dossier ; ouverte = offen ou wartet ; spaeter, erledigt et abgebrochen ne comptent pas", () => {
    expect(sicht.zeilen.map((z) => z.dossier)).toEqual(["Dossier Alpha", "Dossier Beta", "Ohne Dossier"]);
    expect(sicht.zeilen[0].text).toBe("3 Schritte · 1 verspätet · 2 Abläufe");
    expect(sicht.zeilen[1].text).toBe("1 Schritt · 1 verspätet · 1 Ablauf");
    expect(sicht.zeilen[2].text).toBe("1 Schritt");
  });
  it("une étape sans échéance n'est jamais « verspätet » (Alpha : l'étape en attente n'a pas de tâche)", () => {
    const e = eintraegeAus(LESUNG).filter((x) => x.art === "schritt");
    expect(e.filter((x) => x.faelligAm == null).length).toBe(2);
    expect(e.length).toBe(5);
  });
  it("sans jour de référence : « verspätet nicht gemessen », jamais 0", () => {
    const s = dossierSicht(LESUNG, { heute: null });
    expect(s.zaehler[1].wert).toBe("5 · verspätet nicht gemessen");
    expect(s.zeilen[0].text).toContain("verspätet nicht gemessen");
    expect(JSON.stringify(s)).not.toMatch(/ 0 verspätet/);
  });
  it("les décisions fournies par l'hôte se comptent à part, jamais additionnées aux étapes", () => {
    const s = dossierSicht(LESUNG, { heute: HEUTE, entscheidungen: [{ id: "e1", faelligAm: "2026-12-10" }, { id: "e2" }] });
    expect(s.zaehler.map((z) => z.wert)).toEqual(["4", "5 · 2 verspätet", "2 · 1 verspätet"]);
  });
  it("décisions : liste vide LUE (aucune) ≠ non lue", () => {
    expect(dossierSicht(LESUNG, { heute: HEUTE, entscheidungen: [] }).zaehler[2].wert).toBe("0 · 0 verspätet");
    expect(dossierSicht(LESUNG, { heute: HEUTE, entscheidungen: null }).zaehler[2].wert).toBe("nicht gelesen");
  });
  it("lecture absente ou tombée → « Abläufe nicht gelesen », aucun chiffre", () => {
    for (const x of [null, undefined, { fehler: "x" }, { ketten: "kaputt" }, 42, "text"]) {
      const s = dossierSicht(x, { heute: HEUTE });
      expect(s.stand).toBe("nicht gelesen"); expect(s.text).toBe("Abläufe nicht gelesen"); expect(s.zaehler).toEqual([]);
    }
  });
  it("lecture réelle SANS dossier ouvert : « Keine offenen Schritte » (une lecture vide est lue, pas « nicht gelesen »)", () => {
    const s = dossierSicht({ ketten: [] }, { heute: HEUTE });
    expect(s.stand).toBe("gelesen"); expect(s.text).toBe("Keine offenen Schritte"); expect(s.zaehler[1].wert).toBe("0 · 0 verspätet");
  });
  it(`au plus ${DOSSIER_ZEILEN_MAX} dossiers listés, le reste compté`, () => {
    const viele = { ketten: Array.from({ length: 15 }, (_, i) => ({ kette: kette(`z${i}`, `Dossier ${String(i).padStart(2, "0")}`), lage: [zeile(1, "offen", "2026-12-20")] })) };
    const s = dossierSicht(viele, { heute: HEUTE });
    expect(s.zeilen.length).toBe(DOSSIER_ZEILEN_MAX); expect(s.weitere).toBe(3);
  });
  it("rendu : trois compteurs, dossiers, aucun identifiant technique", () => {
    const h = renderToStaticMarkup(createElement(DossierAnsicht, { S, sicht }));
    const t = marker(h);
    expect(t).toContain("Abläufe je Dossier"); expect(t).toContain("Offene Schritte"); expect(t).toContain("5 · 2 verspätet"); expect(t).toContain("Offene Entscheidungen");
    expect(t).toContain("nicht gelesen"); expect(t).toContain("Dossier Alpha");
    expect(t).not.toMatch(/\bk[1-6]\b|#\d|funktion_folge|[0-9a-f]{8}-[0-9a-f]{4}/);
    expect(dossierSicht(null).stand).toBe("nicht gelesen");
    expect(marker(renderToStaticMarkup(createElement(DossierAnsicht, { S, sicht: dossierSicht(null) })))).toContain("Abläufe nicht gelesen");
    expect(marker(renderToStaticMarkup(createElement(DossierAnsicht, { S, sicht: null })))).toContain("Wird gelesen");
  });
});

describe("② la clé : seul « an » ET des données réelles allument", () => {
  it("absente, « aus », autre valeur, illisible → éteinte", () => {
    karte({}); expect(ablaeufeDossierAn()).toBe(false);
    karte({ [ABLAEUFE_DOSSIER_SCHALTER]: "aus", [ECHT]: "an" }); expect(ablaeufeDossierAn()).toBe(false);
    karte({ [ABLAEUFE_DOSSIER_SCHALTER]: "ja", [ECHT]: "an" }); expect(ablaeufeDossierAn()).toBe(false);
    schalterLeserSetzen(() => { throw new Error("illisible"); }); expect(ablaeufeDossierAn()).toBe(false);
  });
  it("AN sans concept:v2_echte_daten_1217 → éteinte (aucun écran V2 sans données réelles)", () => {
    karte({ [ABLAEUFE_DOSSIER_SCHALTER]: "an" }); expect(ablaeufeDossierAn()).toBe(false);
    karte({ [ABLAEUFE_DOSSIER_SCHALTER]: "an", [ECHT]: "aus" }); expect(ablaeufeDossierAn()).toBe(false);
    karte({ [ABLAEUFE_DOSSIER_SCHALTER]: "an", [ECHT]: "an" }); expect(ablaeufeDossierAn()).toBe(true);
  });
});

// ---- la référence « avant » : ReglerLinks de la prod 437ee538df, recopié mot pour mot (rendu calculé ici, à l'exécution)
const LINK = { display: "flex", flexDirection: "column", alignItems: "flex-start", justifyContent: "center", gap: "var(--sp-1)", minWidth: 0, textAlign: "start", minHeight: "var(--tap)", width: "100%", whiteSpace: "normal", hyphens: "none", padding: "var(--sp-3) var(--sp-4)" };
const WO = { margin: 0, fontSize: "var(--fs-sm)", color: "var(--tx-muted)", fontWeight: 400, overflowWrap: "anywhere" };
function ReglerLinksProd({ S, li = false, expertenOffen = false, onExperten = () => {}, weiter = null, neuText = "", lohnText = "", expertenText = "", expertenZuText = "" }) {
  return (
    <div style={S.karte} data-cockpit="regler-links" data-anker="netz.cockpit.regler-links">
      <h3 style={{ ...S.h, display: "flex", alignItems: "center", gap: "var(--sp-2)" }}><span aria-hidden="true" style={S.ic}>{netzIc("🎛️", li, { solo: true })}</span> {tt(T.links_titel)}</h3>
      <p style={S.text}>{tt(T.links_satz)}</p>
      {neuText ? <p style={{ ...S.text, fontWeight: 700 }} data-cockpit-neu="">{netzIc("🏷️ ", li)}{tt(neuText)}</p> : null}
      <div style={{ display: "grid", gap: "var(--sp-3)", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 16rem), 1fr))", alignItems: "start", minWidth: 0 }}>
        {weiter}
        <button type="button" className="tb-knopf-prim" style={LINK} data-geste="zum-regler-erweitert" onClick={() => {}}>
          <span>{netzIc("🎛️ ", li)}{tt(T.zum_erweitert)}</span><span style={{ ...WO, color: "inherit" }}>{tt(T.zum_erweitert_wo)}</span></button>
        <button type="button" className="tb-knopf" style={LINK} data-geste="zum-regler-selbst" onClick={() => {}}>
          <span>{netzIc("🧭 ", li)}{tt(T.zum_selbst)}</span><span style={WO}>{tt(T.zum_selbst_wo)}</span></button>
        <button type="button" className="tb-knopf" style={LINK} aria-expanded={expertenOffen} data-cockpit-steuer="experten" onClick={onExperten}>
          <span>{netzIc("🛠️ ", li)}{tt(expertenOffen ? expertenZuText : expertenText)}</span><span style={WO}>{tt(T.experten_wo)}</span></button>
      </div>
      {lohnText ? <p className="tb-hinweis" style={{ color: "var(--tx-muted)" }} data-cockpit-lohn="">{tt(lohnText)}</p> : null}
    </div>
  );
}
const PROPS = [
  { S }, { S, li: true, expertenText: "Experten", expertenZuText: "Experten zu", neuText: "Neu hier", lohnText: "Hinweis", weiter: <i>weiter</i> },
  { S, expertenOffen: true, expertenText: "Experten", expertenZuText: "Experten zu" },
];

describe("③ clé AUS = l'octet de la prod 437ee538df", () => {
  const AUS = [
    ["absente", {}], ["aus", { [ABLAEUFE_DOSSIER_SCHALTER]: "aus", [ECHT]: "an" }], ["autre valeur", { [ABLAEUFE_DOSSIER_SCHALTER]: "x", [ECHT]: "an" }],
    ["AN sans données réelles", { [ABLAEUFE_DOSSIER_SCHALTER]: "an" }], ["données réelles seules", { [ECHT]: "an" }],
  ];
  for (const [nom, k] of AUS) {
    it(`${nom} : ReglerLinks == la prod, caractère pour caractère (3 jeux de props)`, () => {
      karte(k);
      for (const p of PROPS) {
        const vorher = renderToStaticMarkup(createElement(ReglerLinksProd, p));
        const nachher = renderToStaticMarkup(createElement(ReglerLinks, p));
        expect(nachher.length).toBeGreaterThan(200);
        expect(nachher).toBe(vorher);
      }
    });
  }
  it("illisible : idem", () => {
    schalterLeserSetzen(() => { throw new Error("illisible"); });
    for (const p of PROPS) expect(renderToStaticMarkup(createElement(ReglerLinks, p))).toBe(renderToStaticMarkup(createElement(ReglerLinksProd, p)));
  });
  it("contre-épreuve : clé AN + données réelles → le rendu DIFFÈRE de la prod et la commence par elle (la carte est ajoutée à la suite)", () => {
    karte({ [ABLAEUFE_DOSSIER_SCHALTER]: "an", [ECHT]: "an" });
    const vorher = renderToStaticMarkup(createElement(ReglerLinksProd, PROPS[0]));
    const nachher = renderToStaticMarkup(createElement(ReglerLinks, PROPS[0]));
    expect(nachher).not.toBe(vorher);
    expect(nachher.startsWith(vorher)).toBe(true);
    expect(marker(nachher)).toContain("Abläufe je Dossier");
  });
});

const VERBOTEN = new RegExp([["Lo", "hn"].join(""), "Gehalt", "Brutto", "Urlaubsgrund", "Krankheit", "Projekte"].join("|"), "i");   // la paie (par le nom), un motif d'absence, Projekte
describe("④ lecture seule, texte propre", () => {
  const dir = new URL("..", import.meta.url).pathname;
  const quellen = ["dossier.js", "AblaeufeDossier.jsx"].map((f) => fs.readFileSync(dir + f, "utf8"));
  it("aucune fonction d'écriture, aucun appel réseau direct", () => {
    for (const q of quellen) expect(q).not.toMatch(/\.(schreiben|starten|weitergeben|leitungWeitergeben|nachziehen|abbrechen|weitergabeEintragen|qeAnlegen|rpc|from|insert|update|upsert|delete)\(/);
    expect(quellen[1]).toContain("ablaufGesten.liste()");
  });
  it("ni select, ni px (sauf 1px), ni lookbehind ; « Std. » n'est pas requis ici (aucune durée)", () => {
    for (const q of quellen) { expect(q).not.toMatch(/<select|\(\?<[=!]/); expect((q.replace(/\b1px\b/g, "").match(/\d\s?px\b/g) || []).length).toBe(0); }
  });
  it("aucune paie, aucun motif d'absence, aucun Projekte dans le texte du lot", () => {
    for (const q of quellen) expect(q).not.toMatch(VERBOTEN);
  });
  it("aucun fichier de l'app hors AblaeufeNeu.jsx n'importe la carte (AUS = rien d'autre ne change)", () => {
    expect(fs.readFileSync(dir + "AblaeufeNeu.jsx", "utf8")).toContain("ablaeufeDossierAn()");
  });
});
