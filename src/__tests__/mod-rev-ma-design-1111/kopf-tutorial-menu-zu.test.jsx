// ============================================================
//  11.11.2026 · REVUE MA-DESIGN (R7, signalé par l'audit tutorial) — menu de l'avatar du Mitarbeiter, ligne « Diese Seite
//  erklären » (MaKopfTor.jsx, KopfGesten) : la visite s'ouvrait (onOeffnen → TutorialHost) mais le menu restait ouvert,
//  par-dessus ; et toucher le LIBELLÉ de la ligne (pas l'icône) ne faisait rien. Attendu : la visite s'ouvre et le menu se
//  ferme, que l'on touche l'icône ou le libellé. La ligne est jouée par son vrai gestionnaire (arbre React, événements
//  factices : pas de DOM au banc).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { Children, isValidElement } from "react";
import { KopfGesten } from "../../modules/ma-design/MaKopfTor.jsx";

function TutorialAnstoss({ onOeffnen }) { return <button type="button" className="tut-anstoss" aria-label="Diese Seite erklären" onClick={() => onOeffnen("heute")}>🎓</button>; }

function finde(el, pred) {
  if (!isValidElement(el)) return null;
  if (pred(el)) return el;
  for (const k of Children.toArray(el.props && el.props.children)) { const t = finde(k, pred); if (t) return t; }
  return null;
}
function welt() {
  const oeffnen = vi.fn(), zu = vi.fn();
  const altEl = (<header className="mahead"><div className="mahead-r">
    <TutorialAnstoss profil="mitarbeiter" sicht="heute" onOeffnen={oeffnen} /></div></header>);
  const baum = KopfGesten({ altEl, zu, lage: null });
  const zeile = finde(baum, (e) => e.props && e.props["data-anker"] === "ma-kopf-tutorial-anstoss");
  // le bouton de l'amorce tel que le navigateur le verrait : il porte le onClick de TutorialAnstoss
  const knopf = { contains: (t) => t === knopf, click: () => { oeffnen("heute"); zeile.props.onClick({ currentTarget: zeilenDom, target: knopf }); } };
  const zeilenDom = { querySelector: () => knopf };
  return { oeffnen, zu, zeile, knopf, zeilenDom };
}

describe("revue 11.11 · menu de l'avatar : « Diese Seite erklären » ferme le menu", () => {
  it("la ligne a un geste (avant : aucun)", () => {
    const { zeile } = welt();
    expect(zeile).toBeTruthy();
    expect(typeof zeile.props.onClick).toBe("function");
  });
  it("toucher l'icône (le bouton de l'amorce) : la visite s'ouvre UNE fois, le menu se ferme", () => {
    const { oeffnen, zu, knopf } = welt();
    knopf.click();
    expect(oeffnen).toHaveBeenCalledTimes(1);
    expect(zu).toHaveBeenCalledTimes(1);
  });
  it("toucher le libellé : la visite s'ouvre aussi (par le bouton de l'amorce), le menu se ferme une fois", () => {
    const { oeffnen, zu, zeile, zeilenDom } = welt();
    zeile.props.onClick({ currentTarget: zeilenDom, target: { libelle: true } });
    expect(oeffnen).toHaveBeenCalledTimes(1);
    expect(zu).toHaveBeenCalledTimes(1);
  });
});
