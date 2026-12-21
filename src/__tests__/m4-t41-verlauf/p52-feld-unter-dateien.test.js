// ============================================================
//  14.11.2026 · P52(2) du train 41 = A18 du train 42 — « LA DEMANDE DE
//  CORRECTION "feld" PASSE SOUS LE DROIT "dateien" ». Décision M4 : variante
//  (A), « dateien OU destinataire du document ».
//
//  LE TROU, MESURÉ AVANT LA CORRECTION : `korrekturAnfordern` ne jugeait que
//  `art = manager` ; un PROFIL de la matrice sans le droit « dateien » (un
//  `statistiker`) écrivait une demande de correction sur n'importe quel
//  Leistungsnachweis de la maison, sans l'avoir jamais reçu. La porte est dans
//  les deux listes `ohneWache` du fichier — voir gs0-la-garde-ecartee-ne-juge-
//  rien, qui tient ce trou ouvert et nommé depuis le lot gate-sweep-0.
//
//  CE BANC MESURE LES DEUX CÔTÉS, parce qu'une garde qui refuse tout le monde
//  « réussit » aussi bien qu'une garde qui ne juge rien :
//   · le tiers sans le droit est REFUSÉ, et RIEN n'est écrit ;
//   · celui qui a REÇU le document peut signaler son écart (§3.2) ;
//   · le profil qui a « dateien » passe, reçu ou pas ;
//   · le TERRAIN sans profil Dispo ne bouge pas d'un pouce (`torwache.js:78`
//     se tait devant tout mot hors matrice, « mitarbeiter » compris) ;
//   · et l'exemption se lit sur le DOCUMENT, pas sur la parole de l'appelant.
//
//  INTERRUPTEUR : `dokumente:korrektur_feld_recht`, AUS. Éteint, la maison se
//  comporte exactement comme avant (clause ①). Les bancs le passent à la main
//  (`schalter`), comme son frère `schon_unterwegs_streng`.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { MEM, setDemo, sSet, sGet } from "../../lib/storage.js";
import { dokumentAblage, DOKUMENTE_KEY } from "../../lib/dokument/ablage.js";
import { LNW_PAPIER_VORLAGE } from "../../lib/lnwVordruck.js";
import { UMLAUF_ART } from "../../lib/dokument/vertrauen.js";
import { FELD_RECHT_DOMAENE, istEmpfaengerDesDokuments } from "../../lib/dokument/korrekturFeldRecht.js";

const DRITTER = "Theo Dritter";        // `statistiker` : profil de la matrice, PAS le droit « dateien »
const EMPFAENGER = "Sakra Empfang";    // le même profil, mais le document est passé par ses mains
const AM = "2026-11-14T10:00:00.000Z";

const dokument = (umlauf) => ({
  id: "p52-dok-1", vorlage: LNW_PAPIER_VORLAGE, version: 1,
  titel: "Mesure P52(2)", entscheidungen: [], ...(umlauf ? { umlauf } : {}),
});
const legen = async (umlauf = null) => { await sSet(DOKUMENTE_KEY, [dokument(umlauf)]); };
const entscheidungen = async () => {
  const liste = await sGet(DOKUMENTE_KEY, []);
  return ((liste[0] && liste[0].entscheidungen) || []);
};
const anfrage = (von, schalter) => dokumentAblage.korrekturAnfordern("p52-dok-1", {
  von, art: "feld", grund: "Die Stunden vom Dienstag stimmen nicht", schalter,
});
const geoeffnetVon = (name) => [{ art: UMLAUF_ART.GEOEFFNET, am: AM, von: name, maId: null, version: 1 }];

setDemo(true);
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setVerlaufAkteur(null);
});

describe("P52(2) = A18 · la demande « feld » sous « dateien », avec l'exemption du destinataire", () => {
  it("① ÉTEINT, rien ne change : le tiers sans le droit écrit encore sa demande", async () => {
    await legen();
    setVerlaufAkteur({ name: DRITTER, drole: "statistiker" });
    const r = await anfrage(DRITTER, false);
    expect(r.refus, "éteint, la porte ne juge pas").toBeFalsy();
    expect((await entscheidungen()).length).toBe(1);
  });

  it("② ALLUMÉ : un profil SANS « dateien » qui n'a jamais reçu le document est REFUSÉ, et rien n'est écrit", async () => {
    await legen();
    setVerlaufAkteur({ name: DRITTER, drole: "statistiker" });
    const r = await anfrage(DRITTER, true);
    expect(!!(r && r.refus && /berechtigung/i.test(JSON.stringify(r.refus))), "refus de droit").toBe(true);
    expect(await entscheidungen(), "la preuve NÉGATIVE : le magasin n'a rien reçu").toEqual([]);
  });

  it("③ ALLUMÉ : celui qui a REÇU le document signale son écart (§3.2), sans le droit « dateien »", async () => {
    await legen(geoeffnetVon(EMPFAENGER));
    setVerlaufAkteur({ name: EMPFAENGER, drole: "statistiker" });
    const r = await anfrage(EMPFAENGER, true);
    expect(r.refus, "le destinataire n'est pas un tiers").toBeFalsy();
    expect((await entscheidungen()).length).toBe(1);
    expect((await entscheidungen())[0].anfrageArt).toBe("feld");
  });

  it("④ ALLUMÉ : le profil qui TIENT « dateien » passe, reçu ou pas", async () => {
    await legen();
    setVerlaufAkteur({ name: "Vera Verwaltung", drole: "verwaltung" });
    const r = await anfrage("Vera Verwaltung", true);
    expect(r.refus).toBeFalsy();
    expect((await entscheidungen()).length).toBe(1);
  });

  it("⑤ ALLUMÉ : le TERRAIN ne bouge pas — une session sans profil de la matrice n'est pas jugée", async () => {
    await legen();
    setVerlaufAkteur({ name: "Max Mitarbeiter", drole: "mitarbeiter" });
    const r = await anfrage("Max Mitarbeiter", true);
    expect(r.refus, "`torwache.js:78` se tait devant un mot hors matrice").toBeFalsy();
    expect((await entscheidungen()).length).toBe(1);
  });

  it("⑥ l'exemption se lit sur le DOCUMENT, et « envoyé » n'est pas « reçu »", async () => {
    // `app_gesendet` porte le nom de celui qui ENVOIE : il n'exempte personne.
    const gesendet = [{ art: UMLAUF_ART.GESENDET, am: AM, von: DRITTER, maId: null, version: 1, an: ["ma-1"] }];
    expect(istEmpfaengerDesDokuments(dokument(gesendet), DRITTER)).toBe(false);
    expect(istEmpfaengerDesDokuments(dokument(geoeffnetVon(DRITTER)), DRITTER)).toBe(true);
    // un document dont rien n'a jamais été relevé n'exempte personne non plus
    expect(istEmpfaengerDesDokuments(dokument(), DRITTER)).toBe(false);
    expect(istEmpfaengerDesDokuments(dokument(geoeffnetVon(DRITTER)), "")).toBe(false);
    // et la clé de la carte est celle de la fiche
    expect(FELD_RECHT_DOMAENE).toBe("dokumente:korrektur_feld_recht");
  });

  it("⑦ ALLUMÉ, le tiers REFUSÉ l'est aussi quand il reçoit une AUTRE pièce", async () => {
    await legen(geoeffnetVon("Quelqu un dautre"));
    setVerlaufAkteur({ name: DRITTER, drole: "statistiker" });
    const r = await anfrage(DRITTER, true);
    expect(!!(r && r.refus && /berechtigung/i.test(JSON.stringify(r.refus)))).toBe(true);
    expect(await entscheidungen()).toEqual([]);
  });

  // ----------------------------------------------------------
  //  14.11.2026 17:30Z — CLAUSE REPRISE DU BANC a18-1114 ⑤ (« EIN : kunde ne
  //  bouge pas »), pour que RIEN ne soit perdu quand la variante (B) du 42 sort
  //  à la cascade 41 → 42 (décision M4 du 17:25Z : c'est la forme (A) qui reste).
  //
  //  Elle dit ce que le correctif NE fait pas : seul l'`art` « feld » entre sous
  //  « dateien ». `kunde` et `papier` restent DÉLIBÉRÉMENT hors du juge — la
  //  question « faut-il les juger aussi ? » est ouverte et nommée ailleurs
  //  (gs0-la-garde-ecartee-ne-juge-rien, propriétaire `lib`), et ce banc ne la
  //  tranche pas. Deux profils, pour que la clause MORDE : `teamleiter`, qui
  //  TIENT « dateien » (c'est le profil de la clause d'origine), et
  //  `statistiker`, qui ne le tient PAS — celui-là serait refusé si « kunde »
  //  était jugé, et c'est ce qui rend la mesure concluante.
  // ----------------------------------------------------------
  it("⑧ ALLUMÉ : l'art « kunde » ne bouge pas — ni pour qui tient « dateien », ni pour qui ne l'a pas", async () => {
    for (const [name, drole] of [["Theo Teamleiter", "teamleiter"], [DRITTER, "statistiker"]]) {
      await legen();
      setVerlaufAkteur({ name, drole });
      const r = await dokumentAblage.korrekturAnfordern("p52-dok-1", {
        von: name, art: "kunde", grund: "Der Kunde will eine Korrektur", schalter: true,
      });
      expect(r.refus && r.refus.code, `kunde jugé sous « dateien » pour ${drole}`).not.toBe("keine_berechtigung");
      expect(JSON.stringify(r.refus || {}), `kunde refusé pour un droit, ${drole}`).not.toMatch(/berechtigung/i);
    }
  });
});
