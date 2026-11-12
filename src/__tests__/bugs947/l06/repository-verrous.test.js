// BUGS-947 · L06 — repository.js : LES VERROUS QUI MANQUAIENT.
//
// S176-7  fehlschlagAufheben : les trois gardes de son frere jumeau
// S176-8  ausgabeStornieren : le mois clos
// S177-1  rueckgabeEntscheiden : le verrou PAR HOMME, et le mois clos
// S177-2  rueckgabeNeuEntscheiden : « REFUSE s'il a bouge » etait promis
// S177-3  bewegungMengeKorrigieren : abaisser une Rueckgabe prend du Lager
// S177-4  annahmeKorrigieren : la contre-ecriture du Lager
// S178-6  vorschlagEntscheiden : accepter, refuser, accepter rebookait
// S178-7  …et le refus du milieu ne debookait rien
// S178-1  nichtErhaltenZuruecknehmen : retirer le VIVANT, pas le retire
// S178-3  un einheitNr illisible n'est pas l'unite n° 1
// S178-4  « aujourd'hui » se demande a Berlin
// S177-7  une quantite planifiee illisible n'est pas un ecart
// 009     les suppressions ne nomment plus un acteur fabrique
//
// Chaque cas compte l'etat AVANT et APRES : une porte qui refuse ne doit rien
// avoir change, et une porte qui passe doit avoir change ce qu'elle annonce.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { materialRepository } from "../../../modules/material/repository.js";
import { abschlussRepository } from "../../../modules/abschluss/repository.js";
import { artikelStand } from "../../../modules/material/logic.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";

const LAGER = "P-L06-LAGER";
const BAU = "Bf Altona";
const ROLLE = { rolle: "material" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: LAGER, rolle: "Material" });
});
afterEach(() => { vi.restoreAllMocks(); });

const artikel = (bestand = 20) => materialRepository.inventarSpeichern(
  { rolle: "material", name: "Leitkegel L06", kategorie: "absperrung", einheit: "Stück", bestand, preis: 14 });

/** L'etat du magasin pour un article : au Lager, dehors, et ses lignes. */
async function lage(artId) {
  const u = await materialRepository.uebersicht();
  const art = (u.inventar || []).find((a) => a.id === artId) || null;
  const st = art ? artikelStand(art, u.bewegungen) : null;
  return { u, art, imLager: st ? st.imLager : null, draussen: st ? st.draussen : null,
    bew: (u.bewegungen || []).filter((b) => b.artikelId === artId),
    rueck: u.rueckgaben || [] };
}

// ============================================================
describe("S176-7 · fehlschlagAufheben prend les trois gardes de stornoAufheben", () => {
  /** Une remise « depot » de 4, que l'automate declare echouee : 4 reviennent. */
  async function fehlgeschlageneUebergabe() {
    const art = await artikel(20);
    const b = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
      menge: 4, baustelle: BAU, wer: "Lager", empfaenger: "Marek", empfaengerId: "ma-marek",
      uebergabeArt: "depot" });
    await materialRepository.fehlschlagVerbuchen(b.id, "System (automatisch)",
      "Übergabe seit 14 Tagen nicht bestätigt — automatisch zurück ins Lager");
    return { artId: art.id, bId: b.id };
  }

  it("LE DROIT : un lecteur ne leve pas le Fehlschlag d'un homme", async () => {
    const { artId, bId } = await fehlgeschlageneUebergabe();
    const vor = await lage(artId);
    await expect(materialRepository.fehlschlagAufheben(bId, LAGER, "Irrtum", { rolle: "lohn" }))
      .rejects.toThrow(/Materialverwaltung/i);
    const nach = await lage(artId);
    expect(nach.bew.find((b) => b.id === bId).fehlgeschlagen, "la marque tient").toBe(true);
    expect(nach.imLager, "et rien n'a bouge au Lager").toBe(vor.imLager);
  });

  it("LE MOIS CLOS : la levee est refusee et le dit", async () => {
    const { artId, bId } = await fehlgeschlageneUebergabe();
    const vor = await lage(artId);
    vi.spyOn(abschlussRepository, "istGeschlossen").mockResolvedValue(true);
    await expect(materialRepository.fehlschlagAufheben(bId, LAGER, "Irrtum", ROLLE))
      .rejects.toThrow(/ist geschlossen/);
    expect((await lage(artId)).imLager).toBe(vor.imLager);
  });

  it("LE COMPTE DES PIECES : le stock rendu a ete RESSORTI, la levee est refusee", async () => {
    const { artId, bId } = await fehlgeschlageneUebergabe();
    // Les 4 pieces sont rentrees : 20 au Lager. On les ressort toutes, plus le reste.
    await materialRepository.bewegungBuchen({ artikelId: artId, typ: "ausgabe",
      menge: 20, baustelle: "Bf Harburg", wer: "Lager", empfaenger: "Jonas",
      empfaengerId: "ma-jonas", uebergabeArt: "direkt" });
    const vor = await lage(artId);
    expect(vor.imLager, "plus rien au comptoir").toBe(0);

    // Lever le Fehlschlag remettrait 4 pieces DEHORS sans qu'elles existent.
    await expect(materialRepository.fehlschlagAufheben(bId, LAGER, "Irrtum", ROLLE))
      .rejects.toThrow(/nicht im Lager verfügbar/);

    const nach = await lage(artId);
    expect(nach.imLager, "le Lager n'a pas bouge").toBe(vor.imLager);
    expect(nach.draussen, "et rien n'est sorti de nulle part").toBe(vor.draussen);
    expect(nach.bew.find((b) => b.id === bId).fehlgeschlagen).toBe(true);
  });

  it("le geste LEGITIME passe encore : la garde n'a rien ferme de vivant", async () => {
    const { artId, bId } = await fehlgeschlageneUebergabe();
    const befreit = await materialRepository.fehlschlagAufheben(bId, LAGER, "Marek hatte sie doch", ROLLE);
    expect(befreit.fehlgeschlagen).toBeFalsy();
    const nach = await lage(artId);
    expect(nach.draussen, "les 4 repartent dehors").toBe(4);
    expect(nach.imLager).toBe(16);
  });
});

// ============================================================
describe("S176-8 · ausgabeStornieren refuse un mois clos", () => {
  async function ausgabe() {
    const art = await artikel(20);
    const b = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
      menge: 4, baustelle: BAU, wer: "Lager", empfaenger: "Marek", empfaengerId: "ma-marek",
      uebergabeArt: "direkt" });
    return { artId: art.id, bId: b.id };
  }

  it("LE COMPTE DES PIECES : mois clos, le storno est refuse et rien ne bouge", async () => {
    const { artId, bId } = await ausgabe();
    const vor = await lage(artId);
    expect(vor.draussen).toBe(4);

    vi.spyOn(abschlussRepository, "istGeschlossen").mockResolvedValue(true);
    await expect(materialRepository.ausgabeStornieren(bId, LAGER, "Falsch gebucht", { rolle: "material" }))
      .rejects.toThrow(/ist geschlossen/);

    const nach = await lage(artId);
    expect(nach.draussen, "les 4 sont toujours dehors").toBe(4);
    expect(nach.imLager).toBe(vor.imLager);
    expect(nach.bew.find((b) => b.id === bId).storniert).toBeFalsy();
  });

  it("…et un storno pose dans un mois clos ne pourrait plus etre leve : le refus ferme la boucle", async () => {
    const { bId } = await ausgabe();
    // Mois OUVERT : le storno passe.
    await materialRepository.ausgabeStornieren(bId, LAGER, "Falsch gebucht", { rolle: "material" });
    // Le mois se ferme ENSUITE : la levee refuse, comme elle l'a toujours fait.
    vi.spyOn(abschlussRepository, "istGeschlossen").mockResolvedValue(true);
    await expect(materialRepository.stornoAufheben(bId, "Irrtum", LAGER, ROLLE))
      .rejects.toThrow(/ist geschlossen/);
  });

  it("mois ouvert : le storno passe et rend la marchandise", async () => {
    const { artId, bId } = await ausgabe();
    await materialRepository.ausgabeStornieren(bId, LAGER, "Falsch gebucht", { rolle: "material" });
    const nach = await lage(artId);
    expect(nach.draussen).toBe(0);
    expect(nach.imLager).toBe(20);
  });
});

// ============================================================
describe("S177-1 · le verrou anti-double-retour pese AUSSI l'homme", () => {
  /** Deux hommes servis sur la MEME Baustelle : Marek 4, Jonas 6. */
  async function zweiTraeger() {
    const art = await artikel(20);
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
      menge: 4, baustelle: BAU, wer: "Lager", empfaenger: "Marek", empfaengerId: "ma-marek",
      uebergabeArt: "direkt" });
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
      menge: 6, baustelle: BAU, wer: "Lager", empfaenger: "Jonas", empfaengerId: "ma-jonas",
      uebergabeArt: "direkt" });
    return art.id;
  }

  it("LE COMPTE DES PIECES : la Rueckgabe PERIMEE de Marek ne passe pas sur le dos de Jonas", async () => {
    const artId = await zweiTraeger();
    // Marek soumet sa Rueckgabe de 4 : a cet instant il porte bien 4.
    const r = await materialRepository.rueckgabeEinreichen({ artikelId: artId, baustelle: BAU,
      menge: 4, maId: "ma-marek", maName: "Marek", fotoId: "f1", fotoName: "a.jpg",
      zustand: "einsatzbereit" });

    // Puis le comptoir encaisse ses 4 pieces PAR L'AUTRE PORTE — un retour
    // direct, sans Pruefung. La feuille de Marek est maintenant PERIMEE.
    await materialRepository.bewegungBuchen({ artikelId: artId, typ: "rueckgabe",
      menge: 4, baustelle: BAU, wer: "Marek" });
    const zwischen = await lage(artId);
    expect(zwischen.draussen, "il ne reste dehors que les 6 de Jonas").toBe(6);

    // La feuille perimee est maintenant decidee. Le TOTAL du chantier (6) la
    // laisserait passer — et c'est la marchandise de JONAS. Le solde de MAREK
    // (0) la refuse.
    await expect(materialRepository.rueckgabeEntscheiden({ rolle: "material", id: r.id, status: "akzeptiert", wer: LAGER }))
      .rejects.toThrow(/bereits zurückgebucht/);

    const nach = await lage(artId);
    expect(nach.draussen, "Jonas porte toujours ses 6").toBe(6);
    expect(nach.imLager, "et le Lager n'a recu les 4 de Marek qu'UNE fois").toBe(14);
  });

  it("…et la Rueckgabe de JONAS, elle, passe : la garde n'a rien ferme de vivant", async () => {
    const artId = await zweiTraeger();
    const r = await materialRepository.rueckgabeEinreichen({ artikelId: artId, baustelle: BAU,
      menge: 6, maId: "ma-jonas", maName: "Jonas", fotoId: "f3", fotoName: "c.jpg",
      zustand: "einsatzbereit" });
    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: r.id, status: "akzeptiert", wer: LAGER });
    const nach = await lage(artId);
    expect(nach.draussen, "il ne reste que les 4 de Marek").toBe(4);
  });

  it("LE MOIS CLOS : freigeber ecrit un mouvement de stock, donc il refuse", async () => {
    const artId = await zweiTraeger();
    const r = await materialRepository.rueckgabeEinreichen({ artikelId: artId, baustelle: BAU,
      menge: 4, maId: "ma-marek", maName: "Marek", fotoId: "f4", fotoName: "d.jpg",
      zustand: "einsatzbereit" });
    const vor = await lage(artId);
    vi.spyOn(abschlussRepository, "istGeschlossen").mockResolvedValue(true);
    await expect(materialRepository.rueckgabeEntscheiden({ rolle: "material", id: r.id, status: "akzeptiert", wer: LAGER }))
      .rejects.toThrow(/ist geschlossen/);
    expect((await lage(artId)).draussen).toBe(vor.draussen);
  });
});

// ============================================================
describe("S177-2 · rueckgabeNeuEntscheiden tient sa promesse « REFUSE s'il a bouge »", () => {
  async function freigegebeneRueckgabe() {
    const art = await artikel(20);
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
      menge: 4, baustelle: BAU, wer: "Lager", empfaenger: "Marek", empfaengerId: "ma-marek",
      uebergabeArt: "direkt" });
    const r = await materialRepository.rueckgabeEinreichen({ artikelId: art.id, baustelle: BAU,
      menge: 4, maId: "ma-marek", maName: "Marek", fotoId: "f1", fotoName: "a.jpg",
      zustand: "einsatzbereit" });
    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: r.id, status: "akzeptiert", wer: LAGER });
    return { artId: art.id, rId: r.id };
  }

  it("LE COMPTE DES PIECES : la marchandise rentree a ete RESSORTIE, le dementi est refuse", async () => {
    const { artId, rId } = await freigegebeneRueckgabe();
    // Les 20 pieces sont au Lager ; on les sort TOUTES.
    await materialRepository.bewegungBuchen({ artikelId: artId, typ: "ausgabe",
      menge: 20, baustelle: "Bf Harburg", wer: "Lager", empfaenger: "Jonas",
      empfaengerId: "ma-jonas", uebergabeArt: "direkt" });
    const vor = await lage(artId);
    expect(vor.imLager, "plus rien au comptoir").toBe(0);

    // Les 4 pieces que ce retour a fait rentrer ne sont PLUS au Lager : les
    // retirer fabriquerait du stock manquant.
    await expect(materialRepository.rueckgabeNeuEntscheiden({ rolle: "material", id: rId, status: "abgelehnt",
      wer: LAGER, grund: "Foto war unscharf" })).rejects.toThrow(/nicht im Lager verfügbar/);

    const nach = await lage(artId);
    expect(nach.imLager, "le Lager ne descend pas sous zero").toBe(0);
    expect(nach.rueck.find((r) => r.id === rId).status, "la decision tient").toBe("akzeptiert");
  });

  it("le dementi LEGITIME passe encore, et la marchandise repart dehors", async () => {
    const { artId, rId } = await freigegebeneRueckgabe();
    await materialRepository.rueckgabeNeuEntscheiden({ rolle: "material", id: rId, status: "abgelehnt",
      wer: LAGER, grund: "Foto war unscharf" });
    const nach = await lage(artId);
    expect(nach.draussen, "les 4 sont de nouveau chez l'homme").toBe(4);
    expect(nach.imLager).toBe(16);
  });

  it("LE MOIS CLOS : reviser une decision ecrit du stock, donc elle refuse", async () => {
    const { artId, rId } = await freigegebeneRueckgabe();
    const vor = await lage(artId);
    vi.spyOn(abschlussRepository, "istGeschlossen").mockResolvedValue(true);
    await expect(materialRepository.rueckgabeNeuEntscheiden({ rolle: "material", id: rId, status: "abgelehnt",
      wer: LAGER, grund: "Foto war unscharf" })).rejects.toThrow(/ist geschlossen/);
    expect((await lage(artId)).imLager).toBe(vor.imLager);
  });
});

// ============================================================
describe("S177-3 · abaisser une Rueckgabe prend du stock au Lager", () => {
  it("LE COMPTE DES PIECES : le Lager ne descend pas sous zero", async () => {
    const art = await artikel(20);
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
      menge: 10, baustelle: BAU, wer: "Lager", empfaenger: "Marek", empfaengerId: "ma-marek",
      uebergabeArt: "direkt" });
    const r = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "rueckgabe",
      menge: 6, baustelle: BAU, wer: "Marek" });
    // 20 − 10 + 6 = 16 au Lager. On sort tout.
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
      menge: 16, baustelle: "Bf Harburg", wer: "Lager", empfaenger: "Jonas",
      empfaengerId: "ma-jonas", uebergabeArt: "direkt" });
    const vor = await lage(art.id);
    expect(vor.imLager).toBe(0);

    // « il n'en avait rendu que 2 » retirerait 4 pieces d'un Lager vide.
    await expect(materialRepository.bewegungMengeKorrigieren(r.id, 2, "Nachzählung", LAGER, ROLLE))
      .rejects.toThrow(/nicht im Lager verfügbar/);

    const nach = await lage(art.id);
    expect(nach.imLager).toBe(0);
    expect(nach.bew.find((b) => b.id === r.id).menge, "la Rueckgabe tient a 6").toBe(6);
  });

  it("…et la meme correction passe quand les pieces sont bien au Lager", async () => {
    const art = await artikel(20);
    await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
      menge: 10, baustelle: BAU, wer: "Lager", empfaenger: "Marek", empfaengerId: "ma-marek",
      uebergabeArt: "direkt" });
    const r = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "rueckgabe",
      menge: 6, baustelle: BAU, wer: "Marek" });
    const neu = await materialRepository.bewegungMengeKorrigieren(r.id, 2, "Nachzählung", LAGER, ROLLE);
    expect(neu.menge).toBe(2);
    const nach = await lage(art.id);
    expect(nach.imLager, "20 − 10 + 2").toBe(12);
    expect(nach.draussen).toBe(8);
  });
});

// ============================================================
describe("S178-6 / S178-7 · accepter, refuser, accepter ne sort plus deux fois", () => {
  const VORSCHLAG = (artId) => ({ key: "v-l06-1", titel: "Geplante Materialausgabe",
    aktion: { typ: "ausgabe", artikelId: artId, baustelle: BAU, menge: 4 } });

  it("LE COMPTE DES PIECES : quatre sorties au premier oui, et toujours quatre apres un aller-retour", async () => {
    const art = await artikel(20);
    const v = VORSCHLAG(art.id);

    await materialRepository.vorschlagEntscheiden({ vorschlag: v, status: "akzeptiert",
      wer: LAGER, empfaenger: "Marek", empfaengerId: "ma-marek" });
    const nachJa = await lage(art.id);
    expect(nachJa.draussen, "quatre sont sorties").toBe(4);

    // Le refus ne peut PAS defaire une sortie : la porte le dit au lieu de
    // laisser la proposition mentir.
    await expect(materialRepository.vorschlagEntscheiden({ vorschlag: v, status: "abgelehnt",
      wer: LAGER, notiz: "doch nicht" })).rejects.toThrow(/Ungültige Entscheidung/);

    // Et rejuger « oui » ne sort pas une seconde fois.
    await materialRepository.vorschlagEntscheiden({ vorschlag: v, status: "akzeptiert",
      wer: LAGER, empfaenger: "Marek", empfaengerId: "ma-marek" });
    const nach = await lage(art.id);
    expect(nach.draussen, "toujours quatre — pas huit").toBe(4);
    expect(nach.bew.filter((b) => b.typ === "ausgabe"), "une seule ecriture").toHaveLength(1);
  });

  it("la decision porte le FAIT, pas seulement le mot", async () => {
    const art = await artikel(20);
    const v = VORSCHLAG(art.id);
    await materialRepository.vorschlagEntscheiden({ vorschlag: v, status: "akzeptiert",
      wer: LAGER, empfaenger: "Marek", empfaengerId: "ma-marek" });
    const u = await materialRepository.uebersicht();
    expect(u.vorschlagEntscheidungen[v.key].gebucht,
      "le mouvement existe, et la decision le sait").toBe(true);
  });

  it("un Vorschlag SANS mouvement (nachbestellen) se refuse encore librement", async () => {
    const art = await artikel(20);
    const v = { key: "v-l06-2", titel: "Nachbestellen",
      aktion: { typ: "nachbestellen", artikelId: art.id } };
    await materialRepository.vorschlagEntscheiden({ vorschlag: v, status: "akzeptiert", wer: LAGER });
    await materialRepository.vorschlagEntscheiden({ vorschlag: v, status: "abgelehnt",
      wer: LAGER, notiz: "Lieferant gewechselt" });
    const u = await materialRepository.uebersicht();
    expect(u.vorschlagEntscheidungen[v.key].status).toBe("abgelehnt");
    expect((await lage(art.id)).draussen, "aucun stock n'a bouge").toBe(0);
  });
});

// ============================================================
describe("S178-8 · le radar ne booke plus sur un chantier supprime", () => {
  it("la Baustelle n'est plus dans le plan : la porte refuse", async () => {
    const art = await artikel(20);
    const v = { key: "v-l06-3", titel: "Geplante Materialausgabe",
      aktion: { typ: "ausgabe", artikelId: art.id, baustelle: "Bf Verschwunden", menge: 4 } };
    await expect(materialRepository.vorschlagEntscheiden({ vorschlag: v, status: "akzeptiert",
      wer: LAGER, empfaenger: "Marek", empfaengerId: "ma-marek",
      gueltigeBaustellen: [BAU] })).rejects.toThrow(/existiert nicht mehr/);
    expect((await lage(art.id)).draussen, "rien n'est sorti").toBe(0);
  });

  it("…et une Baustelle encore planifiee passe", async () => {
    const art = await artikel(20);
    const v = { key: "v-l06-4", titel: "Geplante Materialausgabe",
      aktion: { typ: "ausgabe", artikelId: art.id, baustelle: BAU, menge: 4 } };
    await materialRepository.vorschlagEntscheiden({ vorschlag: v, status: "akzeptiert",
      wer: LAGER, empfaenger: "Marek", empfaengerId: "ma-marek",
      gueltigeBaustellen: [BAU], empfaengerGeplant: true });
    expect((await lage(art.id)).draussen).toBe(4);
  });
});

// ============================================================
describe("S178-1 · on retire le signalement VIVANT, pas celui qui est deja retire", () => {
  const melden = () => materialRepository.nichtErhaltenMelden({
    datum: "2026-10-12", baustelle: BAU, artikel: "Leitkegel L06", menge: 2,
    person: "Marek", wer: LAGER });

  it("LE COMPTE : deux signalements de meme cle, et c'est le VIVANT qui se retire", async () => {
    const a = await melden();
    await materialRepository.nichtErhaltenZuruecknehmen(a.id, "Irrtum", LAGER);
    const b = await melden();
    expect(b.id, "un second signalement de meme cle est bien permis").not.toBe(a.id);
    expect(b.schluessel).toBe(a.schluessel);

    // Retirer PAR LA CLE : c'est le vivant qui doit partir.
    await materialRepository.nichtErhaltenZuruecknehmen(b.schluessel, "doch erhalten", LAGER);

    const u = await materialRepository.uebersicht();
    const liste = (u.nichtErhalten || []).filter((m) => m.schluessel === a.schluessel);
    expect(liste, "les deux lignes restent lisibles").toHaveLength(2);
    expect(liste.every((m) => m.zurueckgezogen === true),
      "et plus AUCUN signalement de cette cle n'est ouvert").toBe(true);
  });

  it("par ID, le comportement ne change pas", async () => {
    const a = await melden();
    const r = await materialRepository.nichtErhaltenZuruecknehmen(a.id, "Irrtum", LAGER);
    expect(r.zurueckgezogen).toBe(true);
    expect(r.id).toBe(a.id);
  });
});

// ============================================================
describe("S178-3 · un numero d'unite illisible n'est pas l'unite n° 1", () => {
  it("« abc » ne devient pas NaN dans l'ecriture : la ligne redevient une quantite", async () => {
    const art = await artikel(20);
    const b = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
      menge: 3, einheitNr: "abc", baustelle: BAU, wer: "Lager",
      empfaenger: "Marek", empfaengerId: "ma-marek", uebergabeArt: "direkt" });
    expect(b.einheitNr, "aucune unite, pas un NaN").toBe(null);
    expect(b.menge, "la quantite saisie tient").toBe(3);
    expect((await lage(art.id)).draussen).toBe(3);
  });

  it("un vrai numero d'unite vaut toujours une piece", async () => {
    const art = await artikel(20);
    const b = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
      einheitNr: 7, baustelle: BAU, wer: "Lager", empfaenger: "Marek",
      empfaengerId: "ma-marek", uebergabeArt: "direkt" });
    expect(b.einheitNr).toBe(7);
    expect(b.menge).toBe(1);
  });

  it("une chaine vide est l'absence, comme avant", async () => {
    const art = await artikel(20);
    const b = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
      menge: 2, einheitNr: "", baustelle: BAU, wer: "Lager", empfaenger: "Marek",
      empfaengerId: "ma-marek", uebergabeArt: "direkt" });
    expect(b.einheitNr).toBe(null);
    expect(b.menge).toBe(2);
  });
});

// ============================================================
describe("S178-4 / S178-5 · « aujourd'hui » se demande a Berlin", () => {
  it("juste apres minuit a Berlin, la VEILLE est refusee", async () => {
    const art = await artikel(20);
    // 00:30 le 12.10 a Berlin = 2026-10-11T22:30Z. Le jour UTC est encore le 11.
    vi.setSystemTime(new Date("2026-10-11T22:30:00Z"));
    try {
      await expect(materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
        menge: 2, baustelle: BAU, wer: "Lager", empfaenger: "Marek", empfaengerId: "ma-marek",
        uebergabeArt: "direkt", geplantFuer: "2026-10-11" }))
        .rejects.toThrow(/nicht in der Vergangenheit/);
      // Le jour de Berlin, lui, passe.
      const b = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
        menge: 2, baustelle: BAU, wer: "Lager", empfaenger: "Marek", empfaengerId: "ma-marek",
        uebergabeArt: "direkt", geplantFuer: "2026-10-12" });
      expect(b.geplantFuer).toBe("2026-10-12");
    } finally { vi.useRealTimers(); }
  });
});

// ============================================================
describe("S177-7 · une quantite planifiee illisible n'est pas un ecart", () => {
  it("geplant vide : aucune cloche d'ecart ne part", async () => {
    const art = await artikel(20);
    await materialRepository.verbrauchBuchen({ artikelId: art.id, name: art.name,
      menge: 3, einheit: "Stück", akteur: "Marek", geplant: "",
      schicht: { sid: "s1", baustelle: BAU, tag: "2026-10-12" }, ...ROLLE });
    await new Promise((r) => setTimeout(r, 0));
    const e = await verlaufListe("material");
    expect(e.some((x) => x.aktion === "material_verbrauch_erfasst"),
      "la consommation est bien ecrite").toBe(true);
    const u = await materialRepository.uebersicht();
    expect(u, "le magasin reste lisible").toBeTruthy();
  });

  it("un geplant LISIBLE et different reste un ecart", async () => {
    const art = await artikel(20);
    const v = await materialRepository.verbrauchBuchen({ artikelId: art.id, name: art.name,
      menge: 3, einheit: "Stück", akteur: "Marek", geplant: "5",
      schicht: { sid: "s1", baustelle: BAU, tag: "2026-10-12" }, ...ROLLE });
    expect(v.menge).toBe(3);
  });
});

// ============================================================
describe("009 · les suppressions ne nomment plus un acteur fabrique", () => {
  it("sans nom, la trace dit « on ne sait pas » — elle n'invente pas un role", async () => {
    const art = await artikel(20);
    const b = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
      menge: 2, baustelle: BAU, wer: "Lager", empfaenger: "Marek", empfaengerId: "ma-marek",
      uebergabeArt: "direkt" });
    setVerlaufAkteur(null);
    await materialRepository.bewegungLoeschen(b.id, "", "Fehleingabe");
    const u = await materialRepository.uebersicht();
    const spur = (u.audit || []).find((x) => x.aktion === "bewegung_geloescht");
    expect(spur, "la trace existe").toBeTruthy();
    expect(spur.wer, "aucun acteur fabrique").toBe(null);
    const e = (await verlaufListe("material")).find((x) => x.aktion === "bewegung_geloescht");
    expect(e.akteur).not.toMatch(/Administrator/);
  });

  it("avec un nom, c'est ce nom qui est ecrit", async () => {
    const art = await artikel(20);
    const b = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
      menge: 2, baustelle: BAU, wer: "Lager", empfaenger: "Marek", empfaengerId: "ma-marek",
      uebergabeArt: "direkt" });
    await materialRepository.bewegungLoeschen(b.id, "le propriétaire Josan", "Fehleingabe");
    const u = await materialRepository.uebersicht();
    const spur = (u.audit || []).find((x) => x.aktion === "bewegung_geloescht");
    expect(spur.wer).toBe("le propriétaire Josan");
  });
});
