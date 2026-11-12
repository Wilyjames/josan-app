// ============================================================
//  SPUR · FUHRPARK — LES QUATORZE ECRITURES QUI NE DISAIENT RIEN.
//
//  CE QUI L'A FAIT NAITRE. Le balayage n°158 elargi aux vingt-trois
//  repositories (clause ⑦ de src/__tests__/n158-kein-akt-ohne-spur.test.js)
//  designe `fuhrpark` comme le plus muet de la maison : VINGT methodes du
//  backend kv ecrivent dans `state:fuhrpark`, et la liste BEKANNT les
//  tolerait toutes. Le 03.09.2026, le banc SPUR A10 en a rendu SIX (les
//  cinq suppressions + la cascade `loeschen`). Restaient QUATORZE — dont
//  celles qui posent un montant, celles qui changent un conducteur, et
//  celle qui deverrouille tout le module : `fuehrerscheinSetzen`.
//
//  CE QUI EST MESURE ICI, jamais suppose. Un etat `fuhrpark` monte en
//  memoire (setDemo, aucun reseau), le VRAI repository appele par sa
//  surface publique, puis le VRAI lecteur du journal — `verlaufListe()` de
//  lib/verlauf.js — relu. Aucun mock : si la trace n'arrive pas jusqu'au
//  lecteur de l'ecran Verlauf, le banc rougit.
//
//  REFERENCE : le cahier §1 cite par lib/verlauf.js — « chaque operation
//  doit apparaitre dans un Verlauf clair avec : date complete ; heure ;
//  utilisateur ; ancien et nouveau statut lorsqu'il y a une modification ;
//  motif lorsqu'il est obligatoire » ; Q7 (03.09.2026) — « une decision
//  d'argent se trace AVEC son montant ». Jamais l'implementation.
//
//  NOTE sur la clause ⑦ du n°158 : elle restera ROUGE sur ces methodes
//  tant que la session ne les aura pas retirees de BEKANNT — la dette
//  declaree autorise le silence, elle ne le CONSTATE pas.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";

// Un permis largement valable : sans lui, la moitie des portes du module
// refuse avant meme d'ecrire (decision le propriétaire 07.08, JOSAN-P1-033).
const SCHEIN = { nummer: "P-BANK-FS-1", klasse: "B", gueltigBis: "2030-12-31" };

const ETAT = () => ({
  fahrzeuge: [
    { id: "F1", kennzeichen: "B-JS-1", typ: "auto", status: "verfuegbar",
      name: "P-Bank-Caddy", tuevBis: "2030-01-01", mitarbeiterId: null },
    { id: "F2", kennzeichen: "B-JS-2", typ: "bus", status: "verfuegbar",
      name: "P-Bank-Crafter", tuevBis: "2030-01-01", mitarbeiterId: "M2" },
  ],
  zuordnungen: [],
  einstellungen: { verbrauchAuto: 7.5, verbrauchBus: 12.5 },
  ereignisse: [],
  kfzKosten: [],
  versicherungen: [],
  fuehrerscheine: { M1: SCHEIN, M2: SCHEIN },
  protokolle: [],
  dokumente: [],
  fahrzeugAnfragen: [],
});

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
  await sSet(FUHRPARK_KEY, ETAT());
});

/** L'entree du journal pour cette action — relue par le lecteur REEL. */
async function spur(aktion) {
  return (await verlaufListe("fuhrpark")).find((e) => e.aktion === aktion) || null;
}

/** La forme minimale du cahier §1 : domaine, verbe, horodatage, reference. */
function form(e, aktion, ref) {
  expect(e, `aucune entree « ${aktion} » au Verlauf`).toBeTruthy();
  expect(e.domaene, "le domaine n'est pas fuhrpark").toBe("fuhrpark");
  expect(e.aktion).toBe(aktion);
  expect(e.ts, "sans horodatage").toMatch(/^\d{4}-\d{2}-\d{2}T/);
  expect(e.ref, "sans reference d'objet").toBe(ref);
}

describe("SPUR · fuhrpark — la fiche du vehicule et ses reglages", () => {
  it("① speichern : la creation d'un vehicule s'inscrit, et sa modification NOMME l'etat d'avant", async () => {
    const neu = await fuhrparkRepository.speichern({ kennzeichen: "b-js-9", typ: "auto", status: "verfuegbar" });
    const a = await spur("fahrzeug_angelegt");
    form(a, "fahrzeug_angelegt", neu.id);
    expect(a.nachher, "le Kennzeichen manque au journal").toContain("B-JS-9");
    expect(a.vorher, "une creation n'a pas d'etat d'avant").toBeNull();

    // Le TUEV repousse a la main est une decision : les deux dates se lisent.
    await fuhrparkRepository.speichern({ id: neu.id, kennzeichen: "B-JS-9", typ: "auto",
      status: "werkstatt", tuevBis: "2031-06-30" });
    const chg = await spur("fahrzeug_geaendert");
    form(chg, "fahrzeug_geaendert", neu.id);
    expect(chg.vorher, "l'ancien statut manque").toContain("verfuegbar");
    expect(chg.nachher, "le nouveau statut manque").toContain("werkstatt");
    expect(chg.details.tuevBis).toBe("2031-06-30");
  });

  it("② einstellungenSpeichern : les deux Verbrauch portent l'ancien ET le nouveau chiffre", async () => {
    await fuhrparkRepository.einstellungenSpeichern({ verbrauchAuto: 9, verbrauchBus: 14 });
    const e = await spur("verbrauch_einstellungen_gespeichert");
    form(e, "verbrauch_einstellungen_gespeichert", "fuhrpark:einstellungen");
    // Ces deux nombres multiplient TOUS les decomptes de carburant : sans
    // l'avant, personne ne peut dire de combien la facture a bouge.
    expect(e.vorher, "l'ancien reglage manque").toContain("12,5");
    expect(e.nachher, "le nouveau reglage manque").toContain("14");
    expect(e.details.verbrauchAuto).toBe(9);
  });

  it("③ fuehrerscheinSetzen : le verrou du module se trace, avec la date d'avant et celle d'apres", async () => {
    await fuhrparkRepository.fuehrerscheinSetzen("M1",
      { nummer: "P-BANK-FS-1", klasse: "B", gueltigBis: "2032-05-05", geprueftVon: "le propriétaire" });
    const e = await spur("fuehrerschein_gesetzt");
    form(e, "fuehrerschein_gesetzt", "M1");
    // Repousser `gueltigBis` rouvre TROIS portes (Zuordnung immediate,
    // Zuordnung par periode, remise des cles) : c'est une decision.
    expect(e.vorher, "la validite d'avant manque").toBe("2030-12-31");
    expect(e.nachher).toBe("2032-05-05");
    expect(e.details.geprueftVon, "qui a controle le papier").toBe("le propriétaire");
  });
});

describe("SPUR · fuhrpark — qui roule, du quand au quand (§126)", () => {
  it("④ zuordnungPeriodeSpeichern : la periode ecrit son conducteur, ses bornes et son motif", async () => {
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: "F1", mitarbeiterId: "M1",
      mitarbeiterName: "P-Bank-Dorian", von: "2026-09-01", bis: null, akteur: "le propriétaire" });
    const e = await spur("zuordnung_periode_gespeichert");
    form(e, "zuordnung_periode_gespeichert", "F1");
    expect(e.nachher, "le nouveau conducteur manque").toBe("M1");
    expect(e.details.mitarbeiterName).toBe("P-Bank-Dorian");
    expect(e.details.laufend, "une periode sans bis est la periode courante").toBe(true);
    expect(e.details.von).toMatch(/^2026-09-01/);
  });

  it("④bis le MOTIF d'un chevauchement (dossier R12 §IV) part au journal — le cahier §1 l'exige", async () => {
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: "F1", mitarbeiterId: "M1",
      mitarbeiterName: "P-Bank-Dorian", von: "2026-09-01", bis: "2026-09-30" });
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: "F1", mitarbeiterId: "M2",
      mitarbeiterName: "P-Bank-Milan", von: "2026-09-10", bis: "2026-09-20",
      grund: "P-Bank-Grund: Dorian im Urlaub" });
    const alle = (await verlaufListe("fuhrpark"))
      .filter((x) => x.aktion === "zuordnung_periode_gespeichert");
    expect(alle.length, "les deux periodes doivent avoir leur ligne").toBe(2);
    // La gagnante porte la raison pour laquelle l'autre a du ceder.
    expect(alle.some((x) => x.grund === "P-Bank-Grund: Dorian im Urlaub"),
      "le motif du chevauchement n'a pas suivi").toBe(true);
  });

  it("⑤ zuordnungPeriodeBearbeiten : deplacer une borne REECRIT le passe — les deux bornes se lisent", async () => {
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: "F1", mitarbeiterId: "M1",
      mitarbeiterName: "P-Bank-Dorian", von: "2026-09-01", bis: null });
    const alle = (await fuhrparkRepository.uebersicht()).zuordnungen;
    const offen = alle.find((z) => z.fahrzeugId === "F1" && !z.bis);
    await fuhrparkRepository.zuordnungPeriodeBearbeiten({ id: offen.id, bis: "2026-09-15" });
    const e = await spur("zuordnung_periode_bearbeitet");
    form(e, "zuordnung_periode_bearbeitet", offen.id);
    expect(e.vorher, "la periode etait OUVERTE avant l'edition").toContain("laufend");
    expect(e.nachher, "la nouvelle borne manque").toContain("2026-09-15");
    expect(e.details.beendet, "l'edition a ferme la periode courante").toBe(true);
  });
});

describe("SPUR · fuhrpark — l'argent (Q7 : le montant part avec la decision)", () => {
  it("⑥ ereignisSpeichern : un Unfall ecrit son cout en euro, et sa revision garde l'ancien", async () => {
    const ev = await fuhrparkRepository.ereignisSpeichern({ fahrzeugId: "F1", typ: "unfall",
      datum: "2026-08-14", beschreibung: "P-Bank-Unfall A9", kosten: 1200 });
    const a = await spur("fahrzeug_ereignis_angelegt");
    form(a, "fahrzeug_ereignis_angelegt", ev.id);
    expect(a.details.kosten, "Q7 : le montant, en euro()").toBe("1.200,00 €");
    expect(a.nachher).toContain("unfall");

    await fuhrparkRepository.ereignisSpeichern({ id: ev.id, fahrzeugId: "F1", typ: "unfall",
      datum: "2026-08-14", beschreibung: "P-Bank-Unfall A9", kosten: 2400 });
    const chg = await spur("fahrzeug_ereignis_geaendert");
    form(chg, "fahrzeug_ereignis_geaendert", ev.id);
    // Reviser un cout apres coup sans laisser l'ancien, c'est le faire disparaitre.
    expect(chg.vorher, "le montant d'avant manque").toContain("1.200,00 €");
    expect(chg.nachher).toContain("2.400,00 €");
  });

  it("⑦ kfzKostenSpeichern : la SAISIE d'une position se lit, comme sa suppression (A10)", async () => {
    const k = await fuhrparkRepository.kfzKostenSpeichern({ art: "reparatur", fahrzeugId: "F1",
      bezeichnung: "P-Bank-Getriebe", betrag: 340.5, datum: "2026-08-20" });
    const e = await spur("kfz_kosten_erfasst");
    form(e, "kfz_kosten_erfasst", k.id);
    expect(e.details.betrag, "Q7 : le montant, en euro()").toBe("340,50 €");
    expect(e.details.art).toBe("reparatur");
    // Ce ledger remonte au Statistiker et a la Verwaltung : une ligne dont
    // l'arrivee n'existe nulle part rend son depart illisible.
    expect(e.vorher, "une saisie neuve n'a pas d'etat d'avant").toBeNull();
  });

  it("⑧ versicherungSpeichern : la police et sa prime s'inscrivent avec le vehicule couvert", async () => {
    const v = await fuhrparkRepository.versicherungSpeichern({ fahrzeugId: "F1",
      versicherungsnummer: "P-BANK-POL-77", beitrag: 512.4, von: "2026-01-01", bis: "2026-12-31" });
    const e = await spur("versicherung_angelegt");
    form(e, "versicherung_angelegt", v.id);
    expect(e.details.beitrag, "Q7 : la prime, en euro()").toBe("512,40 €");
    expect(e.details.versicherungsnummer).toBe("P-BANK-POL-77");
    expect(e.details.fahrzeugId, "quelle voiture est couverte").toBe("F1");
  });
});

describe("SPUR · fuhrpark — le postfach, les demandes, les cles et les pannes", () => {
  it("⑨ fahrzeugDokumentAnlegen : le DEPOT d'une piece se lit, avec l'id du fichier", async () => {
    const d = await fuhrparkRepository.fahrzeugDokumentAnlegen({ fahrzeugId: "F1", art: "tuev",
      titel: "P-Bank-TUEV-Bericht", dateiId: "f-77", dateiName: "tuev.pdf", wer: "le propriétaire" });
    const e = await spur("fahrzeug_dokument_angelegt");
    form(e, "fahrzeug_dokument_angelegt", d.id);
    expect(e.nachher).toBe("P-Bank-TUEV-Bericht");
    expect(e.dateien, "le justificatif attache — cahier §1").toEqual(["f-77"]);
  });

  it("⑩ fahrzeugAnfrageStellen : la demande porte son MOTIF, obligatoire donc journalise", async () => {
    const a = await fuhrparkRepository.fahrzeugAnfrageStellen({ maId: "M1",
      maName: "P-Bank-Dorian", grund: "P-Bank-Grund: Baustelle Nord ohne Anbindung" });
    const e = await spur("fahrzeug_anfrage_gestellt");
    form(e, "fahrzeug_anfrage_gestellt", a.id);
    expect(e.nachher).toBe("offen");
    expect(e.grund, "le motif obligatoire n'a pas suivi").toContain("Baustelle Nord");
  });

  it("⑪ fahrzeugAnfrageErledigen : clore la demande de quelqu'un est une decision, avant→apres", async () => {
    const a = await fuhrparkRepository.fahrzeugAnfrageStellen({ maId: "M1",
      maName: "P-Bank-Dorian", grund: "P-Bank-Grund: Baustelle Nord" });
    await fuhrparkRepository.fahrzeugAnfrageErledigen({ id: a.id, antwort: "P-Bank-Antwort: B-JS-1 ab Montag" });
    const e = await spur("fahrzeug_anfrage_erledigt");
    form(e, "fahrzeug_anfrage_erledigt", a.id);
    expect(e.vorher).toBe("offen");
    expect(e.nachher).toBe("erledigt");
    expect(e.details.antwort, "la reponse notifiee au MA doit se relire ici").toContain("ab Montag");
  });

  it("⑫ protokollAnlegen : la remise des cles SIGNEE deplace une responsabilite — elle se trace", async () => {
    const p = await fuhrparkRepository.protokollAnlegen({ fahrzeugId: "F1", maId: "M1",
      maName: "P-Bank-Dorian", art: "uebernahme", km: 41200, tank: "voll",
      zustand: "P-Bank-Zustand: sauber", bedingungenOk: true, schaedenUebernahme: true,
      unterschriftId: "sig-1", selbstAbholung: true, wer: "P-Bank-Dorian" });
    const e = await spur("fahrzeug_uebernommen");
    form(e, "fahrzeug_uebernommen", p.id);
    expect(e.nachher, "le nouveau responsable du vehicule").toBe("M1");
    expect(e.details.km).toBe(41200);
    // Le flux QR se fait SANS le Fuhrpark-Manager : sans cette marque, un
    // vehicule change de main sans temoin.
    expect(e.details.selbstAbholung).toBe(true);
    expect(e.dateien, "la signature du telephone est le justificatif").toEqual(["sig-1"]);
  });

  it("⑫bis la Rueckgabe se trace aussi, et rend le vehicule a personne", async () => {
    const p = await fuhrparkRepository.protokollAnlegen({ fahrzeugId: "F2", maId: "M2",
      maName: "P-Bank-Timon", art: "rueckgabe", km: 88000, zustand: "P-Bank-Zustand: ok",
      unterschriftId: "sig-2", wer: "P-Bank-Timon" });
    const e = await spur("fahrzeug_zurueckgegeben");
    form(e, "fahrzeug_zurueckgegeben", p.id);
    expect(e.vorher, "le vehicule etait chez M2").toBe("M2");
    expect(e.nachher, "apres une Rueckgabe, personne n'a la voiture").toBeNull();
  });

  it("⑬ panneMelden : le premier pas du cycle nomme QUI a signale QUOI", async () => {
    const p = await fuhrparkRepository.panneMelden({ fahrzeugId: "F1", maId: "M1",
      maName: "P-Bank-Dorian", beschreibung: "P-Bank-Panne: Getriebe", fotoId: "foto-9" });
    const e = await spur("panne_gemeldet");
    form(e, "panne_gemeldet", p.id);
    expect(e.nachher).toBe("gemeldet");
    expect(e.details.meldungVon).toBe("P-Bank-Dorian");
    expect(e.details.kennzeichen).toBe("B-JS-1");
    expect(e.dateien).toEqual(["foto-9"]);
  });

  it("⑭ panneStatusSetzen : l'estimation et la remontee a la Leitung portent leur montant (Q7)", async () => {
    const p = await fuhrparkRepository.panneMelden({ fahrzeugId: "F1", maId: "M1",
      maName: "P-Bank-Dorian", beschreibung: "P-Bank-Panne: Getriebe" });
    await fuhrparkRepository.panneStatusSetzen(p.id, { panneStatus: "geschaetzt", kosten: 1850 });
    const e = await spur("panne_status_gesetzt");
    form(e, "panne_status_gesetzt", p.id);
    expect(e.vorher, "l'etape d'ou l'on vient").toContain("gemeldet");
    expect(e.nachher).toContain("geschaetzt");
    expect(e.details.kosten, "Q7 : l'estimation qui partira a la direction").toBe("1.850,00 €");
    // Une panne SANS chiffrage n'est pas une panne a zero euro (n°34) :
    // le journal ne doit pas inventer « 0,00 € » la ou rien n'etait saisi.
    expect(e.details.kostenVorher, "un cout absent reste absent").toBeNull();
  });

  it("⑮ aucune de ces actions n'ecrit sa ligne DEUX fois", async () => {
    const k = await fuhrparkRepository.kfzKostenSpeichern({ art: "leasing", fahrzeugId: "F1",
      betrag: 200, datum: "2026-09-01" });
    await fuhrparkRepository.kfzKostenLoeschen({ id: k.id, grund: "Banc: geprüfte Löschung" });
    const log = await verlaufListe("fuhrpark");
    for (const aktion of ["kfz_kosten_erfasst", "kfz_kosten_geloescht"])
      expect(log.filter((e) => e.aktion === aktion && e.ref === k.id).length,
        `${aktion} ecrite deux fois`).toBe(1);
  });
});

// 04.11.2026 · AUD-D17-301 (Business-Audit, lot C) — `euro()` écrit désormais le format
// allemand avec point de milliers (« 1.234,56 € », lib/format.js) : les montants attendus de
// quatre chiffres et plus de ce banc sont réécrits sous cette forme ; la garde (virgule
// décimale, deux décimales, même arrondi) reste entière.
