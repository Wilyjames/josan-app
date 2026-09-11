// ============================================================
//  DOKUMENTATION · L'ASSEMBLAGE, AU BANC (ordre de Wilfrid, 11.09.2026).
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
    expect(unentziehbar("dokumentation").sort()).toEqual(["chefin", "master", "teamleiter"]);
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
describe("③ Einsatzleitung — nur „Abgerechnet als“", () => {
  const EINS = [
    { id: "a", ab: "Marek Nowak", gm: "Daniel Hebinger", baustelle: "KL Hbf" },
    { id: "b", ab: "", gm: "Teddy Noumsi", baustelle: "KL Hbf" },
    { id: "c", ab: "Osman Yilmaz", gm: "", baustelle: "Mainz" },
    { id: "d", ab: "   ", gm: "Mesut Akbas", baustelle: "Mainz" },
  ];

  it("seules les Schichten qui portent un „abgerechnet als“ entrent", () => {
    const r = einsatzZeilen(EINS);
    expect(r.zeilen.map((z) => z.id)).toEqual(["a", "c"]);
    expect(r.gesamt).toBe(4);
    expect(r.ohneAbrechnung).toBe(2);
  });

  it("le nom retenu est celui de „abgerechnet als“, JAMAIS celui de „gemeldet“", () => {
    const r = einsatzZeilen(EINS);
    expect(r.zeilen[0].name).toBe("Marek Nowak");
    // Daniel Hebinger est le « gemeldet » de la même Schicht : il ne doit
    // apparaître dans AUCUNE cellule que le document rend.
    const dok = dokumentBauen({
      abteilung: EL, spanne: periodeSpanne({ art: "tag", datum: "2026-09-11" }),
      verlauf: [],
      abschnitte: [{ titel: "Schichten", objekte: r.zeilen,
        spalten: [["Abgerechnet als", "name"], ["Baustelle", "baustelle"]] }],
    });
    expect(JSON.stringify(dok)).not.toContain("Daniel Hebinger");
    expect(JSON.stringify(dok)).toContain("Marek Nowak");
  });

  it("ce qui est écarté est COMPTÉ — un filtre muet serait un mensonge", () => {
    expect(einsatzZeilen(EINS).ohneAbrechnung).toBe(2);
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
      { gm: "Daniel Hebinger", ab: "Marek Nowak" },   // remplacé
      { gm: "Teddy Noumsi", ab: "" },                 // seulement gemeldet
      { gm: "Osman Yilmaz", ab: "Osman Yilmaz" },     // gemeldet ET abgerechnet
    ]);
    expect(r.zeilen.map((z) => z.name)).toEqual(["Marek Nowak", "Osman Yilmaz"]);
    // Osman N'EST PAS masqué : il compte, puisqu'il est abgerechnet.
    expect(r.nurGemeldet.sort()).toEqual(["Daniel Hebinger", "Teddy Noumsi"]);
    expect(r.ohneAbrechnung).toBe(1);
  });

  it("la ligne ne transporte plus `gm` : ce que l'ordre exclut ne voyage pas", () => {
    const r = einsatzZeilen([{ gm: "Daniel Hebinger", ab: "Marek Nowak", baustelle: "KL Hbf" }]);
    expect(JSON.stringify(r.zeilen)).not.toContain("Daniel Hebinger");
    expect(r.zeilen[0].baustelle, "le reste de la Schicht doit rester intact").toBe("KL Hbf");
  });

  it("`namenMaskieren` remplace le nom sans jamais construire de RegExp", () => {
    expect(namenMaskieren("Daniel Hebinger → Marek Nowak", ["Daniel Hebinger"]))
      .toBe(`${MASKE_TEXT} → Marek Nowak`);
    // un nom à ponctuation ne fait pas tomber la fonction (le piège de la RegExp)
    expect(namenMaskieren("A. Groß (Vertretung)", ["A. Groß (Vertretung)"])).toBe(MASKE_TEXT);
    expect(namenMaskieren("rien à voir", ["Daniel Hebinger"])).toBe("rien à voir");
    expect(namenMaskieren("", ["Daniel"])).toBe("");
  });

  it("le document couvre le nom dans Vorher/Nachher/Grund/Bezug/Details — jamais l'acteur", () => {
    const dok = dokumentBauen({
      abteilung: EL, spanne: periodeSpanne({ art: "tag", datum: "2026-09-11" }),
      maskieren: ["Daniel Hebinger"],
      verlauf: [{ ts: "2026-09-11T08:00:00.000Z", aktion: "schicht_zugewiesen",
        akteur: "Nina Kessler", rolle: "Einsatzleitung",
        vorher: "Daniel Hebinger", nachher: "Marek Nowak",
        grund: "Daniel Hebinger krank", ref: { name: "Daniel Hebinger" },
        details: { ersetzt: "Daniel Hebinger" } }],
    });
    const texte = JSON.stringify(dok);
    expect(texte, "le gemeldet ne doit apparaître NULLE PART dans la pièce")
      .not.toContain("Daniel Hebinger");
    expect(texte, "l'acteur du geste reste lisible : sans lui, plus de « qui a fait quoi »")
      .toContain("Nina Kessler");
    expect(texte).toContain("Marek Nowak");
    // …et la pièce DIT qu'elle a couvert un nom, avec sa règle et son compte.
    expect(texte).toContain("Anordnung vom 11.09.2026");
    expect(texte).toContain("1 Name(n)");
  });

  it("sans `maskieren`, rien n'est couvert — la règle n'est pas contagieuse", () => {
    const dok = dokumentBauen({
      abteilung: abteilungVon("material"), spanne: periodeSpanne({ art: "tag", datum: "2026-09-11" }),
      verlauf: [{ ts: "2026-09-11T08:00:00.000Z", aktion: "ausgabe_gebucht",
        akteur: "Silke Braun", nachher: "Daniel Hebinger" }],
    });
    expect(JSON.stringify(dok)).toContain("Daniel Hebinger");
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
