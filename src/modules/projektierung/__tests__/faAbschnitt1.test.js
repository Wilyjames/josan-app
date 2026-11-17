// ============================================================
//  17.11.2026 · PROJEKTIERUNG · L'ABSCHNITT 1 « AUF- UND ABBAU FESTE ABSPERRUNG » (banc)
//
//  Le propriétaire, devant quatre paires de plans de la maison (le plan
//  d'origine et le plan « Auf- und Abbau Feste Absperrung » qui en découle) :
//  « pour les FA le système doit pouvoir faire le Abschnitt 1 du SiPla ».
//
//    ① ce que le plan d'origine donne à l'Abschnitt 1, règle par règle ;
//    ② la saisie : elle l'emporte, se retire, reste par voie, bornée ;
//    ③ le dossier : un champ libre de plus, qui ne rouvre pas un dossier remis ;
//    ④ le PDF et le texte du presse-papiers ;
//    ⑤ la clé `projektierung:fa_abschnitt1`, éteinte par défaut, et l'écran.
//  Tout est inventé : « Banc GmbH », « Bf Musterstadt », « Planerin Banc ».
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as pdfLib from "pdf-lib";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { DOSSIER_ANGABEN_FREI, ZUSTAND, optionSetzen } from "../dossier.js";
import { FA1_ABBAU_TAGE, FA1_ARBEITEN, FA1_FELDER, FA1_TEXT_MAX, datumPlusTage, faAbschnitt1, faAbschnitt1Setzen, faAbschnitt1Text, faGleise, gleisKurz, istFaAufAbbau } from "../faAbschnitt1.js";
import { faAbschnitt1Pdf } from "../faAbschnitt1Pdf.js";
import { SCHALTER_FA_ABSCHNITT1, faAbschnitt1An } from "../schalter.js";
import { FUNKTIONEN, FUNKTION_SATZ } from "../ergebnis.js";
import FaAbschnitt1 from "../components/FaAbschnitt1.jsx";
import { PLANER, ZEIT, agl, ngl, rechnen } from "./szenarienFixture.js";

const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
afterEach(() => _readFromFuerBank(null));

const KOPF = { nummer: "XX1-26-00001", betra: null, inKraft: { datum: "19.10.2026", uhrzeit: "00:00" }, ausserKraft: { datum: "12.12.2026", uhrzeit: "23:59" } };
const A1 = [
  { arbeiten: "Montagearbeiten", ort: "bahnhof", nebenDemGleis: false, betriebsstelle: "XMS / Bf Musterstadt", gleis: "Gleis '302' von Signal 'P2' bis Signal 'N2'", kmVon: null, kmBis: null },
  { arbeiten: "Kabelarbeiten", ort: "bahnhof", nebenDemGleis: false, betriebsstelle: "XMS / Bf Musterstadt", gleis: "Gleis 302", kmVon: 72.043, kmBis: 71.44 },
];
/** Le plan d'origine : voie de travail fermée, une voisine fermée, une voisine avec Feste Absperrung. */
function fall({ gleise, kopf = KOPF, abschnitte1 = A1, unternehmen = "Banc GmbH, Musterweg 1, 12345 Musterstadt," } = {}) {
  const r = rechnen({ gleise: gleise || [
    agl({ name: "XMS / Bf Musterstadt, Gleis 302", km: [71.44, 72.043] }),
    ngl({ nr: 1, name: "XMS / Bf Musterstadt, Gleis 303", km: [71.44, 72.043], massnahme: 1, v: 0 }),
    ngl({ nr: 2, name: "XMS / Bf Musterstadt, Gleis 101", km: [71.44, 72.043], massnahme: 2, v: 60 }),
  ] });
  const modell = { ...r.modell, kopf: { ...r.modell.kopf, ...kopf }, abschnitte1, sicherungsunternehmen: unternehmen };
  return { ...r, modell };
}
const werte = (a1) => Object.fromEntries(a1.felder.map((f) => [f.id, f.wert]));
const herkunft = (a1) => Object.fromEntries(a1.felder.map((f) => [f.id, f.herkunft]));

describe("① ce que le plan d'origine donne à l'Abschnitt 1", () => {
  it("sans Feste Absperrung au plan : rien à préparer", () => {
    const f = fall({ gleise: [agl({ name: "Gleis 302" }), ngl({ name: "Gleis 101", massnahme: 5, v: 110 })] });
    expect(f.plan.festeAbsperrungen).toHaveLength(0);
    expect(faAbschnitt1(f.modell, f.plan)).toMatchObject({ noetig: false, felder: [], gleise: [] });
    expect(faAbschnitt1(null, null).noetig).toBe(false);
  });

  it("les valeurs des feuilles de la maison : lieu, voie et km du plan, la voie de la FA au tableau, le renvoi en 1.7", () => {
    const f = fall();
    expect(faGleise(f.modell, f.plan)).toEqual([{ gleis: "ngl2", name: "XMS / Bf Musterstadt, Gleis 101", kurz: "Gleis 101" }]);
    const a1 = faAbschnitt1(f.modell, f.plan);
    expect(a1).toMatchObject({ noetig: true, gleis: "ngl2", nummer: "XX1-26-00001", offen: [], geaendert: 0 });
    expect(a1.felder.map((x) => x.id)).toEqual(FA1_FELDER.map((x) => x.id));
    expect(werte(a1)).toMatchObject({
      inKraft: "19.10.2026 um 00:00 Uhr", ausserKraft: "12.12.2026 um 23:59 Uhr", betra: "",
      unternehmen: "Banc GmbH, Musterweg 1, 12345 Musterstadt", email: "",
      arbeiten: "Auf- und Abbau Feste Absperrung",
      ort: "Bahnhof", nebenDemGleis: "Nein", betriebsstelle: "XMS / Bf Musterstadt",
      gleis: "Gleis '302' von Signal 'P2' bis Signal 'N2'", kmVon: "71,440", kmBis: "72,043",
      artArbeitsstelle: "feste Arbeitsstelle",
      dauer: "19.10.2026 / 00:00 Uhr - 17.12.2026 / 23:59 Uhr",
      breiteLinksGleis: "Entfällt", breiteLinksM: "0,00", arbeitsgleis: "Gleis 101", breiteRechtsGleis: "Gleis 302", breiteRechtsM: "2,50",
      raeumzeit: "gesperrt", ausdehnung: "Nein",
      mitWarnanlage: "nicht zutreffend", ohneWarnanlage: "nicht zutreffend", entfaltung: "nicht zutreffend", seitenlaeufer: "nicht zutreffend",
      weitere: "XX1-26-00001",
      absperrposten: "Nein", weitereUnternehmen: "nicht zutreffend", nachunternehmen: "Keine eingesetzten Nachunternehmen / Gewerke",
      sperrpausen: "nicht zutreffend", atwsKetten: "Nein", anlagen: "Skizze zu 1.3 und 1.6, Lageplan",
    });
    expect(FA1_ARBEITEN).toBe("Auf- und Abbau Feste Absperrung");
    expect(FA1_ABBAU_TAGE).toBe(5);
  });

  it("chaque ligne dit d'où vient sa valeur : lue au plan, formule de la maison, ou à saisir", () => {
    const f = fall();
    const h = herkunft(faAbschnitt1(f.modell, f.plan, {}, { akteurName: "Planerin Banc" }));
    for (const id of ["inKraft", "ausserKraft", "unternehmen", "ort", "betriebsstelle", "gleis", "kmVon", "kmBis", "arbeitsgleis", "breiteRechtsGleis", "weitere"]) expect(h[id], id).toBe("sipla");
    for (const id of ["arbeiten", "artArbeitsstelle", "dauer", "beschaeftigte", "breiteRechtsM", "zugang", "absperrposten", "atwsKetten", "anlagen"]) expect(h[id], id).toBe("vorgabe");
    for (const id of ["betra", "email", "telefon"]) expect(h[id], id).toBe("eingabe");
    expect(h.name).toBe("konto");
    expect(herkunft(faAbschnitt1(f.modell, f.plan)).name).toBe("eingabe");
    expect(werte(faAbschnitt1(f.modell, f.plan, {}, { akteurName: "Planerin Banc" })).name).toBe("Planerin Banc");
  });

  it("le plan incomplet : les km viennent de la voie de travail, une date manquante laisse la durée à saisir — jamais inventée", () => {
    const f = fall({ abschnitte1: [{ arbeiten: "Arbeiten", ort: "freie_strecke", strecke: "9999", gleis: null, kmVon: null, kmBis: null }], kopf: { ...KOPF, ausserKraft: null }, unternehmen: null });
    const a1 = faAbschnitt1(f.modell, f.plan);
    const w = werte(a1);
    expect(w).toMatchObject({ ort: "Freie Strecke", betriebsstelle: "9999", gleis: "Gleis 302", kmVon: "71,440", kmBis: "72,043", dauer: "", ausserKraft: "", unternehmen: "Josan GmbH" });
    expect(a1.offen).toEqual(["ausserKraft", "dauer"]);
    expect(herkunft(a1).unternehmen).toBe("vorgabe");
  });

  it("les aides : la voie en court, la date décalée (fin de mois, fin d'année), le plan « Auf- und Abbau » reconnu", () => {
    expect(gleisKurz("XMS / Bf Musterstadt, Gleis 22G101")).toBe("Gleis 22G101");
    expect(gleisKurz("5910-1 XMS / Bf Musterstadt Gleis 22G302 von Asig 22P2 bis Asig 22N2")).toBe("Gleis 22G302");
    expect(gleisKurz("Gleis 22 G302")).toBe("Gleis 22 G302");
    expect(gleisKurz("Strecke 9999")).toBe("Strecke 9999");
    expect(datumPlusTage("12.12.2026", 5)).toBe("17.12.2026");
    expect(datumPlusTage("28.02.2027", 5)).toBe("05.03.2027");
    expect(datumPlusTage("29.12.2026", 5)).toBe("03.01.2027");
    expect(datumPlusTage("irgendwann", 5)).toBe("irgendwann");
    expect(istFaAufAbbau({ abschnitte1: [{ arbeiten: "Auf- und Abbau Feste Absperrung" }] })).toBe(true);
    expect(istFaAufAbbau({ abschnitte1: [{ arbeiten: "Auf-/Abbau feste Absperrung" }] })).toBe(true);
    expect(istFaAufAbbau({ abschnitte1: A1 })).toBe(false);
    expect(istFaAufAbbau(null)).toBe(false);
  });
});

describe("② la saisie", () => {
  it("une valeur saisie l'emporte et se voit ; rendre la valeur proposée retire la saisie", () => {
    const f = fall();
    const vor = faAbschnitt1(f.modell, f.plan);
    const feld = vor.felder.find((x) => x.id === "beschaeftigte");
    const r = faAbschnitt1Setzen({}, "ngl2", "beschaeftigte", " 3 ", feld.vorschlag);
    expect(r.eingaben).toEqual({ ngl2: { beschaeftigte: "3" } });
    const nach = faAbschnitt1(f.modell, f.plan, r.eingaben);
    expect(werte(nach).beschaeftigte).toBe("3");
    expect(herkunft(nach).beschaeftigte).toBe("eigen");
    expect(nach.geaendert).toBe(1);
    expect(faAbschnitt1Setzen(r.eingaben, "ngl2", "beschaeftigte", "6", feld.vorschlag).eingaben).toBeNull();
  });

  it("une ligne vidée exprès reste vide et compte comme manquante ; un champ libre vide ne manque pas", () => {
    const f = fall();
    const r = faAbschnitt1Setzen({}, "ngl2", "dauer", "", "19.10.2026 / 00:00 Uhr - 17.12.2026 / 23:59 Uhr");
    expect(r.eingaben).toEqual({ ngl2: { dauer: "" } });
    const a1 = faAbschnitt1(f.modell, f.plan, r.eingaben);
    expect(a1.offen).toEqual(["dauer"]);
    expect(a1.offen).not.toContain("betra");
  });

  it("refus : un champ inconnu, pas de voie, un texte trop long", () => {
    expect(faAbschnitt1Setzen({}, "ngl2", "irgendwas", "x", "")).toEqual({ fehler: "feld_unbekannt" });
    expect(faAbschnitt1Setzen({}, "", "dauer", "x", "")).toEqual({ fehler: "feld_unbekannt" });
    expect(faAbschnitt1Setzen({}, "ngl2", "zugang", "x".repeat(FA1_TEXT_MAX + 1), "")).toEqual({ fehler: "wert_zu_gross" });
    expect(faAbschnitt1Setzen({}, "ngl2", "zugang", "x".repeat(FA1_TEXT_MAX), "").eingaben.ngl2.zugang).toHaveLength(FA1_TEXT_MAX);
  });

  it("deux Feste Absperrungen : un Abschnitt 1 par voie, chacune garde ses saisies", () => {
    const f = fall({ gleise: [
      agl({ name: "Gleis 302", km: [71.44, 72.043] }),
      ngl({ nr: 1, name: "Gleis 303", km: [71.44, 72.043], massnahme: 2, v: 60 }),
      ngl({ nr: 2, name: "Gleis 101", km: [71.44, 72.043], massnahme: 2, v: 60 }),
    ] });
    expect(faGleise(f.modell, f.plan).map((g) => g.gleis)).toEqual(["ngl1", "ngl2"]);
    const e = faAbschnitt1Setzen({}, "ngl2", "beschaeftigte", "4", "6").eingaben;
    expect(werte(faAbschnitt1(f.modell, f.plan, e)).arbeitsgleis).toBe("Gleis 303");
    expect(werte(faAbschnitt1(f.modell, f.plan, e)).beschaeftigte).toBe("6");
    const zwei = faAbschnitt1(f.modell, f.plan, e, { gleis: "ngl2" });
    expect(werte(zwei)).toMatchObject({ arbeitsgleis: "Gleis 101", beschaeftigte: "4" });
    expect(faAbschnitt1(f.modell, f.plan, e, { gleis: "ngl9" }).gleis).toBe("ngl1");
  });
});

describe("③ le dossier garde les saisies sans se rouvrir", () => {
  it("« faAbschnitt1 » est un champ libre du dossier ; l'écrire ne rouvre pas un dossier remis", () => {
    expect(DOSSIER_ANGABEN_FREI).toContain("faAbschnitt1");
    const f = fall();
    const eingaben = { ngl2: { beschaeftigte: "3" } };
    const entwurf = optionSetzen(f.dossier, { feld: "faAbschnitt1", wert: eingaben, akteur: PLANER, zeit: ZEIT });
    expect(entwurf.dossier.optionen.faAbschnitt1).toEqual(eingaben);
    expect(entwurf.dossier.spur.at(-1)).toMatchObject({ aktion: "option_gesetzt", feld: "faAbschnitt1", gesetzt: true });
    expect(JSON.stringify(entwurf.dossier.spur.at(-1))).not.toContain("beschaeftigte");
    const remis = { ...f.dossier, zustand: ZUSTAND.ZUR_PRUEFUNG };
    const nach = optionSetzen(remis, { feld: "faAbschnitt1", wert: eingaben, akteur: PLANER, zeit: ZEIT });
    expect(nach.dossier.zustand).toBe(ZUSTAND.ZUR_PRUEFUNG);
    expect(optionSetzen(nach.dossier, { feld: "faAbschnitt1", wert: undefined, akteur: PLANER, zeit: ZEIT }).dossier.optionen).not.toHaveProperty("faAbschnitt1");
    expect(optionSetzen(f.dossier, { feld: "faAbschnitt1", wert: "x", akteur: PLANER, zeit: ZEIT })).toEqual({ fehler: "wert_ungueltig" });
  });
});

describe("④ le PDF et le presse-papiers", () => {
  it("le texte suit l'ordre du formulaire, groupe par groupe ; une ligne vide porte un tiret", () => {
    const f = fall();
    const t = faAbschnitt1Text(faAbschnitt1(f.modell, f.plan));
    const zeilen = t.split("\n");
    expect(zeilen[0]).toBe("Abschnitt 1 · Auf- und Abbau Feste Absperrung · zum Sicherungsplan XX1-26-00001");
    expect(zeilen).toContain("1.2 Art der Arbeiten");
    expect(zeilen).toContain("Art der Arbeiten: Auf- und Abbau Feste Absperrung");
    expect(zeilen).toContain("zu Betra Nr.: —");
    expect(t.indexOf("1.3 Lage")).toBeLessThan(t.indexOf("1.4 Dauer"));
    expect(t.indexOf("1.10 Mindestdauer")).toBeLessThan(t.indexOf("1.11 Ausschaltung"));
    expect(faAbschnitt1Text({ noetig: false })).toBe("");
  });

  it("le PDF : un vrai PDF lisible, avec le renvoi au plan d'origine, les valeurs et les cases", async () => {
    const f = fall();
    const a1 = faAbschnitt1(f.modell, f.plan, { ngl2: { betra: "F 000000 26" } }, { akteurName: "Planerin Banc" });
    const r = await faAbschnitt1Pdf(pdfLib, a1, { firma: "Banc GmbH", erstellt: "17.11.2026" });
    expect(r.seiten).toBeGreaterThanOrEqual(1);
    expect(new TextDecoder().decode(r.bytes.slice(0, 5))).toBe("%PDF-");
    const doc = await pdfjs.getDocument({ data: new Uint8Array(r.bytes), useSystemFonts: true }).promise;
    expect(doc.numPages).toBe(r.seiten);
    let text = "";
    for (let i = 1; i <= doc.numPages; i += 1) text += ` ${(await (await doc.getPage(i)).getTextContent()).items.map((x) => x.str).join(" ")}`;
    for (const stueck of ["Abschnitt 1 zum Sicherungsplan", "Auf- und Abbau Feste Absperrung", "gehört zum Sicherungsplan XX1-26-00001", "F 000000 26", "Gleis 101", "71,440", "17.12.2026", "Planerin Banc", "Banc GmbH", "1.11 Ausschaltung von ATWS-Ketten", `Seite 1 von ${r.seiten}`]) expect(text, stueck).toContain(stueck);
  });
});

describe("⑤ la clé et l'écran", () => {
  it("éteinte par défaut ; allumée seulement avec le module", () => {
    expect(SCHALTER_FA_ABSCHNITT1).toBe("projektierung:fa_abschnitt1");
    expect(faAbschnitt1An()).toBe(false);
    _readFromFuerBank({ [SCHALTER_FA_ABSCHNITT1]: "an" });
    expect(faAbschnitt1An()).toBe(false);
    _readFromFuerBank({ "projektierung:modul": "an", [SCHALTER_FA_ABSCHNITT1]: "an" });
    expect(faAbschnitt1An()).toBe(true);
  });

  it("la fonction est au répertoire, à côté de la Feste Absperrung, avec sa phrase", () => {
    const gruppe = FUNKTIONEN.find((g) => g.segs.includes("fa1"));
    expect(gruppe.segs.indexOf("fa1")).toBe(gruppe.segs.indexOf("fa") + 1);
    expect(FUNKTION_SATZ.fa1).toMatch(/Abschnitt 1.*\.$/);
  });

  const html = (f, mehr = {}) => renderToStaticMarkup(createElement(FaAbschnitt1, { plan: f.plan, modell: f.modell, optionen: {}, setzen: () => true, heute: "2026-11-17", ...mehr }));

  it("l'écran : une ligne par champ, sa provenance en clair, un bouton « Kopieren » par ligne, le PDF", () => {
    const f = fall();
    const seite = html(f);
    expect(seite).toContain('data-anker="projektierung-fa1"');
    expect(seite).toContain('data-noetig="ja"');
    for (const x of FA1_FELDER) {
      expect(seite, x.id).toContain(`data-anker="projektierung-fa1-zeile-${x.id}"`);
      expect(seite, x.id).toContain(`data-anker="projektierung-fa1-kopieren-${x.id}"`);
    }
    expect(seite).toContain('data-anker="projektierung-fa1-pdf"');
    expect(seite).toContain('data-anker="projektierung-fa1-alles-kopieren"');
    expect(seite).toContain("aus dem Sicherungsplan");
    expect(seite).toContain("Vorgabe des Hauses");
    expect(seite).toContain("Alle Pflichtangaben sind ausgefüllt.");
    expect(seite).not.toContain("projektierung-fa1-zurueck");
    // Pas de pastille : la provenance est une ligne de texte.
    expect(seite).not.toMatch(/kf-chip|badge|pill/);
  });

  it("une saisie se voit et se retire ; une ligne vide désactive sa copie avec sa raison ; archivé, rien ne s'écrit", () => {
    const f = fall();
    const seite = html(f, { optionen: { faAbschnitt1: { ngl2: { beschaeftigte: "3", dauer: "" } } } });
    expect(seite).toContain('data-geaendert="2"');
    expect(seite).toContain("von Hand geändert");
    expect(seite).toContain('data-anker="projektierung-fa1-zurueck"');
    expect(seite).toContain("1 Angabe fehlt noch");
    expect(seite).toMatch(/data-anker="projektierung-fa1-kopieren-dauer" disabled="" title="Diese Angabe ist noch leer\."/);
    const archiv = html(f, { nurLesen: true, optionen: { faAbschnitt1: { ngl2: { beschaeftigte: "3" } } } });
    expect(archiv).toMatch(/data-anker="projektierung-fa1-feld-beschaeftigte"[^>]* disabled=""/);
    expect(archiv).toMatch(/data-anker="projektierung-fa1-zurueck" disabled="" title="Ein archiviertes Dossier wird nicht mehr geändert\."/);
  });

  it("sans Feste Absperrung, l'écran le dit en une phrase ; avec deux, il offre le choix de la voie", () => {
    const ohne = fall({ gleise: [agl({ name: "Gleis 302" }), ngl({ name: "Gleis 101", massnahme: 5, v: 110 })] });
    expect(html(ohne)).toContain('data-noetig="nein"');
    expect(html(ohne)).toContain("keine Feste Absperrung");
    const zwei = fall({ gleise: [agl({ name: "Gleis 302" }), ngl({ nr: 1, name: "Gleis 303", massnahme: 2, v: 60 }), ngl({ nr: 2, name: "Gleis 101", massnahme: 2, v: 60 })] });
    expect(html(zwei)).toContain('data-anker="projektierung-fa1-gleis-ngl1"');
    expect(html(zwei)).toContain('data-anker="projektierung-fa1-gleis-ngl2"');
    expect(html(fall())).not.toContain("projektierung-fa1-gleis-");
  });
});
