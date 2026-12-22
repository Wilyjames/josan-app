// C2-PS-INTERIEURS-3 · 22.12.2026 — le même dessin pour TOUS les lieux : chaque modèle de W1, W2 et W3 devient un bâtiment avec ses pièces,
// ses objets, son entrée, sa sortie et ses contenus d'aujourd'hui ; rien n'est perdu en route, rien n'est inventé.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Ansicht from "../bild/Ansicht.jsx";
import { zumZeichnen, ortVon, antwortVon } from "../uebernehmen.js";
import { vertragFehler, raeumeVon, MOEBEL } from "../_vertrag.js";
import { grundriss, OFFEN_HOECHSTENS } from "../bild/geometrie.js";
import { ORTE } from "./_orte.js";

const text = (h) => h.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
const PROFILE = new Set(["statistiker", "chefin", "projektmanager", "administrator"]);
describe.each(Object.keys(ORTE))("%s", (d) => {
  const roh = ORTE[d](), M = zumZeichnen(roh), R = raeumeVon(M), e = PROFILE.has(d) ? { domaene: "profil", ziel: d } : { domaene: d };
  it("tient le contrat du dessin ; aucune pièce ni aucun objet perdu ; chaque pièce a son meuble", () => {
    expect(roh.verweigert).toBeFalsy(); expect(vertragFehler(M)).toEqual([]);
    expect(R.map((r) => r.id)).toEqual(roh.achse.stufen.map((s) => s.id)); expect(M.objekte.map((o) => o.id)).toEqual(roh.objekte.map((o) => o.id));
    expect(R.flatMap((r) => r.objekte).length).toBe(roh.objekte.filter((o) => o.stufe != null).length); for (const r of R) expect(MOEBEL).toContain(r.moebel);
    if (roh.inhalte) expect(R.flatMap((r) => r.inhalte).length).toBe(roh.inhalte.length);
  });
  it("se dessine ; chaque pièce et la réponse sont écrites ; aucun mot technique", () => {
    const h = renderToStaticMarkup(<Ansicht innen={{ modell1222: { ...roh, kw: "2026-W52", ort: ortVon(e, roh, "Probe") } }} pfad={[{ titel: "Stadt", ziel: "stadt" }, { titel: "Probe", ziel: "x" }]} onZiel={() => {}} onZurueck={() => {}} />), t = text(h);
    for (const r of R) expect(t).toContain(r.name); expect(t).toContain(M.antwort); expect(t).toContain(M.frage);
    expect(t).not.toMatch(/undefined|\bnull\b|NaN|\[object|\bKat\b|\bKi\b|Quartier|Verteilung|\d{4}-\d{2}-\d{2}/); expect(h).not.toContain("<select");
    expect((h.match(/class="gb-raum"/g) || []).length).toBe(R.length); expect(h).toContain("gb-svg");
  });
  it("une sortie nommée, jamais vers soi-même", () => { const o = ortVon(e, roh); expect(o.nach.titel).toBeTruthy(); expect(o.nach.ziel).toMatch(/^(innen|profil):[a-z]+$/); expect(o.nach.ziel).not.toBe(e.domaene === "profil" ? `profil:${e.ziel}` : `innen:${d}`); });
});
describe("les cas limites", () => {
  it("une pièce de quarante objets, ouverte : au plus vingt-quatre places, le reste nommé", () => {
    const S = ORTE.wochenplan(), o = S.objekte[0], R = raeumeVon(zumZeichnen({ ...S, objekte: Array.from({ length: 40 }, (_, i) => ({ ...o, id: `x:${i}` })) })), r = R.find((x) => x.id === o.stufe);
    const p = grundriss(R, r.id).raeume.find((x) => x.id === r.id); expect(p.sichtbar.length + p.gruppe.objekte.length).toBe(r.objekte.length); expect(p.sichtbar.length).toBe(OFFEN_HOECHSTENS - 1);
  });
  it("rien de lu : le dit, sans zéro inventé ; pas de modèle : rien", () => {
    const o = (z, art = "fahrzeug") => ({ art, stufe: "a", zustand: z });
    expect(antwortVon({ objekte: [], nichtGelesen: ["Fahrzeuge"] })).toBe("Noch nichts gelesen"); expect(antwortVon({ objekte: [], nichtGelesen: [] })).toBe("Gerade wartet hier nichts");
    expect(antwortVon({ objekte: [o("blockiert"), o("ok"), o("ok")] })).toBe("1 von 3 Fahrzeugen kommt nicht weiter"); expect(antwortVon({ objekte: [o("offen"), o("offen", "signal")] })).toBe("2 von 2 Einträgen sind noch offen");
    expect(zumZeichnen(null)).toBeNull();
  });
});
