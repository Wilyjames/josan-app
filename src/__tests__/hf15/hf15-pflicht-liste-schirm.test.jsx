// 17.11.2026 · HF15 — l'écran « Pflichtangaben nachtragen » : ce qu'il montre, sans rien écrire. Noms inventés.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import PflichtListe from "../../modules/ln/components/PflichtListe.jsx";
import { lmvVorA } from "../../modules/ln/__tests__/_ln-struktur-a.js"; import { lmvVorC } from "../../modules/ln/__tests__/_ln-struktur-c.js";   // M9 (03.12) LN-STRUKTUR A

const p = (feld, label, pflicht = true) => ({ feld, label, pflicht, grund: "…" });
const dok = (id, x = {}) => ({ id, wurzel: id, version: 1, vorgaenger: null, vorlage: "LNW-INFRAGO-2026", zustand: "zu ergänzen",
  baustelle: "Beispielstadt Hbf", kunde: "Kunde X", zeitraum: { von: "2026-11-02", bis: "2026-11-08" }, zuErgaenzen: [], ...x });
const html = (props) => renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, createElement(PflichtListe, props)));
const DOKS = [
  dok("a1", { zuErgaenzen: [p("lnwTyp", "LNW-Typ des Kunden bestätigen"), p("lnNr", "Blatt 1 · Leistungsnachweis - Nr.:", false)] }),
  dok("b1", { baustelle: "Musterdorf Gbf", kunde: "Kunde Y", vorlage: "Baustellen-Checkliste", zuErgaenzen: [p("sakra", "Sakra"), p("akte", "AKTE")] }),
];

describe("HF15 · l'écran", () => {
  it("le titre porte le compte ; chaque Kasten, chaque pièce, chaque Pflicht avec son geste", () => {
    const h = html({ dokumente: DOKS, onZuStammdaten: () => {}, onZumPlan: () => {} });
    expect(h).toContain("PFLICHTANGABEN NACHTRAGEN (2)");
    expect(h).toContain('data-kasten="Beispielstadt Hbf"'); expect(h).toContain('data-kasten="Musterdorf Gbf"');
    expect(h).toContain('data-dokument="a1"'); expect(h).toContain("02.11.2026 – 08.11.2026");
    expect(h).toContain('data-art="lnwTyp"'); expect(h).toContain("LNW-Typ in den Kundenstammdaten bestätigen"); expect(h).toContain("→ Kundenstammdaten");
    expect(h).toContain('data-art="sakra"'); expect(h).toContain("Sakra im Wochenplan eintragen"); expect(h).toContain("→ Wochenplan");
    expect(h).toContain('data-art="akte"'); expect(h).toContain("Akte der Baustelle anlegen");
    expect((h.match(/data-anker="ln-pflicht-oeffnen"/g) || []).length).toBe(2);
  });
  it("les numéros restent visibles comme rappels, à part", () => {
    const h = html({ dokumente: DOKS });
    expect(h).toContain("Hinweise (halten nichts auf)"); expect(h).toContain("Blatt 1 · Leistungsnachweis - Nr.:");
    expect(h).not.toContain('data-art="sonst"');   // un rappel n'est pas une Pflicht
  });
  it("les Kunden dont le LNW-Typ manque, une fois chacun ; les filtres par nature avec leur compte", () => {
    const h = html({ dokumente: DOKS, onZuStammdaten: () => {} });
    expect(h).toContain('data-anker="ln-pflicht-kunden"'); expect(h).toContain("Kunde X · 1"); expect(h).toContain("Kundenstammdaten öffnen");
    expect(h).toContain("Alle (2)"); expect(h).toContain("LNW-Typ des Kunden (1)"); expect(h).toContain("Sakra (1)"); expect(h).toContain("AKTE (1)");
  });
  it("sans cible de navigation : pas de lien mort", () => {
    const h = html({ dokumente: DOKS });
    expect(h).not.toContain("→ Kundenstammdaten"); expect(h).not.toContain("→ Wochenplan"); expect(h).not.toContain("Kundenstammdaten öffnen");
  });
  it("liste lue et vide : le dit ; liste non lue : ne dit pas « aucune »", () => {
    expect(html({ dokumente: [] })).toContain("Keine offene Pflichtangabe.");
    const h = html({ dokumente: null });
    expect(h).toContain("Die Dokumente werden gelesen"); expect(h).not.toContain("Keine offene Pflichtangabe.");
  });
  it("lecture seule : aucun appel d'écriture dans l'écran ni dans la logique ; monté sous la clé ; lignes gardées", () => {
    const S = (f) => readFileSync(new URL("../../" + f, import.meta.url), "utf8");
    for (const f of ["modules/ln/components/PflichtListe.jsx", "modules/ln/pflichtListe.js"]) expect(S(f)).not.toMatch(/sSet\(|\.rpc\(|mutiere|updateWeek|nachfuehren\(|\.insert\(|\.update\(/);
    const V = lmvVorA();   // M9 (03.12) LN-STRUKTUR A : la vue d'avant l'extraction neutre, reconstruite à l'octet depuis la vue et ses deux cartes (banc ln-struktur-a-extraktion ①) — le compte de lignes reste EXACT
    expect(lmvVorC(S("modules/ln/components/LnManagementView.jsx")).split("\n").length - 1).toBe(1263);   /* M9 (03.12) LN-STRUKTUR C : la vue d'avant C (paires exactes, banc ln-struktur-c) */   // et la vue elle-même : 1854 − les deux cartes (EintragKarte.jsx, BoxKarte.jsx) ; une ligne ajoutée rougit encore
    expect(V).toContain('{seg === "lnw" && pflichtListeAn() && <PflichtListe');
    expect(V.split("\n").length - 1).toBe(1854);   // 17.11.2026 · acte de registre (M6.DIAG, hf/1125e @788bb2dd00) : 1851 → 1854 = P74 2dd7d74147 (+3 : import LnMenagePanel/menageSichtbar, commentaire, montage sous ln:menage). Le compte reste EXACT, et les 3 lignes sont nommées ci-dessous : une autre ligne ajoutée rougit encore.
    expect(V).toContain('import LnMenagePanel from "./LnMenagePanel.jsx"; import { menageSichtbar } from "../menageSchalter.js";');
    expect(V).toContain('{seg === "zeitraum" && menageSichtbar(drole, (data.stammdaten && data.stammdaten.schreibrechte) || null) && <LnMenagePanel akteur={akteur} toast={toast} />}');
    expect(readFileSync(new URL("../../../docs/schalter/ln-pflicht-liste.md", import.meta.url), "utf8")).toContain("ln:pflicht_liste");
  });
});
