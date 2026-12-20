// ============================================================
//  BUGS-947 · L08 — les LOW de `dokumentation`.
//
//  S110-4 l'heure suivait l'appareil · S110-5 « Korrekturen » portait des
//  gestes ordinaires · S111-7 l'ADAC n'avait pas de seuil · S111-8 un
//  protocole sans `ts` ne comptait pas · S112-2 l'ouverture debordait du
//  livre · S112-4 un todo sans date entrait partout · S112-5 une seconde
//  transaction disparaissait · S112-7 un seuil regle a zero etait ignore ·
//  S114-5 le plafond coupait sans le dire · S115-1 « ouvert au debut » se
//  mesurait avec le statut d aujourd hui · S115-3 l appartenance lisait un
//  seul des deux champs d echeance · S115-8 le mois n etait jamais borne ·
//  S117-1 l inventaire d une documentation s appelait « Baustellen-Postfach »
//  · S117-3 le commentaire disait « positif » · S117-5 deux manques
//  differents disaient la meme phrase · S117-8 deux archivages, un seul try ·
//  S118-2 l inventaire s ecrivait sous un nom nu · S118-4 lire-fondre-ecrire
//  sans file.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { koerperAb } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { periodeSpanne, postfachVerzeichnis, berlinZeit, berlinTagVon } from "../../../modules/dokumentation/logic.js";
import { schwellen, SCHWELLEN_STANDARD } from "../../../modules/dokumentation/regeln.js";
import { schwelle, istKorrektur, zeitVon } from "../../../modules/dokumentation/buecher/_gemeinsam.js";
import { fahrzeugakte } from "../../../modules/dokumentation/buecher/fuhrpark.js";
import { fuehrungsbuch } from "../../../modules/dokumentation/buecher/koordination.js";
import { tankbuch } from "../../../modules/dokumentation/buecher/kraftstoff.js";
import { personalbuch } from "../../../modules/dokumentation/buecher/verwaltung.js";
import { belegungsbuch } from "../../../modules/dokumentation/buecher/unterkunft.js";
import { dokumentationRepository } from "../../../modules/dokumentation/repository.js";
import { setDemo, MEM, sGet } from "../../../lib/storage.js";

const REPO = readFileSync("src/modules/dokumentation/repository.js", "utf8");
const SCHIRM = readFileSync("src/modules/dokumentation/components/DokumentationBereich.jsx", "utf8");
const BUCH = readFileSync("src/modules/dokumentation/buch.js", "utf8");

const monat = (d) => periodeSpanne({ art: "monat", datum: d });
const leeren = () => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; };

// ------------------------------------------------------------
//  S110-4 — L'HEURE DE LA MAISON
// ------------------------------------------------------------
describe("S110-4 — l'heure est celle de Berlin, nommee", () => {
  it("22:30 UTC en octobre est 00:30 du lendemain a Berlin", () => {
    expect(berlinZeit("2026-10-16T22:30:00.000Z")).toBe("00:30");
    expect(berlinTagVon("2026-10-16T22:30:00.000Z")).toBe("2026-10-17");
  });

  it("l'heure d'hiver se deplace toute seule (Intl, pas un decalage ecrit)", () => {
    expect(berlinZeit("2026-01-15T23:10:00.000Z")).toBe("00:10");
    expect(berlinTagVon("2026-01-15T23:10:00.000Z")).toBe("2026-01-16");
  });

  it("minuit se dit 00:00, jamais 24:00", () => {
    expect(berlinZeit("2026-06-14T22:00:00.000Z")).toBe("00:00");
  });

  it("une valeur vide reste vide", () => {
    for (const v of ["", null, undefined, "pas une date"]) expect(berlinZeit(v)).toBe("");
  });

  it("les trois formateurs du module passent par le MEME", () => {
    expect(zeitVon("2026-10-16T22:30:00.000Z")).toBe("00:30");
    expect(BUCH).toContain("berlinZeit(datenstand)");
    expect(BUCH).toContain("berlinTagVon(datenstand)");
    // L'ancien formateur local a disparu du fichier.
    expect(BUCH).not.toContain("d.getHours()");
  });
});

// ------------------------------------------------------------
//  S110-5 — « KORREKTUREN UND RUECKNAHMEN »
// ------------------------------------------------------------
describe("S110-5 — ce qui reecrit le passe, et ce qui ne le fait pas", () => {
  it("OUVRIR quelque chose n'est pas une correction", () => {
    for (const a of ["app_geoeffnet", "dossier_geoeffnet", "dossier_kette_geoeffnet",
      "buero_monat_geoeffnet", "medizinisch_geoeffnet", "geoeffnet"]) {
      expect(istKorrektur(a)).toBe(false);
    }
  });

  it("les REouvertures restent des corrections", () => {
    for (const a of ["anfrage_wieder_geoeffnet", "belegung_wieder_geoeffnet",
      "wiedereroeffnet", "wieder_geoeffnet", "lohn_monat_wieder_geoeffnet"]) {
      expect(istKorrektur(a)).toBe(true);
    }
  });

  it("deux retraits ordinaires sont nommement exclus", () => {
    expect(istKorrektur("baustelle_name_entfernt")).toBe(false);
    expect(istKorrektur("distanzen_entfernt")).toBe(false);
  });

  it("les vrais retraits et reprises restent dedans", () => {
    for (const a of ["ln_entfernt", "schicht_entfernt", "aus_schicht_entfernt",
      "mitarbeiter_entfernt", "tag_entfernt", "foto_geloescht", "werksreset",
      "storniert", "widerrufen", "korrektur_gesetzt", "zurueckgenommen"]) {
      expect(istKorrektur(a)).toBe(true);
    }
  });
});

// ------------------------------------------------------------
//  S112-7 / S117-3 — LE SEUIL REGLE A ZERO
// ------------------------------------------------------------
describe("S112-7 / S117-3 — zero est un reglage", () => {
  it("le magasin des seuils garde un zero regle", () => {
    expect(schwellen({ lnTage: 0 }).lnTage).toBe(0);
    expect(schwellen({ lnTage: -1 }).lnTage).toBe(7);
  });

  it("les livres l'honorent desormais", () => {
    expect(schwelle(0, 7)).toBe(0);
    expect(schwelle(3, 7)).toBe(3);
    expect(schwelle("", 7)).toBe(7);
    expect(schwelle(null, 7)).toBe(7);
    expect(schwelle(undefined, 7)).toBe(7);
    expect(schwelle("abc", 7)).toBe(7);
    expect(schwelle("5", 7)).toBe(5);
  });

  it("le lecteur des livres s'accorde avec l'AUTORITE du magasin", () => {
    // 16.10.2026, relecture du lot — `regeln.js#schwellen` est l'autorite :
    // elle ne garde un reglage que s'il est fini ET >= 0. Mon lecteur laissait
    // passer un negatif (l'ancien `Number(x) || 7` aussi : faute heritee, pas
    // regression). Un seuil negatif n'est pas un reglage — `tageZwischen > -5`
    // est vrai tout le temps, donc l'Auffaelligkeit se leverait chaque jour,
    // sur chaque objet. Les deux portes doivent dire la MEME chose.
    const std = SCHWELLEN_STANDARD.lnTage;
    for (const v of [0, "0", 3, "5", -5, -0.1, 1.5, true, false, [], {}, "abc", NaN, "7.5"]) {
      expect(schwelle(v, std), `valeur ${JSON.stringify(v)}`).toBe(schwellen({ lnTage: v }).lnTage);
    }
    // Les deux cas que l'autorite coerce en 0 (`""` et `null`) n'atteignent
    // jamais un livre : `regelnSpeichern` SUPPRIME la clef avant d'ecrire. Le
    // livre retombe donc sur le standard, ce qui est la lecture sure — et le
    // piege de `schwellen` est signale a router dans RAPPORT-L08.md.
    expect(schwelle("", std)).toBe(std);
    expect(schwelle(null, std)).toBe(std);
    expect(schwelle(undefined, std)).toBe(std);
  });

  it("plus une seule lecture de seuil ne passe par le || en JavaScript", () => {
    let paieAusgeschlossen = 0;
    for (const f of ["einsatzleitung", "fahrgemeinschaft", "fuhrpark", "koordination",
      "kraftstoff", "ln", "lohn", "material", "projekte", "statistik", "unterkunft", "verwaltung"]) {
      if (/lohn/i.test(f)) { paieAusgeschlossen++; continue; }   // n°66 (C3 NP-1220) : le livre de paie n'est jamais ouvert (exclu par le nom, compté)
      const src = readFileSync(`src/modules/dokumentation/buecher/${f}.js`, "utf8");
      expect(src).not.toMatch(/Number\(schwellen\.\w+\) \|\|/);
    }
    expect(paieAusgeschlossen, "livres de paie exclus par le nom (limite déclarée, n°66)").toBe(1);
  });
});

// ------------------------------------------------------------
//  S111-7 / S111-8 / S112-2 — LA FAHRZEUGAKTE
// ------------------------------------------------------------
describe("S111-7 / S111-8 / S112-2 — le parc", () => {
  const spanne = monat("2026-10");
  const JETZT = new Date(2026, 9, 16, 12, 0, 0);
  const welt = (over = {}) => ({
    fuhrpark: {
      fahrzeuge: [{ id: "f1", kennzeichen: "M-AA 1", typ: "Bus", status: "aktiv", adacBis: "2026-10-20" },
        { id: "f2", kennzeichen: "M-BB 2", typ: "Bus", status: "aktiv" }],
      zuordnungen: [{ fahrzeugId: "f1", von: "2026-10-01", bis: "", mitarbeiterId: "m1", name: "H. Muster" },
        { fahrzeugId: "f2", von: "2026-10-01", bis: "", mitarbeiterId: "m2", name: "A. Muster" },
        { fahrzeugId: "f-weg", von: "2026-10-01", bis: "", mitarbeiterId: "m3", name: "W. Muster" }],
      protokolle: [], ereignisse: [], kfzKosten: [], dokumente: [], fahrzeugAnfragen: [],
      ...over,
    },
    verlauf: [],
  });

  it("l'ADAC se mesure a SON seuil, pas a celui du TUEV (S111-7)", () => {
    // adacBis au 20.10, stichtag au 16.10 : quatre jours.
    const mit0 = fahrzeugakte(welt(), { spanne, schwellen: { tuevTage: 30, adacTage: 0 }, jetzt: JETZT });
    expect(mit0.buch.auffaelligkeiten.some((a) => a.regel === "ADAC fällig")).toBe(false);
    const mit30 = fahrzeugakte(welt(), { spanne, schwellen: { tuevTage: 30 }, jetzt: JETZT });
    const f = mit30.buch.auffaelligkeiten.find((a) => a.regel === "ADAC fällig");
    expect(f).toBeTruthy();
    expect(f.text).toContain("Schwelle 30");
  });

  it("un protocole de remise qui n'a que `datum` compte (S111-8)", () => {
    const sans = fahrzeugakte(welt(), { spanne, jetzt: JETZT });
    expect(sans.buch.auffaelligkeiten.some((a) => a.regel === "Zuordnung ohne Übergabeprotokoll")).toBe(true);
    const mit = fahrzeugakte(welt({
      protokolle: [{ id: "p1", fahrzeugId: "f1", art: "uebernahme", datum: "2026-10-02", maName: "H. Muster" },
        { id: "p2", fahrzeugId: "f2", art: "uebernahme", datum: "2026-10-02", maName: "A. Muster" }],
    }), { spanne, jetzt: JETZT });
    expect(mit.buch.auffaelligkeiten.some((a) => a.regel === "Zuordnung ohne Übergabeprotokoll")).toBe(false);
  });

  it("l'ouverture ne compte que les vehicules MONTRES (S112-2)", () => {
    const tout = fahrzeugakte(welt(), { spanne, jetzt: JETZT });
    const zug = tout.buch.eroeffnung.find((p) => p.posten === "Fahrzeuge zugeordnet");
    // f1 et f2 sont montres ; `f-weg` ne designe aucun vehicule du parc.
    expect(zug.ende).toBe(2);
    // Sous un Fokus sur UNE plaque, le compte suit la page.
    const fokus = fahrzeugakte(welt(), { spanne, fokus: "M-AA 1", jetzt: JETZT });
    expect(fokus.buch.objekte.length).toBe(1);
    expect(fokus.buch.eroeffnung.find((p) => p.posten === "Fahrzeuge zugeordnet").ende).toBe(1);
  });
});

// ------------------------------------------------------------
//  S112-4 — UN TODO SANS DATE
// ------------------------------------------------------------
describe("S112-4 — un todo sans date n'appartient a aucune periode", () => {
  const bauen = (todos, datum) => fuehrungsbuch(
    { koordination: { todos, ziele: [], berichte: [] }, verlauf: [] },
    { spanne: monat(datum), jetzt: new Date(2026, 9, 16, 12, 0, 0) });

  it("il n'entre plus dans tous les livres", () => {
    const todos = [{ id: "t1", titel: "Ohne Datum", status: "offen" }];
    for (const d of ["2026-10", "2026-09", "2025-01"]) {
      const r = bauen(todos, d);
      const titres = JSON.stringify(r.buch.objekte || []);
      expect(titres).not.toContain("Ohne Datum");
    }
  });

  it("un todo DATE et encore ouvert est toujours porte", () => {
    const r = bauen([{ id: "t2", titel: "Mit Datum", status: "offen", ts: "2026-09-10T08:00:00.000Z" }], "2026-10");
    expect(JSON.stringify(r.buch.objekte || [])).toContain("Mit Datum");
  });
});

// ------------------------------------------------------------
//  S112-5 — DEUX VERSEMENTS SUR UNE MEME ANFRAGE
// ------------------------------------------------------------
describe("S112-5 — le second versement ne disparait plus en silence", () => {
  const bauen = (transaktionen) => tankbuch({
    fuelreq: {
      anfragen: [{ id: "a1", maId: "m1", name: "H. Muster", status: "angenommen", betrag: 50, ts: "2026-10-02T08:00:00.000Z" }],
      transaktionen, belege: [], belegverluste: [], lohnabzuege: [], rueckzahlungen: [], bewegungen: [],
    },
    verlauf: [],
  }, { spanne: monat("2026-10"), jetzt: new Date(2026, 9, 16, 12, 0, 0) });

  it("un seul versement : rien de neuf", () => {
    const r = bauen([{ id: "t1", anfrageId: "a1", betrag: 50, gesendetAm: "2026-10-03T08:00:00.000Z" }]);
    expect(r.buch.auffaelligkeiten.some((a) => a.regel === "Mehrere Auszahlungen zu einer Anfrage")).toBe(false);
  });

  it("deux versements : le livre porte le dernier et NOMME l'autre", () => {
    const r = bauen([
      { id: "t1", anfrageId: "a1", betrag: 50, gesendetAm: "2026-10-03T08:00:00.000Z" },
      { id: "t2", anfrageId: "a1", betrag: 30, gesendetAm: "2026-10-05T08:00:00.000Z" },
    ]);
    const a = r.buch.auffaelligkeiten.find((x) => x.regel === "Mehrere Auszahlungen zu einer Anfrage");
    expect(a).toBeTruthy();
    expect(a.text).toContain("2 Auszahlungen");
    expect(a.text).toContain("30,00");   // le versement laisse de cote est chiffre
  });
});

// ------------------------------------------------------------
//  S115-1 / S115-3 — LE PERSONALBUCH
// ------------------------------------------------------------
describe("S115-1 / S115-3 — le livre du personnel", () => {
  const JETZT = new Date(2026, 9, 16, 12, 0, 0);
  const bauen = ({ sonstige = [], art = "monat", ...over } = {}) => personalbuch({
    verwaltung: { maDokumente: [], schulungen: [], dokumentTypen: [], ...over },
    antraege: [], sonstige, mitarbeiter: [{ id: "m1", name: "H. Muster" }], verlauf: [],
  }, { spanne: periodeSpanne({ art, datum: art === "tag" ? "2026-10-16" : "2026-10" }), jetzt: JETZT });

  it("une demande decidee PENDANT la periode etait bien ouverte au debut (S115-1)", () => {
    const r = bauen({ sonstige: [{ id: "s1", name: "H. Muster", typ: "Urlaub", status: "genehmigt",
      createdAt: "2026-09-20T08:00:00.000Z", entschiedenAm: "2026-10-05T08:00:00.000Z" }] });
    const p = r.buch.eroeffnung.find((x) => x.posten === "Anträge ohne Entscheidung");
    expect(p.anfang).toBe(1);   // avant : 0 — son statut d'aujourd'hui est « genehmigt »
    expect(p.ende).toBe(0);     // decidee le 05.10, donc fermee a la fin du mois
  });

  it("une demande SANS DATE n'etait pas ouverte au debut (S115-1)", () => {
    const r = bauen({ sonstige: [{ id: "s2", name: "H. Muster", typ: "Urlaub", status: "beantragt" }] });
    const p = r.buch.eroeffnung.find((x) => x.posten === "Anträge ohne Entscheidung");
    expect(p.anfang).toBe(0);   // avant : 1, parce que "" < "2026-10-01"
    expect(p.ende).toBe(0);
  });

  it("une demande ouverte et datee compte aux deux bouts (temoin)", () => {
    const r = bauen({ sonstige: [{ id: "s3", name: "H. Muster", typ: "Urlaub", status: "beantragt",
      createdAt: "2026-09-20T08:00:00.000Z" }] });
    const p = r.buch.eroeffnung.find((x) => x.posten === "Anträge ohne Entscheidung");
    expect(p.anfang).toBe(1);
    expect(p.ende).toBe(1);
  });

  it("une piece qui n'a que `gueltigBis` fait entrer son porteur (S115-3)", () => {
    // Le livre du JOUR (ou de la semaine) : le livre du mois ajoute d'office
    // tout l'effectif actif, il ne pourrait donc rien mesurer ici.
    const dok = { id: "d1", maId: "m1", name: "H. Muster", typId: "t1", gueltigBis: "2026-10-30" };
    const r = bauen({ art: "tag", dokumentTypen: [{ id: "t1", name: "Aufenthaltstitel" }], maDokumente: [dok] });
    // Echeance dans 14 jours, seuil dokumentTage = 30 : le porteur entre.
    expect(JSON.stringify(r.buch.objekte || [])).toContain("H. Muster");
    // Et les deux lectures du livre s'accordent : a venir, pas deja echu.
    expect(r.buch.eroeffnung.find((x) => x.posten === "Dokumente abgelaufen").ende).toBe(0);
  });

  it("une piece dont l'echeance est LOIN ne fait entrer personne (temoin)", () => {
    const dok = { id: "d2", maId: "m1", name: "H. Muster", typId: "t1", gueltigBis: "2027-12-31" };
    const r = bauen({ art: "tag", dokumentTypen: [{ id: "t1", name: "Aufenthaltstitel" }], maDokumente: [dok] });
    expect(JSON.stringify(r.buch.objekte || [])).not.toContain("H. Muster");
  });
});

// ------------------------------------------------------------
//  S114-5 — LE PLAFOND QUI SE NOMME
// ------------------------------------------------------------
describe("S114-5 — un compte tronque s'annonce", () => {
  const bauen = (von, bis) => belegungsbuch(
    { unterkunft: { unterkuenfte: [{ id: "u1", name: "Haus Muster", plaetze: 4, adresse: "Musterstadt" }] },
      zuordnungen: [], vertraege: [], zahlungen: [], verlauf: [] },
    { spanne: { art: "jahr", von, bis, schluessel: von.slice(0, 4), label: von.slice(0, 4) },
      jetzt: new Date(2026, 9, 16, 12, 0, 0) });

  it("une annee ordinaire ne dit rien", () => {
    const r = bauen("2026-01-01", "2026-12-31");
    expect(r.buch.hinweise.join(" ")).not.toContain("länger als");
  });

  it("une periode de plus de onze ans dit que le compte est coupe", () => {
    // Avant : le balayage s'arretait a 400 jours EN SILENCE.
    const r = bauen("2000-01-01", "2026-12-31");
    const h = r.buch.hinweise.join(" ");
    expect(h).toContain("länger als 4000 Tage");
    expect(h).toContain("gezählt");
  });

  it("une periode de deux ans n'est plus tronquee du tout (ancien plafond 400)", () => {
    const r = bauen("2025-01-01", "2026-12-31");
    expect(r.buch.hinweise.join(" ")).not.toContain("länger als");
  });
});

// ------------------------------------------------------------
//  S115-8 — LE MOIS BORNE
// ------------------------------------------------------------
describe("S115-8 — un mois hors 1..12 n'est pas un mois", () => {
  const J = new Date(2026, 9, 16);
  it("« 2026-13 » retombe sur le mois d'aujourd'hui", () => {
    const s = periodeSpanne({ art: "monat", datum: "2026-13" }, J);
    expect(s.von).toBe("2026-10-01");
    expect(s.bis).toBe("2026-10-31");
    expect(s.schluessel).toBe("2026-10");
  });
  it("« 2026-00 » aussi", () => {
    expect(periodeSpanne({ art: "monat", datum: "2026-00" }, J).schluessel).toBe("2026-10");
  });
  it("les douze vrais mois passent inchanges", () => {
    for (let m = 1; m <= 12; m++) {
      const d = `2026-${String(m).padStart(2, "0")}`;
      expect(periodeSpanne({ art: "monat", datum: d }, J).schluessel).toBe(d);
    }
  });
});

// ------------------------------------------------------------
//  S117-1 — L'INVENTAIRE D'UNE DOCUMENTATION
// ------------------------------------------------------------
describe("S117-1 — le troisieme appelant a son nom", () => {
  it("art « dokumentation » ne s'appelle plus « Baustellen-Postfach »", () => {
    const d = postfachVerzeichnis({ art: "dokumentation", titel: "Einsatzleitung Oktober", stuecke: [] });
    expect(d.titel).toBe("Inhaltsverzeichnis der Dokumentation");
    expect(d.dateiname.startsWith("Josan_Dokumentation_")).toBe(true);
  });
  it("les deux postfaecher gardent les leurs", () => {
    expect(postfachVerzeichnis({ art: "fahrzeug", titel: "M-AA 1" }).titel).toBe("Fahrzeugpostfach");
    expect(postfachVerzeichnis({ art: "baustelle", titel: "Musterstadt" }).titel).toBe("Baustellen-Postfach");
    expect(postfachVerzeichnis({ art: "fahrzeug", titel: "M-AA 1" }).dateiname.startsWith("Josan_Postfach_Fahrzeug_")).toBe(true);
  });
});

// ------------------------------------------------------------
//  S117-8 / S118-2 / S118-4 / S117-5 — LES PORTES ET L'ECRAN
// ------------------------------------------------------------
describe("S117-8 / S118-2 / S118-4 / S117-5", () => {
  beforeEach(leeren);

  it("les deux archivages ont chacun leur try et leur motif (S117-8)", () => {
    expect(REPO).toContain('console.warn("[dokumentation] Archiv Kunde"');
    expect(REPO).toContain("r.archivKundeFehler = String((e && e.message) || e)");
    // Le second n'est plus DANS le try du premier.
    const i = REPO.indexOf("if (r.varianten && r.varianten.kunde) {");
    const j = REPO.indexOf('} catch (e) { console.warn("[dokumentation] Archiv", e); r.archivFehler');
    expect(j).toBeGreaterThan(0);
    expect(i).toBeGreaterThan(j);
  });

  it("l'inventaire du ZIP passe par archivName avec `gesehen` (S118-2)", () => {
    expect(REPO).toContain('dateien[archivName("Inhaltsverzeichnis.pdf", 0, gesehen)]');
    expect(REPO).not.toContain('dateien["000_Inhaltsverzeichnis.pdf"] = await pdfBytes(verzeichnis)');
  });

  it("le reglage des seuils lit et ecrit DANS la file (S118-4)", () => {
    expect(REPO).toContain("await sSeriell(DOKU_REGELN_KEY, async () => {");
    const i = REPO.indexOf("await sSeriell(DOKU_REGELN_KEY");
    const bloc = koerperAb(REPO, i);
    expect(bloc).toContain("await sGet(DOKU_REGELN_KEY, null)");
    expect(bloc).toContain("await sSet(DOKU_REGELN_KEY");
  });

  it("le reglage des seuils fonctionne toujours, et fond sur le relu (S118-4)", async () => {
    const r1 = await dokumentationRepository.regelnSpeichern({ schwellen: { lnTage: 3 }, drole: "master", akteur: "A" });
    expect(r1.schwellen.lnTage).toBe(3);
    const r2 = await dokumentationRepository.regelnSpeichern({ schwellen: { problemTage: 0 }, drole: "master", akteur: "B" });
    // Le second reglage n'a pas efface le premier...
    expect(r2.roh.lnTage).toBe(3);
    // ... et le zero est garde (S112-7 / S117-3).
    expect(r2.schwellen.problemTage).toBe(0);
    const magasin = await sGet("state:dokumentation_regeln", null);
    expect(magasin.schwellen).toEqual({ lnTage: 3, problemTage: 0 });
  });

  it("deux reglages simultanes ne se perdent plus (S118-4)", async () => {
    const [a, b] = await Promise.all([
      dokumentationRepository.regelnSpeichern({ schwellen: { lnTage: 1 }, drole: "master", akteur: "A" }),
      dokumentationRepository.regelnSpeichern({ schwellen: { tuevTage: 2 }, drole: "chefin", akteur: "B" }),
    ]);
    expect(a).toBeTruthy();
    expect(b).toBeTruthy();
    const magasin = await sGet("state:dokumentation_regeln", null);
    // Avant : l'un des deux manquait.
    expect(magasin.schwellen.lnTage).toBe(1);
    expect(magasin.schwellen.tuevTage).toBe(2);
  });

  it("l'ecran distingue le depot ECHOUE du fichier DISPARU (S117-5)", () => {
    expect(SCHIRM).toContain('e.dateiFehler ? tt("Speichern fehlgeschlagen") : tt("Datei nicht mehr im Speicher")');
  });
});
