// ============================================================
//  03.09.2026 · REJEU (« nicht-tests-a »), SECONDE MOITIÉ — VERWALTUNG.
//
//  POURQUOI CE SECOND BANC. Le cas « verwaltung — 5 écritures muettes, dette
//  DÉJÀ nommée au 15.08 » nomme cinq gestes ET en déclare neuf autres
//  « réparés pendant ma passe » (urlaubSpeichern, urlaubVerbuchen,
//  urlaubStornieren, dokumentTypSpeichern, les psaArtikel* / psaBestellung*).
//  Or la liste BEKANNT du banc n°158 les TIENT TOUS ENCORE : « réparé »
//  déclaré et « autorisé à se taire » écrit se contredisent, et rien ne les
//  départageait. Le premier banc de rejeu a joué einsatzFreigabeAnfordern
//  (défaut réparé), funktionenSetzen, psaBestellungLoeschen et
//  standardTypenSicherstellen. Ce banc joue le RESTE — dont
//  `medizinischOeffnen`, le seul de la liste qui touche à l'article 9 RGPD.
//
//  VERDICT MESURÉ : SAIN pour les dix. Chacun écrit sa ligne au journal
//  universel par le helper maison `spure`, que le détecteur de TEXTE de la
//  clause ⑦ ne suit pas — d'où la dette apparente.
//
//  CAS PARTICULIER, mesuré et non déclaré : la ligne de `medizinischOeffnen`
//  dit QUI a ouvert, QUAND et SUR QUI — et surtout PAS quoi. Le banc vérifie
//  les deux moitiés : la trace existe, et elle ne recrache pas le contenu
//  médical dans un journal que toute la maison relit (Art. 9 DSGVO).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { verwaltungRepository } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

async function gespielt(fn) {
  const vor = (await verlaufListe()).length;
  const res = await fn();
  const nach = await verlaufListe();
  return { res, neu: nach.slice(0, nach.length - vor) };
}

function ligneGeprueft(neu, name) {
  expect(neu.length, `verwaltung.${name} a écrit sans rien dire`).toBeGreaterThan(0);
  expect(neu[0].domaene, `verwaltung.${name} : ligne hors domaine`).toBe("verwaltung");
  expect(neu[0].ts, `verwaltung.${name} : ligne sans horodatage`).toMatch(/^\d{4}-\d{2}-\d{2}T/);
}

describe("REJEU n°158 · verwaltung — le CONGÉ : poser le compte, décompter, annuler", () => {
  it("urlaubSpeichern : ajuster à la main le droit à congé s'écrit", async () => {
    ligneGeprueft((await gespielt(() => verwaltungRepository.urlaubSpeichern(
      "ma-1", { anspruch: 30, uebertrag: 5, genommen: 0 }, "le propriétaire"))).neu, "urlaubSpeichern");
  });

  it("urlaubVerbuchen : décompter un congé approuvé s'écrit, avec ses jours", async () => {
    await verwaltungRepository.urlaubSpeichern("ma-2", { anspruch: 30, uebertrag: 0, genommen: 0 }, "le propriétaire");
    const { res, neu } = await gespielt(() => verwaltungRepository.urlaubVerbuchen(
      { maId: "ma-2", antragId: "a-1", von: "2026-09-14", bis: "2026-09-18", akteur: "le propriétaire" }));
    expect(res.tage, "aucun jour décompté — le banc ne mesurerait rien").toBeGreaterThan(0);
    ligneGeprueft(neu, "urlaubVerbuchen");
    expect(JSON.stringify(neu[0]), "le décompte ne dit pas combien de jours")
      .toContain(String(res.tage));
  });

  it("urlaubStornieren : rendre les jours d'un congé annulé s'écrit", async () => {
    await verwaltungRepository.urlaubSpeichern("ma-3", { anspruch: 30, uebertrag: 0, genommen: 0 }, "le propriétaire");
    await verwaltungRepository.urlaubVerbuchen(
      { maId: "ma-3", antragId: "a-2", von: "2026-10-05", bis: "2026-10-07", akteur: "le propriétaire" });
    ligneGeprueft((await gespielt(() => verwaltungRepository.urlaubStornieren(
      { maId: "ma-3", antragId: "a-2", akteur: "le propriétaire", grund: "Banc: geprüfte Löschung" }))).neu, "urlaubStornieren");
  });
});

describe("REJEU n°158 · verwaltung — le CATALOGUE et la PSA", () => {
  it("dokumentTypSpeichern : créer un type de document (et donc une obligation) s'écrit", async () => {
    ligneGeprueft((await gespielt(() => verwaltungRepository.dokumentTypSpeichern(
      { name: "Rest-Führungszeugnis", kategorie: "pruefung", pflicht: true }))).neu,
    "dokumentTypSpeichern");
  });

  it("psaArtikelSpeichern / psaArtikelLoeschen : l'article PSA posé puis retiré s'écrivent", async () => {
    const a = await gespielt(() => verwaltungRepository.psaArtikelSpeichern(
      { name: "Rest-Sicherheitsschuh", groesse: "44", einheit: "Paar", bestand: 12, mindest: 2 }));
    ligneGeprueft(a.neu, "psaArtikelSpeichern");
    expect(a.neu[0].nachher, "l'article ne se nomme pas dans sa ligne").toBe("Rest-Sicherheitsschuh");
    ligneGeprueft((await gespielt(() => verwaltungRepository.psaArtikelLoeschen(a.res.id, { grund: "Banc: geprüfte Löschung" }))).neu,
      "psaArtikelLoeschen");
  });

  it("psaBestellungSpeichern / psaBestellungLiefern : commander et livrer s'écrivent", async () => {
    const art = await verwaltungRepository.psaArtikelSpeichern(
      { name: "Rest-Helm", groesse: "M", einheit: "Stück", bestand: 5, mindest: 1 });
    const b = await gespielt(() => verwaltungRepository.psaBestellungSpeichern(
      { maId: "ma-4", maName: "Anna", artikelId: art.id, artikelName: art.name,
        groesse: "M", menge: 1 }));
    ligneGeprueft(b.neu, "psaBestellungSpeichern");
    // La livraison déplace du stock ET crée un coût : c'est une décision (n°419).
    ligneGeprueft((await gespielt(() => verwaltungRepository.psaBestellungLiefern(b.res.id))).neu,
      "psaBestellungLiefern");
  });
});

describe("REJEU n°158 · verwaltung — l'ACCÈS MÉDICAL (Art. 9 DSGVO)", () => {
  /** Un document médical réel, posé par les portes du dépôt. */
  async function medizinischesDokument() {
    const typ = await verwaltungRepository.dokumentTypSpeichern(
      { name: "Rest-Betriebsarzt", kategorie: "medizinisch", pflicht: false });
    const dok = await verwaltungRepository.dokumentSpeichern(
      { mitarbeiterId: "ma-5", typId: typ.id, ausgestelltAm: "2026-01-10",
        gueltigBis: "2027-01-10", dateiId: "med-1", dateiName: "attest.pdf" });
    return { typ, dok };
  }

  it("medizinischOeffnen : l'ouverture s'écrit — QUI, QUAND, SUR QUI", async () => {
    const { dok } = await medizinischesDokument();
    const { neu } = await gespielt(() => verwaltungRepository.medizinischOeffnen(
      { dokumentId: dok.id, akteur: "le propriétaire" }));
    ligneGeprueft(neu, "medizinischOeffnen");
    expect(JSON.stringify(neu[0]), "la ligne ne dit pas SUR QUI l'accès a eu lieu")
      .toContain("ma-5");
  });

  it("…et elle ne recrache PAS le contenu médical dans le journal de la maison", async () => {
    const { dok } = await medizinischesDokument();
    const { neu } = await gespielt(() => verwaltungRepository.medizinischOeffnen(
      { dokumentId: dok.id, akteur: "le propriétaire" }));
    const texte = JSON.stringify(neu[0]);
    expect(texte, "le nom du fichier médical est parti au journal universel")
      .not.toContain("attest.pdf");
    expect(texte, "le nom du type médical est parti au journal universel")
      .not.toContain("Rest-Betriebsarzt");
  });

  it("un document NON médical ne passe pas par cette porte — ni accès, ni ligne", async () => {
    const typ = await verwaltungRepository.dokumentTypSpeichern(
      { name: "Rest-Vertrag", kategorie: "vertrag", pflicht: false });
    const dok = await verwaltungRepository.dokumentSpeichern(
      { mitarbeiterId: "ma-6", typId: typ.id, ausgestelltAm: "2026-01-10",
        dateiId: "v-1", dateiName: "vertrag.pdf" });
    const vor = (await verlaufListe()).length;
    await expect(verwaltungRepository.medizinischOeffnen(
      { dokumentId: dok.id, akteur: "le propriétaire" })).rejects.toThrow();
    expect((await verlaufListe()).length, "un refus a laissé une ligne").toBe(vor);
  });
});
