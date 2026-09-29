// ============================================================
//  BANC F4 · SECOND ÉTAGE (CHAÎNE) — LE PDF SE MESURE, PUIS SE RELIT.
//  29.09.2026, mission C1 (Wortlaut 219, F4 et charte 4B point 9).
//
//  LA CHAÎNE JOUÉE ICI, EN ENTIER ET SANS FAUX : un gabarit + un Dokument
//  entrent ; `messeDokumentPdf` rend un plan ; `baueDokumentPdf` trace ce
//  plan ; les octets sortent ; et `pdfjs-dist` les RELIT comme un navigateur
//  relirait un écran. Aucune assertion ne porte sur le code source : tout ce
//  qui est affirmé plus bas a été LU dans le fichier produit.
//
//  ============================================================
//  LE CHARGEMENT SE PAIE AVANT LA MONTRE (leçon du 24.09). jsPDF et
//  pdfjs-dist pèsent plusieurs secondes au premier `import()`. Facturés à
//  l'intérieur d'un `it`, ils mangeraient les 20 s du premier essai et le banc
//  sortirait « timed out » SANS UNE SEULE ASSERTION — un rouge qui ne parle
//  pas du code. L'arbre des modules se paie donc ici, au niveau du fichier.
// ============================================================
import { describe, it, expect } from "vitest";
import { neuesDokument, zustandSetzen, Z_GESENDET, ZU_ERGAENZEN_TEXT } from "../objekt.js";
import { messeDokumentPdf, baueDokumentPdf, dokumentPdfBytes, dokumentDateiName, normGabarit } from "../pdf.js";

await import("jspdf");
await import("jspdf-autotable");
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

/** Relit des octets de PDF comme la sonde de la maison le fait
 *  (`scripts/v10/schirm/proben/_rz-dok-gemeinsam.mjs#pdfLesen`) : même build
 *  « legacy », mêmes options. Un second lecteur divergerait au premier
 *  correctif. */
async function pdfLesen(bytes) {
  // Les cinq premiers octets, lus SANS interpréter quoi que ce soit — pour
  // prouver « %PDF ». `String.fromCharCode` plutôt que `Buffer` : le banc ne
  // réclame alors aucun global de Node, et la règle `no-undef` le voit ainsi.
  const kopf = String.fromCharCode(...Array.from(bytes.slice(0, 5)));
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true,
  }).promise;
  const seiten = [];
  for (let i = 1; i <= doc.numPages; i += 1) {
    const tc = await (await doc.getPage(i)).getTextContent();
    seiten.push(tc.items.map((it) => String(it.str || "")));
  }
  return {
    kopf, seitenZahl: doc.numPages, seiten,
    items: seiten.flat(),
    text: seiten.map((s) => s.join(" ")).join("\n").replace(/[ \t]+/g, " "),
  };
}

// ------------------------------------------------------------
//  LE GABARIT ET LE DOCUMENT SONT INVENTÉS, ET ILS LE DISENT.
//  Ce n'est PAS le gabarit D3 (`Josan_Baustellen_Checkliste_TEMPLATE_LEER.pdf`)
//  ni D5 ni D7 : ces pièces restent hors dépôt, et les copier ici ferait
//  croire que le banc mesure le document officiel. Il mesure le MOTEUR ; les
//  gabarits réels viendront des updates 3, 4 et 5, avec leurs propres recettes.
//  « P-Vorlage », « Musterfeld », « Anna Muster » : tout est fabriqué.
// ------------------------------------------------------------
const GABARIT = {
  id: "P-VORLAGE-F4",
  version: "V0.1 (erfunden)",
  titel: "P-Prüfbogen Musterfeld",
  untertitel: "Vorlage zur Verifikation",
  kopf: [
    { feld: "akte", label: "AKTE" },
    { feld: "auftraggeber", label: "AUFTRAGGEBER" },
    { feld: "baustelle", label: "BAUSTELLE" },
    { feld: "zeitraum", label: "Zeitraum" },
  ],
  abschnitte: [
    { art: "felder", titel: "A. Leistung", felder: [
      { feld: "leistung_soll", label: "SOLL laut Plan" },
      { feld: "leistung_ist", label: "IST bestätigt" },
    ] },
    { art: "kaesten", titel: "B. Prüfpunkte", zeilen: [
      { nr: "B.1.1", label: "Absperrung vollständig" },
      { nr: "B.1.2", label: "Unterweisung nachgewiesen" },
    ] },
    { art: "tabelle", titel: "Personal-Anlage", tabelle: "personal", spalten: [
      { feld: "name", label: "Name", gewicht: 3 },
      { feld: "funktion", label: "Funktion", gewicht: 2 },
      { feld: "stunden", label: "Stunden", gewicht: 1, ausrichtung: "right" },
    ] },
    { art: "tabelle", titel: "Material", tabelle: "material", spalten: [
      { feld: "artikel", label: "Artikel", gewicht: 3 },
      { feld: "menge", label: "Menge", gewicht: 1, ausrichtung: "right" },
    ] },
    { art: "hinweis", text: "Dieser Bogen ist eine Vorbereitung. Er ist kein Nachweis." },
  ],
  unterschriften: [
    { label: "Ort, Datum" },
    { label: "Bauleiter" },
    { label: "Auftraggeber" },
  ],
};

const personal = (n) => Array.from({ length: n }, (_, i) => ({
  name: `P-Mitarbeiter ${String(i + 1).padStart(2, "0")}`,
  funktion: i % 2 ? "SAKRA" : "BED",
  stunden: "8,00",
}));

const dokument = (extra = {}) => neuesDokument({
  id: "P-dok-pdf-1",
  vorlage: GABARIT.id, vorlageVersion: GABARIT.version,
  akte: "AKTE-2026-0042", baustelle: "28.09-04.10.26|0",
  zeitraum: { von: "2026-09-28", bis: "2026-10-04", woche: "40" },
  felder: {
    akte: { wert: "AKTE-2026-0042", schicht: "plan", herkunft: "Aktenregister" },
    auftraggeber: { wert: "P-Kunde Musterbahn", schicht: "plan", herkunft: "Stammdaten" },
    baustelle: { wert: "Baustelle Musterfeld", schicht: "plan", herkunft: "Wochenplan" },
    zeitraum: { wert: "28.09.2026 – 04.10.2026", schicht: "plan", herkunft: "Wochenplan" },
    leistung_soll: { wert: "130 m ATWS", schicht: "plan", herkunft: "Wochenplan" },
  },
  tabellen: { personal: personal(3) },   // « material » : JAMAIS alimenté (null)
  zuErgaenzen: [
    { feld: "leistung_ist", label: "IST bestätigt", pflicht: false, grund: "Durchführung noch offen" },
    { feld: "bauleiter", label: "Bauleiter", pflicht: true, grund: "kein Kontakt im Plan" },
  ],
  jetzt: "2026-09-29T08:00:00.000Z",
  erstelltVon: "Anna Muster",
  ...extra,
});

const ERSTELLT = "29.09.2026, 08:00";   // l'horodatage du TIRAGE, passé par le banc

// ------------------------------------------------------------
describe("F4 PDF ① · on MESURE avant d'écrire (la leçon du n°452)", () => {
  it("le plan dit la page et le y de chaque bloc, et ne trace rien", async () => {
    const plan = await messeDokumentPdf(GABARIT, dokument());
    expect(plan.seiten).toBeGreaterThanOrEqual(1);
    expect(plan.bloecke.length).toBeGreaterThan(10);
    for (const b of plan.bloecke) {
      expect(b.seite, "un bloc sans page").toBeGreaterThanOrEqual(1);
      expect(b.seite).toBeLessThanOrEqual(plan.seiten);
      expect(Number.isFinite(b.y), "un bloc sans y").toBe(true);
      expect(b.y, "un bloc posé sous le bandeau").toBeGreaterThanOrEqual(plan.obenY - 1);
    }
  });

  it("AUCUN DÉBORDEMENT sur le document ordinaire — et la mesure sait en voir un", async () => {
    const ok = await messeDokumentPdf(GABARIT, dokument());
    expect(ok.ueberlaeufe, `débordements : ${JSON.stringify(ok.ueberlaeufe)}`).toEqual([]);

    // Le témoin POSITIF : un mot insécable trop long DOIT être vu. Sans lui,
    // une liste vide ne prouverait rien (un compteur toujours à zéro est vert
    // sur tout).
    const trop = dokument({
      id: "P-dok-pdf-2",
      felder: { ...dokument().felder,
        baustelle: { wert: "Baustellenkontrollprotokollzusammenstellungsanlagenverzeichnis-2026-000042-Musterfeld",
          schicht: "plan", herkunft: "P-erfunden" } },
    });
    const gemessen = await messeDokumentPdf(GABARIT, trop);
    expect(gemessen.ueberlaeufe.length, "le témoin positif n'a pas été vu").toBeGreaterThan(0);
    expect(gemessen.ueberlaeufe[0].breite).toBeGreaterThan(gemessen.ueberlaeufe[0].maxBreite);
  });

  it("le tracé SUIT le plan : même nombre de pages, aucune position recalculée", async () => {
    const plan = await messeDokumentPdf(GABARIT, dokument());
    const { doc, plan: rendu } = await baueDokumentPdf(GABARIT, dokument(), { plan, erstelltAm: ERSTELLT });
    expect(rendu).toBe(plan);
    expect(doc.getNumberOfPages()).toBe(plan.seiten);
  });
});

// ------------------------------------------------------------
describe("F4 PDF ② · relu par pdfjs-dist : ce qui est écrit est ce qui devait l'être", () => {
  it("le fichier est un vrai PDF, et il porte les libellés du gabarit", async () => {
    const bytes = await dokumentPdfBytes(GABARIT, dokument(), { erstelltAm: ERSTELLT });
    const lu = await pdfLesen(bytes);
    expect(lu.kopf.slice(0, 4)).toBe("%PDF");
    // Les libellés du gabarit, mot pour mot.
    for (const mot of ["P-Prüfbogen Musterfeld", "AUFTRAGGEBER:", "A. Leistung",
      "SOLL laut Plan", "B. Prüfpunkte", "Absperrung vollständig", "Personal-Anlage",
      "Funktion", "Dieser Bogen ist eine Vorbereitung. Er ist kein Nachweis."]) {
      expect(lu.text, `le libellé « ${mot} » manque au PDF`).toContain(mot);
    }
    // Les valeurs connues, telles que la maison les tient.
    expect(lu.text).toContain("AKTE-2026-0042");
    expect(lu.text).toContain("130 m ATWS");
    expect(lu.text).toContain("P-Mitarbeiter 01");
    // La version du gabarit ET celle du document sont imprimées (update 4 :
    // « l'écran affiche quelle version il suit »).
    expect(lu.text).toContain("Vorlage V0.1 (erfunden)");
    expect(lu.text).toContain("Version 1");
  });

  it("L'INCONNU S'IMPRIME « zu ergänzen » — et jamais un OK, un zéro ou une date", async () => {
    const bytes = await dokumentPdfBytes(GABARIT, dokument(), { erstelltAm: ERSTELLT });
    const lu = await pdfLesen(bytes);
    // Le champ IST n'est pas connu : il porte le mot, pas une valeur.
    expect(lu.items, "« zu ergänzen » absent du PDF").toContain(ZU_ERGAENZEN_TEXT);
    // La table « material » n'a JAMAIS été alimentée (null) : elle le dit.
    const tabelleMaterial = lu.text.slice(lu.text.indexOf("Material"));
    expect(tabelleMaterial).toContain(ZU_ERGAENZEN_TEXT);
    // Et AUCUNE marque de validation fabriquée nulle part.
    expect(lu.text, "un « OK » fabriqué est sorti").not.toMatch(/\bOK\b/);
    expect(lu.text, "une croix de case cochée est sortie").not.toMatch(/[☑☒✔✗]/);
  });

  it("LES ZONES DE SIGNATURE SORTENT VIDES : le libellé est là, rien au-dessus", async () => {
    const bytes = await dokumentPdfBytes(GABARIT, dokument(), { erstelltAm: ERSTELLT });
    const lu = await pdfLesen(bytes);
    for (const label of ["Ort, Datum", "Bauleiter", "Auftraggeber"]) {
      expect(lu.text, `la zone « ${label} » manque`).toContain(label);
    }
    // Le nom de celui qui a PRÉPARÉ la pièce ne doit pas se retrouver posé
    // dans une zone de signature : préparer n'est pas signer.
    expect(lu.text, "le nom du préparateur est imprimé dans le document").not.toContain("Anna Muster");
    // ET LA ZONE ELLE-MÊME EST VIDE. La mesure porte sur ce qui se trouve
    // ENTRE deux libellés de signature, pas sur toute la fin du fichier :
    // l'horodatage du pied (« Seite 1 von 1 · 29.09.2026, 08:00 ») est la date
    // du TIRAGE, elle décrit le geste de la machine et doit rester. Un premier
    // jet de ce banc l'avait attrapée et criait « une date a été posée sous
    // Ort, Datum » là où rien n'était posé : une assertion trop large accuse
    // le code pour ce qu'il fait bien.
    const iOrt = lu.items.indexOf("Ort, Datum");
    const iBau = lu.items.indexOf("Bauleiter");
    expect(iOrt, "« Ort, Datum » introuvable").toBeGreaterThan(-1);
    expect(iBau, "« Bauleiter » ne suit pas « Ort, Datum »").toBeGreaterThan(iOrt);
    const dazwischen = lu.items.slice(iOrt + 1, iBau).join("").trim();
    expect(dazwischen, `la zone de signature porte « ${dazwischen} »`).toBe("");
  });

  it("LA LISTE « zu ergänzen » VOYAGE AVEC LA FEUILLE, avec son motif et son caractère obligatoire", async () => {
    const bytes = await dokumentPdfBytes(GABARIT, dokument(), { erstelltAm: ERSTELLT });
    const lu = await pdfLesen(bytes);
    expect(lu.text).toContain("Noch zu ergänzen");
    expect(lu.text).toContain("Pflicht · Bauleiter");
    expect(lu.text).toContain("kein Kontakt im Plan");
    expect(lu.text).toContain("Durchführung noch offen");
  });
});

// ------------------------------------------------------------
describe("F4 PDF ③ · la pagination : l'en-tête et le pied sur CHAQUE page", () => {
  it("vingt salariés font plusieurs pages, chacune numérotée et coiffée", async () => {
    // Le cas de la recette de l'update 5, transposé au moteur : « Vingt
    // salariés sur trois jours : lignes et pages ajoutées, en-tête répété ».
    const gros = dokument({ id: "P-dok-pdf-3", tabellen: { personal: personal(60) } });
    const plan = await messeDokumentPdf(GABARIT, gros);
    expect(plan.seiten, "soixante lignes tiennent sur une page ?").toBeGreaterThan(1);
    expect(plan.ueberlaeufe).toEqual([]);

    const bytes = await dokumentPdfBytes(GABARIT, gros, { erstelltAm: ERSTELLT });
    const lu = await pdfLesen(bytes);
    expect(lu.seitenZahl).toBe(plan.seiten);
    for (let i = 1; i <= lu.seitenZahl; i += 1) {
      const page = lu.seiten[i - 1].join(" ");
      expect(page, `page ${i} sans bandeau`).toContain("P-Prüfbogen Musterfeld");
      expect(page, `page ${i} sans numéro`).toContain(`Seite ${i} von ${lu.seitenZahl}`);
      expect(page, `page ${i} sans horodatage`).toContain(ERSTELLT);
    }
    // L'en-tête du tableau SUIT ses lignes sur la page suivante.
    const repete = plan.bloecke.filter((b) => b.art === "tabelleKopf" && b.wiederholt);
    expect(repete.length, "l'en-tête du tableau ne suit pas ses lignes").toBeGreaterThan(0);
    // …et le dernier salarié est bien sorti : aucune ligne coupée au nombre
    // de lignes imprimées (update 3 : « sans coupe au nombre de lignes »).
    expect(lu.text).toContain("P-Mitarbeiter 60");
  });
});

// ------------------------------------------------------------
describe("F4 PDF ④ · le nom du fichier, et les refus du moteur", () => {
  it("le nom dit le gabarit, le dossier et la version", () => {
    expect(dokumentDateiName(GABARIT, dokument())).toBe("Josan_P-VORLAGE-F4_AKTE-2026-0042_v1.pdf");
  });

  it("le nom suit la VERSION — deux versions ne se recouvrent pas sur un disque", () => {
    const v2 = { ...dokument(), version: 2 };
    expect(dokumentDateiName(GABARIT, v2)).toContain("_v2.pdf");
  });

  it("un gabarit vide est REFUSÉ plutôt que rendu en feuille blanche", async () => {
    await expect(messeDokumentPdf(null, dokument())).rejects.toThrow();
    await expect(messeDokumentPdf({ id: "x" }, dokument())).rejects.toThrow();
    await expect(messeDokumentPdf(GABARIT, null)).rejects.toThrow();
    expect(normGabarit(null)).toBeNull();
    // `null` n'est pas `[]` ici non plus : un gabarit sans sections le dit.
    expect(normGabarit({ id: "x", titel: "t" }).abschnitte).toBeNull();
  });

  it("un document déjà envoyé s'imprime encore — la pièce doit rester lisible", async () => {
    const gesendet = zustandSetzen(
      neuesDokument({ id: "P-dok-pdf-4", vorlage: GABARIT.id, felder: dokument().felder, jetzt: "2026-09-29T08:00:00.000Z" }),
      Z_GESENDET, { jetzt: "2026-09-29T09:00:00.000Z" }).dokument;
    const lu = await pdfLesen(await dokumentPdfBytes(GABARIT, gesendet, { erstelltAm: ERSTELLT }));
    expect(lu.kopf.slice(0, 4)).toBe("%PDF");
    expect(lu.text).toContain("P-Prüfbogen Musterfeld");
  });
});
