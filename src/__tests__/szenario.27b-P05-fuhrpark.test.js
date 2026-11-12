// ============================================================
//  BLOC 27b — AUDIT GLOBAL, PROFIL P05 : FUHRPARK
//  (Wortlaut 83 — 50 scénarios clés : parc, TÜV/Wartung, Zuordnung
//   Auto↔MA par périodes, Ereignisse & pannes chiffrées, documents,
//   assurances, Kfz-Kosten, Führerscheine, protocoles de remise,
//   demandes de véhicule, notifications & synchronisation n°85.)
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { fuhrparkRepository } from "../modules/fuhrpark/repository.js";
import { tuevInfo, fahrzeugNutzungssperre, historieVon, wartungFaellig } from "../modules/fuhrpark/logic.js";
import { sammleDokumente } from "../modules/datencenter/logic.js";

const AKTEUR = "Fuhrpark";
const ANNA = { id: "ma-anna", name: "Anna Muster" };
const BERND = { id: "ma-bernd", name: "Bernd Klein" };
const inTagen = (t) => new Date(Date.now() + t * 86400000).toISOString().slice(0, 10);
const txt = (n) => (n.titel || "") + " " + (n.text || "");

const auto = (extra = {}) => fuhrparkRepository.speichern({
  kennzeichen: "GG-JS " + Math.random().toString(36).slice(2, 6).toUpperCase(),
  typ: "auto", verbrauch: "7.5", tuevBis: inTagen(300), ...extra,
});

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// ============================================================
//  A · LE PARC ET LE TÜV (8)
// ============================================================
describe("A · le parc et le TÜV", () => {
  it("A1 · le cockpit cite tous les véhicules de l'entreprise — Auto et Bus", async () => {
    await auto({ kennzeichen: "GG-JS 1" });
    await auto({ kennzeichen: "GG-JS 2", typ: "bus", verbrauch: "12" });
    const fp = await fuhrparkRepository.uebersicht();
    expect(fp.fahrzeuge).toHaveLength(2);
    expect(+fp.fahrzeuge.find((f) => f.typ === "bus").verbrauch).toBe(12);
  });
  it("A2 · un TÜV expiré est détecté", async () => {
    const alt = await auto({ tuevBis: "2020-01-01" });
    const fp = await fuhrparkRepository.uebersicht();
    expect(tuevInfo(fp.fahrzeuge.find((f) => f.id === alt.id).tuevBis).stufe).toBe("abgelaufen");
  });
  it("A3 · TÜV expiré → l'affectation est BLOQUÉE", async () => {
    const alt = await auto({ tuevBis: "2020-01-01" });
    const fp = await fuhrparkRepository.uebersicht();
    expect(fahrzeugNutzungssperre(fp.fahrzeuge.find((f) => f.id === alt.id))).toBeTruthy();
  });
  it("A4 · un TÜV proche est SIGNALÉ sans bloquer (Wartung fällig)", async () => {
    const bald = await auto({ tuevBis: inTagen(20) });
    const fp = await fuhrparkRepository.uebersicht();
    const f = fp.fahrzeuge.find((x) => x.id === bald.id);
    expect(fahrzeugNutzungssperre(f)).toBeFalsy();
    expect(wartungFaellig(fp.fahrzeuge).map((x) => x.fahrzeug.id)).toContain(bald.id);
  });
  it("A5 · après le contrôle (nouveau TÜV), le véhicule redevient affectable", async () => {
    const alt = await auto({ kennzeichen: "GG-JS 4", tuevBis: "2020-01-01" });
    await fuhrparkRepository.speichern({ id: alt.id, kennzeichen: "GG-JS 4", typ: "auto", tuevBis: inTagen(365) });
    const fp = await fuhrparkRepository.uebersicht();
    expect(fahrzeugNutzungssperre(fp.fahrzeuge.find((f) => f.id === alt.id))).toBeFalsy();
  });
  it("A6 · éditer un véhicule ne le duplique pas", async () => {
    const fz = await auto({ kennzeichen: "GG-JS 7" });
    await fuhrparkRepository.speichern({ id: fz.id, kennzeichen: "GG-JS 7", typ: "auto", verbrauch: "8.1" });
    const fp = await fuhrparkRepository.uebersicht();
    expect(fp.fahrzeuge).toHaveLength(1);
    expect(+fp.fahrzeuge[0].verbrauch).toBe(8.1);
  });
  it("A7 · un véhicule vendu se supprime", async () => {
    const fz = await auto();
    await fuhrparkRepository.loeschen(fz.id, null, { grund: "Banc: geprüfte Löschung" });
    expect((await fuhrparkRepository.uebersicht()).fahrzeuge).toHaveLength(0);
  });
  it("A8 · VOLUME : 10 véhicules, rien ne se perd", async () => {
    for (let i = 0; i < 10; i++) await auto({ kennzeichen: "GG-XX " + i });
    expect((await fuhrparkRepository.uebersicht()).fahrzeuge).toHaveLength(10);
  });
});

// ============================================================
//  B · ZUORDNUNG AUTO ↔ MITARBEITER (8)
// ============================================================
describe("B · la Zuordnung Auto ↔ Mitarbeiter", () => {
  it("B1 · des périodes précises — une seule ouverte à la fois par véhicule", async () => {
    const fz = await auto();
    // P1-033 (décision le propriétaire 07.08) : la Zuordnung exige un permis
    // valable — les fixtures le posent, comme la vraie Verwaltung le ferait.
    await fuhrparkRepository.fuehrerscheinSetzen(ANNA.id, { nummer: "B-" + String(ANNA.id), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnungPeriodeSpeichern({
      fahrzeugId: fz.id, mitarbeiterId: ANNA.id, mitarbeiterName: ANNA.name,
      von: "2026-07-01", bis: "2026-07-15", akteur: AKTEUR });
    await fuhrparkRepository.fuehrerscheinSetzen(BERND.id, { nummer: "B-" + String(BERND.id), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnungPeriodeSpeichern({
      fahrzeugId: fz.id, mitarbeiterId: BERND.id, mitarbeiterName: BERND.name,
      von: "2026-07-16", bis: null, akteur: AKTEUR });
    const hist = historieVon((await fuhrparkRepository.uebersicht()).zuordnungen, fz.id);
    expect(hist).toHaveLength(2);
    expect(hist.filter((z) => !z.bis)).toHaveLength(1);
  });
  it("B2 · chaque Zuordnung porte son AUTEUR et sa date", async () => {
    const fz = await auto();
    await fuhrparkRepository.fuehrerscheinSetzen(ANNA.id, { nummer: "B-" + String(ANNA.id), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnungPeriodeSpeichern({
      fahrzeugId: fz.id, mitarbeiterId: ANNA.id, mitarbeiterName: ANNA.name, von: "2026-07-01", bis: null, akteur: AKTEUR });
    const hist = historieVon((await fuhrparkRepository.uebersicht()).zuordnungen, fz.id);
    expect(hist.every((z) => z.zugeordnetVon === AKTEUR && z.zugeordnetAm)).toBe(true);
  });
  it("B3 · une période se corrige (le conducteur part plus tôt)", async () => {
    const fz = await auto();
    await fuhrparkRepository.fuehrerscheinSetzen(ANNA.id, { nummer: "B-" + String(ANNA.id), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnungPeriodeSpeichern({
      fahrzeugId: fz.id, mitarbeiterId: ANNA.id, mitarbeiterName: ANNA.name, von: "2026-07-01", bis: "2026-07-15", akteur: AKTEUR });
    let hist = historieVon((await fuhrparkRepository.uebersicht()).zuordnungen, fz.id);
    const z = hist.find((x) => x.mitarbeiterId === ANNA.id);
    await fuhrparkRepository.zuordnungPeriodeBearbeiten({ id: z.id, von: "2026-07-01", bis: "2026-07-10" });
    hist = historieVon((await fuhrparkRepository.uebersicht()).zuordnungen, fz.id);
    expect(hist.find((x) => x.id === z.id).bis.slice(0, 10)).toBe("2026-07-10");
  });
  it("B4 · deux conducteurs ne se chevauchent JAMAIS sur le même véhicule", async () => {
    const fz = await auto();
    await fuhrparkRepository.fuehrerscheinSetzen(ANNA.id, { nummer: "B-" + String(ANNA.id), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnungPeriodeSpeichern({
      fahrzeugId: fz.id, mitarbeiterId: ANNA.id, mitarbeiterName: ANNA.name, von: "2026-07-01", bis: "2026-07-10", akteur: AKTEUR });
    await fuhrparkRepository.fuehrerscheinSetzen(BERND.id, { nummer: "B-" + String(BERND.id), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnungPeriodeSpeichern({
      fahrzeugId: fz.id, mitarbeiterId: BERND.id, mitarbeiterName: BERND.name, von: "2026-07-16", bis: null, akteur: AKTEUR });
    const hist = historieVon((await fuhrparkRepository.uebersicht()).zuordnungen, fz.id);
    const annaBis = new Date(hist.find((z) => z.mitarbeiterId === ANNA.id).bis);
    const berndVon = new Date(hist.find((z) => z.mitarbeiterId === BERND.id).von);
    expect(annaBis <= berndVon).toBe(true);
  });
  it("B5 · une période saisie par erreur se supprime", async () => {
    const fz = await auto();
    await fuhrparkRepository.fuehrerscheinSetzen(BERND.id, { nummer: "B-" + String(BERND.id), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnungPeriodeSpeichern({
      fahrzeugId: fz.id, mitarbeiterId: BERND.id, mitarbeiterName: BERND.name, von: "2026-06-01", bis: "2026-06-05", akteur: AKTEUR });
    const hist = historieVon((await fuhrparkRepository.uebersicht()).zuordnungen, fz.id);
    await fuhrparkRepository.zuordnungPeriodeLoeschen({ id: hist[0].id, grund: "Banc: geprüfte Löschung" });
    expect(historieVon((await fuhrparkRepository.uebersicht()).zuordnungen, fz.id)).toHaveLength(0);
  });
  it("B6 · l'historique se lit PAR véhicule — pas de mélange", async () => {
    const f1 = await auto({ kennzeichen: "GG-A 1" });
    const f2 = await auto({ kennzeichen: "GG-A 2" });
    await fuhrparkRepository.fuehrerscheinSetzen(ANNA.id, { nummer: "B-" + String(ANNA.id), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnungPeriodeSpeichern({
      fahrzeugId: f1.id, mitarbeiterId: ANNA.id, mitarbeiterName: ANNA.name, von: "2026-07-01", bis: null, akteur: AKTEUR });
    const fp = await fuhrparkRepository.uebersicht();
    expect(historieVon(fp.zuordnungen, f1.id)).toHaveLength(1);
    expect(historieVon(fp.zuordnungen, f2.id)).toHaveLength(0);
  });
  it("B7 · la Zuordnung simple (zuordnen) ouvre une période au conducteur", async () => {
    const fz = await auto();
    await fuhrparkRepository.fuehrerscheinSetzen(ANNA.id, { nummer: "B-" + String(ANNA.id), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnen({ fahrzeugId: fz.id, mitarbeiterId: ANNA.id, mitarbeiterName: ANNA.name, akteur: AKTEUR });
    const hist = historieVon((await fuhrparkRepository.uebersicht()).zuordnungen, fz.id);
    expect(hist.length).toBeGreaterThan(0);
    expect(hist.some((z) => z.mitarbeiterId === ANNA.id)).toBe(true);
  });
  it("B8 · SYNCHRO : deux Zuordnungen au même instant (2 véhicules) — les deux restent", async () => {
    const f1 = await auto({ kennzeichen: "GG-B 1" });
    const f2 = await auto({ kennzeichen: "GG-B 2" });
    // P1-033 : les deux conducteurs ont un permis valable avant l'affectation.
    await fuhrparkRepository.fuehrerscheinSetzen(ANNA.id, { nummer: "B-" + ANNA.id, klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.fuehrerscheinSetzen(BERND.id, { nummer: "B-" + BERND.id, klassen: "B", gueltigBis: "2030-12-31" });
    await Promise.all([
      fuhrparkRepository.zuordnungPeriodeSpeichern({
        fahrzeugId: f1.id, mitarbeiterId: ANNA.id, mitarbeiterName: ANNA.name, von: "2026-07-01", bis: null, akteur: AKTEUR }),
      fuhrparkRepository.zuordnungPeriodeSpeichern({
        fahrzeugId: f2.id, mitarbeiterId: BERND.id, mitarbeiterName: BERND.name, von: "2026-07-01", bis: null, akteur: AKTEUR }),
    ]);
    const fp = await fuhrparkRepository.uebersicht();
    expect(fp.zuordnungen).toHaveLength(2);
  });
});

// ============================================================
//  C · EREIGNISSE, PANNES & DEMANDES DE VÉHICULE (8)
// ============================================================
describe("C · Ereignisse, pannes chiffrées & demandes de véhicule", () => {
  it("C1 · un Ereignis (Unfall) s'enregistre avec date, description, acteur", async () => {
    const fz = await auto();
    const ev = await fuhrparkRepository.ereignisSpeichern({
      fahrzeugId: fz.id, typ: "unfall", datum: "2026-08-04", beschreibung: "Kratzer Stoßstange", wer: AKTEUR, kosten: 0 });
    const fp = await fuhrparkRepository.uebersicht();
    expect(fp.ereignisse.find((e) => e.id === ev.id).beschreibung).toBe("Kratzer Stoßstange");
  });
  it("C2 · un Ereignis saisi à tort se retire", async () => {
    const fz = await auto();
    const ev = await fuhrparkRepository.ereignisSpeichern({
      fahrzeugId: fz.id, typ: "unfall", datum: "2026-08-04", beschreibung: "Irrtum", wer: AKTEUR });
    await fuhrparkRepository.ereignisLoeschen({ id: ev.id, grund: "Banc: geprüfte Löschung" });
    expect((await fuhrparkRepository.uebersicht()).ereignisse.some((e) => e.id === ev.id)).toBe(false);
  });
  it("C3 · une panne signalée par un MA entre au registre", async () => {
    const fz = await auto();
    const p = await fuhrparkRepository.panneMelden({
      fahrzeugId: fz.id, maId: ANNA.id, maName: ANNA.name, beschreibung: "Motorkontrollleuchte" });
    expect((await fuhrparkRepository.uebersicht()).ereignisse.some((e) => e.id === p.id)).toBe(true);
  });
  it("C4 · impossible de remonter une panne à la direction SANS chiffrage", async () => {
    const fz = await auto();
    const p = await fuhrparkRepository.panneMelden({
      fahrzeugId: fz.id, maId: ANNA.id, maName: ANNA.name, beschreibung: "Bremsen" });
    await expect(fuhrparkRepository.panneStatusSetzen(p.id, { panneStatus: "an_leitung" })).rejects.toThrow();
  });
  it("C5 · le cycle complet de la panne : chiffrée → direction → close, coût conservé", async () => {
    const fz = await auto();
    const p = await fuhrparkRepository.panneMelden({
      fahrzeugId: fz.id, maId: ANNA.id, maName: ANNA.name, beschreibung: "Kupplung" });
    await fuhrparkRepository.panneStatusSetzen(p.id, { panneStatus: "geschaetzt", kosten: 780 });
    await fuhrparkRepository.panneStatusSetzen(p.id, { panneStatus: "an_leitung" });
    await fuhrparkRepository.panneStatusSetzen(p.id, { panneStatus: "erledigt" });
    const nach = (await fuhrparkRepository.uebersicht()).ereignisse.find((e) => e.id === p.id);
    expect(nach.panneStatus).toBe("erledigt");
    expect(nach.kosten).toBe(780);
  });
  it("C6 · la panne d'un véhicule ne touche pas le dossier de l'autre", async () => {
    const f1 = await auto({ kennzeichen: "GG-C 1" });
    const f2 = await auto({ kennzeichen: "GG-C 2" });
    await fuhrparkRepository.panneMelden({ fahrzeugId: f1.id, maId: ANNA.id, maName: ANNA.name, beschreibung: "X" });
    const fp = await fuhrparkRepository.uebersicht();
    expect(fp.ereignisse.filter((e) => e.fahrzeugId === f2.id)).toHaveLength(0);
  });
  it("C7 · la demande de véhicule d'un MA reste ouverte jusqu'à la réponse", async () => {
    await fuhrparkRepository.fahrzeugAnfrageStellen({ maId: BERND.id, maName: BERND.name, grund: "Schicht ohne Auto" });
    const fp = await fuhrparkRepository.uebersicht();
    expect(fp.fahrzeugAnfragen.filter((a) => a.status !== "erledigt")).toHaveLength(1);
  });
  it("C8 · la demande close porte sa RÉPONSE", async () => {
    const a = await fuhrparkRepository.fahrzeugAnfrageStellen({ maId: BERND.id, maName: BERND.name, grund: "Schicht ohne Auto" });
    await fuhrparkRepository.fahrzeugAnfrageErledigen({ id: a.id, antwort: "GG-JS 3 zugeteilt" });
    const fp = await fuhrparkRepository.uebersicht();
    const zu = fp.fahrzeugAnfragen.find((x) => x.id === a.id);
    expect(zu.status).toBe("erledigt");
    expect(JSON.stringify(zu)).toContain("GG-JS 3 zugeteilt");
  });
});

// ============================================================
//  D · DOCUMENTS, ASSURANCES & KFZ-KOSTEN (10)
// ============================================================
describe("D · documents, assurances & Kfz-Kosten", () => {
  it("D1 · un document véhicule s'attache (Fahrzeugschein)", async () => {
    const fz = await auto();
    await fuhrparkRepository.fahrzeugDokumentAnlegen({
      fahrzeugId: fz.id, titel: "Fahrzeugschein", dateiId: "f-schein", dateiName: "schein.pdf", wer: AKTEUR });
    expect((await fuhrparkRepository.uebersicht()).dokumente).toHaveLength(1);
  });
  it("D2 · un document périmé se supprime", async () => {
    const fz = await auto();
    const d = await fuhrparkRepository.fahrzeugDokumentAnlegen({
      fahrzeugId: fz.id, titel: "Alte Versicherung", dateiId: "f-alt", dateiName: "alt.pdf", wer: AKTEUR });
    await fuhrparkRepository.fahrzeugDokumentLoeschen({ id: d.id, grund: "Banc: geprüfte Löschung" });
    expect((await fuhrparkRepository.uebersicht()).dokumente).toHaveLength(0);
  });
  it("D3 · le document véhicule est au DATENCENTER, catégorie fahrzeug, avec son immatriculation", async () => {
    const fz = await auto({ kennzeichen: "GG-JS 1" });
    await fuhrparkRepository.fahrzeugDokumentAnlegen({
      fahrzeugId: fz.id, titel: "Fahrzeugschein", dateiId: "f-schein", dateiName: "schein.pdf", wer: AKTEUR });
    const dok = sammleDokumente({ fuhrpark: await fuhrparkRepository.uebersicht() });
    const fzDok = dok.find((d) => d.kategorie === "fahrzeug");
    expect(fzDok).toBeTruthy();
    expect(fzDok.bezug).toContain("GG-JS 1");
  });
  it("D4 · un coût véhicule se saisit (Kfz-Steuer)", async () => {
    const fz = await auto();
    await fuhrparkRepository.kfzKostenSpeichern({ fahrzeugId: fz.id, art: "kfz_steuer", betrag: 320, datum: "2026-01-15" });
    expect((await fuhrparkRepository.uebersicht()).kfzKosten).toHaveLength(1);
  });
  it("D5 · corriger un coût ne le duplique pas", async () => {
    const fz = await auto();
    const k = await fuhrparkRepository.kfzKostenSpeichern({ fahrzeugId: fz.id, art: "kfz_steuer", betrag: 320, datum: "2026-01-15" });
    await fuhrparkRepository.kfzKostenSpeichern({ id: k.id, fahrzeugId: fz.id, art: "kfz_steuer", betrag: 340, datum: "2026-01-15" });
    const fp = await fuhrparkRepository.uebersicht();
    expect(fp.kfzKosten).toHaveLength(1);
    expect(fp.kfzKosten[0].betrag).toBe(340);
  });
  it("D6 · un coût saisi à tort se supprime", async () => {
    const fz = await auto();
    const k = await fuhrparkRepository.kfzKostenSpeichern({ fahrzeugId: fz.id, art: "leasing", betrag: 199, datum: "2026-07-01" });
    await fuhrparkRepository.kfzKostenLoeschen({ id: k.id, grund: "Banc: geprüfte Löschung" });
    expect((await fuhrparkRepository.uebersicht()).kfzKosten).toHaveLength(0);
  });
  it("D7 · l'assurance porte sa police et son échéance", async () => {
    const fz = await auto();
    await fuhrparkRepository.versicherungSpeichern({
      fahrzeugId: fz.id, gesellschaft: "Allianz", versicherungsnummer: "V-A-1", ablaufAm: inTagen(200), betrag: 480 });
    const fp = await fuhrparkRepository.uebersicht();
    expect(fp.versicherungen[0].versicherungsnummer).toBe("V-A-1");
  });
  it("D8 · remplacer l'assurance : l'ancienne part, la nouvelle reste seule", async () => {
    const fz = await auto();
    const v1 = await fuhrparkRepository.versicherungSpeichern({
      fahrzeugId: fz.id, gesellschaft: "Allianz", versicherungsnummer: "V-A-1", ablaufAm: inTagen(200), betrag: 480 });
    await fuhrparkRepository.versicherungLoeschen({ id: v1.id, grund: "Banc: geprüfte Löschung" });
    await fuhrparkRepository.versicherungSpeichern({
      fahrzeugId: fz.id, gesellschaft: "HUK", versicherungsnummer: "V-H-9", ablaufAm: inTagen(365), betrag: 420 });
    const fp = await fuhrparkRepository.uebersicht();
    expect(fp.versicherungen).toHaveLength(1);
    expect(fp.versicherungen[0].versicherungsnummer).toBe("V-H-9");
  });
  it("D9 · les coûts restent PAR véhicule — la somme du Statistiker sera juste", async () => {
    const f1 = await auto({ kennzeichen: "GG-D 1" });
    const f2 = await auto({ kennzeichen: "GG-D 2" });
    await fuhrparkRepository.kfzKostenSpeichern({ fahrzeugId: f1.id, art: "kfz_steuer", betrag: 320, datum: "2026-01-15" });
    await fuhrparkRepository.kfzKostenSpeichern({ fahrzeugId: f2.id, art: "leasing", betrag: 199, datum: "2026-07-01" });
    const fp = await fuhrparkRepository.uebersicht();
    expect(fp.kfzKosten.filter((k) => k.fahrzeugId === f1.id)).toHaveLength(1);
    expect(fp.kfzKosten.filter((k) => k.fahrzeugId === f2.id)).toHaveLength(1);
  });
  it("D10 · VOLUME : 20 coûts sur 2 véhicules — les totaux tombent juste", async () => {
    const f1 = await auto({ kennzeichen: "GG-E 1" });
    const f2 = await auto({ kennzeichen: "GG-E 2" });
    for (let i = 0; i < 20; i++)
      await fuhrparkRepository.kfzKostenSpeichern({
        fahrzeugId: i % 2 ? f1.id : f2.id, art: "leasing", betrag: 10, datum: "2026-07-01" });
    const fp = await fuhrparkRepository.uebersicht();
    const summe = (id) => fp.kfzKosten.filter((k) => k.fahrzeugId === id).reduce((s, k) => s + k.betrag, 0);
    expect(summe(f1.id)).toBe(100);
    expect(summe(f2.id)).toBe(100);
  });
});

// ============================================================
//  E · FÜHRERSCHEINE & PROTOKOLLE (8)
// ============================================================
describe("E · Führerscheine & protocoles de remise", () => {
  it("E1 · le permis d'un conducteur s'enregistre, contrôlé par le Fuhrpark", async () => {
    await fuhrparkRepository.fuehrerscheinSetzen(ANNA.id, {
      nummer: "FS-ANNA-1", klasse: "B", gueltigBis: inTagen(400), geprueftVon: AKTEUR });
    const fp = await fuhrparkRepository.uebersicht();
    expect(fp.fuehrerscheine[ANNA.id].nummer).toBe("FS-ANNA-1");
    expect(fp.fuehrerscheine[ANNA.id].geprueftVon).toBe(AKTEUR);
  });
  it("E2 · deux conducteurs, deux permis indépendants", async () => {
    await fuhrparkRepository.fuehrerscheinSetzen(ANNA.id, { nummer: "FS-A", klasse: "B", gueltigBis: inTagen(400), geprueftVon: AKTEUR });
    await fuhrparkRepository.fuehrerscheinSetzen(BERND.id, { nummer: "FS-B", klasse: "BE", gueltigBis: inTagen(30), geprueftVon: AKTEUR });
    const fp = await fuhrparkRepository.uebersicht();
    expect(fp.fuehrerscheine[ANNA.id].nummer).toBe("FS-A");
    expect(fp.fuehrerscheine[BERND.id].klasse).toBe("BE");
  });
  it("E3 · le protocole de PRISE EN MAIN s'archive : km, état, signature, conditions", async () => {
    const fz = await auto();
    await fuhrparkRepository.fuehrerscheinSetzen(BERND.id, { nummer: "FS-B", klasse: "B", gueltigBis: inTagen(400), geprueftVon: AKTEUR });
    const prot = await fuhrparkRepository.protokollAnlegen({
      fahrzeugId: fz.id, art: "uebernahme", maId: BERND.id, maName: BERND.name,
      km: 84210, zustand: "gut", unterschriftId: "sig-bk", bedingungenOk: true, schaedenUebernahme: true, wer: AKTEUR });
    const fp = await fuhrparkRepository.uebersicht();
    const p = fp.protokolle.find((x) => x.id === prot.id);
    expect(p.km).toBe(84210);
    expect(p.zustand).toBe("gut");
  });
  it("E4 · la RESTITUTION est un second protocole — l'historique garde les deux", async () => {
    const fz = await auto();
    await fuhrparkRepository.fuehrerscheinSetzen(BERND.id, { nummer: "FS-B", klasse: "B", gueltigBis: inTagen(400), geprueftVon: AKTEUR });
    await fuhrparkRepository.protokollAnlegen({
      fahrzeugId: fz.id, art: "uebernahme", maId: BERND.id, maName: BERND.name,
      km: 84210, zustand: "gut", unterschriftId: "s1", bedingungenOk: true, schaedenUebernahme: true, wer: AKTEUR });
    await fuhrparkRepository.protokollAnlegen({
      fahrzeugId: fz.id, art: "rueckgabe", maId: BERND.id, maName: BERND.name,
      km: 84890, zustand: "gut", unterschriftId: "s2", bedingungenOk: true, schaedenUebernahme: true, wer: AKTEUR });
    const fp = await fuhrparkRepository.uebersicht();
    expect(fp.protokolle.filter((p) => p.fahrzeugId === fz.id)).toHaveLength(2);
  });
  it("E5 · les km ne reculent pas entre prise en main et restitution", async () => {
    const fz = await auto();
    await fuhrparkRepository.fuehrerscheinSetzen(BERND.id, { nummer: "FS-B", klasse: "B", gueltigBis: inTagen(400), geprueftVon: AKTEUR });
    await fuhrparkRepository.protokollAnlegen({
      fahrzeugId: fz.id, art: "uebernahme", maId: BERND.id, maName: BERND.name,
      km: 84210, zustand: "gut", unterschriftId: "s1", bedingungenOk: true, schaedenUebernahme: true, wer: AKTEUR });
    await fuhrparkRepository.protokollAnlegen({
      fahrzeugId: fz.id, art: "rueckgabe", maId: BERND.id, maName: BERND.name,
      km: 84890, zustand: "gut", unterschriftId: "s2", bedingungenOk: true, schaedenUebernahme: true, wer: AKTEUR });
    const fp = await fuhrparkRepository.uebersicht();
    const [p1, p2] = fp.protokolle.filter((p) => p.fahrzeugId === fz.id);
    expect(p2.km).toBeGreaterThanOrEqual(p1.km);
  });
  it("E6 · SYNCHRO : deux pannes signalées au même instant — les deux enregistrées", async () => {
    const f1 = await auto({ kennzeichen: "GG-F 1" });
    const f2 = await auto({ kennzeichen: "GG-F 2" });
    await Promise.all([
      fuhrparkRepository.panneMelden({ fahrzeugId: f1.id, maId: ANNA.id, maName: ANNA.name, beschreibung: "A" }),
      fuhrparkRepository.panneMelden({ fahrzeugId: f2.id, maId: BERND.id, maName: BERND.name, beschreibung: "B" }),
    ]);
    expect((await fuhrparkRepository.uebersicht()).ereignisse.length).toBeGreaterThanOrEqual(2);
  });
  it("E7 · SYNCHRO : deux coûts au même instant — les deux restent", async () => {
    const fz = await auto();
    await Promise.all([
      fuhrparkRepository.kfzKostenSpeichern({ fahrzeugId: fz.id, art: "kfz_steuer", betrag: 320, datum: "2026-01-15" }),
      fuhrparkRepository.kfzKostenSpeichern({ fahrzeugId: fz.id, art: "leasing", betrag: 199, datum: "2026-07-01" }),
    ]);
    expect((await fuhrparkRepository.uebersicht()).kfzKosten).toHaveLength(2);
  });
  it("E8 · le tableau de bord expose TOUS les registres du profil", async () => {
    const fp = await fuhrparkRepository.uebersicht();
    for (const k of ["fahrzeuge", "zuordnungen", "ereignisse", "kfzKosten", "versicherungen", "protokolle", "fahrzeugAnfragen"])
      expect(Array.isArray(fp[k]), k).toBe(true);
    expect(typeof fp.fuehrerscheine).toBe("object");
  });
});

// ============================================================
//  F · NOTIFICATIONS & INTERCONNEXION (8)
// ============================================================
describe("F · notifications & interconnexion (n°85)", () => {
  it("F1 · la panne d'un MA atteint le FUHRPARK", async () => {
    const fz = await auto();
    await fuhrparkRepository.panneMelden({ fahrzeugId: fz.id, maId: ANNA.id, maName: ANNA.name, beschreibung: "Motorkontrollleuchte" });
    const n = await notificationsRepository.list({ art: "dispo", drole: "fuhrpark" });
    expect(n.some((x) => /panne|Fahrzeug/i.test(txt(x)))).toBe(true);
  });
  it("F2 · …et n'atteint PAS le Lohn (routage strict)", async () => {
    const fz = await auto();
    await fuhrparkRepository.panneMelden({ fahrzeugId: fz.id, maId: ANNA.id, maName: ANNA.name, beschreibung: "Getriebeschaden XYZ" });
    const n = await notificationsRepository.list({ art: "dispo", drole: "lohn" });
    expect(n.some((x) => /Getriebeschaden XYZ/i.test(txt(x)))).toBe(false);
  });
  it("F3 · la demande de véhicule d'un MA arrive chez le Fuhrpark", async () => {
    await fuhrparkRepository.fahrzeugAnfrageStellen({ maId: BERND.id, maName: BERND.name, grund: "Schicht ohne Auto" });
    const n = await notificationsRepository.list({ art: "dispo", drole: "fuhrpark" });
    expect(n.some((x) => /Fahrzeug|Anfrage/i.test(txt(x)))).toBe(true);
  });
  it("F4 · deux véhicules créés au même instant — les deux existent", async () => {
    await Promise.all([auto({ kennzeichen: "GG-G 1" }), auto({ kennzeichen: "GG-G 2" })]);
    expect((await fuhrparkRepository.uebersicht()).fahrzeuge).toHaveLength(2);
  });
  it("F5 · supprimer un véhicule ne touche pas les autres registres des autres véhicules", async () => {
    const f1 = await auto({ kennzeichen: "GG-H 1" });
    const f2 = await auto({ kennzeichen: "GG-H 2" });
    await fuhrparkRepository.kfzKostenSpeichern({ fahrzeugId: f2.id, art: "leasing", betrag: 199, datum: "2026-07-01" });
    await fuhrparkRepository.loeschen(f1.id, null, { grund: "Banc: geprüfte Löschung" });
    const fp = await fuhrparkRepository.uebersicht();
    expect(fp.kfzKosten.filter((k) => k.fahrzeugId === f2.id)).toHaveLength(1);
  });
  it("F6 · le MA qui signale sa panne la retrouve documentée (melder visible)", async () => {
    const fz = await auto();
    const p = await fuhrparkRepository.panneMelden({ fahrzeugId: fz.id, maId: ANNA.id, maName: ANNA.name, beschreibung: "Reifen" });
    const ev = (await fuhrparkRepository.uebersicht()).ereignisse.find((e) => e.id === p.id);
    expect(JSON.stringify(ev)).toContain(ANNA.name);
  });
  it("F7 · un permis re-saisi ÉCRASE proprement l'ancien (pas de doublon)", async () => {
    await fuhrparkRepository.fuehrerscheinSetzen(ANNA.id, { nummer: "FS-1", klasse: "B", gueltigBis: inTagen(10), geprueftVon: AKTEUR });
    await fuhrparkRepository.fuehrerscheinSetzen(ANNA.id, { nummer: "FS-2", klasse: "B", gueltigBis: inTagen(500), geprueftVon: AKTEUR });
    const fp = await fuhrparkRepository.uebersicht();
    expect(fp.fuehrerscheine[ANNA.id].nummer).toBe("FS-2");
  });
  it("F8 · après toute la journée : rien ne s'est perdu nulle part", async () => {
    const fz = await auto();
    await fuhrparkRepository.fuehrerscheinSetzen(ANNA.id, { nummer: "B-" + String(ANNA.id), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnungPeriodeSpeichern({
      fahrzeugId: fz.id, mitarbeiterId: ANNA.id, mitarbeiterName: ANNA.name, von: "2026-07-01", bis: null, akteur: AKTEUR });
    await fuhrparkRepository.kfzKostenSpeichern({ fahrzeugId: fz.id, art: "kfz_steuer", betrag: 320, datum: "2026-01-15" });
    await fuhrparkRepository.ereignisSpeichern({ fahrzeugId: fz.id, typ: "wartung", datum: "2026-08-01", beschreibung: "Ölwechsel", wer: AKTEUR });
    const fp = await fuhrparkRepository.uebersicht();
    expect(fp.fahrzeuge).toHaveLength(1);
    expect(fp.zuordnungen).toHaveLength(1);
    expect(fp.kfzKosten).toHaveLength(1);
    expect(fp.ereignisse).toHaveLength(1);
  });
});
