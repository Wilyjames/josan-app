import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  S11 (scenarios terrain, 05.09.2026) — LE TANKBELEG QUI DEVIENT
//  LA LOHNART 2000, ET LE VEHICULE QU'ON N'A PAS PU SEMER.
//
//  CE QUE L'OEIL A MESURE (rendu du 04→05.09, verdikt ROUGE) :
//    (a) « Vehicule H-JS 412 absent de la flotte (46 vehicules DA-AB) ;
//        2 tentatives de semis via le formulaire d'ajout n'ont pas
//        persiste » — et RIEN n'a ete lu a l'ecran pour dire pourquoi ;
//    (b) « Sans vehicule ni Schicht confirmee de Piotr, la chaine
//        Tankbeleg -> Rueckzahlung -> Lohn n'a pas pu etre jouee » —
//        neuf cellules du tableau d'impact rendues « non lue » ;
//    (c) un ecart de doctrine signale au passage : l'ecran Lohn>Abzuege
//        date la retenue « am 15. », le recit ne le dit nulle part.
//
//  CE BANC NE PLAIDE RIEN — IL REJOUE LES DEUX CHAINES SUR LES VRAIES
//  PORTES, avec les euros EXACTS de S11, pour separer ce qui est un
//  defaut de la maison de ce qui est un defaut de l'instrument.
//
//  (1) LA PORTE DU VEHICULE. `fuhrparkRepository.speichern` recoit ici
//      la charge EXACTE que le formulaire compose (`LEERES_FORMULAR` +
//      Kennzeichen + TUEV), et la relecture par `uebersicht()` doit
//      retrouver le vehicule. Si elle le retrouve, le semis du 04.09
//      n'a pas echoue a la porte : il a echoue AVANT elle, et le rouge
//      (a) est un faux rouge cote instrument. Le banc epingle aussi le
//      REFUS nomme (Kennzeichen deja pris) — parce qu'une porte qui
//      refuse sans que personne ne lise le motif est le defaut reel que
//      la mesure a touche du doigt.
//
//  (2) LE SILENCE DU TUEV. 30.11.2026 lu le 11.09 puis le 14.09 : hors
//      des paliers 60/30/7. Le scenario dit « silence, et c'est la
//      preuve » — on prouve donc un SILENCE, pas un message.
//
//  (3) LES 47,63 EUR, DE LA POMPE A LA LIGNE 2001. La maison avance
//      89,47 EUR ; le justificatif reconnu vaut 41,84 EUR ; la
//      difference — 47,63 EUR — devient dette, puis Lohnabzug confirme
//      sur 2026-09, puis Abzuege de la fiche de paie, puis DATEV :
//        1000 · 54,00 h · 810,00     (S08)
//        2000 · 0 h    · -47,63
//        2001 · 0 h    ·  -0,37      (arrondi euro : 762,37 -> 762,00)
//      somme = 762,00 EUR. Aucun de ces chiffres n'est re-saisi entre
//      deux portes : chaque etape LIT ce que la precedente a ecrit.
//
//  CE QUE LE BANC NE TRANCHE PAS. Le recit de S11 fait naitre les
//  47,63 EUR d'un PLAFOND DE SEMAINE (« Plafond de la semaine :
//  41,84 EUR »). La maison n'a pas de plafond : `lib/geld.js` (Q23,
//  03.09.2026) reserve le mot `fuelModus` a la REGLE DE REPARTITION du
//  carburant d'une semaine (« tag » ou « woche »), et le remboursement,
//  lui, nait de la DIFFERENCE DU TANKBELEG (entree 24 du Wortlaut). Le
//  meme euro, une autre origine. Ce banc joue l'origine ECRITE et laisse
//  le plafond a le propriétaire (voir `offen` du rendu S11).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { kraftstoffRepository } from "../repository.js";
import { saldoAus } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";
import { fuhrparkRepository } from "../../fuhrpark/repository.js";
import { tuevInfo, tuevWartungInfo, wartungFaellig } from "../../fuhrpark/logic.js";
import { berechneLohnMonat, abzuegeJeMitarbeiter, mitAbzuegen, datevZeilen }
  from "../../lohn/logic.js";
import { statusWirkung } from "../../../lib/lohn.js";

// ---- Les acteurs de S11, prefixes P-/KETTE (exploitation reelle) ----
const PIOTR = { id: "p-kette-s11-piotr", name: "P-KETTE Piotr Kowal" };
const MONAT = "2026-09";
const TANK = 89.47;      // ce que la maison a avance a la pompe
const ANERKANNT = 41.84; // ce que le justificatif reconnu porte
const RUECK = 47.63;     // 89,47 - 41,84
const BRUTTO = 810;      // S08 : 54 h a 15,00 EUR

// Le formulaire du Fuhrpark, mot pour mot (FuhrparkBereich.jsx l.76).
const LEERES_FORMULAR = {
  id: null, kennzeichen: "", name: "", typ: "auto",
  verbrauch: "", tuevBis: "", status: "verfuegbar", notiz: "",
  adac: false, adacNummer: "", adacBis: "",
};

const SD = {
  mitarbeiter: [{ id: PIOTR.id, name: PIOTR.name, personalnr: "P-KETTE-11",
    steuerklasse: 1, vertrag: "vollzeit_168" }],
  loehne: { [PIOTR.id]: { std: 15 } },
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

/** La paie de Piotr : SIX journees de 9 h en semaine, 08:00-17:00 — donc
 *  54 h de Grundlohn nu (aucun Zuschlag de nuit ni de dimanche) a 15,00 EUR
 *  = 810,00 EUR bruts (S08). Regime d'arrondi EURO : c'est lui qui fait
 *  naitre la ligne 2001. */
const TAGE = ["2026-09-07", "2026-09-08", "2026-09-09", "2026-09-10", "2026-09-11", "2026-09-14"];
const einsaetze = () => TAGE.map((iso, i) => ({
  id: "e-s11-" + i, name: PIOTR.name, date: new Date(iso + "T00:00:00"),
  funktion: "100 SI", von: "08:00", bis: "17:00", net: 540, uhrzeit: "08:00-17:00",
  baustelle: "BS-KETTE-NORD", wirk: statusWirkung(""),
}));
const lohnMonat = () => berechneLohnMonat({
  einsaetze: einsaetze(), sd: SD, konfig: { rundung: "euro" }, monat: MONAT });

/** Le compte carburant de l'homme, tel que le module le calcule. */
async function konto(maId = PIOTR.id) {
  const u = await kraftstoffRepository.uebersicht(maId);
  return saldoAus((u.bewegungen || []).filter((b) => b.maId === maId));
}

/** Le chemin REEL jusqu'aux 47,63 EUR : 89,47 avances, 41,84 reconnus.
 *  Aucune dette n'est posee a la main. */
async function bisZurDifferenz() {
  const anfrage = await kraftstoffRepository.einreichen({
    maId: PIOTR.id, name: PIOTR.name, zielAdresse: "Aral Hannover-Linden",
    betragVorschlag: TANK, clientRequestId: "TB-2026-0911-03" });
  await kraftstoffRepository.annehmen({
    anfrageId: anfrage.id, betragFreigegeben: TANK,
    notiz: "Tankbeleg 11.09 — Aral Hannover-Linden", bearbeiter: "P-KETTE Murat Oez" });
  const u = await kraftstoffRepository.uebersicht(PIOTR.id);
  const tx = u.anfragen.find((x) => x.id === anfrage.id).transaktion;
  await kraftstoffRepository.belegEinreichen({
    maId: PIOTR.id, transaktionId: tx.id, dateiId: "f-tb-2026-0911-03",
    belegBetrag: ANERKANNT, tankstelle: "Aral Hannover-Linden" });
  return { anfrage, tx };
}

// ------------------------------------------------------------
//  ① LA PORTE DU VEHICULE — le rouge (a) de la mesure
// ------------------------------------------------------------
describe("S11 · ① le sol : H-JS 412 se seme, et la porte le rend", () => {
  it("la charge EXACTE du formulaire persiste — relue, le vehicule est la", async () => {
    const neu = await fuhrparkRepository.speichern({
      ...LEERES_FORMULAR, kennzeichen: "H-JS 412", name: "VW Caddy",
      tuevBis: "2026-11-30", verbrauch: null, notiz: null });
    expect(neu.kennzeichen, "le Kennzeichen n'est pas revenu normalise").toBe("H-JS 412");
    expect(neu.tuevBis).toBe("2026-11-30");
    // LA RELECTURE — c'est elle que le mesureur a faite, et qui n'a rien rendu.
    const u = await fuhrparkRepository.uebersicht();
    const f = (u.fahrzeuge || []).find((x) => x.kennzeichen === "H-JS 412");
    expect(f, "le vehicule seme ne se relit pas — la porte ne tient pas").toBeTruthy();
    expect(f.status).toBe("verfuegbar");
    expect(f.typ).toBe("auto");
  });

  it("le semis laisse sa ligne au Verlauf — n°158, une ecriture muette n'a pas eu lieu",
    async () => {
      const neu = await fuhrparkRepository.speichern({
        ...LEERES_FORMULAR, kennzeichen: "H-JS 412", tuevBis: "2026-11-30" });
      const e = (await verlaufListe("fuhrpark"))
        .find((x) => x.aktion === "fahrzeug_angelegt" && x.ref === neu.id);
      expect(e, "un vehicule ne naît pas en silence").toBeTruthy();
      expect(String(e.nachher)).toContain("H-JS 412");
    });

  it("un second depot du MEME Kennzeichen est REFUSE, et le refus se NOMME",
    async () => {
      await fuhrparkRepository.speichern({
        ...LEERES_FORMULAR, kennzeichen: "H-JS 412", tuevBis: "2026-11-30" });
      await expect(fuhrparkRepository.speichern({
        ...LEERES_FORMULAR, kennzeichen: "h-js 412" }))
        .rejects.toThrow(/Kennzeichen bereits vergeben/);
      const u = await fuhrparkRepository.uebersicht();
      expect((u.fahrzeuge || []).filter((x) => x.kennzeichen === "H-JS 412"),
        "un refus ne doit rien laisser derriere lui").toHaveLength(1);
    });
});

// ------------------------------------------------------------
//  ② LE SILENCE DU TUEV — « et c'est la preuve »
// ------------------------------------------------------------
describe("S11 · ② TUEV 30.11.2026 : aucune alerte inventee", () => {
  const LE_11 = new Date("2026-09-11T05:20:00");
  const LE_14 = new Date("2026-09-14T09:20:00");

  it("la TUEV-Ampel de la fiche reste verte les deux jours (paliers 30/7)", () => {
    expect(tuevInfo("2026-11-30", LE_11).stufe).toBe("ok");
    expect(tuevInfo("2026-11-30", LE_11).farbe).toBe("gruen");
    expect(tuevInfo("2026-11-30", LE_14).stufe).toBe("ok");
  });

  it("le radar TUEV & Wartung (palier 60) ne le nomme pas non plus", async () => {
    expect(tuevWartungInfo("2026-11-30", LE_14).stufe).toBe("ok");
    await fuhrparkRepository.speichern({
      ...LEERES_FORMULAR, kennzeichen: "H-JS 412", tuevBis: "2026-11-30" });
    const u = await fuhrparkRepository.uebersicht();
    expect(wartungFaellig(u.fahrzeuge, LE_14).map((x) => x.fahrzeug.kennzeichen),
      "une alerte TUEV inventee est une signature d'echec de S11").not.toContain("H-JS 412");
  });
});

// ------------------------------------------------------------
//  ③ LES 47,63 EUR — de la pompe a la ligne 2001
// ------------------------------------------------------------
describe("S11 · ③ 89,47 avances, 41,84 reconnus : la difference porte 47,63", () => {
  it("le bord hors ligne : le MEME depot rejoue ne fait PAS un doublon", async () => {
    const a1 = await kraftstoffRepository.einreichen({
      maId: PIOTR.id, name: PIOTR.name, zielAdresse: "Aral Hannover-Linden",
      betragVorschlag: TANK, clientRequestId: "TB-2026-0911-03" });
    const a2 = await kraftstoffRepository.einreichen({
      maId: PIOTR.id, name: PIOTR.name, zielAdresse: "Aral Hannover-Linden",
      betragVorschlag: TANK, clientRequestId: "TB-2026-0911-03" });
    expect(a2.id, "le retour du reseau a 06:48 a cree une seconde Anfrage").toBe(a1.id);
    const u = await kraftstoffRepository.uebersicht(PIOTR.id);
    expect(u.anfragen.filter((x) => x.clientRequestId === "TB-2026-0911-03")).toHaveLength(1);
  });

  it("la dette n'est pas saisie — elle est CALCULEE : -47,63 EUR", async () => {
    await bisZurDifferenz();
    const u = await kraftstoffRepository.uebersicht(PIOTR.id);
    const beleg = u.anfragen.map((a) => a.beleg).find(Boolean);
    expect(beleg.belegBetrag).toBe(ANERKANNT);
    expect(beleg.betragGesendet).toBe(TANK);
    expect(await konto(), "la difference du Tankbeleg n'a pas atteint le compte").toBe(-RUECK);
  });

  it("la retenue proposee LIT la dette, la confirmation remet le compte a ZERO",
    async () => {
      await bisZurDifferenz();
      const vor = await kraftstoffRepository.lohnabzugVorschlagen({
        maId: PIOTR.id, maName: PIOTR.name, monat: MONAT,
        bearbeiter: "P-KETTE Murat Oez", grund: "Tankbeleg-Differenz 11.09" });
      expect(vor.betrag, "le montant propose n'est pas celui du compte").toBe(RUECK);
      expect(vor.monat, "la retenue doit porter sur septembre, jamais sur octobre").toBe(MONAT);
      const { lohnabzug } = await kraftstoffRepository.lohnabzugBestaetigen({
        id: vor.id, bearbeiter: "P-KETTE Irina Petrova", monat: MONAT });
      expect(lohnabzug.status).toBe("bestaetigt");
      expect(await konto(), "entree 24 : le compte revient a zero").toBe(0);
    });

  it("la fiche de paie : 810,00 brut · 47,63 retenus · 762,00 verses · -0,37 d'arrondi",
    async () => {
      await bisZurDifferenz();
      const vor = await kraftstoffRepository.lohnabzugVorschlagen({
        maId: PIOTR.id, maName: PIOTR.name, monat: MONAT,
        bearbeiter: "P-KETTE Murat Oez", grund: "Tankbeleg-Differenz 11.09" });
      await kraftstoffRepository.lohnabzugBestaetigen({
        id: vor.id, bearbeiter: "P-KETTE Irina Petrova", monat: MONAT });

      const jeMa = abzuegeJeMitarbeiter({ antraege: [],
        kraftstoff: await kraftstoffRepository.lohnabzuege(MONAT), monat: MONAT });
      expect(jeMa.get(PIOTR.name), "la paie ne retrouve pas les 47,63 EUR").toBe(RUECK);

      const res = mitAbzuegen(lohnMonat(), jeMa);
      const zeile = res.rows.find((r) => r.name === PIOTR.name);
      expect(zeile.brutto).toBe(BRUTTO);
      expect(zeile.abzuege).toBe(RUECK);
      expect(zeile.auszahlung, "arrondi euro : 762,37 -> 762,00").toBe(762);
      expect(zeile.rundung, "la ligne d'arrondi vaut -0,37, jamais -0,47").toBe(-0.37);
    });

  it("DATEV : trois lignes, et leur somme EST l'euro verse (762,00)", async () => {
    await bisZurDifferenz();
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: PIOTR.id, maName: PIOTR.name, monat: MONAT,
      bearbeiter: "P-KETTE Murat Oez", grund: "Tankbeleg-Differenz 11.09" });
    await kraftstoffRepository.lohnabzugBestaetigen({
      id: vor.id, bearbeiter: "P-KETTE Irina Petrova", monat: MONAT });
    const jeMa = abzuegeJeMitarbeiter({ antraege: [],
      kraftstoff: await kraftstoffRepository.lohnabzuege(MONAT), monat: MONAT });
    const zeilen = datevZeilen(mitAbzuegen(lohnMonat(), jeMa), SD)
      .filter((z) => z.name === PIOTR.name);

    const par = (la) => zeilen.filter((z) => z.lohnart === la);
    expect(par(1000)).toHaveLength(1);
    expect(par(1000)[0].stunden).toBe(54);
    expect(par(1000)[0].betrag).toBe(BRUTTO);
    expect(par(2000), "la ligne 2000 manque au fichier du Steuerberater").toHaveLength(1);
    expect(par(2000)[0].betrag, "la retenue part en NEGATIF").toBe(-RUECK);
    expect(par(2001), "l'arrondi doit avoir sa propre ligne (Q49)").toHaveLength(1);
    expect(par(2001)[0].betrag).toBe(-0.37);
    const summe = Math.round(zeilen.reduce((s, z) => s + z.betrag, 0) * 100) / 100;
    expect(summe, "la somme du fichier n'est pas ce que la maison verse").toBe(762);
  });

  it("le bord (4) : l'homme en arret depuis le 11.09 — la retenue s'applique quand meme",
    async () => {
      // Rien dans la porte de la retenue ne regarde l'absence : c'est la regle
      // voulue par S11 (« et c'est correct »). Le banc l'epingle pour qu'un
      // passage futur ne la retire pas en silence.
      await bisZurDifferenz();
      const vor = await kraftstoffRepository.lohnabzugVorschlagen({
        maId: PIOTR.id, maName: PIOTR.name, monat: MONAT,
        bearbeiter: "P-KETTE Murat Oez", grund: "krankgeschrieben seit 11.09" });
      const { lohnabzug } = await kraftstoffRepository.lohnabzugBestaetigen({
        id: vor.id, bearbeiter: "P-KETTE Irina Petrova", monat: MONAT });
      expect(lohnabzug.betrag).toBe(RUECK);
    });
});

// ------------------------------------------------------------
//  ④ LE VERLAUF — le domaine `kraftstoff` porte les trois gestes
// ------------------------------------------------------------
describe("S11 · ④ Verlauf : depot, rapprochement, retenue — chacun sa ligne", () => {
  it("les trois gestes d'argent laissent leur trace avec leur montant", async () => {
    await bisZurDifferenz();
    const vor = await kraftstoffRepository.lohnabzugVorschlagen({
      maId: PIOTR.id, maName: PIOTR.name, monat: MONAT,
      bearbeiter: "P-KETTE Murat Oez", grund: "Tankbeleg-Differenz 11.09" });
    await kraftstoffRepository.lohnabzugBestaetigen({
      id: vor.id, bearbeiter: "P-KETTE Irina Petrova", monat: MONAT });
    const j = await verlaufListe("kraftstoff");
    for (const aktion of ["anfrage_eingereicht", "lohnabzug_vorgeschlagen", "lohnabzug_bestaetigt"])
      expect(j.some((e) => e.aktion === aktion), `pas de ligne pour ${aktion}`).toBe(true);
  });
});
