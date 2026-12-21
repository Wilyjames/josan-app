// ============================================================
//  03.09.2026 · R07 · BATTERIE V10 — A13 : LA TRACE
//
//  Le dossier (III, A13) : « Qui a depose, qui a controle, qui a bascule
//  Pflicht (le n226 s'applique aux reglages de blocage) ; l'Absage porte
//  son Grund (n220). »
//
//  Garde n158 : toute ecriture de decision trace `logEreignis`. Ce banc
//  joue les gestes UN A UN par les portes reelles et relit le Verlauf du
//  domaine « verwaltung » : chaque geste a SA ligne, avec son acteur, son
//  avant, son apres et son motif. Le refus de controle sans motif (n220 :
//  l'Absage ne meurt jamais en silence) est joue des deux cotes — refuse
//  ET sans ecriture.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verlaufListe, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { verwaltungRepository } from "../repository.js";

const aktionen = async () => (await verlaufListe("verwaltung")).map((e) => e.aktion);
const letzte = async (aktion) => (await verlaufListe("verwaltung")).find((e) => e.aktion === aktion);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur("P-A13-Tester");
});

describe("R07 · A13 — chaque decision laisse SA ligne", () => {
  it("① le catalogue : cree, modifie, bascule Pflicht — trois lignes DIFFERENTES (n415)", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({
      name: "P-A13-Typ", kategorie: "schein", pflicht: false, akteur: "P-Verwaltung",
    });
    expect(await aktionen()).toContain("dokumenttyp_angelegt");

    await verwaltungRepository.dokumentTypSpeichern({ ...t, name: "P-A13-Typ-neu", akteur: "P-Verwaltung" });
    expect(await aktionen()).toContain("dokumenttyp_geaendert");

    await verwaltungRepository.dokumentTypPflichtUmschalten(t.id, "P-Chef");
    const spur = await letzte("dokumenttyp_pflicht_geaendert");
    expect(spur, "n226 : la bascule qui bloque TOUT LE MONDE se nomme a part").toBeTruthy();
    expect(spur.vorher).toBe("optional");
    expect(spur.nachher).toBe("Pflicht");
    expect(spur.akteur).toContain("P-Chef");
    expect(spur.details.pflicht).toBe(true);
  });

  it("② le document : QUI a depose (avec l'echeance), QUI a controle (avec le motif)", async () => {
    // DROITS-FUITES B2 tour 2 (⑥b) : l'échéance d'une pièce MÉDICALE ne va plus au journal (voir la fin de ce
    // cas) — la trace de l'échéance se vérifie sur une pièce ordinaire.
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A13-Fuehrerschein", kategorie: "schein", pflicht: true });
    const d = await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: "P-A13-ma", typId: t.id, ausgestelltAm: "2026-01-01", ablaufAm: "2026-12-31",
    });
    const erfasst = await letzte("dokument_erfasst");
    expect(erfasst, "n158 : la SAISIE porte l'Ablaufdatum, c'est elle qui bloque J-30/J-7").toBeTruthy();
    expect(erfasst.nachher).toBe("2026-12-31");
    expect(erfasst.details.mitarbeiterId).toBe("P-A13-ma");

    await verwaltungRepository.dokumentPruefen({ id: d.id, status: "geprueft", akteur: "P-Kontrolleur" });
    const gepr = await letzte("dokument_geprueft");
    expect(gepr.vorher, "l'avant est nomme : il n'etait pas controle").toBe("ungeprueft");
    expect(gepr.nachher).toBe("geprueft");
    expect(gepr.akteur).toContain("P-Kontrolleur");

    // Le renouvellement d'echeance change l'apres, et ne re-horodate PAS le controle.
    const vorher = (await verwaltungRepository.uebersicht()).maDokumente.find((x) => x.id === d.id).pruefung.am;
    await verwaltungRepository.dokumentSpeichern({ ...d, ablaufAm: "2027-12-31", pruefung: { status: "geprueft", wer: "P-Kontrolleur" } });
    const geaendert = await letzte("dokument_geaendert");
    expect(geaendert.vorher).toBe("2026-12-31");
    expect(geaendert.nachher).toBe("2027-12-31");
    const nachher = (await verwaltungRepository.uebersicht()).maDokumente.find((x) => x.id === d.id).pruefung.am;
    expect(nachher, "JOSAN-P1-025 : une date de controle ne bouge pas sans controle").toBe(vorher);

    const tm = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A13-Bahnarzt", kategorie: "medizinisch", pflicht: true });
    const medAblauf = new Date(Date.now() + 400 * 86400000).toISOString().slice(0, 10);   // M8 nuit 1121 : jamais le jour de l'horodatage de la trace (une date en dur rougissait ce jour-là)
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-A13-ma", typId: tm.id, ablaufAm: medAblauf });
    const med = await letzte("dokument_erfasst");
    expect(med.nachher, "une pièce médicale : « Nachweis erfasst », ni échéance ni type").toBe("Nachweis erfasst");
    expect(med.vorher).toBeNull();
    expect(med.details.mitarbeiterId).toBe("P-A13-ma");
    expect(JSON.stringify(med)).not.toContain(medAblauf);
    expect(JSON.stringify(med)).not.toContain(tm.id);
  });

  it("③ n220 — l'Absage ne meurt jamais en silence : « unklar » sans motif est REFUSE, et rien ne s'ecrit", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A13-Schein", kategorie: "schein" });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "P-A13-ma", typId: t.id, ablaufAm: "2027-01-01" });
    const vorZahl = (await verlaufListe("verwaltung")).length;

    await expect(verwaltungRepository.dokumentPruefen({ id: d.id, status: "unklar", akteur: "P-Kontrolleur" }))
      .rejects.toThrow(/Motiv fehlt/);
    await expect(verwaltungRepository.dokumentPruefen({ id: d.id, status: "ungueltig", akteur: "P-Kontrolleur", notiz: "   " }))
      .rejects.toThrow(/Motiv fehlt/);
    expect((await verlaufListe("verwaltung")).length, "un refus n'ecrit rien").toBe(vorZahl);

    await verwaltungRepository.dokumentPruefen({ id: d.id, status: "ungueltig", akteur: "P-Kontrolleur", notiz: "P-A13 Stempel fehlt" });
    const spur = await letzte("dokument_ungueltig");
    expect(spur.grund, "le Grund est Pflicht — et il est DANS la trace").toBe("P-A13 Stempel fehlt");
    expect(spur.nachher).toBe("ungueltig");
  });

  it("④ le volet PSA n'est plus muet (n419/K-0263) : article, Bestellung, livraison, suppression", async () => {
    const a = await verwaltungRepository.psaArtikelSpeichern({ name: "P-A13-Schuh", bestand: 0, mindest: 2 });
    const b = await verwaltungRepository.psaBestellungSpeichern({ artikelId: a.id, menge: 3, betrag: 150 });
    await verwaltungRepository.psaBestellungLiefern(b.id);
    await verwaltungRepository.psaBestellungLoeschen(b.id, { grund: "Banc: geprüfte Löschung" });
    await verwaltungRepository.psaArtikelLoeschen(a.id, { grund: "Banc: geprüfte Löschung" });
    const alle = await aktionen();
    for (const k of ["psa_artikel_angelegt", "psa_bestellung_angelegt", "psa_bestellung_geliefert",
      "psa_bestellung_geloescht", "psa_artikel_geloescht"])
      expect(alle, `K-0263 : « ${k} » etait muet`).toContain(k);
    const gel = await letzte("psa_bestellung_geliefert");
    expect(gel.details.betrag, "la livraison dit COMBIEN elle coute").toBe(150);
    expect(gel.details.kostenId, "et A QUELLE ligne de cout elle mene").toBeTruthy();
    const weg = await letzte("psa_bestellung_geloescht");
    expect(weg.details.bestandZurueck, "la suppression dit combien de marchandise elle reprend").toBe(3);
  });

  it("⑤ la Schulung et la suppression du type portent leur ligne, avec ce qui disparait", async () => {
    const s = await verwaltungRepository.schulungSpeichern({
      thema: "P-A13-Kurs", mitarbeiterId: "P-A13-ma", von: "2026-10-01", bis: "2026-10-02", kosten: 90,
    });
    const ang = await letzte("schulung_angelegt");
    expect(ang.details).toMatchObject({ thema: "P-A13-Kurs", von: "2026-10-01", bis: "2026-10-02", kosten: 90 });
    await verwaltungRepository.schulungLoeschen(s.id, { grund: "Banc: geprüfte Löschung" });
    const wegS = await letzte("schulung_geloescht");
    expect(wegS.vorher, "une suppression sans trace efface l'objet ET le fait qu'il ait existe").toBe("P-A13-Kurs");

    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A13-Weg", kategorie: "schein" });
    await verwaltungRepository.dokumentTypLoeschen(t.id, "P-Verwaltung", "Banc: geprüfte Löschung");
    const wegT = await letzte("dokumenttyp_geloescht");
    expect(wegT.vorher).toBe("P-A13-Weg");
    expect(wegT.nachher).toBeNull();
  });

  it("⑥ l'ouverture d'un document MEDICAL se trace — QUI, QUAND, SUR QUI, jamais QUOI (Art. 9 DSGVO)", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "P-A13-Attest", kategorie: "medizinisch" });
    const d = await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: "P-A13-ma", typId: t.id, ablaufAm: "2027-05-05", fname: "P-A13-attest-dr-x.pdf", notiz: "P-A13 diagnostic",
    });
    await verwaltungRepository.medizinischOeffnen({ dokumentId: d.id, akteur: "P-Verwaltung" });
    await verwaltungRepository.medizinischOeffnen({ dokumentId: d.id, akteur: "P-Verwaltung" });
    const eintraege = (await verlaufListe("verwaltung")).filter((e) => e.aktion === "medizinisch_geoeffnet");
    expect(eintraege, "deux ouvertures, deux lignes").toHaveLength(2);
    const txt = JSON.stringify(eintraege);
    expect(txt, "le nom de fichier ne fuit pas au Verlauf").not.toContain("attest-dr-x");
    expect(txt, "ni le nom du type medical").not.toContain("P-A13-Attest");
    expect(txt).toContain("P-A13-ma");
    expect(eintraege.map((e) => `${e.vorher}→${e.nachher}`).sort(), "le compteur d'acces distingue les deux")
      .toEqual(["0→1", "1→2"]);
    // Le journal DSGVO lui-meme vit dans la Personalakte.
    const u = await verwaltungRepository.uebersicht();
    expect(u.medizinischZugriffe).toHaveLength(2);
    expect(u.medizinischZugriffe[0].akteur).toBe("P-Verwaltung");
  });
});
