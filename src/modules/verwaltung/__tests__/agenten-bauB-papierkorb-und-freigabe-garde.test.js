// ============================================================
//  04.09.2026, ronde ABC — BANC DE CONSTRUCTION · « LES TROIS DERNIERS
//  `filter` SECS DE LA VERWALTUNG, ET LA DÉCISION QUI N'AVAIT NI RÔLE NI
//  MOIS » (liste B du 04.09, bloc « Gardes et cohérence »).
//
//  CE QUI ÉTAIT MESURÉ, aux quatre endroits :
//   · `einsatzFreigabeEntscheiden` — la porte qui sort un homme de ses
//     Schichten (donc qui décide de jours payés) n'avait NI garde de rôle NI
//     verrou de mois ; seule sa porte de RETOUR les portait.
//   · `dokumentTypLoeschen` — `filter` sec sur la RÈGLE qui bloque un homme
//     pour toutes ses fonctions (n°75). Recréé « à l'identique », le type a un
//     id neuf : les documents déjà saisis ne le retrouvent pas.
//   · `psaArtikelLoeschen` — `filter` sec sur du stock payé et son seuil.
//   · `psaBestellungLoeschen` — `filter` sec sur une pièce comptable
//     (fournisseur, montant, date) et sur la Kostenposition déjà répartie.
//
//  LA RÈGLE DU 04.09, jouée ici : corbeille + motif + Verlauf avant/après +
//  cloche + rôle habilité + verrou du mois clos. Rien n'est lu dans le TEXTE
//  des sources : on joue les portes sur le magasin en mémoire, puis on
//  demande au magasin ce qu'il porte.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { verwaltungRepository, VERWALTUNG_KEY, VERWALTUNG_RUECKWEG_ROLLEN } from "../repository.js";
import { ABSCHLUSS_KEY } from "../../abschluss/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { notificationsRepository } from "../../notifications/repository.js";
import RueckwegKnopf from "../components/RueckwegKnopf.jsx";

const OHNE_RECHT = ["lohn", "material", "statistiker", "kraftstoff", "einsatzleiter", "teamleiter", ""];

const lesen = () => verwaltungRepository.uebersicht();

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setActiveLang("de");
});

// ------------------------------------------------------------
//  ① LA DÉCISION D'EINSATZ-FREIGABE : LE RÔLE ET LE MOIS
// ------------------------------------------------------------
describe("einsatzFreigabeEntscheiden — la porte qui tranche porte enfin les deux gardes", () => {
  const ANTRAG = "antr-abc-1";
  const anfordern = (von = "2026-06-01") => verwaltungRepository.einsatzFreigabeAnfordern({
    antragId: ANTRAG, maId: "ma-abc", maName: "Piotr Zielinski", von, bis: von,
    schichten: [{ baustelle: "BS-Nord", datum: von, bestaetigt: true }],
  });

  it("un rôle NOMMÉ et sans droit est refusé — et le magasin ne bouge pas d'un octet", async () => {
    await anfordern();
    const avant = JSON.stringify(MEM[VERWALTUNG_KEY]);
    for (const drole of OHNE_RECHT.filter(Boolean).filter((r) => r !== "einsatzleiter")) {
      await expect(verwaltungRepository.einsatzFreigabeEntscheiden({
        antragId: ANTRAG, status: "freigegeben", akteur: "X", drole,
      }), `« ${drole} » ne décide pas de l'Einsatz`).rejects.toThrow(/Berechtigung/);
    }
    expect(JSON.stringify(MEM[VERWALTUNG_KEY]),
      "un refus n'écrit rien — pas même une trace de tentative").toBe(avant);
  });

  it("l'Einsatzleitung tranche, et le Verlauf garde SON rôle", async () => {
    await anfordern();
    const neu = await verwaltungRepository.einsatzFreigabeEntscheiden({
      antragId: ANTRAG, status: "freigegeben", akteur: "Ott", drole: "einsatzleiter" });
    expect(neu.status).toBe("freigegeben");
    const l = (await verlaufListe("verwaltung"))
      .find((e) => e.aktion === "einsatz_freigabe_freigegeben");
    expect(l, "n°158 : aucune écriture muette").toBeTruthy();
    expect(l.details.rolle).toBe("einsatzleiter");
  });

  it("un mois CLOS refuse la décision — c'est le mois du congé, pas celui du clic", async () => {
    await anfordern("2026-06-15");
    MEM[ABSCHLUSS_KEY] = { "2026-06": { monat: "2026-06", status: "geschlossen" } };
    const avant = JSON.stringify(MEM[VERWALTUNG_KEY]);
    await expect(verwaltungRepository.einsatzFreigabeEntscheiden({
      antragId: ANTRAG, status: "freigegeben", akteur: "Ott", drole: "einsatzleiter",
    })).rejects.toThrow(/abgeschlossen/);
    expect(JSON.stringify(MEM[VERWALTUNG_KEY])).toBe(avant);
  });

  it("un magasin d'Abschluss illisible ne se transforme PAS en refus", async () => {
    await anfordern("2026-06-15");
    MEM[ABSCHLUSS_KEY] = "kaputt";
    const neu = await verwaltungRepository.einsatzFreigabeEntscheiden({
      antragId: ANTRAG, status: "freigegeben", akteur: "Ott", drole: "einsatzleiter" });
    expect(neu.status, "l'absence de donnée n'est pas une preuve de faute").toBe("freigegeben");
  });

  it("un appelant qui ne NOMME pas de rôle n'est pas refusé par un silence", async () => {
    await anfordern();
    const neu = await verwaltungRepository.einsatzFreigabeEntscheiden({
      antragId: ANTRAG, status: "abgelehnt", grund: "hält nicht", akteur: "Ott" });
    expect(neu.status).toBe("abgelehnt");
  });
});

// ------------------------------------------------------------
//  ② LE DOKUMENTTYP — LA RÈGLE QUI BLOQUE NE S'ÉVAPORE PLUS
// ------------------------------------------------------------
describe("dokumentTypLoeschen → corbeille, et le retour", () => {
  const typAnlegen = () => verwaltungRepository.dokumentTypSpeichern({
    name: "Führerschein C", kategorie: "schein", pflicht: true, akteur: "Verwaltung" });

  it("la suppression déménage la pièce au lieu de la détruire, motif à l'appui", async () => {
    const t = await typAnlegen();
    await verwaltungRepository.dokumentTypLoeschen(t.id, "Verwaltung", "doppelt angelegt", "Banc: geprüfte Löschung");
    const S = await lesen();
    expect(S.dokumentTypen.some((x) => x.id === t.id), "hors de la liste que lisent les règles").toBe(false);
    const korb = S.dokumentTypenPapierkorb.find((x) => x.id === t.id);
    expect(korb, "dans la corbeille, avec sa Pflicht et son id").toBeTruthy();
    expect(korb.pflicht).toBe(true);
    expect(korb.geloeschtGrund).toBe("doppelt angelegt");
    expect(korb.deletedAt).toBeTruthy();
  });

  it("un rôle sans droit ne ramène rien, et un retour sans motif est refusé", async () => {
    const t = await typAnlegen();
    await verwaltungRepository.dokumentTypLoeschen(t.id, "Verwaltung", "Irrtum", "Banc: geprüfte Löschung");
    for (const drole of OHNE_RECHT) {
      await expect(verwaltungRepository.dokumentTypWiederherstellen({
        id: t.id, grund: "zurück", akteur: "X", drole }),
      `« ${drole || "(muet)"} »`).rejects.toThrow(/Berechtigung/);
    }
    await expect(verwaltungRepository.dokumentTypWiederherstellen({
      id: t.id, grund: "   ", akteur: "Verwaltung", drole: "verwaltung" })).rejects.toThrow(/Grund/);
    expect((await lesen()).dokumentTypen.some((x) => x.id === t.id)).toBe(false);
  });

  it("le retour rend le type AVEC SON ID — les documents déjà saisis le retrouvent", async () => {
    const t = await typAnlegen();
    await verwaltungRepository.dokumentTypLoeschen(t.id, "Verwaltung", "Irrtum", "Banc: geprüfte Löschung");
    const neu = await verwaltungRepository.dokumentTypWiederherstellen({
      id: t.id, grund: "war ein Fehlklick", akteur: "Anna", drole: "verwaltung" });
    expect(neu.id).toBe(t.id);
    expect(neu.pflicht, "la règle qui bloque reprend son effet").toBe(true);
    const S = await lesen();
    expect(S.dokumentTypen.some((x) => x.id === t.id)).toBe(true);
    expect(S.dokumentTypenPapierkorb.some((x) => x.id === t.id), "la corbeille est vidée de cette pièce").toBe(false);
    // ③ la ligne de Verlauf, relue
    const l = (await verlaufListe("verwaltung"))
      .find((e) => e.aktion === "dokumenttyp_wiederhergestellt");
    expect(l).toBeTruthy();
    expect(l.grund).toBe("war ein Fehlklick");
    expect(l.vorher).toBe("gelöscht");
    expect(l.nachher).toBe("Führerschein C");
    expect(l.details.rolle).toBe("verwaltung");
    // ④ la cloche, relue
    const glocken = await notificationsRepository.list({ art: "dispo", drole: "verwaltung" });
    expect(glocken.some((g) => g.typ === "dokumenttyp_wiederhergestellt")).toBe(true);
  });

  it("deux fois le même retour : le second dit non plutôt que de doubler la pièce", async () => {
    const t = await typAnlegen();
    await verwaltungRepository.dokumentTypLoeschen(t.id, "Verwaltung", "Irrtum", "Banc: geprüfte Löschung");
    await verwaltungRepository.dokumentTypWiederherstellen({
      id: t.id, grund: "zurück", akteur: "Anna", drole: "verwaltung" });
    await expect(verwaltungRepository.dokumentTypWiederherstellen({
      id: t.id, grund: "nochmal", akteur: "Anna", drole: "verwaltung" })).rejects.toThrow();
    expect((await lesen()).dokumentTypen.filter((x) => x.id === t.id).length).toBe(1);
  });

  it("la corbeille permet la suppression définitive du type, avec droit et motif", async () => {
    const t = await typAnlegen();
    await verwaltungRepository.dokumentTypLoeschen(t.id, "Verwaltung", "doppelt", "Banc: geprüfte Löschung");
    await expect(verwaltungRepository.dokumentTypEndgueltigLoeschen({
      id: t.id, grund: "wirklich weg", akteur: "X", drole: "lohn",
    })).rejects.toThrow(/Berechtigung/);
    await expect(verwaltungRepository.dokumentTypEndgueltigLoeschen({
      id: t.id, grund: " ", akteur: "Anna", drole: "verwaltung",
    })).rejects.toThrow(/Grund/);
    await expect(verwaltungRepository.dokumentTypEndgueltigLoeschen({
      id: t.id, grund: "nicht mehr benötigt", akteur: "Anna", drole: "verwaltung",
    })).resolves.toEqual({ id: t.id, endgueltig: true });
    const S = await lesen();
    expect(S.dokumentTypenPapierkorb.some((x) => x.id === t.id)).toBe(false);
    const spur = (await verlaufListe("verwaltung"))
      .find((e) => e.aktion === "dokumenttyp_endgueltig_geloescht");
    expect(spur && spur.grund).toBe("nicht mehr benötigt");
  });

  it("un type ne peut être purgé tant qu'un document, même archivé, le référence", async () => {
    const t = await typAnlegen();
    const d = await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: "ma-typ", typId: t.id, ablaufAm: "2028-01-01",
    });
    await verwaltungRepository.dokumentLoeschen(d.id, { grund: "Banc: geprüfte Löschung" });
    await verwaltungRepository.dokumentTypLoeschen(t.id, "Verwaltung", "aufräumen", "Banc: geprüfte Löschung");
    await expect(verwaltungRepository.dokumentTypEndgueltigLoeschen({
      id: t.id, grund: "aufräumen", akteur: "Anna", drole: "verwaltung",
    })).rejects.toThrow(/erst endgültig löschen/);
    expect((await lesen()).dokumentTypenPapierkorb.some((x) => x.id === t.id)).toBe(true);
  });
});

// ------------------------------------------------------------
//  ③ LE PSA-ARTIKEL — LE STOCK NE S'ÉVAPORE PLUS
// ------------------------------------------------------------
describe("psaArtikelLoeschen → corbeille, et le retour du stock", () => {
  const artAnlegen = () => verwaltungRepository.psaArtikelSpeichern({
    name: "Schutzhandschuhe", groesse: "10", einheit: "Paar", bestand: 12, mindest: 5 });

  it("l'article part à la corbeille avec son bestand et son mindest", async () => {
    const a = await artAnlegen();
    await verwaltungRepository.psaArtikelLoeschen(a.id, { grund: "Modell abgekündigt", akteur: "Anna" });
    const S = await lesen();
    expect(S.psaArtikel.some((x) => x.id === a.id)).toBe(false);
    const korb = S.psaArtikelPapierkorb.find((x) => x.id === a.id);
    expect(korb.bestand).toBe(12);
    expect(korb.mindest).toBe(5);
    expect(korb.geloeschtGrund).toBe("Modell abgekündigt");
  });

  it("le retour rend l'article, sa quantité et sa ligne de Verlauf", async () => {
    const a = await artAnlegen();
    await verwaltungRepository.psaArtikelLoeschen(a.id, { grund: "Irrtum", akteur: "Anna" });
    for (const drole of OHNE_RECHT) {
      await expect(verwaltungRepository.psaArtikelWiederherstellen({
        id: a.id, grund: "zurück", akteur: "X", drole })).rejects.toThrow(/Berechtigung/);
    }
    const neu = await verwaltungRepository.psaArtikelWiederherstellen({
      id: a.id, grund: "Fehlklick", akteur: "Anna", drole: "chefin" });
    expect(neu.id).toBe(a.id);
    expect(+neu.bestand).toBe(12);
    const l = (await verlaufListe("verwaltung"))
      .find((e) => e.aktion === "psa_artikel_wiederhergestellt");
    expect(l.grund).toBe("Fehlklick");
    expect(l.details.bestand).toBe(12);
  });
});

// ------------------------------------------------------------
//  ④ LA PSA-BESTELLUNG — LA PIÈCE COMPTABLE, SON STOCK ET SON COÛT
// ------------------------------------------------------------
describe("psaBestellungLoeschen → corbeille : le montant, le stock et la Kostenposition reviennent ensemble", () => {
  async function gelieferteBestellung(datum = "2026-06-10") {
    const a = await verwaltungRepository.psaArtikelSpeichern({
      name: "Sicherheitsschuhe", groesse: "43", bestand: 2, mindest: 1 });
    const b = await verwaltungRepository.psaBestellungSpeichern({
      artikelId: a.id, artikelName: "Sicherheitsschuhe", menge: 10,
      lieferant: "Engelbert Strauss", betrag: 890.5, datum, status: "bestellt" });
    await verwaltungRepository.psaBestellungLiefern(b.id);
    return { a, b };
  }

  it("la suppression défait les deux gestes de la livraison ET garde tout en corbeille", async () => {
    const { a, b } = await gelieferteBestellung();
    expect((await lesen()).psaArtikel.find((x) => x.id === a.id).bestand).toBe(12);
    await verwaltungRepository.psaBestellungLoeschen(b.id, { grund: "nie geliefert", akteur: "Anna" });
    const S = await lesen();
    expect(S.psaBestellungen.some((x) => x.id === b.id)).toBe(false);
    expect(S.psaArtikel.find((x) => x.id === a.id).bestand, "le stock revient à l'avant-livraison").toBe(2);
    expect(S.kostenPositionen.some((k) => k.quelleId === b.id), "le coût quitte la statistique").toBe(false);
    const korb = S.psaBestellungenPapierkorb.find((x) => x.id === b.id);
    expect(korb.betrag).toBe(890.5);
    expect(korb.lieferant).toBe("Engelbert Strauss");
    expect(korb.bestandZurueckgenommen).toBe(10);
    expect(korb.kostenVorher, "la Kostenposition retirée est gardée, pas devinée").toBeTruthy();
    expect(korb.kostenVorher.betrag).toBe(890.5);
  });

  it("le retour remet EXACTEMENT les deux gestes, avec sa trace et sa cloche", async () => {
    const { a, b } = await gelieferteBestellung();
    await verwaltungRepository.psaBestellungLoeschen(b.id, { grund: "Irrtum", akteur: "Anna" });
    const neu = await verwaltungRepository.psaBestellungWiederherstellen({
      id: b.id, grund: "Ware war doch da", akteur: "Anna", drole: "verwaltung" });
    expect(neu.id).toBe(b.id);
    expect(neu.status).toBe("geliefert");
    const S = await lesen();
    expect(S.psaArtikel.find((x) => x.id === a.id).bestand).toBe(12);
    expect(S.kostenPositionen.some((k) => k.quelleId === b.id), "le coût revient dans la statistique").toBe(true);
    expect(S.psaBestellungenPapierkorb.some((x) => x.id === b.id)).toBe(false);
    const l = (await verlaufListe("verwaltung"))
      .find((e) => e.aktion === "psa_bestellung_wiederhergestellt");
    expect(l.grund).toBe("Ware war doch da");
    expect(l.details.bestandZurueck).toBe(10);
    const glocken = await notificationsRepository.list({ art: "dispo", drole: "verwaltung" });
    expect(glocken.some((g) => g.typ === "psa_bestellung_wiederhergestellt")).toBe(true);
  });

  it("⑤ un mois CLOS refuse le retour — remettre un coût dans un mois arrêté changerait une rentabilité signée", async () => {
    const { b } = await gelieferteBestellung("2026-06-10");
    await verwaltungRepository.psaBestellungLoeschen(b.id, { grund: "Irrtum", akteur: "Anna" });
    MEM[ABSCHLUSS_KEY] = { "2026-06": { monat: "2026-06", status: "geschlossen" } };
    const avant = JSON.stringify(MEM[VERWALTUNG_KEY]);
    await expect(verwaltungRepository.psaBestellungWiederherstellen({
      id: b.id, grund: "doch da", akteur: "Anna", drole: "verwaltung" })).rejects.toThrow(/abgeschlossen/);
    expect(JSON.stringify(MEM[VERWALTUNG_KEY])).toBe(avant);
  });
});

// ------------------------------------------------------------
//  ⑥ LE COMPOSANT RENDU — le bouton existe pour le rôle, PAS pour les autres
// ------------------------------------------------------------
describe("le bouton de retour au rendu — il ne se grise pas, il n'est pas là", () => {
  const rendre = (props) => renderToStaticMarkup(createElement(RueckwegKnopf, props));

  for (const drole of VERWALTUNG_RUECKWEG_ROLLEN) {
    it(`« ${drole} » voit le retour du Dokumenttyp`, () => {
      const html = rendre({ darf: true, label: "↩ Wiederherstellen",
        testId: "dokumenttyp-zurueck-t1", onGrund: () => {} });
      expect(html).toContain("dokumenttyp-zurueck-t1");
      expect(html).toContain("Wiederherstellen");
    });
  }

  for (const drole of OHNE_RECHT) {
    it(`« ${drole || "(muet)"} » ne voit RIEN — pas un bouton grisé qui invite au clic`, () => {
      const html = rendre({ darf: VERWALTUNG_RUECKWEG_ROLLEN.includes(drole),
        label: "↩ Wiederherstellen", testId: "psa-bestellung-zurueck-b1", onGrund: () => {} });
      expect(html).toBe("");
    });
  }
});
