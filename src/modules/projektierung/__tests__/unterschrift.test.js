// ============================================================
//  17.11.2026 · PROJEKTIERUNG · LES SIGNATURES DE LA FEUILLE (banc)
//
//  Le propriétaire devant les feuilles de la maison : « à la partie Firma
//  c'est Josan GmbH (par défaut). Au niveau des noms on doit pouvoir
//  eingeben les noms directement dans l'appareil, avec le Datum ; à la
//  partie Unterschrift il doit y avoir un panel dans l'app où on peut
//  unterschreiben sur le tel ou l'ordi (comme pour les Leistungsnachweise) ».
//
//    ① l'écriture (dossier.js) : une ligne à la fois, bornée, jamais fabriquée ;
//    ② ce que la feuille imprime (blattOptionen, blattPlan, blattPdf) ;
//    ③ la clé `projektierung:unterschriften`, éteinte par défaut ;
//    ④ l'écran.
//  Tout est inventé : « Planerin Banc », « Emil Probe ».
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as pdfLib from "pdf-lib";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { UNTERSCHRIFT_ROLLEN, blattOptionen, planVon, unterschriftSetzen } from "../dossier.js";
import { blattPlan } from "../blattPlan.js";
import { blattPdf } from "../blatt.js";
import { SCHALTER_UNTERSCHRIFTEN, unterschriftenAn } from "../schalter.js";
import { ROLLE_WORT, signaturKlein } from "../unterschrift.js";
import { FUNKTIONEN, FUNKTION_SATZ } from "../ergebnis.js";
import UnterschriftenAbschnitt from "../components/UnterschriftenAbschnitt.jsx";
import { FunktionenVerzeichnis } from "../components/FunktionenVerzeichnis.jsx";
import { PLANER, ZEIT, agl, ngl, dossierMit } from "./szenarienFixture.js";

const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
const ORDNER = path.resolve(import.meta.dirname, "..");
const messen = (t, size) => String(t).length * size * 0.5;
// Un PNG d'un point : la plus petite « signature » lisible par pdf-lib.
const BILD = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
const dossier0 = () => dossierMit({ gleise: [agl({ name: "Gleis 302" }), ngl({ name: "Gleis 101", v: 60 })] }).dossier;
const setze = (d, rolle, werte) => unterschriftSetzen(d, { rolle, werte, akteur: PLANER, zeit: ZEIT });

afterEach(() => _readFromFuerBank(null));

describe("① l'écriture d'une ligne du cadre des signatures", () => {
  it("les quatre lignes de la feuille, dans son ordre, chacune avec son nom à l'écran", () => {
    expect(UNTERSCHRIFT_ROLLEN).toEqual(["planer", "pruefer", "montage", "tfa"]);
    expect(UNTERSCHRIFT_ROLLEN.map((r) => ROLLE_WORT[r])).toEqual(["Planer", "Planprüfer", "Montage / Funktionsprüfung", "TFA"]);
  });

  it("Name, Datum, Firma, Unterschrift : seuls les champs donnés changent ; le texte est rogné", () => {
    let d = dossier0();
    d = setze(d, "planer", { name: "  Planerin Banc  " }).dossier;
    d = setze(d, "planer", { datum: "2026-11-08" }).dossier;
    d = setze(d, "planer", { bild: BILD }).dossier;
    expect(d.unterschriften.planer).toEqual({ name: "Planerin Banc", datum: "2026-11-08", bild: BILD, bildVon: { id: PLANER.id, name: PLANER.name }, bildZeit: ZEIT });
    d = setze(d, "tfa", { firma: "Banc GmbH", name: "Emil Probe" }).dossier;
    expect(d.unterschriften.tfa).toEqual({ firma: "Banc GmbH", name: "Emil Probe" });
    expect(d.unterschriften.planer.name).toBe("Planerin Banc");
  });

  it("vider un champ l'efface ; une ligne vidée disparaît ; rien de changé : le même dossier, sans trace de plus", () => {
    let d = setze(dossier0(), "planer", { name: "Planerin Banc", bild: BILD }).dossier;
    const gleich = setze(d, "planer", { name: "Planerin Banc" });
    expect(gleich.dossier).toBe(d);
    d = setze(d, "planer", { bild: null }).dossier;
    expect(d.unterschriften.planer).toEqual({ name: "Planerin Banc" });
    d = setze(d, "planer", { name: "" }).dossier;
    expect(d.unterschriften).toBeUndefined();
  });

  it("le fil dit qui a écrit quelle ligne — sans l'image de la signature", () => {
    const d0 = dossier0();
    // La ligne du Planprüfer se signe par une deuxième personne : depuis le compte du Planer, elle est refusée.
    expect(setze(d0, "pruefer", { name: "Emil Probe", bild: BILD }).fehler).toBe("planer_darf_nicht_pruefen");
    const d = unterschriftSetzen(d0, { rolle: "pruefer", werte: { name: "Emil Probe", bild: BILD }, akteur: { id: "Emil Probe", name: "Emil Probe" }, zeit: ZEIT }).dossier;
    const letzter = d.spur[d.spur.length - 1];
    expect(letzter).toMatchObject({ aktion: "unterschrift_gesetzt", rolle: "pruefer", felder: ["name", "bild"], unterschrieben: true, zeit: ZEIT });
    expect(JSON.stringify(d.spur)).not.toContain("base64");
    expect(d.spur).toHaveLength((d0.spur || []).length + 1);
  });

  it("refusé, et dit : sans personne, version archivée, ligne inconnue, texte trop long, date ou image invalide", () => {
    const d = dossier0();
    expect(unterschriftSetzen(d, { rolle: "planer", werte: { name: "A" }, akteur: null, zeit: ZEIT }).fehler).toBe("akteur_fehlt");
    expect(setze({ ...d, archiv: true }, "planer", { name: "A" }).fehler).toBe("archiv_nur_lesen");
    expect(setze(d, "chef", { name: "A" }).fehler).toBe("unterschrift_rolle_unbekannt");
    expect(setze(d, "planer", null).fehler).toBe("wert_ungueltig");
    expect(setze(d, "planer", { name: 7 }).fehler).toBe("wert_ungueltig");
    expect(setze(d, "planer", { name: "x".repeat(61) }).fehler).toBe("unterschrift_text_zu_lang");
    expect(setze(d, "planer", { firma: "x".repeat(61) }).fehler).toBe("unterschrift_text_zu_lang");
    for (const datum of ["08.11.2026", "2026-13-40", "morgen"]) expect(setze(d, "planer", { datum }).fehler, datum).toBe("unterschrift_datum_ungueltig");
    for (const bild of ["data:image/jpeg;base64,AAAA", "data:image/png;base64,", "https://exemple.invalid/x.png", `data:image/png;base64,${"A".repeat(120001)}`]) expect(setze(d, "planer", { bild }).fehler, bild.slice(0, 30)).toBe("unterschrift_bild_ungueltig");
  });

  it("on signe dans tout état du dossier : contrôlé et sorti compris (le chantier signe après)", () => {
    for (const zustand of ["entwurf", "zur_pruefung", "geprueft", "exportiert"]) {
      const r = setze({ ...dossier0(), zustand }, "montage", { name: "Emil Probe", bild: BILD });
      expect(r.fehler, zustand).toBeUndefined();
      expect(r.dossier.zustand).toBe(zustand);
    }
  });
});

describe("② ce que la feuille imprime", () => {
  it("sans signature saisie : exactement les lignes d'avant (status, planer, pruefer)", () => {
    expect(Object.keys(blattOptionen(dossier0(), { firma: "" })).sort()).toEqual(["planer", "pruefer", "status"]);
  });

  it("ce qui est saisi passe devant le déroulement du dossier ; la date s'écrit à l'allemande", () => {
    let d = dossier0();
    d = setze(d, "planer", { name: "Planerin Banc", datum: "2026-11-08", bild: BILD }).dossier;
    d = setze(d, "montage", { firma: "Banc GmbH", name: "Emil Probe", datum: "2026-11-16" }).dossier;
    const o = blattOptionen(d, { firma: "" });
    expect(o.planer).toMatchObject({ name: "Planerin Banc", datum: "08.11.2026", bild: BILD });
    expect(o.montage).toEqual({ firma: "Banc GmbH", name: "Emil Probe", datum: "16.11.2026" });
    expect(o.tfa).toBeUndefined();
  });

  it("la feuille : nom et date dans leurs cases, la signature dans la sienne, « Josan GmbH » tant qu'aucune Firma n'est saisie", () => {
    let d = dossier0();
    d = setze(d, "planer", { name: "Planerin Banc", datum: "2026-11-08", bild: BILD }).dossier;
    d = setze(d, "tfa", { firma: "Banc GmbH", name: "Emil Probe" }).dossier;
    const plan = blattPlan(planVon(d, {}).blaetter[0], messen, blattOptionen(d, { firma: "" }));
    const texte = plan.elemente.filter((e) => e.t === "text").map((e) => e.text);
    for (const t of ["Planerin Banc", "08.11.2026", "Emil Probe", "Banc GmbH"]) expect(texte, t).toContain(t);
    expect(texte.filter((t) => t === "Josan GmbH")).toHaveLength(2);
    const sig = plan.elemente.filter((e) => e.t === "signatur");
    expect(sig).toHaveLength(1);
    // Dans la colonne « Unterschrift » (x 395 à 505), sur la ligne du Planer (y 475 à 499).
    expect(sig[0]).toMatchObject({ bild: BILD });
    expect(sig[0].x).toBeGreaterThanOrEqual(395); expect(sig[0].x + sig[0].w).toBeLessThanOrEqual(505);
    expect(sig[0].y).toBeGreaterThanOrEqual(475); expect(sig[0].y + sig[0].h).toBeLessThanOrEqual(499);
    expect(plan.ueberlaeufe).toEqual([]);
  });

  it("le PDF porte l'image de la signature ; une image illisible laisse la case vide sans faire tomber la feuille", async () => {
    const bilder = async (bytes) => {
      const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true, verbosity: 0 }).promise;
      const ops = await (await doc.getPage(1)).getOperatorList();
      return ops.fnArray.filter((fn) => fn === pdfjs.OPS.paintImageXObject).length;
    };
    const d = dossier0();
    const blaetter = planVon(d, {}).blaetter;
    const ohne = await bilder((await blattPdf(pdfLib, blaetter, blattOptionen(d, { firma: "" }))).bytes);
    const mit = setze(d, "planer", { name: "Planerin Banc", bild: BILD }).dossier;
    expect(await bilder((await blattPdf(pdfLib, blaetter, blattOptionen(mit, { firma: "" }))).bytes)).toBe(ohne + 1);
    const kaputt = { ...blattOptionen(mit, { firma: "" }), planer: { name: "Planerin Banc", bild: "data:image/png;base64,AAAA" } };
    expect(await bilder((await blattPdf(pdfLib, blaetter, kaputt)).bytes)).toBe(ohne);
  });
});

describe("③ la clé projektierung:unterschriften", () => {
  it("éteinte par défaut, et sans le module ; allumée avec lui", () => {
    expect(SCHALTER_UNTERSCHRIFTEN).toBe("projektierung:unterschriften");
    expect(unterschriftenAn()).toBe(false);
    _readFromFuerBank({ [SCHALTER_UNTERSCHRIFTEN]: "an" });
    expect(unterschriftenAn()).toBe(false);
    _readFromFuerBank({ "projektierung:modul": "an", [SCHALTER_UNTERSCHRIFTEN]: "an" });
    expect(unterschriftenAn()).toBe(true);
  });

  it("l'écran n'est monté, et sa carte n'est offerte, que sous la clé", () => {
    const bereich = fs.readFileSync(path.join(ORDNER, "components", "ProjektierungBereich.jsx"), "utf8");
    expect(bereich).toMatch(/\.\.\.\(unterschriftenAn\(\) \? \{ unterschrift: \(\) => <UnterschriftenAbschnitt /);
    expect(bereich).toMatch(/k !== "unterschrift" \|\| unterschriftenAn\(\)/);
    expect(FUNKTIONEN.flatMap((g) => g.segs)).toContain("unterschrift");
    expect(FUNKTION_SATZ.unterschrift).toMatch(/unterschreiben\.$/);
    // Sans dossier : la carte grise paraît quand la clé est allumée, pas quand elle est éteinte.
    const seite = (gibt) => renderToStaticMarkup(createElement(FunktionenVerzeichnis, { da: () => false, gibt, wort: {}, onWahl: () => {} }));
    expect(seite(() => true)).toContain("projektierung-funktion-ohne-plan-unterschrift");
    expect(seite((k) => k !== "unterschrift")).not.toContain("projektierung-funktion-ohne-plan-unterschrift");
  });
});

describe("④ l'écran", () => {
  const html = (dossier, mehr = {}) => renderToStaticMarkup(createElement(UnterschriftenAbschnitt, { dossier, heute: "2026-11-17", onUnterschrift: () => true, ...mehr }));

  it("quatre cartes ; chacune Firma, Name, Datum et son bouton « Unterschreiben » ; la maison proposée pour Planer et Planprüfer", () => {
    const bild = html(dossier0());
    for (const rolle of UNTERSCHRIFT_ROLLEN) {
      for (const teil of ["", "-firma", "-name", "-datum", "-oeffnen"]) expect(bild, rolle + teil).toContain(`data-anker="projektierung-unterschrift-${rolle}${teil}"`);
    }
    expect(bild.match(/placeholder="Josan GmbH"/g)).toHaveLength(2);
    expect(bild.match(/>Unterschreiben</g)).toHaveLength(4);
    expect(bild).toContain('data-unterschrieben="0"');
    expect(bild).not.toContain("tt.mm.jjjj");
  });

  it("une ligne signée montre sa signature, « Neu unterschreiben » et « Unterschrift entfernen »", () => {
    const d = setze(dossier0(), "planer", { name: "Planerin Banc", datum: "2026-11-08", bild: BILD }).dossier;
    const bild = html(d);
    expect(bild).toContain('data-anker="projektierung-unterschrift-planer-bild"');
    expect(bild).toContain(`src="${BILD}"`);
    expect(bild).toContain('data-anker="projektierung-unterschrift-planer-entfernen"');
    expect(bild).toContain(">Neu unterschreiben<");
    expect(bild).toContain('value="Planerin Banc"');
    expect(bild).toContain('data-unterschrieben="1"');
  });

  it("une version archivée se lit seulement : champs et boutons fermés, avec la raison", () => {
    const bild = html({ ...dossier0(), archiv: true });
    expect(bild.match(/disabled=""/g).length).toBeGreaterThanOrEqual(12);
    expect(bild).toContain("Eine frühere Version wird nur gelesen");
  });

  it("sans dossier : rien ; sans navigateur, la signature est gardée telle quelle", async () => {
    expect(html(null)).toBe("");
    expect(await signaturKlein(BILD)).toBe(BILD);
    expect(await signaturKlein(null)).toBeNull();
  });
});
