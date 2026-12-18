// PLANSPIEL-2 · E5 — banc de la vue des quartiers V2 réels (QuartiereAnsicht.jsx).
import { describe, it, expect, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import QuartiereAnsicht, { QUARTIERE_ECHT_SCHALTER } from "../QuartiereAnsicht.jsx";
import { regelUi, regelPaie } from "../../../../__tests__/planspiel-1215-garde/_regeln.js";
import { demoQuartiere } from "./_quartiere-demo.js";

const html = (p) => renderToStaticMarkup(h(QuartiereAnsicht, p));
function entfalten(el, out = []) {
  if (Array.isArray(el)) { for (const x of el) entfalten(x, out); return out; }
  if (!el || typeof el !== "object") return out;
  if (typeof el.type === "function") return entfalten(el.type(el.props), out);
  out.push(el);
  entfalten(el.props && el.props.children, out);
  for (const k of ["kinder", "leer"]) if (el.props && el.props[k]) entfalten(el.props[k], out);
  return out;
}

describe("E5 — vue des quartiers", () => {
  const q = demoQuartiere();
  it("clé AUS ; vue d'ensemble : six tuiles, verdicts comptés (icône + mot + nombre)", () => {
    expect(QUARTIERE_ECHT_SCHALTER).toBe("planspiel:quartiere_echt_1218");
    const s = html({ quartiere: q, onAuswahl: () => {} });
    for (const t of ["Woche", "Garage", "Gästehäuser", "Lager", "Rathaus", "Katalog"]) expect(s).toContain(`<h3>${t}</h3>`);
    expect(s).toMatch(/✓ <\/span>1 bereit/);
    expect(s).toMatch(/◷ <\/span>2 zu bestätigen/);
    expect(s).toMatch(/! <\/span>1 nicht möglich/);
    expect(s).toContain("KW 51 · 2026");
    expect(s).not.toMatch(/undefined|NaN|\[object|<select/);
  });
  it("une tuile ouvre son quartier : onAuswahl(id) ; avec auswahl, l'intérieur (InnenAnsicht) et le retour vers la vue d'ensemble", () => {
    const onAuswahl = vi.fn();
    const baum = entfalten(QuartiereAnsicht({ quartiere: q, onAuswahl }));
    baum.find((e) => e.type === "button" && e.props["aria-label"] === "Woche öffnen").props.onClick();
    expect(onAuswahl).toHaveBeenCalledWith("quartier:woche");
    const s = html({ quartiere: q, auswahl: "quartier:woche", onAuswahl });
    expect(s).toContain("Mo 14.12., 22:00–06:00 · Gleis Nord");
    expect(s).toContain("Di 15.12., 06:00–14:00 · Depot Ost");
    expect(s).toMatch(/Quartiere<\/button>.*Woche<\/button>/s);
    const innen = entfalten(QuartiereAnsicht({ quartiere: q, auswahl: "quartier:woche", onAuswahl }));
    onAuswahl.mockClear();
    innen.find((e) => e.type === "button" && e.props.className === "pi-knopf").props.onClick();
    expect(onAuswahl).toHaveBeenCalledWith(null);
  });
  it("Leitung vs non-Leitung : « nicht freigegeben » sans détail ni compte ; bureau (einsatzleiter) voit les noms, compte MA voit « Du »", () => {
    const el = demoQuartiere({ profil: "fuhrpark", rechte: ["fzliste"] });
    const s = html({ quartiere: el, onAuswahl: () => {} });
    expect((s.match(/nicht freigegeben/g) || []).length).toBe(5);
    expect(s).not.toMatch(/Gleis Nord|Anna|Disposition|Warnkegel/);
    expect(html({ quartiere: q, auswahl: "quartier:woche" })).toContain("Anna Muster");
    const bu = demoQuartiere({ profil: "einsatzleiter", rechte: ["plan", "unterkunft"] });
    const wb = html({ quartiere: bu, auswahl: "quartier:woche" });
    expect(wb).toContain("Anna Muster");
    expect(wb).toContain("Bert Beispiel");
    expect((html({ quartiere: bu }).match(/nicht freigegeben/g) || []).length).toBe(4);
    const ma = demoQuartiere({ profil: "mitarbeiter", selbst: "m1", rechte: ["plan"] });
    const w = html({ quartiere: ma, auswahl: "quartier:woche" });
    expect(w).toContain(">Du");
    expect(w).not.toMatch(/Anna|Bert|Cem/);
  });
  it("aucun motif, aucune paie ; 0 avertissement React ; garde écran", () => {
    const fehler = vi.spyOn(console, "error").mockImplementation(() => {});
    const alles = [html({ quartiere: q }), ...q.quartiere.map((x) => html({ quartiere: q, auswahl: x.id }))].join("");
    expect(fehler).not.toHaveBeenCalled();
    fehler.mockRestore();
    expect(alles).not.toMatch(/„nein“ erklärt|krank|Urlaub|lohn|gehalt|vorschuss/i);
    const d = "src/modules/planspiel1215/lesen/innen/ansicht/QuartiereAnsicht.jsx", src = fs.readFileSync(d, "utf8");
    expect(regelUi(d, src)).toEqual([]);
    expect(regelPaie(d, src)).toEqual([]);
    expect(src).not.toMatch(/from\s+["'](react|react-dom|@supabase)/);
  });
});
