// ============================================================
//  04.09.2026 — BANC DE CONSTRUCTION (ronde des audits, territoire D).
//
//  RÈGLE DE LE PROPRIÉTAIRE, 04.09.2026 13 h 30 : « avant un acte qui peut être très
//  important, on doit demander si la personne est sûre » — et la DÉCISION DE
//  LA SESSION (audit §F) range explicitement les décisions non destructrices
//  mais lourdes, prises d'un clic direct avec motif, sous cette même question,
//  SANS le mot d'irréversible tant qu'une reprise existe.
//
//  CE QUI ÉTAIT MESURÉ (audit-bestaetigung-kacheln, A1-11 / A1-12) :
//  `AbwesenheitenView.jsx` appelait `einsatzFreigabeEntscheiden` directement
//  au `onClick`. Le geste qui sort un homme de ses Schichten — ou qui l'y
//  laisse malgré un congé accordé — partait sur un clic, alors que sa REPRISE
//  (`zuruecknehmen`, dix lignes plus bas) posait une `frage()` complète avec
//  motif obligatoire. La reprise était plus lourde que la décision.
//
//  ET (audit-felder, territoire 4) : le champ « Grund » était le seul enfant
//  du `.fgrid` sans `<label>` — le placeholder faisait l'étiquette et
//  disparaissait à la première frappe, sur le champ qui devient Pflicht au
//  refus.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import fs from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { queryClient } from "../../../data/queryClient.js";
import { setActiveLang } from "../../../i18n.js";
import AbwesenheitenView from "../components/AbwesenheitenView.jsx";

const QUELLE = new URL("../components/AbwesenheitenView.jsx", import.meta.url);
const src = fs.readFileSync(QUELLE, "utf8");

const BASIS = { antraege: [], verf: {}, data: { stammdaten: { mitarbeiter: [] } } };
const OFFEN = {
  antragId: "a-bauD", maId: "ma-bauD", maName: "Piotr Zielinski",
  von: "2026-06-01", bis: "2026-06-03", status: "offen",
  schichten: [{ baustelle: "T12-C", datum: "2026-06-02", bestaetigt: true }],
};

const rendre = (props) => {
  queryClient.setQueryData(["verwaltung", "einsatzfreigaben"], [OFFEN]);
  return renderToStaticMarkup(createElement(
    QueryClientProvider, { client: queryClient },
    createElement(AbwesenheitenView, { ...BASIS, ...props })));
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setActiveLang("de");
  queryClient.clear();
});

// Le corps de `entscheiden`, du `const entscheiden` jusqu'au `zuruecknehmen`
// qui le suit : c'est là, et nulle part ailleurs, que la question doit être.
const corpsEntscheiden = () => {
  const i = src.indexOf("const entscheiden = async");
  const j = src.indexOf("const zuruecknehmen = async");
  expect(i, "la fonction `entscheiden` existe toujours").toBeGreaterThan(0);
  expect(j, "la fonction `zuruecknehmen` existe toujours").toBeGreaterThan(i);
  return src.slice(i, j);
};

describe("A1-11 / A1-12 · la décision demande « Bist du sicher ? » AVANT d'agir", () => {
  it("① la question est posée, et elle est posée AVANT l'appel à la porte", () => {
    const corps = corpsEntscheiden();
    const frageIdx = corps.indexOf("await frage({");
    const porteIdx = corps.indexOf("einsatzFreigabeEntscheiden");
    expect(frageIdx, "aucune `frage()` dans `entscheiden`").toBeGreaterThan(-1);
    expect(porteIdx, "l'appel à la porte a disparu").toBeGreaterThan(-1);
    expect(frageIdx, "la boîte doit précéder l'acte, pas le suivre").toBeLessThan(porteIdx);
  });

  it("② sans `eingabe`, `frage()` rend un BOOLÉEN — le garde le lit comme tel", () => {
    // Piège documenté dans lib/frage.js : avec `eingabe` la réponse est
    // `{ ok, text }`, sans elle c'est `true`/`false`. Lire `.ok` sur un
    // booléen laisserait TOUT passer.
    const corps = corpsEntscheiden();
    expect(corps, "cette boîte ne doit pas redemander un motif déjà saisi").not.toMatch(/eingabe\s*:/);
    expect(corps, "le retour booléen doit garder l'acte").toMatch(/if\s*\(!ja\)\s*return;/);
  });

  it("③ elle nomme l'objet : la personne, ses dates, ses Schichten", () => {
    const corps = corpsEntscheiden();
    expect(corps).toContain("f.maName");
    expect(corps).toContain("tagLabel(f.von)");
    expect(corps).toMatch(/schichten \|\| \[\]\)\.length/);
  });

  it("④ le motif déjà saisi est RELU dans la boîte — il n'est pas redemandé", () => {
    const corps = corpsEntscheiden();
    expect(corps).toMatch(/const motiv = \(grund\[f\.antragId\] \|\| ""\)\.trim\(\)/);
    expect(corps, "le motif doit apparaître dans le texte de la boîte").toMatch(/motiv \?/);
  });

  it("⑤ l'okLabel nomme l'acte (n°145) et la boîte ne ment pas sur la gravité", () => {
    const corps = corpsEntscheiden();
    expect(corps).toContain('okLabel: frei ? tt("Ja, freigeben") : tt("Ja, ablehnen")');
    // Décision de la session : révisable depuis `zuruecknehmen` — donc PAS de
    // rouge, et surtout aucune promesse d'irréversible.
    expect(corps).toMatch(/gefahr:\s*false/);
    for (const mot of ["unwiderruflich", "endgültig", "rückgängig"])
      expect(corps, `« ${mot} » serait faux : la reprise existe`).not.toContain(mot);
  });
});

describe("audit des champs · le motif a enfin une étiquette et sa hauteur", () => {
  it("⑥ le champ est une textarea .inp.ta de 3 lignes dans un <label class=lbl>", () => {
    const html = rendre({ drole: "einsatzleiter", akteur: "Ott" });
    expect(html, "la ligne à décider est bien rendue").toContain("Piotr Zielinski");
    expect(html, "l'étiquette doit rester visible pendant la frappe")
      .toContain('<label class="lbl">Grund (bei Ablehnung Pflicht)');
    expect(html).toMatch(/<textarea class="inp ta" rows="3"/);
    expect(html, "plus d'input d'une ligne pour un motif de refus")
      .not.toContain('placeholder="Grund (bei Ablehnung Pflicht) …"');
  });

  it("⑦ les deux boutons de décision sont toujours là — on n'a rien retiré", () => {
    const html = rendre({ drole: "einsatzleiter", akteur: "Ott" });
    expect(html).toContain("Freigeben");
    expect(html).toContain("Ablehnen");
  });
});
