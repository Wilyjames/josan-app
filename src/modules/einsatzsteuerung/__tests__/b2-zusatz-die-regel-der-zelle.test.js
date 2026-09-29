// ============================================================
//  29.09.2026 — B2, ETAGE UNITE : LA REGLE PURE DU ZUSATZ.
//
//  Update 2 du concept de professionnalisation (section 3, phase B ; clause
//  219 du Wortlaut, et 220 a 224). Le classeur de Dispo portait, dans ses
//  cellules, des contacts, des consignes, une propriete de mesure et un etat
//  d'Einweisung que le modele de Schicht n'avait nulle part ou mettre : 182
//  cellules sur 4 696 sans destination, dont 112 marques « Maßnahme ist nicht
//  von Josan » (concept, point six du diagnostic).
//
//  CE QUE CE BANC EPINGLE, ET POURQUOI CHAQUE POINT EST UNE PORTE :
//   ① l'index 14 ne se paie que quand il y a quelque chose a dire — sinon
//     toutes les semaines du monde grossissent pour rien ;
//   ② une couche superieure ne se deduit JAMAIS d'une inferieure : une note
//     importee ne pose pas un etat d'Einweisung, et la detection par
//     mots-cles ne rend qu'un « vorgeschlagen » ;
//   ③ le texte d'origine survit a tout, y compris a la confirmation ;
//   ④ un champ inconnu reste inconnu — jamais « josan » par deduction ;
//   ⑤ copier sur plusieurs jours exige une portee ; il n'y a pas de defaut ;
//   ⑥ rien d'inconnu ne passe sans decision, et « ignorer » EST une decision ;
//   ⑦ les tons des pastilles nomment des classes qui EXISTENT dans le
//     gabarit — mesure sur le fichier, pas sur une intention.
//
//  Etage CHAINE : b2-die-zwei-schirme-des-zusatzes.test.js (les deux ecrans).
//
//  Les fixtures sont INVENTEES. Le classeur de Dispo porte des coordonnees
//  personnelles reelles ; aucune n'entre ici. Elles n'en reproduisent que la
//  grammaire : un nom, un numero de la plage de fiction 0900, une phrase
//  d'avertissement, un « 130m ATWS ».
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import {
  ZUSATZ_INDEX, SID_INDEX, BADGE_TON,
  KONTAKT_ART, HINWEIS_KATEGORIE, HINWEIS_KATEGORIEN, EIGENTUM_WERT, EIGENTUM_FELDER,
  EINWEISUNG_STATUS, EINWEISUNG_STATUS_FOLGE, GELTUNG, QUELLE, KLASSIFIZIERUNG,
  IMPORT_ZIEL, TELEFON_BREITE,
  istTelefon, istLeererZusatz, zusatzNormalisieren, eigentumWert, rohVon,
  hinweiseSortiert, kontakteSortiert, zusatzBadges, zusatzZaehler,
  einweisungSetzen, einweisungPflichtSetzen, eigentumSetzen, klassifizierungBestaetigen,
  hinweisSetzen, hinweisEntfernen, kontaktSetzen, kontaktEntfernen, textFeldSetzen,
  bemerkungHinzufuegen, kopieZiele, kopiePlan,
  hinweisVorschlagen, eigentumVorschlag, einweisungVorschlag,
  zellenSchluessel, unbekannteZellen, unbekannteOhneEntscheidung, darfBestaetigen,
  vorschauZusammenfassung, duplikateZellen,
} from "../zusatz.js";

const AKTEUR = "Disposition";
const JETZT = "2026-09-29T05:12:00.000Z";

// ------------------------------------------------------------
//  ① L INDEX 14 NE SE PAIE QUE QUAND IL Y A QUELQUE CHOSE A DIRE
// ------------------------------------------------------------
describe("① la porte de l'index 14", () => {
  it("le contrat nomme 14, et 13 reste au sid", () => {
    expect(ZUSATZ_INDEX).toBe(14);
    expect(SID_INDEX).toBe(13);
  });

  it("tout ce qui ne dit rien est VIDE — et ne gonfle aucune semaine", () => {
    for (const rien of [null, undefined, {}, { kontakte: [] }, { hinweise: [], bemerkungen: [] },
      { artDerArbeit: "", sipla: "   " }, { einweisung: {} }, { einweisung: { pflicht: false } },
      // Un eigentum entierement inconnu dit EXACTEMENT ce que l'absence dit
      // deja : l'ecrire couterait un octet par cellule pour n'apprendre rien.
      { eigentum: { massnahme: "unbekannt", personal: "unbekannt", material: "unbekannt", leistung: "unbekannt" } }]) {
      expect(istLeererZusatz(rien), JSON.stringify(rien)).toBe(true);
      expect(zusatzNormalisieren(rien)).toBeNull();
    }
  });

  it("un seul fait suffit a valoir la place", () => {
    expect(istLeererZusatz({ hinweise: [{ text: "Sperrpause 22:00" }] })).toBe(false);
    expect(istLeererZusatz({ kontakte: [{ name: "Herr Muster" }] })).toBe(false);
    expect(istLeererZusatz({ sipla: "SiPla 4711" })).toBe(false);
    expect(istLeererZusatz({ einweisung: { pflicht: true } })).toBe(false);
    expect(istLeererZusatz({ eigentum: { massnahme: "fremd" } })).toBe(false);
    // Une firme nommee est un fait, meme sans valeur tranchee a cote.
    expect(istLeererZusatz({ eigentum: { firma: "Beispielbau GmbH" } })).toBe(false);
  });

  it("la normalisation jette le vide et garde le dit", () => {
    const n = zusatzNormalisieren({
      kontakte: [{ name: "" }, { name: "Frau Beispiel", tel: "0900 000001" }],
      hinweise: [{ text: "" }, { text: "PSA mitbringen" }],
      bemerkungen: [{ text: "  " }],
      artDerArbeit: "  Kabelarbeiten  ", sipla: "", unterlagen: "",
      eigentum: { massnahme: "unbekannt", firma: "" },
    });
    expect(n.kontakte).toHaveLength(1);
    expect(n.hinweise).toHaveLength(1);
    expect(n.bemerkungen).toBeUndefined();
    expect(n.artDerArbeit).toBe("Kabelarbeiten");
    expect(n.sipla).toBeUndefined();
    expect(n.eigentum).toBeUndefined();
  });
});

// ------------------------------------------------------------
//  ② UNE COUCHE SUPERIEURE NE SE DEDUIT PAS D UNE INFERIEURE
// ------------------------------------------------------------
describe("② l'etat d'Einweisung ne se lit jamais dans une note", () => {
  it("la detection par mots-cles ne rend AU PLUS qu'une obligation — jamais un etat", () => {
    const v = einweisungVorschlag("Einweisung SAS um 05:30 am Tor");
    expect(v).toEqual({ pflicht: true, roh: "Einweisung SAS um 05:30 am Tor" });
    expect(v.status, "une note ne coche rien").toBeUndefined();
    expect(einweisungVorschlag("Kabelarbeiten")).toBeNull();
  });

  it("poser l'obligation n'entraine AUCUN etat", () => {
    const z = einweisungPflichtSetzen({}, true);
    expect(z.einweisung.pflicht).toBe(true);
    expect(z.einweisung.status).toBeUndefined();
  });

  it("la porte de l'etat exige une personne, une heure, un statut connu — et refuse l'import", () => {
    expect(() => einweisungSetzen({}, { status: "erledigt", akteur: AKTEUR, zeit: JETZT }))
      .toThrow("Unbekannter Einweisungs-Status");
    expect(() => einweisungSetzen({}, { status: EINWEISUNG_STATUS.ERFOLGT, zeit: JETZT }))
      .toThrow("Einweisung: ohne Person kein Status");
    expect(() => einweisungSetzen({}, { status: EINWEISUNG_STATUS.ERFOLGT, akteur: AKTEUR }))
      .toThrow("Einweisung: ohne Zeitpunkt kein Status");
    expect(() => einweisungSetzen({}, { status: EINWEISUNG_STATUS.ERFOLGT, akteur: AKTEUR, zeit: JETZT, quelle: QUELLE.IMPORT }),
      "un appelant ne se deguise pas en classeur").toThrow("Einweisung: ein Status kommt nie aus einem Import");
  });

  it("les cinq etats du contrat, dans l'ordre, et pas un de plus", () => {
    expect(EINWEISUNG_STATUS_FOLGE).toEqual([
      "zu_tun", "geplant", "erfolgt", "unterschrift_ausstehend", "nachweis_erhalten"]);
    for (const st of EINWEISUNG_STATUS_FOLGE) {
      const z = einweisungSetzen({}, { status: st, akteur: AKTEUR, zeit: JETZT });
      expect(z.einweisung.status).toBe(st);
      expect(z.einweisung.quelle).toBe(QUELLE.HAND);
      expect(z.einweisung.akteur).toBe(AKTEUR);
    }
  });

  it("une consigne proposee n'est jamais un Treffpunkt, ni une propriete, ni un fait confirme", () => {
    // Le mot « Treffpunkt » est DANS la phrase : c'est exactement le cas ou
    // l'on serait tente d'ecrire `tp`. On rend une consigne, rien d'autre.
    const h = hinweisVorschlagen("Treffpunkt 05:00 Parkplatz Nord", { id: "h1" });
    expect(h.kategorie).toBe(HINWEIS_KATEGORIE.ORGANISATION);
    expect(h.klassifizierung).toBe(KLASSIFIZIERUNG.VORGESCHLAGEN);
    expect(h.tp, "la detection ne fabrique pas de Treffpunkt").toBeUndefined();
    expect(h.quelle).toBe(QUELLE.IMPORT);

    // Recette D1 : « 28.09!B34 » est une alerte de propriete, pas un Treffpunkt.
    const b34 = hinweisVorschlagen("Achtung: Maßnahme ist nicht von Josan");
    expect(b34.klassifizierung).toBe(KLASSIFIZIERUNG.VORGESCHLAGEN);
    expect(b34.kritisch, "« Achtung » est un mot critique").toBe(true);
    expect(b34.eigentum, "une consigne ne porte pas la propriete").toBeUndefined();
  });

  it("la propriete deduite est un VOEU, pas un champ pose", () => {
    const v = eigentumVorschlag("Maßnahme ist nicht von Josan");
    expect(v).toEqual({ feld: "massnahme", wert: EIGENTUM_WERT.FREMD, roh: "Maßnahme ist nicht von Josan" });
    // Tant que personne n'a clique, le z reste vide — donc l'index 14 reste
    // impaye, donc la cellule ne ment pas.
    expect(istLeererZusatz({})).toBe(true);
    expect(eigentumVorschlag("Kabelarbeiten")).toBeNull();
  });

  it("la categorie suit l'ordre de lecture d'un quai, pas l'alphabet", () => {
    expect(HINWEIS_KATEGORIEN[0]).toBe(HINWEIS_KATEGORIE.SICHERHEIT);
    expect(HINWEIS_KATEGORIEN.at(-1)).toBe(HINWEIS_KATEGORIE.SONSTIGES);
    expect(hinweisVorschlagen("Oberleitung unter Spannung").kategorie).toBe(HINWEIS_KATEGORIE.SICHERHEIT);
    expect(hinweisVorschlagen("SiPla mitbringen").kategorie).toBe(HINWEIS_KATEGORIE.DOKUMENTE);
    expect(hinweisVorschlagen("130m ATWS").kategorie).toBe(HINWEIS_KATEGORIE.MATERIAL);
    expect(hinweisVorschlagen("Ein Satz ohne Schlagwort").kategorie).toBe(HINWEIS_KATEGORIE.SONSTIGES);
  });
});

// ------------------------------------------------------------
//  ③ LE TEXTE D ORIGINE SURVIT A TOUT
// ------------------------------------------------------------
describe("③ roh survit au classement et a la confirmation", () => {
  const ROH = "Herr Beispiel 0900 000002 Einweisung SAS 05:30";

  it("un contact importe garde sa phrase d'origine", () => {
    const z = kontaktSetzen({}, null, {
      art: KONTAKT_ART.EINWEISUNG_SAS, name: "Herr Beispiel", tel: "0900 000002",
      quelle: QUELLE.IMPORT, roh: ROH,
    });
    expect(z.kontakte[0].roh).toBe(ROH);
    expect(rohVon(z.kontakte[0])).toBe(ROH);
    expect(rohVon({ name: "a" })).toBeNull();
  });

  it("confirmer date l'acte ET laisse le brut en place", () => {
    const propose = hinweisVorschlagen("Achtung: Gleis gesperrt", { id: "h7" });
    const z = hinweisSetzen({}, propose);
    expect(z.hinweise[0].klassifizierung).toBe(KLASSIFIZIERUNG.VORGESCHLAGEN);

    const nach = klassifizierungBestaetigen(z, "h7", { akteur: AKTEUR, zeit: JETZT });
    expect(nach.hinweise[0].klassifizierung).toBe(KLASSIFIZIERUNG.BESTAETIGT);
    expect(nach.hinweise[0].bestaetigtVon).toBe(AKTEUR);
    expect(nach.hinweise[0].bestaetigtAm).toBe(JETZT);
    expect(nach.hinweise[0].roh, "la confirmation n'efface pas ce qu'elle confirme")
      .toBe("Achtung: Gleis gesperrt");
    // Et l'objet d'origine n'a pas bouge : chaque geste rend un z NEUF.
    expect(z.hinweise[0].klassifizierung).toBe(KLASSIFIZIERUNG.VORGESCHLAGEN);
  });

  it("une confirmation sans personne ni heure est refusee, et la consigne introuvable le dit", () => {
    const z = hinweisSetzen({}, hinweisVorschlagen("Vorsicht", { id: "h9" }));
    expect(() => klassifizierungBestaetigen(z, "h9", { zeit: JETZT }))
      .toThrow("Bestätigung: ohne Person keine Bestätigung");
    expect(() => klassifizierungBestaetigen(z, "h9", { akteur: AKTEUR }))
      .toThrow("Bestätigung: ohne Zeitpunkt keine Bestätigung");
    expect(() => klassifizierungBestaetigen(z, "h-inexistant", { akteur: AKTEUR, zeit: JETZT }))
      .toThrow("Hinweis nicht gefunden");
  });
});

// ------------------------------------------------------------
//  ④ UN CHAMP INCONNU RESTE INCONNU
// ------------------------------------------------------------
describe("④ inconnu reste inconnu — jamais Josan par deduction", () => {
  it("toute valeur hors catalogue retombe sur unbekannt", () => {
    for (const w of ["", null, undefined, "JOSAN AG", "intern", "vielleicht", 42])
      expect(eigentumWert(w), String(w)).toBe(EIGENTUM_WERT.UNBEKANNT);
    expect(eigentumWert("JOSAN")).toBe(EIGENTUM_WERT.JOSAN);
    expect(eigentumWert(" Fremd ")).toBe(EIGENTUM_WERT.FREMD);
  });

  it("les quatre champs de propriete se tranchent un par un, et la firme est a part", () => {
    expect(EIGENTUM_FELDER).toEqual(["massnahme", "personal", "material", "leistung"]);
    let z = {};
    for (const f of EIGENTUM_FELDER) z = eigentumSetzen(z, f, EIGENTUM_WERT.FREMD);
    z = eigentumSetzen(z, "firma", "Beispielbau GmbH");
    expect(z.eigentum.firma).toBe("Beispielbau GmbH");
    expect(z.eigentum.massnahme).toBe(EIGENTUM_WERT.FREMD);
    expect(() => eigentumSetzen({}, "chef", "josan")).toThrow("Unbekanntes Eigentums-Feld");
    // Vider la firme la RETIRE, elle ne devient pas la chaine vide.
    expect(eigentumSetzen(z, "firma", "").eigentum.firma).toBeUndefined();
  });

  it("les trois champs de texte sont nommes, et un inconnu leve", () => {
    let z = textFeldSetzen({}, "artDerArbeit", " Kabelarbeiten ");
    z = textFeldSetzen(z, "sipla", "4711");
    z = textFeldSetzen(z, "unterlagen", "Ausweis, Nachweis");
    expect(z).toMatchObject({ artDerArbeit: "Kabelarbeiten", sipla: "4711", unterlagen: "Ausweis, Nachweis" });
    expect(textFeldSetzen(z, "sipla", "  ").sipla).toBeUndefined();
    expect(() => textFeldSetzen({}, "kunde", "x")).toThrow("Unbekanntes Textfeld");
  });

  it("un contact ou une remarque sans rien du tout est refuse, pas ecrit vide", () => {
    expect(() => kontaktSetzen({}, null, { art: KONTAKT_ART.ANSPRECHPARTNER })).toThrow("Kontakt ohne Angabe");
    expect(() => hinweisSetzen({}, { text: "   " })).toThrow("Hinweis ohne Text");
    expect(() => bemerkungHinzufuegen({}, { text: "" })).toThrow("Bemerkung ohne Text");
  });

  it("retirer le dernier element retire la liste — la cellule redevient vide", () => {
    const z = kontaktSetzen({}, null, { name: "Frau Beispiel" });
    expect(istLeererZusatz(kontaktEntfernen(z, 0))).toBe(true);
    const h = hinweisSetzen({}, { id: "h1", text: "PSA" });
    expect(istLeererZusatz(hinweisEntfernen(h, "h1"))).toBe(true);
  });
});

// ------------------------------------------------------------
//  ⑤ LA PORTEE D UNE COPIE : UN CHOIX, JAMAIS UN DEFAUT
// ------------------------------------------------------------
describe("⑤ copier exige une portee explicite", () => {
  it("rien n'est preselectionne : absente, vide ou reduite au jour d'origine, la portee leve", () => {
    expect(() => kopieZiele({ vonTag: 1 })).toThrow("Kopieren: bitte die Tage auswählen");
    expect(() => kopieZiele({ vonTag: 1, auswahl: [] })).toThrow("Kopieren: bitte die Tage auswählen");
    expect(() => kopieZiele({ vonTag: 1, auswahl: [1, 1] }),
      "copier un jour sur lui-meme n'est pas une portee").toThrow("Kopieren: bitte die Tage auswählen");
    expect(() => kopieZiele({ auswahl: [2] })).toThrow("Kopieren: der Ausgangstag fehlt");
    expect(() => kopieZiele({ vonTag: 9, auswahl: [2] })).toThrow("Kopieren: der Ausgangstag fehlt");
  });

  it("les jours sont dedoublonnes, bornes a la semaine, tries, et le jour d'origine sort", () => {
    expect(kopieZiele({ vonTag: 2, auswahl: [5, 2, 0, 5, 9, -1, 3] })).toEqual([0, 3, 5]);
  });

  it("chaque copie porte une identite NEUVE — corriger le lundi ne corrige pas le mardi", () => {
    const h = { id: "h1", text: "PSA mitbringen", kategorie: HINWEIS_KATEGORIE.DOKUMENTE };
    const plan = kopiePlan(h, { vonTag: 0, auswahl: [1, 2] });
    expect(plan.map((p) => p.tag)).toEqual([1, 2]);
    const ids = plan.map((p) => p.hinweis.id);
    expect(new Set([...ids, "h1"]).size, "trois identites distinctes").toBe(3);
    expect(plan[0].hinweis.text).toBe("PSA mitbringen");
    expect(() => kopiePlan({ text: "" }, { vonTag: 0, auswahl: [1] })).toThrow("Hinweis ohne Text");
  });
});

// ------------------------------------------------------------
//  ⑥ RIEN D INCONNU SANS DECISION — ET « IGNORER » EN EST UNE
// ------------------------------------------------------------
describe("⑥ l'apercu d'import ne connait pas le faux succes", () => {
  // Grammaire mesuree du classeur : un onglet par semaine, une adresse de
  // cellule, un texte brut. Les valeurs sont inventees.
  const VORSCHAU = [{
    week: { tag: "21.09-27.09.26", monday: "2026-09-21" },
    statistik: { uebernommen: 3, duplikate: 1 },
    zellen: [
      { adresse: "M46", roh: "Einweisung SAS Herr Beispiel 0900 000003", ziel: "kontakt" },
      { adresse: "M47", roh: "Einweisung Flapo Frau Beispiel 0900 000004", ziel: "kontakt" },
      { adresse: "AC23", roh: "abgesagt wegen Sperrpause", ziel: "hinweis", duplikat: true },
      { adresse: "B34", roh: "Maßnahme ist nicht von Josan", unbekannt: true },
      { adresse: "M49", roh: "130m ATWS", unbekannt: true },
      { adresse: "Z99", roh: "   ", unbekannt: true },
    ],
  }, {
    week: { tag: "28.09-04.10.26", monday: "2026-09-28" },
    zellen: [
      { adresse: "G9", roh: "Unterlagen mitbringen", ziel: "hinweis" },
      { adresse: "K12", roh: "0900 000005", unbekannt: true },
    ],
  }];

  it("les cellules non reconnues sont montrees une par une, avec leur texte brut", () => {
    const u = unbekannteZellen(VORSCHAU);
    expect(u.map((x) => x.adresse)).toEqual(["B34", "M49", "K12"]);
    expect(u.map((x) => x.roh)).toEqual(["Maßnahme ist nicht von Josan", "130m ATWS", "0900 000005"]);
    // Une cellule VIDE n'a rien a classer : la compter ferait des decisions
    // imaginaires sur le dos de la Dispo.
    expect(u.find((x) => x.adresse === "Z99")).toBeUndefined();
  });

  it("deux semaines peuvent porter la meme adresse — la cle nomme les deux", () => {
    const a = zellenSchluessel("21.09-27.09.26", { adresse: "M46" });
    const b = zellenSchluessel("28.09-04.10.26", { adresse: "M46" });
    expect(a).not.toBe(b);
    expect(new Set(unbekannteZellen(VORSCHAU).map((x) => x.schluessel)).size).toBe(3);
  });

  it("la porte reste fermee tant qu'une seule cellule attend", () => {
    expect(darfBestaetigen(VORSCHAU, {})).toBe(false);
    const u = unbekannteZellen(VORSCHAU);
    const presque = { [u[0].schluessel]: IMPORT_ZIEL.HINWEIS, [u[1].schluessel]: IMPORT_ZIEL.BEMERKUNG };
    expect(unbekannteOhneEntscheidung(VORSCHAU, presque).map((x) => x.adresse)).toEqual(["K12"]);
    expect(darfBestaetigen(VORSCHAU, presque)).toBe(false);
  });

  it("« ignorer » EST une decision, et une cible hors catalogue n'en est pas une", () => {
    const u = unbekannteZellen(VORSCHAU);
    const tout = Object.fromEntries(u.map((x) => [x.schluessel, IMPORT_ZIEL.IGNORIEREN]));
    expect(darfBestaetigen(VORSCHAU, tout)).toBe(true);
    const faux = { ...tout, [u[0].schluessel]: "irgendwohin" };
    expect(darfBestaetigen(VORSCHAU, faux), "un mot inconnu n'ouvre pas la porte").toBe(false);
    const vide = { ...tout, [u[0].schluessel]: "" };
    expect(darfBestaetigen(VORSCHAU, vide)).toBe(false);
  });

  it("le compte par semaine dit retenus, proposes, inconnus et doublons — et fait sa somme", () => {
    const { wochen, summe } = vorschauZusammenfassung(VORSCHAU);
    expect(wochen).toHaveLength(2);
    expect(wochen[0]).toMatchObject({ tag: "21.09-27.09.26", gesamt: 6, uebernommen: 3, unbekannt: 2, duplikate: 1 });
    // La deuxieme semaine n'a pas de statistique : on compte nous-memes.
    expect(wochen[1]).toMatchObject({ tag: "28.09-04.10.26", gesamt: 2, uebernommen: 1, unbekannt: 1, duplikate: 0 });
    expect(summe).toMatchObject({ gesamt: 8, uebernommen: 4, unbekannt: 3, duplikate: 1 });
  });

  it("les doublons se montrent, ils ne se suppriment pas tout seuls", () => {
    const d = duplikateZellen(VORSCHAU);
    expect(d.map((x) => x.adresse)).toEqual(["AC23"]);
    expect(d[0].roh, "la cause d'annulation reste lisible").toBe("abgesagt wegen Sperrpause");
  });

  // 29.09, B4 point 1 : le contrat de `dispoLesen` (B1) nomme `wert` le texte
  // et NOMME l'inconnue par `art:"unbekannt"` — avec une destination (elle
  // entre en consigne « à classifier »), tandis que les étiquettes de
  // structure n'en ont aucune sans être inconnues. Branché tel quel, l'aperçu
  // ne voyait aucune cellule et son bouton s'allumait d'emblée ; ou comptait
  // trente et une étiquettes comme autant de décisions. La règle lit
  // désormais le contrat de l'importeur lui-même.
  it("les cellules de l'importeur (B1) se lisent telles quelles : art nomme l'inconnue, wert porte le texte", () => {
    const AUS_IMPORT = [{
      week: { tag: "28.09-04.10.26", monday: "2026-09-28" },
      statistik: { gelesen: 4, zugeordnet: 3, struktur: 1, ohneZiel: 0, unbekannt: 1, vorgeschlagen: 1, duplikate: 0 },
      zellen: [
        { adresse: "A3", wert: "LN", ziel: null, art: "etikette", klassifizierung: "", tag: 0 },
        { adresse: "Q10", wert: "M. Mustermann", ziel: "tag", art: "personal", klassifizierung: "", tag: 2 },
        { adresse: "S8", wert: "SIPLA FÜR VEGETATION BEACHTEN", ziel: "feld", art: "unbekannt",
          klassifizierung: "vorgeschlagen", feld: "z.hinweise[]", regel: "zu klassifizieren", tag: 3 },
        { adresse: "G12", wert: "Arge Musterfirma", ziel: "feld", art: "unbekannt",
          klassifizierung: "vorgeschlagen", feld: "z.hinweise[]", regel: "zu klassifizieren", tag: 1 },
      ],
    }];
    const u = unbekannteZellen(AUS_IMPORT);
    expect(u.map((x) => x.adresse), "l'étiquette n'est pas une décision, la personne non plus").toEqual(["S8", "G12"]);
    expect(u.map((x) => x.roh)).toEqual(["SIPLA FÜR VEGETATION BEACHTEN", "Arge Musterfirma"]);
    expect(darfBestaetigen(AUS_IMPORT, {}), "deux inconnues attendent : la porte est fermée").toBe(false);
    const { wochen } = vorschauZusammenfassung(AUS_IMPORT);
    expect(wochen[0]).toMatchObject({ gesamt: 4, unbekannt: 2, duplikate: 0 });
    // Un doublon MESURÉ par l'importeur se montre avec son texte, lu sous `wert`.
    const MIT_DOPPEL = [{ ...AUS_IMPORT[0], zellen: [...AUS_IMPORT[0].zellen,
      { adresse: "Q11", wert: "M. Mustermann", ziel: "tag", art: "personal", klassifizierung: "", tag: 2, duplikat: true }] }];
    const d = duplikateZellen(MIT_DOPPEL);
    expect(d.map((x) => [x.adresse, x.roh])).toEqual([["Q11", "M. Mustermann"]]);
    expect(vorschauZusammenfassung([{ ...MIT_DOPPEL[0], statistik: undefined }]).wochen[0].duplikate).toBe(1);
  });

  it("un apercu vide ne dit ni oui ni non — il ne trouve rien a decider", () => {
    expect(unbekannteZellen([])).toEqual([]);
    expect(unbekannteZellen(null)).toEqual([]);
    expect(vorschauZusammenfassung([]).summe.gesamt).toBe(0);
    expect(darfBestaetigen([], {})).toBe(true);
  });
});

// ------------------------------------------------------------
//  ⑦ LES PASTILLES, ET LE GABARIT QUI LES PORTE VRAIMENT
// ------------------------------------------------------------
describe("⑦ un statut se lit dans sa pastille — et la pastille existe", () => {
  const RICHE = {
    kontakte: [{ art: KONTAKT_ART.EINWEISUNG_FLAPO, name: "Frau Beispiel" },
      { art: KONTAKT_ART.ANSPRECHPARTNER, name: "Herr Beispiel" }],
    hinweise: [
      { id: "a", text: "Unterlagen mitbringen", kategorie: HINWEIS_KATEGORIE.DOKUMENTE, zeit: "08:00" },
      { id: "b", text: "Gefahr Oberleitung", kategorie: HINWEIS_KATEGORIE.SICHERHEIT, kritisch: true },
      { id: "c", text: "Material prüfen", kategorie: HINWEIS_KATEGORIE.MATERIAL,
        klassifizierung: KLASSIFIZIERUNG.VORGESCHLAGEN },
      { id: "d", text: "Abfahrt 04:30", kategorie: HINWEIS_KATEGORIE.DOKUMENTE, zeit: "05:00" },
    ],
    bemerkungen: [{ text: "Nachtschicht" }],
    eigentum: { massnahme: EIGENTUM_WERT.FREMD, firma: "Beispielbau GmbH" },
    einweisung: { pflicht: true, status: EINWEISUNG_STATUS.GEPLANT, quelle: QUELLE.HAND, zeit: JETZT },
  };

  it("le tri : critique d'abord, puis la categorie, puis l'heure, et il est STABLE", () => {
    const tri = hinweiseSortiert(RICHE.hinweise).map((h) => h.id);
    // « b » est critique. Puis dokumente (a 08:00, d 05:00) — l'heure decide :
    // d avant a. Puis material (c). Deux egales gardent leur ordre d'arrivee.
    expect(tri).toEqual(["b", "d", "a", "c"]);
    const deuxEgales = hinweiseSortiert([{ id: "x", text: "un" }, { id: "y", text: "deux" }]);
    expect(deuxEgales.map((h) => h.id)).toEqual(["x", "y"]);
  });

  it("les contacts sortent dans l'ordre du contrat, pas dans l'ordre du classeur", () => {
    expect(kontakteSortiert(RICHE.kontakte).map((k) => k.art))
      .toEqual([KONTAKT_ART.ANSPRECHPARTNER, KONTAKT_ART.EINWEISUNG_FLAPO]);
  });

  it("les compteurs disent ce qui attend une decision", () => {
    expect(zusatzZaehler(RICHE)).toEqual({
      hinweise: 4, kritisch: 1, vorgeschlagen: 1, kontakte: 2, bemerkungen: 1 });
    expect(zusatzZaehler(null)).toEqual({
      hinweise: 0, kritisch: 0, vorgeschlagen: 0, kontakte: 0, bemerkungen: 0 });
  });

  it("une cellule vide n'a AUCUNE pastille — elle ne dit pas « zero »", () => {
    expect(zusatzBadges(null)).toEqual([]);
    expect(zusatzBadges({})).toEqual([]);
  });

  it("chaque ton nomme une classe QUE LE GABARIT PORTE — mesure sur styles.js", () => {
    const gabarit = fs.readFileSync(path.resolve(process.cwd(), "src/styles.js"), "utf8");
    const tons = new Set(zusatzBadges(RICHE).map((b) => b.ton));
    expect(tons.size, "la cellule riche doit exercer plusieurs tons").toBeGreaterThan(1);
    for (const t of [...tons, ...Object.values(BADGE_TON)]) {
      expect(t, "un ton vide rendrait une pastille sans pastille").toBeTruthy();
      expect(gabarit, `.wchip.${t} doit exister dans le gabarit`).toContain(`.wchip.${t}{`);
    }
  });

  it("les pastilles nomment le critique, l'attente et la propriete etrangere", () => {
    const b = zusatzBadges(RICHE);
    const par = Object.fromEntries(b.map((x) => [x.id, x]));
    expect(par.kritisch).toMatchObject({ zahl: 1, ton: BADGE_TON.KRITISCH });
    expect(par.vorgeschlagen).toMatchObject({ zahl: 1, ton: BADGE_TON.WARNUNG });
    expect(par.einweisung).toMatchObject({ wert: EINWEISUNG_STATUS.GEPLANT, ton: BADGE_TON.WARNUNG });
    expect(par.eigentum).toMatchObject({ wert: EIGENTUM_WERT.FREMD, ton: BADGE_TON.WARNUNG });
    expect(par.hinweise).toMatchObject({ zahl: 4, ton: BADGE_TON.NEUTRAL });

    // Une Einweisung dont le Nachweis est recu n'attend plus rien.
    const fini = zusatzBadges({ ...RICHE,
      einweisung: { ...RICHE.einweisung, status: EINWEISUNG_STATUS.NACHWEIS_ERHALTEN } });
    expect(fini.find((x) => x.id === "einweisung").ton).toBe(BADGE_TON.NEUTRAL);
  });
});

// ------------------------------------------------------------
//  LA BORNE DU TELEPHONE DE CHANTIER
// ------------------------------------------------------------
describe("la borne des 430 px est celle de la maison", () => {
  it("360 et 430 sont un telephone ; 431 et au-dela ne le sont plus", () => {
    expect(TELEFON_BREITE).toBe(430);
    expect(istTelefon(360)).toBe(true);
    expect(istTelefon(375)).toBe(true);
    expect(istTelefon(430)).toBe(true);
    expect(istTelefon(431)).toBe(false);
    expect(istTelefon(1024)).toBe(false);
  });

  it("une largeur absente n'est PAS un telephone — hors navigateur on reste au bureau", () => {
    for (const rien of [0, null, undefined, NaN, -1, "large"]) expect(istTelefon(rien), String(rien)).toBe(false);
  });
});

// ------------------------------------------------------------
//  LA GELTUNG : UNE CONSIGNE SAIT SI ELLE VAUT POUR LE CHANTIER
// ------------------------------------------------------------
describe("la portee d'une valeur retombe sur la Schicht, jamais sur le chantier", () => {
  it("un mot inconnu vaut « schicht » — la portee la plus etroite", () => {
    const z = hinweisSetzen({}, { id: "h", text: "PSA", geltung: "irgendwas" });
    expect(z.hinweise[0].geltung).toBe(GELTUNG.SCHICHT);
    const b = bemerkungHinzufuegen({}, { text: "Nacht", geltung: GELTUNG.BAUSTELLE });
    expect(b.bemerkungen[0].geltung).toBe(GELTUNG.BAUSTELLE);
  });
});
