// ============================================================
//  Wortlaut 455, lot C — LES ÉCRANS DU LOT, VRAIMENT RENDUS.
//
//  `audit-schirm-rendu` ⑨ nomme les écrans qui ne peignent rien sans leur
//  prop ; le tiroir de Josan (fermé) et la carte d'un ordre (sans ordre) y
//  entrent. Ce banc est leur contrepartie : nourris, ils peignent, et ils
//  disent ce qui manque au lieu de se taire. Le bilan et l'onglet « Heute »
//  sont mesurés de même. Monde inventé, aucun réseau.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import JosanTiroir from "../components/JosanTiroir.jsx";
import BilanzWoche from "../components/BilanzWoche.jsx";
import AuftragKarte from "../../assistent/components/AuftragKarte.jsx";
import HeuteReiter from "../../assistent/components/HeuteReiter.jsx";
import { heuteLage } from "../../../lib/assistent/heute.js";
import { wochenbildEintragen } from "../../../lib/smart/bilanzWoche.js";

const html = (c, p) => renderToStaticMarkup(createElement(c, p));

describe("le tiroir de Josan", () => {
  it("fermé, rien ; ouvert sans file, il dit qu'il n'a pas lu", () => {
    expect(html(JosanTiroir, { offen: false, onZu: () => {} })).toBe("");
    const h = html(JosanTiroir, { offen: true, onZu: () => {}, kontext: [{ id: "schirm", wort: "Schirm", wert: "Wochenplan" }], beifahrer: { gelesen: false } });
    expect(h).toContain('data-anker="josan-tiroir"');
    expect(h).toContain('data-anker="josan-tiroir-ungelesen"');
    expect(h).toContain("Wochenplan");
  });
  it("sans geste de fermeture, il ne s'ouvre pas", () => {
    expect(html(JosanTiroir, { offen: true })).toBe("");
  });
});

describe("la carte d'un ordre", () => {
  it("sans ordre rien ; avec un manque, le manque en clair ; avec un ordre, l'aperçu et le oui", () => {
    expect(html(AuftragKarte, { befehl: null })).toBe("");
    const f = html(AuftragKarte, { befehl: { auftrag: null, fehlt: ["person"], titel: "Im Plan schreiben" } });
    expect(f).toContain('data-anker="assistent.befehl.fehlt"');
    const a = html(AuftragKarte, { befehl: { auftrag: { id: "x", titel: "Im Plan schreiben", stufe: "ausfuehren", schritte: [], vorschau: ["A", "B"] } }, onJa: () => {}, onNein: () => {} });
    expect(a).toContain('data-anker="assistent.befehl.ja"');
    expect(a).not.toContain('data-anker="assistent.befehl.zurueck"');
  });
});

describe("le bilan et l'onglet Heute", () => {
  it("sans photo : « noch keine Momentaufnahme », et le bilan non mesuré", () => {
    const h = html(BilanzWoche, { wochen: [] });
    expect(h).toContain('data-anker="bilanz.wochen-leer"');
    expect(h).toContain('data-anker="bilanz-ungelesen"');
  });
  it("une photo : la semaine se choisit, les cinq listes paraissent", () => {
    const { liste } = wochenbildEintragen([], { file: [], jetzt: "2026-10-05T09:00:00" });
    const h = html(BilanzWoche, { wochen: liste, fileJetzt: [], verlauf: [], aufschuebe: [], akten: [], jetzt: "2026-10-07T09:00:00" });
    expect(h).toContain('data-woche="2026-W41"');
    expect((h.match(/data-anker="bilanz-liste"/g) || []).length).toBe(5);
  });
  it("Heute sans appareil : chaque partie dit qu'elle n'a pas lu", () => {
    const h = html(HeuteReiter, { lage: heuteLage({ profil: "teamleiter" }), dauerListe: null });
    expect(h).toContain('data-anker="assistent.heute.morgen"');
    expect(h).not.toContain('data-anker="assistent.dauer.neu"');
  });
});
