// ============================================================
//  09.11.2026 · LAUF 4, FUHRPARK-SUCHE (lot 2) — LES FILTRES D'ÉCRAN ALIGNÉS.
//  Chaque écran de liste du Fuhrpark a UN filtre local, le même composant
//  (<ListenFilter>), la même grammaire que la recherche du module ; le
//  « Mitarbeiter suchen » des Führerscheine n'est pas doublé : il est aligné.
//  Sous lecture seule, le champ reste un LeseFeld (audit 09-H1).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { renderToStaticMarkup } from "react-dom/server";
import { listePasst } from "../../gemeinsam/modulSuche.js";
import ListenFilter from "../../gemeinsam/ListenFilter.jsx";
import {
  fahrzeugFelder, postfachFelder, ereignisFelder, protokollFelder, fuehrerscheinFelder,
  versicherungFelder, kostenFelder, fahrtenFelder,
} from "../suche/listenFelder.js";

const caddy = { id: "fz-caddy", kennzeichen: "GG-JS 214", name: "VW Caddy", typ: "auto", status: "verfuegbar", mitarbeiterId: "dh", adacNummer: "ADAC-77" };
const k = {
  mitarbeiter: [{ id: "dh", name: "Enno Sandmark" }], fahrzeuge: [caddy],
  dokumente: [{ id: "d1", fahrzeugId: "fz-caddy", titel: "Fahrzeugschein Caddy" }],
  fuehrerscheine: { dh: { nummer: "DEMO-B0714-DH", klasse: "B" } },
};
const passt = (felder, o, q) => listePasst(felder(o, k), q);

describe("① la grammaire de la recherche, écran par écran", () => {
  it("Fahrzeugliste / Zuordnung / ADAC : Kennzeichen tolérant, modèle, type, fahrer, ADAC-Nr.", () => {
    for (const q of ["gg js214", "GGJS-214", "caddy", "auto", "enno", "adac 77", ""]) expect(passt(fahrzeugFelder, caddy, q), q).toBe(true);
    for (const q of ["crafter", "bus", "gg js 88"]) expect(passt(fahrzeugFelder, caddy, q), q).toBe(false);
  });
  it("Postfach : les titres des pièces du véhicule", () => {
    expect(passt(postfachFelder, caddy, "fahrzeugschein")).toBe(true);
    expect(passt(postfachFelder, { ...caddy, id: "x" }, "fahrzeugschein")).toBe(false);
  });
  it("Ereignisse, Protokolle, Versicherung, Kosten : par le véhicule rattaché aussi", () => {
    expect(passt(ereignisFelder, { fahrzeugId: "fz-caddy", typ: "unfall", beschreibung: "Parkschaden" }, "gg-js 214")).toBe(true);
    expect(passt(ereignisFelder, { fahrzeugId: "fz-caddy", typ: "unfall", beschreibung: "Parkschaden" }, "unfall")).toBe(true);
    expect(passt(protokollFelder, { fahrzeugId: "fz-caddy", maName: "Enno Sandmark", art: "rueckgabe" }, "rückgabe")).toBe(true);
    expect(passt(versicherungFelder, { fahrzeugId: "fz-caddy", versicherungsnummer: "KH-DEMO-0214" }, "khdemo0214")).toBe(true);
    expect(passt(kostenFelder, { fahrzeugId: "fz-caddy", art: "kfz_steuer", bezeichnung: "Jahr" }, "caddy")).toBe(true);
    expect(passt(kostenFelder, { fahrzeugId: "fz-caddy", art: "kfz_steuer", bezeichnung: "Jahr" }, "leasing")).toBe(false);
  });
  it("Führerscheine : nom, numéro, classe — plus seulement le nom", () => {
    const m = { id: "dh", name: "Enno Sandmark" };
    for (const q of ["sandmark enn", "b0714", "DEMO B0714 DH"]) expect(passt(fuehrerscheinFelder, m, q), q).toBe(true);
    expect(passt(fuehrerscheinFelder, m, "arvid")).toBe(false);
  });
  it("Fahrten : le véhicule et ceux qui l'ont conduit", () => {
    expect(passt(fahrtenFelder, { fahrzeug: caddy, fahrten: [{ name: "Linus Tannreich", nach: "Rodgau" }] }, "rodgau")).toBe(true);
  });
});

describe("② <ListenFilter> : nommé, compté, vidable, et silencieux à vide", () => {
  const lf = (q, treffer = 1, gesamt = 4) => ({ q, setQ: () => {}, aktiv: !!q, treffer, gesamt });
  it("étiquette, compte « n / m », statut poli, bouton de vidage", () => {
    const html = renderToStaticMarkup(<ListenFilter lf={lf("crafter")} label="Fahrzeuge filtern" einheit={["Fahrzeug", "Fahrzeuge"]} />);
    expect(html).toMatch(/aria-label="Fahrzeuge filtern"/);
    expect(html).toMatch(/1 \/ 4/);
    expect(html).toMatch(/role="status"[^>]*>1 von 4 Fahrzeuge</);
    expect(html).toMatch(/aria-label="Filter leeren"/);
  });
  it("zéro résultat le dit ; rien tapé, ni compte ni bouton", () => {
    expect(renderToStaticMarkup(<ListenFilter lf={lf("zzz", 0)} label="L" />)).toMatch(/Keine Treffer für „zzz“/);
    const leer = renderToStaticMarkup(<ListenFilter lf={lf("", 4)} label="L" />);
    expect(leer).not.toMatch(/Filter leeren|\d+ \/ \d+/);
  });
});

describe("③ le câblage : un filtre par écran de liste, sous l'échappement de la lecture seule", () => {
  const src = fs.readFileSync(path.resolve(process.cwd(), "src/modules/fuhrpark/components/FuhrparkBereich.jsx"), "utf8");
  // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré (FuhrparkBereich garde ses 2377 lignes", () => { expect(src.split("…).
  // 09.11 hotfix Proprietaire : « Dans TÜV & Wartung il y a 2 barres de recherche, efface 1 » — l'écran garde la recherche
  // du module (en tête) et perd son filtre de liste : dix <ListenFilter> au lieu de onze, et plus aucun sur TÜV & Wartung.
  it("dix <ListenFilter> (neuf écrans + les Führerscheine alignés), tous avec LeseFeld et LeseKnopf ; aucun sur TÜV & Wartung", () => {
    const alle = src.match(/<ListenFilter [^\n]*?\/>/g) || [];
    expect(alle).toHaveLength(10);
    expect(src).not.toContain('label={tt("TÜV & Wartung filtern")}');
    expect(src).toMatch(/data-anker="fzwartung">\{\/\* 09\.11 Proprietaire \(hotfix\)/);
    for (const x of alle) { expect(x).toContain("Eingabe={LeseFeld}"); expect(x).toContain("Knopf={LeseKnopf}"); }
  });
  it("l'ancien champ des Führerscheine n'est pas doublé", () => {
    expect(src).not.toMatch(/<LeseFeld className="inp search"/);
    expect(src).toMatch(/const liste = lf\.liste;/);
  });
  it("chaque liste rendue passe par le filtre", () => {
    for (const s of [
      "fp.fahrzeuge.filter((f) => (form && form.id === f.id) || lf.passt(f)).map(",
      "const faellig = wartungFaellig(fp.fahrzeuge, now).filter((x) => lf.passt(x.fahrzeug));",
      ".filter((f) => f.tuevBis && lfPasst(f))",
      "listePasst(ereignisFelder(e, fp), lf.q)",
      "listePasst(protokollFelder(p, fp), q)",
      "{lf.liste.map((v)=>{",
    ]) expect(src, s).toContain(s);
    expect((src.match(/\{lf\.liste\.map\(/g) || []).length).toBeGreaterThanOrEqual(7);
  });
});
