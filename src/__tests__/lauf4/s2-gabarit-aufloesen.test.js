// ============================================================
//  LAUF 4 · lot S2 — LE RÉSOLVEUR DES GABARITS D'ENTRÉE
//  (scripts/v10/lauf4/gabarit-aufloesen.mjs)
//
//  551 cellules du registre étaient BLOQUÉES par « l'entrée du geste décrit
//  sa donnée au lieu de la porter » : les fiches écrivent « {anfrageId} »,
//  « {Lohnabzug de Camille Perrin (m03), …, 50 €, proposé le 28.11} »,
//  « <id de la tâche « … » (Einsatzleitung)> », « {clientRequestId2} ».
//  Ce banc tient, forme par forme, la règle du résolveur :
//    · il lit le monde par la porte de lecture que l'écran lit ;
//    · il ne prend que ce que le gabarit NOMME, dans l'état où l'écran offre
//      le bouton de la porte ;
//    · un seul → lui ; plusieurs → le plus récent si son horodatage est
//      unique ; sinon refus nommé ; aucun → MONDE nommé, avec le compte.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";

const S = await import("../../lib/storage.js");
S.setDemo(false);
const { FUELREQ_KEY } = await import("../../modules/kraftstoff/repository.js");
const { BUERO_KEY } = await import("../../modules/lohn/buero.js");
const { KOORD_KEY } = await import("../../modules/koordination/repository.js");
const { MATERIAL_KEY } = await import("../../modules/material/repository.js");
const { FAHRGN_KEY, FAHRG_KEY, FAHRG_PAPIERKORB_KEY } = await import("../../modules/fahrgemeinschaft/repository.js");
const { gabaritLesen, eindeutigWaehlen, gabaritImMonde } = await import("../../../scripts/v10/lauf4/gabarit-aufloesen.mjs");
const { argumenteBauen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
const { torAufloesen } = await import("../../../scripts/v10/lauf4/banc/tore.mjs");

beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });

const anfrage = (id, maId, nr, status, extra = {}) => ({ id, maId, name: maId, grund: `Kraftstoff B01 · Anfrage ${nr} · exact`,
  schicht: { baustelle: "VT2609-B01 Frankfurt", datum: "2026-11-26" }, betragVorschlag: 300, status,
  createdAt: `2026-11-26T0${nr % 10}:00:00.000Z`, ...extra });

describe("① la forme du gabarit", () => {
  it("le gabarit qui ne porte que le nom d'un champ, et son rang", () => {
    expect(gabaritLesen("{anfrageId}")).toMatchObject({ art: "platzhalter", feld: "anfrageId", rang: 1 });
    expect(gabaritLesen("{clientRequestId2}")).toMatchObject({ art: "platzhalter", feld: "clientRequestId", rang: 2 });
    expect(gabaritLesen("{dateiId3}")).toMatchObject({ art: "platzhalter", feld: "dateiId", rang: 3 });
    expect(gabaritLesen("m05")).toBe(null);
    expect(gabaritLesen("vt2609-uk-01")).toBe(null);
  });
  it("la prose : homme, chantier, montant, numéro, jour, titre, Papierkorb", () => {
    const k = gabaritLesen("{Anfrage nr 1 de Camille Perrin (m03), VT2609-B01 Frankfurt, 300 € libérés le 26.11}");
    expect(k.art).toBe("anfrage");
    expect(k.kriterien).toMatchObject({ maIds: ["m03"], baustelle: "B01", betrag: 300, anfrageNr: "1", datum: "2026-11-26" });
    expect(gabaritLesen("<id de la tâche « Keine kritische Schicht unbestätigt » (Einsatzleitung)>").kriterien.titel)
      .toBe("Keine kritische Schicht unbestätigt");
    expect(gabaritLesen("<id de la ligne Büro de m05 du 26.11, jetée par loeschen>").kriterien)
      .toMatchObject({ maIds: ["m05"], datum: "2026-11-26", papierkorb: true, geboren: true });
    expect(gabaritLesen("{id de la Fahrgemeinschaft Bestätigt VT2609-B06 Nürnberg du 2026-11-26 (m14 + m07 + m15)}").kriterien)
      .toMatchObject({ maIds: ["m14", "m07", "m15"], baustelle: "B06", datum: "2026-11-26", status: "Bestätigt" });
    expect(gabaritLesen("{id de l'Ausgabe a12 : 4 × VT2609 Warnmittel → VT2609-B05 Darmstadt, M02, 26.11}").kriterien)
      .toMatchObject({ menge: 4, artikel: "VT2609 Warnmittel", baustelle: "B05", maIds: ["m02"] });
  });
});

describe("② le choix : un seul, le plus récent, ou un refus nommé", () => {
  it("un seul candidat, le plus récent, l'égalité refusée, le vide dit", () => {
    expect(eindeutigWaehlen([{ id: "a" }], { was: "x" }).satz.id).toBe("a");
    expect(eindeutigWaehlen([{ id: "a", createdAt: "2026-11-26T08:00" }, { id: "b", createdAt: "2026-11-26T09:00" }], { was: "x" }).satz.id).toBe("b");
    expect(eindeutigWaehlen([{ id: "a", createdAt: "2026-11-26T09:00" }, { id: "b", createdAt: "2026-11-26T09:00" }], { was: "x" }).refus).toMatch(/ne désigne aucun x unique/);
    // sans AUCUN horodatage, l'ordre d'inscription d'un seul magasin dit le dernier posé ;
    // une liste recomposée (reihenfolge: false) ne le dit pas, et un horodatage manquant parmi d'autres non plus
    expect(eindeutigWaehlen([{ id: "a" }, { id: "b" }], { was: "x" }).satz.id).toBe("b");
    expect(eindeutigWaehlen([{ id: "a" }, { id: "b" }], { was: "x", reihenfolge: false }).refus).toMatch(/horodatage/);
    expect(eindeutigWaehlen([{ id: "a", createdAt: "2026-11-26T08:00" }, { id: "b" }], { was: "x" }).refus).toMatch(/horodatage/);
    expect(eindeutigWaehlen([], { was: "x" }).leer).toBe(true);
  });
});

describe("③ Kraftstoff : le Leitstand, dans l'état où l'écran offre le bouton", () => {
  const welt = () => S.sSet(FUELREQ_KEY, {
    anfragen: [anfrage("a1", "m03", 1, "angenommen", { betragFreigegeben: 250, revisionen: [{ aktion: "freigabe_korrigiert", betragAlt: 300, betragNeu: 250 }] }),
      anfrage("a2", "m06", 2, "eingereicht"), anfrage("a3", "m07", 3, "eingereicht"), anfrage("a4", "m09", 4, "abgelehnt")],
    transaktionen: [{ id: "t1", anfrageId: "a1", betrag: 250, gesendetAm: "2026-11-26T10:00:00.000Z" }],
    belege: [{ id: "b1", transaktionId: "t1", status: "fehlt", createdAt: "2026-11-26T10:00:00.000Z" }],
    lohnabzuege: [
      { id: "l1", maId: "m03", betrag: 50, grund: "Tankbeleg-Differenz Anfrage 1", status: "vorgeschlagen", createdAt: "2026-11-28T09:00:00.000Z" },
      { id: "l2", maId: "m03", betrag: 50, grund: "Tankbeleg-Differenz Anfrage 1", status: "bestaetigt", createdAt: "2026-11-28T08:00:00.000Z" },
      { id: "l3", maId: "m05", betrag: 25, status: "vorgeschlagen", createdAt: "2026-11-30T09:00:00.000Z" }],
  });
  const los = (torName, feld, phrase) => gabaritImMonde({ torName, feld, phrase });

  it("{anfrageId} : la plus récente des demandes « eingereicht » pour Annehmen, « abgelehnt » pour Wieder öffnen", async () => {
    await welt();
    expect((await los("kraftstoffRepository.annehmen", "anfrageId", "{anfrageId}")).id).toBe("a3");
    expect((await los("kraftstoffRepository.anfrageWiederOeffnen", "anfrageId", "{anfrageId}")).id).toBe("a4");
  });
  it("« Anfrage nr 1 … 300 € libérés » retrouve la demande même après la correction du montant (revisionen)", async () => {
    await welt();
    const r = await los("kraftstoffRepository.freigabeKorrigieren", "anfrageId", "{Anfrage nr 1 de Camille Perrin (m03), VT2609-B01 Frankfurt, 300 € libérés le 26.11}");
    expect(r.id).toBe("a1");
  });
  it("« transaction de l'Anfrage nr 1 » et « Tankbeleg fehlt de l'Anfrage nr 1 » : par la demande qui les porte", async () => {
    await welt();
    expect((await los("kraftstoffRepository.chatSenden", "transaktionId", "{transaction de l'Anfrage nr 1 de Camille Perrin (m03), VT2609-B01 Frankfurt, 300 € libérés le 26.11}")).id).toBe("t1");
    expect((await los("kraftstoffRepository.erinnern", "belegId", "{Tankbeleg fehlt de l'Anfrage nr 1 de Camille Perrin (m03), VT2609-B01 Frankfurt, 300 € libérés le 26.11}")).id).toBe("b1");
  });
  it("Lohnabzug : la porte lit `id`, le gabarit nomme l'homme et le montant ; l'état de la porte départage", async () => {
    await welt();
    const p = "{Lohnabzug de Camille Perrin (m03), VT2609-B01 Frankfurt, 50 €, proposé le 28.11}";
    expect((await los("kraftstoffRepository.lohnabzugBestaetigen", "id", p)).id).toBe("l1");
    expect((await los("kraftstoffRepository.lohnabzugStornieren", "id", p)).id).toBe("l2");
  });
  it("ce que le Leitstand ne porte pas devient MONDE, avec le compte — jamais une autre demande", async () => {
    await welt();
    const r = await los("kraftstoffRepository.belegverlustZuruecknehmen", "verlustId", "{Belegverlust de Piotr Zieliński (m13), Anfrage nr 13 — VT2609-B04 Saarbrücken, 300 €, reconnu le 26.11}");
    expect(r.id).toBeUndefined();
    expect(r.monde).toMatch(/aucun Belegverlust.*\(0 en tout\)/);
    const r2 = await los("kraftstoffRepository.rueckzahlungAnfordern", "anfrageId", "{Anfrage nr 5 de Mehmet Yıldız (m09), VT2609-B02 Mannheim, 350 € libérés le 26.11}");
    expect(r2.monde).toMatch(/aucun Anfrage/);
  });
  it("{rueckzahlungId} : la porte lit `id`, la Rückzahlung « offen » pour Erledigen, « erledigt » pour Wieder öffnen", async () => {
    await S.sSet(FUELREQ_KEY, { anfragen: [], rueckzahlungen: [
      { id: "r1", status: "offen", createdAt: "2026-11-28T08:00:00.000Z" }, { id: "r2", status: "erledigt", createdAt: "2026-11-28T07:00:00.000Z" }] });
    expect((await los("kraftstoffRepository.rueckzahlungErledigen", "id", "{rueckzahlungId}")).id).toBe("r1");
    expect((await los("kraftstoffRepository.rueckzahlungWiederOeffnen", "id", "{rueckzahlungId}")).id).toBe("r2");
    expect(await los("kraftstoffRepository.rueckzahlungErledigen", "id", "{belegId}")).toBe(undefined);
  });
  it("deux candidates au même horodatage : refus nommé, pas de devinette", async () => {
    await S.sSet(FUELREQ_KEY, { anfragen: [anfrage("x1", "m06", 2, "eingereicht", { createdAt: "2026-11-26T05:00:00.000Z" }),
      anfrage("x2", "m07", 3, "eingereicht", { createdAt: "2026-11-26T05:00:00.000Z" })] });
    const r = await los("kraftstoffRepository.annehmen", "anfrageId", "{anfrageId}");
    expect(r.refus).toMatch(/ne désigne aucun Anfrage unique/);
  });
});

describe("③bis Kraftstoff : Tankbelege directs, Zweitbelege abgewiesen", () => {
  it("{belegId} de tankbelegDirektLoeschen : le Beleg DIRECT vivant, lu au magasin comme le Postfach ; wiederherstellen : le Papierkorb", async () => {
    await S.sSet(FUELREQ_KEY, { anfragen: [], belege: [
      { id: "d1", direkt: true, transaktionId: null, status: "eingereicht", createdAt: "2026-11-30T08:00:00.000Z" },
      { id: "d2", direkt: true, transaktionId: null, status: "eingereicht", createdAt: "2026-11-30T07:00:00.000Z", geloescht: true, deletedAt: "2026-11-30T09:00:00.000Z" }] });
    expect((await gabaritImMonde({ torName: "kraftstoffRepository.tankbelegDirektLoeschen", feld: "belegId", phrase: "{belegId}" })).id).toBe("d1");
    expect((await gabaritImMonde({ torName: "kraftstoffRepository.tankbelegWiederherstellen", feld: "belegId", phrase: "{belegId}" })).id).toBe("d2");
  });
  it("{versuchId} : le Zweitbeleg abgewiesen que l'écran montre encore « offen »", async () => {
    await S.sSet(FUELREQ_KEY, { anfragen: [], belege: [], doppelVersuche: [
      { id: "v1", status: "offen", createdAt: "2026-11-28T08:00:00.000Z" },
      { id: "v2", status: "verworfen", createdAt: "2026-11-28T09:00:00.000Z" }] });
    expect((await gabaritImMonde({ torName: "kraftstoffRepository.doppelbelegFreigeben", feld: "versuchId", phrase: "{versuchId}" })).id).toBe("v1");
  });
});

describe("④ les gabarits qui ne sont pas un enregistrement", () => {
  it("{clientRequestId} et {clientRequestId2} : la clef du formulaire, frappée par geste et par rang", async () => {
    const a = await gabaritImMonde({ torName: "kraftstoffRepository.einreichen", feld: "clientRequestId", phrase: "{clientRequestId}", gesteId: "g1" });
    const b = await gabaritImMonde({ torName: "kraftstoffRepository.einreichen", feld: "clientRequestId", phrase: "{clientRequestId2}", gesteId: "g1" });
    expect(a.id).toBe("lauf4:g1");
    expect(b.id).toBe("lauf4:g1#2");
  });
  it("{schichtId} : la Schicht que le plan donne à l'homme, à son chantier et à son jour", async () => {
    const vu = [];
    const einsatzFinden = async (q) => { vu.push(q); return q.maId === "m03" ? { e: { id: "s-m03-26" } } : { monde: "aucune Schicht" }; };
    const r = await gabaritImMonde({ torName: "kraftstoffRepository.einreichen", feld: "schichtId", phrase: "{schichtId}",
      eingabe: { maId: "m03", schichtInfo: { baustelle: "VT2609-B01 Frankfurt", datum: "26.11.26" } }, hilfen: { einsatzFinden } });
    expect(r.id).toBe("s-m03-26");
    expect(vu[0]).toEqual({ maId: "m03", baustelle: "VT2609-B01 Frankfurt", datum: "2026-11-26" });
    const r2 = await gabaritImMonde({ torName: "kraftstoffRepository.einreichen", feld: "schichtId", phrase: "{schichtId}",
      eingabe: { maId: "m04", schichtInfo: { datum: "26.11.26" } }, hilfen: { einsatzFinden } });
    expect(r2.monde).toMatch(/aucune Schicht/);
  });
  it("{dateiId} n'est pas de son ressort : un fichier pas encore déposé ne se lit nulle part", async () => {
    expect(await gabaritImMonde({ torName: "kraftstoffRepository.tankbelegDirektAnlegen", feld: "dateiId", phrase: "{dateiId}" })).toBe(undefined);
  });
});

describe("⑤ les autres modules, par leur porte de lecture", () => {
  it("Koordination : la tâche par son titre, lue dans la session", async () => {
    await S.sSet(KOORD_KEY, { todos: [{ id: "t-a", titel: "Keine kritische Schicht unbestätigt", createdAt: "2026-11-26T09:00:00.000Z" },
      { id: "t-b", titel: "Autre", createdAt: "2026-11-26T10:00:00.000Z" }], ziele: [], berichte: [] });
    const r = await gabaritImMonde({ torName: "koordinationRepository.todoOrganisation", feld: "id",
      phrase: "<id de la tâche « Keine kritische Schicht unbestätigt » (Einsatzleitung)>", sitzung: { name: "Bettina Rau", drole: "chefin" } });
    expect(r.id).toBe("t-a");
    // le titre nommé est le DÉBUT de la carte : la plus récente des deux
    await S.sSet(KOORD_KEY, { todos: [{ id: "t-26", titel: "LN abgelehnt: VT2609-B04 Saarbrücken · 2026-11-26", createdAt: "2026-11-26T09:00:00.000Z" },
      { id: "t-27", titel: "LN abgelehnt: VT2609-B04 Saarbrücken · 2026-11-27", createdAt: "2026-11-27T09:00:00.000Z" },
      { id: "t-x", titel: "Prüfen: LN abgelehnt: VT2609-B04", createdAt: "2026-11-28T09:00:00.000Z" }], ziele: [], berichte: [] });
    expect((await gabaritImMonde({ torName: "koordinationRepository.todoPruefungAufheben", feld: "id",
      phrase: "<id de la tâche « LN abgelehnt: VT2609-B04 » (Einsatzleitung)>", sitzung: { drole: "chefin" } })).id).toBe("t-27");
    const r2 = await gabaritImMonde({ torName: "koordinationRepository.todoOrganisation", feld: "id",
      phrase: "<id de la tâche « Keine Lohnfreigabe durch Dokumente » (Lohn)>", sitzung: { drole: "chefin" } });
    expect(r2.monde).toMatch(/aucun tâche titré « Keine Lohnfreigabe durch Dokumente » \(3 en tout\)/);
  });
  it("Büro : la ligne de l'homme et du jour, vivante ou à la corbeille selon la porte", async () => {
    await S.sSet(BUERO_KEY, [
      { id: "bu1", maId: "m05", datum: "2026-11-26", ts: "2026-11-26T08:00:00.000Z" },
      { id: "bu2", maId: "m05", datum: "2026-11-26", ts: "2026-11-26T07:00:00.000Z", geloescht: true, deletedAt: "2026-11-26T09:00:00.000Z" },
      { id: "bu3", maId: "m01", datum: "2026-11-26", ts: "2026-11-26T08:00:00.000Z", geprueft: { von: "Lohn", ts: "x" } }]);
    expect((await gabaritImMonde({ torName: "bueroRepository.loeschen", feld: "id", phrase: "<id d'une ligne Büro de m05 du 26.11, rendue par eintragen>" })).id).toBe("bu1");
    expect((await gabaritImMonde({ torName: "bueroRepository.wiederherstellen", feld: "id", phrase: "<id de la ligne Büro de m05 du 26.11, jetée par loeschen>" })).id).toBe("bu2");
    expect((await gabaritImMonde({ torName: "bueroRepository.pruefungAufheben", feld: "id", phrase: "<id de la ligne Büro validée de m01 du 26.11, rendue par bueroRepository.pruefen>" })).id).toBe("bu3");
    expect((await gabaritImMonde({ torName: "bueroRepository.pruefen", feld: "id", phrase: "<id de la ligne Büro de m01 du 26.11, rendue par eintragen>" })).monde).toMatch(/aucune ligne Büro/);
  });
  it("Material : l'Ausgabe par homme, chantier, quantité, article — dans l'état où le Journal offre le bouton", async () => {
    await S.sSet(MATERIAL_KEY, { inventar: [{ id: "art-w", name: "VT2609 Warnmittel" }, { id: "art-h", name: "VT2609 Helm" }],
      bewegungen: [
        { id: "aus-1", typ: "ausgabe", artikelId: "art-w", menge: 4, baustelle: "VT2609-B05 Darmstadt", empfaengerId: "m02", ts: "2026-11-26T06:05:00.000Z" },
        { id: "aus-2", typ: "ausgabe", artikelId: "art-h", menge: 4, baustelle: "VT2609-B05 Darmstadt", empfaengerId: "m02", ts: "2026-11-26T07:05:00.000Z" },
        { id: "aus-3", typ: "ausgabe", artikelId: "art-w", menge: 4, baustelle: "VT2609-B05 Darmstadt", empfaengerId: "m02", ts: "2026-11-26T08:05:00.000Z", fehlgeschlagen: true }] });
    const p = "{id de l'Ausgabe a12 : 4 × VT2609 Warnmittel → VT2609-B05 Darmstadt, M02, 26.11}";
    expect((await gabaritImMonde({ torName: "materialRepository.fehlschlagVerbuchen", feld: "id", phrase: p })).id).toBe("aus-1");
    expect((await gabaritImMonde({ torName: "materialRepository.fehlschlagAufheben", feld: "id", phrase: p })).id).toBe("aus-3");
    expect((await gabaritImMonde({ torName: "materialRepository.stornoAufheben", feld: "id", phrase: p })).monde).toMatch(/aucune Ausgabe/);
  });
  it("Material : l'article de test, jamais un article semé vt2609-art-* — et la phrase qui l'EXCLUT n'y est pas lue", async () => {
    await S.sSet(MATERIAL_KEY, { inventar: [{ id: "vt2609-art-warn", name: "VT2609 Warnmittel", createdAt: "2026-11-25T05:00:00.000Z" },
      { id: "std-box", name: "Box", createdAt: "2026-12-05T16:59:26.802Z" },
      { id: "neu-1", name: "VT2609 Testartikel LAUF 4", createdAt: "2026-11-30T17:25:00.000Z" }], bewegungen: [] });
    expect((await gabaritImMonde({ torName: "materialRepository.inventarLoeschen", feld: "id",
      phrase: "{id de l'article de test créé par inventarSpeichern (jamais un article semé vt2609-art-*)}" })).id).toBe("neu-1");
    expect(await gabaritImMonde({ torName: "materialRepository.inventarLoeschen", feld: "id",
      phrase: "{id d'un article PORTANT au moins un mouvement ou une Rückgabe de novembre — jamais l'article de test neuf du GOOD ACTOR, qui n'en a aucun}" })).toBe(undefined);
  });
  it("Fuhrpark : la période de l'homme sur le véhicule nommé, la plus récente de l'Historie", async () => {
    const { FUHRPARK_KEY } = await import("../../modules/fuhrpark/repository.js");
    await S.sSet(FUHRPARK_KEY, { fahrzeuge: [], zuordnungen: [
      { id: "z1", fahrzeugId: "vt2609-fz-03", mitarbeiterId: "m08", zugeordnetAm: "2026-11-30T08:00:00.000Z", von: "2026-11-30", bis: null },
      { id: "z2", fahrzeugId: "vt2609-fz-03", mitarbeiterId: "m11", zugeordnetAm: "2026-11-30T09:00:00.000Z", von: "2026-11-30", bis: null }] });
    const r = await gabaritImMonde({ torName: "fuhrparkRepository.zuordnungPeriodeBearbeiten", feld: "id",
      phrase: "<id de la période de m08 sur vt2609-fz-03 rendue par la lecture de l'Historie après zuordnungPeriodeSpeichern>" });
    expect(r.id).toBe("z1");
  });
  it("Unterkunft : la Belegung de l'homme dans la maison nommée par sa clef ; une maison absente du parc est MONDE", async () => {
    const { UNTERKUNFT_KEY, UNTERKUNFT_ZUORDNUNG_KEY } = await import("../../modules/unterkunft/repository.js");
    await S.sSet(UNTERKUNFT_KEY, { unterkuenfte: [{ id: "h2", name: "VT2609-U02 Karlsruhe", belegungen: [
      { id: "be-1", maId: "m05", von: "2026-11-30", bis: "2026-12-07" }, { id: "be-2", maId: "m09", von: "2026-11-26", bis: "2026-12-07" }] }] });
    await S.sSet(UNTERKUNFT_ZUORDNUNG_KEY, { zuordnungen: [{ id: "zu-1", unterkunftId: "h2", baustelle: "VT2609-B03 Karlsruhe", createdAt: "2026-11-25T05:00:00.000Z" }] });
    expect((await gabaritImMonde({ torName: "aufenthaltRepository.aufenthaltEntfernen", feld: "belegungId",
      phrase: "<id de la Belegung de m05 (von 2026-11-30) posée par unterkunftRepository.belegen>" })).id).toBe("be-1");
    expect((await gabaritImMonde({ torName: "unterkunftRepository.belegungAendern", feld: "belegungId",
      phrase: "<id de la Belegung de m09 dans vt2609-uk-02>" })).id).toBe("be-2");
    expect((await gabaritImMonde({ torName: "unterkunftRepository.belegungAendern", feld: "belegungId",
      phrase: "<id de la Belegung de m09 dans vt2609-uk-01>" })).monde).toMatch(/vt2609-uk-01 \(VT2609-U01 Mannheim\) n'est pas au parc/);
    expect((await gabaritImMonde({ torName: "unterkunftZuordnungRepository.aendern", feld: "id",
      phrase: "<id de la Zuordnung B03 de vt2609-uk-02>" })).id).toBe("zu-1");
    const { UNTERKUNFT_VERTRAG_KEY } = await import("../../modules/unterkunft/repository.js");
    await S.sSet(UNTERKUNFT_VERTRAG_KEY, { vertraege: [{ id: "v-1", unterkunftId: "h2", von: "2026-11-01", createdAt: "2026-11-25T05:00:00.000Z" },
      { id: "v-2", unterkunftId: "h2", von: "2026-12-17", createdAt: "2026-12-04T05:00:00.000Z" }] });
    expect((await gabaritImMonde({ torName: "unterkunftVertragRepository.stornieren", feld: "id",
      phrase: "<id du contrat de vt2609-uk-02 posé le même jour par unterkunftVertragRepository.anlegen, von 2026-12-01>" })).monde).toMatch(/aucun bail de vt2609-uk-02 commençant le 2026-12-01/);
    expect((await gabaritImMonde({ torName: "unterkunftVertragRepository.stornieren", feld: "id",
      phrase: "<id du contrat de vt2609-uk-02 posé le même jour par unterkunftVertragRepository.anlegen, von 2026-12-17>" })).id).toBe("v-2");
    // « fällig » : l'échéance ne se lit pas ici, le résolveur d'avant reprend
    expect(await gabaritImMonde({ torName: "unterkunftRepository.nachfassBestaetigen", feld: "belegungId",
      phrase: "<id d'une Belegung fällig dans vt2609-uk-02>" })).toBe(undefined);
  });
  it("Fahrgemeinschaft : statut, chantier, jour et TOUS les hommes nommés (conducteur et passagers)", async () => {
    const fg = (id, datum, status, fahrer, mit, ts) => ({ id, datum, baustelle: "VT2609-B01 Frankfurt", status, ts,
      fahrer: { maId: fahrer }, mitfahrer: mit.map((maId) => ({ maId })) });
    await S.sSet(FAHRGN_KEY, { fahrgemeinschaften: [fg("fg-28", "2026-11-28", "Bestätigt", "m03", ["m04", "m05"], "2026-11-27T10:00:00.000Z"),
      fg("fg-30", "2026-11-30", "Vorschlag", "m07", [], "2026-11-27T11:00:00.000Z")] });
    const r = await gabaritImMonde({ torName: "fahrgemeinschaftenRepository.durchgefuehrtSetzen", feld: "id",
      phrase: "{id de la Fahrgemeinschaft Bestätigt VT2609-B01 Frankfurt du 2026-11-28 (m03 + m04 + m05)}" });
    expect(r.id).toBe("fg-28");
  });
  it("Fahrt manuelle : vivante, ou à la corbeille pour wiederherstellen", async () => {
    const f = { id: "fa-1", datum: "2026-11-29", baustelle: "VT2609-B05 Darmstadt", fahrerId: "m01", mitfahrer: [{ maId: "m02" }], ts: "2026-11-29T05:00:00.000Z" };
    await S.sSet(FAHRG_KEY, { fahrten: [f] });
    await S.sSet(FAHRG_PAPIERKORB_KEY, [{ ...f, id: "fa-0", geloescht: true, deletedAt: "2026-11-29T06:00:00.000Z" }]);
    expect((await gabaritImMonde({ torName: "fahrgemeinschaftRepository.aussteigen", feld: "id",
      phrase: "{id de la Fahrt manuelle VT2609-B05 Darmstadt du 2026-11-29, m02 à bord, créée par anlegen}" })).id).toBe("fa-1");
    expect((await gabaritImMonde({ torName: "fahrgemeinschaftRepository.wiederherstellen", feld: "id",
      phrase: "{id de la Fahrt manuelle VT2609-B05 Darmstadt du 2026-11-29, au Papierkorb, créée par anlegen}" })).id).toBe("fa-0");
  });
});

describe("⑤bis Lohn-Klärung, Zeitbefund, Anträge, Nachfassen", () => {
  it("Lohn-Klärung : par le statut nommé, par le numéro, par la mise à l'écart", async () => {
    const { LOHN_KLAERUNG_KEY } = await import("../../modules/lohn/klaerung.js");
    await S.sSet(LOHN_KLAERUNG_KEY, [
      { id: "k1", nummer: "K-2026-11-001", status: "Frage gesendet", createdAt: "2026-11-29T08:00:00.000Z" },
      { id: "k2", nummer: "K-2026-11-002", status: "Klärung erforderlich", createdAt: "2026-11-29T09:00:00.000Z" },
      { id: "k3", nummer: "K-2026-11-003", status: "Klärung erforderlich", verworfen: true, createdAt: "2026-11-29T10:00:00.000Z" }]);
    const los = (m, phrase) => gabaritImMonde({ torName: `lohnKlaerungRepository.${m}`, feld: "id", phrase });
    expect((await los("antworten", "<id du cas au statut « Frage gesendet »>")).id).toBe("k1");
    expect((await los("fallVerwerfen", "<id d'un cas ouvert au statut « Klärung erforderlich », rendu par lohnKlaerungRepository.anlegen>")).id).toBe("k2");
    expect((await los("verwerfenZuruecknehmen", "<id d'un cas écarté par fallVerwerfen>")).id).toBe("k3");
    expect((await los("fragen", "<id du cas ouvert par anlegen (K-2026-11-002)>")).id).toBe("k2");
    expect((await los("freigeben", "<id du cas au statut « geklärt »>")).monde).toMatch(/aucun cas au statut « geklärt » \(3 en tout\)/);
  });
  it("Zeitbefund : le décompte vivant du Befund que l'entrée nomme ; l'Antrag posé par le Büro", async () => {
    await S.sSet("state:zeitbefunde", { "t:2026-11-26|p:jonas-weber": { tag: "2026-11-26", korrekturen: [
      { id: "ab-1", art: "abrechnung", createdAt: "2026-12-03T08:00:00.000Z", zurueckgenommen: true },
      { id: "ab-2", art: "abrechnung", createdAt: "2026-12-03T09:00:00.000Z" },
      { id: "no-1", art: "notiz", createdAt: "2026-12-03T10:00:00.000Z" }] } });
    const r = await gabaritImMonde({ torName: "zeitbefundRepository.abrechnungZuruecknehmen", feld: "abrechnungId",
      phrase: "<id du décompte posé par abrechnungSetzen>", eingabe: { id: "t:2026-11-26|p:jonas-weber" } });
    expect(r.id).toBe("ab-2");
    await S.sSet("state:antraege", [{ id: "an-1", typ: "krank", quelle: "buero", createdAt: "2026-12-01T08:00:00.000Z" },
      { id: "an-2", typ: "urlaub", createdAt: "2026-12-01T09:00:00.000Z" }]);
    expect((await gabaritImMonde({ torName: "zeitbefundRepository.abwesenheitZuruecknehmen", feld: "antragId",
      phrase: "<id de l'Antrag posé par abwesenheitEintragen>" })).id).toBe("an-1");
  });
  it("Verwaltung « {antrag:Urlaub m01 du 2026-12-01[, décidé]} » : l'Antrag de l'homme, du type et du jour", async () => {
    await S.sSet("state:antraege", [{ id: "u-1", typ: "urlaub", mitarbeiterId: "m01", von: "2026-12-01", createdAt: "2026-11-26T08:00:00.000Z" },
      { id: "u-2", typ: "urlaub", mitarbeiterId: "m02", von: "2026-12-01", createdAt: "2026-11-26T09:00:00.000Z" }]);
    expect((await gabaritImMonde({ torName: "verwaltungRepository.einsatzFreigabeAnfordern", feld: "antragId",
      phrase: "{antrag:Urlaub m01 du 2026-12-01}" })).id).toBe("u-1");
    expect((await gabaritImMonde({ torName: "verwaltungRepository.einsatzFreigabeZurueckziehen", feld: "antragId",
      phrase: "{antrag:Urlaub m01 du 2026-12-01, décidé}" })).monde).toMatch(/aucun Antrag Urlaub de m01/);
  });
  it("Nachfassen « <id de la Kraftstoff-Anfrage nr 1 de M03 …> » : la demande, au Leitstand", async () => {
    await S.sSet(FUELREQ_KEY, { anfragen: [anfrage("a1", "m03", 1, "angenommen"), anfrage("a9", "m03", 9, "angenommen")] });
    expect((await gabaritImMonde({ torName: "nachfassenRepository.nachfassen", feld: "refId",
      phrase: "<id de la Kraftstoff-Anfrage nr 1 de M03, VT2609-B01 Frankfurt (DREHBUCH-14-TAGE.md:57)>" })).id).toBe("a1");
  });
});

describe("⑥ dans le banc : le geste se construit avec l'id réel, ou devient MONDE nommé", () => {
  const CTX = (akteur) => ({ tag: "2026-11-26", akteur, geste: { id: "s2-geste", eingabe: {} } });
  it("kraftstoffRepository.annehmen « {anfrageId} » : la porte reçoit l'id de la demande en attente", async () => {
    await S.sSet(FUELREQ_KEY, { anfragen: [anfrage("a2", "m06", 2, "eingereicht"), anfrage("a1", "m03", 1, "angenommen")] });
    const tor = await torAufloesen("kraftstoffRepository.annehmen", {});
    const b = await argumenteBauen("kraftstoffRepository.annehmen", { anfrageId: "{anfrageId}", betragFreigegeben: 300, notiz: "n" },
      { ...CTX({ name: "Hakan Öz", drole: "kraftstoff" }), tor });
    expect(b.unspielbar).toBeUndefined();
    expect(b.args[0].anfrageId).toBe("a2");
    expect((b.aufgeloest || []).find((x) => x.feld === "anfrageId").gabarit).toMatch(/leitstand/);
  });
  it("le même gabarit répété DANS une structure reçoit la même donnée (baustellen[].schichtId)", async () => {
    const { beschreibungenAufloesen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    await S.sSet(FUELREQ_KEY, { anfragen: [anfrage("a2", "m06", 2, "eingereicht")] });
    const r = await beschreibungenAufloesen({ anfrageId: "{anfrageId}", liste: [{ anfrageId: "{anfrageId}" }, { anfrageId: "{autre}" }] },
      CTX({ name: "Hakan Öz", drole: "kraftstoff" }), "kraftstoffRepository.annehmen");
    expect(r.eingabe.anfrageId).toBe("a2");
    expect(r.eingabe.liste).toEqual([{ anfrageId: "a2" }, { anfrageId: "{autre}" }]);
  });
  it("« <même id> » : le gabarit que l'entrée principale du geste porte au même champ", async () => {
    const { beschreibungenAufloesen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
    await S.sSet("state:zeitbefunde", { "t:x": { korrekturen: [{ id: "ab-9", art: "abrechnung", createdAt: "2026-12-03T09:00:00.000Z" }] } });
    const ctx = { ...CTX({ name: "Marco Lenz", drole: "teamleiter" }),
      geste: { id: "g", eingabe: { id: "t:x", korrekturId: "<id du décompte posé par abrechnungSetzen>" } } };
    const r = await beschreibungenAufloesen({ id: "t:x", korrekturId: "<même id>" }, ctx, "zeitbefundRepository.korrekturAlsGelesen");
    expect(r.eingabe.korrekturId).toBe("ab-9");
  });
  it("une tâche absente du monde : MONDE, avec la lecture faite — plus « décrit sa donnée »", async () => {
    await S.sSet(KOORD_KEY, { todos: [], ziele: [], berichte: [] });
    const tor = await torAufloesen("koordinationRepository.todoOrganisationAkzeptieren", {});
    const b = await argumenteBauen("koordinationRepository.todoOrganisationAkzeptieren",
      { id: "<id de la tâche « Keine kritische Schicht unbestätigt » (Einsatzleitung)>" }, { ...CTX({ name: "Bettina Rau", drole: "chefin" }), tor });
    expect(b.monde).toMatch(/koordinationRepository\.uebersicht\(session chefin\) › todos : aucun tâche titré/);
    expect(String(b.unspielbar || "")).not.toMatch(/décrit sa donnée/);
  });
});
