// RÉÉCRITURE DÉCLARÉE — décision propriétaire 11.11, AD-3 (suite d'AD-2, M2.zero-verwaltung) : UNE seule assertion réécrite, celle du cas ⑤ « mois clos » de uebertragVerfallAufheben (l.~359) : le mois fermé du décor et le mois attendu au refus passent de « 2027-03 » (mars de l'année SUIVANTE, décalé d'un an) à « 2026-04 » (le mois où le report de la marque 2026 est mort, le 01.04.2026) ; le titre du cas dit la règle neuve. Aucune autre assertion retirée ni changée : 102 avant, 102 après.
// ============================================================
//  04.09.2026, ronde 7 — BANC DE CONSTRUCTION · « LES QUATRE RETOURS DE LA
//  VERWALTUNG » (+ la corbeille des Kostenpositionen).
//
//  CE QUE L'AUDIT AVAIT MESURÉ, ligne par ligne
//  (docs/AUTOPILOT/ENTSCHEIDUNGEN-OHNE-RUECKWEG-2026-09-04.md et le relevé
//  `ronde-6-offen.md`, section verwaltung) :
//   · dokumentWiederherstellen — « un document soft-supprimé (deletedAt) n'a
//     AUCUN retour, et dokumentSpeichern recopie `alt` AVEC son deletedAt » ;
//   · Schulung — « supprimée en `filter` sec : ligne ET coût effacés sans
//     retour » (de l'argent DÉJÀ compté en Kosten) ;
//   · PSA-Bestellung `geliefert` — « stock + Kostenposition figés, seul
//     recours psaBestellungLoeschen (tout effacer) » ;
//   · uebertragVerfallAufheben — « la marque de report `verfallen` ne se
//     retire par rien » ;
//   · Kostenposition — « l'argent quitte la rentabilité sans retour »,
//     Zuordnung du Statistiker purgée avec elle.
//
//  LA RÈGLE DE PROPRIETAIRE (04.09), jouée sur CHAQUE porte :
//   ① un rôle habilité ② un MOTIF obligatoire ③ une ligne de Verlauf
//   avant → après (n°158) ④ la cloche ⑤ le verrou du mois clos qui REFUSE.
//
//  Rien n'est lu dans le TEXTE des sources : on joue les portes sur le
//  magasin en mémoire (MEM/DEMO de lib/storage.js), puis on demande au
//  magasin ce qu'il porte.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import {
  verwaltungRepository, VERWALTUNG_KEY, VERWALTUNG_RUECKWEG_ROLLEN, darfEinsatzFreigabe,
} from "../repository.js";
import { ABSCHLUSS_KEY } from "../../abschluss/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { SCHREIB_BEREICHE } from "../../../lib/roles.js";
import { berlinTag } from "../../../lib/dates.js";

const MA = "ma-r7";
const OHNE_RECHT = ["lohn", "material", "statistiker", "kraftstoff", "einsatzleiter", ""];

const state = () => MEM[VERWALTUNG_KEY] || {};
const spuren = async (aktion) => (await verlaufListe("verwaltung"))
  .filter((e) => e && e.aktion === aktion);
const glocken = async () => notificationsRepository.list({ art: "dispo", drole: "verwaltung" });

/** Le mois `monat` est CLOS — l'état exact du verrou de la paie. */
async function monatSchliessen(monat) {
  const A = MEM[ABSCHLUSS_KEY] || {};
  MEM[ABSCHLUSS_KEY] = { ...A, [monat]: { ...(A[monat] || {}), status: "geschlossen",
    geschlossenAm: "2026-07-01T08:00:00.000Z", geschlossenVon: "Lohn" } };
}

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

// ------------------------------------------------------------
describe("① le cercle habilité vit à UN seul endroit, et l'écran le lit", () => {
  it("la liste est celle qui pouvait déjà supprimer — master, chefin, verwaltung", () => {
    expect(VERWALTUNG_RUECKWEG_ROLLEN).toEqual(["master", "chefin", "verwaltung"]);
  });

  it("la Einsatz-Freigabe passe maintenant par la MATRICE de la maison, pas par une liste recopiée", () => {
    // La ligne `einsatz_freigabe` a été posée dans SCHREIB_BEREICHE par le
    // chantier « lib » ; la porte et l'écran lisent la MÊME fonction.
    expect(SCHREIB_BEREICHE.einsatz_freigabe, "le domaine existe côté maison").toBeTruthy();
    for (const r of ["einsatzleiter", "master", "chefin"]) expect(darfEinsatzFreigabe(r)).toBe(true);
    for (const r of ["lohn", "verwaltung", "material", ""]) expect(darfEinsatzFreigabe(r)).toBe(false);
  });

  it("la SURCHARGE de la Geschäftsführung est obéie — c'est tout l'intérêt du déménagement", () => {
    const rechte = { einsatz_freigabe: ["master", "teamleiter"] };
    expect(darfEinsatzFreigabe("teamleiter", rechte),
      "un profil ajouté par la GF gagne le droit").toBe(true);
    expect(darfEinsatzFreigabe("einsatzleiter", rechte),
      "un profil retiré par la GF le perd").toBe(false);
    expect(darfEinsatzFreigabe("master", rechte),
      "l'Administrator reste indécochable (unentziehbar)").toBe(true);
  });
});

// ------------------------------------------------------------
describe("« Un homme parti garde sa voiture » — la cascade va enfin au Fuhrpark", () => {
  // Garde G8 du 04.09, porte ROUGE ① : `fuhrparkRepository.mitarbeiterEntfernt`,
  // écrite/testée/tracée et SANS AUCUN APPELANT. La ligne manquante vivait dans
  // CE fichier — c'est le point 20 du relevé de la ronde 6, au mot près.
  it("le retrait libère le véhicule ET ferme la période de zuordnung ouverte", async () => {
    const { fuhrparkRepository, FUHRPARK_KEY } = await import("../../fuhrpark/repository.js");
    void fuhrparkRepository;
    MEM[FUHRPARK_KEY] = {
      fahrzeuge: [{ id: "fz-1", kennzeichen: "KL-JO 100", mitarbeiterId: MA }],
      zuordnungen: [{ id: "z-1", fahrzeugId: "fz-1", mitarbeiterId: MA, von: "2026-01-02", bis: null }],
    };
    const typ = await verwaltungRepository.dokumentTypSpeichern({ name: "SKA", kategorie: "sonstiges" });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: MA, typId: typ.id });

    const r = await verwaltungRepository.mitarbeiterEntfernt(MA, "Verwaltung", null, "Banc: Austritt");
    expect(r.fahrzeuge, "le compte rendu DIT la nouvelle branche").toBe(1);
    const F = MEM[FUHRPARK_KEY];
    expect(F.fahrzeuge[0].mitarbeiterId, "la voiture n'est plus à un homme parti").toBe(null);
    expect(F.zuordnungen[0].bis, "la période ouverte est fermée").toBeTruthy();
    expect(F.zuordnungen[0].beendetGrund).toBe("Mitarbeiter entfernt");
  });

  it("best-effort : sans Fuhrpark à atteindre, le retrait des Dokumente réussit quand même", async () => {
    const typ = await verwaltungRepository.dokumentTypSpeichern({ name: "SKA", kategorie: "sonstiges" });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: MA, typId: typ.id });
    const r = await verwaltungRepository.mitarbeiterEntfernt(MA, "Verwaltung", null, "Banc: Austritt");
    expect(r.archiviert, "le retrait ne meurt pas d'une cascade").toBe(1);
    expect(r.fahrzeuge).toBe(0);
  });
});

// ------------------------------------------------------------
describe("Le document archivé revient — dignité ET argent (planbar → paie)", () => {
  async function dokumentUndLoeschung(ablauf = "2026-12-31") {
    const typ = await verwaltungRepository.dokumentTypSpeichern({ name: "Bahnarzt", kategorie: "medizinisch" });
    const d = await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: MA, typId: typ.id, ausgestelltAm: "2026-01-02", ablaufAm: ablauf });
    await verwaltungRepository.dokumentLoeschen(d.id, { grund: "Banc: geprüfte Löschung" });
    return d;
  }

  it("LE CONSTAT : le retrait pose bien un deletedAt — la pièce n'était pas détruite, elle était muette", async () => {
    const d = await dokumentUndLoeschung();
    const weg = state().maDokumente.find((x) => x.id === d.id);
    expect(weg, "la pièce est TOUJOURS dans le magasin").toBeTruthy();
    expect(weg.deletedAt, "…et elle porte sa date de retrait").toBeTruthy();
  });

  it("① un rôle sans droit est REFUSÉ, et le magasin ne bouge pas d'un octet", async () => {
    const d = await dokumentUndLoeschung();
    const avant = JSON.stringify(state());
    for (const drole of OHNE_RECHT) {
      await expect(verwaltungRepository.dokumentWiederherstellen({
        id: d.id, grund: "Irrtum", akteur: "X", drole,
      }), `« ${drole || "(muet)"} » ne remet pas une pièce au dossier`).rejects.toThrow(/Berechtigung/);
    }
    expect(JSON.stringify(state()), "un refus n'écrit rien").toBe(avant);
  });

  it("② sans motif : refus explicite, magasin intact", async () => {
    const d = await dokumentUndLoeschung();
    const avant = JSON.stringify(state());
    for (const grund of [undefined, null, "", "   "]) {
      await expect(verwaltungRepository.dokumentWiederherstellen({
        id: d.id, grund, akteur: "Julia", drole: "verwaltung",
      })).rejects.toThrow(/Grund ist Pflicht/);
    }
    expect(JSON.stringify(state())).toBe(avant);
  });

  it("⑤ le mois du RETRAIT est clos → REFUS qui NOMME le mois", async () => {
    const d = await dokumentUndLoeschung();
    const weg = state().maDokumente.find((x) => x.id === d.id);
    const monat = berlinTag(weg.deletedAt).slice(0, 7);   //  le mois de Berlin du retrait, comme le code (bancs datés)
    await monatSchliessen(monat);
    await expect(verwaltungRepository.dokumentWiederherstellen({
      id: d.id, grund: "Irrtum", akteur: "Julia", drole: "verwaltung",
    })).rejects.toThrow(new RegExp(monat));
    expect(state().maDokumente.find((x) => x.id === d.id).deletedAt,
      "le refus ne remet rien").toBeTruthy();
  });

  it("③ + ④ le retour : la pièce compte de nouveau, la trace dit avant → après, la cloche part", async () => {
    const d = await dokumentUndLoeschung("2027-01-31");
    const neu = await verwaltungRepository.dokumentWiederherstellen({
      id: d.id, grund: "Falsche Zeile erwischt", akteur: "Julia Frank", drole: "verwaltung" });
    expect(neu.deletedAt, "la pièce est de nouveau vivante").toBe(null);
    expect(neu.wiederhergestelltGrund).toBe("Falsche Zeile erwischt");
    expect(state().maDokumente.find((x) => x.id === d.id).deletedAt).toBe(null);

    const [sp] = await spuren("dokument_wiederhergestellt");
    expect(sp, "n°158 : aucune écriture muette").toBeTruthy();
    expect(sp.vorher).toBe("entfernt");
    expect(sp.nachher).toBe("2027-01-31");
    expect(sp.grund).toBe("Falsche Zeile erwischt");
    expect(sp.akteur).toBe("Julia Frank");

    const g = await glocken();
    expect(g.some((n) => n && n.typ === "dokument_wiederhergestellt"),
      "la Verwaltung est prévenue : le blocage planbar est tombé").toBe(true);
  });

  it("une pièce VIVANTE ne se « restaure » pas — et une pièce inconnue non plus", async () => {
    const typ = await verwaltungRepository.dokumentTypSpeichern({ name: "SKA", kategorie: "sonstiges" });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: MA, typId: typ.id });
    await expect(verwaltungRepository.dokumentWiederherstellen({
      id: d.id, grund: "warum auch immer", akteur: "Julia", drole: "verwaltung",
    })).rejects.toThrow(/nicht entfernt/);
    await expect(verwaltungRepository.dokumentWiederherstellen({
      id: "gibt-es-nicht", grund: "x", akteur: "Julia", drole: "verwaltung",
    })).rejects.toThrow(/nicht gefunden/);
  });
});

// ------------------------------------------------------------
describe("La Schulung part à la CORBEILLE, pas au néant — son coût est de l'argent", () => {
  const SCH = { mitarbeiterId: MA, thema: "SKA-Auffrischung", von: "2026-06-08", bis: "2026-06-10", kosten: 480 };

  it("LE DÉFAUT MESURÉ, puis sa réparation : plus de `filter` sec — la ligne et son coût se relisent", async () => {
    const s = await verwaltungRepository.schulungSpeichern(SCH);
    await verwaltungRepository.schulungLoeschen(s.id, { grund: "Doppelt erfasst", akteur: "Julia" });
    expect(state().schulungen.some((x) => x.id === s.id),
      "elle quitte la liste vivante — AUCUN lecteur ne change de comportement").toBe(false);
    const korb = state().schulungenPapierkorb || [];
    expect(korb, "…et elle est dans la corbeille, entière").toHaveLength(1);
    expect(korb[0].kosten, "l'argent est toujours lisible").toBe(480);
    expect(korb[0].geloeschtGrund).toBe("Doppelt erfasst");
    expect(korb[0].deletedAt).toBeTruthy();
  });

  it("① rôle ② motif : les deux refus, magasin intact", async () => {
    const s = await verwaltungRepository.schulungSpeichern(SCH);
    await verwaltungRepository.schulungLoeschen(s.id, { grund: "x", akteur: "Julia" });
    const avant = JSON.stringify(state());
    for (const drole of OHNE_RECHT)
      await expect(verwaltungRepository.schulungWiederherstellen({
        id: s.id, grund: "Irrtum", akteur: "X", drole })).rejects.toThrow(/Berechtigung/);
    for (const grund of [undefined, null, "", "  "])
      await expect(verwaltungRepository.schulungWiederherstellen({
        id: s.id, grund, akteur: "Julia", drole: "verwaltung" })).rejects.toThrow(/Grund ist Pflicht/);
    expect(JSON.stringify(state())).toBe(avant);
  });

  it("⑤ le mois de la FORMATION est clos → refus nommé (ces jours-là sont payés)", async () => {
    const s = await verwaltungRepository.schulungSpeichern(SCH);
    await verwaltungRepository.schulungLoeschen(s.id, { grund: "x", akteur: "Julia" });
    await monatSchliessen("2026-06");
    await expect(verwaltungRepository.schulungWiederherstellen({
      id: s.id, grund: "Irrtum", akteur: "Julia", drole: "verwaltung",
    })).rejects.toThrow(/2026-06/);
    expect((state().schulungenPapierkorb || []), "rien n'a bougé").toHaveLength(1);
  });

  it("③ + ④ le retour : la ligne, son coût, sa période — et la trace avant → après", async () => {
    const s = await verwaltungRepository.schulungSpeichern(SCH);
    await verwaltungRepository.schulungLoeschen(s.id, { grund: "Versehen", akteur: "Julia" });
    const neu = await verwaltungRepository.schulungWiederherstellen({
      id: s.id, grund: "Sie hat doch stattgefunden", akteur: "Julia Frank", drole: "chefin" });
    expect(neu.kosten).toBe(480);
    expect(neu.von).toBe("2026-06-08");
    expect(neu.geloescht, "la marque de corbeille ne survit pas au retour").toBeUndefined();
    expect(state().schulungen.some((x) => x.id === s.id)).toBe(true);
    expect(state().schulungenPapierkorb).toHaveLength(0);

    const [sp] = await spuren("schulung_wiederhergestellt");
    expect(sp.vorher).toBe("gelöscht");
    expect(sp.nachher).toBe("SKA-Auffrischung");
    expect(sp.grund).toBe("Sie hat doch stattgefunden");
    expect(sp.details.kosten).toBe(480);
    expect((await glocken()).some((n) => n && n.typ === "schulung_wiederhergestellt")).toBe(true);
  });

  it("deux fois le même retour : la seconde REFUSE au lieu de dupliquer la ligne (et son coût)", async () => {
    const s = await verwaltungRepository.schulungSpeichern(SCH);
    await verwaltungRepository.schulungLoeschen(s.id, { grund: "x", akteur: "Julia" });
    await verwaltungRepository.schulungWiederherstellen({
      id: s.id, grund: "zurück", akteur: "Julia", drole: "verwaltung" });
    await expect(verwaltungRepository.schulungWiederherstellen({
      id: s.id, grund: "nochmal", akteur: "Julia", drole: "verwaltung" })).rejects.toThrow(/Papierkorb/);
    expect(state().schulungen.filter((x) => x.id === s.id),
      "480 € ne comptent jamais deux fois").toHaveLength(1);
  });
});

// ------------------------------------------------------------
describe("PSA « geliefert » se reprend — sans effacer la commande", () => {
  async function gelieferteBestellung() {
    const art = await verwaltungRepository.psaArtikelSpeichern({
      name: "Sicherheitsschuhe", groesse: "43", bestand: 4, mindest: 2, einheit: "Paar" });
    const b = await verwaltungRepository.psaBestellungSpeichern({
      artikelId: art.id, artikelName: art.name, menge: 10, betrag: 890,
      lieferant: "Engelbert Strauss", datum: "2026-06-15", status: "bestellt" });
    await verwaltungRepository.psaBestellungLiefern(b.id);
    return { art, b };
  }

  it("LE CONSTAT : la livraison fait DEUX gestes d'argent — stock et Kostenposition", async () => {
    const { art } = await gelieferteBestellung();
    expect(state().psaArtikel.find((a) => a.id === art.id).bestand, "4 + 10").toBe(14);
    expect(state().kostenPositionen.filter((k) => k.quelle === "psa_bestellung")).toHaveLength(1);
  });

  it("① rôle ② motif : refusés, magasin intact", async () => {
    const { b } = await gelieferteBestellung();
    const avant = JSON.stringify(state());
    for (const drole of OHNE_RECHT)
      await expect(verwaltungRepository.psaLieferungStornieren({
        id: b.id, grund: "x", akteur: "X", drole })).rejects.toThrow(/Berechtigung/);
    for (const grund of [undefined, "", "  "])
      await expect(verwaltungRepository.psaLieferungStornieren({
        id: b.id, grund, akteur: "Julia", drole: "verwaltung" })).rejects.toThrow(/Grund ist Pflicht/);
    expect(JSON.stringify(state())).toBe(avant);
  });

  it("⑤ le mois du COÛT est clos → refus nommé", async () => {
    const { b } = await gelieferteBestellung();
    await monatSchliessen("2026-06");
    await expect(verwaltungRepository.psaLieferungStornieren({
      id: b.id, grund: "Nie angekommen", akteur: "Julia", drole: "verwaltung",
    })).rejects.toThrow(/2026-06/);
    expect(state().kostenPositionen.filter((k) => k.quelle === "psa_bestellung"),
      "le coût d'un mois clos ne bouge pas").toHaveLength(1);
  });

  it("③ + ④ la reprise défait EXACTEMENT les deux gestes, et la commande reste vivante", async () => {
    const { art, b } = await gelieferteBestellung();
    const neu = await verwaltungRepository.psaLieferungStornieren({
      id: b.id, grund: "Nie angekommen — Lieferant meldet Rückstand", akteur: "Julia Frank", drole: "verwaltung" });
    expect(neu.status, "la commande revient à « bestellt »").toBe("bestellt");
    expect(neu.geliefertAm).toBe(null);
    expect(state().psaArtikel.find((a) => a.id === art.id).bestand, "14 − 10").toBe(4);
    expect(state().kostenPositionen.filter((k) => k.quelle === "psa_bestellung"),
      "la Kostenposition quitte la statistique").toHaveLength(0);
    expect(state().psaBestellungen.find((x) => x.id === b.id).lieferant,
      "…et le fournisseur, le montant, la date SURVIVENT — c'était tout le problème").toBe("Engelbert Strauss");

    const [sp] = await spuren("psa_lieferung_storniert");
    expect(sp.vorher).toBe("geliefert");
    expect(sp.nachher).toBe("bestellt");
    expect(sp.grund).toMatch(/Nie angekommen/);
    expect(sp.details.bestandZurueck).toBe(10);
    expect((await glocken()).some((n) => n && n.typ === "psa_lieferung_storniert")).toBe(true);
  });

  it("une commande NON livrée n'a rien à reprendre", async () => {
    const b = await verwaltungRepository.psaBestellungSpeichern({
      artikelName: "Helm", menge: 2, betrag: 60, datum: "2026-06-15", status: "bestellt" });
    await expect(verwaltungRepository.psaLieferungStornieren({
      id: b.id, grund: "x", akteur: "Julia", drole: "verwaltung" })).rejects.toThrow(/Nicht geliefert/);
  });
});

// ------------------------------------------------------------
describe("La marque « Übertrag verfallen » se dément — ce sont des jours de congé", () => {
  const JAHR = 2026;

  it("LE CONSTAT : la marque est DÉFINITIVE — rebooker ne fait rien", async () => {
    await verwaltungRepository.uebertragVerfallBuchen({ jahr: JAHR, betroffene: ["A (3)"], akteur: "System" });
    const r = await verwaltungRepository.uebertragVerfallBuchen({ jahr: JAHR, akteur: "System" });
    expect(r.schonGebucht, "la porte d'aller sort au premier test").toBe(true);
  });

  it("① rôle ② motif : refusés, magasin intact", async () => {
    await verwaltungRepository.uebertragVerfallBuchen({ jahr: JAHR, akteur: "System" });
    const avant = JSON.stringify(state());
    for (const drole of OHNE_RECHT)
      await expect(verwaltungRepository.uebertragVerfallAufheben({
        jahr: JAHR, grund: "x", akteur: "X", drole })).rejects.toThrow(/Berechtigung/);
    for (const grund of [undefined, "", " "])
      await expect(verwaltungRepository.uebertragVerfallAufheben({
        jahr: JAHR, grund, akteur: "Julia", drole: "verwaltung" })).rejects.toThrow(/Grund ist Pflicht/);
    expect(JSON.stringify(state())).toBe(avant);
  });

  it("⑤ le mois de la déchéance (avril de l'année de la marque, AD-3) est clos → refus nommé", async () => {
    await verwaltungRepository.uebertragVerfallBuchen({ jahr: JAHR, akteur: "System" });
    await monatSchliessen("2026-04");
    await expect(verwaltungRepository.uebertragVerfallAufheben({
      jahr: JAHR, grund: "Falsch gebucht", akteur: "Julia", drole: "verwaltung",
    })).rejects.toThrow(/2026-04/);
    expect(state().uebertragVerfallGebucht[JAHR], "la marque reste").toBeTruthy();
  });

  it("③ + ④ la levée : la marque part, la trace garde LES DEUX gestes", async () => {
    await verwaltungRepository.uebertragVerfallBuchen({ jahr: JAHR, betroffene: ["Piotr (5)"], akteur: "System" });
    const r = await verwaltungRepository.uebertragVerfallAufheben({
      jahr: JAHR, grund: "Uhr des Servers lief einen Tag vor", akteur: "Julia Frank", drole: "master" });
    expect(r.aufgehoben).toBe(true);
    expect(state().uebertragVerfallGebucht[JAHR]).toBeUndefined();

    expect(await spuren("urlaub_uebertrag_verfallen"), "le premier geste reste écrit").toHaveLength(1);
    const [sp] = await spuren("urlaub_uebertrag_verfall_aufgehoben");
    expect(sp.vorher).toBe("verfallen");
    expect(sp.nachher).toBe("offen");
    expect(sp.grund).toMatch(/Uhr des Servers/);
    expect((await glocken()).some((n) => n && n.typ === "urlaub_uebertrag_verfall_aufgehoben")).toBe(true);
  });

  it("une année sans marque n'a rien à lever", async () => {
    await expect(verwaltungRepository.uebertragVerfallAufheben({
      jahr: 2025, grund: "x", akteur: "Julia", drole: "verwaltung" })).rejects.toThrow(/kein Verfall/);
  });
});

// ------------------------------------------------------------
describe("La Kostenposition va à la corbeille AVEC sa Zuordnung — et revient avec elle", () => {
  const KP = { kategorie: "leasing", bezeichnung: "Container Miete", betrag: 1250,
    datum: "2026-06-20", baustelle: "BS-Nord" };

  async function kostenMitZuordnung() {
    const k = await verwaltungRepository.kostenSpeichern(KP);
    MEM["state:statistik"] = { zuordnungen: { [k.id]: { status: "akzeptiert", von: "Statistiker" } } };
    return k;
  }

  it("LE DÉFAUT MESURÉ : deux écritures irréversibles pour un clic — la position ET sa Zuordnung", async () => {
    const k = await kostenMitZuordnung();
    await verwaltungRepository.kostenLoeschen(k.id, { grund: "Doppelt", akteur: "Julia" });
    expect(state().kostenPositionen.some((x) => x.id === k.id)).toBe(false);
    expect(MEM["state:statistik"].zuordnungen[k.id],
      "la purge chez le Statistiker a toujours lieu").toBeUndefined();
    // …mais RIEN n'est perdu : la corbeille garde les deux.
    const [imKorb] = state().kostenPapierkorb || [];
    expect(imKorb.betrag).toBe(1250);
    expect(imKorb.zuordnungVorher.status, "la décision qui classait l'argent est gardée").toBe("akzeptiert");
  });

  it("① rôle ② motif ⑤ mois clos : les trois refus", async () => {
    const k = await kostenMitZuordnung();
    await verwaltungRepository.kostenLoeschen(k.id, { grund: "x", akteur: "Julia" });
    for (const drole of OHNE_RECHT)
      await expect(verwaltungRepository.kostenWiederherstellen({
        id: k.id, grund: "x", akteur: "X", drole })).rejects.toThrow(/Berechtigung/);
    for (const grund of [undefined, "", " "])
      await expect(verwaltungRepository.kostenWiederherstellen({
        id: k.id, grund, akteur: "Julia", drole: "verwaltung" })).rejects.toThrow(/Grund ist Pflicht/);
    await monatSchliessen("2026-06");
    await expect(verwaltungRepository.kostenWiederherstellen({
      id: k.id, grund: "Irrtum", akteur: "Julia", drole: "verwaltung" })).rejects.toThrow(/2026-06/);
    expect(state().kostenPositionen.some((x) => x.id === k.id), "aucun refus ne rend l'argent").toBe(false);
  });

  it("③ + ④ le retour rend le montant ET son classement", async () => {
    const k = await kostenMitZuordnung();
    await verwaltungRepository.kostenLoeschen(k.id, { grund: "Verwechselt", akteur: "Julia" });
    const neu = await verwaltungRepository.kostenWiederherstellen({
      id: k.id, grund: "Falsche Zeile gelöscht", akteur: "Julia Frank", drole: "verwaltung" });
    expect(neu.betrag).toBe(1250);
    expect(state().kostenPositionen.some((x) => x.id === k.id)).toBe(true);
    expect(state().kostenPapierkorb).toHaveLength(0);
    expect(MEM["state:statistik"].zuordnungen[k.id].status,
      "la Zuordnung revient : un montant « non attribué » que personne n'a décidé serait un mensonge").toBe("akzeptiert");

    const [sp] = await spuren("kosten_wiederhergestellt");
    expect(sp.vorher).toBe("gelöscht");
    expect(sp.nachher).toBe("1250");
    expect(sp.grund).toBe("Falsche Zeile gelöscht");
    expect((await glocken()).some((n) => n && n.typ === "kosten_wiederhergestellt")).toBe(true);
  });
});
