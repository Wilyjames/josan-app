// ============================================================
//  BUGS-947 · L08 — les LOW de `dateien` et `datencenter`.
//
//  S100-8 la boite de suppression ne comptait que le registre · S101-2 zero
//  envoye devenait le nombre de coches · S101-7 la rotation et la confiance
//  OCR mentaient · S102-3 le resultat restait sous le choix suivant · S102-6
//  trois ecritures refusees en silence · S102-7 la corbeille gardait son menu
//  · S102-8 la boite de Pruefung lisait la liste de la recherche · S103-8 une
//  piece accusait quelqu'un qui n'existe plus · S104-2 le badge comptait ce
//  qu'il ne montrait pas · S104-3 « rafraichir » relisait deux magasins sur
//  trois · S104-5/6 « aujourd'hui » figeait dans le memo · S105-4 la couche
//  texte deja lue etait jetee · S105-5 zero page passait pour un succes.
//
//  Ce qui se mesure par le COMPORTEMENT l'est ; ce qui ne vit que dans le
//  balisage d'un ecran (cet depot n'a ni jsdom ni testing-library) est lu
//  dans la source, comme les bancs de la maison le font.
// ============================================================
import { describe, it, expect } from "vitest";
import { koerperAb, bisMarke } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import { readFileSync } from "node:fs";
import { qualitaet } from "../../../modules/dateien/qualitaet.js";
import { betragAus } from "../../../modules/dateien/components/BaustellenPostfach.jsx";
import { zeilenOhneDoppel, textAusDatei } from "../../../modules/datencenter/textExtraktion.js";
import { personenDeckungsLage, fensterVon } from "../../../modules/datencenter/deckungLage.js";
import { textIndexNeu } from "../../../lib/dokument/textIndex.js";

const lies = (p) => readFileSync(p, "utf8");
const POSTFACH = lies("src/modules/dateien/components/BaustellenPostfach.jsx");
const ANSICHT = lies("src/modules/dateien/components/DokumentAnsicht.jsx");
const DC_VIEW = lies("src/modules/datencenter/components/DatencenterView.jsx");
const PAKET = lies("src/modules/datencenter/components/DatencenterNachweisPaket.jsx");
const HOOKS = lies("src/modules/datencenter/hooks.js");
const LESUNG = lies("src/modules/datencenter/lesungHook.js");

// ------------------------------------------------------------
//  S101-7 — LA MESURE QUI MENTAIT
// ------------------------------------------------------------
describe("S101-7 — rotation et confiance OCR", () => {
  it("une page a 360 degres est DROITE, pas de travers", () => {
    const r = qualitaet({ drehung: 360 });
    expect(r.maengel.map((m) => m.art)).not.toContain("gedreht");
    const r2 = qualitaet({ drehung: -360 });
    expect(r2.maengel.map((m) => m.art)).not.toContain("gedreht");
  });

  it("l'ecart au droit le plus court decide : 350 droit, 90 et 270 de travers", () => {
    expect(qualitaet({ drehung: 350 }).maengel.map((m) => m.art)).not.toContain("gedreht");
    expect(qualitaet({ drehung: 90 }).maengel.map((m) => m.art)).toContain("gedreht");
    expect(qualitaet({ drehung: 270 }).maengel.map((m) => m.art)).toContain("gedreht");
    expect(qualitaet({ drehung: 180 }).maengel.map((m) => m.art)).toContain("gedreht");
  });

  it("la rotation annoncee est l'ecart, pas le nombre brut", () => {
    const m = qualitaet({ drehung: 270 }).maengel.find((x) => x.art === "gedreht");
    expect(m.text).toContain("90");
  });

  it("une confiance OCR VIDE n'est pas une confiance de 0 %", () => {
    const r = qualitaet({ ocrSicherheit: "" });
    expect(r.maengel.map((m) => m.art)).not.toContain("ocr_unsicher");
    // ... et elle ne compte pas non plus pour une mesure faite.
    expect(r.geprueft).toBe(false);
    expect(r.stufe).toBe("ungeprueft");
  });

  it("une confiance OCR vraiment basse est toujours rapportee", () => {
    const r = qualitaet({ ocrSicherheit: 0.3 });
    expect(r.maengel.map((m) => m.art)).toContain("ocr_unsicher");
    expect(r.geprueft).toBe(true);
  });

  it("une rotation VIDE n'est pas une mesure", () => {
    expect(qualitaet({ drehung: "" }).geprueft).toBe(false);
    expect(qualitaet({ drehung: 0 }).geprueft).toBe(true);
  });
});

// ------------------------------------------------------------
//  S105-4 / S105-5 — L'INDEX DE TEXTE
// ------------------------------------------------------------
describe("S105-4 / S105-5 — ce que l'index garde", () => {
  const datei = { data: "data:application/pdf;base64,AA==", type: "application/pdf", sha256: "abc" };

  it("un PDF sans aucune page ne passe pas pour un texte lu (S105-5)", async () => {
    const index = textIndexNeu();
    const r = await textAusDatei("d1", { datei, index, pdf: async () => [], ocr: async () => "x", jetzt: "2026-10-16T08:00:00Z" });
    const e = r.dateien ? r.dateien.d1 : r;
    expect(e.text).toBe(null);
    expect(e.grund).toBe("pdf_ohne_seiten");
    expect(e.methode).not.toBe("pdf_text");
  });

  it("un PDF mixte garde sa couche texte quand l'OCR ne rend rien (S105-4)", async () => {
    const index = textIndexNeu();
    const r = await textAusDatei("d2", { datei, index, jetzt: "2026-10-16T08:00:00Z",
      pdf: async () => ["Rechnung 4711", ""], ocr: async () => null });
    const e = r.dateien ? r.dateien.d2 : r;
    expect(e.text).toContain("Rechnung 4711");   // avant : null
    // `textSetzen` (lib/dokument/textIndex.js — perimetre L05) reserve
    // `grund` au cas « aucun texte » et l'efface des qu'un texte est rendu :
    // le manque ne peut donc PAS voyager dans l'entree. La methode
    // `pdf_text` sur un document qui compte des pages vides le dit a sa
    // place, et le fichier le nomme a la console.
    expect(e.grund).toBe(null);
    expect(e.methode).toBe("pdf_text");
    expect(e.seiten).toBe(2);
  });

  it("sans couche texte du tout, l'OCR muet reste un echec nomme", async () => {
    const index = textIndexNeu();
    const r = await textAusDatei("d3", { datei, index, jetzt: "2026-10-16T08:00:00Z",
      pdf: async () => ["", ""], ocr: async () => null });
    const e = r.dateien ? r.dateien.d3 : r;
    expect(e.text).toBe(null);
    expect(e.grund).toBe("ocr_ohne_ergebnis");
  });

  it("le texte d'un PDF mixte ne porte pas deux fois les pages lisibles (S105-4)", async () => {
    const index = textIndexNeu();
    const r = await textAusDatei("d4", { datei, index, jetzt: "2026-10-16T08:00:00Z",
      pdf: async () => ["Rechnung 4711", ""],
      ocr: async () => "Rechnung 4711\nGescannte Seite" });
    const e = r.dateien ? r.dateien.d4 : r;
    expect(e.text.split("Rechnung 4711").length - 1).toBe(1);
    expect(e.text).toContain("Gescannte Seite");
  });

  it("zeilenOhneDoppel garde la premiere occurrence et l'ordre", () => {
    expect(zeilenOhneDoppel("a\nb", "b\nc")).toBe("a\nb\nc");
    expect(zeilenOhneDoppel("", "c")).toBe("c");
    expect(zeilenOhneDoppel("a\n\n\nb")).toBe("a\nb");
    expect(zeilenOhneDoppel(null, undefined)).toBe("");
  });
});

// ------------------------------------------------------------
//  S103-8 — ON N'ACCUSE PAS QUELQU'UN QUI N'EXISTE PLUS
// ------------------------------------------------------------
describe("S103-8 — une vacation dont le maId n'est plus a l'effectif", () => {
  // Fixtures reprises du banc voisin S104-1 : UNE Baustelle, UNE vacation de
  // nuit par jour, et un type de document exige pour la fonction « 325 BÜP ».
  const MONTAG = "2026-10-12T00:00:00.000Z";
  const leerTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
  const leerPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
  const weeks = (maId) => {
    const b = { addr: "", rechnr: "", titles: Array(7).fill("Musterstadt"),
      days: Array(7).fill(null).map(() => ({ ...leerTag(), uhrzeit: "22:00 - 06:00", kunde: "Musterkunde" })), pers: [], mat: [] };
    const p = leerPers();
    for (let d = 0; d < 7; d++) p.perDay[d] = { funktion: "325 BÜP", gemeldet: "H. Muster", abgerechnet: "", auto: "x", maId, abMaId: "" };
    b.pers.push(p);
    return [{ tag: "12.10-18.10.26", monday: MONTAG, blocks: [b] }];
  };
  const MITARBEITER = [{ id: "m-h", name: "H. Muster" }];
  const TYPEN = [{ id: "t-med", name: "Muster-Untersuchung", voraussetzungFuerFunktionen: ["325 BÜP"] }];
  const bauen = (maId) => personenDeckungsLage({
    verwaltung: { dokumentTypen: TYPEN, maDokumente: [] }, mitarbeiter: MITARBEITER, weeks: weeks(maId),
    stammdaten: { mitarbeiter: MITARBEITER, dokumentRegel: "nur_abgelaufen" },
    jetzt: new Date("2026-10-12T08:00:00") });

  it("un homme bien a l'effectif ouvre toujours son cas (temoin)", () => {
    const l = bauen("m-h");
    expect(l.faelle).not.toBe(null);
    expect(l.faelle.length).toBeGreaterThan(0);
    expect(l.faelle.every((f) => f.maId === "m-h")).toBe(true);
    expect(l.stand.ohnePerson).toBe(0);
  });

  it("un identifiant que l'effectif ne porte plus n'accuse personne", () => {
    const l = bauen("m-parti");
    // Avant : un cas « Muster-Untersuchung fehlt » au nom de `m-parti`,
    // impossible a regler puisqu'il n'y a personne a qui demander.
    expect(l.faelle).toEqual([]);
    // Et la piece ne disparait pas du recit : elle est COMPTEE.
    expect(l.stand.ohnePerson).toBe(7);
  });

  it("sans identifiant du tout, le nom exact de l'effectif decide (inchange)", () => {
    const l = bauen("");
    expect(l.faelle.length).toBeGreaterThan(0);
    expect(l.faelle.every((f) => f.maId === "m-h")).toBe(true);
  });
});

// ------------------------------------------------------------
//  S104-5 — « AUJOURD'HUI » SUIT LE JOUR DE BERLIN
// ------------------------------------------------------------
describe("S104-5 / S104-6 — le jour ne fige plus dans le memo", () => {
  it("le hook nomme Europe/Berlin au lieu du fuseau du navigateur", () => {
    expect(LESUNG).toContain('import { berlinTag } from "../../lib/dates.js"');
    expect(LESUNG).toContain("berlinTag(new Date())");
    // Le jour fait partie des dependances du memo : il ne fige plus.
    expect(LESUNG).toContain("jetzt: jetztTag");
    expect(LESUNG).toContain("register, zeiger, jetztTag]");
    // Le jour n'est plus pris dans l'appel : la ligne de l'ancien code a
    // disparu (le bloc de commentaire, lui, la CITE — c'est voulu).
    expect(LESUNG).not.toContain("zeiger: zeiger || [], jetzt: new Date()");
  });

  it("la chute de la lage est nommee, pas avalee", () => {
    expect(LESUNG).toContain('console.warn("[datencenter] Deckungslage"');
    expect(LESUNG).not.toContain("} catch { return null; }");
  });

  it("midi du jour de Berlin tombe sur CE jour-la pour fensterVon", () => {
    // La technique du hook : `new Date(j, m-1, t, 12)`. Le moteur relit le
    // jour par getFullYear/getMonth/getDate, donc il retrouve exactement ce
    // jour — quel que soit le fuseau du lecteur.
    const f = fensterVon(new Date(2026, 9, 16, 12, 0, 0), 30);
    expect(f.vonIso).toBe("2026-10-16");
    expect(f.tage).toBe(30);
  });
});

// ------------------------------------------------------------
//  S104-2 / S104-3 — LE HOOK DU CENTRE
// ------------------------------------------------------------
describe("S104-2 / S104-3 — le badge et le rafraichissement", () => {
  it("le compte de la corbeille passe par le MEME filtre que la liste (S104-2)", () => {
    expect(HOOKS).toContain("const imPapierkorb = useMemo(\n    () => (nurMeine ? nurMeineKategorien : nurSichtbareKategorien)(");
    expect(HOOKS).toContain("{ papierkorb: true }), drole).length");
    // La lecture brute ne nourrit plus ce nombre.
    expect(HOOKS).not.toContain("wendeOverlayAn(roh, einst.dokumente || {}, { papierkorb: true }).length");
  });

  it("« rafraichir » relit AUSSI la couche de suivi (S104-3)", () => {
    expect(HOOKS).toContain("refresh: () => { einstQ.refetch(); quellenQ.refetch(); statusQ.refetch(); }");
    expect(HOOKS).toContain("laedt: einstQ.isLoading || quellenQ.isLoading || statusQ.isLoading");
  });
});

// ------------------------------------------------------------
//  S102-3 / S102-6 / S102-7 / S102-8 — LES ECRANS DU CENTRE
// ------------------------------------------------------------
describe("S102-x — ce que les ecrans du centre disent", () => {
  //  14.11.2026 (t40, d8cc63590a BA06-B4) : un 4e champ, la case « alle Wochen dieser
  //  Baustelle », change les Kästen visés (ziele) : le paquet déjà prêt ne vaut plus,
  //  il s'efface comme pour kasten, von et bis.
  it("les quatre champs du paquet effacent le resultat precedent (S102-3, BA06-B4)", () => {
    expect(PAKET.split("setPaket(null)").length - 1).toBe(4);
    for (const anker of ["kasten", "von", "bis", "ganze-baustelle"]) {
      const i = PAKET.indexOf(`datencenter.nachweis-paket.${anker}`);
      expect(i).toBeGreaterThan(0);
      expect(PAKET.slice(Math.max(0, i - 220), i)).toContain("setPaket(null)");
    }
  });

  it("les trois ecritures de la couche document passent par la porte qui DIT (S102-6)", () => {
    expect(DC_VIEW).toContain("const schichtSetzen = async (id, patch) => {");
    expect(DC_VIEW).toContain('toast && toast(`${tt("Speichern fehlgeschlagen")} — ${tt("Keine Berechtigung")}`, "warn");');
    expect(DC_VIEW.split("await schichtSetzen(").length - 1).toBe(3);
    // Plus un seul appel nu a la porte depuis un geste d'ecran.
    expect(DC_VIEW).not.toContain("await dz.dokumentSetzen(d.id,");
    expect(DC_VIEW).not.toContain("await dz.dokumentSetzen(bearbeiten.id,");
  });

  it("le refus garde la boite d'edition ouverte (S102-6)", () => {
    const i = DC_VIEW.indexOf("const bearbeitenSpeichern");
    const corps = koerperAb(DC_VIEW, i);
    expect(corps.indexOf("await schichtSetzen(")).toBeLessThan(corps.indexOf("setBearbeiten(null)"));
  });

  it("la corbeille ne change plus le Stand d'une piece retiree (S102-7)", () => {
    const i = DC_VIEW.indexOf('data-anker={"datencenter.stand." + d.id}');
    expect(i).toBeGreaterThan(0);
    // R3.3 : le Papierkorb désactive TOUJOURS ; s'y ajoute le droit « dateien »
    // (un profil qui ne l'a pas ne pose aucun Stand).
    expect(bisMarke(DC_VIEW, i, "/>")).toMatch(/disabled=\{!!dz\.papierkorb(?: \|\| !darfDateien)?\}/);
  });

  it("la boite de Pruefung lit la liste du DROIT, pas celle de la recherche (S102-8)", () => {
    expect(DC_VIEW).toContain("dok={dz.meine.find((x) => x.id === pruefen.id) || pruefen}");
    expect(DC_VIEW).not.toContain("dok={dz.sichtbar.find((x) => x.id === pruefen.id)");
  });
});

// ------------------------------------------------------------
//  S100-8 / S101-2 — LES DEUX ECRANS DE `dateien`
// ------------------------------------------------------------
describe("S100-8 / S101-2 — ce que les ecrans de dateien annoncent", () => {
  it("la boite de suppression nomme AUSSI les recettes saisies a la main (S100-8)", () => {
    expect(POSTFACH).toContain("const manuellSumme = manuelleRechnungen.reduce(");
    const i = POSTFACH.indexOf("Rechnungs-Zuordnung dieser Baustelle wirklich entfernen?");
    const boite = POSTFACH.slice(Math.max(0, i - 600), i + 600);
    expect(boite).toContain("manuellSumme > 0");
    expect(boite).toContain('tt("manuell erfasst")');
    // Elles ne sont PAS additionnees : `aufheben` ne les touche pas.
    expect(POSTFACH).not.toContain("summe + manuellSumme");
  });

  it("zero envoye est un nombre, pas une absence (S101-2)", () => {
    expect(ANSICHT).toContain('const anzahl = r && typeof r.gesendet === "number" ? r.gesendet : gewaehlt.length;');
    expect(ANSICHT).not.toContain("const anzahl = (r && r.gesendet) || gewaehlt.length;");
  });

  it("le lecteur de montant allemand tient toujours (S100-6, non-regression)", () => {
    expect(betragAus("1.234,56")).toBe(1234.56);
    expect(betragAus("")).toBe(null);
    expect(Number.isNaN(betragAus("12 34"))).toBe(true);
  });
});
