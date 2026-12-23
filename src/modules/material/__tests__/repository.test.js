// Tests du repository Materialwirtschaft (backend kv sur la mémoire — même
// code que la démo/recette) : CRUD de l'inventaire du Lager, édition rapide
// d'un champ, et le seed démo (13 articles, 2 sous le seuil → radar rouge).
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository, materialBackend, seedeDemoMaterial, MATERIAL_KEY } from "../repository.js";
import { lagerInventar, inventarRadar, MATERIAL_STAMMDATEN, meinMaterial } from "../logic.js";
import { notificationsRepository, _resetDemo as resetNotifications } from "../../notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); // backend kv sur MEM — exactement le chemin de la recette
  resetNotifications();
});

describe("sélection de backend", () => {
  it("DEMO → kv (aucune requête réseau)", () => {
    expect(materialBackend()).toBe("kv");
  });
});

describe("inventaire — CRUD", () => {
  it("ajoute un article, valide, édite, supprime", async () => {
    const a = await materialRepository.inventarSpeichern({ rolle: "material", name: "Leitkegel 75 cm", kategorie: "absperrung", bestand: 20, mindest: 40, preis: 14 });
    expect(a.id).toBeTruthy();
    expect(a.bestand).toBe(20);
    expect(a.einheit).toBe("Stück"); // défaut
    await expect(materialRepository.inventarSpeichern({ rolle: "material", name: "", bestand: 5 })).rejects.toThrow(/Bezeichnung ist Pflicht/);
    await expect(materialRepository.inventarSpeichern({ rolle: "material", name: "X", bestand: -1 })).rejects.toThrow(/negativ/);
    const a2 = await materialRepository.inventarSpeichern({ rolle: "material", id: a.id, name: "Leitkegel 75 cm", kategorie: "absperrung", bestand: 45, mindest: 40, preis: 14 });
    expect(a2.bestand).toBe(45);
    let u = await materialRepository.uebersicht();
    expect(u.inventar).toHaveLength(MATERIAL_STAMMDATEN.length + 1);
    await materialRepository.inventarLoeschen(a.id, "Artikel wird nicht mehr geführt");
    u = await materialRepository.uebersicht();
    expect(u.inventar).toHaveLength(MATERIAL_STAMMDATEN.length);
  });

  it("édition rapide d'un champ (bestand/mindest/preis)", async () => {
    const a = await materialRepository.inventarSpeichern({ rolle: "material", name: "Signalhorn", bestand: 6, mindest: 4, preis: 65 });
    const b = await materialRepository.inventarFeld(a.id, "bestand", "2");
    expect(b.bestand).toBe(2);
    await expect(materialRepository.inventarFeld(a.id, "bestand", "-3")).rejects.toThrow(/negativ/);
    await expect(materialRepository.inventarFeld(a.id, "foo", "1")).rejects.toThrow(/Unbekanntes Feld/);
    await expect(materialRepository.inventarFeld("nix", "bestand", "1")).rejects.toThrow(/nicht gefunden/);
  });
});

describe("Rückgabe mit Foto und Prüfung", () => {
  it("ändert den Bestand erst nach Freigabe und ist idempotent", async () => {
    MEM[MATERIAL_KEY] = {
      inventar: [{ id: "a1", name: "ATWS Test", bestand: 2, mindest: 0, kategorie: "atws" }],
      bewegungen: [{ id: "b1", artikelId: "a1", typ: "ausgabe", baustelle: "Bf Test", menge: 1,
        empfaenger: "Enno Sandmark", empfaengerId: "enno-sandmark", ts: "2026-07-20T08:00:00Z" }],
      rueckgaben: [], vorschlagEntscheidungen: {},
    };
    const r = await materialRepository.rueckgabeEinreichen({ artikelId: "a1", baustelle: "Bf Test", menge: 1,
      maId: "enno-sandmark", maName: "Enno Sandmark", fotoId: "foto-1", fotoName: "retour.jpg", zustand: "beschaedigt", notiz: "Kabel prüfen" });
    let u = await materialRepository.uebersicht();
    expect(r.status).toBe("pruefung");
    expect(u.bewegungen.filter((b) => b.typ === "rueckgabe")).toHaveLength(0);
    expect(meinMaterial(u.inventar, u.bewegungen, "Enno Sandmark")[0].menge).toBe(1);

    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: r.id, status: "akzeptiert", wer: "Material Manager" });
    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: r.id, status: "akzeptiert", wer: "Material Manager" });
    u = await materialRepository.uebersicht();
    expect(u.bewegungen.filter((b) => b.rueckgabeId === r.id)).toHaveLength(1);
    expect(u.bewegungen.find((b) => b.rueckgabeId === r.id)).toMatchObject({zustand:"beschaedigt",notiz:"Kabel prüfen",
      fotoId:"foto-1",fotoName:"retour.jpg",freigegebenVon:"Material Manager",quelle:"rueckgabe_pruefung"});
    expect(u.audit.filter((a)=>a.zielId===r.id).map((a)=>a.aktion)).toEqual([
      "rueckgabe_eingereicht", "rueckgabe_freigegeben",
    ]);
    expect(u.audit.find((a)=>a.aktion==="rueckgabe_freigegeben")).toMatchObject({
      wer:"Material Manager",fotoId:"foto-1",zustand:"beschaedigt",
      vorher:{status:"Rückgabe in Prüfung"},nachher:{status:"im Lager"},
    });
    expect(meinMaterial(u.inventar, u.bewegungen, "Enno Sandmark")).toHaveLength(0);
  });

  it("refuse une Rückgabe Mitarbeiter sans photo", async () => {
    MEM[MATERIAL_KEY] = { inventar: [{ id: "a1", name: "ATWS Test", bestand: 2 }],
      bewegungen: [{ id: "b1", artikelId: "a1", typ: "ausgabe", baustelle: "Bf", menge: 1, empfaenger: "Ben", ts: "2026-07-20T08:00:00Z" }],
      rueckgaben: [], vorschlagEntscheidungen: {} };
    await expect(materialRepository.rueckgabeEinreichen({ artikelId: "a1", baustelle: "Bf", menge: 1, maName: "Ben" }))
      .rejects.toThrow(/Foto/);
  });
});

describe("QR individuel, audit et Übergabe", () => {
  it("refuse une sortie vers un chantier absent de l'Einsatzplanung", async () => {
    MEM[MATERIAL_KEY]={inventar:[{id:"g",name:"GMSR",bestand:2}],bewegungen:[],rueckgaben:[],audit:[]};
    await expect(materialRepository.bewegungBuchen({artikelId:"g",typ:"ausgabe",baustelle:"Ancien chantier",menge:1,
      gueltigeBaustellen:["Hamburg"],wer:"Admin"})).rejects.toThrow(/existiert nicht mehr/);
    expect((await materialRepository.uebersicht()).bewegungen).toHaveLength(0);
  });

  it("empêche la double sortie d'une unité et journalise une suppression admin", async () => {
    MEM[MATERIAL_KEY]={inventar:[{id:"g",name:"GMSR",bestand:2,kategorie:"signalmittel"}],bewegungen:[],rueckgaben:[],audit:[]};
    const b=await materialRepository.bewegungBuchen({artikelId:"g",typ:"ausgabe",baustelle:"Hamburg",menge:9,einheitNr:1,wer:"Admin",empfaenger:"Anna"});
    expect(b.menge).toBe(1);
    await expect(materialRepository.bewegungBuchen({artikelId:"g",typ:"ausgabe",baustelle:"Hamburg",menge:1,einheitNr:1,wer:"Admin",empfaenger:"Anna"})).rejects.toThrow(/bereits ausgegeben/);
    await materialRepository.bewegungLoeschen(b.id,"Romuald Nya","Fehlscan");
    const u=await materialRepository.uebersicht();
    expect(u.bewegungen).toHaveLength(0);
    expect(u.audit.at(-1)).toMatchObject({aktion:"bewegung_geloescht",wer:"Romuald Nya",grund:"Fehlscan"});
  });

  it("active les QR par catégorie et permet au destinataire de confirmer un dépôt", async () => {
    MEM[MATERIAL_KEY]={inventar:[{id:"g",name:"GMSR",bestand:2,kategorie:"signalmittel"}],bewegungen:[],rueckgaben:[],audit:[]};
    await materialRepository.qrEinzelKategorieSetzen("signalmittel",true,"Admin");
    const b=await materialRepository.bewegungBuchen({artikelId:"g",typ:"ausgabe",baustelle:"Hamburg",menge:1,wer:"Lager",empfaenger:"Dorian",uebergabeArt:"depot",fotoId:"f"});
    await materialRepository.uebergabeBestaetigen(b.id,"Dorian",{zustand:"gebraucht",notiz:"Koffer vollständig"});
    const u=await materialRepository.uebersicht();
    expect(u.qrEinzelKategorien.signalmittel).toBe(true);
    expect(u.bewegungen[0]).toMatchObject({empfangBestaetigt:true,empfangBestaetigtVon:"Dorian",empfangZustand:"gebraucht",empfangNotiz:"Koffer vollständig"});
    const notifs=await notificationsRepository.list({art:"dispo",drole:"material"});
    expect(notifs.some((n)=>n.typ==="material_uebergabe_bestaetigt"&&n.text.includes("Dorian"))).toBe(true);
  });

  it("documente une Mitnahme QR du Mitarbeiter et notifie Materialwirtschaft", async () => {
    MEM[MATERIAL_KEY]={inventar:[{id:"g",name:"GMSR",bestand:2,kategorie:"signalmittel",einheit:"Stück"}],bewegungen:[],rueckgaben:[],audit:[]};
    const b=await materialRepository.bewegungBuchen({artikelId:"g",typ:"ausgabe",baustelle:"Hamburg",menge:1,
      wer:"Enno Sandmark",empfaenger:"Enno Sandmark",empfaengerId:"enno-sandmark",zustand:"einsatzbereit",notiz:"Koffer komplett"});
    expect(b).toMatchObject({zustand:"einsatzbereit",notiz:"Koffer komplett"});
    const notifs=await notificationsRepository.list({art:"dispo",drole:"material"});
    expect(notifs.some((n)=>n.typ==="material_mitgenommen"&&n.text.includes("Hamburg"))).toBe(true);
  });
});

describe("seed démo — le banc de recette", () => {
  it("seede ~13 articles et écrit la clé sidecar state:material", async () => {
    seedeDemoMaterial();
    expect(MEM[MATERIAL_KEY]).toBeTruthy();
    const u = await materialRepository.uebersicht();
    expect(u.inventar.length).toBeGreaterThanOrEqual(12);
  });

  it("au moins 2 articles sous le seuil → Nachbestell-Radar rouge (sans mouvement)", async () => {
    seedeDemoMaterial();
    const u = await materialRepository.uebersicht();
    // Sans Verlauf : verfügbar = bestand ; le radar ne remonte que les
    // articles dont le bestand est déjà sous le Mindestbestand.
    const inv = lagerInventar(u.inventar, [], {});
    const radar = inventarRadar(inv);
    expect(radar.length).toBeGreaterThanOrEqual(2);
    expect(radar.every((a) => a.fehlt > 0)).toBe(true);
  });
});

// ============================================================
//  CAHIER §8 (Bloc 4.1, 04.08) : transfert lié, storno avec retour au
//  stock, réception partielle / refus documentés.
// ============================================================
import { verlaufListe } from "../../../lib/verlauf.js";
import { artikelStand } from "../logic.js";

describe("Transfert Baustelle → Baustelle — deux noms, un motif, deux mouvements liés", () => {
  it("le matériel change de chantier en UNE opération, tracée de bout en bout", async () => {
    const a = await materialRepository.inventarSpeichern({ rolle: "material", name: "ATWS", kategorie: "atws", bestand: 4, preis: 3200 });
    await materialRepository.bewegungBuchen({ artikelId: a.id, typ: "ausgabe", baustelle: "Speyer Bf", menge: 2, wer: "Lager", empfaenger: "Bogdan" });
    const t = await materialRepository.transferBuchen({
      artikelId: a.id, vonBaustelle: "Speyer Bf", nachBaustelle: "Mannheim Hbf",
      menge: 1, wer: "Material-Manager", grund: "Baustelle Speyer pausiert",
      empfaenger: "Bogdan", empfaengerGeplant: true, zustand: "einsatzbereit" });
    expect(t.rueck.transferId, "① les deux mouvements portent le même lien").toBe(t.aus.transferId);
    expect(t.aus.empfaenger, "①b Bloc 20 : qui REÇOIT, sur l'écriture d'arrivée").toBe("Bogdan");
    const S = await materialRepository.uebersicht();
    const stand = artikelStand(S.inventar[0], S.bewegungen);
    expect(stand.jeBaustelle["Speyer Bf"], "② Speyer garde 1").toBe(1);
    expect(stand.jeBaustelle["Mannheim Hbf"], "③ Mannheim reçoit 1").toBe(1);
    expect(stand.imLager, "④ le Lager n'a pas bougé — rien ne transite par lui").toBe(2);
    const audit = S.audit.find((x) => x.aktion === "material_transfer");
    expect(audit.vonBaustelle, "⑤ les DEUX noms").toBe("Speyer Bf");
    expect(audit.nachBaustelle).toBe("Mannheim Hbf");
    expect(audit.grund, "⑥ et le motif").toBe("Baustelle Speyer pausiert");
    expect(audit.empfaenger, "⑥b Bloc 20 : la documentation complète").toBe("Bogdan");
    expect(audit.zustand).toBe("einsatzbereit");
    expect(audit.empfaengerGeplant).toBe(true);
    const v = await verlaufListe("material");
    expect(v[0].aktion, "⑦ la trace universelle aussi").toBe("transfer");
  });

  it("les garde-fous : sans motif, sans stock sur place, même chantier — refusé", async () => {
    const a = await materialRepository.inventarSpeichern({ rolle: "material", name: "Kegel", kategorie: "absperrung", bestand: 10 });
    await materialRepository.bewegungBuchen({ artikelId: a.id, typ: "ausgabe", baustelle: "A", menge: 2, wer: "L", empfaenger: "Tom" });
    await expect(materialRepository.transferBuchen({ artikelId: a.id, vonBaustelle: "A", nachBaustelle: "B", menge: 1, wer: "M" }))
      .rejects.toThrow(/Grund/);
    await expect(materialRepository.transferBuchen({ artikelId: a.id, vonBaustelle: "A", nachBaustelle: "B", menge: 5, wer: "M", grund: "x", empfaenger: "Tom", empfaengerGeplant: true }))
      .rejects.toThrow(/nicht so viel/);
    await expect(materialRepository.transferBuchen({ artikelId: a.id, vonBaustelle: "A", nachBaustelle: "a", menge: 1, wer: "M", grund: "x" }))
      .rejects.toThrow(/identisch/);
  });

  it("Bloc 20 : Empfänger Pflicht — nicht Eingeplanter nur mit Grund", async () => {
    const a = await materialRepository.inventarSpeichern({ rolle: "material", name: "Funkgerät X", kategorie: "atws", bestand: 4 });
    await materialRepository.bewegungBuchen({ artikelId: a.id, typ: "ausgabe", baustelle: "A", menge: 2, wer: "L", empfaenger: "Tom" });
    await expect(materialRepository.transferBuchen({ artikelId: a.id, vonBaustelle: "A", nachBaustelle: "B",
      menge: 1, wer: "M", grund: "Bedarf B" }),
      "① sans destinataire : refusé").rejects.toThrow(/Empfänger ist Pflicht/);
    await expect(materialRepository.transferBuchen({ artikelId: a.id, vonBaustelle: "A", nachBaustelle: "B",
      menge: 1, wer: "M", grund: "Bedarf B", empfaenger: "Tom", empfaengerGeplant: false }),
      "② pas planifié sur B, sans Grund : refusé").rejects.toThrow(/eingeplant.*Grund/);
    const t = await materialRepository.transferBuchen({ artikelId: a.id, vonBaustelle: "A", nachBaustelle: "B",
      menge: 1, wer: "M", grund: "Bedarf B", empfaenger: "Tom", empfaengerGeplant: false,
      abweichungGrund: "Kein Eingeplanter erreichbar — Tom fährt ohnehin hin", zustand: "defekt" });
    expect(t.aus.empfaenger, "③ avec Grund : passe, tout documenté").toBe("Tom");
    const S = await materialRepository.uebersicht();
    const audit = S.audit.find((x) => x.aktion === "material_transfer" && x.artikelId === a.id);
    expect(audit.empfaengerGeplant).toBe(false);
    expect(audit.abweichungGrund).toMatch(/Kein Eingeplanter/);
    expect(audit.zustand, "④ l'état voyage jusqu'à l'audit").toBe("defekt");
  });
});

describe("Storno d'une Ausgabe — retour au stock, l'écriture RESTE", () => {
  it("annule avec motif : le Lager récupère, l'origine est marquée storniert", async () => {
    const a = await materialRepository.inventarSpeichern({ rolle: "material", name: "Lampe", kategorie: "signalmittel", bestand: 5 });
    const aus = await materialRepository.bewegungBuchen({ artikelId: a.id, typ: "ausgabe", baustelle: "Speyer Bf", menge: 3, wer: "Lager", empfaenger: "Anna" });
    const r = await materialRepository.ausgabeStornieren(aus.id, "Material-Manager", "Falsch gebucht", { rolle: "material" });
    expect(r.storniert.storniert, "① l'écriture d'origine reste, marquée").toBe(true);
    expect(r.rueck.menge, "② tout revient").toBe(3);
    const S = await materialRepository.uebersicht();
    expect(artikelStand(S.inventar[0], S.bewegungen).imLager, "③ le Lager est rétabli").toBe(5);
    expect(S.bewegungen.find((b) => b.id === aus.id), "④ rien n'est effacé").toBeTruthy();
    await expect(materialRepository.ausgabeStornieren(aus.id, "M", "encore", { rolle: "material" })).resolves.toBeTruthy(); // idempotent
    const v = await verlaufListe("material");
    expect(v.some((x) => x.aktion === "ausgabe_storniert" && x.grund === "Falsch gebucht")).toBe(true);
  });

  it("sans motif : refusé — un storno muet ne se défend pas devant un contrôleur", async () => {
    const a = await materialRepository.inventarSpeichern({ rolle: "material", name: "Y", kategorie: "werkzeug", bestand: 2 });
    const aus = await materialRepository.bewegungBuchen({ artikelId: a.id, typ: "ausgabe", baustelle: "A", menge: 1, wer: "L", empfaenger: "Anna" });
    await expect(materialRepository.ausgabeStornieren(aus.id, "M", undefined, { rolle: "material" })).rejects.toThrow(/Pflicht/);
  });
});

describe("Réception à la remise — totale, PARTIELLE ou refusée, documentée", () => {
  const depotAusgabe = async () => {
    const a = await materialRepository.inventarSpeichern({ rolle: "material", name: "Klemmen", kategorie: "werkzeug", bestand: 10 });
    const aus = await materialRepository.bewegungBuchen({ artikelId: a.id, typ: "ausgabe", baustelle: "Speyer Bf",
      menge: 6, wer: "Lager", empfaenger: "Anna", uebergabeArt: "depot" });
    return { a, aus };
  };

  it("PARTIELLE : 4 sur 6 — le reliquat revient au Lager, tout est documenté", async () => {
    const { a, aus } = await depotAusgabe();
    const neu = await materialRepository.uebergabeBestaetigen(aus.id, "Anna", { annahme: "teilweise", mengeErhalten: 4, notiz: "2 fehlten auf der Palette" });
    expect(neu.annahme).toBe("teilweise");
    expect(neu.mengeErhalten).toBe(4);
    const S = await materialRepository.uebersicht();
    expect(artikelStand(S.inventar.find(x=>x.id===a.id), S.bewegungen).imLager, "10 − 6 + 2").toBe(6);
    expect(S.audit.some((x) => x.aktion === "uebergabe_teilweise" && x.nachher.status === "teilweise erhalten")).toBe(true);
  });

  it("REFUS : le motif est obligatoire, tout revient au Lager", async () => {
    const { a, aus } = await depotAusgabe();
    await expect(materialRepository.uebergabeBestaetigen(aus.id, "Anna", { annahme: "abgelehnt" }))
      .rejects.toThrow(/Grund/);
    await materialRepository.uebergabeBestaetigen(aus.id, "Anna", { annahme: "abgelehnt", notiz: "Beschädigt geliefert" });
    const S = await materialRepository.uebersicht();
    expect(artikelStand(S.inventar.find(x=>x.id===a.id), S.bewegungen).imLager, "tout est revenu").toBe(10);
    expect(S.audit.some((x) => x.aktion === "uebergabe_abgelehnt" && x.nachher.status === "abgelehnt")).toBe(true);
  });

  it("TOTALE : le comportement historique ne bouge pas d'un millimètre", async () => {
    const { aus } = await depotAusgabe();
    const neu = await materialRepository.uebergabeBestaetigen(aus.id, "Anna", { zustand: "einsatzbereit" });
    expect(neu.empfangBestaetigt).toBe(true);
    expect(neu.annahme).toBe("voll");
    expect(neu.mengeErhalten).toBe(6);
  });
});

// ============================================================
//  Bloc 21 — acceptation/refus : quantités acceptée ET refusée, motif,
//  état, DÉFAUTS, documents — tout documenté ; le défectueux repart
//  dans son état.
// ============================================================
describe("Bloc 21 — l'annahme documente tout", () => {
  const depotAusgabe = async () => {
    const a = await materialRepository.inventarSpeichern({ rolle: "material", name: "Kabelbrücke", kategorie: "absperrung", bestand: 8 });
    const aus = await materialRepository.bewegungBuchen({ artikelId: a.id, typ: "ausgabe",
      baustelle: "Speyer Bf", menge: 6, wer: "Lager", empfaenger: "Anna", uebergabeArt: "depot" });
    return { a, aus };
  };

  it("Teilannahme : le motif est Pflicht (n'était exigé que pour l'Ablehnung)", async () => {
    const { aus } = await depotAusgabe();
    await expect(materialRepository.uebergabeBestaetigen(aus.id, "Anna",
      { annahme: "teilweise", mengeErhalten: 4 })).rejects.toThrow(/Grund ist Pflicht/);
  });

  it("defekt sans description des Mängel : refusé ; avec — tout part dans l'audit et le retour est DEFEKT", async () => {
    const { a, aus } = await depotAusgabe();
    await expect(materialRepository.uebergabeBestaetigen(aus.id, "Anna",
      { annahme: "abgelehnt", notiz: "Kaputt geliefert", zustand: "defekt" }))
      .rejects.toThrow(/Mängel beschreiben/);
    const neu = await materialRepository.uebergabeBestaetigen(aus.id, "Anna",
      { annahme: "abgelehnt", notiz: "Kaputt geliefert", zustand: "defekt",
        maengel: "Beide Rampen gebrochen", fotoId: "f-123", fotoName: "schaden.jpg" });
    expect(neu.empfangMaengel, "① les défauts sont archivés").toBe("Beide Rampen gebrochen");
    expect(neu.empfangFotoId, "② la photo aussi").toBe("f-123");
    const S = await materialRepository.uebersicht();
    const audit = S.audit.find((x) => x.aktion === "uebergabe_abgelehnt");
    expect(audit.nachher.mengeErhalten, "③ quantité acceptée").toBe(0);
    expect(audit.nachher.mengeAbgelehnt, "④ quantité refusée").toBe(6);
    expect(audit.nachher.maengel).toBe("Beide Rampen gebrochen");
    const rueck = S.bewegungen.find((b) => b.quelle === "annahme_abgelehnt" && b.artikelId === a.id);
    expect(rueck.zustand, "⑤ le défectueux repart DANS SON ÉTAT").toBe("defekt");
  });
});

// ============================================================
//  Bloc 22 — échec d'une Ausgabe : retour AUTOMATIQUE documenté, l'écriture
//  d'origine RESTE ; le Storno existant garde ses règles.
// ============================================================
import { fehlgeschlageneKandidaten } from "../logic.js";

describe("Bloc 22 — fehlschlagVerbuchen et candidats automatiques", () => {
  it("échec : matériel de retour au Lager, tout documenté, l'Ausgabe visible, idempotent", async () => {
    const a = await materialRepository.inventarSpeichern({ rolle: "material", name: "Blitzleuchte", kategorie: "absperrung", bestand: 5 });
    const aus = await materialRepository.bewegungBuchen({ artikelId: a.id, typ: "ausgabe",
      baustelle: "Speyer Bf", menge: 3, wer: "Lager", empfaenger: "Timon", uebergabeArt: "depot" });
    await expect(materialRepository.fehlschlagVerbuchen(aus.id, "MM", ""),
      "① le motif est Pflicht").rejects.toThrow(/Grund/);
    const m = await materialRepository.fehlschlagVerbuchen(aus.id, "MM", "Nie abgeholt");
    expect(m.fehlgeschlagen, "② marquée, jamais effacée").toBe(true);
    expect(m.fehlgeschlagenTs, "③ date+heure").toBeTruthy();
    const S = await materialRepository.uebersicht();
    expect(S.bewegungen.find((b) => b.id === aus.id), "④ l'Ausgabe reste visible").toBeTruthy();
    const rueck = S.bewegungen.find((b) => b.quelle === "fehlschlag");
    expect(rueck.menge, "⑤ le retour documenté ramène tout").toBe(3);
    expect(artikelStand(S.inventar.find((x) => x.id === a.id), S.bewegungen).imLager, "⑥ stock corrigé").toBe(5);
    expect(await materialRepository.fehlschlagVerbuchen(aus.id, "MM", "encore"),
      "⑦ idempotent").toMatchObject({ fehlgeschlagen: true });
  });

  it("les candidats automatiques : Depot jamais répondu depuis 14 jours — les répondus non", () => {
    // n°311 (21.08) — LE DÉCOR A DÛ APPRENDRE À COMPTER. Ces mouvements
    // n'avaient ni `artikelId`, ni `baustelle`, ni `menge` : ils testaient le
    // filtre du REGISTRE sur un stock inexistant. La veille automatique
    // rembourse du matériel — depuis le n°311 elle ne voit que celui qui est
    // encore dehors, et il faut donc qu'il y en ait. Exigence AJOUTÉE, pas
    // retirée : les cinq cas d'origine gardent leur verdict, et un sixième
    // (`b6`) prouve la borne neuve.
    const alt = new Date(Date.now() - 20 * 86400000).toISOString();
    const spaeter = new Date(Date.now() - 19 * 86400000).toISOString();
    const bs = (id, extra = {}) => ({ id, artikelId: "a-kand", typ: "ausgabe",
      uebergabeArt: "depot", baustelle: "T-KAND-" + id, menge: 1, empfaenger: "Timon",
      ts: alt, ...extra });
    const kand = fehlgeschlageneKandidaten([
      bs("b1"),
      bs("b2", { ts: new Date().toISOString() }),          // trop récent
      bs("b3", { annahme: "abgelehnt" }),                  // répondu
      bs("b4", { uebergabeArt: "direkt" }),                // pas un dépôt
      bs("b5", { fehlgeschlagen: true }),                  // déjà traité
      bs("b6"),                                            // n°311 : déjà rentré
      { id: "b6-ret", artikelId: "a-kand", typ: "rueckgabe", baustelle: "T-KAND-b6",
        menge: 1, wer: "Lager", ts: spaeter },
    ], new Date(), 14);
    expect(kand.map((k) => k.id)).toEqual(["b1"]);
  });
});

// ============================================================
//  Bloc 19 — « protégé contre les doubles scans » : la même écriture dans
//  les 10 secondes est un rebond, pas une deuxième sortie.
// ============================================================
describe("Bloc 19 — anti-double-scan à la réservation", () => {
  it("la MÊME Ausgabe immédiatement re-soumise est refusée ; une différente passe", async () => {
    const a = await materialRepository.inventarSpeichern({ rolle: "material", name: "Funkgerät", bestand: 10, mindest: 2, preis: 120 });
    await materialRepository.bewegungBuchen({ artikelId: a.id, typ: "ausgabe",
      baustelle: "Speyer Bf", menge: 2, wer: "Lager", empfaenger: "Timon" });
    await expect(materialRepository.bewegungBuchen({ artikelId: a.id, typ: "ausgabe",
      baustelle: "Speyer Bf", menge: 2, wer: "Lager", empfaenger: "Timon" }),
      "double appui/scan → refus nommé").rejects.toThrow(/Doppelter Scan/);
    // Une écriture DIFFÉRENTE (autre menge) passe tout de suite.
    const b = await materialRepository.bewegungBuchen({ artikelId: a.id, typ: "ausgabe",
      baustelle: "Speyer Bf", menge: 3, wer: "Lager", empfaenger: "Timon" });
    expect(b.menge).toBe(3);
    // Et la Rückgabe de la même menge n'est pas un double (autre typ).
    const r = await materialRepository.bewegungBuchen({ artikelId: a.id, typ: "rueckgabe",
      baustelle: "Speyer Bf", menge: 3, wer: "Lager" });
    expect(r.typ).toBe("rueckgabe");
  });
});
