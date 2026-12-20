// ============================================================
//  C2-RECHTE (E7, plan 1217, compte 2, lot F4) — PREUVE DES DROITS dans le Planspiel : ce que la ville reçoit de l'app.
//  Le Planspiel lit les données RÉELLES par une seule porte (host/quellenLeser.js `quellenFuer` → host/leser.js
//  `alleLesen`). On plante, dans un dossier en cours, ce qu'aucun écran ne doit montrer : la personne concernée, sa ville,
//  son adresse, son téléphone, le motif de son absence, un taux de paie. Pour les 16 profils : rien de tout cela ne sort
//  des lecteurs. Le Planspiel est plus strict que la V2 : aucun nom de personne (« traeger » n'est pas passé) — la règle
//  du 18.12 (« le bureau voit les noms ») ne l'oblige pas à en montrer.
//  Déjà là (non refait) : rechte-matrix-1215 (15 profils × réglages ; la paie jamais réglée ni jouée), garde-paie (imports).
//  Uniquement un banc : aucun changement de code. Données INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { quellenFuer } from "../../planspiel1215/host/quellenLeser.js";
import { alleLesen } from "../../planspiel1215/host/leser.js";
import { dranLesen } from "../../planspiel1215/lesen/ablaeufe.js";
import { ROLLE_ZU_DROLE } from "../../../lib/rechteSpeicher.js";

const HEUTE = "2026-12-16";
const STADT = "Quellstadt";
const PERSON = { name: "Person MA-04", kuerzel: "MA-04", wohnort: STADT, ort: STADT, adresse: `Lindenweg 3, 99871 ${STADT}`, start: `${STADT} Bahnhof`, tel: "0170 5550101", pin: "4711" };
// Le motif : les textes PLANTÉS (le catalogue nomme des fonctions, « Krankmeldung bestätigen / ablehnen » : ce n'est le motif
// de personne). La paie : la valeur plantée et les formes de taux.
const VERBOTEN = /Quellstadt|Lindenweg|99871|0170 5550101|4711|17[,.]25|Lohnstufe|Grippe|vom Arzt|Attest folgt|Attest von|Stundenlohn|Stundensatz|Lohnsatz|Gehalt|Person MA-04|MA-04/;

const dossiers = () => ({ ketten: [{
  kette: { id: "k1", abgebrochen: false, kontext: {
    folge: { modell: { id: "abw", name: "Abwesenheit klären" }, schritte: [{ nr: 1, titel: "Prüfen", profil: "einsatzleiter" }, { nr: 2, titel: "Freigeben", profil: "chefin" }] },
    person: PERSON, mitarbeiter: PERSON, grund: "Grippe, Krankmeldung vom Arzt", attest: "Attest folgt", lohn: { stundensatz: 17.25, text: "Stundenlohn 17,25 € je Std.", stufe: "Lohnstufe B" },
  } },
  lage: [{ nr: 1, titel: "Prüfen", stand: "offen", funktion_id: "f1", person: PERSON, notiz: "Grippe, Krankmeldung vom Arzt",
    aufgabe: { deadline: HEUTE, notiz: "Attest von Person MA-04 aus Quellstadt", betrag: "17,25 €" } },
    { nr: 2, titel: "Freigeben", stand: "wartet" }],
}] });
// la Profil-Verteilung allumée (sinon « Du bist dran » n'est pas calculé et le dossier ne serait jamais lu)
// la file de la personne connectée (réponse de zwilling_mein_zwilling_profil_lesen), trop riche elle aussi
const MZ = { schritte_gelesen: true, person: PERSON, grund: "Grippe",
  schritte: [{ kette_id: "k1", ablauf_id: "abw", name: "Abwesenheit klären", nr: 1, anzahl: 2, titel: "Prüfen", frist: HEUTE,
    person: PERSON, mitarbeiter: "Person MA-04", grund: "Grippe, Krankmeldung vom Arzt", betrag: "17,25 €", stundensatz: 17.25 }],
  schritte_nur_titel: [{ kette_id: "k2", ablauf_id: "lohn", name: "Lohnabrechnung", nr: 1, anzahl: 1, titel: "Prüfen", klasse: "geld", betrag: "17,25 €", person: PERSON }] };
const q = () => ({ dossiers: dossiers(), traeger: [PERSON], meinZwilling: MZ, modelle: null,
  schalter: { "netz:profil_verteilung_1207": true, "netz:profil_empfang_1206": true, "netz:profil_teile_1206": true } });
const PROFILE = Object.values(ROLLE_ZU_DROLE);

describe("① le dossier planté est bien lu (sinon le banc ne prouverait rien)", () => {
  it("dranLesen : le pas « Prüfen » est à l'Einsatzleiter, « Freigeben » vient ensuite chez la Chefin", () => {
    const d = dranLesen(dossiers().ketten, { heute: HEUTE });
    expect(d.dran.map((x) => [x.name, x.schritt, x.profil])).toEqual([["Abwesenheit klären", "Prüfen", "einsatzleiter"]]);
    expect(d.bald.map((x) => x.profil)).toEqual(["chefin"]);
    expect(JSON.stringify(d)).not.toMatch(VERBOTEN);
  });
});

describe("② les lecteurs du Planspiel, pour chacun des 16 profils : ni personne, ni ville, ni motif, ni paie", () => {
  for (const p of PROFILE) {
    it(p, () => {
      const quellen = quellenFuer(q(), { heute: HEUTE, karte: {}, profil: p });
      expect(JSON.stringify(quellen.fiche)).not.toMatch(VERBOTEN);   // traeger n'est pas passé à la fiche
      const r = alleLesen(q(), { profil: p, heute: HEUTE });   // alleLesen passe lui-même par quellenFuer
      const js = JSON.stringify(r);
      expect(js, p).not.toMatch(VERBOTEN);
      // la file de la personne est lue (le banc prouve quelque chose) : son pas, sans ce qui l'entoure
      expect(js, `${p} : la file est lue`).toContain("Du bist dran: Abwesenheit klären · Schritt 1 von 2: Prüfen");
    });
  }
});
