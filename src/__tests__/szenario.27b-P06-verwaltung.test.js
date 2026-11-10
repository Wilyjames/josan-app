// ============================================================
//  BLOC 27b — AUDIT GLOBAL, PROFIL P06 : VERWALTUNG
//  (Wortlaut 83 — 50 scénarios clés : Dokumenttypen (n°75 : Pflicht
//   global), documents + Prüfung + verrou planbar, medizinisch DSGVO
//   (accès loggé, löschbar n°74), Schulungen (période n°72), Urlaub
//   (konto, verbuchen idempotent, verfall 30.03, Freigabe du plan),
//   Kosten & PSA (stock, Bestellungen → Statistiker), synchro n°85.)
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { _resetDemo } from "../modules/notifications/repository.js";
import { verwaltungRepository } from "../modules/verwaltung/repository.js";
import {
  nichtPlanbar, maPlanbar, dokumenteVon, laeuftAbListe, urlaubRest, DOKUMENT_KATEGORIEN,
} from "../modules/verwaltung/logic.js";

const ANNA = { id: "ma-anna", name: "Anna Muster" };
const BERND = { id: "ma-bernd", name: "Bernd Klein" };
const repo = verwaltungRepository;
const inTagen = (t) => new Date(Date.now() + t * 86400000).toISOString().slice(0, 10);

/** Type Pflicht + document (optionnellement geprüft) pour un MA. */
async function pflichtDok({ ma = ANNA, ablaufAm = inTagen(300), geprueft = true, name = "Aufenthaltstitel" } = {}) {   // restes 2 A (10.11.2026) : un Pflicht NON exempté — Anna n'a pas de fonction, donc se lit Helfer, que Bahnarzt / Psycho ne ferment plus
  const typ = await repo.dokumentTypSpeichern({ name, pflicht: true });
  const dok = await repo.dokumentSpeichern({ mitarbeiterId: ma.id, typId: typ.id, ablaufAm });
  if (geprueft) await repo.dokumentPruefen({ id: dok.id, status: "geprueft", akteur: "Verwaltung" });
  return { typ, dok };
}
const gesperrtIds = async (ma = ANNA, einstellungen = null) => {
  const vw = await repo.uebersicht();
  return nichtPlanbar([ma], vw.maDokumente, vw.dokumentTypen, vw.maFunktionen, new Date(), einstellungen).map((x) => x.id);
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// ============================================================
//  A · LES DOKUMENTTYPEN (8)
// ============================================================
describe("A · les Dokumenttypen (n°75)", () => {
  it("A1 · un type s'ajoute librement — nouvelle colonne du tableau", async () => {
    await repo.dokumentTypSpeichern({ name: "Gleisarbeiter-Pass", pflicht: true, warnungTage: [30, 7] });
    const vw = await repo.uebersicht();
    expect(vw.dokumentTypen.some((t) => t.name === "Gleisarbeiter-Pass")).toBe(true);
  });
  it("A2 · un type se MODIFIE (même id, nouveau nom)", async () => {
    const t = await repo.dokumentTypSpeichern({ name: "Sehtst" });
    await repo.dokumentTypSpeichern({ id: t.id, name: "Sehtest G25" });
    const vw = await repo.uebersicht();
    expect(vw.dokumentTypen.filter((x) => x.id === t.id)).toHaveLength(1);
    expect(vw.dokumentTypen.find((x) => x.id === t.id).name).toBe("Sehtest G25");
  });
  it("A3 · un type se LÖSCHT", async () => {
    const t = await repo.dokumentTypSpeichern({ name: "Veraltet" });
    await repo.dokumentTypLoeschen(t.id, "Verwaltung", "Banc: geprüfte Löschung");
    const vw = await repo.uebersicht();
    expect(vw.dokumentTypen.some((x) => x.id === t.id)).toBe(false);
  });
  it("A4 · les types standard existent — dont le Prüfungsschein (n°75), sans doublon", async () => {
    const r1 = await repo.standardTypenSicherstellen();
    expect(r1.angelegt).toBeGreaterThan(0);
    const r2 = await repo.standardTypenSicherstellen();
    expect(r2.angelegt).toBe(0);
    const vw = await repo.uebersicht();
    expect(vw.dokumentTypen.some((t) => t.name === "Prüfungsschein")).toBe(true);
  });
  // 11.09.2026 — ORDRE DU CEO : « le blocage du Mitarbeiter doit concerner la
  // fonction concernée ». Un ancien type « je Funktion » ne vaut plus un
  // Pflicht : il ferme les fonctions qu'il NOMME. La rétrocompatibilité
  // mesurée ici tient toujours — le type écrit sans le champ `pflicht` est lu
  // et il bloque —, mais il bloque celui qu'il vise.
  it("A5 · rétrocompat : un ancien type « je Funktion » ferme SA fonction (11.09.2026)", async () => {
    const typ = await repo.dokumentTypSpeichern({ name: "Alt-Schein", voraussetzungFuerFunktionen: ["150 SA"] });
    await repo.dokumentSpeichern({ mitarbeiterId: ANNA.id, typId: typ.id, ablaufAm: "2020-01-01" });
    await repo.funktionenSetzen(ANNA.id, ["150 SA"]);
    expect(await gesperrtIds(ANNA)).toContain(ANNA.id);
    await repo.funktionenSetzen(ANNA.id, ["200 ARB"]);
    expect(await gesperrtIds(ANNA), "Arbeiter : le Schein du Sakra ne la regarde pas").not.toContain(ANNA.id);
  });
  it("A6 · un type ne se supprime PAS tant que des documents le portent — puis la voie propre débloque", async () => {
    const { typ, dok } = await pflichtDok({ ablaufAm: "2020-01-01", geprueft: true });
    expect(await gesperrtIds(ANNA)).toContain(ANNA.id);
    await expect(repo.dokumentTypLoeschen(typ.id, "Verwaltung", "Banc: geprüfte Löschung")).rejects.toThrow(/erst entfernen/);
    await repo.dokumentLoeschen(dok.id, { grund: "Banc: geprüfte Löschung" });
    await repo.dokumentTypLoeschen(typ.id, "Verwaltung", "Banc: geprüfte Löschung");
    expect(await gesperrtIds(ANNA)).not.toContain(ANNA.id);
  });
  it("A7 · le catalogue des catégories couvre les familles de la mission", () => {
    for (const k of ["schein", "pruefung", "medizinisch", "vertrag"]) expect(DOKUMENT_KATEGORIEN).toContain(k);
  });
  it("A8 · deux types au même instant — les deux existent (synchro)", async () => {
    await Promise.all([
      repo.dokumentTypSpeichern({ name: "Typ A" }),
      repo.dokumentTypSpeichern({ name: "Typ B" }),
    ]);
    const vw = await repo.uebersicht();
    expect(vw.dokumentTypen.filter((t) => /^Typ /.test(t.name))).toHaveLength(2);
  });
});

// ============================================================
//  B · DOCUMENTS, PRÜFUNG & VERROU PLANBAR (10)
// ============================================================
describe("B · documents, Prüfung & verrou planbar (Bloc 9)", () => {
  it("B1 · le dossier d'un MA se lit enrichi : type, statut, jours restants", async () => {
    await pflichtDok({ ablaufAm: inTagen(15) });
    const vw = await repo.uebersicht();
    const meine = dokumenteVon(vw.maDokumente, vw.dokumentTypen, ANNA.id);
    expect(meine).toHaveLength(1);
    expect(meine[0].typName).toBe("Aufenthaltstitel");
    expect(meine[0].tage).toBeLessThanOrEqual(15);
  });
  it("B2 · la Prüfung porte qui, quand, quoi", async () => {
    const { dok } = await pflichtDok({ geprueft: false });
    await repo.dokumentPruefen({ id: dok.id, status: "geprueft", akteur: "Verwaltung", notiz: "Original gesehen" });
    const vw = await repo.uebersicht();
    const d = vw.maDokumente.find((x) => x.id === dok.id);
    expect(d.pruefung.status).toBe("geprueft");
    expect(d.pruefung.wer).toBe("Verwaltung");
    expect(d.pruefung.am).toBeTruthy();
  });
  it("B3 · un document VALABLE mais NON CONTRÔLÉ bloque quand même", async () => {
    await pflichtDok({ ablaufAm: inTagen(300), geprueft: false });
    expect(await gesperrtIds(ANNA)).toContain(ANNA.id);
  });
  it("B4 · « unklar » exige son MOTIF, et bloque aussi", async () => {
    const { dok } = await pflichtDok({ geprueft: false });
    await expect(repo.dokumentPruefen({ id: dok.id, status: "unklar", akteur: "Verwaltung" }))
      .rejects.toThrow(/Motiv fehlt/);
    await repo.dokumentPruefen({ id: dok.id, status: "unklar", akteur: "Verwaltung", notiz: "Kopie unleserlich" });
    expect(await gesperrtIds(ANNA)).toContain(ANNA.id);
  });
  it("B5 · expiré bloque, même contrôlé", async () => {
    await pflichtDok({ ablaufAm: "2020-01-01", geprueft: true });
    expect(await gesperrtIds(ANNA)).toContain(ANNA.id);
  });
  it("B6 · le RENOUVELLEMENT débloque — l'ancien exemplaire ne punit pas", async () => {
    const { typ } = await pflichtDok({ ablaufAm: "2020-01-01", geprueft: true });
    const neu = await repo.dokumentSpeichern({ mitarbeiterId: ANNA.id, typId: typ.id, ablaufAm: inTagen(365) });
    await repo.dokumentPruefen({ id: neu.id, status: "geprueft", akteur: "Verwaltung" });
    expect(await gesperrtIds(ANNA)).not.toContain(ANNA.id);
  });
  it("B7 · un document se supprime — il disparaît du dossier", async () => {
    const { dok } = await pflichtDok();
    await repo.dokumentLoeschen(dok.id, { grund: "Banc: geprüfte Löschung" });
    const vw = await repo.uebersicht();
    expect(dokumenteVon(vw.maDokumente, vw.dokumentTypen, ANNA.id)).toHaveLength(0);
  });
  it("B8 · « läuft demnächst ab » : le plus urgent d'abord", async () => {
    await pflichtDok({ ablaufAm: inTagen(25), name: "Typ 25T" });
    await pflichtDok({ ma: BERND, ablaufAm: inTagen(5), name: "Typ 5T" });
    const vw = await repo.uebersicht();
    const liste = laeuftAbListe(vw.maDokumente, vw.dokumentTypen, [ANNA, BERND]);
    expect(liste.length).toBeGreaterThanOrEqual(2);
    expect(liste[0].tage).toBeLessThanOrEqual(liste[1].tage);
  });
  it("B9 · le motif du blocage NOMME le document", async () => {
    await pflichtDok({ ablaufAm: "2020-01-01" });
    const vw = await repo.uebersicht();
    const p = maPlanbar(vw.maDokumente.filter((d) => d.mitarbeiterId === ANNA.id), vw.dokumentTypen, []);
    expect(p.planbar).toBe(false);
    expect(p.gruende[0].typName).toBe("Aufenthaltstitel");
  });
  it("B10 · régime STRICT : un type Pflicht sans AUCUN exemplaire bloque (fehlt)", async () => {
    await repo.dokumentTypSpeichern({ name: "Pflicht-Ohne-Dok", pflicht: true });
    const einstellungen = { dokumentRegel: "auch_fehlend" };
    expect(await gesperrtIds(ANNA, einstellungen)).toContain(ANNA.id);
  });
});

// ============================================================
//  C · MEDIZINISCH — DSGVO (5)
// ============================================================
describe("C · medizinische Unterlagen (DSGVO)", () => {
  const medDok = async () => {
    const typ = await repo.dokumentTypSpeichern({ name: "Psychologische Untersuchung", kategorie: "medizinisch" });
    return repo.dokumentSpeichern({ mitarbeiterId: ANNA.id, typId: typ.id, ablaufAm: inTagen(300), dateiId: "f-med", fname: "psy.pdf" });
  };
  it("C1 · l'ouverture d'un document médical est LOGGÉE — qui, quand, quel document", async () => {
    const dok = await medDok();
    const r = await repo.medizinischOeffnen({ dokumentId: dok.id, akteur: "Verwaltung" });
    expect(r.dateiId).toBe("f-med");
    const vw = await repo.uebersicht();
    expect(vw.medizinischZugriffe.filter((z) => z.dokumentId === dok.id)).toHaveLength(1);
  });
  it("C2 · un document NON médical refuse ce chemin", async () => {
    const { dok } = await pflichtDok();
    await expect(repo.medizinischOeffnen({ dokumentId: dok.id, akteur: "X" })).rejects.toThrow(/nicht medizinisch/);
  });
  it("C3 · chaque ouverture s'ajoute au journal — rien ne s'écrase", async () => {
    const dok = await medDok();
    await repo.medizinischOeffnen({ dokumentId: dok.id, akteur: "Verwaltung" });
    await repo.medizinischOeffnen({ dokumentId: dok.id, akteur: "Chefin" });
    const vw = await repo.uebersicht();
    expect(vw.medizinischZugriffe.filter((z) => z.dokumentId === dok.id)).toHaveLength(2);
  });
  it("C4 · un document médical est LÖSCHBAR (n°74)", async () => {
    const dok = await medDok();
    await repo.dokumentLoeschen(dok.id, { grund: "Banc: geprüfte Löschung" });
    const vw = await repo.uebersicht();
    expect(dokumenteVon(vw.maDokumente, vw.dokumentTypen, ANNA.id)).toHaveLength(0);
  });
  it("C5 · après suppression, l'ouverture échoue proprement", async () => {
    const dok = await medDok();
    await repo.dokumentLoeschen(dok.id, { grund: "Banc: geprüfte Löschung" });
    await expect(repo.medizinischOeffnen({ dokumentId: dok.id, akteur: "X" })).rejects.toThrow(/nicht gefunden/);
  });
});

// ============================================================
//  D · SCHULUNGEN (5)
// ============================================================
describe("D · Schulungen (période n°72)", () => {
  it("D1 · une Schulung est une PÉRIODE von–bis, avec coût et paiement à vérifier", async () => {
    const s = await repo.schulungSpeichern({
      mitarbeiterId: ANNA.id, thema: "Sicherheitsunterweisung", von: "2026-08-10", bis: "2026-08-12", kosten: 450,
    });
    expect(s.von).toBe("2026-08-10");
    expect(s.bis).toBe("2026-08-12");
    expect(s.kosten).toBe(450);
    expect(s.bezahlt).toBe("offen");
  });
  it("D2 · le paiement se confirme", async () => {
    const s = await repo.schulungSpeichern({ mitarbeiterId: ANNA.id, thema: "SiPo-Auffrischung", von: "2026-08-10", bezahlt: "bezahlt" });
    expect(s.bezahlt).toBe("bezahlt");
  });
  it("D3 · éditer une Schulung ne la duplique pas", async () => {
    const s = await repo.schulungSpeichern({ mitarbeiterId: ANNA.id, thema: "Erste Hilfe", von: "2026-08-10" });
    await repo.schulungSpeichern({ id: s.id, mitarbeiterId: ANNA.id, thema: "Erste Hilfe (Refresher)", von: "2026-08-10" });
    const vw = await repo.uebersicht();
    expect(vw.schulungen).toHaveLength(1);
    expect(vw.schulungen[0].thema).toBe("Erste Hilfe (Refresher)");
  });
  it("D4 · une Schulung se supprime", async () => {
    const s = await repo.schulungSpeichern({ mitarbeiterId: ANNA.id, thema: "Irrtum", von: "2026-08-10" });
    await repo.schulungLoeschen(s.id, { grund: "Banc: geprüfte Löschung" });
    expect((await repo.uebersicht()).schulungen).toHaveLength(0);
  });
  it("D5 · le thème est Pflicht", async () => {
    await expect(repo.schulungSpeichern({ mitarbeiterId: ANNA.id, von: "2026-08-10" })).rejects.toThrow();
  });
});

// ============================================================
//  E · URLAUB (8)
// ============================================================
describe("E · Urlaub (konto, verbuchen, verfall 30.03, Freigabe)", () => {
  it("E1 · le solde : 30 + 5 de report − 12 pris = 23", async () => {
    await repo.urlaubSpeichern(ANNA.id, { anspruch: 30, genommen: 12, uebertrag: 5, jahr: 2026 });
    const vw = await repo.uebersicht();
    expect(urlaubRest(vw.urlaubKonto[ANNA.id], new Date("2026-02-15"))).toBe(23);
  });
  it("E2 · un congé approuvé DÉCOMPTE ses jours", async () => {
    await repo.urlaubSpeichern(ANNA.id, { anspruch: 30, genommen: 0, uebertrag: 0, jahr: 2026 });
    const r = await repo.urlaubVerbuchen({ maId: ANNA.id, antragId: "a-1", von: "2026-08-10", bis: "2026-08-11", akteur: "Verwaltung" });
    expect(r.tage).toBe(2);
    expect(r.konto.genommen).toBe(2);
  });
  it("E3 · IDEMPOTENT : le même Antrag ne décompte JAMAIS deux fois", async () => {
    await repo.urlaubSpeichern(ANNA.id, { anspruch: 30, genommen: 0, uebertrag: 0, jahr: 2026 });
    await repo.urlaubVerbuchen({ maId: ANNA.id, antragId: "a-1", von: "2026-08-10", bis: "2026-08-11", akteur: "V" });
    const r2 = await repo.urlaubVerbuchen({ maId: ANNA.id, antragId: "a-1", von: "2026-08-10", bis: "2026-08-11", akteur: "V" });
    expect(r2.schonGebucht).toBe(true);
    expect((await repo.uebersicht()).urlaubKonto[ANNA.id].genommen).toBe(2);
  });
  it("E4 · storniert : les jours REVIENNENT sur le compte", async () => {
    await repo.urlaubSpeichern(ANNA.id, { anspruch: 30, genommen: 0, uebertrag: 0, jahr: 2026 });
    await repo.urlaubVerbuchen({ maId: ANNA.id, antragId: "a-1", von: "2026-08-10", bis: "2026-08-11", akteur: "V" });
    await repo.urlaubStornieren({ maId: ANNA.id, antragId: "a-1", akteur: "V", grund: "Banc: geprüfte Löschung" });
    expect((await repo.uebersicht()).urlaubKonto[ANNA.id].genommen).toBe(0);
  });
  it("E5 · le verfall du 30.03 se documente UNE seule fois par année", async () => {
    const r1 = await repo.uebertragVerfallBuchen({ jahr: 2026, akteur: "System" });
    expect(r1.schonGebucht).toBe(false);
    const r2 = await repo.uebertragVerfallBuchen({ jahr: 2026, akteur: "System" });
    expect(r2.schonGebucht).toBe(true);
  });
  it("E6 · le congé demande sa LIBÉRATION à l'Einsatzleitung — qui tranche, tracé", async () => {
    await repo.einsatzFreigabeAnfordern({ antragId: "a-9", maId: ANNA.id, maName: ANNA.name, von: "2026-08-10", bis: "2026-08-12", schichten: ["s1"] });
    const offen = await repo.einsatzFreigaben();
    expect(offen.find((f) => f.antragId === "a-9").status).toBe("offen");
    const e = await repo.einsatzFreigabeEntscheiden({ antragId: "a-9", status: "freigegeben", akteur: "Einsatzleitung" });
    expect(e.status).toBe("freigegeben");
    expect(e.entschiedenVon).toBe("Einsatzleitung");
  });
  it("E7 · une Freigabe déjà tranchée ne se retranche pas", async () => {
    await repo.einsatzFreigabeAnfordern({ antragId: "a-9", maId: ANNA.id, maName: ANNA.name, von: "2026-08-10", bis: "2026-08-12" });
    await repo.einsatzFreigabeEntscheiden({ antragId: "a-9", status: "abgelehnt", grund: "Baustelle hält nicht", akteur: "EL" });
    await expect(repo.einsatzFreigabeEntscheiden({ antragId: "a-9", status: "freigegeben", akteur: "EL" }))
      .rejects.toThrow(/Bereits entschieden/);
  });
  it("E8 · LA Vorlage officielle du Urlaubsantrag se téléverse — tracée", async () => {
    const v = await repo.urlaubVorlageSetzen({ fileId: "f-vorlage", fname: "Urlaubsantrag.pdf", akteur: "Verwaltung" });
    expect(v.fileId).toBe("f-vorlage");
    expect(v.wer).toBe("Verwaltung");
  });
});

// ============================================================
//  F · KOSTEN & PSA (8)
// ============================================================
describe("F · Kosten & PSA/Kleidung", () => {
  it("F1 · une position de coût se saisit et se supprime", async () => {
    const k = await repo.kostenSpeichern({ kategorie: "psa_kleidung", bezeichnung: "Helme", betrag: 240, datum: "2026-08-01" });
    expect((await repo.uebersicht()).kostenPositionen).toHaveLength(1);
    await repo.kostenLoeschen(k.id, { grund: "Banc: geprüfte Löschung" });
    expect((await repo.uebersicht()).kostenPositionen).toHaveLength(0);
  });
  it("F2 · supprimer un coût purge aussi sa Zuordnung chez le Statistiker (pas d'orphelin)", async () => {
    const k = await repo.kostenSpeichern({ kategorie: "psa_kleidung", bezeichnung: "X", betrag: 10, datum: "2026-08-01" });
    const { sSet, sGet } = await import("../lib/storage.js");
    await sSet("state:statistik", { zuordnungen: { [k.id]: { baustelle: "Speyer Bf" } } });
    await repo.kostenLoeschen(k.id, { grund: "Banc: geprüfte Löschung" });
    const st = await sGet("state:statistik", {});
    expect(st.zuordnungen[k.id]).toBeUndefined();
  });
  it("F3 · un article PSA avec stock et seuil minimal", async () => {
    const a = await repo.psaArtikelSpeichern({ name: "Warnweste", groesse: "L", bestand: 12, mindest: 5 });
    expect(a.bestand).toBe(12);
    expect(a.mindest).toBe(5);
  });
  it("F4 · une Bestellung naît « offen »", async () => {
    const a = await repo.psaArtikelSpeichern({ name: "Helm", bestand: 3, mindest: 2 });
    const b = await repo.psaBestellungSpeichern({ artikelId: a.id, menge: 10, lieferant: "Engelbert", betrag: 320 });
    expect(b.status).toBe("offen");
  });
  it("F5 · la LIVRAISON monte le stock ET crée le coût pour le Statistiker", async () => {
    const a = await repo.psaArtikelSpeichern({ name: "Helm", bestand: 3, mindest: 2 });
    const b = await repo.psaBestellungSpeichern({ artikelId: a.id, menge: 10, betrag: 320 });
    await repo.psaBestellungLiefern(b.id);
    const vw = await repo.uebersicht();
    expect(vw.psaArtikel.find((x) => x.id === a.id).bestand).toBe(13);
    expect(vw.kostenPositionen.some((k) => k.kategorie === "psa_kleidung" && k.quelleId === b.id)).toBe(true);
  });
  it("F6 · livrer deux fois n'ajoute RIEN de plus (idempotent)", async () => {
    const a = await repo.psaArtikelSpeichern({ name: "Helm", bestand: 3, mindest: 2 });
    const b = await repo.psaBestellungSpeichern({ artikelId: a.id, menge: 10, betrag: 320 });
    await repo.psaBestellungLiefern(b.id);
    await repo.psaBestellungLiefern(b.id);
    const vw = await repo.uebersicht();
    expect(vw.psaArtikel.find((x) => x.id === a.id).bestand).toBe(13);
    expect(vw.kostenPositionen.filter((k) => k.quelleId === b.id)).toHaveLength(1);
  });
  it("F7 · une Bestellung livrée ne se modifie plus", async () => {
    const a = await repo.psaArtikelSpeichern({ name: "Helm", bestand: 3, mindest: 2 });
    const b = await repo.psaBestellungSpeichern({ artikelId: a.id, menge: 10, betrag: 320 });
    await repo.psaBestellungLiefern(b.id);
    await expect(repo.psaBestellungSpeichern({ id: b.id, artikelId: a.id, menge: 99, betrag: 320 }))
      .rejects.toThrow(/kann nicht geändert werden/);
  });
  it("F8 · supprimer une Bestellung retire aussi son coût lié (pas de coût orphelin)", async () => {
    const a = await repo.psaArtikelSpeichern({ name: "Helm", bestand: 3, mindest: 2 });
    const b = await repo.psaBestellungSpeichern({ artikelId: a.id, menge: 10, betrag: 320 });
    await repo.psaBestellungLiefern(b.id);
    await repo.psaBestellungLoeschen(b.id, { grund: "Banc: geprüfte Löschung" });
    const vw = await repo.uebersicht();
    expect(vw.psaBestellungen).toHaveLength(0);
    expect(vw.kostenPositionen.filter((k) => k.quelleId === b.id)).toHaveLength(0);
  });
});

// ============================================================
//  G · INTERCONNEXION & SYNCHRO (6)
// ============================================================
describe("G · interconnexion & synchro (n°85)", () => {
  // 11.09.2026 — LA CLAUSE n°75 SE SÉPARE EN DEUX, ET LES DEUX SONT MESURÉES.
  // Le drapeau `pflicht` ferme toujours TOUTES les fonctions (n°75 intact) ;
  // une liste de fonctions ne ferme que les siennes (ordre du CEO du 11.09 :
  // « il doit être planifiable sur sa fonction qui est OK »).
  it("G1 · Pflicht ferme TOUTES les fonctions ; une liste de fonctions ne ferme que les siennes", async () => {
    const pflicht = await repo.dokumentTypSpeichern({ name: "Alt-Regel-Pflicht", pflicht: true });
    await repo.dokumentSpeichern({ mitarbeiterId: ANNA.id, typId: pflicht.id, ablaufAm: "2020-01-01" });
    await repo.funktionenSetzen(ANNA.id, ["200 ARB"]); // aucune Funktion ne sauve d'un Pflicht
    expect(await gesperrtIds(ANNA)).toContain(ANNA.id);
    const vw = await repo.uebersicht();
    expect(vw.maFunktionen[ANNA.id]).toEqual(["200 HELFER"]); // le mapping Verwaltung fait foi (Wortlaut 552 : 200 HELFER)

    // …et le même dossier, avec un type qui NOMME une autre fonction, la laisse travailler.
    await repo.dokumentLoeschen((await repo.uebersicht()).maDokumente.find((d) => d.typId === pflicht.id).id, { grund: "Banc: geprüfte Löschung" });
    const jeFunktion = await repo.dokumentTypSpeichern({ name: "Alt-Regel-Sakra", voraussetzungFuerFunktionen: ["150 SA"] });
    await repo.dokumentSpeichern({ mitarbeiterId: ANNA.id, typId: jeFunktion.id, ablaufAm: "2020-01-01" });
    expect(await gesperrtIds(ANNA)).not.toContain(ANNA.id);
  });
  it("G2 · le document expiré d'Anna ne bloque JAMAIS Bernd", async () => {
    await pflichtDok({ ma: ANNA, ablaufAm: "2020-01-01" });
    const vw = await repo.uebersicht();
    const beide = nichtPlanbar([ANNA, BERND], vw.maDokumente, vw.dokumentTypen, vw.maFunktionen);
    expect(beide.map((x) => x.id)).toContain(ANNA.id);
    expect(beide.map((x) => x.id)).not.toContain(BERND.id);
  });
  it("G3 · SYNCHRO : deux documents déposés au même instant — les deux restent", async () => {
    const typ = await repo.dokumentTypSpeichern({ name: "T" });
    await Promise.all([
      repo.dokumentSpeichern({ mitarbeiterId: ANNA.id, typId: typ.id, ablaufAm: inTagen(100) }),
      repo.dokumentSpeichern({ mitarbeiterId: BERND.id, typId: typ.id, ablaufAm: inTagen(200) }),
    ]);
    expect((await repo.uebersicht()).maDokumente).toHaveLength(2);
  });
  it("G4 · SYNCHRO : deux coûts au même instant — les deux restent", async () => {
    await Promise.all([
      repo.kostenSpeichern({ kategorie: "psa_kleidung", bezeichnung: "A", betrag: 10, datum: "2026-08-01" }),
      repo.kostenSpeichern({ kategorie: "psa_kleidung", bezeichnung: "B", betrag: 20, datum: "2026-08-01" }),
    ]);
    expect((await repo.uebersicht()).kostenPositionen).toHaveLength(2);
  });
  it("G5 · VOLUME : 40 documents, le verdict planbar reste exact", async () => {
    const typ = await repo.dokumentTypSpeichern({ name: "Massentyp", pflicht: true });
    for (let i = 0; i < 40; i++) {
      const d = await repo.dokumentSpeichern({ mitarbeiterId: i % 2 ? BERND.id : ANNA.id, typId: typ.id, ablaufAm: inTagen(300) });
      await repo.dokumentPruefen({ id: d.id, status: "geprueft", akteur: "V" });
    }
    const vw = await repo.uebersicht();
    expect(vw.maDokumente).toHaveLength(40);
    expect(nichtPlanbar([ANNA, BERND], vw.maDokumente, vw.dokumentTypen, vw.maFunktionen)).toHaveLength(0);
  });
  it("G6 · le tableau de bord expose TOUS les registres du profil", async () => {
    const vw = await repo.uebersicht();
    for (const k of ["dokumentTypen", "maDokumente", "schulungen", "kostenPositionen", "psaArtikel", "psaBestellungen", "medizinischZugriffe"])
      expect(Array.isArray(vw[k]), k).toBe(true);
    expect(typeof vw.urlaubKonto).toBe("object");
    expect(typeof vw.maFunktionen).toBe("object");
  });
});
