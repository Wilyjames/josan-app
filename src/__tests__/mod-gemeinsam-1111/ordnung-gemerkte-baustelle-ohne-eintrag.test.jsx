// ============================================================
//  AUDIT gemeinsam 11.11.2026 · G9 — UNE BAUSTELLE GARDÉE EN FILTRE, PUIS DISPARUE DES DONNÉES.
//  Le filtre « Baustelle » de la Ordnungsleiste (Material, Kraftstoff, LN) est gardé par module
//  sur l'appareil (app:modulnav:<modul>). Quand la Baustelle gardée n'a plus aucune entrée dans
//  ce que le module donne (chantier terminé, renommé : « Mannheim Rbf » → « Mannheim Hbf »), le
//  filtre agissait toujours — « Ausgabe (0) », « Keine Ausgabe in dieser Woche. » — mais la liste
//  de choix affichait « — wählen — » : l'écran paraissait vide sans dire pourquoi (relevé Chromium).
//  Voulu : la liste DIT le filtre qui agit (sa clé, compte 0) ; « Alle Baustellen » le lève.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { navStart } from "../../modules/gemeinsam/modulNavigation.js";
import { AusgabeRueckgabe, Ordnungsleiste } from "../../modules/gemeinsam/AusgabeRueckgabe.jsx";
import { optionenVon } from "../../modules/gemeinsam/josanWahlOptionen.js";
import { baustelleSchluessel } from "../../modules/gemeinsam/ordnung.js";

const KW46 = { jahr: 2026, kw: 46 };
const nav = (baustelle) => ({ modulId: "probe", ...navStart({}), kw: KW46, filter: baustelle ? { baustelle } : {}, schmal: false, aktiveFilter: 0,
  setFilter: () => {}, kwSchritt: () => {}, kwHeute: () => {} });
const AUSGABE = [{ id: "a1", baustelle: "Mannheim Hbf", datum: "2026-11-10", titel: "Absperrgitter" }];
const wert = (html) => (html.match(/class="jw-wert[^"]*"[^>]*>([^<]*)</) || [])[1];
/** Les options que la Ordnungsleiste donne à sa JosanWahl (lues comme la JosanWahl les lit). */
const optionen = (n, baustellen) => {
  const baum = Ordnungsleiste({ nav: n, baustellen });
  let wahl = null;
  const such = (k) => { if (!k || typeof k !== "object") return; if (Array.isArray(k)) return k.forEach(such); if (k.props && "onChange" in k.props && "value" in k.props) wahl = k; else if (k.props) such(k.props.children); };
  such(baum);
  return optionenVon(wahl.props.children).map((o) => [o.wert, o.text]);
};

describe("Ordnungsleiste · la Baustelle gardée n'a plus d'entrée", () => {
  const alt = baustelleSchluessel("Mannheim Rbf");
  it("la liste nomme le filtre qui agit au lieu de « — wählen — »", () => {
    const html = renderToStaticMarkup(<AusgabeRueckgabe nav={nav(alt)} ausgabe={AUSGABE} rueckgabe={[]} />);
    expect(html).toContain("Ausgabe (0)");                       // le filtre agit toujours (inchangé)
    expect(wert(html)).toBe("mannheim rbf · 0");
    expect(html).not.toContain("— wählen —");
  });
  it("elle reste une option choisie parmi les autres, après « Alle Baustellen » et les Baustellen présentes", () => {
    expect(optionen(nav(alt), [{ wert: "mannheim hbf", label: "Mannheim Hbf", anzahl: 1 }]))
      .toEqual([["", "Alle Baustellen"], ["mannheim hbf", "Mannheim Hbf · 1"], ["mannheim rbf", "mannheim rbf · 0"]]);
  });
  it("témoins : une Baustelle présente n'est pas doublée ; sans filtre, aucune option de plus", () => {
    const b = [{ wert: "mannheim hbf", label: "Mannheim Hbf", anzahl: 1 }];
    expect(optionen(nav("mannheim hbf"), b)).toEqual([["", "Alle Baustellen"], ["mannheim hbf", "Mannheim Hbf · 1"]]);
    expect(optionen(nav(""), b)).toEqual([["", "Alle Baustellen"], ["mannheim hbf", "Mannheim Hbf · 1"]]);
    const html = renderToStaticMarkup(<AusgabeRueckgabe nav={nav("mannheim hbf")} ausgabe={AUSGABE} rueckgabe={[]} />);
    expect(wert(html)).toBe("Mannheim Hbf · 1");
    expect(html).toContain("Ausgabe (1)");
  });
});
