// EINSTELLEN EINFACH 1222 — la réserve commune : brouillon, effet en retard, refus, raison, retour. Données inventées.
import { describe, it, expect } from "vitest";
import { lageBauen, schritt, wertText } from "../lage.js";
import { fuerOrt, zieleOrdnen, zusammenSatz } from "../auswahl.js";
import { gleich, stundenText } from "../lage.js";
import { planAnlegen } from "../../../plan1222/tor.js";
import { probePorten } from "../_probe.js";
import { reglerPruefen } from "../../../plan1222/regler/_vertrag.js";
import { lageVon, einfachAnlegen } from "../montage.js";

const E1 = "frist.relance.bestaetigung:1", E2 = "frist.objektiv.plan_bestaetigt";
const neu = (o) => { const porten = probePorten(o); return { porten, lage: lageBauen(porten) }; };

describe("Einstellen einfach · réserve", () => {
  it("la donnée d'essai respecte le contrat du catalogue", () => {
    expect(probePorten().katalog().regler.flatMap(reglerPruefen)).toEqual([]);
  });
  it("rien n'est écrit avant Übernehmen ; Rückgängig remet la valeur d'avant", async () => {
    const { porten, lage } = neu();
    lage.waehlen(lage.nach(E1), 1);
    expect(porten.rufe).toEqual([]);
    await lage.uebernehmen();
    expect(porten.rufe).toEqual([["uebernehmen", E1, 1]]);
    expect(lage.nach(E1).heute.text).toBe("1 Tag");
    expect(lage.stand().entwurf).toEqual({});
    await lage.zurueck(lage.stand().letzte);
    expect(lage.nach(E1).heute.wert).toBe(3);
    expect(lage.stand().letzte).toBe(null);
  });
  it("un refus garde le brouillon et dit pourquoi ; l'autre réglage passe", async () => {
    const { lage } = neu({ nein: { [E1]: "Dafür fehlt dein Recht." } });
    lage.waehlen(lage.nach(E1), 1); lage.waehlen(lage.nach(E2), 2);
    await lage.uebernehmen();
    expect(lage.stand().entwurf).toEqual({ [E1]: 1 });
    expect(lage.stand().fehler[E1]).toBe("Dafür fehlt dein Recht.");
    expect(lage.stand().letzte.map((x) => x.id)).toEqual([E2]);
  });
  it("un effet arrivé trop tard est jeté", async () => {
    const { porten, lage } = neu(); const offen = [];
    porten.wirkung = (r, w) => new Promise((ok) => offen.push(() => ok({ berechenbar: true, satz: `W${w}` })));
    lage.waehlen(lage.nach(E1), 2); lage.waehlen(lage.nach(E1), 1);
    offen[1](); await 0; await 0; offen[0](); await new Promise((ok) => setTimeout(ok, 0));
    expect(lage.stand().wirkung[E1].satz).toBe("W1");
  });
  it("sans droit ou fermé : rien ne bouge ; raison obligatoire : rien ne part sans elle", async () => {
    const { porten, lage } = neu();
    lage.waehlen(lage.nach("vertretung.lohn"), "qm");
    expect(lage.stand().entwurf).toEqual({});
    const r = { ...lage.nach(E1), grundNoetig: true }; const k = porten.katalog(); porten.katalog = () => ({ ...k, regler: k.regler.map((x) => (x.id === E1 ? r : x)) });
    lage.waehlen(r, 1); await lage.uebernehmen();
    expect(porten.rufe).toEqual([]); expect(lage.stand().fehler[E1]).toMatch(/Grund/);
    lage.grundSetzen(E1, "Schneller werden"); await lage.uebernehmen();
    expect(porten.rufe).toHaveLength(1);
  });
  it("un double clic n'écrit qu'une fois", async () => {
    const { porten, lage } = neu({ verzug: 5 }); lage.waehlen(lage.nach(E1), 1);
    await Promise.all([lage.uebernehmen(), lage.uebernehmen()]);
    expect(porten.rufe).toHaveLength(1);
  });
  it("bornes, mots, trois réglages au plus, buts non lus à la fin, somme jamais gonflée", async () => {
    const { porten, lage } = neu(), r = lage.nach(E1);
    expect(schritt(r, 1, -1)).toBe(1); expect(schritt(r, 14, 1)).toBe(14); expect(wertText(r, 1)).toBe("1 Tag");
    expect(fuerOrt(porten.katalog(), "g3").zuerst).toHaveLength(3); expect(fuerOrt(porten.katalog(), "x").zuerst).toEqual([]);
    expect(zieleOrdnen(porten.ziele()).at(-1).abstandStunden).toBe(null);
    const w = await porten.wege("ziel.g3");
    expect(zusammenSatz(w, { [E1]: 1, [E2]: 2 }, gleich, stundenText)).toBe("Mindestens 12 Std. in vier Wochen früher bemerkt");
    expect(zusammenSatz(w, { [E1]: 1 }, gleich, stundenText)).toBe("12 Std. in vier Wochen früher bemerkt"); expect(zusammenSatz(w, { [E1]: 9 }, gleich, stundenText)).toBe(null);
  });
  it("clé AUS ou catalogue pas branché : rien n'est posé", () => {
    const app = {}; expect(lageVon(app)).toBe(null); expect(Reflect.ownKeys(app)).toEqual([]);
    let geladen = 0; planAnlegen(app, { an: () => false, laden: () => { geladen += 1; }, einstellen: () => { geladen += 1; } });
    expect(geladen).toBe(0); expect(Reflect.ownKeys(app)).toEqual([]);
    einfachAnlegen(app); app.einstellen = { ja: 1 }; expect(app.einstellen).toEqual({ ja: 1 });
  });
});
