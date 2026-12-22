// C2-PS-INTERIEURS-3 · 22.12.2026 — le même dessin pour TOUS les lieux : chaque modèle de W1, W2 et W3 devient un bâtiment avec ses pièces,
// ses objets, son entrée, sa sortie et ses contenus d'aujourd'hui ; rien n'est perdu en route, rien n'est inventé.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Ansicht from "../bild/Ansicht.jsx";
import { zumZeichnen, ortVon, antwortVon, knapp } from "../uebernehmen.js";
import { vertragFehler, raeumeVon, MOEBEL } from "../_vertrag.js";
import { grundriss, OFFEN_HOECHSTENS } from "../bild/geometrie.js";
import { ORTE } from "./_orte.js";
import { zwillingWeg } from "../ablaufWege.js";
import { lesenInnenZwilling } from "../../zwilling.js";

const text = (h) => h.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#x27;/g, "'").replace(/\s+/g, " ");
const PROFILE = new Set(["statistiker", "chefin", "projektmanager", "administrator", "teamleiter"]);
describe.each(Object.keys(ORTE))("%s", (d) => {
  const roh = ORTE[d](), M = zumZeichnen(roh), R = raeumeVon(M), e = d === "werkstatt" ? { domaene: "zwilling", ziel: "netz" } : PROFILE.has(d) ? { domaene: "profil", ziel: d } : { domaene: d };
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
describe("Teamleiter, Zwilling, Werkstatt : les Abläufe lus", () => {
  it("un Ablauf en retard est devant la porte, un pas à venir et un pas fait ont leur pièce ; le Ablauf d'un autre profil n'y est pas", () => {
    const T = ORTE.teamleiter(), je = Object.fromEntries(T.objekte.map((o) => [o.id, [o.stufe, o.zustand]]));
    expect(je).toEqual({ "ablauf:bald:k3:1": ["kommt", "ok"], "ablauf:k1:2": ["dran", "blockiert"], "ablauf:k2:1": ["dran", "offen"] }); expect(T.antwort).toBe("2 Abläufe warten, 1 mit abgelaufener Frist");
    const Z = ORTE.zwilling(), n = (s) => Z.objekte.filter((o) => o.stufe === s && (s === "sinne" || o.id.startsWith("ablauf:"))).length; expect([n("haende"), n("vorausschau"), n("gedaechtnis")]).toEqual([3, 3, 1]); expect(n("sinne")).toBeGreaterThan(0); expect(Z.start).toBe("sinne");
    expect(Z.inhalte.length).toBeGreaterThan(400); expect(ORTE.werkstatt().start).toBe("netz");
  });
  it("rien de lu : « nicht gelesen », aucun objet, aucun zéro ; refus : aucun bâtiment ; un Mitarbeiter ne voit aucun Ablauf d'un autre", () => {
    const o = { heute: "2026-12-22", kw: "2026-W52", rechte: ["lage"], profil: "chefin", ziel: "org.sinne" }, Z = zwillingWeg({ ...o, alt: lesenInnenZwilling({}, o), quellen: {} });
    expect(Z.objekte).toEqual([]); expect(Z.nichtGelesen).toEqual(["Laufende Abläufe", "Signale"]); expect(Z.achse.stufen.every((s) => s.leer === "Stand nicht gelesen")).toBe(true); expect(zwillingWeg({ ...o, alt: { verweigert: true } })).toBeNull();
    const K = { dossiers: { ketten: [{ kette: { id: "x", kontext: { folge: { modell: { id: "a", name: "A" }, schritte: [{ nr: 1, profil: "qm" }] } } }, lage: [{ nr: 1, titel: "S", stand: "offen" }] }] } };
    expect(zwillingWeg({ ...o, profil: "mitarbeiter", alt: lesenInnenZwilling({}, o), quellen: K }).objekte).toEqual([]); expect(zwillingWeg({ ...o, alt: lesenInnenZwilling({}, o), quellen: K }).objekte.length).toBe(1);
  });
});
describe("les cas limites", () => {
  it("une pièce de quarante objets, ouverte : au plus vingt-quatre places, le reste nommé", () => {
    const S = ORTE.wochenplan(), o = S.objekte[0], R = raeumeVon(zumZeichnen({ ...S, objekte: Array.from({ length: 40 }, (_, i) => ({ ...o, id: `x:${i}` })) })), r = R.find((x) => x.id === o.stufe);
    const p = grundriss(R, r.id).raeume.find((x) => x.id === r.id); expect(p.sichtbar.length + p.gruppe.objekte.length).toBe(r.objekte.length); expect(p.sichtbar.length).toBe(OFFEN_HOECHSTENS - 1);
  });
  it.each([["Bestätigt: 1 von 2, 1 nach einer Änderung neu zu bestätigen.", "Bestätigt: 1 von 2"], ["Besetzt: niemand eingeteilt.", "niemand eingeteilt"], ["17.12.2026: Verfügbar: Cem Celik abwesend.", "Do · Cem Celik abwesend"], ["Leistung erbracht, noch keine Rechnung", "noch keine Rechnung"],
    ["1.190,00 € offen, 21 Tage überfällig", "21 Tage überfällig"], ["Genehmigt, aber der Plan zeigt noch die alte Einteilung", "Genehmigt, aber der Plan zeigt noch die alte Einteilung"], ["Ob sie selbst anreisen, ist nicht eingetragen.", "Ob sie selbst anreisen, ist nicht eingetragen"], ["Der TÜV endet in 14 Tagen, am 05.01.2027.", "TÜV endet in 14 Tagen"]])("l'étiquette garde le sens de la raison : %s", (g, k) => expect(knapp(g)).toBe(k));
  it("un voisin dont l'intérieur est fermé : son nom, sans bouton", () => {
    const W = ORTE.wochenplan(), o = ortVon({ domaene: "wochenplan" }, W, "Wochenplan", (d) => d !== "projekte"); expect(o.von).toEqual({ titel: "Projekte", ziel: null }); expect(o.nach.ziel).toBe("innen:berichte");
    const h = renderToStaticMarkup(<Ansicht innen={{ modell1222: { ...W, ort: o } }} pfad={[{ titel: "Stadt", ziel: "stadt" }]} onZiel={() => {}} onZurueck={() => {}} />); expect(h).toMatch(/<span class="gb-tor"[^>]*>/); expect((h.match(/<button[^>]*class="gb-tor"/g) || []).length).toBe(1);
  });
  it("rien de lu : le dit, sans zéro inventé ; pas de modèle : rien", () => {
    const o = (z, art = "fahrzeug") => ({ art, stufe: "a", zustand: z });
    expect(antwortVon({ objekte: [], nichtGelesen: ["Fahrzeuge"] })).toBe("Noch nichts gelesen"); expect(antwortVon({ objekte: [], nichtGelesen: [] })).toBe("Gerade wartet hier nichts");
    expect(antwortVon({ objekte: [o("blockiert"), o("ok"), o("ok")] })).toBe("1 von 3 Fahrzeugen kommt nicht weiter"); expect(antwortVon({ objekte: [o("offen"), o("offen", "signal")] })).toBe("2 von 2 Einträgen sind noch offen");
    expect(zumZeichnen(null)).toBeNull();
  });
});
