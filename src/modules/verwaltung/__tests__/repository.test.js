// Tests du repository verwaltung (backend kv sur la mémoire — même code que la
// démo/recette) : CRUD Dokumenttypen/Dokumente/Schulungen/Kosten, Urlaub par MA,
// blocage planbar via la logic, ouverture médicale LOGGÉE (DSGVO), et le seed
// démo (Bertil non planbar par BÜP expiré, Dorian SiPO à J-15, coûts & Urlaub).
import { describe, it, expect, beforeEach } from "vitest";
import { vi as viHorloge, afterAll as apresTout } from "vitest";
//  HORLOGE TENUE (bancs datés, A.q-waechter, 11.11.2026) : les données de ce banc sont datées (2026–2028) ;
//  sans horloge tenue il rougit au rejeu daté (29.02.2028, 00:30 Berlin l'été). Mêmes assertions, à date fixe.
viHorloge.useFakeTimers({ now: new Date("2026-11-11T11:00:00.000Z"), toFake: ["Date"] });
apresTout(() => { viHorloge.useRealTimers(); });
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { verwaltungRepository, verwaltungBackend, seedeDemoVerwaltung, VERWALTUNG_KEY,
  pruefungsscheinName, pruefungsscheinNameVon, PRUEFUNGSSCHEIN_TYPEN_STANDARD,
  PRUEFUNGSSCHEIN_FUSIONEN } from "../repository.js";
import { FUNKTIONS_KATALOG } from "../../../lib/funktionen.js";
import { nichtPlanbar, maPlanbar, dokumentStatus, kostenSumme, kostenNachKategorie, psaUnterMindest, DOKUMENT_KATEGORIEN } from "../logic.js";

const iso = (t) => {
  const d = new Date(Date.now() + t * 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); // backend kv sur MEM — exactement le chemin de la recette
});

describe("sélection de backend", () => {
  it("DEMO → kv (aucune requête réseau)", () => {
    expect(verwaltungBackend()).toBe("kv");
  });
});

describe("Dokumenttypen — catalogue", () => {
  it("ajoute, refuse le doublon de nom (insensible casse), édite", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "SiPO-Schein", kategorie: "schein", voraussetzungFuerFunktionen: ["100 SI"] });
    expect(t.id).toBeTruthy();
    await expect(verwaltungRepository.dokumentTypSpeichern({ name: "sipo-schein", kategorie: "schein" }))
      .rejects.toThrow(/bereits vorhanden/);
    const t2 = await verwaltungRepository.dokumentTypSpeichern({ id: t.id, name: "SiPO-Schein", kategorie: "schein", voraussetzungFuerFunktionen: ["100 SI", "325 BÜP"] });
    expect(t2.voraussetzungFuerFunktionen).toEqual(["100 SI", "325 BÜP"]);
    const u = await verwaltungRepository.uebersicht();
    expect(u.dokumentTypen).toHaveLength(1);
  });

  it("n°70 : frei programmierbar — löschen inclus, mais jamais un typ encore porté", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "Testschein", kategorie: "schein" });
    await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m1", typId: t.id, ausgestelltAm: iso(-10), ablaufAm: iso(300) });
    await expect(verwaltungRepository.dokumentTypLoeschen(t.id, "Verwaltung", "Banc: geprüfte Löschung"),
      "un typ porté par des documents ne part pas en silence").rejects.toThrow(/erst entfernen/i);
    const u1 = await verwaltungRepository.uebersicht();
    await verwaltungRepository.dokumentLoeschen(u1.maDokumente.find((d) => d.typId === t.id).id, { grund: "Banc: geprüfte Löschung" });
    expect(await verwaltungRepository.dokumentTypLoeschen(t.id, "Verwaltung", "Banc: geprüfte Löschung")).toBe(true);
    const u2 = await verwaltungRepository.uebersicht();
    expect(u2.dokumentTypen.find((x) => x.id === t.id)).toBeUndefined();
  });
});

describe("n°72 — la Schulung est une PÉRIODE von–bis, payée ou non", () => {
  it("von/bis/bezahlt sont stockés ; datum reste aligné sur von (statistique)", async () => {
    const s = await verwaltungRepository.schulungSpeichern({
      mitarbeiterId: "m1", thema: "SiPo-Auffrischung",
      von: "2026-09-07", bis: "2026-09-09", kosten: 320 });
    expect(s.von).toBe("2026-09-07");
    expect(s.bis).toBe("2026-09-09");
    expect(s.bisDatum, "le lecteur historique lit bisDatum").toBe("2026-09-09");
    expect(s.datum, "la statistique lit datum = von").toBe("2026-09-07");
    expect(s.bezahlt, "personne n'a confirmé le règlement").toBe("offen");
    const b = await verwaltungRepository.schulungSpeichern({ ...s, bezahlt: "bezahlt" });
    expect(b.bezahlt).toBe("bezahlt");
  });

  it("bis avant von : refusé", async () => {
    await expect(verwaltungRepository.schulungSpeichern({
      thema: "X", von: "2026-09-09", bis: "2026-09-07" })).rejects.toThrow(/Bis liegt vor Von/);
  });
});

describe("Dokumente d'un MA + blocage planbar (via la logic)", () => {
  it("ajoute un document, soft-delete conserve la ligne mais l'ignore", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "BÜP", kategorie: "schein", voraussetzungFuerFunktionen: ["325 BÜP"] });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m1", typId: t.id, ablaufAm: iso(-2) });
    await verwaltungRepository.funktionenSetzen("m1", ["325 BÜP"]);
    let u = await verwaltungRepository.uebersicht();
    // Voraussetzung expirée → non planbar
    expect(maPlanbar(u.maDokumente.filter((x) => x.mitarbeiterId === "m1"), u.dokumentTypen, ["325 BÜP"]).planbar).toBe(false);
    await verwaltungRepository.dokumentLoeschen(d.id, { grund: "Banc: geprüfte Löschung" });
    u = await verwaltungRepository.uebersicht();
    expect(u.maDokumente).toHaveLength(1); // ligne conservée
    expect(u.maDokumente[0].deletedAt).toBeTruthy();
    expect(maPlanbar(u.maDokumente, u.dokumentTypen, ["325 BÜP"]).planbar).toBe(true); // ignoré
  });
  it("refuse un document sans MA ou sans typ", async () => {
    await expect(verwaltungRepository.dokumentSpeichern({ typId: "t1" })).rejects.toThrow(/Mitarbeiter/);
    await expect(verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m1" })).rejects.toThrow(/Dokumenttyp/);
  });
});

describe("Medizinisch — ouverture LOGGÉE (Art. 9 DSGVO)", () => {
  it("chaque ouverture ajoute une entrée au protocole ; type non médical refusé", async () => {
    const med = await verwaltungRepository.dokumentTypSpeichern({ name: "G25", kategorie: "medizinisch" });
    const schein = await verwaltungRepository.dokumentTypSpeichern({ name: "SiPO", kategorie: "schein" });
    const dMed = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m1", typId: med.id, fname: "g25.pdf" });
    const dSchein = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m1", typId: schein.id });

    const r = await verwaltungRepository.medizinischOeffnen({ dokumentId: dMed.id, akteur: "Verwaltung Test" });
    expect(r.mitarbeiterId).toBe("m1");
    expect(r.fname).toBe("g25.pdf");
    await verwaltungRepository.medizinischOeffnen({ dokumentId: dMed.id, akteur: "Verwaltung Test" });
    const u = await verwaltungRepository.uebersicht();
    expect(u.medizinischZugriffe).toHaveLength(2); // chaque lecture tracée
    expect(u.medizinischZugriffe[0].akteur).toBe("Verwaltung Test");

    await expect(verwaltungRepository.medizinischOeffnen({ dokumentId: dSchein.id }))
      .rejects.toThrow(/nicht medizinisch/);
    await expect(verwaltungRepository.medizinischOeffnen({ dokumentId: "nix" }))
      .rejects.toThrow(/nicht gefunden/);
  });
});

describe("Schulungen & Kosten & Urlaub", () => {
  it("Schulung : ajout/édition/suppression, kosten par défaut 0", async () => {
    const s = await verwaltungRepository.schulungSpeichern({ thema: "Erste Hilfe", von: "2026-11-03", kosten: 90 }); // 23.10 : date obligatoire depuis SIM5 lot A.
    expect(s.kosten).toBe(90);
    const s2 = await verwaltungRepository.schulungSpeichern({ thema: "Gruppe", von: "2026-11-03" }); // 23.10 : idem. Ce cas nomme « kosten par defaut 0 » : la date le laisse l'atteindre.
    expect(s2.kosten).toBe(0);
    await verwaltungRepository.schulungLoeschen(s.id, { grund: "Banc: geprüfte Löschung" });
    const u = await verwaltungRepository.uebersicht();
    expect(u.schulungen).toHaveLength(1);
    await expect(verwaltungRepository.schulungSpeichern({ thema: "" })).rejects.toThrow(/Thema/);
  });
  it("Kosten : ajout (frei exige libellé), récap, suppression", async () => {
    await verwaltungRepository.kostenSpeichern({ kategorie: "steuern", betrag: 1000 });
    await verwaltungRepository.kostenSpeichern({ kategorie: "leasing", betrag: 420, fahrzeugId: "fz-crafter" });
    await expect(verwaltungRepository.kostenSpeichern({ kategorie: "frei", betrag: 50 })).rejects.toThrow(/Freie Kategorie/);
    const k = await verwaltungRepository.kostenSpeichern({ kategorie: "frei", kategorieFrei: "Büro", betrag: 50 });
    const u = await verwaltungRepository.uebersicht();
    expect(kostenSumme(u.kostenPositionen)).toBe(1470);
    await verwaltungRepository.kostenLoeschen(k.id, { grund: "Banc: geprüfte Löschung" });
    expect((await verwaltungRepository.uebersicht()).kostenPositionen).toHaveLength(2);
  });
  it("Urlaub : par MA, refuse valeurs négatives", async () => {
    const k = await verwaltungRepository.urlaubSpeichern("m1", { anspruch: 30, genommen: 12, uebertrag: 3 });
    expect(k.jahr).toBeGreaterThan(2000);
    const u = await verwaltungRepository.uebersicht();
    expect(u.urlaubKonto.m1.anspruch).toBe(30);
    await expect(verwaltungRepository.urlaubSpeichern("m1", { anspruch: -1 })).rejects.toThrow(/negativ/);
    await expect(verwaltungRepository.urlaubSpeichern(null, {})).rejects.toThrow(/Mitarbeiter/);
  });
});

describe("PSA & Kleidung — stock EPI + Bestellungen → kosten psa_kleidung", () => {
  it("CRUD article PSA + validation", async () => {
    const a = await verwaltungRepository.psaArtikelSpeichern({ name: "Sicherheitsschuhe", bestand: 18, mindest: 10, einheit: "Paar" });
    expect(a.id).toBeTruthy();
    expect(a.bestand).toBe(18);
    await expect(verwaltungRepository.psaArtikelSpeichern({ name: "" })).rejects.toThrow(/Bezeichnung/);
    const a2 = await verwaltungRepository.psaArtikelSpeichern({ id: a.id, name: "Sicherheitsschuhe S3", bestand: 20, mindest: 10 });
    expect(a2.name).toBe("Sicherheitsschuhe S3");
    let u = await verwaltungRepository.uebersicht();
    expect(u.psaArtikel).toHaveLength(1);
    await verwaltungRepository.psaArtikelLoeschen(a.id, { grund: "Banc: geprüfte Löschung" });
    u = await verwaltungRepository.uebersicht();
    expect(u.psaArtikel).toHaveLength(0);
  });

  it("Bestellung livrée : incrémente le stock ET crée un coût psa_kleidung", async () => {
    const a = await verwaltungRepository.psaArtikelSpeichern({ name: "Handschuhe", bestand: 4, mindest: 10 });
    const b = await verwaltungRepository.psaBestellungSpeichern({ artikelId: a.id, menge: 30, betrag: 120, lieferant: "Würth", status: "offen" });
    expect(b.status).toBe("offen");
    await expect(verwaltungRepository.psaBestellungSpeichern({ menge: 5 })).rejects.toThrow(/Artikel/);

    const geliefert = await verwaltungRepository.psaBestellungLiefern(b.id);
    expect(geliefert.status).toBe("geliefert");
    expect(geliefert.kostenId).toBeTruthy();

    const u = await verwaltungRepository.uebersicht();
    // stock augmenté de la Menge
    expect(u.psaArtikel.find((x) => x.id === a.id).bestand).toBe(34);
    // coût psa_kleidung créé et lié
    const kosten = u.kostenPositionen.find((k) => k.id === geliefert.kostenId);
    expect(kosten).toBeTruthy();
    expect(kosten.kategorie).toBe("psa_kleidung");
    expect(kosten.betrag).toBe(120);
    expect(kostenNachKategorie(u.kostenPositionen).psa_kleidung).toBe(120);
  });

  it("liefern est idempotent (pas de double stock/coût)", async () => {
    const a = await verwaltungRepository.psaArtikelSpeichern({ name: "Helm", bestand: 5, mindest: 3 });
    const b = await verwaltungRepository.psaBestellungSpeichern({ artikelId: a.id, menge: 10, betrag: 200 });
    await verwaltungRepository.psaBestellungLiefern(b.id);
    await verwaltungRepository.psaBestellungLiefern(b.id); // 2e appel sans effet
    const u = await verwaltungRepository.uebersicht();
    expect(u.psaArtikel.find((x) => x.id === a.id).bestand).toBe(15); // +10 une seule fois
    expect(u.kostenPositionen.filter((k) => k.kategorie === "psa_kleidung")).toHaveLength(1);
    // édition d'une Bestellung livrée interdite
    await expect(verwaltungRepository.psaBestellungSpeichern({ id: b.id, artikelId: a.id, menge: 99, betrag: 1 }))
      .rejects.toThrow(/geändert/);
  });

  it("supprimer une Bestellung livrée retire aussi le coût lié", async () => {
    const a = await verwaltungRepository.psaArtikelSpeichern({ name: "Weste", bestand: 5, mindest: 3 });
    const b = await verwaltungRepository.psaBestellungSpeichern({ artikelId: a.id, menge: 10, betrag: 90 });
    const g = await verwaltungRepository.psaBestellungLiefern(b.id);
    await verwaltungRepository.psaBestellungLoeschen(b.id, { grund: "Banc: geprüfte Löschung" });
    const u = await verwaltungRepository.uebersicht();
    expect(u.psaBestellungen.find((x) => x.id === b.id)).toBeUndefined();
    expect(u.kostenPositionen.find((k) => k.id === g.kostenId)).toBeUndefined();
  });
});

describe("seed démo — le banc de recette", () => {
  const MA = [
    { id: "enno-sandmark", name: "Enno Sandmark" },
    { id: "linus-tannreich", name: "Linus Tannreich" },
    { id: "arvid-brachfeld", name: "Arvid Brachfeld" },
    { id: "sverre-morgental", name: "Sverre Morgental" },
    { id: "joris-fernbach", name: "Joris Fernbach" },
  ];
  it("seed les 5 collections + funktionen par MA", async () => {
    seedeDemoVerwaltung();
    const u = await verwaltungRepository.uebersicht();
    expect(u.dokumentTypen.length).toBeGreaterThanOrEqual(6);
    expect(u.maDokumente.length).toBeGreaterThanOrEqual(8);
    expect(u.schulungen.length).toBeGreaterThanOrEqual(3);
    expect(u.kostenPositionen.length).toBeGreaterThanOrEqual(6);
    expect(Object.keys(u.urlaubKonto)).toHaveLength(5);
    expect(u.maFunktionen["joris-fernbach"]).toEqual(["325 BÜP"]);
  });
  it("Bertil NON planbar (BÜP-Schein expiré = Voraussetzung {325 BÜP})", async () => {
    seedeDemoVerwaltung();
    const u = await verwaltungRepository.uebersicht();
    const g = nichtPlanbar(MA, u.maDokumente, u.dokumentTypen, u.maFunktionen);
    expect(g.map((x) => x.name)).toContain("Joris Fernbach");
    expect(g.find((x) => x.id === "joris-fernbach").gruende[0].typName).toMatch(/BÜP/);
  });
  it("Dorian PLANBAR mais son SiPO-Schein läuft ab (fenêtre J-30/J-7)", async () => {
    seedeDemoVerwaltung();
    const u = await verwaltungRepository.uebersicht();
    const g = nichtPlanbar(MA, u.maDokumente, u.dokumentTypen, u.maFunktionen);
    expect(g.map((x) => x.id)).not.toContain("enno-sandmark");
    const sipo = u.maDokumente.find((d) => d.id === "md-d-sipo");
    const typ = u.dokumentTypen.find((t) => t.id === sipo.typId);
    expect(dokumentStatus(sipo.ablaufAm, typ.warnungTage)).toBe("laeuft_ab");
  });
  it("un document médical seedé existe et n'expose aucun contenu par défaut", async () => {
    seedeDemoVerwaltung();
    const u = await verwaltungRepository.uebersicht();
    const med = u.dokumentTypen.filter((t) => t.kategorie === "medizinisch");
    expect(med.length).toBeGreaterThanOrEqual(1);
    const medDocs = u.maDokumente.filter((d) => med.some((t) => t.id === d.typId));
    expect(medDocs.length).toBeGreaterThanOrEqual(1);
    expect(u.medizinischZugriffe).toHaveLength(0); // aucun accès tant qu'on n'ouvre pas
  });
  it("le seed écrit bien la clé sidecar state:verwaltung", async () => {
    seedeDemoVerwaltung();
    expect(MEM[VERWALTUNG_KEY]).toBeTruthy();
  });
  it("PSA & Kleidung seedé : articles (1 sous seuil) + Bestellungen + coût lié", async () => {
    seedeDemoVerwaltung();
    const u = await verwaltungRepository.uebersicht();
    expect(u.psaArtikel.length).toBeGreaterThanOrEqual(5);
    expect(u.psaBestellungen.length).toBeGreaterThanOrEqual(3);
    // Arbeitshandschuhe sous le seuil → radar
    expect(psaUnterMindest(u.psaArtikel).length).toBeGreaterThanOrEqual(1);
    // la Bestellung livrée porte un coût psa_kleidung lié
    const geliefert = u.psaBestellungen.find((b) => b.status === "geliefert");
    expect(geliefert).toBeTruthy();
    expect(u.kostenPositionen.find((k) => k.id === geliefert.kostenId && k.kategorie === "psa_kleidung")).toBeTruthy();
  });
});

// ============================================================
//  Bloc 9 (mission 48) — le CONTRÔLE des documents : « personne ayant
//  vérifié ; date de vérification », et les états manquant/expiré/
//  invalide/non contrôlé/ambigu BLOQUENT la planification.
// ============================================================
import { dokumentPruefung, PRUEF_STICHTAG } from "../logic.js";
import { verlaufListe, setVerlaufAkteur } from "../../../lib/verlauf.js";

describe("Bloc 9 — Prüfung des documents", () => {
  const TYP = [{ id: "t1", name: "SiPO-Schein", kategorie: "schein",
    voraussetzungFuerFunktionen: ["100 SiPO"], warnungTage: [30, 7] }];
  const dok = (extra = {}) => ({ id: "d1", mitarbeiterId: "m1", typId: "t1",
    ausgestelltAm: "2026-01-01", ablaufAm: "2027-01-01", deletedAt: null,
    createdAt: new Date().toISOString(), ...extra });

  it("Bestandsschutz : un document d'AVANT le Stichtag vaut geprüft", () => {
    expect(dokumentPruefung({ createdAt: "2026-07-01T08:00:00Z" })).toBe("geprueft");
    expect(dokumentPruefung({})).toBe("geprueft"); // très ancien, sans createdAt
    expect(PRUEF_STICHTAG).toBe("2026-08-04");
  });

  it("un document NOUVEAU sans contrôle est « ungeprueft » — et BLOQUE", () => {
    expect(dokumentPruefung(dok())).toBe("ungeprueft");
    const p = maPlanbar([dok()], TYP, ["100 SiPO"]);
    expect(p.planbar, "non contrôlé → pas planifiable").toBe(false);
    expect(p.gruende[0].pruef).toBe("ungeprueft");
  });

  it("unklar (ambigu) et ungueltig (invalide) bloquent aussi ; geprüft libère", () => {
    for (const st of ["unklar", "ungueltig"]) {
      const p = maPlanbar([dok({ pruefung: { status: st, wer: "V", am: "t" } })], TYP, ["100 SiPO"]);
      expect(p.planbar, st + " → bloqué").toBe(false);
    }
    const ok = maPlanbar([dok({ pruefung: { status: "geprueft", wer: "V", am: "t" } })], TYP, ["100 SiPO"]);
    expect(ok.planbar, "geprüft + gültig → planifiable").toBe(true);
  });

  it("expiré bloque même geprüft ; le renouvellement geprüft libère", () => {
    const alt = dok({ id: "d-alt", ablaufAm: "2026-01-02", pruefung: { status: "geprueft", wer: "V", am: "t" } });
    expect(maPlanbar([alt], TYP, ["100 SiPO"]).planbar).toBe(false);
    const neu = dok({ id: "d-neu", pruefung: { status: "geprueft", wer: "V", am: "t" } });
    expect(maPlanbar([alt, neu], TYP, ["100 SiPO"]).planbar, "l'exemplaire valable+geprüft gagne").toBe(true);
  });

  it("dokumentPruefen : écrit wer+am, exige un motif pour unklar/ungueltig, trace", async () => {
    setVerlaufAkteur({ name: "Anna V.", rolle: "verwaltung" });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m9", typId: "t1",
      ausgestelltAm: "2026-08-01", ablaufAm: "2027-08-01" });
    await expect(verwaltungRepository.dokumentPruefen({ id: d.id, status: "unklar", akteur: "Anna V." }))
      .rejects.toThrow(/Motiv fehlt/);
    const pr = await verwaltungRepository.dokumentPruefen({ id: d.id, status: "geprueft", akteur: "Anna V." });
    expect(pr.wer, "personne ayant vérifié").toBe("Anna V.");
    expect(pr.am, "date de vérification").toMatch(/^\d{4}-\d{2}-\d{2}T/);
    const v = await verlaufListe("verwaltung");
    const ev = v.find((x) => x.aktion === "dokument_geprueft");
    expect(ev && [ev.vorher, ev.nachher]).toEqual(["ungeprueft", "geprueft"]);
    expect(ev.rolle).toBe("verwaltung");
  });

  // 11.09.2026 — LE SEMIS COMPTE DÉSORMAIS 4 + 11. L'attente « 4 » figeait le
  // catalogue d'avant l'ordre du CEO ; la question posée ici ne change pas
  // (« le semis se pose une fois, et la Verwaltung reste souveraine »), seul
  // le nombre bouge, et le Schein de fonction remplace le générique comme
  // pièce qui ferme la planification. Onze et non treize depuis l'ordre du
  // même jour, 17 h 50 : SA W partage le Schein de SA, ARB W celui d'ARB.
  it("standardTypenSicherstellen : les 4 + 11 standards sont posés une fois et restent librement modifiables", async () => {
    const r1 = await verwaltungRepository.standardTypenSicherstellen();
    expect(r1.angelegt, "quatre pièces de base et onze Prüfungsscheine de fonction")
      .toBe(4 + PRUEFUNGSSCHEIN_TYPEN_STANDARD.length);
    expect(PRUEFUNGSSCHEIN_TYPEN_STANDARD).toHaveLength(11);
    const r2 = await verwaltungRepository.standardTypenSicherstellen();
    expect(r2.angelegt, "déjà là → rien").toBe(0);
    const u = await verwaltungRepository.uebersicht();
    const namen = u.dokumentTypen.map((t) => t.name);
    for (const n of ["Psychologische Untersuchung", "Bahnarzt-Untersuchung", "Aufenthaltstitel und Arbeitserlaubnis", "Prüfungsschein"])
      expect(namen).toContain(n);
    for (const f of FUNKTIONS_KATALOG) {
      // Les deux fonctions absorbées n'ont plus de papier à elles : leur nom
      // ne doit PAS être au registre, c'est la preuve de la fusion.
      if (PRUEFUNGSSCHEIN_FUSIONEN[f.code]) expect(namen).not.toContain(pruefungsscheinName(f));
      else expect(namen).toContain(pruefungsscheinName(f));
    }
    expect(u.dokumentTypen.find((t) => t.name === pruefungsscheinNameVon("150")).voraussetzungFuerFunktionen,
      "un seul Schein pour le Sakra et le Sakra Weiche").toEqual(["150", "175"]);
    expect(u.dokumentTypen.find((t) => t.name === "Aufenthaltstitel und Arbeitserlaubnis").kategorie)
      .toBe("aufenthalt_arbeit");
    expect(u.dokumentTypen.filter((t) => t.pflicht).map((t) => t.name).sort(),
      "trois pièces se demandent à tout le monde ; les Scheine, non — chacun ne vaut que pour sa fonction")
      .toEqual(["Aufenthaltstitel und Arbeitserlaubnis", "Bahnarzt-Untersuchung", "Psychologische Untersuchung"]);
    const hib = u.dokumentTypen.find((t) => t.name === pruefungsscheinName(
      FUNKTIONS_KATALOG.find((f) => f.code === "375")));
    expect(hib.voraussetzungFuerFunktionen).toEqual(["375"]);
    const abgelaufen = { id: "std-alt", mitarbeiterId: "ma-std", typId: hib.id,
      ablaufAm: "2020-01-01", pruefung: { status: "geprueft", wer: "V", am: "2020-01-01" } };
    expect(maPlanbar([abgelaufen], u.dokumentTypen, ["375 HIB"]).planbar,
      "un Schein de fonction expiré ferme SA fonction").toBe(false);
    expect(maPlanbar([abgelaufen], u.dokumentTypen, ["100 SI"]).planbar,
      "…et laisse passer l'autre fonction du même homme, le même jour").toBe(true);
  });

  it("un standard renommé ou supprimé ne revient jamais après la réinitialisation de l'écran", async () => {
    await verwaltungRepository.standardTypenSicherstellen();
    let u = await verwaltungRepository.uebersicht();
    const psych = u.dokumentTypen.find((t) => t.name === "Psychologische Untersuchung");
    const bahn = u.dokumentTypen.find((t) => t.name === "Bahnarzt-Untersuchung");
    await verwaltungRepository.dokumentTypSpeichern({ ...psych, name: "Psychologischer Eignungstest" });
    await verwaltungRepository.dokumentTypLoeschen(bahn.id, "Verwaltung", "Hausstandard geändert", "Banc: geprüfte Löschung");
    expect(await verwaltungRepository.standardTypenSicherstellen()).toEqual({ angelegt: 0 });
    u = await verwaltungRepository.uebersicht();
    expect(u.dokumentTypen.some((t) => t.name === "Psychologische Untersuchung")).toBe(false);
    expect(u.dokumentTypen.some((t) => t.name === "Bahnarzt-Untersuchung")).toBe(false);
    expect(u.dokumentTypenPapierkorb.some((t) => t.id === bahn.id)).toBe(true);
  });

  it("la migration réunit Aufenthaltstitel + Arbeitserlaubnis sans perdre les documents", async () => {
    await sSet(VERWALTUNG_KEY, {
      dokumentTypen: [
        { id: "psy", name: "Psychologische Untersuchung", kategorie: "medizinisch", pflicht: false },
        { id: "bahn", name: "Bahnarzt-Untersuchung", kategorie: "medizinisch", pflicht: false },
        { id: "auf", name: "Aufenthaltstitel", kategorie: "schein", pflicht: false },
        { id: "arb", name: "Arbeitserlaubnis", kategorie: "schein", pflicht: false },
        { id: "prf", name: "Prüfungsschein", kategorie: "schein", pflicht: false },
      ],
      maDokumente: [{ id: "dok-arb", mitarbeiterId: "ma-1", typId: "arb", ablaufAm: "2028-01-01" }],
    });
    await verwaltungRepository.standardTypenSicherstellen();
    const u = await verwaltungRepository.uebersicht();
    // 11.09.2026 : la migration v1 → v2 réunit toujours les deux lignes ; le
    // passage v2 → v4 ajoute les onze Scheine de fonction dans la foulée
    // (treize moins les deux absorbés par la fusion SA/SA W et ARB/ARB W).
    expect(u.dokumentTypen).toHaveLength(4 + PRUEFUNGSSCHEIN_TYPEN_STANDARD.length);
    const gemeinsam = u.dokumentTypen.find((t) => t.name === "Aufenthaltstitel und Arbeitserlaubnis");
    expect(gemeinsam).toMatchObject({ id: "auf", kategorie: "aufenthalt_arbeit", pflicht: true });
    expect(u.maDokumente[0].typId, "la pièce de travail suit le type réuni").toBe("auf");
    expect(u.dokumentTypenPapierkorb.find((t) => t.id === "arb")).toBeTruthy();
    // L'ancien semis complet arme ses trois successeurs ; le Prüfungsschein
    // générique, lui, ne ferme plus aucune fonction (il n'en nomme aucune).
    expect(u.dokumentTypen.filter((t) => t.pflicht).map((t) => t.id).sort()).toEqual(["auf", "bahn", "psy"]);
    expect(u.dokumentTypen.find((t) => t.id === "prf").pflicht).toBe(false);
  });

  // ============================================================
  //  DÉFAUT 21.08 — la catégorie que le catalogue ne connaît pas.
  //
  //  Aufenthaltstitel et Arbeitserlaubnis naissaient `kategorie:"aufenthalt"`,
  //  absente de DOKUMENT_KATEGORIEN comme de l'enum SQL. L'écran repliait
  //  l'affichage sur « Sonstiges » — donc personne ne voyait rien — mais
  //  `dokumentTypSpeichern` VALIDE avant d'écrire : toute réécriture rendait
  //  « Unbekannte Kategorie ». Le bouton « Pflicht » réenregistre le type tel
  //  quel : ces deux fiches étaient définitivement figées, sans message
  //  compréhensible et sans champ pour se corriger.
  //
  //  Deux verrous, parce que le défaut a deux moitiés : ne plus EN CRÉER,
  //  et savoir RÉPARER celles qui existent déjà en base.
  // ============================================================
  it("défaut 21.08 · le seed ne crée que des catégories du catalogue", async () => {
    await verwaltungRepository.standardTypenSicherstellen();
    const u = await verwaltungRepository.uebersicht();
    for (const t of u.dokumentTypen)
      expect(DOKUMENT_KATEGORIEN, `catégorie de « ${t.name} »`).toContain(t.kategorie);
  });

  it("défaut 21.08 · un type déjà enregistré avec une catégorie inconnue reste modifiable", async () => {
    // On plante l'état d'AVANT le correctif, tel qu'il dort encore en production.
    await sSet(VERWALTUNG_KEY, {
      dokumentTypen: [{ id: "t-alt", name: "Aufenthaltstitel", kategorie: "aufenthalt",
        voraussetzungFuerFunktionen: [], pflicht: false, warnungTage: [30, 7] }],
      maDokumente: [], schulungen: [], kostenPositionen: [],
      urlaubKonto: {}, urlaubFreigaben: {}, maFunktionen: {}, medizinischZugriffe: [],
      psaArtikel: [], psaBestellungen: [],
    });
    const vorher = (await verwaltungRepository.uebersicht()).dokumentTypen[0];
    // Le geste exact du bouton « Pflicht » : on réenregistre la fiche telle quelle.
    const neu = await verwaltungRepository.dokumentTypSpeichern({ ...vorher, pflicht: true });
    expect(neu.pflicht, "la bascule Pflicht aboutit").toBe(true);
    expect(neu.kategorie, "la catégorie illisible est ramenée au catalogue").toBe("sonstiges");
    expect(neu.name, "le reste de la fiche est intact").toBe("Aufenthaltstitel");
  });
});

// ============================================================
//  Bloc 10 (mission 48) — Vorlage téléversée + verfall 30.03 tracé UNE fois.
// ============================================================
describe("Bloc 10 — Urlaubsantrag-Vorlage et verfall du 30.03", () => {
  it("urlaubVorlageSetzen : stockée avec qui/quand, tracée", async () => {
    setVerlaufAkteur({ name: "Anna V.", rolle: "verwaltung" });
    const v = await verwaltungRepository.urlaubVorlageSetzen({
      fileId: "f-vorlage", fname: "Urlaubsantrag_2026.pdf", akteur: "Anna V." });
    expect(v.fileId).toBe("f-vorlage");
    expect(v.wer).toBe("Anna V.");
    const u = await verwaltungRepository.uebersicht();
    expect(u.urlaubVorlage.fname).toBe("Urlaubsantrag_2026.pdf");
    const ev = (await verlaufListe("verwaltung")).find((x) => x.aktion === "urlaubvorlage_hochgeladen");
    expect(ev && ev.dateien).toEqual(["f-vorlage"]);
  });

  it("uebertragVerfallBuchen : tracé UNE fois — le 2ᵉ appel ne fait RIEN", async () => {
    const r1 = await verwaltungRepository.uebertragVerfallBuchen({
      jahr: 2026, betroffene: ["Dorian (3)"], akteur: "System" });
    expect(r1.schonGebucht).toBe(false);
    const r2 = await verwaltungRepository.uebertragVerfallBuchen({ jahr: 2026 });
    expect(r2.schonGebucht, "jamais exécuté deux fois — marque anti-double").toBe(true);
    const evs = (await verlaufListe("verwaltung")).filter((x) => x.aktion === "urlaub_uebertrag_verfallen");
    expect(evs, "une seule trace pour 2026").toHaveLength(1);
    expect(evs[0].details.jahr).toBe(2026);
    expect(evs[0].details.betroffene).toEqual(["Dorian (3)"]);
  });
});
