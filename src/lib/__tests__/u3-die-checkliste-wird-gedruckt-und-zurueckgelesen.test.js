// ============================================================
//  BANC UPDATE 3 · SECOND ÉTAGE (CHAÎNE) — DE LA GRAPPE AU PDF RELU.
//  29.09.2026, mission C2 (Wortlaut 219, phase C ; relevés D2/D3).
//
//  LA CHAÎNE JOUÉE ICI, EN ENTIER ET SANS FAUX :
//    trois semaines de plan → `baustellenRegister` → une AKTE consolidée
//    (`akteKonsolidieren`) → `postfachDerGruppe` → `checklisteEntwurf` →
//    `neuesDokument` (l'objet F4 de C1) → `messeDokumentPdf` (la MESURE, avant
//    qu'un trait soit tracé) → `dokumentPdfBytes` → `pdfjs-dist`.
//
//  Aucune assertion ne porte sur le code source : tout ce qui est affirmé plus
//  bas a été LU dans le fichier produit. « Un banc n'est pas un navigateur » —
//  ici c'est le PDF qui est relu, pas l'intention.
//
//  ============================================================
//  LE CHARGEMENT SE PAIE AVANT LA MONTRE (leçon du 24.09). jsPDF et pdfjs-dist
//  pèsent plusieurs secondes au premier `import()`. Facturés dans un `it`, ils
//  mangeraient les 20 s du premier essai et le banc sortirait « timed out »
//  SANS UNE SEULE ASSERTION. L'arbre des modules se paie donc ici.
//
//  ============================================================
//  LES FIXTURES SONT INVENTÉES, ET ELLES LE DISENT. Les 38 fiches réelles
//  (D4) et le gabarit vierge restent HORS DÉPÔT ; ce banc joue le monde
//  « Musterstrecke Nord » de son frère d'unité. Ce qui est comparé aux pièces
//  réelles, ce sont les LIBELLÉS relevés dans D2/D3, pas des données.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../woche.js";
import { neuesDokument, neueVersion, zustandSetzen, offenePflicht, offeneErgaenzungen, Z_GESENDET }
  from "../dokument/objekt.js";
import { messeDokumentPdf, dokumentPdfBytes, dokumentPdfAusgabe, dokumentDateiName } from "../dokument/pdf.js";
import { akteKonsolidieren, normAktenRegister } from "../akte.js";
import {
  postfachDerGruppe, checklisteEntwurf, checklisteGrappen, checklisteGabarit,
  CHECKLISTE_VORLAGE_VERSION, okKaestenAnzahl,
} from "../checkliste.js";

await import("jspdf");
// Wortlaut 451 : les zones de signature que la maison aurait écrites d'elle-même.
const a451 = (a) => a.protokoll.geschrieben.filter((g) => /^unterschrift\./.test(g.ort));
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

/** Relit des octets de PDF comme la sonde de la maison le fait — même build
 *  « legacy », mêmes options que le banc F4 de C1. Un second lecteur
 *  divergerait au premier correctif. */
async function pdfLesen(bytes) {
  const kopf = String.fromCharCode(...Array.from(bytes.slice(0, 5)));
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true,
  }).promise;
  const seiten = [];
  for (let i = 1; i <= doc.numPages; i += 1) {
    const tc = await (await doc.getPage(i)).getTextContent();
    seiten.push(tc.items.map((x) => String(x.str || "")));
  }
  return {
    kopf, seitenZahl: doc.numPages, seiten, items: seiten.flat(),
    text: seiten.map((s) => s.join(" ")).join("\n").replace(/[ \t]+/g, " "),
  };
}

// ------------------------------------------------------------
//  LE MONDE : chantier externe, trois semaines discontinues, trois salariés
//  JOSAN, un FA d'une autre société et un Sh2 de la maison.
// ------------------------------------------------------------
const NAME = "Musterstrecke Nord";
const KUNDE = "Muster Infra AG";
const ANR = "A-MUSTER-1";
const FREMDFIRMA = "Fremdbau Muster GmbH";
const LEUTE = [
  { name: "Anna Muster", funktion: "150 SA", zweit: "" },
  { name: "Bodo Muster", funktion: "200 ARB", zweit: "250 BAE" },
  { name: "Cem Muster", funktion: "200 ARB", zweit: "" },
];
const EIGENTUM = { massnahme: "fremd", material: "fremd", personal: "josan", firma: FREMDFIRMA };

function person(p, tage) {
  const perDay = Array(7).fill(null).map(() => ({}));
  for (const d of tage) perDay[d] = { gemeldet: p.name, funktion: p.funktion, zweitfunktion: p.zweit };
  return { perDay };
}
function woche(tag, monday, tage, mat = []) {
  const b = emptyBlock();
  b.addr = "Musterweg 1, 99999 Musterstadt";
  for (const d of tage) {
    b.titles[d] = NAME;
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-19:00", kunde: KUNDE, anr: ANR,
      ap: "Muster Ansprech · 0000 000000", z: { eigentum: EIGENTUM, sipla: "SIPLA-MUSTER-7" } };
  }
  b.pers = LEUTE.map((p) => person(p, tage));
  b.mat = mat;
  return { tag, monday, blocks: [b] };
}
const WEEKS = [
  woche("03.08-09.08.26", new Date(2026, 7, 3).toISOString(), [0, 1, 2], [
    { tag: 0, name: "FA Fremdbau 600", menge: "600", einheit: "m" },
    { tag: 1, name: "SH2 Scheibe", artikelId: "std-sh2-scheibe", menge: "6", einheit: "Stk" },
  ]),
  woche("10.08-16.08.26", new Date(2026, 7, 10).toISOString(), [0, 1, 2, 3, 4]),
  woche("24.08-30.08.26", new Date(2026, 7, 24).toISOString(), [0, 1]),
];

/** La chaîne complète, jouée une fois, sans horloge cachée. */
function dossier() {
  const gruppe = checklisteGrappen({ weeks: WEEKS })[0];
  const k = akteKonsolidieren(normAktenRegister(null), { gruppe, kunde: KUNDE, jahr: "2026" });
  const bund = postfachDerGruppe(WEEKS, gruppe);
  const entwurf = checklisteEntwurf(bund, { akte: k.eintrag.nummer });
  const dok = neuesDokument({
    id: "dok-u3-1", vorlage: entwurf.vorlage, vorlageVersion: entwurf.vorlageVersion,
    akte: entwurf.akte, baustelle: entwurf.baustelle, zeitraum: entwurf.zeitraum,
    felder: entwurf.felder, tabellen: entwurf.tabellen, zuErgaenzen: entwurf.zuErgaenzen,
    jetzt: "2026-09-29T08:00:00.000Z", erstelltVon: "Prüfer",
  });
  return { gruppe, register: k.register, akte: k.eintrag, bund, entwurf, dok,
    gabarit: checklisteGabarit(entwurf.jahr) };
}

// ============================================================
describe("U3 chaîne · le PDF se MESURE avant de s'écrire", () => {
  it("le plan nomme chaque bloc, sa page et son y — et RIEN ne déborde", async () => {
    const { gabarit, dok } = dossier();
    const plan = await messeDokumentPdf(gabarit, dok);
    expect(plan.ueberlaeufe, "un débordement mesuré est un défaut, pas un détail")
      .toEqual([]);
    expect(plan.seiten, "une fiche de trois semaines tient sur plusieurs pages")
      .toBeGreaterThanOrEqual(2);
    for (const b of plan.bloecke) {
      expect(Number.isFinite(b.y), b.art).toBe(true);
      expect(b.seite, b.art).toBeGreaterThanOrEqual(1);
      expect(b.seite, b.art).toBeLessThanOrEqual(plan.seiten);
    }
  });

  // 30.09.2026 · Wortlaut 254 — une case par ligne de CETTE feuille : seize
  // lignes de contrôle, plus une par ligne de matériel (deux articles planifiés
  // en B, la ligne « entfällt » de A). Le PDF en dessine exactement autant.
  it("la colonne OK ne porte AUCUN texte : une case muette par ligne de contrôle", async () => {
    const { gabarit, dok, entwurf } = dossier();
    const plan = await messeDokumentPdf(gabarit, dok);
    const kaesten = plan.bloecke
      .filter((b) => b.art === "tabelleZeile")
      .flatMap((b) => b.zellen.filter((z) => z.kasten));
    expect(entwurf.okKaesten, "16 + 1 en A + 2 en B").toBe(19);
    expect(kaesten.length, "le PDF dessine les cases de SES lignes").toBe(okKaestenAnzahl(dok.tabellen));
    expect(kaesten.length).toBe(entwurf.okKaesten);
    expect(kaesten.every((z) => z.text === "" && !z.unbekannt),
      "une case ne dit ni « zu ergänzen » ni « OK »").toBe(true);
  });

  it("un libellé trop long pour sa colonne SERAIT signalé — le garde vit", async () => {
    const { gabarit, dok } = dossier();
    // DEUX colonnes : avec une seule, le poids est relatif à lui-même et la
    // colonne prend toute la largeur — le témoin n'aurait rien prouvé.
    const abime = { ...gabarit, kopf: [{ feld: "baustelle", label: "X" }], abschnitte: [
      { art: "tabelle", titel: "T", tabelle: "t", spalten: [
        { feld: "a", label: "A", gewicht: 0.3 }, { feld: "b", label: "B", gewicht: 12 }] }] };
    const dokAbime = { ...dok, tabellen: { t: [
      { a: "Baustellenkontrollprotokollnummernkreisbezeichnung", b: "kurz" }] } };
    const plan = await messeDokumentPdf(abime, dokAbime);
    expect(plan.ueberlaeufe.length, "le témoin positif : la mesure voit un débordement")
      .toBeGreaterThan(0);
  });
});

// ============================================================
describe("U3 chaîne · le PDF relu par pdfjs-dist", () => {
  it("c'est bien un PDF, paginé, et il porte les libellés de D2/D3", async () => {
    const { gabarit, dok } = dossier();
    const lu = await pdfLesen(await dokumentPdfBytes(gabarit, dok));
    expect(lu.kopf).toBe("%PDF-");
    expect(lu.seitenZahl).toBeGreaterThanOrEqual(2);
    // Les titres relevés fragment par fragment dans le gabarit vierge (D3 §1.2).
    for (const t of ["BAUSTELLEN-CHECKLISTE", "A.1 LEISTUNGSUMFANG", "A.2 PERSONAL",
      "A.3 DOKUMENTATION", "A.4 MATERIAL", "B.1 LEISTUNGSUMFANG", "B.2 PERSONAL",
      "B.3 DOKUMENTATION", "B.4 MATERIAL", "PERSONAL-ANLAGE", "EINSATZDETAILS"]) {
      expect(lu.text, t).toContain(t);
    }
    // 02.10.2026 · Wortlaut 336 — LA FEUILLE EST L'ORIGINAL DE LE PROPRIÉTAIRE. Les
    // colonnes sont donc les siennes, en capitales, telles que le vierge les
    // imprime — et non plus celles que la maison dessinait.
    for (const c of ["POSITION", "ANGABE", "NR. / STAND", "MATERIAL", "SOLL", "IST", "OK",
      "FUNKTION", "MITARBEITER", "UHRZEIT", "ANZ.", "STATUS", "BEZUG", "DATUM"]) {
      expect(lu.items, c).toContain(c);
    }
    // Les lignes imprimées d'avance sont celles de l'original, toutes.
    for (const l of ["Tätigkeit / Leistung", "Weitere Leistung", "Disposition", "Erdungsgarnitur", "Weiteres Material"]) {
      expect(lu.items, l).toContain(l);
    }
    // Et la pièce dit elle-même sur quel original elle sort.
    const a = await dokumentPdfAusgabe(gabarit, dok);
    expect(a.original).toBe("baustellen-checkliste");
    expect(a.formularSeiten, "les deux pages du formulaire").toBe(2);
    // 08.10.2026 · Wortlaut 451 : l'original de le propriétaire, et rien après lui.
    expect(a.beiblattSeiten, "aucune feuille annexe (Wortlaut 451)").toBe(0);
    expect(a.seiten).toBe(a.formularSeiten);
  });

  it("l'en-tête porte l'AKTE, la période et le donneur d'ordre — pas un exemple", async () => {
    const { gabarit, dok } = dossier();
    const lu = await pdfLesen(await dokumentPdfBytes(gabarit, dok));
    expect(lu.text).toContain("AKTE-2026-0001");
    expect(lu.text).toContain("03.08.2026 - 25.08.2026");
    expect(lu.text).toContain(`${KUNDE} ${ANR}`);
    expect(lu.text, "trois personnes, comptées au maximum d'un jour").toContain("200 HELFER (2)");
    expect(lu.text).toContain(NAME);
  });

  it("AUCUNE case cochée, AUCUNE signature, AUCUN nom de signataire", async () => {
    const { gabarit, dok } = dossier();
    const lu = await pdfLesen(await dokumentPdfBytes(gabarit, dok));
    // Aucun glyphe de case cochée, sous aucune de ses formes.
    for (const g of ["☑", "☒", "✓", "✔", "[x]", "[X]"]) {
      expect(lu.text.includes(g), g).toBe(false);
    }
    // Les trois zones de signature existent, et rien n'est écrit dedans :
    // le libellé sort SOUS le trait, et pas une date ne l'accompagne.
    // 08.10.2026 · Wortlaut 451 : ce sont les libellés de l'ORIGINAL, en
    // capitales ; la feuille de la maison qui les répétait ne suit plus.
    expect(lu.text).toContain("EINSATZLEITUNG");
    expect(lu.text).toContain("SICHERUNGSAUFSICHT (SA)");
    expect(lu.text).toContain("LAGERIST");
    expect(a451(await dokumentPdfAusgabe(gabarit, dok)), "aucune zone écrite par la maison").toEqual([]);
    expect(/Einsatzleitung[^\n]{0,40}(Anna|Bodo|Cem) Muster/.test(lu.text),
      "aucun nom n'est proposé comme signataire").toBe(false);
    expect(lu.text.includes("unterschrieben am"), "aucune date de signature").toBe(false);
  });

  it("la colonne IST reste « zu ergänzen », et la feuille dit pourquoi", async () => {
    const { gabarit, dok } = dossier();
    const lu = await pdfLesen(await dokumentPdfBytes(gabarit, dok));
    // Wortlaut 336 : sur l'original, une case inconnue reste VIDE. Le manque
    // ne disparaît pas pour autant : la feuille annexe le nomme.
    const a = await dokumentPdfAusgabe(gabarit, dok);
    expect(a.protokoll.geschrieben.filter((g) => /\.ist$/.test(g.ort)), "rien n'est écrit dans la colonne IST").toEqual([]);
    // 08.10.2026 · Wortlaut 451 (clause 450 étendue) : la liste « Noch zu
    // ergänzen » et l'avertissement des cases ne se joignent plus au PDF. Le
    // manque reste NOMMÉ dans le document (l'écran le montre), et ce que la
    // feuille aurait porté est rendu à l'écran (`ausserhalb`).
    expect(lu.text, "rien de la maison après l'original").not.toContain("Noch zu ergänzen");
    expect(lu.text).not.toContain("Ein leeres Kästchen ist kein OK");
    expect(offeneErgaenzungen(dok).length, "le manque est toujours nommé").toBeGreaterThan(0);
    expect(a.ausserhalb.abschnitte.map((x) => x.text || "").join(" "), "l'avertissement vit à l'écran")
      .toContain("Ein leeres Kästchen ist kein OK");
  });

  // 29.09.2026 · Wortlaut 246 — la section est celle de l'Auftrag : la mesure
  // de ce monde est étrangère, tout le matériel planifié entre en B, rangé par
  // sorte, et la section A s'imprime « entfällt ».
  it("la section de l'Auftrag porte le plan : le FA et le Sh2 en B, A « entfällt »", async () => {
    const { gabarit, dok } = dossier();
    const lu = await pdfLesen(await dokumentPdfBytes(gabarit, dok));
    // Wortlaut 254 : la ligne porte le NOM de l'article planifié, pas un
    // intitulé imprimé d'avance.
    expect(lu.items, "le Sh2 sur SA ligne, sous son nom du plan").toContain("SH2 Scheibe");
    expect(lu.items, "le FA du tiers, sous son nom du plan").toContain("FA Fremdbau 600");
    // Wortlaut 336 : la ligne imprimée « Sh 2 » de l'original est là, et
    // l'article planifié s'écrit SUR elle, sous son nom du plan.
    expect(lu.items, "la ligne imprimée de l'original").toContain("Sh 2");
    expect(lu.items).toContain("6 Stk");
    expect(lu.items, "la section qui tombe le dit sur la feuille").toContain("entfällt");
    expect(lu.items, "les 600 m de FA du tiers").toContain("600 m");
    expect(lu.text, "la firme étrangère est nommée, jamais « Josan »").toContain(FREMDFIRMA);
  });

  it("l'annexe Personal porte les trois salariés et leurs intervalles", async () => {
    const { gabarit, dok } = dossier();
    const lu = await pdfLesen(await dokumentPdfBytes(gabarit, dok));
    for (const p of LEUTE) expect(lu.text, p.name).toContain(p.name);
    expect(lu.text, "les trois plages, le trou respecté")
      .toContain("03.08. - 05.08., 10.08. - 14.08., 24.08. - 25.08.");
    expect(lu.text, "la Zweitfunktion se voit ici, pas au compte").toContain("200 HELFER / 250 BAE");
    expect(lu.text).toContain("07:00 - 19:00");
  });

  it("l'annexe s'ÉTEND : soixante personnes, aucune coupée, l'en-tête répété", async () => {
    // « sans coupe au nombre de lignes imprimées » (update 3). La vraie
    // question n'est pas « combien de lignes tient une page » mais « quelqu'un
    // disparaît-il ». Soixante est volontairement AU-DELÀ du réel : à vingt,
    // l'annexe tenait encore sur une page et l'assertion sur l'en-tête répété
    // ne mesurait rien — un banc vert qui n'avait rien prouvé.
    const viele = Array.from({ length: 60 }, (_, i) => ({
      name: `Muster ${String(i + 1).padStart(2, "0")}`, funktion: "200 ARB", zweit: "",
    }));
    const b = emptyBlock();
    b.addr = "Musterweg 1, 99999 Musterstadt";
    for (const d of [0, 1, 2, 3, 4]) {
      b.titles[d] = "Musterstrecke Breit";
      b.days[d] = { ...b.days[d], uhrzeit: "07:00-19:00", kunde: KUNDE, anr: "A-MUSTER-20" };
    }
    b.pers = viele.map((p) => person(p, [0, 1, 2, 3, 4]));
    const w = { tag: "14.09-20.09.26", monday: new Date(2026, 8, 14).toISOString(), blocks: [b] };
    const bund = postfachDerGruppe([w], checklisteGrappen({ weeks: [w] })[0]);
    const e = checklisteEntwurf(bund, { akte: "AKTE-2026-0020" });
    expect(e.tabellen.personal.length, "soixante lignes dans le modèle").toBe(60);

    const dok = neuesDokument({ id: "dok-u3-20", vorlage: e.vorlage, vorlageVersion: e.vorlageVersion,
      akte: e.akte, felder: e.felder, tabellen: e.tabellen, zuErgaenzen: e.zuErgaenzen,
      jetzt: "2026-09-29T08:00:00.000Z" });
    const gabarit = checklisteGabarit(e.jahr);
    const plan = await messeDokumentPdf(gabarit, dok);
    expect(plan.ueberlaeufe, "rien ne déborde non plus à soixante").toEqual([]);
    // L'en-tête du tableau SUIT ses lignes quand elles changent de page.
    const wiederholt = plan.bloecke.filter((x) => x.art === "tabelleKopf" && x.wiederholt);
    expect(wiederholt.length, "l'en-tête n'est pas répété — des lignes flottent sans colonnes")
      .toBeGreaterThan(0);

    const lu = await pdfLesen(await dokumentPdfBytes(gabarit, dok));
    for (const p of viele) expect(lu.text, p.name).toContain(p.name);
    expect(lu.text).toContain("200 HELFER (60)");
    expect(lu.text).toContain("14.09. - 18.09.");
  });

  it("le pied porte la version SUIVIE — le PDF vierge, jamais le DOCX", async () => {
    const { gabarit, dok } = dossier();
    const lu = await pdfLesen(await dokumentPdfBytes(gabarit, dok));
    // 08.10.2026 · Wortlaut 451 : la version est celle que l'ORIGINAL imprime
    // (« JOS-QM-CL-BAU-001 | V1.0 ») ; le pied de la maison ne suit plus.
    expect(CHECKLISTE_VORLAGE_VERSION.startsWith("V1.0")).toBe(true);
    expect(lu.text).toContain("JOS-QM-CL-BAU-001");
    expect(lu.text).toContain("V1.0");
    expect(lu.text).not.toContain("automatisch erzeugt");
    expect(dokumentDateiName(gabarit, dok)).toContain("AKTE-2026-0001");
    expect(dokumentDateiName(gabarit, dok)).toMatch(/\.pdf$/);
  });
});

// ============================================================
describe("U3 chaîne · un seul dossier, une version actualisée, la signée figée", () => {
  it("trois semaines ne font qu'UNE seule AKTE, et la seconde passe ne la double pas", () => {
    const { gruppe, register } = dossier();
    const zweite = akteKonsolidieren(register, { gruppe, kunde: KUNDE, jahr: "2026" });
    expect(zweite.neu, "la grappe retrouve son dossier, elle n'en ouvre pas un second").toBe(false);
    expect(zweite.register.eintraege.length).toBe(1);
    expect(zweite.eintrag.nummer).toBe("AKTE-2026-0001");
  });

  it("une quatrième semaine actualise le brouillon sans changer de dossier", () => {
    const { akte } = dossier();
    const plus = [...WEEKS, woche("31.08-06.09.26", new Date(2026, 7, 31).toISOString(), [0, 1, 2])];
    const gruppe2 = checklisteGrappen({ weeks: plus })[0];
    const e2 = checklisteEntwurf(postfachDerGruppe(plus, gruppe2), { akte: akte.nummer });
    expect(e2.felder.akte.wert, "le même dossier").toBe("AKTE-2026-0001");
    expect(e2.felder.zeitraum.wert, "la période s'allonge").toContain("02.09.2026");
    expect(e2.tabellen.personal[0].einsatzdatum, "une plage de plus")
      .toContain("31.08. - 02.09.");
    expect(gruppe2.wochen.length).toBe(4);
  });

  it("la version déjà signée reste identique, mot pour mot", async () => {
    const { gabarit, dok, akte } = dossier();
    // On fige la version 1 par la grammaire des états de C1 : sans pièce de
    // retour, « unterschrieben » est REFUSÉ — l'app ne signe pas. On ne peut
    // donc geler qu'en archivant, et c'est exactement le point : la version 1
    // ne bouge plus.
    const v1 = { ...dok, zustand: "unterschrieben",
      rueckgabe: { dateiId: "datei-erfunden-1", name: "Rückläufer.pdf", woche: "03.08-09.08.26", version: 1 } };
    const vorher = await pdfLesen(await dokumentPdfBytes(gabarit, v1));

    // La quatrième semaine arrive : une version NEUVE, reliée.
    const plus = [...WEEKS, woche("31.08-06.09.26", new Date(2026, 7, 31).toISOString(), [0, 1, 2])];
    const e2 = checklisteEntwurf(postfachDerGruppe(plus, checklisteGrappen({ weeks: plus })[0]),
      { akte: akte.nummer });
    const r = neueVersion(v1, { id: "dok-u3-2", jetzt: "2026-09-30T08:00:00.000Z", von: "Prüfer",
      felder: e2.felder, tabellen: e2.tabellen, zuErgaenzen: e2.zuErgaenzen });
    expect(r.refus, "une version neuve ne se refuse pas").toBeUndefined();
    expect(r.dokument.version).toBe(2);
    expect(r.dokument.wurzel).toBe(v1.wurzel);
    expect(r.dokument.rueckgabe, "un autre papier n'hérite pas de la pièce signée").toBeNull();

    const nachher = await pdfLesen(await dokumentPdfBytes(gabarit, v1));
    expect(nachher.text, "la version 1 n'a pas bougé d'un mot").toBe(vorher.text);
    const neu = await pdfLesen(await dokumentPdfBytes(gabarit, r.dokument));
    expect(neu.text).toContain("31.08. - 02.09.");
    expect(vorher.text.includes("31.08. - 02.09."), "et elle ne l'a jamais porté").toBe(false);
  });
});

// ============================================================
describe("U3 chaîne · une fiche incomplète ne sort pas", () => {
  it("sans Auftraggeber, la porte de l'envoi refuse et NOMME ce qui manque", () => {
    const b = emptyBlock();
    b.titles[0] = "Muster ohne Kunde";
    b.days[0] = { ...b.days[0], uhrzeit: "07:00-19:00", anr: "A-MUSTER-9" };
    b.pers = [person(LEUTE[0], [0])];
    const w = { tag: "07.09-13.09.26", monday: new Date(2026, 8, 7).toISOString(), blocks: [b] };
    const e = checklisteEntwurf(postfachDerGruppe([w], checklisteGrappen({ weeks: [w] })[0]),
      { akte: "AKTE-2026-0009" });
    const dok = neuesDokument({ id: "dok-u3-9", vorlage: e.vorlage, vorlageVersion: e.vorlageVersion,
      akte: e.akte, felder: e.felder, tabellen: e.tabellen, zuErgaenzen: e.zuErgaenzen,
      jetzt: "2026-09-29T08:00:00.000Z" });
    expect(dok.zustand, "un brouillon incomplet s'annonce à sa naissance").toBe("zu ergänzen");
    expect(offenePflicht(dok).map((o) => o.feld)).toContain("auftraggeber");
    const r = zustandSetzen(dok, Z_GESENDET, { jetzt: "2026-09-29T09:00:00.000Z" });
    expect(r.refus.code).toBe("pflichtfelder_offen");
    expect(r.refus.felder.join(" "), "le refus dit son motif").toContain("Auftraggeber");
  });
});
