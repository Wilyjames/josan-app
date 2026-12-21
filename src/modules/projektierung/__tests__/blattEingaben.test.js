// ============================================================
//  PROJEKTIERUNG · LES SAISIES À LA MAIN SUR LA FEUILLE (banc)
//
//  Trouvé à l'écran le 16.11.2026 avec un vrai plan : un nom de voie réel contient « / »
//  (« NKN / Bf Musterstadt, Gleis 101 ») ; la clé de feuille était coupée à ce signe et toute
//  saisie à la main était refusée (« Dieses Blatt gibt es in der Projektierung nicht »).
// ============================================================
import { describe, it, expect } from "vitest";
import { blattGleise, blattSchluessel } from "../logic.js";
import { blattFelder, blattWertSetzen, planVon } from "../dossier.js";
import { kurzGleis } from "../blattPlan.js";
import { PLANER, ZEIT, agl, ngl, dossierMit } from "./szenarienFixture.js";

const AGL = "NKN / Bf Musterstadt, im Gleis 302";
const NGL = "NKN / Bf Musterstadt, Gleis 101";
const dossier0 = () => dossierMit({ gleise: [agl({ name: AGL }), ngl({ name: NGL, v: 60 })] }).dossier;

describe("① la clé d'une feuille se décompose en noms de voies connus", () => {
  it("un nom avec « / » reste entier ; deux voies bout à bout se retrouvent ; une clé étrangère est refusée", () => {
    expect(blattGleise(NGL, [AGL, NGL])).toEqual([NGL]);
    expect(blattGleise(`${NGL} / ${AGL}`, [AGL, NGL])).toEqual([NGL, AGL]);
    expect(blattGleise("NKN", [AGL, NGL])).toBeNull();
    expect(blattGleise(`${NGL} / Gleis 9`, [AGL, NGL])).toBeNull();
    expect(blattGleise("", [AGL, NGL])).toBeNull();
  });
});

describe("② une saisie sur la feuille d'une voie au nom réel", () => {
  it("le nombre de Warngeber par sens passe devant le calcul, vider le champ rend la valeur du système", () => {
    let d = dossier0();
    const blatt = blattSchluessel(planVon(d, {}).blaetter[0]);
    expect(blatt).toBe(NGL);
    const r = blattWertSetzen(d, { blatt, feld: "warngeberLinks", wert: 3, akteur: PLANER, zeit: ZEIT });
    expect(r.fehler).toBeUndefined();
    d = r.dossier;
    const b = planVon(d, {}).blaetter[0];
    // punktuelle Warnung : 1 + 1 calculé ; saisi à gauche 3 → 3 + 1 = 4
    expect(b.warngeber).toMatchObject({ gesamt: 4, richtung: { links: 3, rechts: 1 }, zaehlung: "eingegeben", berechnet: 2 });
    const zurueck = blattWertSetzen(d, { blatt, feld: "warngeberLinks", wert: undefined, akteur: PLANER, zeit: ZEIT });
    expect(planVon(zurueck.dossier, {}).blaetter[0].warngeber).toMatchObject({ gesamt: 2, richtung: { links: 1, rechts: 1 } });
  });

  it("la Räumzeit saisie sur la feuille entre dans la Sicherheitsfrist de sa voie : 60 km/h, 10 s + 25 s = 35 s → 590 m", () => {
    const d = dossier0();
    const blatt = blattSchluessel(planVon(d, {}).blaetter[0]);
    const r = blattWertSetzen(d, { blatt, feld: "raeumzeitS", wert: 10, akteur: PLANER, zeit: ZEIT });
    const b = planVon(r.dossier, {}).blaetter[0];
    // 60 ÷ 3,6 × 35 = 583,33 → à la dizaine supérieure : 590 m
    expect(b.fristS).toBe(35);
    expect(b.links.annaeherungsstreckeM).toBe(590);
  });

  it("« Von und Nach » des deux bouts se saisissent ; l'écran les liste avec leur origine", () => {
    let d = dossier0();
    const blatt = blattSchluessel(planVon(d, {}).blaetter[0]);
    d = blattWertSetzen(d, { blatt, feld: "vonLinks", wert: " Bf Musterstadt ", akteur: PLANER, zeit: ZEIT }).dossier;
    d = blattWertSetzen(d, { blatt, feld: "nachRechts", wert: "NKN", akteur: PLANER, zeit: ZEIT }).dossier;
    const plan = planVon(d, {});
    expect(plan.blaetter[0].vonNach).toEqual(["Bf Musterstadt", "NKN"]);
    const f = blattFelder(plan)[0].felder;
    expect(f.vonLinks).toMatchObject({ wert: "Bf Musterstadt", herkunft: "eingegeben" });
    expect(f.warngeberLinks).toMatchObject({ wert: 1, herkunft: "berechnet" });
    expect(blattWertSetzen(d, { blatt, feld: "vonLinks", wert: "x".repeat(81), akteur: PLANER, zeit: ZEIT }).fehler).toBe("wert_ungueltig");
  });
});

describe("③ le nom d'une voie de pleine ligne sur la feuille", () => {
  it("garde le numéro et le sens, comme les feuilles de la maison ; tout autre nom reste tel quel", () => {
    expect(kurzGleis("9102-1 / VzG-Strecke: Aheim - Bestadt (Cedorf), Gleis der freien Strecke von NAA / Bf Aheim nach NBB / Bf Bestadt")).toBe("9102-1, von NAA / Bf Aheim nach NBB / Bf Bestadt");
    expect(kurzGleis("9102-2 / VzG-Strecke: Bestadt - Aheim (Cedorf Gleis der freien Strecke von NBB / Bf Bestadt nach NAA / Bf Aheim,")).toBe("9102-2, von NBB / Bf Bestadt nach NAA / Bf Aheim");
    expect(kurzGleis(NGL)).toBe(NGL);
    expect(kurzGleis(null)).toBeNull();
  });
});
