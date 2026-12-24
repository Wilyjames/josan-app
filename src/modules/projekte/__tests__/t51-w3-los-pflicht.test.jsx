// ============================================================
//  T51 · W3 — E16 (décision du propriétaire, définitive) : sous AN, le Los est OBLIGATOIRE à la création,
//  dans le formulaire « Nachtrag frei erfassen » seulement. Sous AUS, la création sans Los reste possible,
//  à l'identique (même appel au dépôt). Le dépôt reste permissif. Le groupe « ohne Los » reste visible.
//  Banc de COMPORTEMENT : le onClick du bouton « Erfassen » est pris tel qu'écrit dans la source, puis
//  exécuté avec l'interrupteur AUS, puis AN.
//  Rouge sans losPflicht et sans le montage, vert avec.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { losPflicht, LOS_PFLICHT_TEXT, LOS_PFLICHT_OHNE_LOSE, registerZeilen, uebersichtJeLos } from "../trackerStatus.js";
import TrackerLosWahl from "../components/TrackerLosWahl.jsx";
import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
import { optionenVon } from "../../gemeinsam/josanWahlOptionen.js";
import { LOSE, NACHTRAEGE } from "./fixtures/t51-w3-register.js";

const ECRAN = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");
const tt = (s) => s;

function erfassenKlick({ an, frei, lose = LOSE }) {
  const m = ECRAN.match(/<WarteKnopf disabled=\{([^\n]*?)\} title=\{[^\n]*?\} onClick=\{(async \(\) => \{[\s\S]*?\})\}><LinienIcon name="waage" size=\{16\} \/>\{tt\("Erfassen"\)\}<\/WarteKnopf>/);   // P1 24.12 : le même bouton, qui dit « Wird gespeichert … » (WarteKnopf.jsx) ; 04.12 (M11, PROJEKT-FORMAT-1204, M3 : « pas d'emoji, icônes du design system ») : l'emoji devient l'icône au trait de la maison
  expect(m, "le bouton Erfassen du formulaire libre").toBeTruthy();
  const rufe = [], toasts = [];
  const ctx = {
    schalterAn: (k) => k === "projekte:nachtrag_tracker" && an, NACHTRAG_TRACKER_SCHALTER: "projekte:nachtrag_tracker", losPflicht, tt,
    projekteRepository: { nachtragErfassen: async (d, a) => { rufe.push([d, a]); return { id: "neu" }; } },
    projekt: { id: "P", lose }, frei, akteur: "Test", setFreiOffen: () => {}, setFrei: () => {}, toast: (t, art) => toasts.push([t, art]),
  };
  const f = new Function(...Object.keys(ctx), `return [(${m[1]}), (${m[2]})];`)(...Object.values(ctx));
  return { disabled: f[0], klick: f[1], rufe, toasts };
}
const FREI = { betreff: "Mehrstunden", menge: "3", einheit: "h", betrag: "150", begruendung: "Sperrpause verlängert" };

describe("T51 W3 · E16 · le Los obligatoire à la création (AN), la création d'aujourd'hui intacte (AUS)", () => {
  it("losPflicht : pas de Los choisi, ou un Los inconnu → le message ; un Los du projet → null ; un projet sans Los → son message", () => {
    expect(losPflicht({}, LOSE)).toBe(LOS_PFLICHT_TEXT);
    expect(losPflicht({ losId: "los_999" }, LOSE)).toBe(LOS_PFLICHT_TEXT);
    expect(losPflicht({ losId: "los_011" }, LOSE)).toBeNull();
    expect(losPflicht({ losId: "los_011" }, [])).toBe(LOS_PFLICHT_OHNE_LOSE);
  });
  it("AUS : bouton actif, création SANS Los, appel au dépôt identique à celui d'aujourd'hui", async () => {
    const k = erfassenKlick({ an: false, frei: FREI });
    expect(k.disabled).toBe(false);
    await k.klick();
    expect(k.rufe).toEqual([[{ projektId: "P", typ: "frei", betreff: "Mehrstunden", menge: 3, einheit: "h", betrag: 150, begruendung: "Sperrpause verlängert" }, "Test"]]);
    expect(k.toasts[0][1]).toBeUndefined();
  });
  it("AN sans Los : bouton grisé ; si le clic passait quand même, refus avec le message, rien n'est écrit", async () => {
    const k = erfassenKlick({ an: true, frei: FREI });
    expect(k.disabled).toBe(true);
    await k.klick();
    expect(k.rufe).toEqual([]);
    expect(k.toasts).toEqual([[LOS_PFLICHT_TEXT, "err"]]);
  });
  it("AN avec un Los : création rattachée au Los (ref lv:<losId>)", async () => {
    const k = erfassenKlick({ an: true, frei: { ...FREI, losId: "los_011" } });
    expect(k.disabled).toBe(false);
    await k.klick();
    expect(k.rufe[0][0]).toMatchObject({ projektId: "P", typ: "frei", ref: "lv:los_011", betreff: "Mehrstunden" });
  });
  it("le choix du Los n'est monté que sous AN, et il montre le message tant que rien n'est choisi", () => {
    expect(ECRAN).toMatch(/\{schalterAn\(NACHTRAG_TRACKER_SCHALTER\) && <TrackerLosWahl lose=\{projekt\.lose \|\| \[\]\} /);
    const leer = renderToStaticMarkup(<TrackerLosWahl lose={LOSE} value="" />);
    expect(leer).toContain('data-los-pflicht="1"');
    const el = TrackerLosWahl({ lose: LOSE, value: "" });   // sans hook : l'arbre se lit tel quel
    const wahl = [].concat(el.props.children).find((k) => k && k.type === JosanWahl);
    expect(wahl, "Wortlaut 459 : JosanWahl, pas de liste native").toBeTruthy();
    expect(optionenVon(wahl.props.children).map((o) => o.wert)).toEqual(["", ...LOSE.map((l) => l.id)]);
    expect(renderToStaticMarkup(<TrackerLosWahl lose={LOSE} value="los_010" />)).not.toContain("data-los-pflicht");
  });
  it("le dépôt reste permissif : nachtragErfassen n'exige aucun Los (src inchangée sur ce point)", () => {
    const repo = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
    expect(repo).toMatch(/async nachtragErfassen\(\{ projektId, ref = null,/);
    expect(repo).not.toMatch(/losPflicht/);
  });
  it("le groupe « ohne Los » reste visible (Nachträge d'avant, Nachträge détectés)", () => {
    expect(uebersichtJeLos(registerZeilen(NACHTRAEGE, LOSE), LOSE).at(-1)).toMatchObject({ losId: null, los: "ohne Los" });
  });
});
