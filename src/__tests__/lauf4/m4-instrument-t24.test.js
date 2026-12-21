// ============================================================
//  LAUF 4 · M4 — LES CINQ DÉFAUTS D'INSTRUMENT, AVANT LE REJEU K2
//  (décision A, bus g3te, 07.11.2026 ; RAPPORTS/M4-KRAFTSTOFF-SANS-SOURCE.md,
//  FILE-DES-DEFAUTS.md §KS et §R10)
//
//  Chaque bloc tient UN défaut, à sa ligne, contre la source de l'app :
//    ① INS-RESOLVEUR-BEWEGUNG-GRUND (gabarit-aufloesen.mjs, `bewegungId`) :
//       la porte n'accepte que « storno_vorschuss » (kraftstoff/repository.js,
//       bewegungStornieren), et c'est ce que vorschussFehlend écrit ;
//    ② INS-RESOLVEUR-RUECKZAHLUNG-GENEHMIGT (gabarit-aufloesen.mjs,
//       rueckzahlungAnfordern) : l'écran l'offre dès `istGenehmigt`
//       (kraftstoff/logic.js, rueckzahlungsFaelle), pas au seul « angenommen » ;
//    ③ INS-RESOLVEUR-DATEIID (banc/aufrufer.mjs) : la clef du fichier, l'écran
//       la frappe lui-même (MeineAnfragen.jsx `dateiIds()`, BaustellenPostfach
//       `fileId = uid()`) — le banc la frappe par geste et par rang ;
//    ④ D-LECTEUR-COQUILLE-LN (banc/leser.mjs, lecteur `ln`) : la coquille `{}`
//       que phaseZuruecknehmen garde se lit « pas de rec » (ln/logic.js
//       lnRecMitInhalt), comme à l'écran ;
//    ⑤ D-MOTIF-FANTOME-MOIS-CLOS (banc/spieler.mjs) : « refus introuvable dans
//       la source » sur un geste |monat-zu| se juge sur le MOIS CLOS, pas sur
//       un motif manquant.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";

const S = await import("../../lib/storage.js");
S.setDemo(false);
const { FUELREQ_KEY } = await import("../../modules/kraftstoff/repository.js");
const { LN_KEY } = await import("../../modules/ln/repository.js");
const { gabaritImMonde } = await import("../../../scripts/v10/lauf4/gabarit-aufloesen.mjs");
const { beschreibungenAufloesen } = await import("../../../scripts/v10/lauf4/banc/aufrufer.mjs");
const { LESER } = await import("../../../scripts/v10/lauf4/banc/leser.mjs");
const spieler = await import("../../../scripts/v10/lauf4/banc/spieler.mjs");

beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });

describe("① bewegungId : la Buchung « fehlendes Geld » que la porte storniert", () => {
  it("le résolveur choisit la Buchung storno_vorschuss, jamais une autre famille", async () => {
    await S.sSet(FUELREQ_KEY, { anfragen: [], bewegungen: [
      { id: "bw-vf", maId: "m09", betrag: -350, grund: "storno_vorschuss", refId: "t5", createdAt: "2026-11-28T17:59:00.000Z" },
      { id: "bw-diff", maId: "m09", betrag: -12.5, grund: "tankbeleg_differenz", createdAt: "2026-11-28T18:30:00.000Z" }] });
    const r = await gabaritImMonde({ torName: "kraftstoffRepository.bewegungStornieren", feld: "bewegungId", phrase: "{bewegungId}" });
    expect(r.id).toBe("bw-vf");
  });
  it("une Buchung déjà stornée (contre-écriture storno_vorschuss_storno) n'est plus offerte", async () => {
    await S.sSet(FUELREQ_KEY, { anfragen: [], bewegungen: [
      { id: "bw-a", maId: "m09", betrag: -100, grund: "storno_vorschuss", createdAt: "2026-11-28T17:00:00.000Z" },
      { id: "bw-b", maId: "m09", betrag: -350, grund: "storno_vorschuss", createdAt: "2026-11-28T18:00:00.000Z" },
      { id: "bw-b-storno", maId: "m09", betrag: 350, grund: "storno_vorschuss_storno", refId: "bw-b", createdAt: "2026-11-28T19:00:00.000Z" }] });
    const r = await gabaritImMonde({ torName: "kraftstoffRepository.bewegungStornieren", feld: "bewegungId", phrase: "{bewegungId}" });
    expect(r.id).toBe("bw-a");
  });
  it("une Buchung d'une autre famille seule : MONDE, jamais elle", async () => {
    await S.sSet(FUELREQ_KEY, { anfragen: [], bewegungen: [
      { id: "bw-diff", maId: "m09", betrag: -12.5, grund: "tankbeleg_differenz", createdAt: "2026-11-28T18:30:00.000Z" }] });
    const r = await gabaritImMonde({ torName: "kraftstoffRepository.bewegungStornieren", feld: "bewegungId", phrase: "{bewegungId}" });
    expect(r.id).toBeUndefined();
    expect(r.monde).toMatch(/aucun Buchung/);
  });
});

describe("② rueckzahlungAnfordern : toute demande dont l'argent est parti", () => {
  const a5 = (status) => ({ id: `a5-${status}`, maId: "m09", name: "Mehmet Yıldız", grund: "Kraftstoff B02 · Anfrage 5 · exact",
    schicht: { baustelle: "VT2609-B02 Mannheim", datum: "2026-11-26" }, betragVorschlag: 350, betragFreigegeben: 350,
    status, createdAt: "2026-11-26T06:31:00.000Z" });
  const p = "{Anfrage nr 5 de Mehmet Yıldız (m09), VT2609-B02 Mannheim, 350 € libérés le 26.11}";
  it("l'Anfrage nr 5 au statut « beleg_erhalten » (au monde du 28.11) est offerte, comme à l'écran", async () => {
    await S.sSet(FUELREQ_KEY, { anfragen: [a5("beleg_erhalten")] });
    const r = await gabaritImMonde({ torName: "kraftstoffRepository.rueckzahlungAnfordern", feld: "anfrageId", phrase: p });
    expect(r.id).toBe("a5-beleg_erhalten");
  });
  it("une demande qui a déjà une Rückzahlung non stornée ne l'est plus ; stornée, elle l'est de nouveau", async () => {
    await S.sSet(FUELREQ_KEY, { anfragen: [a5("beleg_erhalten")], rueckzahlungen: [{ id: "rz1", anfrageId: "a5-beleg_erhalten", status: "offen" }] });
    expect((await gabaritImMonde({ torName: "kraftstoffRepository.rueckzahlungAnfordern", feld: "anfrageId", phrase: p })).id).toBeUndefined();
    await S.sSet(FUELREQ_KEY, { anfragen: [a5("beleg_erhalten")], rueckzahlungen: [{ id: "rz1", anfrageId: "a5-beleg_erhalten", status: "storniert" }] });
    expect((await gabaritImMonde({ torName: "kraftstoffRepository.rueckzahlungAnfordern", feld: "anfrageId", phrase: p })).id).toBe("a5-beleg_erhalten");
  });
  it("une demande refusée ou en attente ne l'est pas : rien n'a été versé", async () => {
    await S.sSet(FUELREQ_KEY, { anfragen: [a5("abgelehnt"), a5("eingereicht")] });
    const r = await gabaritImMonde({ torName: "kraftstoffRepository.rueckzahlungAnfordern", feld: "anfrageId", phrase: p });
    expect(r.id).toBeUndefined();
    expect(r.monde).toMatch(/aucun Anfrage/);
  });
});

describe("③ dateiId : la clef du fichier que l'écran frappe, par geste et par rang", () => {
  const ctx = (id) => ({ geste: { id, eingabe: {} }, tor: "kraftstoffRepository.tankbelegDirektAnlegen", akteur: { name: "Hakan Öz", drole: "kraftstoff" }, tag: "2026-11-30" });
  it("« {dateiId} » et « {dateiId2} » deviennent deux clefs stables du même geste", async () => {
    const r = await beschreibungenAufloesen({ dateiId: "{dateiId}", belegBetrag: 50 }, ctx("g1"), "kraftstoffRepository.tankbelegDirektAnlegen");
    expect(r.eingabe.dateiId).toBe("lauf4-datei:g1");
    const r2 = await beschreibungenAufloesen({ dateiId: "{dateiId2}" }, ctx("g1"), "kraftstoffRepository.belegErgaenzen");
    expect(r2.eingabe.dateiId).toBe("lauf4-datei:g1#2");
    expect(r.offen).toEqual([]);
  });
  it("deux gestes, deux fichiers : le dédoublonnage par dateiId ne fond plus deux dépôts en un", async () => {
    const a = await beschreibungenAufloesen({ dateiId: "{dateiId}" }, ctx("passage"), "kraftstoffRepository.tankbelegDirektAnlegen");
    const b = await beschreibungenAufloesen({ dateiId: "{dateiId}" }, ctx("falscher-akteur"), "kraftstoffRepository.tankbelegDirektAnlegen");
    expect(a.eingabe.dateiId).not.toBe(b.eingabe.dateiId);
  });
  it("une clef déjà portée par le geste passe telle quelle", async () => {
    const r = await beschreibungenAufloesen({ dateiId: "kfd-demo-5" }, ctx("g1"), "kraftstoffRepository.tankbelegDirektAnlegen");
    expect(r.eingabe.dateiId).toBe("kfd-demo-5");
  });
});

describe("④ le lecteur ln : la coquille {} n'est pas un Leistungsnachweis", () => {
  it("après phaseZuruecknehmen, la clef vidée ne se relit pas comme la dernière ligne", async () => {
    await S.sSet(LN_KEY, { "23.11-29.11.26|2|3": { status: "offen", baustelle: "VT2609-B02 Mannheim" }, "23.11-29.11.26|3|3": {} });
    const r = await LESER.ln({ schirm: "ln" }, { geste: { eingabe: {} }, tag: "2026-11-26", akteur: {} });
    expect(r.gefunden).toBe(true);
    expect(r.wert).toBe("23.11-29.11.26|2|3");
  });
  it("un registre fait de coquilles seules est vide", async () => {
    await S.sSet(LN_KEY, { "23.11-29.11.26|3|3": {} });
    const r = await LESER.ln({ schirm: "ln" }, { geste: { eingabe: {} }, tag: "2026-11-26", akteur: {} });
    expect(r.gefunden).toBe(false);
  });
});

describe("⑤ « refus introuvable dans la source » se juge selon l'essai du geste", () => {
  const juge = (id, motif) => spieler.refusSansPhrasePasst(id, motif);
  it("|monat-zu| : le refus du mois clos est le bon refus", () => {
    expect(juge("2026-12-03|unterkunft|monat-zu|unterkunftRepository.freigeben#kontrolle",
      "Monat 2026-11 ist geschlossen — Auszug nicht mehr möglich. Erst den Monatsabschluss öffnen.")).toBe(true);
    expect(juge("2026-12-03|unterkunft|monat-zu|unterkunftRepository.freigeben#kontrolle", "Grund ist Pflicht")).toBe(false);
  });
  // 07.11.2026 — verdict C.rel-m4 (instrument T1) : la règle ne doit prendre
  //  que le MOIS et sa CLÔTURE, sans négation. Les trois faux de sa sonde, et
  //  les vrais refus de mois clos de src/, mot pour mot.
  const MZ = "2026-12-03|lohn|monat-zu|x.y#kontrolle";
  it("|monat-zu| : les trois faux ne passent pas (le verrou du mois n'est pas éprouvé)", () => {
    expect(juge(MZ, "Ohne Grund wird nichts geschlossen")).toBe(false);
    expect(juge(MZ, "Monat ist nicht geschlossen")).toBe(false);
    expect(juge(MZ, "Vorgang bereits abgeschlossen")).toBe(false);
    expect(juge(MZ, "Diese Woche ist bereits abgeschlossen — der Abschluss wird nicht wiederholt")).toBe(false);
    expect(juge(MZ, "Diese Aufgabe ist abgeschlossen — keine Organisation mehr")).toBe(false);
  });
  // 07.11.2026 — mineur P4 du verdict C.rel-m4 (instrument T2) : la portée de
  //  la règle est BORNÉE. Le mot « Monat » et la clôture vivent dans la même
  //  phrase, à moins de quarante signes ; une phrase qui finit les sépare.
  //  22.11.2026 (M8) : repris de coord/l4-m4-t24 (7b82f8917f), absent de 1b24.
  it("|monat-zu| : la règle s'arrête à la phrase et à quarante signes", () => {
    expect(juge(MZ, "Monat offen. Ohne Grund wird nichts geschlossen")).toBe(false);
    expect(juge(MZ, "Monat offen! Der Vorgang ist geschlossen")).toBe(false);
    expect(juge(MZ, "Monat 2026-11 " + "x".repeat(45) + " geschlossen")).toBe(false);
    expect(juge(MZ, "Der Monat 2026-11 ist geschlossen. Monat wieder öffnen")).toBe(true);
  });
  it("|monat-zu| : les vrais refus de mois clos de la maison passent", () => {
    for (const m of ["Monat 2026-11 ist geschlossen — an diesem Nachweis ändert sich nichts mehr.",
      "Monat 2026-11 ist abgeschlossen — zuerst den Monat wieder öffnen", "Dieser Monat ist abgeschlossen",
      "Oktober 2026 — Monat abgeschlossen: keine Änderung mehr möglich.", "Lohnmonat abgeschlossen (2026-11)",
      "Löschen abgebrochen: abgeschlossener Lohnmonat", "Monat ist bereits geschlossen"])
      expect(juge(MZ, m)).toBe(true);
  });
  it("|ohne-grund| : la règle d'avant, mot pour mot — le refus parle du motif", () => {
    expect(juge("2026-11-26|kraftstoff|ohne-grund|kraftstoffRepository.ablehnen#kontrolle", "Grund ist Pflicht")).toBe(true);
    expect(juge("2026-11-26|kraftstoff|ohne-grund|kraftstoffRepository.ablehnen#kontrolle", "Monat 2026-11 ist geschlossen")).toBe(false);
  });
});
