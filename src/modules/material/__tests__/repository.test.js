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
    const a = await materialRepository.inventarSpeichern({ name: "Leitkegel 75 cm", kategorie: "absperrung", bestand: 20, mindest: 40, preis: 14 });
    expect(a.id).toBeTruthy();
    expect(a.bestand).toBe(20);
    expect(a.einheit).toBe("Stück"); // défaut
    await expect(materialRepository.inventarSpeichern({ name: "", bestand: 5 })).rejects.toThrow(/Name/);
    await expect(materialRepository.inventarSpeichern({ name: "X", bestand: -1 })).rejects.toThrow(/negativ/);
    const a2 = await materialRepository.inventarSpeichern({ id: a.id, name: "Leitkegel 75 cm", kategorie: "absperrung", bestand: 45, mindest: 40, preis: 14 });
    expect(a2.bestand).toBe(45);
    let u = await materialRepository.uebersicht();
    expect(u.inventar).toHaveLength(MATERIAL_STAMMDATEN.length + 1);
    await materialRepository.inventarLoeschen(a.id);
    u = await materialRepository.uebersicht();
    expect(u.inventar).toHaveLength(MATERIAL_STAMMDATEN.length);
  });

  it("édition rapide d'un champ (bestand/mindest/preis)", async () => {
    const a = await materialRepository.inventarSpeichern({ name: "Signalhorn", bestand: 6, mindest: 4, preis: 65 });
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
        empfaenger: "Daniel Hebinger", empfaengerId: "daniel-hebinger", ts: "2026-07-20T08:00:00Z" }],
      rueckgaben: [], vorschlagEntscheidungen: {},
    };
    const r = await materialRepository.rueckgabeEinreichen({ artikelId: "a1", baustelle: "Bf Test", menge: 1,
      maId: "daniel-hebinger", maName: "Daniel Hebinger", fotoId: "foto-1", fotoName: "retour.jpg", zustand: "beschaedigt", notiz: "Kabel prüfen" });
    let u = await materialRepository.uebersicht();
    expect(r.status).toBe("pruefung");
    expect(u.bewegungen.filter((b) => b.typ === "rueckgabe")).toHaveLength(0);
    expect(meinMaterial(u.inventar, u.bewegungen, "Daniel Hebinger")[0].menge).toBe(1);

    await materialRepository.rueckgabeEntscheiden({ id: r.id, status: "akzeptiert", wer: "Material Manager" });
    await materialRepository.rueckgabeEntscheiden({ id: r.id, status: "akzeptiert", wer: "Material Manager" });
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
    expect(meinMaterial(u.inventar, u.bewegungen, "Daniel Hebinger")).toHaveLength(0);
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
    const b=await materialRepository.bewegungBuchen({artikelId:"g",typ:"ausgabe",baustelle:"Hamburg",menge:9,einheitNr:1,wer:"Admin"});
    expect(b.menge).toBe(1);
    await expect(materialRepository.bewegungBuchen({artikelId:"g",typ:"ausgabe",baustelle:"Hamburg",menge:1,einheitNr:1,wer:"Admin"})).rejects.toThrow(/bereits ausgegeben/);
    await materialRepository.bewegungLoeschen(b.id,"Romuald Nya","Fehlscan");
    const u=await materialRepository.uebersicht();
    expect(u.bewegungen).toHaveLength(0);
    expect(u.audit.at(-1)).toMatchObject({aktion:"bewegung_geloescht",wer:"Romuald Nya",grund:"Fehlscan"});
  });

  it("active les QR par catégorie et permet au destinataire de confirmer un dépôt", async () => {
    MEM[MATERIAL_KEY]={inventar:[{id:"g",name:"GMSR",bestand:2,kategorie:"signalmittel"}],bewegungen:[],rueckgaben:[],audit:[]};
    await materialRepository.qrEinzelKategorieSetzen("signalmittel",true,"Admin");
    const b=await materialRepository.bewegungBuchen({artikelId:"g",typ:"ausgabe",baustelle:"Hamburg",menge:1,wer:"Lager",empfaenger:"Daniel",uebergabeArt:"depot",fotoId:"f"});
    await materialRepository.uebergabeBestaetigen(b.id,"Daniel",{zustand:"gebraucht",notiz:"Koffer vollständig"});
    const u=await materialRepository.uebersicht();
    expect(u.qrEinzelKategorien.signalmittel).toBe(true);
    expect(u.bewegungen[0]).toMatchObject({empfangBestaetigt:true,empfangBestaetigtVon:"Daniel",empfangZustand:"gebraucht",empfangNotiz:"Koffer vollständig"});
    const notifs=await notificationsRepository.list({art:"dispo",drole:"material"});
    expect(notifs.some((n)=>n.typ==="material_uebergabe_bestaetigt"&&n.text.includes("Daniel"))).toBe(true);
  });

  it("documente une Mitnahme QR du Mitarbeiter et notifie Materialwirtschaft", async () => {
    MEM[MATERIAL_KEY]={inventar:[{id:"g",name:"GMSR",bestand:2,kategorie:"signalmittel",einheit:"Stück"}],bewegungen:[],rueckgaben:[],audit:[]};
    const b=await materialRepository.bewegungBuchen({artikelId:"g",typ:"ausgabe",baustelle:"Hamburg",menge:1,
      wer:"Daniel Hebinger",empfaenger:"Daniel Hebinger",empfaengerId:"daniel-hebinger",zustand:"einsatzbereit",notiz:"Koffer komplett"});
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
