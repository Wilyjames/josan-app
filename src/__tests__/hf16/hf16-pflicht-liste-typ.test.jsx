// ============================================================
//  17.11.2026 · HF16 — « PFLICHTANGABEN NACHTRAGEN » : LE LNW-TYP D'UN KUNDE, CONFIRMÉ DEPUIS LA LISTE.
//  HF15 montrait les Kunden dont le LNW-Typ manque et renvoyait aux Kundenstammdaten. Ici, sous la sous-clé
//  ln:pflicht_liste_typ (AUS), le bureau confirme le type sur place : UNE fiche des Kundenstammdaten est écrite,
//  par la même porte que l'écran des Kunden (`kundeSetzen`) ; les LN du Kunde suivent au prochain passage du plan.
//  Aucun document n'est écrit ici. Noms inventés.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import PflichtListe from "../../modules/ln/components/PflichtListe.jsx";
import { kundenTypSetzen, PFLICHT_TYP_SCHALTER, pflichtListe, kundeVon, brauchtFiche } from "../../modules/ln/pflichtListe.js";
import { kundeEntscheidung } from "../../lib/kunden.js";
import { lmvVorA } from "../../modules/ln/__tests__/_ln-struktur-a.js"; import { lmvVorC } from "../../modules/ln/__tests__/_ln-struktur-c.js";   // M9 (03.12) LN-STRUKTUR A

const html = (props) => renderToStaticMarkup(createElement(QueryClientProvider, { client: new QueryClient() }, createElement(PflichtListe, props)));
const DOKS = [{ id: "a1", wurzel: "a1", version: 1, vorgaenger: null, vorlage: "LNW", zustand: "zu ergänzen", baustelle: "Beispielstadt Hbf", kunde: "Kunde X",
  zeitraum: { von: "2026-11-02", bis: "2026-11-08" }, zuErgaenzen: [{ feld: "lnwTyp", label: "LNW-Typ des Kunden bestätigen", pflicht: true, grund: "…" }] }];

describe("HF16 · la porte pure", () => {
  it("un Kunde sans fiche : la fiche est créée avec le type, le reste des Stammdaten ne bouge pas", () => {
    const sd = { kunden: ["Kunde X"], mitarbeiter: [{ id: "m1" }] };
    const r = kundenTypSetzen(sd, "Kunde X", "FWD");
    expect(r.refus).toBeUndefined();
    expect(r.stammdaten.mitarbeiter).toBe(sd.mitarbeiter); expect(r.stammdaten.kunden).toBe(sd.kunden);
    expect(kundeEntscheidung(r.stammdaten, "Kunde X")).toMatchObject({ geregelt: true, quelle: "stammdaten" });
    expect(kundeEntscheidung(r.stammdaten, "Kunde X").kunde.lnwTyp).toBe("FWD");
    expect(sd.kundenStammdaten).toBeUndefined();   // l'entrée n'est pas mutée
  });
  it("un Kunde avec fiche : seul le type change, les autres champs et les autres fiches restent", () => {
    const sd = { kundenStammdaten: [{ name: "Kunde X", lnwTyp: "manuell", vorlageVersion: "2026-3" }, { name: "Kunde Y", lnwTyp: "FSG" }] };
    const r = kundenTypSetzen(sd, "kunde x", "InfraGO");
    const x = r.stammdaten.kundenStammdaten.find((k) => k.name === "Kunde X"), y = r.stammdaten.kundenStammdaten.find((k) => k.name === "Kunde Y");
    expect(x.lnwTyp).toBe("InfraGO"); expect(x.vorlageVersion).toBe("2026-3"); expect(y.lnwTyp).toBe("FSG");
    expect(r.stammdaten.kundenStammdaten.length).toBe(2);
  });
  it("refuse sans nom, et tout type hors des trois modèles (« manuell », « andere », l'inconnu)", () => {
    expect(kundenTypSetzen({}, "", "FWD").refus).toBeTruthy();
    for (const t of ["manuell", "andere", "XYZ", ""]) expect(kundenTypSetzen({}, "Kunde X", t).refus).toBeTruthy();
  });
});

describe("HF16 · le Kunde d'une pièce (prod : `kunde` vide en tête, le nom dans felder.auftraggeber)", () => {
  const typ = { feld: "lnwTyp", label: "LNW-Typ des Kunden bestätigen", pflicht: true, grund: "…" };
  const voll = { ...DOKS[0], kunde: null, felder: { auftraggeber: { wert: "Kunde Z", schicht: "plan" }, baustelle: { wert: "Beispielstadt Hbf" } }, zuErgaenzen: [typ] };
  const kopf = { ...voll, felder: { baustelle: { wert: "Beispielstadt Hbf" } } };   // la tête : sans auftraggeber
  it("le nom se lit dans le champ quand la tête est vide ; la liste nomme le Kunde", () => {
    expect(kundeVon(voll)).toBe("Kunde Z"); expect(kundeVon(DOKS[0])).toBe("Kunde X"); expect(kundeVon(kopf)).toBe("");
    expect(pflichtListe([voll]).kundenOhneTyp).toEqual([{ kunde: "Kunde Z", dokumente: 1 }]);
    expect(pflichtListe([voll]).gruppen[0].kunde).toBe("Kunde Z");
  });
  it("une tête « LNW-Typ » sans nom demande sa fiche ; les autres pièces non", () => {
    expect(brauchtFiche(kopf)).toBe(true); expect(brauchtFiche(voll)).toBe(false); expect(brauchtFiche(DOKS[0])).toBe(false);
    expect(brauchtFiche({ ...kopf, zuErgaenzen: [{ feld: "sakra", label: "Sakra", pflicht: true }] })).toBe(false);
    expect(brauchtFiche({ ...kopf, zustand: "bereit" })).toBe(false); expect(brauchtFiche(null)).toBe(false);
    expect(pflichtListe([kopf]).kundenOhneTyp).toEqual([]);   // sans la fiche, aucun nom inventé
  });
  it("l'écran charge ces fiches par le lecteur de la maison", () => {
    const E = readFileSync(new URL("../../modules/ln/components/PflichtListe.jsx", import.meta.url), "utf8");
    expect(E).toContain("useVolleDokumente(koepfe, brauchtFiche)");
  });
});

describe("HF16 · l'écran", () => {
  it("sans porte d'écriture (sous-clé éteinte ou droit absent) : l'écran de HF15, aucun bouton de type", () => {
    const h = html({ dokumente: DOKS, stammdaten: {} });
    expect(h).toContain("Kunde X · 1"); expect(h).not.toContain('data-anker="ln-pflicht-typ"');
  });
  it("avec la porte : les trois modèles pour chaque Kunde ouvert, rien n'est écrit au rendu", () => {
    let n = 0;
    const h = html({ dokumente: DOKS, stammdaten: {}, setStammdaten: () => { n += 1; } });
    expect((h.match(/data-anker="ln-pflicht-typ"/g) || []).length).toBe(3);
    expect(h).toContain('data-typ="FWD"'); expect(h).toContain('data-typ="FSG"'); expect(h).toContain('data-typ="InfraGO"');
    expect(h).not.toContain('data-typ="manuell"'); expect(n).toBe(0);
  });
  it("un Kunde déjà réglé dans les Stammdaten : dit « bestätigt », n'offre plus le choix", () => {
    const h = html({ dokumente: DOKS, stammdaten: { kundenStammdaten: [{ name: "Kunde X", lnwTyp: "FSG" }] }, setStammdaten: () => {} });
    expect(h).toContain('data-anker="ln-pflicht-typ-bestaetigt"'); expect(h).not.toContain('data-anker="ln-pflicht-typ"');
  });
  it("le geste passe par une confirmation, écrit par la porte pure, et rien d'autre ; sous-clé au montage ; lignes gardées ; fiche", () => {
    const S = (f) => readFileSync(new URL("../../" + f, import.meta.url), "utf8");
    const E = S("modules/ln/components/PflichtListe.jsx");
    expect(E).toContain("kundenTypSetzen("); expect(E).toContain('data-anker="ln-pflicht-typ-ja"');
    expect(E).not.toMatch(/sSet\(|\.rpc\(|mutiere|updateWeek|nachfuehren\(|\.insert\(|\.update\(/);
    const V = lmvVorA();   // M9 (03.12) LN-STRUKTUR A : la vue d'avant l'extraction neutre, reconstruite à l'octet depuis la vue et ses deux cartes (banc ln-struktur-a-extraktion ①) — le compte de lignes reste EXACT
    expect(lmvVorC(S("modules/ln/components/LnManagementView.jsx")).split("\n").length - 1).toBe(1263);   /* M9 (03.12) LN-STRUKTUR C : la vue d'avant C (paires exactes, banc ln-struktur-c) */   // et la vue elle-même : 1854 − les deux cartes (EintragKarte.jsx, BoxKarte.jsx) ; une ligne ajoutée rougit encore
    expect(V).toContain("pflichtTypAn() && darfBetriebsregeln(drole) ? props.setStammdaten : undefined");
    expect(V.split("\n").length - 1).toBe(1854);   // 17.11.2026 · acte de registre (M6.DIAG, hf/1125e @788bb2dd00) : 1851 → 1854 = P74 2dd7d74147 (+3 : import LnMenagePanel/menageSichtbar, commentaire, montage sous ln:menage). Le compte reste EXACT, et les 3 lignes sont nommées ci-dessous : une autre ligne ajoutée rougit encore.
    expect(V).toContain('import LnMenagePanel from "./LnMenagePanel.jsx"; import { menageSichtbar } from "../menageSchalter.js";');
    expect(V).toContain('{seg === "zeitraum" && menageSichtbar(drole, (data.stammdaten && data.stammdaten.schreibrechte) || null) && <LnMenagePanel akteur={akteur} toast={toast} />}');
    expect(PFLICHT_TYP_SCHALTER).toBe("ln:pflicht_liste_typ");
    expect(readFileSync(new URL("../../../docs/schalter/ln-pflicht-liste-typ.md", import.meta.url), "utf8")).toContain("ln:pflicht_liste_typ");
  });
});
