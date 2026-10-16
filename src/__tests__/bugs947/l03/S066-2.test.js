// BUGS-947 / L03 — S066-2 : UNE FAHRGEMEINSCHAFT PAS ENCORE CONFIRMEE EST
// QUAND MEME UNE FAHRGEMEINSCHAFT.
//
// `abwesenheitsImpakt` ne gardait que les trajets « Bestätigt ». Un trajet
// propose, en attente de modification ou signale, dont le CONDUCTEUR se
// declare malade, ne se signalait pas du tout : les passagers restaient a
// pied, et le panneau d impact disait qu aucune Fahrgemeinschaft n etait
// touchee.
//
// ET CE QU IL FAUT QUAND MEME REJETER — la faute de ma premiere ecriture,
// trouvee en appliquant a mes propres corrections la leçon du fantome de
// JOSAN-V2-R06 : elargir ce qu une mesure accepte SANS nommer ce qu elle doit
// continuer a refuser. J avais ecrit `!== "Storniert"`, en empruntant le
// vocabulaire des SCHICHTEN. Or « Storniert » n est PAS un statut de
// Fahrgemeinschaft — et ce banc-ci le croyait aussi, il testait une fiction.
// Le vocabulaire reel est `FG_STATUS`, et deux de ses valeurs veulent dire
// « ce trajet n aura pas lieu » : Abgelehnt et Beendet. Le filtre acceptait
// donc TOUT, et le conducteur d un trajet REFUSE faisait annoncer des
// passagers a pied pour une course qui n aurait jamais lieu.
//
// Ce banc lit la liste des statuts DEPUIS la maison : si elle en gagne un, il
// force une decision au lieu de l oublier en silence.
import { describe, it, expect } from "vitest";
import { abwesenheitsImpakt } from "../../../lib/impakt.js";
import { FG_STATUS } from "../../../modules/fahrgemeinschaft/logic.js";

const ABW = { name: "P-Bashar Nasser", von: "2026-08-12", bis: "2026-08-14", art: "Krank" };
const fg = (status) => ({
  id: "fg1", datum: "2026-08-13", baustelle: "P-Speyer Bf", status,
  fahrer: { name: "P-Bashar Nasser" }, mitfahrer: [{ name: "P-Anna Weber" }],
});
const impakt = (status) => abwesenheitsImpakt({ abwesenheit: ABW, fahrgemeinschaften: [fg(status)] });
const fahrt = (r) => r.betroffen.find((b) => b.bereich === "fahrgemeinschaft");

/** Les deux statuts qui veulent dire « ce trajet n aura pas lieu » — la regle
 *  de `fgAktualitaet`, qui y rend « aucun probleme ». */
const AUS = ["Abgelehnt", "Beendet"];

describe("S066-2 — le statut d un trajet ne cache plus le conducteur absent", () => {
  it("le vocabulaire teste est bien celui de la maison", () => {
    // La garde contre la fiction : si `FG_STATUS` change, ce banc le voit.
    expect(FG_STATUS).toEqual(["Vorschlag", "Bestätigt", "Abgelehnt",
      "Änderung erforderlich", "Problem", "Beendet"]);
    // Et « Storniert », que j avais ecrit, n en fait pas partie.
    expect(FG_STATUS).not.toContain("Storniert");
  });

  it("tout trajet qu on attend encore se signale — y compris non confirme", () => {
    for (const st of FG_STATUS.filter((x) => !AUS.includes(x))) {
      const b = fahrt(impakt(st));
      expect(b, `statut « ${st} »`).toBeTruthy();
      expect(b.anzahl).toBe(1);
      expect(b.text).toContain("FAHRER");
    }
  });

  it("un trajet REFUSE ou DEJA CLOS ne se signale pas", () => {
    // AVANT : les deux se signalaient — des passagers annonces a pied pour
    // une course refusee, ou pour une course deja terminee.
    for (const st of AUS) expect(fahrt(impakt(st)), `statut « ${st} »`).toBeFalsy();
  });

  it("chaque statut de la maison est tranche, aucun n est oublie", () => {
    // Si la maison ajoute un statut, il tombe ici et quelqu un doit decider.
    for (const st of FG_STATUS) {
      const vu = !!fahrt(impakt(st));
      expect(vu, `statut « ${st} » : ni compte ni ecarte explicitement`)
        .toBe(!AUS.includes(st));
    }
  });

  it("un trajet sans statut du tout se signale : quelqu un l attend peut-etre", () => {
    expect(fahrt(impakt(""))).toBeTruthy();
    expect(fahrt(impakt(undefined))).toBeTruthy();
  });

  it("et la proposition nomme le vrai risque", () => {
    const r = impakt("Vorschlag");
    expect(r.vorschlaege.some((v) => v.bereich === "fahrgemeinschaft"
      && /Fahrer/.test(v.text))).toBe(true);
  });
});
