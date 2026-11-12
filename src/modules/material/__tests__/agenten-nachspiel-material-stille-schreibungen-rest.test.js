// ============================================================
//  03.09.2026 · REJEU (« nicht-tests-a »), SECONDE MOITIÉ — MATERIAL.
//
//  POURQUOI CE SECOND BANC. Le cas « material — 8 écritures muettes, dette
//  DÉJÀ nommée au 15.08 » nomme HUIT gestes : uebersicht, bewegungBuchen,
//  vorschlagEntscheiden, bewegungLoeschen, bewegungenLeeren,
//  qrEinzelKategorieSetzen, rueckgabeEinreichen, rueckgabeEntscheiden. Le
//  premier banc de rejeu en a joué trois (uebersicht, bewegungBuchen, et le
//  REFUS de rueckgabeEinreichen). Les CINQ autres sont joués ici, plus le
//  chemin NOMINAL de la Rückgabe — celui que le premier banc n'avait pas.
//
//  CE QUE LE REJEU ÉTABLIT, mesuré et non déclaré :
//   · vorschlagEntscheiden, bewegungLoeschen, bewegungenLeeren,
//     qrEinzelKategorieSetzen et rueckgabeEntscheiden écrivent au journal
//     UNIVERSEL — la liste BEKANNT du banc n°158 en garde encore certains,
//     mais elle n'AUTORISE que le silence, elle ne le constate pas ;
//   · rueckgabeEinreichen n'écrit PAS au Verlauf central : c'est la famille
//     déclarée « les Bewegungen tiennent leur propre Journal Material ». Le
//     banc prouve alors que la trace EXISTE bel et bien dans ce journal-là,
//     avec son avant → après et la personne. Une écriture logée ailleurs
//     n'est pas une écriture muette ; une écriture logée NULLE PART en est
//     une, et c'est cela que la garde cherche.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { materialRepository, MATERIAL_KEY } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

async function gespielt(fn) {
  const vor = (await verlaufListe()).length;
  const res = await fn();
  const nach = await verlaufListe();
  return { res, neu: nach.slice(0, nach.length - vor) };
}

function ligneGeprueft(neu, name) {
  expect(neu.length, `material.${name} a écrit sans rien dire`).toBeGreaterThan(0);
  expect(neu[0].domaene, `material.${name} : ligne hors domaine`).toBe("material");
  expect(neu[0].ts, `material.${name} : ligne sans horodatage`).toMatch(/^\d{4}-\d{2}-\d{2}T/);
}

const artikel = (name, bestand = 10) =>
  materialRepository.inventarSpeichern({ rolle: "material", name, kategorie: "psa", bestand });

describe("REJEU n°158 · material — les cinq gestes non joués écrivent au Verlauf", () => {
  it("vorschlagEntscheiden : accepter une proposition du radar s'écrit, avec son avant", async () => {
    const a = await artikel("Rest-Helm");
    const { neu } = await gespielt(() => materialRepository.vorschlagEntscheiden({
      vorschlag: { key: "v-1", titel: "Rückgabe vorschlagen",
        aktion: { typ: "rueckgabe", artikelId: a.id, baustelle: "B1", menge: 1 } },
      status: "abgelehnt", wer: "le propriétaire", notiz: "Material bleibt vor Ort" }));
    ligneGeprueft(neu, "vorschlagEntscheiden");
    expect(neu[0].vorher, "la décision n'a pas d'avant — on ne sait pas d'où elle part").toBe("offen");
    expect(neu[0].nachher).toBe("abgelehnt");
    expect(neu[0].grund, "le motif de la décision ne se relit pas").toBe("Material bleibt vor Ort");
  });

  it("bewegungLoeschen : annuler un mouvement est une correction — elle s'écrit", async () => {
    const a = await artikel("Rest-Weste");
    const b = await materialRepository.bewegungBuchen({ artikelId: a.id, typ: "ausgabe",
      baustelle: "B1", menge: 2, wer: "le propriétaire", empfaenger: "Anna", empfaengerId: "ma-1" });
    const { neu } = await gespielt(() => materialRepository.bewegungLoeschen(
      b.id, "le propriétaire", "Falsche Baustelle"));
    ligneGeprueft(neu, "bewegungLoeschen");
    expect(JSON.stringify(neu[0]), "la correction ne dit pas son motif").toContain("Falsche Baustelle");
  });

  it("bewegungenLeeren : vider le tableau de bord est le geste le plus lourd — il s'écrit", async () => {
    const a = await artikel("Rest-Kegel");
    await materialRepository.bewegungBuchen({ artikelId: a.id, typ: "ausgabe",
      baustelle: "B1", menge: 1, wer: "le propriétaire", empfaenger: "Anna", empfaengerId: "ma-1" });
    const { neu } = await gespielt(() => materialRepository.bewegungenLeeren("le propriétaire", "Jahreswechsel"));
    ligneGeprueft(neu, "bewegungenLeeren");
    // et le magasin est bien vide : sans cela le banc mesurerait un geste qui
    // n'a rien fait, et son verdict ne vaudrait rien.
    const S = await sGet(MATERIAL_KEY, null);
    expect((S.bewegungen || []).length, "le vidage n'a rien vidé").toBe(0);
  });

  it("qrEinzelKategorieSetzen : ouvrir le QR par unité s'écrit, avec son avant → après", async () => {
    const { neu } = await gespielt(() => materialRepository.qrEinzelKategorieSetzen(
      "psa", true, "le propriétaire"));
    ligneGeprueft(neu, "qrEinzelKategorieSetzen");
    expect(neu[0].vorher).toBe("inaktiv");
    expect(neu[0].nachher).toBe("aktiv");
  });

  it("rueckgabeEntscheiden : la FREIGABE qui remet le matériel au stock s'écrit", async () => {
    const a = await artikel("Rest-Bock");
    await materialRepository.bewegungBuchen({ artikelId: a.id, typ: "ausgabe",
      baustelle: "B1", menge: 3, wer: "le propriétaire", empfaenger: "Anna", empfaengerId: "ma-1" });
    const r = await materialRepository.rueckgabeEinreichen({ artikelId: a.id, baustelle: "B1",
      menge: 2, maId: "ma-1", maName: "Anna", fotoId: "f-1", zustand: "einsatzbereit" });
    const { neu } = await gespielt(() => materialRepository.rueckgabeEntscheiden(
      { rolle: "material", id: r.id, status: "akzeptiert", wer: "le propriétaire", notiz: "geprüft" }));
    ligneGeprueft(neu, "rueckgabeEntscheiden");
  });
});

describe("REJEU n°158 · material — la Rückgabe DÉPOSÉE : logée ailleurs, pas nulle part", () => {
  it("rueckgabeEinreichen tient sa trace dans le Journal Material, avec avant → après et la personne", async () => {
    const a = await artikel("Rest-Handschuh");
    await materialRepository.bewegungBuchen({ artikelId: a.id, typ: "ausgabe",
      baustelle: "B1", menge: 4, wer: "le propriétaire", empfaenger: "Anna", empfaengerId: "ma-1" });
    const { res, neu } = await gespielt(() => materialRepository.rueckgabeEinreichen(
      { artikelId: a.id, baustelle: "B1", menge: 2, maId: "ma-1", maName: "Anna",
        fotoId: "f-2", zustand: "einsatzbereit" }));
    expect(res && res.id, "aucune Rückgabe déposée — le banc ne mesure rien").toBeTruthy();

    // (1) 11.09.2026 — LE VERLAUF CENTRAL NE SE TAIT PLUS, et c'est dit.
    //     Ce banc gardait « en creux » le choix du 15.08 (la Rückgabe déposée
    //     n'écrit qu'au Journal Material), avec la consigne expresse : « si
    //     quelqu'un l'y ajoute un jour, il faudra LE DIRE ». L'ordre de le propriétaire
    //     du 11.09 — « l'app doit être programmée de telle sorte que TOUT soit
    //     documentable » — le renverse : la DEMANDE de retour avait sa
    //     décision au journal universel (`rueckgabe_entschieden`) et pas sa
    //     question, de sorte qu'on lisait la réponse sans trouver la demande.
    //     Le raisonnement complet, et comment revenir en arrière en une ligne,
    //     vivent dans le banc voisin `…-stille-schreibungen.test.js`.
    const zentral = neu.find((e) => e.aktion === "rueckgabe_eingereicht");
    expect(zentral, "le dépôt d'une Rückgabe est redevenu muet au Verlauf central").toBeTruthy();
    expect(zentral.akteur, "la ligne ne nomme pas qui rend").toBe("Anna");
    expect(zentral.vorher).toBe("bei Mitarbeiter");
    expect(zentral.nachher).toBe("Rückgabe in Prüfung");
    expect(zentral.dateien, "la photo obligatoire ne voyage pas avec la ligne").toEqual(["f-2"]);

    // (2) mais la trace EXISTE dans le Journal Material, et elle est complète.
    const S = await sGet(MATERIAL_KEY, null);
    const spur = (S.audit || []).find((x) => x.aktion === "rueckgabe_eingereicht" && x.zielId === res.id);
    expect(spur, "le dépôt n'a laissé de trace NULLE PART — écriture muette").toBeTruthy();
    expect(spur.wer, "la trace ne nomme personne").toBe("Anna");
    expect(spur.ts, "la trace n'est pas datée").toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(spur.vorher && spur.vorher.status, "la trace n'a pas d'avant").toBeTruthy();
    expect(spur.nachher && spur.nachher.status, "la trace n'a pas d'après").toBeTruthy();
    expect(spur.menge, "la trace ne dit pas combien").toBe(2);
  });
});
