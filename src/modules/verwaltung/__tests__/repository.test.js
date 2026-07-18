// Tests du repository verwaltung (backend kv sur la mémoire — même code que la
// démo/recette) : CRUD Dokumenttypen/Dokumente/Schulungen/Kosten, Urlaub par MA,
// blocage planbar via la logic, ouverture médicale LOGGÉE (DSGVO), et le seed
// démo (Bertan non planbar par BÜP expiré, Daniel SiPO à J-15, coûts & Urlaub).
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository, verwaltungBackend, seedeDemoVerwaltung, VERWALTUNG_KEY } from "../repository.js";
import { nichtPlanbar, maPlanbar, dokumentStatus, kostenSumme } from "../logic.js";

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
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "SiPO-Schein", kategorie: "schein", voraussetzungFuerFunktionen: ["100 SiPO"] });
    expect(t.id).toBeTruthy();
    await expect(verwaltungRepository.dokumentTypSpeichern({ name: "sipo-schein", kategorie: "schein" }))
      .rejects.toThrow(/bereits vorhanden/);
    const t2 = await verwaltungRepository.dokumentTypSpeichern({ id: t.id, name: "SiPO-Schein", kategorie: "schein", voraussetzungFuerFunktionen: ["100 SiPO", "325 BÜP"] });
    expect(t2.voraussetzungFuerFunktionen).toEqual(["100 SiPO", "325 BÜP"]);
    const u = await verwaltungRepository.uebersicht();
    expect(u.dokumentTypen).toHaveLength(1);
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
    await verwaltungRepository.dokumentLoeschen(d.id);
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
    const s = await verwaltungRepository.schulungSpeichern({ thema: "Erste Hilfe", kosten: 90 });
    expect(s.kosten).toBe(90);
    const s2 = await verwaltungRepository.schulungSpeichern({ thema: "Gruppe" });
    expect(s2.kosten).toBe(0);
    await verwaltungRepository.schulungLoeschen(s.id);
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
    await verwaltungRepository.kostenLoeschen(k.id);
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

describe("seed démo — le banc de recette", () => {
  const MA = [
    { id: "daniel-hebinger", name: "Daniel Hebinger" },
    { id: "teddy-noumsi", name: "Teddy Noumsi" },
    { id: "franck-nami", name: "Franck Nami" },
    { id: "mesut-akbas", name: "Mesut Akbas" },
    { id: "bertan-bogazkaya", name: "Bertan Bogazkaya" },
  ];
  it("seed les 5 collections + funktionen par MA", async () => {
    seedeDemoVerwaltung();
    const u = await verwaltungRepository.uebersicht();
    expect(u.dokumentTypen.length).toBeGreaterThanOrEqual(6);
    expect(u.maDokumente.length).toBeGreaterThanOrEqual(8);
    expect(u.schulungen.length).toBeGreaterThanOrEqual(3);
    expect(u.kostenPositionen.length).toBeGreaterThanOrEqual(6);
    expect(Object.keys(u.urlaubKonto)).toHaveLength(5);
    expect(u.maFunktionen["bertan-bogazkaya"]).toEqual(["325 BÜP"]);
  });
  it("Bertan NON planbar (BÜP-Schein expiré = Voraussetzung {325 BÜP})", async () => {
    seedeDemoVerwaltung();
    const u = await verwaltungRepository.uebersicht();
    const g = nichtPlanbar(MA, u.maDokumente, u.dokumentTypen, u.maFunktionen);
    expect(g.map((x) => x.name)).toContain("Bertan Bogazkaya");
    expect(g.find((x) => x.id === "bertan-bogazkaya").gruende[0].typName).toMatch(/BÜP/);
  });
  it("Daniel PLANBAR mais son SiPO-Schein läuft ab (fenêtre J-30/J-7)", async () => {
    seedeDemoVerwaltung();
    const u = await verwaltungRepository.uebersicht();
    const g = nichtPlanbar(MA, u.maDokumente, u.dokumentTypen, u.maFunktionen);
    expect(g.map((x) => x.id)).not.toContain("daniel-hebinger");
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
});
