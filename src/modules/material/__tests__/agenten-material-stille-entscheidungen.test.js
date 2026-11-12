// ============================================================
//  MATERIAL · LES TROIS DECISIONS QUI NE SORTAIENT PAS DU MODULE.
//
//  CE QUI L'A FAIT NAITRE. Le banc SPUR (src/__tests__/agenten-spur-stille-
//  schreibungen.test.js, A13) a compte DIX-HUIT decisions muettes le 02.09 ;
//  trois etaient ici. Le module n'etait pas sans memoire — il en avait DEUX
//  privees, et aucune ne sortait :
//
//    vorschlagEntscheiden      la decision restait dans le sidecar
//                              `vorschlagEntscheidungen` : ni QUI a accepte
//                              une sortie de materiel, ni POURQUOI une
//                              proposition du radar a ete refusee.
//    qrEinzelKategorieSetzen   une ligne dans le journal PRIVE `audit`. Ce
//                              reglage decide pourtant si toute une categorie
//                              du Lager est suivie PIECE PAR PIECE ou en vrac.
//    rueckgabeEntscheiden      idem `audit` — alors que c'est la seule porte
//                              qui DECHARGE un homme du materiel qu'il porte,
//                              ou le lui laisse au dos.
//
//  L'ecran Verlauf ne lit ni l'un ni l'autre : son titre annonce « Jede
//  Entscheidung der App steht hier », et ces trois-la n'y etaient pas.
//
//  03.09.2026 — LE PROPRIÉTAIRE TRANCHE : « toutes les corrections ». Les trois
//  ecrivent desormais au journal UNIVERSEL, ancien -> nouveau, sans rien
//  perdre de leur journal local : les deux histoires coexistent.
//
//  Ce banc ne lit PAS le texte des sources : il joue le repository sur le
//  backend kv en memoire, puis relit par `verlaufListe`, le lecteur REEL de
//  l'ecran Verlauf.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

const artikel = () => materialRepository.inventarSpeichern({ rolle: "material",
  name: "Bank-Kegel 750", kategorie: "absperrung", bestand: 20, einheit: "Stück",
});

const eintraege = async (aktion) =>
  (await verlaufListe("material")).filter((e) => e.aktion === aktion);

describe("MATERIAL · A13 — la decision sur un Vorschlag du radar", () => {
  it("un REFUS motive laisse au Verlauf son motif, sa personne et l'etat d'avant", async () => {
    const a = await artikel();
    await materialRepository.vorschlagEntscheiden({
      vorschlag: { key: "nach:" + a.id, titel: "Nachbestellen: Bank-Kegel 750",
        aktion: { typ: "nachbestellen", artikelId: a.id } },
      status: "abgelehnt", wer: "Anna", notiz: "Lieferung laeuft bereits",
    });
    const [e] = await eintraege("vorschlag_entschieden");
    expect(e, "la decision sur un Vorschlag n'atteint pas le Verlauf").toBeTruthy();
    // Cahier §1 : QUAND, QUI, ancien -> nouveau, motif.
    expect(e.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(e.akteur).toBe("Anna");
    expect(e.vorher, "l'etat d'avant la decision manque").toBe("offen");
    expect(e.nachher).toBe("abgelehnt");
    expect(e.grund).toBe("Lieferung laeuft bereits");
    expect(e.ref).toBe("nach:" + a.id);
    expect(e.details).toMatchObject({ typ: "nachbestellen", artikelId: a.id });
  });

  it("une ACCEPTATION qui sort du materiel trace la DECISION, en plus du mouvement", async () => {
    const a = await artikel();
    await materialRepository.vorschlagEntscheiden({
      vorschlag: { key: "aus:" + a.id, titel: "Ausgabe A7",
        aktion: { typ: "ausgabe", artikelId: a.id, baustelle: "A7", menge: 4 } },
      status: "akzeptiert", wer: "Anna", empfaenger: "Bogdan",
    });
    const [e] = await eintraege("vorschlag_entschieden");
    expect(e.nachher).toBe("akzeptiert");
    expect(e.details).toMatchObject({ typ: "ausgabe", baustelle: "A7", menge: 4,
      empfaenger: "Bogdan", bereitsGebucht: false });
    // La sortie de stock, elle, garde sa propre trace : deux faits, deux
    // lignes — la decision n'efface pas le mouvement.
    const stand = await materialRepository.uebersicht();
    expect(stand.bewegungen.filter((b) => b.typ === "ausgabe").length).toBe(1);
  });

  it("REVENIR sur une decision montre l'etat qu'elle remplace", async () => {
    const a = await artikel();
    const v = { key: "nach:" + a.id, titel: "Nachbestellen",
      aktion: { typ: "nachbestellen", artikelId: a.id } };
    await materialRepository.vorschlagEntscheiden({ vorschlag: v, status: "abgelehnt", wer: "Anna" });
    await materialRepository.vorschlagEntscheiden({ vorschlag: v, status: "akzeptiert", wer: "le propriétaire" });
    const alle = (await eintraege("vorschlag_entschieden")).filter((e) => e.ref === v.key);
    expect(alle.length, "la seconde decision a ecrase la premiere au lieu de s'ajouter").toBe(2);
    const zweite = alle.find((e) => e.nachher === "akzeptiert");
    expect(zweite.vorher, "on ne voit pas ce que la nouvelle decision remplace").toBe("abgelehnt");
    expect(zweite.akteur).toBe("le propriétaire");
  });
});

describe("MATERIAL · A13 — le reglage QR par unite", () => {
  it("allumer puis eteindre une categorie nomme les deux etats au Verlauf", async () => {
    await materialRepository.qrEinzelKategorieSetzen("absperrung", true, "Anna");
    await materialRepository.qrEinzelKategorieSetzen("absperrung", false, "Anna");
    // `verlaufListe` rend le PLUS RECENT d'abord — l'ordre que l'ecran affiche.
    const alle = await eintraege("qr_einzel_kategorie_gesetzt");
    expect(alle.length, "le reglage QR par unite reste muet").toBe(2);
    expect(alle.map((e) => `${e.vorher}->${e.nachher}`))
      .toEqual(["aktiv->inaktiv", "inaktiv->aktiv"]);
    expect(alle[0].ref).toBe("absperrung");
    expect(alle[0].akteur).toBe("Anna");
  });

  it("un clic qui ne change RIEN le dit, au lieu de se faire passer pour un changement", async () => {
    // Lecture prudente : on n'invente pas un changement qui n'a pas eu lieu,
    // et on ne cache pas l'ecriture non plus — elle est nommee « unveraendert ».
    await materialRepository.qrEinzelKategorieSetzen("werkzeug", true, "Anna");
    await materialRepository.qrEinzelKategorieSetzen("werkzeug", true, "Anna");
    const alle = await eintraege("qr_einzel_kategorie_gesetzt"); // plus recent d'abord
    expect(alle[0].details.unveraendert, "le second clic se fait passer pour un changement").toBe(true);
    expect(alle[1].details.unveraendert).toBe(false);
  });
});

describe("MATERIAL · A13 — la decision sur une Rueckgabe", () => {
  const eingereicht = async () => {
    const a = await artikel();
    await materialRepository.bewegungBuchen({ artikelId: a.id, typ: "ausgabe",
      baustelle: "A7", menge: 3, wer: "Anna", empfaenger: "Bogdan", empfaengerId: "ma-1" });
    const r = await materialRepository.rueckgabeEinreichen({ artikelId: a.id, baustelle: "A7",
      menge: 2, maId: "ma-1", maName: "Bogdan", fotoId: "foto-1", fotoName: "rueck.jpg" });
    return { a, r };
  };

  it("la LIBERATION decharge un homme — et le Verlauf le dit, avec sa piece jointe", async () => {
    const { a, r } = await eingereicht();
    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: r.id, status: "akzeptiert",
      wer: "Anna", notiz: "vollstaendig" });
    const [e] = await eintraege("rueckgabe_freigegeben");
    expect(e, "la liberation d'une Rueckgabe est muette").toBeTruthy();
    expect(e.akteur).toBe("Anna");
    expect(e.vorher).toBe("pruefung");
    expect(e.nachher).toBe("akzeptiert");
    expect(e.grund).toBe("vollstaendig");
    expect(e.ref).toBe(r.id);
    // Cahier §1 : « documents ou justificatifs associes » — la photo de la
    // remise est la preuve de la decharge, elle voyage avec la trace.
    expect(e.dateien, "la photo de la Rueckgabe ne suit pas la trace").toEqual(["foto-1"]);
    expect(e.details).toMatchObject({ artikelId: a.id, artikel: "Bank-Kegel 750",
      menge: 2, baustelle: "A7", maId: "ma-1", maName: "Bogdan" });
    expect(e.details.bewegungId, "le mouvement de retour n'est pas rattache a la decision").toBeTruthy();
  });

  it("un REFUS laisse le materiel au dos de l'homme : la trace le nomme aussi", async () => {
    const { r } = await eingereicht();
    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: r.id, status: "abgelehnt",
      wer: "Anna", notiz: "Foto unlesbar" });
    const [e] = await eintraege("rueckgabe_abgelehnt");
    expect(e, "un refus de Rueckgabe reste muet").toBeTruthy();
    expect(e.nachher).toBe("abgelehnt");
    expect(e.grund).toBe("Foto unlesbar");
    expect(e.details.bewegungId, "un refus ne cree aucun mouvement de retour").toBeNull();
    expect((await eintraege("rueckgabe_freigegeben")).length).toBe(0);
  });

  it("le REJEU ne double pas la trace : deja decidee, la Rueckgabe ne se redecide pas", async () => {
    // A6 : le meme fait, UNE entree. `rueckgabeEntscheiden` est idempotent
    // (il rend l'objet tel quel hors « pruefung ») ; la trace suit la meme
    // regle, sinon le journal compterait deux decharges pour une.
    const { r } = await eingereicht();
    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: r.id, status: "akzeptiert", wer: "Anna" });
    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: r.id, status: "akzeptiert", wer: "Anna" });   // corr-g3 P084-03 : le MÊME geste rejoué reste muet ; la décision CONTRAIRE se refuse à voix haute (elle se taisait), et ne trace toujours rien
    await expect(materialRepository.rueckgabeEntscheiden({ rolle: "material", id: r.id, status: "abgelehnt", grund: "Gitter verbogen", wer: "Anna" })).rejects.toThrow(/bereits freigegeben/);
    expect((await eintraege("rueckgabe_freigegeben")).length).toBe(1);
    expect((await eintraege("rueckgabe_abgelehnt")).length).toBe(0);
  });
});
