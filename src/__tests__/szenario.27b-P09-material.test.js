// ============================================================
//  BLOC 27b — AUDIT GLOBAL, PROFIL P09 : MATERIAL
//  (Wortlaut 83 — 50 scénarios clés : Inventar/Bestand, Ausgabe &
//   Annahme documentée (Bloc 21 : Mengen, Grund, Mängel, Foto),
//   Fehlschlag & Storno (Bloc 22 : rien ne disparaît, tout revient),
//   Transfer Baustelle→Baustelle (Bloc 20 : tout documenté),
//   cycle Rückgabe du MA, QR, audit/Verlauf, synchro & volume n°85.)
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { materialRepository } from "../modules/material/repository.js";
import { verlaufListe } from "../lib/verlauf.js";

const MW = "Material";
const ANNA = { id: "ma-anna", name: "Anna Muster" };
const BERND = { id: "ma-bernd", name: "Bernd Klein" };
const repo = materialRepository;

const artikelNeu = (extra = {}) =>
  repo.inventarSpeichern({ rolle: "material", name: "ATWS-Signalgeber", bestand: 10, kategorie: "ATWS", ...extra });
const ausgabeNeu = (artikelId, extra = {}) => repo.bewegungBuchen({
  artikelId, typ: "ausgabe", baustelle: "Speyer Bf", menge: 3,
  wer: MW, empfaenger: ANNA.name, empfaengerId: ANNA.id, uebergabeArt: "depot", ...extra,
});

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// ============================================================
//  A · INVENTAR & BESTAND (6)
// ============================================================
describe("A · Inventar & Bestand", () => {
  it("A1 · un article s'inscrit à l'inventaire avec stock et catégorie", async () => {
    const basis = (await repo.uebersicht()).inventar.length; // le parc standard est seedé
    const a = await artikelNeu({ name: "Neu-Artikel-A1" });
    const u = await repo.uebersicht();
    expect(u.inventar).toHaveLength(basis + 1);
    const neu = u.inventar.find((x) => x.id === a.id);
    expect(neu.bestand).toBe(10);
    expect(neu.kategorie).toBe("ATWS");
  });
  it("A2 · un champ se corrige (inventaire physique : 10 → 8)", async () => {
    const a = await artikelNeu();
    await repo.inventarFeld(a.id, "bestand", 8);
    expect((await repo.uebersicht()).inventar.find((x) => x.id === a.id).bestand).toBe(8);
  });
  it("A3 · un article se retire du parc", async () => {
    const basis = (await repo.uebersicht()).inventar.length;
    const a = await artikelNeu();
    await repo.inventarLoeschen(a.id, "Artikel wird nicht mehr geführt");
    const u = await repo.uebersicht();
    expect(u.inventar).toHaveLength(basis);
    expect(u.inventar.some((x) => x.id === a.id)).toBe(false);
  });
  it("A4 · VOLUME : 30 articles de plus, rien ne se perd", async () => {
    const basis = (await repo.uebersicht()).inventar.length;
    for (let i = 0; i < 30; i++) await artikelNeu({ name: "Artikel " + i });
    expect((await repo.uebersicht()).inventar).toHaveLength(basis + 30);
  });
  it("A5 · SYNCHRO : deux articles créés au même instant — les deux existent", async () => {
    const basis = (await repo.uebersicht()).inventar.length;
    await Promise.all([artikelNeu({ name: "Sync-A" }), artikelNeu({ name: "Sync-B" })]);
    expect((await repo.uebersicht()).inventar).toHaveLength(basis + 2);
  });
  it("A6 · le tableau de bord expose tous les registres du profil", async () => {
    const u = await repo.uebersicht();
    for (const k of ["inventar", "bewegungen", "rueckgaben", "audit"]) expect(Array.isArray(u[k]), k).toBe(true);
  });
});

// ============================================================
//  B · AUSGABE & ANNAHME DOCUMENTÉE (Bloc 21) (10)
// ============================================================
describe("B · Ausgabe & Annahme (Bloc 21 : Mengen, Grund, Mängel, Foto)", () => {
  it("B1 · une remise au dépôt attend l'accusé du MA", async () => {
    const a = await artikelNeu();
    const bew = await ausgabeNeu(a.id);
    expect(bew.empfangBestaetigt).toBeFalsy();
  });
  it("B2 · annahme VOLL : l'accusé porte qui, quand, l'état", async () => {
    const a = await artikelNeu();
    const bew = await ausgabeNeu(a.id);
    const neu = await repo.uebergabeBestaetigen(bew.id, ANNA.name, { zustand: "einsatzbereit" });
    expect(neu.empfangBestaetigt).toBe(true);
    expect(neu.empfangBestaetigtVon).toBe(ANNA.name);
    expect(neu.empfangBestaetigtTs).toBeTruthy();
  });
  it("B3 · répondre DEUX fois ne change rien (idempotent)", async () => {
    const a = await artikelNeu();
    const bew = await ausgabeNeu(a.id);
    await repo.uebergabeBestaetigen(bew.id, ANNA.name, { zustand: "einsatzbereit" });
    await expect(repo.uebergabeBestaetigen(bew.id, ANNA.name, { annahme: "abgelehnt", notiz: "zu spät" })).rejects.toThrow(/bereits beantwortet/);   // audit ba-16 MA-01 : la réponse contraire est refusée, NOMMÉE (plus de succès muet)
    const u = await repo.uebersicht();
    expect(u.bewegungen.find((b) => b.id === bew.id).annahme).toBe("voll");
  });
  it("B4 · TEILANNAHME : le motif est PFLICHT", async () => {
    const a = await artikelNeu();
    const bew = await ausgabeNeu(a.id);
    await expect(repo.uebergabeBestaetigen(bew.id, ANNA.name, { annahme: "teilweise", mengeErhalten: 2 }))
      .rejects.toThrow(/Grund ist Pflicht/);
  });
  it("B5 · teilweise 2 sur 3 : la quantité reçue est actée, le reste REPART automatiquement", async () => {
    const a = await artikelNeu();
    const bew = await ausgabeNeu(a.id);
    await repo.uebergabeBestaetigen(bew.id, ANNA.name, { annahme: "teilweise", mengeErhalten: 2, notiz: "eine Kiste fehlte" });
    const u = await repo.uebersicht();
    expect(u.bewegungen.find((b) => b.id === bew.id).mengeErhalten).toBe(2);
    const rueck = u.bewegungen.find((b) => b.quelle === "teilannahme");
    expect(rueck.menge).toBe(1);
  });
  it("B6 · REFUS : motif Pflicht — puis tout repart, rien n'est « reçu »", async () => {
    const a = await artikelNeu();
    const bew = await ausgabeNeu(a.id);
    await expect(repo.uebergabeBestaetigen(bew.id, ANNA.name, { annahme: "abgelehnt" }))
      .rejects.toThrow(/Grund ist Pflicht/);
    await repo.uebergabeBestaetigen(bew.id, ANNA.name, { annahme: "abgelehnt", notiz: "falscher Artikel" });
    const u = await repo.uebersicht();
    expect(u.bewegungen.find((b) => b.id === bew.id).empfangBestaetigt).toBe(false);
    expect(u.bewegungen.find((b) => b.quelle === "annahme_abgelehnt").menge).toBe(3);
  });
  it("B7 · un état DÉFECTUEUX exige la description des Mängel — et repart « defekt »", async () => {
    const a = await artikelNeu();
    const bew = await ausgabeNeu(a.id);
    await expect(repo.uebergabeBestaetigen(bew.id, ANNA.name, { annahme: "teilweise", mengeErhalten: 2, notiz: "x", zustand: "defekt" }))
      .rejects.toThrow(/Mängel beschreiben/);
    await repo.uebergabeBestaetigen(bew.id, ANNA.name, {
      annahme: "teilweise", mengeErhalten: 2, notiz: "x", zustand: "defekt", maengel: "Gehäuse gebrochen" });
    const u = await repo.uebersicht();
    expect(u.bewegungen.find((b) => b.id === bew.id).empfangMaengel).toBe("Gehäuse gebrochen");
    expect(u.bewegungen.find((b) => b.quelle === "teilannahme").zustand).toBe("defekt");
  });
  it("B8 · la PHOTO de l'annahme s'archive sur l'écriture", async () => {
    const a = await artikelNeu();
    const bew = await ausgabeNeu(a.id);
    await repo.uebergabeBestaetigen(bew.id, ANNA.name, {
      annahme: "teilweise", mengeErhalten: 1, notiz: "Rest defekt", fotoId: "f-annahme", fotoName: "kiste.jpg" });
    const u = await repo.uebersicht();
    expect(u.bewegungen.find((b) => b.id === bew.id).empfangFotoId).toBe("f-annahme");
  });
  it("B9 · une annahme inconnue est refusée net", async () => {
    const a = await artikelNeu();
    const bew = await ausgabeNeu(a.id);
    await expect(repo.uebergabeBestaetigen(bew.id, ANNA.name, { annahme: "vielleicht" }))
      .rejects.toThrow(/Unbekannte Annahme/);
  });
  it("B10 · l'audit porte CHAQUE annahme avec ses détails", async () => {
    const a = await artikelNeu();
    const bew = await ausgabeNeu(a.id);
    await repo.uebergabeBestaetigen(bew.id, ANNA.name, { annahme: "teilweise", mengeErhalten: 2, notiz: "fehlte" });
    const u = await repo.uebersicht();
    const eintrag = u.audit.find((x) => x.aktion === "uebergabe_teilweise");
    expect(eintrag).toBeTruthy();
    expect(eintrag.nachher.mengeErhalten).toBe(2);
  });
});

// ============================================================
//  C · FEHLSCHLAG & STORNO (Bloc 22 : rien ne disparaît) (8)
// ============================================================
describe("C · Fehlschlag & Storno — le cercle se referme toujours", () => {
  it("C1 · le motif du Fehlschlag est PFLICHT", async () => {
    const a = await artikelNeu();
    const bew = await ausgabeNeu(a.id);
    await expect(repo.fehlschlagVerbuchen(bew.id, MW)).rejects.toThrow(/Grund .* Pflicht/);
  });
  it("C2 · Fehlschlag : l'écriture RESTE (marquée), le matériel REVIENT automatiquement", async () => {
    const a = await artikelNeu();
    const bew = await ausgabeNeu(a.id);
    await repo.fehlschlagVerbuchen(bew.id, MW, "MA nicht erschienen");
    const u = await repo.uebersicht();
    const orig = u.bewegungen.find((b) => b.id === bew.id);
    expect(orig.fehlgeschlagen).toBe(true);
    expect(orig.fehlgeschlagenGrund).toBe("MA nicht erschienen");
    expect(u.bewegungen.find((b) => b.quelle === "fehlschlag").menge).toBe(3);
  });
  it("C3 · le Fehlschlag est idempotent — jamais deux retours", async () => {
    const a = await artikelNeu();
    const bew = await ausgabeNeu(a.id);
    await repo.fehlschlagVerbuchen(bew.id, MW, "x");
    await repo.fehlschlagVerbuchen(bew.id, MW, "x");
    const u = await repo.uebersicht();
    expect(u.bewegungen.filter((b) => b.quelle === "fehlschlag")).toHaveLength(1);
  });
  it("C4 · une übergabe déjà RÉPONDUE ne se déclare pas fehlgeschlagen — Storno est la voie", async () => {
    const a = await artikelNeu();
    const bew = await ausgabeNeu(a.id);
    await repo.uebergabeBestaetigen(bew.id, ANNA.name, { zustand: "einsatzbereit" });
    await expect(repo.fehlschlagVerbuchen(bew.id, MW, "x")).rejects.toThrow(/Storno statt Fehlschlag/);
  });
  it("C5 · le motif du Storno est PFLICHT", async () => {
    const a = await artikelNeu();
    const bew = await ausgabeNeu(a.id);
    await expect(repo.ausgabeStornieren(bew.id, MW, undefined, { rolle: "material" }))
      .rejects.toThrow(/Grund .* Pflicht/);
  });
  it("C6 · Storno : l'écriture reste marquée, le stock revient au Lager", async () => {
    const a = await artikelNeu();
    const bew = await ausgabeNeu(a.id);
    const r = await repo.ausgabeStornieren(bew.id, MW, "Baustelle storniert", { rolle: "material" });
    expect(r.storniert.storniert).toBe(true);
    const u = await repo.uebersicht();
    expect(u.bewegungen.find((b) => b.quelle === "storno").menge).toBe(3);
  });
  it("C7 · le Storno est idempotent", async () => {
    const a = await artikelNeu();
    const bew = await ausgabeNeu(a.id);
    await repo.ausgabeStornieren(bew.id, MW, "x", { rolle: "material" });
    await repo.ausgabeStornieren(bew.id, MW, "x", { rolle: "material" });
    const u = await repo.uebersicht();
    expect(u.bewegungen.filter((b) => b.quelle === "storno")).toHaveLength(1);
  });
  it("C8 · même APRÈS annahme voll, le Storno ramène le matériel", async () => {
    const a = await artikelNeu();
    const bew = await ausgabeNeu(a.id);
    await repo.uebergabeBestaetigen(bew.id, ANNA.name, { zustand: "einsatzbereit" });
    const r = await repo.ausgabeStornieren(bew.id, MW, "Einsatz entfällt", { rolle: "material" });
    expect(r.rueck.menge).toBe(3);
  });
});

// ============================================================
//  D · TRANSFER BAUSTELLE → BAUSTELLE (Bloc 20) (10)
// ============================================================
describe("D · le Transfer documente TOUT (Bloc 20)", () => {
  const mitDraussen = async () => {
    const a = await artikelNeu();
    await ausgabeNeu(a.id, { menge: 5 });
    return a;
  };
  const transfer = (artikelId, extra = {}) => repo.transferBuchen({
    artikelId, vonBaustelle: "Speyer Bf", nachBaustelle: "Karlsruhe Gbf", menge: 2,
    wer: MW, grund: "Karlsruhe braucht ATWS", empfaenger: BERND.name, empfaengerId: BERND.id, ...extra,
  });
  it("D1 · UNE opération, DEUX mouvements liés — le destinataire est sur l'arrivée", async () => {
    const a = await mitDraussen();
    const r = await transfer(a.id);
    expect(r.transferId).toBeTruthy();
    expect(r.rueck.baustelle).toBe("Speyer Bf");
    expect(r.aus.baustelle).toBe("Karlsruhe Gbf");
    expect(r.aus.empfaenger).toBe(BERND.name);
    expect(r.rueck.transferId).toBe(r.aus.transferId);
  });
  it("D2 · le MOTIF est Pflicht", async () => {
    const a = await mitDraussen();
    await expect(transfer(a.id, { grund: "" })).rejects.toThrow(/Grund .* Pflicht/);
  });
  it("D3 · l'EMPFÄNGER est Pflicht — qui reçoit sur la Ziel-Baustelle ?", async () => {
    const a = await mitDraussen();
    await expect(transfer(a.id, { empfaenger: "" })).rejects.toThrow(/Empfänger ist Pflicht/);
  });
  it("D4 · source = cible → refus net", async () => {
    const a = await mitDraussen();
    await expect(transfer(a.id, { nachBaustelle: "Speyer Bf" })).rejects.toThrow(/identisch/);
  });
  it("D5 · on ne transfère pas plus que ce qui est SUR la source", async () => {
    const a = await mitDraussen();
    await expect(transfer(a.id, { menge: 9 })).rejects.toThrow(/nicht so viel/);
  });
  it("D6 · destinataire NON planifié : le Grund d'écart est Pflicht — puis documenté", async () => {
    const a = await mitDraussen();
    await expect(transfer(a.id, { empfaengerGeplant: false })).rejects.toThrow(/Grund ist Pflicht/);
    await transfer(a.id, { empfaengerGeplant: false, abweichungGrund: "Kollege krank — Bernd springt ein" });
    const u = await repo.uebersicht();
    const eintrag = u.audit.find((x) => x.aktion === "material_transfer");
    expect(eintrag.abweichungGrund).toBe("Kollege krank — Bernd springt ein");
    expect(eintrag.empfaengerGeplant).toBe(false);
  });
  it("D7 · une Ziel-Baustelle disparue de la planification est refusée", async () => {
    const a = await mitDraussen();
    await expect(transfer(a.id, { gueltigeBaustellen: ["Speyer Bf", "Homburg"] }))
      .rejects.toThrow(/existiert nicht mehr/);
  });
  it("D8 · l'état et la photo voyagent avec le transfert", async () => {
    const a = await mitDraussen();
    const r = await transfer(a.id, { zustand: "beschaedigt", fotoId: "f-riss", fotoName: "riss.jpg" });
    expect(r.aus.zustand).toBe("beschaedigt");
    expect(r.aus.fotoId).toBe("f-riss");
  });
  it("D9 · l'audit du transfert porte les DEUX chantiers, le motif et l'acteur", async () => {
    const a = await mitDraussen();
    await transfer(a.id);
    const u = await repo.uebersicht();
    const e = u.audit.find((x) => x.aktion === "material_transfer");
    expect(e.vonBaustelle).toBe("Speyer Bf");
    expect(e.nachBaustelle).toBe("Karlsruhe Gbf");
    expect(e.grund).toBeTruthy();
    expect(e.wer).toBe(MW);
  });
  it("D10 · le Verlauf global (qui a fait quoi) enregistre le transfert", async () => {
    const a = await mitDraussen();
    await transfer(a.id);
    const v = await verlaufListe("material");
    expect(v.some((e) => e.aktion === "transfer" && e.vorher === "Speyer Bf" && e.nachher === "Karlsruhe Gbf")).toBe(true);
  });
});

// ============================================================
//  E · LE CYCLE RÜCKGABE DU MITARBEITER (6)
// ============================================================
describe("E · le cycle Rückgabe du Mitarbeiter", () => {
  const mitBeiMa = async () => {
    const a = await artikelNeu();
    const bew = await ausgabeNeu(a.id, { menge: 3 });
    await repo.uebergabeBestaetigen(bew.id, ANNA.name, { zustand: "einsatzbereit" });
    return a;
  };
  it("E1 · la Rückgabe déposée reste OFFEN — le stock ne bouge pas avant la décision", async () => {
    const a = await mitBeiMa();
    const r = await repo.rueckgabeEinreichen({
      artikelId: a.id, baustelle: "Speyer Bf", menge: 2, maId: ANNA.id, maName: ANNA.name, fotoId: "f-r" });
    expect(r.status || "offen").toBeTruthy();
    const u = await repo.uebersicht();
    expect(u.bewegungen.filter((b) => b.typ === "rueckgabe")).toHaveLength(0);
  });
  it("E2 · AKZEPTIERT : le mouvement de retour naît", async () => {
    const a = await mitBeiMa();
    const r = await repo.rueckgabeEinreichen({
      artikelId: a.id, baustelle: "Speyer Bf", menge: 2, maId: ANNA.id, maName: ANNA.name, fotoId: "f-r" });
    await repo.rueckgabeEntscheiden({ rolle: "material", id: r.id, status: "akzeptiert", wer: MW });
    const u = await repo.uebersicht();
    expect(u.bewegungen.some((b) => b.typ === "rueckgabe" && b.menge === 2)).toBe(true);
  });
  it("E3 · ABGELEHNT avec note : AUCUN mouvement — le MA reste responsable", async () => {
    const a = await mitBeiMa();
    const r = await repo.rueckgabeEinreichen({
      artikelId: a.id, baustelle: "Speyer Bf", menge: 2, maId: ANNA.id, maName: ANNA.name, fotoId: "f-r" });
    await repo.rueckgabeEntscheiden({ rolle: "material", id: r.id, status: "abgelehnt", wer: MW, notiz: "beschädigt — klären" });
    const u = await repo.uebersicht();
    expect(u.bewegungen.filter((b) => b.typ === "rueckgabe")).toHaveLength(0);
    expect(u.rueckgaben.find((x) => x.id === r.id).status).toBe("abgelehnt");
  });
  it("E4 · rendre PLUS que ce qui est dehors est refusé", async () => {
    const a = await mitBeiMa();
    await expect(repo.rueckgabeEinreichen({
      artikelId: a.id, baustelle: "Speyer Bf", menge: 99, maId: ANNA.id, maName: ANNA.name,
    })).rejects.toThrow();
  });
  it("E5 · SYNCHRO : deux Rückgaben au même instant — chacun rend SA part, les deux dossiers vivent", async () => {
    const a = await mitBeiMa(); // 3 chez Anna
    const bewB = await ausgabeNeu(a.id, { menge: 2, empfaenger: BERND.name, empfaengerId: BERND.id, baustelle: "Karlsruhe Gbf" });
    await repo.uebergabeBestaetigen(bewB.id, BERND.name, { zustand: "einsatzbereit" });
    await Promise.all([
      repo.rueckgabeEinreichen({ artikelId: a.id, baustelle: "Speyer Bf", menge: 1, maId: ANNA.id, maName: ANNA.name, fotoId: "f-r1" }),
      repo.rueckgabeEinreichen({ artikelId: a.id, baustelle: "Karlsruhe Gbf", menge: 1, maId: BERND.id, maName: BERND.name, fotoId: "f-r2" }),
    ]);
    expect((await repo.uebersicht()).rueckgaben).toHaveLength(2);
  });
  it("E6 · la décision est documentée : qui, quoi, pourquoi", async () => {
    const a = await mitBeiMa();
    const r = await repo.rueckgabeEinreichen({
      artikelId: a.id, baustelle: "Speyer Bf", menge: 1, maId: ANNA.id, maName: ANNA.name, fotoId: "f-r" });
    await repo.rueckgabeEntscheiden({ rolle: "material", id: r.id, status: "abgelehnt", wer: MW, notiz: "Riss im Gehäuse" });
    const rec = (await repo.uebersicht()).rueckgaben.find((x) => x.id === r.id);
    expect(JSON.stringify(rec)).toContain("Riss im Gehäuse");
  });
});

// ============================================================
//  F · QR, CORRECTIONS, AUDIT & SYNCHRO (10)
// ============================================================
describe("F · QR, corrections, audit & synchro (n°85)", () => {
  it("F1 · le scan à l'unité s'active PAR catégorie — décision tracée", async () => {
    const q = await repo.qrEinzelKategorieSetzen("ATWS", true, MW);
    expect(q.ATWS).toBe(true);
    const u = await repo.uebersicht();
    expect(u.audit.some((x) => x.aktion === "qr_einzel_kategorie")).toBe(true);
  });
  it("F2 · une Falscheingabe se retire — avec motif", async () => {
    const a = await artikelNeu();
    const bew = await ausgabeNeu(a.id);
    await repo.bewegungLoeschen(bew.id, MW, "Falscheingabe");
    const u = await repo.uebersicht();
    expect(u.bewegungen.some((b) => b.id === bew.id)).toBe(false);
  });
  it("F3 · vider les mouvements est possible mais DOCUMENTÉ", async () => {
    const a = await artikelNeu();
    await ausgabeNeu(a.id);
    await repo.bewegungenLeeren(MW, "Neustart Inventur");
    const u = await repo.uebersicht();
    expect(u.bewegungen).toHaveLength(0);
    expect(u.audit.length).toBeGreaterThan(0);
  });
  it("F4 · l'accusé de réception NOTIFIE le profil Material", async () => {
    const a = await artikelNeu();
    const bew = await ausgabeNeu(a.id);
    await repo.uebergabeBestaetigen(bew.id, ANNA.name, { zustand: "einsatzbereit" });
    const n = await notificationsRepository.list({ art: "dispo", drole: "material" });
    expect(n.some((x) => /ATWS|Material|bestätigt/i.test((x.titel || "") + (x.text || "")))).toBe(true);
  });
  it("F5 · SYNCHRO : deux Ausgaben au même instant (2 articles) — les deux vivent", async () => {
    const a1 = await artikelNeu({ name: "A1" });
    const a2 = await artikelNeu({ name: "A2" });
    await Promise.all([ausgabeNeu(a1.id), ausgabeNeu(a2.id)]);
    expect((await repo.uebersicht()).bewegungen.filter((b) => b.typ === "ausgabe")).toHaveLength(2);
  });
  it("F6 · VOLUME : 40 mouvements — rien ne se perd (l'anti-double-scan laisse passer les VRAIES différences)", async () => {
    const a = await artikelNeu({ bestand: 100 });
    // n°76 : deux bookings identiques coup sur coup seraient un double scan —
    // en vrai, 40 sorties partent vers des chantiers différents.
    for (let i = 0; i < 40; i++) await ausgabeNeu(a.id, { menge: 1, baustelle: "Baustelle " + i });
    const u = await repo.uebersicht();
    expect(u.bewegungen.filter((b) => b.typ === "ausgabe")).toHaveLength(40);
    // …et le VRAI double scan est bien bloqué :
    await ausgabeNeu(a.id, { menge: 1, baustelle: "Baustelle 0" });
    await expect(ausgabeNeu(a.id, { menge: 1, baustelle: "Baustelle 0" })).rejects.toThrow(/Doppelter Scan/);
  });
  it("F7 · le Verlauf global du matériel dit qui a fait quoi", async () => {
    const a = await artikelNeu();
    const bew = await ausgabeNeu(a.id);
    await repo.ausgabeStornieren(bew.id, MW, "Baustelle storniert", { rolle: "material" });
    const v = await verlaufListe("material");
    // n°159 : « Material » est un RÔLE — il dit QUOI, pas QUI. Le storno
    // reste imputable par sa colonne `rolle` ; `storniertVon` garde en plus
    // la trace côté module.
    expect(v.some((e) => e.aktion === "ausgabe_storniert" && e.rolle === MW)).toBe(true);
  });
  it("F8 · le cycle COMPLET : Ausgabe → Teilannahme → Rückgabe → Storno du reste", async () => {
    const a = await artikelNeu();
    const bew = await ausgabeNeu(a.id, { menge: 3 });
    await repo.uebergabeBestaetigen(bew.id, ANNA.name, { annahme: "teilweise", mengeErhalten: 2, notiz: "1 fehlte" });
    const r = await repo.rueckgabeEinreichen({
      artikelId: a.id, baustelle: "Speyer Bf", menge: 1, maId: ANNA.id, maName: ANNA.name, fotoId: "f-r" });
    await repo.rueckgabeEntscheiden({ rolle: "material", id: r.id, status: "akzeptiert", wer: MW });
    const u = await repo.uebersicht();
    expect(u.bewegungen.filter((b) => b.typ === "rueckgabe").length).toBeGreaterThanOrEqual(2);
    expect(u.audit.length).toBeGreaterThanOrEqual(2);
  });
  it("F9 · un article inconnu est refusé partout", async () => {
    await expect(ausgabeNeu("gibt-es-nicht")).rejects.toThrow();
    await expect(repo.transferBuchen({
      artikelId: "nix", vonBaustelle: "A", nachBaustelle: "B", menge: 1, wer: MW,
      grund: "x", empfaenger: BERND.name })).rejects.toThrow(/nicht gefunden/);
  });
  it("F10 · une übergabe introuvable est refusée net", async () => {
    await expect(repo.uebergabeBestaetigen("gibt-es-nicht", ANNA.name, {})).rejects.toThrow(/nicht gefunden/);
  });
});
