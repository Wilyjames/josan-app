// ============================================================
//  DOKUMENTATION · L'ASSEMBLAGE, AU BANC (ordre de le propriétaire, 11.09.2026).
//
//  Aucun réseau, aucune écriture, aucun navigateur : `logic.js` est pur, et
//  c'est précisément ce qui rend ces mesures possibles. Ce que ce banc exige :
//   ① la période — jour, mois, année — a les bonnes bornes, y compris février
//     et un 31 ;
//   ② un profil ne documente QUE son Abteilung, et le refus porte son motif ;
//   ③ l'Einsatzleitung ne cite que « abgerechnet als », et ce qu'elle écarte
//     est COMPTÉ, pas caché ;
//   ④ une période vide rend un document qui le DIT ;
//   ⑤ une colonne déclarée qui n'a rien est NOMMÉE (le garde-fou qui cache le
//     manque : « — » partout a l'air complet, et c'est vide) ;
//   ⑥ le nom du fichier dit l'Abteilung ET la période.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  ABTEILUNGEN, PERIODEN, LEER_TEXT, abteilungVon, abteilungenFuer, darfDokumentieren,
  dokuFehler, periodeSpanne, imZeitraum, tagVon, datumVon, tabelleAus, verlaufZeile,
  einsatzZeilen, dokumentBauen, dokuDateiname, archivName, postfachVerzeichnis,
  // 11.09.2026, reprise — la règle de l'Einsatzleitung couvre aussi le journal.
  MASKE_TEXT, namenMaskieren,
  // 11.09.2026, 16 h 35 — l'année rend le journal en résumé, et le dit.
  VERLAUF_SPALTEN, VERLAUF_JAHR_SPALTEN, JAHR_HINWEIS, verlaufZusammenfassung,
} from "../logic.js";
import { DISPO_ALLOW, SCHREIB_BEREICHE, unentziehbar } from "../../../lib/roles.js";

const EL = abteilungVon("einsatzleitung");

// ------------------------------------------------------------
//  ① LES PÉRIODES
// ------------------------------------------------------------
describe("① Zeitraum — Tag, Monat, Jahr", () => {
  it("le jour : von = bis = le jour lui-même", () => {
    const s = periodeSpanne({ art: "tag", datum: "2026-09-11" });
    expect([s.von, s.bis, s.schluessel]).toEqual(["2026-09-11", "2026-09-11", "2026-09-11"]);
    expect(s.label).toBe("11.09.2026");
  });

  it("le mois : du 1er au DERNIER jour — février 2028 (bissextile) fait 29", () => {
    expect(periodeSpanne({ art: "monat", datum: "2026-09-11" }).bis).toBe("2026-09-30");
    expect(periodeSpanne({ art: "monat", datum: "2026-01-31" }).bis).toBe("2026-01-31");
    expect(periodeSpanne({ art: "monat", datum: "2026-02-05" }).bis).toBe("2026-02-28");
    expect(periodeSpanne({ art: "monat", datum: "2028-02-05" }).bis).toBe("2028-02-29");
  });

  it("l'année : du 1er janvier au 31 décembre", () => {
    const s = periodeSpanne({ art: "jahr", datum: "2026-09-11" });
    expect([s.von, s.bis, s.schluessel, s.label]).toEqual(["2026-01-01", "2026-12-31", "2026", "2026"]);
  });

  it("une date illisible ne rend JAMAIS un document sans bornes", () => {
    for (const art of PERIODEN) {
      const s = periodeSpanne({ art, datum: "n'importe quoi" }, new Date(2026, 8, 11));
      expect(s.von, art).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(s.bis, art).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(s.von <= s.bis, art).toBe(true);
    }
  });

  it("changer de granularité ne perd pas la date que l'écran tient", () => {
    // L'écran garde UNE date ; l'art seul change.
    expect(periodeSpanne({ art: "monat", datum: "2026-09-11" }).schluessel).toBe("2026-09");
    expect(periodeSpanne({ art: "jahr", datum: "2026-09-11" }).schluessel).toBe("2026");
  });

  it("les bornes sont INCLUSES, et un horodatage complet se ramène à son jour", () => {
    const s = periodeSpanne({ art: "monat", datum: "2026-09" });
    expect(imZeitraum("2026-09-01", s)).toBe(true);
    expect(imZeitraum("2026-09-30", s)).toBe(true);
    expect(imZeitraum("2026-08-31", s)).toBe(false);
    expect(imZeitraum("2026-10-01", s)).toBe(false);
    expect(imZeitraum(new Date(2026, 8, 15, 23, 40).toISOString(), s)).toBe(true);
    expect(imZeitraum(null, s)).toBe(false);
    expect(imZeitraum("", s)).toBe(false);
  });

  it("un ISO complet se lit en jour LOCAL — 23 h 40 le 30 reste le 30", () => {
    // Le piège classique : `new Date("2026-09-30T23:40:00")` ramené en UTC
    // reculerait d'un jour à l'ouest de Greenwich et sauterait le mois.
    const abend = new Date(2026, 8, 30, 23, 40).toISOString();
    expect(tagVon(abend)).toBe("2026-09-30");
  });

  it("le champ de date d'un enregistrement : `ts` d'abord, puis les autres", () => {
    expect(datumVon({ ts: "2026-09-11T08:00:00Z", von: "2026-01-01" })).toBe(tagVon("2026-09-11T08:00:00Z"));
    expect(datumVon({ von: "2026-03-04" })).toBe("2026-03-04");
    expect(datumVon({ bezahltAm: "2026-05-06" })).toBe("2026-05-06");
    expect(datumVon({ irgendwas: 12 })).toBe("");
    expect(datumVon(null)).toBe("");
  });
});

// ------------------------------------------------------------
//  ② LES DROITS
// ------------------------------------------------------------
describe("② Rechte — chacun SON Abteilung, la direction toutes", () => {
  it("le domaine `dokumentation` existe dans la matrice, et il est réglable", () => {
    expect(SCHREIB_BEREICHE.dokumentation).toBeTruthy();
    // Q9 : ceux qui règlent les droits gardent le leur là où le standard les porte.
    // 24.10.2026, ORDRE DE LE PROPRIÉTAIRE (hotfix) : le Teamleiter sort du grise-standard (« rends ce tableau parametrable pour le teamleiter »). `unentziehbar` ne filtre plus `DARF_RECHTE_AENDERN` mais `SCHREIBRECHT_UNENTZIEHBAR` = master + chefin. Clause remplacee 1:1.
    expect(unentziehbar("dokumentation").sort()).toEqual(["chefin", "master"]);
  });

  it("master et chefin documentent TOUTES les Abteilungen", () => {
    for (const d of ["master", "chefin"])
      expect(abteilungenFuer(d).map((a) => a.id).sort(), d)
        .toEqual(ABTEILUNGEN.map((a) => a.id).sort());
  });

  it("les QUATORZE profils ont au moins une Abteilung à documenter", () => {
    for (const drole of Object.keys(DISPO_ALLOW))
      expect(abteilungenFuer(drole).length, drole).toBeGreaterThan(0);
  });

  it("un profil ne documente PAS une autre Abteilung — et le refus dit pourquoi", () => {
    expect(darfDokumentieren("kraftstoff", "kraftstoff")).toBe(true);
    expect(darfDokumentieren("kraftstoff", "lohn")).toBe(false);
    const f = dokuFehler("kraftstoff", "lohn");
    expect(f).toBeTruthy();
    expect(f, "un refus sans motif n'est pas un refus").toMatch(/Kraftstoff|eigene Abteilung/);
  });

  it("un nom que la matrice ignore ne reçoit RIEN (jamais le repli du Master)", () => {
    for (const faux of ["toString", "constructor", "", "controlling", "unterkunft "])
      expect(abteilungenFuer(faux), faux).toEqual([]);
    expect(dokuFehler("toString", "lohn")).toBeTruthy();
  });

  it("une surcharge des Stammdaten ferme la porte à un profil", () => {
    // La Geschäftsführung retire le droit au Kraftstoff : il ne documente plus rien.
    const ohne = { dokumentation: ["master", "chefin", "lohn"] };
    expect(abteilungenFuer("kraftstoff", ohne)).toEqual([]);
    expect(dokuFehler("kraftstoff", "kraftstoff", ohne))
      .toMatch(/darf keine Dokumentation/);
    // …et le sien reste ouvert au profil que la surcharge garde.
    expect(abteilungenFuer("lohn", ohne).map((a) => a.id)).toContain("lohn");
  });

  it("une Abteilung inconnue est refusée par son nom", () => {
    expect(dokuFehler("master", "erfunden")).toBe("Unbekannte Abteilung");
  });
});

// ------------------------------------------------------------
//  ③ EINSATZLEITUNG — « abgerechnet als » SEULEMENT
// ------------------------------------------------------------
// ------------------------------------------------------------
//  12.09.2026 — LA RÈGLE RELUE, SUR REPRISE DE LE PROPRIÉTAIRE.
//
//  L'ordre du 11.09 dit : « La documentation dans l'Abteilung Einsatzleitung
//  ne doit prendre en compte que le Mitarbeiter qui est sur "abgerechnet
//  als". » Ce banc tenait la lecture ÉTROITE : n'entraient que les Schichten
//  dont la case portait un texte.
//
//  Mesuré sur la démo le 12.09 : le Bautagebuch rendait ZÉRO chantier, quand
//  les vues voisines en montraient treize sur les mêmes données. le propriétaire a
//  tranché : l'écran écrit « wie gemeldet » DANS cette case quand elle est
//  vide — vide ne dit pas « pas facturé », vide dit « facturé comme déclaré ».
//
//  La règle tenue est donc : le nom cité est celui de la case quand elle
//  porte un nom, celui du déclaré quand elle est vide ; AUCUNE Schicht n'est
//  écartée ; et le REMPLACÉ n'est nommé nulle part — c'est cela, « ne prendre
//  en compte que le Mitarbeiter qui est sur abgerechnet als ».
// ------------------------------------------------------------
describe("③ Einsatzleitung — le nom de „Abgerechnet als“, le déclaré quand la case est vide", () => {
  const EINS = [
    { id: "a", ab: "Marek Nowak", gm: "Dorian Hellmann", baustelle: "KL Hbf" },
    { id: "b", ab: "", gm: "Timon Neuber", baustelle: "KL Hbf" },
    { id: "c", ab: "Osman Yilmaz", gm: "", baustelle: "Mainz" },
    { id: "d", ab: "   ", gm: "Milan Alder", baustelle: "Mainz" },
  ];

  it("toutes les Schichten entrent — une case vide vaut „wie gemeldet“", () => {
    const r = einsatzZeilen(EINS);
    expect(r.zeilen.map((z) => z.id), "aucune Schicht n'est écartée").toEqual(["a", "b", "c", "d"]);
    expect(r.gesamt).toBe(4);
    expect(r.ohneAbrechnung, "plus rien n'est retranché").toBe(0);
    // Le nom retenu, cas par cas.
    expect(r.zeilen.map((z) => z.name)).toEqual(["Marek Nowak", "Timon Neuber", "Osman Yilmaz", "Milan Alder"]);
    // Un seul remplacement dans ce lot : Marek pour Dorian.
    expect(r.abweichend).toBe(1);
    expect(r.ersetzt).toEqual(["Dorian Hellmann"]);
  });

  it("le nom retenu est celui de „abgerechnet als“, JAMAIS celui de „gemeldet“", () => {
    const r = einsatzZeilen(EINS);
    expect(r.zeilen[0].name).toBe("Marek Nowak");
    // Dorian Hellmann est le « gemeldet » de la même Schicht : il ne doit
    // apparaître dans AUCUNE cellule que le document rend.
    const dok = dokumentBauen({
      abteilung: EL, spanne: periodeSpanne({ art: "tag", datum: "2026-09-11" }),
      verlauf: [],
      abschnitte: [{ titel: "Schichten", objekte: r.zeilen,
        spalten: [["Abgerechnet als", "name"], ["Baustelle", "baustelle"]] }],
    });
    expect(JSON.stringify(dok)).not.toContain("Dorian Hellmann");
    expect(JSON.stringify(dok)).toContain("Marek Nowak");
  });

  it("le remplacement est COMPTÉ et le remplacé nommé nulle part", () => {
    const r = einsatzZeilen(EINS);
    expect(r.abweichend, "une Schicht facturée sous un autre nom").toBe(1);
    expect(r.nurGemeldet, "le remplacé, qu'aucune cellule ne doit porter").toEqual(["Dorian Hellmann"]);
    expect(JSON.stringify(r.zeilen), "son nom ne voyage pas avec le document").not.toContain("Dorian Hellmann");
    // Celui qui est remplacé ici mais abgerechnet ailleurs dans la période
    // reste lisible : il compte, c'est écrit.
    const r2 = einsatzZeilen([...EINS, { id: "e", ab: "Dorian Hellmann", gm: "Dorian Hellmann", baustelle: "Mainz" }]);
    expect(r2.nurGemeldet).toEqual([]);
    expect(einsatzZeilen([]).gesamt).toBe(0);
    expect(einsatzZeilen(null).zeilen).toEqual([]);
  });
});

// ------------------------------------------------------------
//  ④⑤ LE DOCUMENT
// ------------------------------------------------------------
describe("④ Zeitraum ohne Vorgänge — le document le DIT", () => {
  it("une période vide rend un document valable, qui dit qu'il n'y a rien", () => {
    const dok = dokumentBauen({ abteilung: EL, spanne: periodeSpanne({ art: "tag", datum: "2026-09-11" }) });
    expect(dok.titel).toContain("Einsatzleitung");
    const texte = dok.bloecke.filter((b) => b.typ === "text").map((b) => b.text).join(" ");
    expect(texte).toContain(LEER_TEXT);
    // …et le journal reste une TABLE, avec ses colonnes : un document vide
    // garde sa forme, sinon on ne saurait pas ce qui manque.
    const tab = dok.bloecke.filter((b) => b.typ === "tabelle");
    expect(tab.length).toBeGreaterThan(0);
    expect(tab[tab.length - 1].kopf).toContain("Aktion");
  });

  it("dès qu'UN fait existe, la phrase « rien » disparaît", () => {
    const dok = dokumentBauen({
      abteilung: EL, spanne: periodeSpanne({ art: "tag", datum: "2026-09-11" }),
      verlauf: [{ id: "e1", ts: "2026-09-11T07:00:00Z", aktion: "schicht_zugewiesen", akteur: "Nina" }],
    });
    expect(dok.bloecke.filter((b) => b.typ === "text").map((b) => b.text).join(" "))
      .not.toContain(LEER_TEXT);
  });

  it("le document porte QUI l'a produit, avec quel rôle, et sur quelles bornes", () => {
    const dok = dokumentBauen({
      abteilung: EL, spanne: periodeSpanne({ art: "monat", datum: "2026-09" }),
      erstelltVon: { name: "Nina Kessler", rolle: "Einsatzleitung" },
    });
    const meta = Object.fromEntries(dok.meta);
    expect(meta["Erstellt von"]).toBe("Nina Kessler");
    expect(meta.Rolle).toBe("Einsatzleitung");
    expect(meta.Zeitraum).toBe("01.09.2026 – 30.09.2026");
  });

  it("le journal sort dans l'ordre du temps, avec le détail du cahier §1", () => {
    const dok = dokumentBauen({
      abteilung: EL, spanne: periodeSpanne({ art: "monat", datum: "2026-09" }),
      verlauf: [
        { id: "2", ts: "2026-09-12T09:00:00Z", aktion: "b", akteur: "Zoe" },
        { id: "1", ts: "2026-09-11T09:00:00Z", aktion: "a", akteur: "Amir",
          vorher: "offen", nachher: "bestätigt", grund: "zu spät gemeldet",
          ref: { weekTag: "KW37", bi: 2 }, details: { tag: 3 }, dateien: ["f1"] },
      ],
      aktionName: (c) => ({ a: "Angelegt", b: "Bestätigt" }[c] || c),
      dateiNamen: { f1: "Krankmeldung.pdf" },
    });
    const tab = dok.bloecke.filter((b) => b.typ === "tabelle").pop();
    expect(tab.zeilen[0]).toContain("Amir");       // le plus ancien d'abord
    expect(tab.zeilen[1]).toContain("Zoe");
    const ligne = tab.zeilen[0].join(" | ");
    for (const attendu of ["Angelegt", "offen", "bestätigt", "zu spät gemeldet",
      "weekTag: KW37", "tag: 3", "Krankmeldung.pdf"])
      expect(ligne, attendu).toContain(attendu);
  });

  it("une pièce jointe dont le nom est introuvable garde son identifiant", () => {
    const z = verlaufZeile({ dateien: ["f1", "f2"] }, { dateiNamen: { f1: "AU.pdf" } });
    expect(z._dateien).toBe("AU.pdf, f2");
  });
});

describe("⑤ Eine Spalte ohne Inhalt wird GENANNT", () => {
  it("une colonne vide sur TOUTE la liste est nommée — jamais « — » en silence", () => {
    const r = tabelleAus({
      titel: "Bewegungen",
      spalten: [["Artikel", "artikel"], ["Menge", "menge", "zahl"], ["Erfunden", "gibtEsNicht"]],
      objekte: [{ artikel: "Absperrgitter", menge: 10 }, { artikel: "ATWS", menge: 2 }],
    });
    expect(r.leereSpalten).toEqual(["Erfunden"]);
    expect(r.anzahl).toBe(2);
    // …et le document le rend en toutes lettres.
    const dok = dokumentBauen({
      abteilung: EL, spanne: periodeSpanne({ art: "tag", datum: "2026-09-11" }),
      abschnitte: [{ titel: "Bewegungen",
        spalten: [["Artikel", "artikel"], ["Erfunden", "gibtEsNicht"]],
        objekte: [{ artikel: "Absperrgitter" }] }],
    });
    expect(dok.bloecke.filter((b) => b.typ === "text").map((b) => b.text).join(" "))
      .toContain("Bewegungen: Erfunden");
  });

  it("une liste VIDE ne dénonce aucune colonne (il n'y a rien à remplir)", () => {
    expect(tabelleAus({ spalten: [["A", "a"]], objekte: [] }).leereSpalten).toEqual([]);
  });

  it("les formats : euro, nombre, oui/non, liste, date — et un objet ne sort jamais nu", () => {
    const r = tabelleAus({
      spalten: [["B", "b", "euro"], ["N", "n", "zahl"], ["J", "j", "jaNein"],
        ["L", "l", "liste"], ["D", "d", "datum"], ["O", "o"]],
      objekte: [{ b: 12.5, n: 3, j: true, l: [{ name: "Anna" }, "Bo"],
        d: "2026-09-11T10:00:00Z", o: { x: 1 } }],
    });
    expect(r.block.zeilen[0][0]).toBe("12,50 €");
    expect(r.block.zeilen[0][1]).toBe("3");
    expect(r.block.zeilen[0][2]).toBe("ja");
    expect(r.block.zeilen[0][3]).toBe("Anna, Bo");
    expect(r.block.zeilen[0][4]).toBe("11.09.2026");
    expect(r.block.zeilen[0][5]).not.toContain("[object");
  });

  it("un chemin imbriqué se lit — les dépôts imbriquent", () => {
    const r = tabelleAus({ spalten: [["Wer", "akteur.name"]], objekte: [{ akteur: { name: "Nina" } }] });
    expect(r.block.zeilen[0][0]).toBe("Nina");
  });
});

// ------------------------------------------------------------
//  ⑥ LE NOM DU FICHIER, ET L'ARCHIVE
// ------------------------------------------------------------
describe("⑥ Dateiname & Archiv", () => {
  it("le nom dit l'Abteilung ET la période", () => {
    const n = dokuDateiname({ abteilungId: "einsatzleitung",
      spanne: periodeSpanne({ art: "tag", datum: "2026-09-11" }) });
    expect(n).toBe("Josan_Dokumentation_Einsatzleitung_Tag_2026-09-11.pdf");
    expect(dokuDateiname({ abteilungId: "lohn", spanne: periodeSpanne({ art: "jahr", datum: "2026" }) }))
      .toBe("Josan_Dokumentation_Lohnbuchhaltung_Jahr_2026.pdf");
    // Le document porte le même nom que celui que l'écran annonce.
    const dok = dokumentBauen({ abteilung: EL, spanne: periodeSpanne({ art: "tag", datum: "2026-09-11" }) });
    expect(dok.dateiname).toBe(n);
  });

  it("deux pièces homonymes ne s'écrasent pas dans l'archive", () => {
    const vu = new Set();
    expect(archivName("Foto.jpg", 1, vu)).toBe("001_Foto.jpg");
    expect(archivName("Foto.jpg", 1, vu)).toBe("001_Foto-2.jpg");
    expect(archivName("", 7, vu)).toBe("007_Datei-7");
    expect(archivName("a/b:c*.pdf", 2, vu)).toBe("002_a-b-c-.pdf");
  });

  it("le verzeichnis d'un Postfach compte ses pièces et nomme ce qui manque", () => {
    const v = postfachVerzeichnis({ art: "fahrzeug", titel: "KL-JB 123",
      stuecke: [{ datei: "TÜV.pdf", art: "TÜV", datum: "2026-09-01", wer: "Fuhrpark", notiz: "" },
        { datei: "Schein.pdf", art: "Fahrzeugschein", datum: "2026-08-01", wer: "Fuhrpark",
          notiz: "Datei nicht mehr im Speicher — nur als Eintrag geführt" }] });
    expect(v.untertitel).toBe("KL-JB 123");
    expect(Object.fromEntries(v.meta)["Stücke"]).toBe("2");
    const tab = v.bloecke.find((b) => b.typ === "tabelle");
    expect(tab.zeilen.length).toBe(2);
    expect(tab.zeilen[1].join(" ")).toContain("nicht mehr im Speicher");
  });
});

// ------------------------------------------------------------
//  ⑦ LA RÈGLE DE L'EINSATZLEITUNG NE S'ARRÊTE PAS AU TABLEAU DES FAITS
//     (reprise du 11.09.2026).
//
//  « La documentation dans l'Abteilung Einsatzleitung ne doit prendre en
//  compte que le Mitarbeiter qui est sur „abgerechnet als“. » La ligne du plan
//  était filtrée ; le JOURNAL de la même page ne l'était pas — et
//  `schicht_zugewiesen` (legacy/App.jsx) écrit `vorher: gemeldet`, le nom de
//  celui qu'on a remplacé. Deux vérités sur une seule page.
// ------------------------------------------------------------
describe("⑦ Einsatzleitung — le nom écarté ne revient pas par le Verlauf", () => {
  it("`einsatzZeilen` nomme ceux que le document ne prend PAS en compte", () => {
    const r = einsatzZeilen([
      { gm: "Dorian Hellmann", ab: "Marek Nowak" },   // remplacé
      { gm: "Timon Neuber", ab: "" },                 // seulement gemeldet
      { gm: "Osman Yilmaz", ab: "Osman Yilmaz" },     // gemeldet ET abgerechnet
    ]);
    // 12.09.2026 : la case vide vaut « wie gemeldet » — Timon entre sous son
    // nom. Seul le REMPLACÉ est écarté du document.
    expect(r.zeilen.map((z) => z.name)).toEqual(["Marek Nowak", "Timon Neuber", "Osman Yilmaz"]);
    expect(r.nurGemeldet, "le remplacé, et lui seul").toEqual(["Dorian Hellmann"]);
    expect(r.ohneAbrechnung).toBe(0);
    expect(r.abweichend, "une Schicht facturée sous un autre nom").toBe(1);
  });

  it("la ligne ne transporte plus `gm` : ce que l'ordre exclut ne voyage pas", () => {
    const r = einsatzZeilen([{ gm: "Dorian Hellmann", ab: "Marek Nowak", baustelle: "KL Hbf" }]);
    expect(JSON.stringify(r.zeilen)).not.toContain("Dorian Hellmann");
    expect(r.zeilen[0].baustelle, "le reste de la Schicht doit rester intact").toBe("KL Hbf");
  });

  it("`namenMaskieren` remplace le nom sans jamais construire de RegExp", () => {
    expect(namenMaskieren("Dorian Hellmann → Marek Nowak", ["Dorian Hellmann"]))
      .toBe(`${MASKE_TEXT} → Marek Nowak`);
    // un nom à ponctuation ne fait pas tomber la fonction (le piège de la RegExp)
    expect(namenMaskieren("A. Groß (Vertretung)", ["A. Groß (Vertretung)"])).toBe(MASKE_TEXT);
    expect(namenMaskieren("rien à voir", ["Dorian Hellmann"])).toBe("rien à voir");
    expect(namenMaskieren("", ["Dorian"])).toBe("");
  });

  it("le document couvre le nom dans Vorher/Nachher/Grund/Bezug/Details — jamais l'acteur", () => {
    const dok = dokumentBauen({
      abteilung: EL, spanne: periodeSpanne({ art: "tag", datum: "2026-09-11" }),
      maskieren: ["Dorian Hellmann"],
      verlauf: [{ ts: "2026-09-11T08:00:00.000Z", aktion: "schicht_zugewiesen",
        akteur: "Nina Kessler", rolle: "Einsatzleitung",
        vorher: "Dorian Hellmann", nachher: "Marek Nowak",
        grund: "Dorian Hellmann krank", ref: { name: "Dorian Hellmann" },
        details: { ersetzt: "Dorian Hellmann" } }],
    });
    const texte = JSON.stringify(dok);
    expect(texte, "le gemeldet ne doit apparaître NULLE PART dans la pièce")
      .not.toContain("Dorian Hellmann");
    expect(texte, "l'acteur du geste reste lisible : sans lui, plus de « qui a fait quoi »")
      .toContain("Nina Kessler");
    expect(texte).toContain("Marek Nowak");
    // 12.09.2026, ordre de le propriétaire : « ça ne doit pas sortir sur le document PDF
    // ou sur un commentaire que tu as pris le nom dans la colonne "abgerechnet
    // als" ». La pièce nomme les hommes ; elle n'explique pas d'où vient le nom.
    expect(texte, "la pièce ne cite pas la règle").not.toContain("Anordnung vom 11.09.2026");
    expect(texte, "ni la colonne").not.toContain("Abgerechnet als");
    expect(texte, "ni un compte des noms couverts").not.toMatch(/Name\(n\)/);
  });

  it("sans `maskieren`, rien n'est couvert — la règle n'est pas contagieuse", () => {
    const dok = dokumentBauen({
      abteilung: abteilungVon("material"), spanne: periodeSpanne({ art: "tag", datum: "2026-09-11" }),
      verlauf: [{ ts: "2026-09-11T08:00:00.000Z", aktion: "ausgabe_gebucht",
        akteur: "Silke Braun", nachher: "Dorian Hellmann" }],
    });
    expect(JSON.stringify(dok)).toContain("Dorian Hellmann");
    expect(JSON.stringify(dok)).not.toContain("Anordnung vom 11.09.2026");
  });

  it("un `vorher` qui est un OBJET reste lisible (et non « [object Object] »)", () => {
    const z = verlaufZeile({ vorher: { st: "offen", wer: "Nina" }, nachher: "bestaetigt" });
    expect(z.vorher).toBe("st: offen · wer: Nina");
    expect(z.vorher).not.toContain("[object");
  });
});

// ------------------------------------------------------------
//  ⑧ UNE ANNÉE VA CHERCHER LES ARCHIVES, ET LA PIÈCE LE DIT
//     (reprise du 11.09.2026).
//
//  `verlaufFuer` comptait déjà les entrées venues des archives, et personne ne
//  rendait ce compte : la pièce annuelle ne permettait pas de distinguer « il
//  ne s'est rien passé » de « on n'a pas regardé au-delà des 500 dernières ».
// ------------------------------------------------------------
describe("⑧ Verlaufs-Archiv — le document dit d'où vient son journal", () => {
  const spanne = periodeSpanne({ art: "jahr", datum: "2026" });
  const eintrag = (i) => ({ ts: `2026-0${i}-11T08:00:00.000Z`, aktion: "woche_angelegt", akteur: "Nina" });

  it("le compte des archives est un KPI, pas une note de bas de page", () => {
    const dok = dokumentBauen({ abteilung: EL, spanne, ausArchiv: 3,
      verlauf: [eintrag(1), eintrag(2), eintrag(3), eintrag(4)] });
    const kpi = dok.bloecke.find((b) => b.typ === "kpis");
    const labels = kpi.kpis.map((k) => k.label);
    expect(labels).toContain("Davon aus dem Archiv");
    expect(kpi.kpis.find((k) => k.label === "Davon aus dem Archiv").wert).toBe("3");
    expect(JSON.stringify(dok)).toContain("500");
  });

  it("sans archive, aucun KPI d'archive et aucune phrase : on ne dit pas ce qui n'est pas", () => {
    const dok = dokumentBauen({ abteilung: EL, spanne, ausArchiv: 0, verlauf: [eintrag(1)] });
    const kpi = dok.bloecke.find((b) => b.typ === "kpis");
    expect(kpi.kpis.map((k) => k.label)).not.toContain("Davon aus dem Archiv");
    expect(JSON.stringify(dok)).not.toContain("Verlaufs-Archiv");
  });
});

// ------------------------------------------------------------
//  ⑨ L'ANNÉE RÉSUME, ET ELLE LE DIT — décision de le propriétaire du 11.09.2026,
//     16 h 35.
//
//  « Une documentation ANNUELLE (Zeitraum = Jahr) rend le journal en RÉSUMÉ
//  par action et par personne, avec les comptes ; le détail complet (chaque
//  acte avec personne, heure, avant, après, motif, pièces) reste réservé au
//  Tag et au Monat. Les tableaux des faits du repository et les Kennzahlen
//  restent tels quels pour l'année. Le document annuel DIT en tête qu'il est
//  un résumé et où trouver le détail. »
//
//  Ce que ce groupe exige, et pourquoi chaque mesure est là :
//   · le résumé compte JUSTE — un résumé qui perd des actes est pire qu'un
//     listing, parce qu'il a l'air complet ;
//   · il porte les DEUX BORNES de chaque action : sans elles, « 412 fois »
//     ne dit pas si c'était en janvier ou toute l'année ;
//   · l'ordre est celui de la question qu'on pose à une pièce annuelle — ce
//     qui revient le plus souvent d'abord ;
//   · le Tag et le Monat ne bougent PAS d'un caractère (non-régression) ;
//   · et la règle de l'Einsatzleitung tient : l'acteur reste lisible, le
//     SUJET écarté n'entre pas — le résumé ne rouvre pas la porte que la
//     reprise du 11.09 a fermée.
// ------------------------------------------------------------
describe("⑨ Jahr — der Verlauf als Zusammenfassung je Aktion und Person", () => {
  const JAHR = periodeSpanne({ art: "jahr", datum: "2026" });
  const NOM = { a: "Angelegt", b: "Bestätigt", c: "Geändert" };
  const nomme = (code) => NOM[code] || code;

  // Sept actes, trois groupes. L'ordre de PREMIÈRE apparition est
  // (Angelegt, Geändert, Bestätigt) : le tri devra remettre « Bestätigt »
  // devant « Geändert », sinon il ne trie pas, il conserve.
  const ANNEE = [
    { id: "1", ts: "2026-02-03T08:00:00.000Z", aktion: "a", akteur: "Nina Kessler",
      rolle: "Einsatzleitung", dateien: ["f1"] },
    { id: "2", ts: "2026-03-04T08:00:00.000Z", aktion: "c", akteur: "Nina Kessler", rolle: "Einsatzleitung" },
    { id: "3", ts: "2026-04-05T08:00:00.000Z", aktion: "b", akteur: "Zoe Brandt", rolle: "Teamleiter" },
    { id: "4", ts: "2026-05-06T08:00:00.000Z", aktion: "a", akteur: "Nina Kessler", rolle: "Einsatzleitung" },
    { id: "5", ts: "2026-06-07T08:00:00.000Z", aktion: "c", akteur: "Nina Kessler", rolle: "Einsatzleitung" },
    { id: "6", ts: "2026-07-08T08:00:00.000Z", aktion: "b", akteur: "Zoe Brandt", rolle: "Teamleiter" },
    { id: "7", ts: "2026-11-09T08:00:00.000Z", aktion: "a", akteur: "Nina Kessler",
      rolle: "Einsatzleitung", dateien: ["f2", "f3"] },
  ];

  const jahrDok = (zusatz = {}) => dokumentBauen({
    abteilung: EL, spanne: JAHR, verlauf: ANNEE, aktionName: nomme,
    dateiNamen: { f1: "AU.pdf" }, ...zusatz,
  });
  const journal = (dok) => dok.bloecke.filter((b) => b.typ === "tabelle").pop();

  it("le journal annuel est un RÉSUMÉ, avec ses sept colonnes", () => {
    const tab = journal(jahrDok());
    expect(tab.titel).toBe("Verlauf — Zusammenfassung je Aktion und Person");
    expect(tab.kopf).toEqual(["Aktion", "Person", "Rolle", "Anzahl",
      "Erster Vorgang", "Letzter Vorgang", "Mit Dateien"]);
    expect(tab.kopf).toEqual(VERLAUF_JAHR_SPALTEN.map((s) => s[0]));
    // …et plus une ligne par acte : sept actes, trois lignes.
    expect(tab.zeilen.length).toBe(3);
  });

  it("les comptes sont JUSTES — un résumé qui perd un acte a l'air complet", () => {
    const tab = journal(jahrDok());
    expect(tab.zeilen.map((z) => [z[0], z[3]]))
      .toEqual([["Angelegt", "3"], ["Bestätigt", "2"], ["Geändert", "2"]]);
    // la somme des comptes = le nombre d'actes résumés. Rien ne tombe.
    expect(tab.zeilen.reduce((s, z) => s + Number(z[3]), 0)).toBe(ANNEE.length);
  });

  it("le tri : Anzahl DÉCROISSANT d'abord, l'action ensuite", () => {
    const tab = journal(jahrDok());
    expect(tab.zeilen.map((z) => z[0])).toEqual(["Angelegt", "Bestätigt", "Geändert"]);
    // « Geändert » est apparu AVANT « Bestätigt » dans le journal : s'il
    // restait devant, le tableau conserverait l'ordre au lieu de trier.
    expect(tab.zeilen[1][0]).toBe("Bestätigt");
  });

  it("chaque ligne dit sa personne, son rôle, et ses DEUX bornes de date", () => {
    const [angelegt, bestaetigt] = journal(jahrDok()).zeilen;
    expect(angelegt.slice(1, 3)).toEqual(["Nina Kessler", "Einsatzleitung"]);
    expect([angelegt[4], angelegt[5]]).toEqual(["03.02.2026", "09.11.2026"]);
    expect(bestaetigt.slice(1, 3)).toEqual(["Zoe Brandt", "Teamleiter"]);
    expect([bestaetigt[4], bestaetigt[5]]).toEqual(["05.04.2026", "08.07.2026"]);
  });

  it("« Mit Dateien » compte les ACTES qui portent des pièces, pas les pièces", () => {
    const tab = journal(jahrDok());
    // Angelegt : deux actes sur trois portent des pièces (une, puis deux).
    expect(tab.zeilen[0][6]).toBe("2");
    expect(tab.zeilen[1][6]).toBe("0");   // un zéro se dit : la colonne n'est pas vide
  });

  it("la Kennzahl « Vorgänge zusammengefasst » dit combien d'actes sont repliés", () => {
    const kpis = jahrDok().bloecke.find((b) => b.typ === "kpis").kpis;
    const par = Object.fromEntries(kpis.map((k) => [k.label, k.wert]));
    expect(par["Vorgänge zusammengefasst"]).toBe(String(ANNEE.length));
    // …et elle s'accorde avec le compte des actes : si les deux divergeaient,
    // le résumé aurait perdu quelque chose en route.
    expect(par["Vorgänge zusammengefasst"]).toBe(par["Vorgänge im Verlauf"]);
  });

  it("la pièce DIT en tête qu'elle résume, et où trouver le détail", () => {
    const textes = jahrDok().bloecke.filter((b) => b.typ === "text").map((b) => b.text);
    expect(textes).toContain(JAHR_HINWEIS);
    expect(JAHR_HINWEIS).toContain("Details je Vorgang: Tages- oder Monatsdokumentation");
    // « en tête » : la phrase passe AVANT le tableau du journal.
    const bloecke = jahrDok().bloecke;
    const iHinweis = bloecke.findIndex((b) => b.typ === "text" && b.text === JAHR_HINWEIS);
    const iTabelle = bloecke.findIndex((b) => b.typ === "tabelle"
      && b.titel === "Verlauf — Zusammenfassung je Aktion und Person");
    expect(iHinweis).toBeGreaterThanOrEqual(0);
    expect(iHinweis).toBeLessThan(iTabelle);
  });

  it("les faits du domaine et les autres Kennzahlen ne changent PAS pour l'année", () => {
    const dok = jahrDok({ abschnitte: [{ titel: "Schichten je Tag",
      spalten: [["Datum", "datum", "datum"], ["Abgerechnet als", "name"]],
      objekte: [{ datum: "2026-02-03", name: "Marek Nowak" }] }] });
    const fakten = dok.bloecke.find((b) => b.typ === "tabelle" && b.titel === "Schichten je Tag");
    expect(fakten.kopf).toEqual(["Datum", "Abgerechnet als"]);
    expect(fakten.zeilen).toEqual([["03.02.2026", "Marek Nowak"]]);
    const labels = dok.bloecke.find((b) => b.typ === "kpis").kpis.map((k) => k.label);
    expect(labels.slice(0, 4)).toEqual(["Vorgänge im Verlauf", "Erfasste Datensätze",
      "Beteiligte Personen", "Zeitraum"]);
  });

  // ---- NON-RÉGRESSION : le Tag et le Monat ne bougent pas d'un caractère ----
  it("Tag et Monat rendent le tableau DÉTAILLÉ, exactement comme avant", () => {
    for (const art of ["tag", "monat"]) {
      const dok = dokumentBauen({ abteilung: EL, spanne: periodeSpanne({ art, datum: "2026-02-03" }),
        verlauf: ANNEE, aktionName: nomme, dateiNamen: { f1: "AU.pdf" } });
      const tab = journal(dok);
      expect(tab.titel, art).toBe("Verlauf — jeder Vorgang mit Person, Zeit, Grund und Belegen");
      expect(tab.kopf, art).toEqual(VERLAUF_SPALTEN.map((s) => s[0]));
      expect(tab.zeilen.length, art).toBe(ANNEE.length);   // un acte, une ligne
      expect(tab.zeilen[0].join(" | "), art).toContain("AU.pdf");
      const labels = dok.bloecke.find((b) => b.typ === "kpis").kpis.map((k) => k.label);
      expect(labels, art).not.toContain("Vorgänge zusammengefasst");
      expect(dok.bloecke.filter((b) => b.typ === "text").map((b) => b.text).join(" "), art)
        .not.toContain("Jahresdokumentation");
    }
  });

  // ---- LA RÈGLE DE L'EINSATZLEITUNG TIENT AUSSI DANS LE RÉSUMÉ ----
  it("le nom seulement gemeldet n'entre pas — et l'acteur, lui, reste lisible", () => {
    const dok = jahrDok({
      verlauf: [{ ts: "2026-04-02T08:00:00.000Z", aktion: "schicht_zugewiesen",
        akteur: "Nina Kessler", rolle: "Einsatzleitung",
        vorher: "Dorian Hellmann", nachher: "Marek Nowak",
        grund: "Dorian Hellmann krank", ref: { name: "Dorian Hellmann" },
        details: { ersetzt: "Dorian Hellmann" } }],
      maskieren: ["Dorian Hellmann"],
    });
    const texte = JSON.stringify(dok);
    expect(texte, "le gemeldet revenait par le journal : le résumé ne rouvre pas cette porte")
      .not.toContain("Dorian Hellmann");
    expect(texte, "l'acteur du geste reste lisible : sans lui, plus de « qui a fait quoi »")
      .toContain("Nina Kessler");
    // 12.09.2026, ordre de le propriétaire : « ça ne doit pas sortir sur le document PDF
    // ou sur un commentaire que tu as pris le nom dans la colonne "abgerechnet
    // als" ». La pièce nomme les hommes ; elle n'explique pas d'où vient le nom.
    expect(texte, "la pièce ne cite pas la règle").not.toContain("Anordnung vom 11.09.2026");
    expect(texte, "ni la colonne").not.toContain("Abgerechnet als");
    expect(texte, "rien n'a été remplacé : la maske n'a pas à paraître").not.toContain(MASKE_TEXT);
  });

  it("un nom écarté qui est l'ACTEUR reste lisible — au Jahr comme au Tag", () => {
    const acte = { ts: "2026-04-02T08:00:00.000Z", aktion: "schicht_bestaetigt",
      akteur: "Timon Neuber", rolle: "Mitarbeiter" };
    for (const spanne of [JAHR, periodeSpanne({ art: "tag", datum: "2026-04-02" })]) {
      const dok = dokumentBauen({ abteilung: EL, spanne, verlauf: [acte],
        maskieren: ["Timon Neuber"] });
      expect(JSON.stringify(dok), spanne.art).toContain("Timon Neuber");
    }
  });

  // ---- LE COLLECTEUR PUR ----
  it("`verlaufZusammenfassung` : le rôle fait partie de la clé, et rien ne tombe", () => {
    const r = verlaufZusammenfassung([
      { ts: "2026-01-02T08:00:00.000Z", aktion: "a", akteur: "Nina", rolle: "Einsatzleitung" },
      { ts: "2026-01-03T08:00:00.000Z", aktion: "a", akteur: "Nina", rolle: "Teamleiter" },
      { ts: "2026-01-04T08:00:00.000Z", aktion: "a", akteur: "Nina", rolle: "Einsatzleitung" },
    ]);
    expect(r.map((g) => [g._rolle, g._anzahl]))
      .toEqual([["Einsatzleitung", 2], ["Teamleiter", 1]]);
  });

  it("`verlaufZusammenfassung` : un acte sans `ts` garde sa date d'un autre champ", () => {
    const [g] = verlaufZusammenfassung([{ aktion: "a", akteur: "Nina", datum: "2026-05-04" }]);
    expect([g._erster, g._letzter]).toEqual(["2026-05-04", "2026-05-04"]);
  });

  it("`verlaufZusammenfassung` : un code sans libellé garde son code, et le vide ne tombe pas", () => {
    expect(verlaufZusammenfassung([{ aktion: "lohn_freigegeben", akteur: "Bea" }])[0]._aktion)
      .toBe("lohn_freigegeben");
    expect(verlaufZusammenfassung([])).toEqual([]);
    expect(verlaufZusammenfassung(null)).toEqual([]);
    expect(verlaufZusammenfassung([null, undefined])).toEqual([]);
  });
});

// ---- Wortlaut 191 (11.09.2026, 22 h 45) : voir avant de télécharger ou d'envoyer ----
import { ausgabeFreigegeben, vorschauSchluessel, AUSGABE_SPERRE_TEXT } from "../logic.js";

describe("Wortlaut 191 · télécharger ou envoyer n'est permis qu'après avoir vu CETTE documentation", () => {
  const auswahl = { abteilungId: "kraftstoff", art: "monat", datum: "2026-09-15" };
  it("sans aperçu, rien ne sort", () => {
    expect(ausgabeFreigegeben(null, auswahl)).toBe(false);
    expect(ausgabeFreigegeben({ schluessel: vorschauSchluessel(auswahl) }, auswahl)).toBe(false);
  });
  it("l'aperçu du MÊME choix ouvre les deux sorties", () => {
    const vorschau = { schluessel: vorschauSchluessel(auswahl), dok: { titel: "x", bloecke: [] } };
    expect(ausgabeFreigegeben(vorschau, auswahl)).toBe(true);
  });
  it("changer l'Abteilung, la période ou la date referme les sorties", () => {
    const vorschau = { schluessel: vorschauSchluessel(auswahl), dok: { titel: "x", bloecke: [] } };
    expect(ausgabeFreigegeben(vorschau, { ...auswahl, abteilungId: "material" })).toBe(false);
    expect(ausgabeFreigegeben(vorschau, { ...auswahl, art: "tag" })).toBe(false);
    expect(ausgabeFreigegeben(vorschau, { ...auswahl, datum: "2026-09-16" })).toBe(false);
  });
  it("le motif de la porte fermée nomme le geste qui l'ouvre", () => {
    expect(AUSGABE_SPERRE_TEXT).toMatch(/Inhalt anzeigen/);
  });
});
