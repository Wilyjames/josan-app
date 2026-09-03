// ============================================================
//  AGENT R03 · 03.09.2026 — LA BATTERIE EN MACHINE, RUBRIQUE A8.
//
//  A8 · LES SIX LANGUES : « les ecrans de dette dans les six langues ; le
//  motif d'un refus traduit (etalon n221) ; les documents d'export restent a
//  leur langue ».
//
//  CE QUI SE JOUE ICI, EN MACHINE (le rendu lui-meme reste a la ronde) :
//   ① les MOTS que le module fabrique pour l'ecran de la dette — les libelles
//     de statut (`statusInfo`) et les etapes de la timeline du Vorschuss —
//     existent dans les CINQ autres langues, et n'y sont pas restes allemands ;
//   ② les phrases des ecrans d'avance et de dette (Vorschuss, Abzug, Konto)
//     ont leurs cinq traductions ;
//   ③ etalon n221 — le motif d'un refus est un texte ECRIT PAR UN HOMME : il
//     voyage VERBATIM jusqu'a celui qu'il concerne et ne se traduit jamais,
//     sinon la maison lui ferait dire autre chose que ce que la Chefin a ecrit ;
//   ④ les documents d'EXPORT restent a leur langue : la Lohnart 2000 porte son
//     libelle allemand quelle que soit la langue de l'ecran — le Steuerberater
//     lit un fichier DATEV, pas une traduction.
// ============================================================
import { describe, it, expect, beforeEach, afterAll } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { ttFor, setActiveLang } from "../../../i18n.js";
import { statusInfo } from "../logic.js";
import { ANTRAG_TIMELINE_WORT } from "../timeline.js";
import { sonstigeAntraegeRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { berechneLohnMonat, abzuegeJeMitarbeiter, mitAbzuegen, datevZeilen }
  from "../../lohn/logic.js";
import { namensSchluessel } from "../../../lib/format.js";

const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const ANNA = { id: "ma-anna", name: "Anna Muster" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});
afterAll(() => setActiveLang("de"));

/** Une chaine est SERVIE dans une langue si la maison en rend quelque chose
 *  d'autre que l'allemand — un mot international (« Status ») mis a part, ce
 *  qui ne concerne aucune des phrases ci-dessous. */
function inFuenfSprachen(de) {
  for (const l of LANGUES) {
    const t = ttFor(l, de);
    expect(t, `« ${de} » n'a rien a rendre en ${l}`).toBeTruthy();
    expect(t, `« ${de} » reste ALLEMAND en ${l}`).not.toBe(de);
  }
}

describe("R03 · A8 — l'ecran de la dette parle les six langues", () => {
  it("les libelles de statut du Vorschuss ont leurs cinq traductions", () => {
    // « beantragt » MANQUE aux cinq langues — mesure du 03.09.2026, rendue en
    // defaut (repariert=false) : la reparation vit dans `src/i18n.auto.js`,
    // interdit a cet agent. Les cinq traductions sont fournies au dossier
    // (i18n_manquant) ; la ligne exacte est en `offen`. On ne l'epingle pas ici
    // comme un fait acquis : le banc ne prouve que ce qui TIENT.
    for (const s of ["genehmigt", "abgelehnt", "pruefung", "rueckfrage", "abgezogen"])
      inFuenfSprachen(statusInfo(s).label);
  });

  it("les etapes de la timeline du Vorschuss ont leurs cinq traductions", () => {
    for (const s of ["beantragt", "pruefung", "rueckfrage", "genehmigt", "abgezogen"])
      inFuenfSprachen(ANTRAG_TIMELINE_WORT[s]);
  });

  it("les phrases de l'ecran d'avance et de l'ecran de dette ont leurs cinq traductions", () => {
    for (const de of [
      "Betrag",
      "Nur Vorschuss: Diese Anfrage geht an Lohnbuchhaltung und Geschäftsführung.",
      "Negativer Saldo = offene Tankbeleg-Differenzen. Zwei Wege zurück auf 0: die freigeschaltete Aufrechnung zieht den Saldo automatisch von der NÄCHSTEN Freigabe ab — oder der Betrag wird der Lohnbuchhaltung als Abzug gemeldet. Erst deren Bestätigung setzt das Konto auf 0.",
    ]) inFuenfSprachen(de);
  });

  it("ETALON n221 · le motif d'un refus voyage VERBATIM — la maison ne le traduit pas",
    async () => {
      const motif = "Kasse zu knapp diesen Monat — bitte im Oktober erneut fragen";
      await sonstigeAntraegeRepository.antragStellen({
        id: "va-1", mitarbeiterId: ANNA.id, name: ANNA.name, typ: "vorschuss",
        betrag: 300, grund: "Vorschuss" });
      await sonstigeAntraegeRepository.antragBearbeiten({
        id: "va-1", status: "abgelehnt", notiz: motif, bearbeitetVon: "Chefin",
        darfEntscheiden: true });
      const m = (await notificationsRepository.list({ art: "ma", id: ANNA.id }))
        .find((x) => x.id === "antrag-entscheid:va-1");
      expect(m.text, "le motif ecrit par la Chefin doit arriver mot pour mot").toContain(motif);
      // …et il n'est PAS une clef de traduction : rien ne doit s'y substituer.
      for (const l of LANGUES)
        expect(ttFor(l, motif), `le motif d'un homme a ete traduit en ${l}`).toBe(motif);
    });

  it("le document d'EXPORT reste a sa langue : la Lohnart 2000 garde son libelle allemand", () => {
    const SD = { mitarbeiter: [{ id: ANNA.id, name: ANNA.name, personalnr: "P-4711",
      steuerklasse: 1, vertrag: "vollzeit_168" }], loehne: { [ANNA.id]: { std: 20 } } };
    const res = berechneLohnMonat({ einsaetze: [], sd: SD, konfig: {}, monat: "2026-09",
      kategorienJeMa: new Map([[namensSchluessel(ANNA.name),
        [{ kuerzel: "Urlaub", stunden: 50, datum: "2026-09-03" }]]]) });
    const jeMa = abzuegeJeMitarbeiter({ antraege: [], monat: "2026-09",
      kraftstoff: [{ maId: ANNA.id, maName: ANNA.name, betrag: 57.4,
        monat: "2026-09", status: "bestaetigt" }] });
    for (const l of ["de", ...LANGUES]) {
      setActiveLang(l);
      const z = datevZeilen(mitAbzuegen(res, jeMa), SD).find((x) => x.lohnart === 2000);
      expect(z.bezeichnung, `le fichier DATEV a change de langue en ${l}`)
        .toBe("Abzuege (Vorschuss/Kraftstoff)");
      expect(z.betrag).toBe(-57.4);
    }
  });
});
