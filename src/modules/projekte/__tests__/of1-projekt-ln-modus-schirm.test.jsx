// ============================================================
//  OF-1 « Offenbach » (M9, 03.12.2026) — le réglage LN du projet dans l'écran Projekte.
//  Clé client ln:projekt_buero_1203 : AUS (défaut) = l'écran d'aujourd'hui À L'OCTET — le HTML du détail
//  ouvert sous AN, privé de la seule section neuve, est identique au HTML sous AUS ; aucun texte neuf sous AUS.
//  AN : select « LN-Modus » (Standard / Infrago Büro (Offenbach)) + case « Unterschrift vor Freigabe
//  erforderlich » (cochée par défaut = null) ; Leitung (sonder.vollzugriff) seule écrit ; l'écriture passe
//  par projekteRepository.aendern (porte existante). Monde inventé.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientContext, QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { PROJEKTE_QK, projekteRepository } from "../repository.js";
import { PROJEKTE_KEY } from "../logic.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { lnProjektBueroSetzen, LN_PROJEKT_BUERO_SCHALTER } from "../../ln/projektBuero.js";
import ProjekteBereich from "../components/ProjekteBereich.jsx";
import ProjektLnModus from "../components/ProjektLnModus.jsx";
import { flach, alle } from "./rev-projekte-1111-flach.js";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";

// Wortlaut 459 (M9, 04.12) : la liste « LN-Modus » passe par JosanWahl, qui ne rend ses lignes qu'à l'ouverture. Le VRAI
// composant est rendu ; ses props sont gardées pour relire ses <option> exactement comme le natif les rendait (méthode M13).
const W = vi.hoisted(() => ({ wahlen: [] }));
vi.mock("../../gemeinsam/JosanWahl.jsx", async (orig) => {
  const Echt = (await orig()).default;
  const { createElement: ce } = await import("react");
  return { default: (p) => { W.wahlen.push(p); return ce(Echt, p); } };
});
const optionen = () => W.wahlen.map((p) => renderToStaticMarkup(<select value={p.value} onChange={() => {}}>{p.children}</select>)).join("");

const NEU = ["LN-Modus", "LN-MODUS", "Infrago Büro", "Unterschrift vor Freigabe", "Nur die Leitung stellt", "infrago_buero"];
const P = { id: "p-of1", titel: "OF1-Strecke (erfunden)", kunde: "OF1-Kunde", budget: { gesamt: 1000 }, baustellen: [], anrs: [] };

beforeEach(() => { W.wahlen.length = 0; for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); queryClient.clear(); lnProjektBueroSetzen(null); _readFromFuerBank({}); });
afterEach(() => { setDemo(false); _readFromFuerBank(null); lnProjektBueroSetzen(null); });

/** Le HTML du projet OUVERT (useState n°1 = offenId), pour `drole`. */
function detail(drole, projekt = P) {
  queryClient.setQueryData(PROJEKTE_QK, { projekte: [projekt], nachtraege: [], kataloge: {} });
  const baum = flach(ProjekteBereich, { data: { weeks: [] }, drole, toast: () => {} },
    { zustand: { 1: projekt.id }, kontexte: new Map([[QueryClientContext, queryClient]]) });
  return renderToStaticMarkup(<QueryClientProvider client={queryClient}>{baum}</QueryClientProvider>);
}
const sektion = (projekt, darf) => renderToStaticMarkup(<ProjektLnModus projekt={projekt} darf={darf} setzen={() => {}} />);

describe("AUS (défaut) : l'écran d'aujourd'hui, à l'octet", () => {
  it("clé absente : aucun texte neuf dans le détail ouvert (Leitung, Projektmanager)", () => {
    for (const d of ["master", "chefin", "projektmanager", "lnb"]) {
      const h = detail(d);
      expect(h, d).toContain("OF1-Strecke (erfunden)");
      for (const w of NEU) expect(h.includes(w), `${d} : « ${w} »`).toBe(false);
    }
  });
  it("clé absente = clé « aus » = autre valeur = forcée false : même HTML", () => {
    const basis = detail("master");
    _readFromFuerBank({ [LN_PROJEKT_BUERO_SCHALTER]: "aus" }); expect(detail("master")).toBe(basis);
    _readFromFuerBank({ [LN_PROJEKT_BUERO_SCHALTER]: "ein" }); expect(detail("master")).toBe(basis);
    _readFromFuerBank({}); lnProjektBueroSetzen(false); expect(detail("master")).toBe(basis);
  });
  it("un projet qui porte déjà le réglage ne change rien sous AUS", () => {
    const basis = detail("master");
    const mit = detail("master", { ...P, ln_modus: "infrago_buero", unterschrift_vor_freigabe: false });
    expect(mit).toBe(basis);
  });
  it("AN − la section neuve = AUS, octet pour octet (la seule différence est la section)", () => {
    for (const [d, darf] of [["master", true], ["projektmanager", false]]) {
      const aus = detail(d);
      _readFromFuerBank({ [LN_PROJEKT_BUERO_SCHALTER]: "an" });
      const an = detail(d);
      _readFromFuerBank({});
      const s = sektion(P, darf);
      expect(an.split(s).length - 1, d).toBe(1);
      expect(an.replace(s, ""), d).toBe(aus);
    }
  });
  it("source : la section n'est rendue que derrière lnProjektBueroAn(), aucun hook neuf, aucune ligne ajoutée à l'écran", () => {
    const src = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");
    const use = src.split("\n").filter((l) => l.includes("<ProjektLnModus"));
    expect(use).toHaveLength(1);
    expect(use[0].trim().startsWith("</section>{lnProjektBueroAn() && <ProjektLnModus")).toBe(true);   // sur une ligne existante : aucune ligne ne se décale (bancs à lignes épinglées)
  });
});

describe("AN : le réglage", () => {
  beforeEach(() => { _readFromFuerBank({ [LN_PROJEKT_BUERO_SCHALTER]: "an" }); });
  it("Leitung : select actif (Standard / Infrago Büro (Offenbach)), case cochée par défaut (null = ja)", () => {
    const h = detail("master");
    expect(h).toContain("LN-Modus");
    expect(h).not.toContain("<select");   // Wortlaut 459
    expect(optionen()).toContain(">Standard</option>");
    expect(optionen()).toContain(">Infrago Büro (Offenbach)</option>");
    W.wahlen.length = 0;
    expect(h).toContain("Unterschrift vor Freigabe erforderlich");
    const s = sektion(P, true);
    expect(s).not.toContain("disabled");
    expect(W.wahlen.at(-1).disabled).toBe(false);
    expect(s).toMatch(/type="checkbox" checked=""/);
    expect(s).not.toContain("Nur die Leitung");
  });
  it("hors Leitung (projektmanager, lnb, einsatzleiter) : lecture seule + le motif", () => {
    for (const d of ["projektmanager", "lnb", "einsatzleiter"]) {
      const h = detail(d);
      expect(h, d).toContain("Nur die Leitung stellt den LN-Modus ein.");
      expect(h.replace(sektion(P, false), "§"), d).toContain("§");
    }
  });
  it("projet réglé : « Infrago Büro » choisi, case décochée", () => {
    const s = sektion({ ...P, ln_modus: "infrago_buero", unterschrift_vor_freigabe: false }, true);
    expect(s).not.toContain("<select");
    expect(optionen()).toMatch(/<option value="infrago_buero" selected="">/);
    expect(s).not.toMatch(/checked=""/);
  });
  it("les gestes : Infrago → 'infrago_buero', Standard → null ; décocher → false, cocher → null", () => {
    const gesetzt = [];
    const baum = ProjektLnModus({ projekt: P, darf: true, setzen: (p) => gesetzt.push(p) });
    const sel = alle(baum, (n) => n.type === JosanWahl)[0];
    const box = alle(baum, (n) => n.type === "input" && n.props.type === "checkbox")[0];
    sel.props.onChange({ target: { value: "infrago_buero" } });
    sel.props.onChange({ target: { value: "" } });
    box.props.onChange({ target: { checked: false } });
    box.props.onChange({ target: { checked: true } });
    expect(gesetzt).toEqual([{ ln_modus: "infrago_buero" }, { ln_modus: null }, { unterschrift_vor_freigabe: false }, { unterschrift_vor_freigabe: null }]);
  });
  it("l'écriture passe par projekteRepository.aendern (state:projekte), le reste du projet intact", async () => {
    await sSet(PROJEKTE_KEY, [P]);
    await projekteRepository.aendern(P.id, { ln_modus: "infrago_buero" }, null);
    await projekteRepository.aendern(P.id, { unterschrift_vor_freigabe: false }, null);
    const [p] = await sGet(PROJEKTE_KEY, []);
    expect({ ln_modus: p.ln_modus, unterschrift_vor_freigabe: p.unterschrift_vor_freigabe, titel: p.titel, kunde: p.kunde })
      .toEqual({ ln_modus: "infrago_buero", unterschrift_vor_freigabe: false, titel: P.titel, kunde: P.kunde });
  });
});
