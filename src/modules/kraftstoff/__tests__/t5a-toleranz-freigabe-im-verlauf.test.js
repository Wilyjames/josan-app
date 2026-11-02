// ============================================================
//  TRAIN 5 · 23.10.2026 — LA TOLERANCE : UNE VALEUR, DEUX USAGES, ET LE
//  JOURNAL DIT LEQUEL A JOUE.
//
//  L ORDRE (#6) : « UNE valeur » (l alerte ET la Freigabe automatique),
//  « journalisee », en cinq langues. Mesure avant d ecrire (base 7334b6b6e) :
//  · UNE valeur — `verbrauchRegeln().schwelleProzent`, reglee a UN endroit
//    (KraftstoffEinstellungen, bcdf94f76), lue par l alerte (VerbrauchWoche)
//    et par la Freigabe (korrekturBrauchtHand, 5cccb431a / f1323c136) ;
//  · le REGLAGE est journalise (`verbrauch_schwelle_gespeichert`) ;
//  · MAIS la Freigabe elle-meme ne l etait qu a moitie : `freigabe_korrigiert`
//    disait l ancien et le nouveau montant, JAMAIS si la tolerance l avait
//    laissee passer seule ni contre quelle valeur. Relu un mois plus tard,
//    le Verlauf ne distinguait pas une Freigabe automatique d une Freigabe
//    confirmee a la main hors tolerance.
//
//  CE BANC tient que le Verlauf porte la valeur appliquee et le verdict,
//  calcules PAR LE DEPOT (la meme regle pure que l ecran, sur le reglage
//  du magasin) — jamais sur la parole de l ecran.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { kraftstoffRepository } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { VERBRAUCH_SCHWELLE_STANDARD } from "../verbrauchSchaetzung.js";

const MA = { id: "t5a-ma-tol", name: "T5A-MA-TOL" };
const letzte = async () => ((await verlaufListe("kraftstoff")) || [])
  .filter((x) => x.aktion === "freigabe_korrigiert");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

async function angenommen(betrag) {
  const a = await kraftstoffRepository.einreichen({
    maId: MA.id, maName: MA.name, name: MA.name, schichtId: null,
    besonderheit: true, besonderheitGrund: "Materialabholung", betragVorschlag: betrag,
    startAdresse: "Hauptstr. 12, 67059 Ludwigshafen", zielAdresse: "Industriestr. 40, 68169 Mannheim" });
  await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: betrag,
    notiz: "Standardroute", bearbeiter: "Murat Krug" });
  return a;
}
const korrigiere = (a, betragNeu) => kraftstoffRepository.freigabeKorrigieren({
  anfrageId: a.id, betragNeu, grund: "Umweg bestätigt", bearbeiter: "Murat Krug", rolle: "kraftstoff" });

describe("#6 — la Freigabe dit au Verlauf quelle tolerance a joue", () => {
  it("DANS la tolerance reglee : le Verlauf dit la valeur et « automatique »", async () => {
    await kraftstoffRepository.verbrauchRegelnSpeichern({ schwelleProzent: 10, akteur: "Ercan", rolle: "kraftstoff" });
    const a = await angenommen(30);
    await korrigiere(a, 32); // +6,7 %
    const [e] = await letzte();
    expect(e.details.toleranz).toEqual({ schwelleProzent: 10, innerhalb: true });
  });

  it("HORS tolerance : la meme valeur, et le verdict « a la main »", async () => {
    await kraftstoffRepository.verbrauchRegelnSpeichern({ schwelleProzent: 10, akteur: "Ercan", rolle: "kraftstoff" });
    const a = await angenommen(30);
    await korrigiere(a, 40); // +33 %
    const [e] = await letzte();
    expect(e.details.toleranz).toEqual({ schwelleProzent: 10, innerhalb: false });
  });

  it("sans reglage : le defaut de la maison est NOMME, pas tu", async () => {
    const a = await angenommen(30);
    await korrigiere(a, 31);
    const [e] = await letzte();
    expect(e.details.toleranz).toEqual({ schwelleProzent: VERBRAUCH_SCHWELLE_STANDARD, innerhalb: true });
  });
});
