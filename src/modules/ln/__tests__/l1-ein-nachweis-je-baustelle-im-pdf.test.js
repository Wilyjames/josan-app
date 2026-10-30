// ============================================================
//  BANC L1 · SECOND ÉTAGE (CHAÎNE) — UN NACHWEIS PAR BAUSTELLE, RELU DANS LE
//  PDF. 29.09.2026 (Wortlaut 219, 230, 233, 237, 238, 239, 240).
//
//  LA CHAÎNE JOUÉE EN ENTIER : des Einsätze de la Dispo et une commande de
//  matériel entrent ; `lnwVorbereiten` compose ; `neuesDokument` (C1) range ;
//  `messeDokumentPdf` mesure ; `baueDokumentPdf` trace ; et `pdfjs-dist` RELIT
//  les octets. Aucune assertion ne porte sur le code source : ce qui est
//  affirmé plus bas a été LU dans le fichier produit — « un banc n'est pas un
//  navigateur », mais un PDF relu est un PDF relu.
//
//  CE QU'IL PROTÈGE, en une phrase par famille :
//   · UN Nachweis couvre tout le Leistungszeitraum de la Baustelle, en autant
//     de feuilles qu'il faut, l'en-tête répété (clause 237) ;
//   · la ligne de la Sakra porte le matériel et la remarque, celles des autres
//     restent BLANCHES — et blanches veut dire vides, pas « zu ergänzen » ;
//   · les colonnes du bureau de l'InfraGO ne portent JAMAIS de valeur
//     (clause 238 ②), la colonne se nomme GSM-R (233), WGH et EB n'existent
//     plus (238 ③) ;
//   · aucun « Bündelmaßnahme zu », aucun numéro de carnet, aucune signature,
//     aucun « OK » fabriqué.
//
//  LE CHARGEMENT SE PAIE AVANT LA MONTRE (24.09) : jspdf, jspdf-autotable et
//  pdfjs-dist s'importent au niveau du FICHIER. Facturés dans un `it`, ils
//  mangeraient les 20 s du premier essai et rendraient un « timed out » sans
//  une seule assertion.
//
//  FIXTURES INVENTÉES : « Muster Bahn Nord GmbH », « Alpha Schiene AG »,
//  « P-01 Muster »… Aucune donnée personnelle n'entre ici.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  LNW_FWD, LNW_FSG, LNW_INFRAGO, AUSFALL_NACH_STATUS, normKunde,
} from "../../../lib/kunden.js";
import { lnwVorbereiten } from "../../../lib/lnw.js";
import { neuesDokument, ZU_ERGAENZEN_TEXT, offeneErgaenzungen } from "../../../lib/dokument/objekt.js";
import { messeDokumentPdf, dokumentPdfBytes, dokumentPdfAusgabe } from "../../../lib/dokument/pdf.js";

await import("jspdf");
await import("jspdf-autotable");
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

/** Le même lecteur que le banc F4 de C1 : même build « legacy », mêmes
 *  options. Un second lecteur divergerait au premier correctif. */
async function pdfLesen(bytes) {
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true,
  }).promise;
  const seiten = [];
  for (let i = 1; i <= doc.numPages; i += 1) {
    const tc = await (await doc.getPage(i)).getTextContent();
    seiten.push(tc.items.map((x) => String(x.str || "")));
  }
  return {
    seitenZahl: doc.numPages, seiten, items: seiten.flat(),
    text: seiten.map((s) => s.join(" ")).join("\n").replace(/\s+/g, " "),
  };
}

const INFRA = normKunde({
  name: "Alpha Schiene AG", lnwTyp: LNW_INFRAGO,
  vorlageVersion: "SiLei (erfunden)", ausfallRegel: AUSFALL_NACH_STATUS,
});
const FWD = normKunde({
  name: "Muster Bahn Nord GmbH", lnwTyp: LNW_FWD,
  vorlageVersion: "FB B1-02-01 (erfunden)", ausfallRegel: AUSFALL_NACH_STATUS,
});
const FSG = normKunde({
  name: "Muster FSG Partner GmbH", lnwTyp: LNW_FSG,
  vorlageVersion: "FB B1-02-01 (erfunden)", ausfallRegel: AUSFALL_NACH_STATUS,
});

const KOPF = {
  baustelle: "P-Bahnhof Musterstadt", anr: "A-999001", pnr: "P-2026-77",
  sapIh: "133000001", interneNr: "4711",
};

/** La commande de l'exemple des manuels : Sh2 ×2, EG ×2, FA 350 m, GSM-R ×1,
 *  du 15 au 20 juin, en séjour. */
const MATERIAL = ["sh2", "eg", "fa", "gsmr"].map((artikel) => ({
  artikel,
  menge: artikel === "fa" ? 1 : artikel === "gsmr" ? 1 : 2,
  meter: artikel === "fa" ? 350 : undefined,
  von: "2026-06-15", bis: "2026-06-17", modus: "aufenthalt",
}));

/** Trois jours, une Sakra et deux Sipos par jour. */
function dreiTage(kunde) {
  const out = [];
  for (const d of ["2026-06-15", "2026-06-16", "2026-06-17"]) {
    out.push({ id: `S-${d}`, sid: `s1-sakra-${d}`, datum: d, name: "P-Sakra Muster", funktion: "150 SA", von: "22:00", bis: "06:30", status: "" });
    out.push({ id: `A-${d}`, sid: `s1-a-${d}`, datum: d, name: "P-01 Muster", funktion: "100 SI", von: "22:00", bis: "06:30", status: "" });
    out.push({ id: `B-${d}`, sid: `s1-b-${d}`, datum: d, name: "P-02 Muster", funktion: "100 SI", von: "22:00", bis: "06:30", status: "" });
  }
  void kunde;
  return out;
}

const istAlle = (es) => Object.fromEntries(es.map((e) => [e.id, { st: "ok", von: e.von, bis: e.bis }]));

function bauen(kunde, extra = {}) {
  const einsaetze = dreiTage(kunde);
  const r = lnwVorbereiten({
    kunde, einsaetze, ist: istAlle(einsaetze), kopf: KOPF, material: MATERIAL,
    sakraProTag: {}, akte: "AKTE-2026-0042", ...extra,
  });
  expect(r.refus).toBeNull();
  expect(r.vorbereitungen).toHaveLength(1);
  return r.vorbereitungen[0];
}

describe("InfraGO — trois jours d'un même chantier, UN seul Nachweis", () => {
  it("une préparation, un Leistungszeitraum, et la Sakra en tête de chaque jour", () => {
    const v = bauen(INFRA);
    expect(v.periode.art).toBe("leistungszeitraum");
    expect(v.periode.von).toBe("2026-06-15");
    expect(v.periode.bis).toBe("2026-06-17");
    expect(v.periode.monate).toEqual(["06/2026"]);
    // 3 jours × (3 personnes + 1 ligne vide) = 12 rangs, donc deux feuilles.
    expect(v.blaetter).toBe(2);
    expect(v.zeilen).toHaveLength(9);
    // La Sakra d'abord DANS chaque jour.
    const proTag = ["2026-06-15", "2026-06-16", "2026-06-17"];
    for (const t of proTag) {
      const desTages = v.zeilen.filter((z) => z.datum === t);
      expect(desTages[0].name).toBe("P-Sakra Muster");
      expect(desTages[0].sakra).toBe(true);
      expect(desTages.slice(1).every((z) => z.sakra === false)).toBe(true);
    }
    expect(v.sakren).toEqual({
      "2026-06-15": "P-Sakra Muster", "2026-06-16": "P-Sakra Muster", "2026-06-17": "P-Sakra Muster",
    });
  });

  it("la ligne de la Sakra porte les colonnes et la remarque ; les autres restent BLANCHES", () => {
    const v = bauen(INFRA);
    const blatt1 = v.entwurf.tabellen.blatt1;
    const [sakra, a, bb, leer] = blatt1;
    expect(sakra.gsmr).toBe("1");
    expect(sakra.eg).toBe("2");
    expect(sakra.sh2).toBe("2");
    // Tout le matériel du jour, dans l'ordre de la commande, puis le statut —
    // et le GSM-R tu, parce que son nombre est déjà dans SA colonne.
    expect(sakra.bemerkungen).toBe("2 x Sh2, 2 x EG, 1 x FA 350 m, Aufbau");
    expect(sakra.bemerkungen).not.toMatch(/GSM/);
    for (const z of [a, bb]) {
      expect(z.gsmr).toBeNull();
      expect(z.bemerkungen).toBeNull();
      // « blanches » se DÉCLARE : sans cette liste, le PDF imprimerait
      // « zu ergänzen » dans des cases qui doivent rester vides.
      expect(z.frei).toEqual(expect.arrayContaining(["gsmr", "eg", "sh2", "bemerkungen"]));
    }
    expect(leer.leer).toBe(true);
  });

  it("NK, SZ et PKW/km ne portent JAMAIS de valeur ; SVS et NZ se remplissent (LN-ZUSCHLAG), et la colonne est GSM-R", () => {
    const v = bauen(INFRA);
    const z = v.entwurf.tabellen.blatt1[0];
    for (const c of ["nk", "sz", "pkwKm"]) expect(z[c]).toBeNull();
    // LN-ZUSCHLAG (Inhaber 30.10.2026) : 22:00–06:30, LN-Pause 30 → netto 8 h ;
    // Nachtfenster 22–06 der Standardregel, anteilig netto (480 × 480/510 min).
    expect(z.svs).toBe("8");
    expect(z.nz).toBe("7,53");
    for (const c of ["uez", "fz"]) { expect(z[c]).toBeNull(); expect(z.frei).toContain(c); }
    expect(Object.keys(z)).toContain("gsmr");
    expect(Object.keys(z)).not.toContain("gsr");
    expect(Object.keys(z)).not.toContain("wgh");
    expect(Object.keys(z)).not.toContain("eb");
  });

  it("le PDF relu : l'en-tête répété, la remarque exacte, et RIEN dans les cases du bureau", async () => {
    const v = bauen(INFRA);
    const dok = neuesDokument({ id: "dok-l1-infra", jetzt: "2026-06-18T06:00:00.000Z", ...v.entwurf });
    const plan = await messeDokumentPdf(v.gabarit, dok);
    // La preuve que rien ne sera tronqué sur la feuille du client.
    expect(plan.ueberlaeufe).toEqual([]);
    expect(plan.querformat).toBe(true);

    const gelesen = await pdfLesen(await dokumentPdfBytes(v.gabarit, dok, { erstelltAm: "18.06.2026" }));
    expect(gelesen.text).toContain("Leistungsnachweis");
    // 02.10.2026 · Wortlaut 337 — la pièce sort sur le FORMULAIRE OFFICIEL :
    // une page de l'original par feuille, sans titre « Blatt n von m » ajouté.
    const a = await dokumentPdfAusgabe(v.gabarit, dok, { erstelltAm: "18.06.2026" });
    expect(a.original).toBe("lnw-infrago");
    expect(a.formularSeiten, "deux feuilles, deux pages du formulaire").toBe(2);
    expect(gelesen.text).toContain("Einsatzort:");
    expect(gelesen.text).toContain("*** Im Büro auszufüllen!!! ***");
    // Les trois écritures de la remarque, telles que le manuel les imprime.
    expect(gelesen.text).toContain("2 x EG, 1 x FA 350 m, Aufbau");
    expect(gelesen.text).toContain("2 x EG, 1 x FA 350 m, Vorhaltung");
    expect(gelesen.text).toContain("2 x EG, 1 x FA 350 m, Abbau");
    // Clause 233 et 238 ③.
    // Le formulaire imprime « GSMR » ; le nombre s'écrit dans SA colonne, sur
    // la ligne de la Sakra, et WGH et EB restent vides (clause 238 ③).
    const orte = a.protokoll.geschrieben.map((g) => g.ort);
    expect(orte.filter((o) => /\.gsmr$/.test(o)).length, "un GSM-R par jour, sur la ligne de la Sakra").toBe(3);
    expect(orte.filter((o) => /\.(wgh|eb|pkwKm|nk|sz|nr)$/.test(o)),
      "WGH, EB, NK, SZ et PKW/km restent vides").toEqual([]);
    // LN-ZUSCHLAG (Inhaber 30.10.2026) : SVS et NZ s'écrivent sur chaque ligne
    // de personnel (3 jours × 3 personnes) ; pas d'ÜZ (8 h nettes), pas de FZ.
    expect(orte.filter((o) => /\.svs$/.test(o)).length).toBe(9);
    expect(orte.filter((o) => /\.nz$/.test(o)).length).toBe(9);
    expect(orte.filter((o) => /\.(uez|fz)$/.test(o))).toEqual([]);
    expect(orte.filter((o) => /lnNr/.test(o)), "la Leistungsnachweis-Nr. reste vide : le bureau l'attribue").toEqual([]);
    expect(gelesen.text).not.toContain("GS/SR");
    // Aucune date étrangère dans la case de la Sakra (le résidu du vierge).
    expect(gelesen.text).not.toContain("112.03.2026");
    // Clause 238 ② : les valeurs d'exemple ont disparu des colonnes du bureau.
    expect(gelesen.text).not.toMatch(/\b8,00\b/);
    expect(gelesen.text).not.toMatch(/\b1,00\b/);
    // Et RIEN qui ressemble à une signature ou à un OK fabriqué.
    expect(gelesen.text).not.toMatch(/\bgez\.|i\.\s?A\.|unterschrieben von/i);
    expect(gelesen.text).not.toMatch(/\bOK\b/);
  }, 90000);
});

describe("FWD et FSG — le même formulaire, deux Auftragnehmer", () => {
  it("le FWD écrit « 350 m FA » et prend la Baustellenlänge en mètres", () => {
    const v = bauen(FWD);
    const sakra = v.entwurf.tabellen.blatt1[0];
    expect(sakra.baustellenlaenge).toBe("350");
    expect(sakra.sh2).toBe("2");
    // LE GSM-R REPARAÎT ICI, ET C'EST VOULU. Il se tait dans la remarque de
    // l'InfraGO parce que son nombre y tient déjà une colonne (clause 238 ④).
    // Le gabarit FWD n'a pas cette colonne : l'y taire aussi ferait
    // DISPARAÎTRE du document un matériel réellement commandé. La règle
    // générale reprend donc la main — « Jedes Material der Baustelle, für das
    // die Vorlage keine Spalte hat, wird in die Bemerkung geschrieben ».
    expect(sakra.bemerkungen).toBe("2 x Sh2, 2 x EG, 350 m FA, 1 x GSM-R, Aufbau");
    expect(sakra.tagFwd).toBe("MO 15");
  });

  it("le FSG imprime « FSG GmbH », et rien d'autre ne change", () => {
    const f = bauen(FWD);
    const g = bauen(FSG);
    expect(f.entwurf.felder.b1_auftragnehmer.wert).toBe("Josan GmbH");
    expect(g.entwurf.felder.b1_auftragnehmer.wert).toBe("FSG GmbH");
    // Mêmes colonnes, mêmes lignes, même pagination.
    expect(g.gabarit.abschnitte.find((a) => a.art === "tabelle").spalten)
      .toEqual(f.gabarit.abschnitte.find((a) => a.art === "tabelle").spalten);
    expect(g.blaetter).toBe(f.blaetter);
    expect(g.entwurf.tabellen.blatt1[0].bemerkungen).toBe(f.entwurf.tabellen.blatt1[0].bemerkungen);
  });

  it("le PDF FWD relu ne porte ni « Bündelmaßnahme », ni numéro de carnet, ni signature", async () => {
    const v = bauen(FWD);
    const dok = neuesDokument({ id: "dok-l1-fwd", jetzt: "2026-06-18T06:00:00.000Z", ...v.entwurf });
    const plan = await messeDokumentPdf(v.gabarit, dok);
    expect(plan.ueberlaeufe).toEqual([]);
    const gelesen = await pdfLesen(await dokumentPdfBytes(v.gabarit, dok, { erstelltAm: "18.06.2026" }));
    // 02.10.2026 · Wortlaut 337 — le formulaire officiel FB B1-02-01.
    const a = await dokumentPdfAusgabe(v.gabarit, dok, { erstelltAm: "18.06.2026" });
    expect(a.original).toBe("lnw-fwd");
    expect(gelesen.text).toContain("Tagesnachweis/Protokoll");
    expect(gelesen.text).toContain("FB B1-02-01");
    expect(gelesen.text).toContain("Auftragnehmer / Beauftragter des Auftragnehmers");
    expect(gelesen.text).toContain("zur SAP / IH-Nummer");
    expect(gelesen.text).toContain("interne Nr. / Objektnr.");
    // Clauses 239 et 240 : la case existe sur le papier, la maison ne la nomme
    // plus et n'y écrit jamais rien — pas même « zu ergänzen ».
    // Sur l'original, le LIBELLÉ est imprimé par le formulaire, une fois par
    // feuille ; la maison n'écrit rien dans la case, ni dans « Nr. ».
    expect(gelesen.text.split("Bündelmaßnahme zu:").length - 1, "le libellé du formulaire, et lui seul")
      .toBe(a.formularSeiten);
    expect(a.protokoll.geschrieben.map((g) => g.ort).filter((o) => /buendel|^nr$/i.test(o))).toEqual([]);
    // Le numéro du carnet FWD vaut sept chiffres sur la pièce mesurée : aucun
    // numéro de cette forme ne doit apparaître sur une feuille de la maison.
    expect(gelesen.text).not.toMatch(/\b2478386\b/);
    expect(gelesen.text).not.toMatch(/\bgez\.|i\.\s?A\.|unterschrieben von/i);
    // Les salariés, « in Druckbuchstaben ».
    expect(gelesen.text).toContain("P-SAKRA MUSTER");
    expect(gelesen.text).toContain("P-01 MUSTER");
  }, 90000);
});

describe("Ce que la feuille dit au lieu de le taire", () => {
  it("un jour de plus de dix lignes déborde, et la feuille le NOMME", () => {
    const einsaetze = [];
    for (let i = 0; i < 14; i += 1) {
      einsaetze.push({
        id: `X-${i}`, datum: "2026-06-15", name: `P-${String(i).padStart(2, "0")} Muster`,
        funktion: i === 0 ? "150 SA" : "100 SI", von: "07:00", bis: "15:30", status: "",
      });
    }
    const v = lnwVorbereiten({
      kunde: INFRA, einsaetze, ist: istAlle(einsaetze), kopf: KOPF, material: MATERIAL,
    }).vorbereitungen[0];
    // 14 + 1 ligne vide = 15 rangs pour un jour : « jamais coupé » ne tient
    // pas, et ce n'est pas au silence de le régler.
    expect(v.blaetter).toBe(2);
    expect(v.ueberlauf).toEqual(["2026-06-15"]);
    expect(v.gabarit.abschnitte.some((a) => a.art === "hinweis" && /nicht einhalten/.test(a.text))).toBe(true);
  });

  it("sans Sakra ET avec du matériel, la feuille BLOQUE et dit pourquoi", () => {
    const einsaetze = ["2026-06-15", "2026-06-16"].map((d) => ({
      id: `N-${d}`, datum: d, name: "P-01 Muster", funktion: "100 SI", von: "07:00", bis: "15:30", status: "",
    }));
    const v = lnwVorbereiten({
      kunde: INFRA, einsaetze, ist: istAlle(einsaetze), kopf: KOPF, material: MATERIAL,
    }).vorbereitungen[0];
    expect(v.blockiert).toBe(true);
    const offen = v.entwurf.zuErgaenzen.filter((z) => z.feld.startsWith("sakra_"));
    expect(offen).toHaveLength(2);
    expect(offen.every((o) => o.pflicht)).toBe(true);
    expect(offen[0].grund).toMatch(/Material und die Bemerkung/);
  });

  it("sans Sakra et SANS matériel, la feuille ne bloque pas — ce serait un faux manque", () => {
    const einsaetze = ["2026-06-15"].map((d) => ({
      id: `M-${d}`, datum: d, name: "P-01 Muster", funktion: "100 SI", von: "07:00", bis: "15:30", status: "",
    }));
    const v = lnwVorbereiten({
      kunde: INFRA, einsaetze, ist: istAlle(einsaetze), kopf: KOPF,
    }).vorbereitungen[0];
    expect(v.blockiert).toBe(false);
    const offen = v.entwurf.zuErgaenzen.filter((z) => z.feld.startsWith("sakra_"));
    expect(offen).toHaveLength(1);
    expect(offen[0].pflicht).toBe(false);
  });

  // 08.10.2026 · Wortlaut 450 : la liste « Noch zu ergänzen » n'a plus sa
  // place dans la pièce. Le manque reste DIT à l'écran (la Vorbereitung, le
  // Postfach), et la pièce ne l'invente pas : la case reste vide.
  it("ce que la maison ne sait pas reste un manque DIT à l'écran, jamais un exemple, et plus dans la pièce", async () => {
    const einsaetze = dreiTage(INFRA).slice(0, 3);
    const v = lnwVorbereiten({
      kunde: INFRA, einsaetze, ist: istAlle(einsaetze), material: MATERIAL,
      kopf: { baustelle: "P-Bahnhof Musterstadt" },
    }).vorbereitungen[0];
    const dok = neuesDokument({ id: "dok-l1-offen", jetzt: "2026-06-18T06:00:00.000Z", ...v.entwurf });
    const gelesen = await pdfLesen(await dokumentPdfBytes(v.gabarit, dok, { erstelltAm: "18.06.2026" }));
    // L'A-Nr. manque : elle se réclame à l'écran, elle ne s'invente pas.
    expect(offeneErgaenzungen(dok).length).toBeGreaterThan(0);
    expect(gelesen.text).not.toContain(ZU_ERGAENZEN_TEXT);
    expect(gelesen.text).not.toContain("Noch zu ergänzen");
    expect(gelesen.text).not.toMatch(/A-\d{3,}/);
  }, 90000);
});
