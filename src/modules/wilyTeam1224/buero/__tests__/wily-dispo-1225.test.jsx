// « Frag Wily » in Team, Büro (team:wily_dispo_1225, 25.12.2026) : la ligne, les questions et les liens de chaque profil.
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { DROLE_ORDER, ansichtenVon } from "../../../../lib/roles.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { frageStellen } from "../../../../lib/assistent/faktenraum.js";
import { wilyHier, wilyPasst } from "../imBuero.js";
import { WilyZeile } from "../WilyTeile.jsx";
import { HAUS_LISTE } from "../../../planspielFassung/direkt/form/hausListe.js";
import { HAUS, MOTOR_JE_PROFIL, endroitsFuer, fragenFuer, linksFuer } from "../metier.js";
import { halterFuer } from "../gespraech.js";
import { pasUebernehmen, schliessen } from "../rueckweg.js";
import { wilyDispoSetzen } from "../schalter.js";

const PROFILE = ["master", ...DROLE_ORDER], kontext = (drole) => ({ drole, person: { name: "Muster Anna" } });
beforeAll(() => schalterLeserSetzen(() => ({ "josan:wissen_voll_1213": "an" }))); afterAll(() => schalterLeserSetzen(null));
afterEach(() => wilyDispoSetzen(null));

describe("« Frag Wily » in Team, Büro", () => {
  it("clé éteinte : personne ne le voit ; allumée : les 15 profils", () => {
    for (const p of PROFILE) { wilyDispoSetzen(false); expect(wilyHier(ansichtenVon(p)), p).toBe(false); wilyDispoSetzen(true); expect(wilyHier(ansichtenVon(p)), p).toBe(true); }
    expect(wilyHier(["plan"])).toBe(false); expect(wilyHier(null)).toBe(false);
  });
  it("la ligne : son nom, un aperçu, pas de menu de chat ; la recherche la trouve", () => {
    const h = renderToStaticMarkup(<WilyZeile onOeffnen={() => {}} />); expect(h).toContain("Frag Wily"); expect(h).toContain('data-anker="team.zeile.wily"'); expect(h).not.toContain("rowmenu");
    expect(["", "wily", "Assist", "Sandmark"].map(wilyPasst)).toEqual([true, true, true, false]);
  });
  it.each(PROFILE)("%s : quatre questions que Wily comprend, et ses vues du Zwilling", (p) => {
    const f = fragenFuer(kontext(p)); expect(f).toHaveLength(4); expect(new Set(f.map((x) => x.satz)).size).toBe(4);
    expect(f[0].satz).toBe("Was ist für mich offen?");   // la liste de ce profil, lue par le Zwilling (josan/kopf.js)
    for (const x of f.slice(1)) expect(frageStellen(x.satz, kontext(p), { data: { weeks: [], stammdaten: {} } }).erkannt, x.satz).toBe(true);
    const l = linksFuer(p, { mein: true, stadt: true }); expect(l.map((x) => x.wort).slice(0, 2)).toEqual(["Mein Zwilling", "Stadt öffnen"]); expect(l).toHaveLength(5); expect(MOTOR_JE_PROFIL[p]).toHaveLength(3);
  });
  it("jamais un lien mort : sans la ville seulement « Mein Zwilling », sans l'écran aucun", () => {
    expect(linksFuer("lohn", { mein: true, stadt: false }).map((x) => x.id)).toEqual(["mein"]); expect(linksFuer("lohn", { mein: false, stadt: true })).toEqual([]); expect(linksFuer(null, { mein: true, stadt: true })).toEqual([]);
  });
  it("sous une réponse : l'endroit dont elle parle ; une attente, un ordre ou un lien déjà là : rien", () => {
    const x = (text, mehr = {}) => ({ text, f: { art: "antwort", saetze: [], gesten: [] }, ...mehr }), ids = (y) => endroitsFuer(y, "fuhrpark", { mein: true, stadt: true }).map((z) => z.id);
    expect(ids(x("Welche Fahrzeuge brauchen bald TÜV?"))).toEqual(["haus-fuhrpark", "motor-5"]);
    expect(ids(x("Welche Schichten sind diese Woche unbesetzt?"))).toEqual(["haus-wochenplan", "motor-3"]);
    expect(ids(x("Wie geht es dir?"))).toEqual([]);
    expect(ids(x("Welche Fahrzeuge brauchen bald TÜV?", { denkt: true }))).toEqual([]);
    expect(ids(x("Fahrzeug sperren", { befehl: {} }))).toEqual([]);
    expect(ids(x("Welche Fahrzeuge brauchen bald TÜV?", { f: { art: "antwort", gesten: [{ art: "zwilling" }] } }))).toEqual([]);
    expect(endroitsFuer(x("Welche Fahrzeuge brauchen bald TÜV?"), "fuhrpark", { mein: true, stadt: false })).toEqual([]);
  });
  it("chaque maison nommée existe dans la ville ; la paie n'en a pas, donc aucun lien", () => {
    for (const [h] of HAUS) expect(HAUS_LISTE[h], h).toBeTruthy();
    expect(endroitsFuer({ text: "Was blockiert den Monatsabschluss?", f: { art: "antwort", gesten: [] } }, "lohn", { mein: true, stadt: true })).toEqual([]);
  });
  it("le fil reste quand on revient ; un autre compte commence à vide", () => {
    const h = halterFuer("a"); h.setze(() => [{ id: "a1" }]); expect(halterFuer("a").faden()).toHaveLength(1); expect(halterFuer("b").faden()).toEqual([]); expect(halterFuer("a").faden()).toEqual([]);
  });
  it("au téléphone, un écran ouvert par Wily reste ouvert ; la flèche ferme le chat par « Zurück »", () => {
    const fenster = (state) => { const w = { zurueck: 0, history: { state, replaceState: (x) => { w.history.state = x; }, back: () => { w.zurueck += 1; } } }; return w; }; let zu = 0;
    const tel = fenster({ josanOrt: "/showroom", teamFaden: "kt-1" }); expect(pasUebernehmen(tel)).toBe(true); expect(tel.history.state).toEqual({ josanOrt: "/showroom", teamWily: "kt-1" });
    schliessen(() => { zu += 1; }, tel); expect([tel.zurueck, zu]).toEqual([1, 0]);
    const buero = fenster(null); expect(pasUebernehmen(buero)).toBe(false); schliessen(() => { zu += 1; }, buero); expect([buero.zurueck, zu]).toEqual([0, 1]);
  });
});
