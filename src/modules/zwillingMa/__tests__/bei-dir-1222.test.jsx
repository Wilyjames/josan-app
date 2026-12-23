// PLANSPIEL 1222 (AU-4.2c) : « bei dir » se calcule une fois. Noms et chantiers inventés.
import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { beiDirRechnen, standSetzen, standLeeren, standRuht, teilSetzen, beiDirStand, einStandAn, themaFaden } from "../beiDir1222.js";
import { ketteBauen } from "../kette.js";
import { EinStandKopf, offenWort, nachRueck } from "../EinStand1222.jsx";

const A = [{ id: "praesenz-1", g: 0, verb: "Präsenz deines Teams melden" }, { id: "psa-1", g: 1, verb: "PSA & Kleidung bestätigen" }, { id: "verfuegbarkeit", g: 2, verb: "Verfügbarkeit pflegen" }];
const F = (id, x = {}) => ({ id, am: "ma", titel: id, detail: "", zustand: "offen", ...x });
beforeEach(() => standLeeren());

describe("une liste, un nombre, une prochaine action", () => {
  it("le défaut d'ABNAHME : 3 tâches sur Heute, rien dans la chaîne → 3 partout, et la première est la prochaine", () => {
    const r = beiDirRechnen({ aufgaben: A });
    expect([r.anzahl, r.naechste.verb, r.bereit]).toEqual([3, "Präsenz deines Teams melden", true]);
    standSetzen("ma-1", r, new Date("2026-12-22T12:05:00Z"));
    const html = renderToStaticMarkup(<EinStandKopf meId="ma-1" />);
    expect(html).toContain("3 offen"); expect(html).toContain("Präsenz deines Teams melden"); expect(html).toContain("13:05");
    expect((html.match(/data-geste="ein-stand.naechste"/g) || []).length).toBe(1);
  });
  it("un même sujet ne compte qu'une fois ; ce que Heute ne porte pas s'ajoute, groupé", () => {
    const r = beiDirRechnen({ aufgaben: A, faeden: [F("psa"), F("mat-uebergabe"), F("antrag:1", { zustand: "Rückfrage" }), F("vorschuss:2", { zustand: "Rückfrage" }), F("glocken"), F("kf:1", { am: "buero" }), F("ist:1", { erledigt: true })] });
    expect(r.zeilen.map((z) => z.id)).toEqual(["praesenz-1", "psa-1", "faden-uebergabe", "faden-rueckfrage", "verfuegbarkeit"]);
    expect(r.zeilen[3]).toMatchObject({ verb: "Rückfragen beantworten", zahl: 2 });
    expect(themaFaden(F("glocken"))).toBe(null);
  });
  it("un maillon « dringend » passe devant et remplace la ligne tiède du même sujet", () => {
    const g = [{ id: "dokumente", stand: "gefahr", aktion: { verb: "Schein erneuern", sub: "", ziel: "x", knopf: "Nachweise öffnen" } }];
    const auf = vi.fn(), r = beiDirRechnen({ aufgaben: [...A, { id: "nachweise", g: 2, verb: "Nachweis erneuern" }], glieder: g, tueren: { profil: auf } });
    expect([r.anzahl, r.naechste.verb, r.naechste.halt]).toEqual([4, "Schein erneuern", "dokumente"]);
    r.naechste.tuer(); expect(auf).toHaveBeenCalledWith("x");
  });
  it("Ist-Zeit d'un jour passé : la porte ouvre SA Schicht, pas la semaine du jour", () => {
    const k = ketteBauen({ ma: { id: "ma-1", name: "Erika Beispiel" }, heute: "2030-01-10", sicht: "ma", quellen: { zeiten: { ok: true, daten: { ohneIst: [{ id: "e1", datum: "2030-01-04", baustelle: "Musterstadt", schicht: { weekTag: "KW1", block: 2, tag: 4, abschnitt: "ist" } }], meldungen: [] } } } });
    const faeden = k.bereiche.flatMap((b) => b.faeden), schicht = vi.fn(), oeffnen = vi.fn();
    const z = beiDirRechnen({ aufgaben: [], faeden, tueren: { schicht }, oeffnen }).zeilen[0]; z.tuer(); expect(schicht).toHaveBeenCalledWith({ weekTag: "KW1", block: 2, tag: 4, abschnitt: "ist" }); expect(oeffnen).not.toHaveBeenCalled(); expect(z.sub).toContain("04.01.2030");
    beiDirRechnen({ aufgaben: [], faeden, oeffnen }).zeilen[0].tuer(); expect(oeffnen).toHaveBeenCalled();   // sans la porte de l'app : le Plan, comme avant
  });
  it("l'action du chemin ne double jamais une ligne ; seule, elle devient la prochaine", () => {
    expect(beiDirRechnen({ aufgaben: A, weg: { verb: "Team melden", halt: "vorort" } }).anzahl).toBe(3);
    expect(beiDirRechnen({ aufgaben: [], weg: { verb: "Team melden", halt: "vorort" } }).naechste.verb).toBe("Team melden");
  });
});
describe("ce qui n'est pas lu se dit", () => {
  it("lecture en route ou absente : pas de nombre, pas de prochaine action", () => {
    for (const p of [{ aufgaben: null }, { aufgaben: A, gelesen: false }, { aufgaben: A, laedt: true }]) { const r = beiDirRechnen(p); expect([r.bereit, r.naechste]).toEqual([false, null]); }
    expect(renderToStaticMarkup(<EinStandKopf meId="ma-1" />)).toContain("nicht gelesen");
  });
  it("source en panne : son nom est dit ; vide n'est pas « nichts zu tun »", () => {
    expect(offenWort(beiDirRechnen({ aufgaben: A, nichtGelesen: ["Anträge"] }))).toBe("3 offen");
    standSetzen("ma-1", beiDirRechnen({ aufgaben: [], nichtGelesen: ["Anträge"] }));
    expect(renderToStaticMarkup(<EinStandKopf meId="ma-1" />)).toMatch(/soweit gelesen.*Anträge/);
  });
  it("jamais la liste d'un autre compte", () => { standSetzen("ma-1", beiDirRechnen({ aufgaben: A })); expect(renderToStaticMarkup(<EinStandKopf meId="ma-2" />)).not.toContain("3 offen"); });
});
describe("agir depuis la feuille", () => {
  it("la porte s'ouvre après le retour d'historique, une seule fois ; sans retour, après 400 ms", () => {
    vi.useFakeTimers(); const w = new EventTarget(), a = vi.fn(); nachRueck(a, w); vi.advanceTimersByTime(50); expect(a).not.toHaveBeenCalled();
    w.dispatchEvent(new Event("popstate")); vi.advanceTimersByTime(1); expect(a).toHaveBeenCalledTimes(1); vi.advanceTimersByTime(900); expect(a).toHaveBeenCalledTimes(1);
    const b = vi.fn(); nachRueck(b, w); vi.advanceTimersByTime(401); expect(b).toHaveBeenCalledTimes(1); vi.useRealTimers();
  });
});
it("les lignes de Heute gardent leur sujet avec le suffixe « -ein »", () => { expect(beiDirRechnen({ aufgaben: [{ id: "unterschreiben-ein", verb: "x" }], faeden: [F("dok:1")] }).anzahl).toBe(1); });
describe("le magasin et la clé", () => {
  it("même contenu : personne n'est réveillé ; Heute quittée : le stand reste, marqué au repos", () => {
    teilSetzen("weg", { verb: "x", tuer: () => 1 }); const s = beiDirStand(); teilSetzen("weg", { verb: "x", tuer: () => 2 }); expect(beiDirStand()).toBe(s);
    standSetzen("ma-1", beiDirRechnen({ aufgaben: A })); standRuht(); expect([beiDirStand().aktiv, beiDirStand().stand.anzahl]).toEqual([false, 3]);
  });
  it("AUS : tout passe par la clé commune, éteinte sans carte", () => {
    expect(einStandAn(() => false)).toBe(false); expect(einStandAn(() => { throw new Error("x"); })).toBe(false);
    expect(einStandAn((k) => k === "planspiel:plan_konzept_1222")).toBe(false); expect(einStandAn(() => true)).toBe(true);
    expect(fs.readFileSync("src/modules/maHeute/aufgabenQuellen.js", "utf8")).toContain("an: einStandAn() && !nurLesen");
  });
});
