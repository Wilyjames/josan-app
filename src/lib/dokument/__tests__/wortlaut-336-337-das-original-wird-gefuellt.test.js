// ============================================================
//  02.10.2026 · Wortlaut 336 et 337 — LA PIÈCE SORT SUR LE FORMULAIRE ORIGINAL.
//  « ils doivent remplir surle pdf original » ; « les leistungsnachweis font la
//  meme chose...il nutilise pas le vorlage officiel..ca doit etre corriger ».
//
//  CE QUE CE BANC PROUVE, ET PAR QUOI : chaque pièce est PRODUITE par le vrai
//  moteur, puis RELUE par pdf.js. Les originaux sont ceux que l'application
//  sert (`src/assets/vorlagen/`), lus sur le disque.
//
//  CE QU'IL NE PROUVE PAS : qu'un texte tombe à l'œil dans sa case. Cela a été
//  REGARDÉ sur les cinq feuilles le 02.10.2026 ; un banc ne voit pas une
//  feuille. Il prouve que la bonne valeur est écrite à l'emplacement NOMMÉ,
//  et que ce qui doit rester vide le reste.
//
//  Les fixtures sont inventées, et elles le disent.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { emptyBlock } from "../../woche.js";
import { PAUSE_DEF, setPausenregel } from "../../lohn.js";
import { LNW_FWD, LNW_FSG, LNW_INFRAGO, AUSFALL_NACH_STATUS, normKunde } from "../../kunden.js";
import { lnwVorbereiten } from "../../lnw.js";
import { neuesDokument } from "../objekt.js";
import { dokumentPdfAusgabe, hatOriginal, BEIBLATT_UNTERTITEL, GEKUERZT_TITEL } from "../pdf.js";
import { originalSchluessel, ORIGINALE } from "../original/index.js";
import { vorlageLaden } from "../original/laden.js";
import { sicherText, passend } from "../original/werkzeug.js";
import { akteKonsolidieren, normAktenRegister } from "../../akte.js";
import { postfachDerGruppe, checklisteEntwurf, checklisteGrappen, checklisteGabarit } from "../../checkliste.js";
import { kontrolleGabarit, KONTROLLE_VORLAGE_ID } from "../../kontrolle.js";
import { PERSONAL_ZEILEN_JE_SEITE } from "../original/checkliste.js";

await import("jspdf");
const { PDFDocument, StandardFonts } = await import("pdf-lib");
const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

// Un PNG VALIDE d'un pixel. Une image fabriquée de travers fait tourner le
// décodeur sans fin : le premier essai de ce banc y est resté cinq minutes.
const STRICH = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

async function pdfLesen(bytes) {
  const doc = await pdfjs.getDocument({
    data: new Uint8Array(bytes), useWorkerFetch: false, isEvalSupported: false, disableFontFace: true,
  }).promise;
  const seiten = [];
  for (let i = 1; i <= doc.numPages; i += 1) {
    const p = await doc.getPage(i);
    const tc = await p.getTextContent();
    seiten.push({ breite: Math.round(p.view[2]), hoehe: Math.round(p.view[3]), text: tc.items.map((x) => String(x.str || "")).join(" ").replace(/\s+/g, " ") });
  }
  return { seitenZahl: doc.numPages, seiten, text: seiten.map((s) => s.text).join("\n") };
}
const sha = (b) => createHash("sha256").update(b).digest("hex");
const orte = (a) => Object.fromEntries(a.protokoll.geschrieben.map((g) => [g.ort, g.text]));

beforeEach(() => { setPausenregel(PAUSE_DEF()); });

// ------------------------------------------------------------
const KOPF = { baustelle: "P-Musterhalt", anr: "A-999001", pnr: "P-2026-77", sapIh: "5201260922", interneNr: "4711", auftraggeber: "Muster Bahn Nord GmbH" };
const MATERIAL = ["sh2", "eg", "fa", "gsmr"].map((artikel) => ({
  artikel, menge: artikel === "fa" ? 1 : artikel === "gsmr" ? 1 : 2, meter: artikel === "fa" ? 350 : undefined,
  von: "2026-06-15", bis: "2026-06-17", modus: "aufenthalt",
}));
function dreiTage() {
  const out = [];
  for (const d of ["2026-06-15", "2026-06-16", "2026-06-17"]) {
    out.push({ id: `S-${d}`, sid: `s1-s-${d}`, datum: d, name: "P-Sakra Muster", funktion: "150 SA", von: "22:00", bis: "06:30", status: "" });
    out.push({ id: `A-${d}`, sid: `s1-a-${d}`, datum: d, name: "P-01 Muşteriğ", funktion: "100 SI", von: "22:00", bis: "06:30", status: "" });
  }
  return out;
}
const istAlle = (es) => Object.fromEntries(es.map((e) => [e.id, { st: "ok", von: e.von, bis: e.bis }]));
function lnw(typ, zonen = []) {
  const kunde = normKunde({ name: "Muster Kunde", lnwTyp: typ, vorlageVersion: "erfunden", ausfallRegel: AUSFALL_NACH_STATUS });
  const es = dreiTage();
  const v = lnwVorbereiten({ kunde, einsaetze: es, ist: istAlle(es), kopf: KOPF, material: MATERIAL, akte: "AKTE-2026-0001" }).vorbereitungen[0];
  const dok = { ...neuesDokument({ id: `dok-${typ}`, jetzt: "2026-06-18T06:00:00.000Z", ...v.entwurf }),
    unterschriften: zonen.map((zone) => ({ zone, name: zone === "auftraggeber" ? "P-Bauer Max" : "P-Sakra Muster",
      zeit: "2026-06-18T05:10:00.000Z", bild: STRICH,
      angaben: zone === "auftraggeber" ? { organisation: "P-Auftraggeber AG" } : null })) };
  return { gabarit: v.gabarit, dok };
}

// ============================================================
describe("336/337 · les originaux que l'application sert", () => {
  it("chaque gabarit de sortie a son original, et un gabarit inconnu n'en a pas", async () => {
    expect(originalSchluessel({ id: "Baustellen-Checkliste" })).toBe("baustellen-checkliste");
    expect(originalSchluessel({ id: KONTROLLE_VORLAGE_ID })).toBe("interne-baustellenkontrolle");
    expect(originalSchluessel({ id: "LNW-FWD" })).toBe("lnw-fwd");
    expect(originalSchluessel({ id: "LNW-FSG" }), "le propriétaire : « le formulaire vierge pour fwd et fsg »").toBe("lnw-fwd");
    expect(originalSchluessel({ id: "LNW-INFRAGO" })).toBe("lnw-infrago");
    expect(originalSchluessel({ id: "Irgendwas" })).toBeNull();
    expect(originalSchluessel(null)).toBeNull();
    expect(await hatOriginal(checklisteGabarit())).toBe(true);
  });

  it("la Checkliste, la Kontrolle et le FWD servis sont les fichiers de le propriétaire, octet pour octet", () => {
    const paare = [
      ["baustellen-checkliste", "docs/UPDATES-13/vorlagen/Josan_Baustellen_Checkliste_TEMPLATE_LEER.pdf"],
      ["interne-baustellenkontrolle", "docs/UPDATES-13/vorlagen/JOS-QM-FB-IBK-001_V3.1_Interne-Baustellenkontrolle_aktuel.pdf"],
      ["lnw-fwd", "docs/UPDATES-13/vorlagen/LNW_Tagesnachweis_Protokoll_Personal_TEMPLATE_LEER.pdf"],
    ];
    for (const [k, quelle] of paare) {
      expect(sha(readFileSync(`src/assets/vorlagen/${k}.pdf`)), k).toBe(sha(readFileSync(quelle)));
    }
  });

  it("le vierge InfraGO ne porte plus la date résiduelle, et garde son libellé", async () => {
    const lu = await pdfLesen(await vorlageLaden("lnw-infrago"));
    expect(lu.seitenZahl).toBe(1);
    expect([lu.seiten[0].breite, lu.seiten[0].hoehe], "A4 paysage").toEqual([842, 595]);
    expect(lu.text).not.toContain("112.03.2026");
    expect(lu.text.split("Datum, Unterschrift:").length - 1, "les deux libellés, celui de la Sakra et celui du client").toBe(2);
    expect(lu.text).toContain("Sachlich richtig durch SAKRA:");
    expect(lu.text).toContain("*** Im Büro auszufüllen!!! ***");
  });

  it("les quatre originaux se chargent, et un nom inconnu LÈVE au lieu de retomber sur l'ancien dessin", async () => {
    for (const k of ORIGINALE) expect(String.fromCharCode(...(await vorlageLaden(k)).slice(0, 5)), k).toBe("%PDF-");
    await expect(vorlageLaden("gibt-es-nicht")).rejects.toThrow();
  });
});

// ============================================================
describe("337 · le Leistungsnachweis sur le formulaire officiel", () => {
  it("FWD : le formulaire FB B1-02-01, ses peignes, ses lignes, et rien dans les cases interdites", async () => {
    const { gabarit, dok } = lnw(LNW_FWD);
    const a = await dokumentPdfAusgabe(gabarit, dok, { erstelltAm: "18.06.2026" });
    expect(a.original).toBe("lnw-fwd");
    const lu = await pdfLesen(a.bytes);
    expect([lu.seiten[0].breite, lu.seiten[0].hoehe], "la page est celle du formulaire, A4 paysage").toEqual([842, 595]);
    expect(lu.seiten[0].text).toContain("FB B1-02-01");
    expect(lu.seiten[0].text).toContain("Gültig ab: 01.01.2024");
    expect(lu.seiten[0].text, "la feuille de la maison n'est plus la page 1").not.toContain("JOSAN-BAHNBETRIEB");
    const o = orte(a);
    expect(o.sap, "un signe par case").toBe("5201260922");
    expect(o.monatJahr).toBe("062026");
    expect(o.interneNr).toBe("4711");
    expect(o.baumassnahme).toBe("A-999001");
    expect(o.auftragnehmer).toBe("Josan GmbH");
    // La Sakra en tête, puis la ligne VIDE après chaque jour (règle 4).
    expect(o["blatt1.1.name"]).toContain("SAKRA");
    expect(o["blatt1.1.bemerkungen"]).toBe("2 x Sh2, 2 x EG, 350 m FA, 1 x GSM-R, Aufbau");
    expect(o["blatt1.2.bemerkungen"], "la remarque ne vit que sur la ligne de la Sakra").toBeUndefined();
    expect(Object.keys(o).filter((k) => k.startsWith("blatt1.3.")), "la ligne vide après le premier jour").toEqual([]);
    expect(o["blatt1.4.tagFwd"]).toBe("DI 16");
    // Ce qui reste vide par règle : la colonne de signature de chacun, et
    // toute zone que personne n'a signée.
    expect(Object.keys(o).filter((k) => /\.unterschrift$|^unterschrift\./.test(k))).toEqual([]);
    expect(a.protokoll.gekuerzt, "rien n'a été coupé").toEqual([]);
  }, 60000);

  it("FSG : le même formulaire, « FSG GmbH » dans la case de l'Auftragnehmer", async () => {
    const { gabarit, dok } = lnw(LNW_FSG);
    const a = await dokumentPdfAusgabe(gabarit, dok);
    expect(a.original).toBe("lnw-fwd");
    expect(orte(a).auftragnehmer).toBe("FSG GmbH");
  }, 60000);

  it("InfraGO : dix lignes au plus, les colonnes du bureau, WGH, EB et la Nr. restent vides", async () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const a = await dokumentPdfAusgabe(gabarit, dok, { erstelltAm: "18.06.2026" });
    expect(a.original).toBe("lnw-infrago");
    const o = orte(a);
    expect(o.monat).toBe("06");
    expect(o.jahr).toBe("2026");
    expect(o.auftraggeber).toBe("DB Infrago AG");
    expect(o.projekt).toBe("A-999001");
    expect(o.einsatzort).toBe("P-Musterhalt");
    expect(o["blatt1.1.gsmr"]).toBe("1");
    expect(o["blatt1.1.bemerkungen"]).toBe("2 x Sh2, 2 x EG, 1 x FA 350 m, Aufbau");
    const k = Object.keys(o);
    expect(k.filter((x) => /\.(wgh|eb|pkwKm|nk|sz)$/.test(x))).toEqual([]);
    // LN-ZUSCHLAG (Inhaber 30.10.2026) : SVS s'écrit sur chaque ligne de
    // personnel, dans sa colonne du formulaire.
    expect(o["blatt1.1.svs"]).toMatch(/^\d+(,\d+)?$/);
    expect(k.filter((x) => /lnNr/.test(x))).toEqual([]);
    expect(Math.max(...k.map((x) => Number((/^blatt\d+\.(\d+)\./.exec(x) || [0, 0])[1]))), "jamais au-delà de la dixième ligne")
      .toBeLessThanOrEqual(10);
    // Un nom que la police standard ne sait pas écrire ne fait pas tomber la pièce.
    expect(o["blatt1.2.name"]).toContain("Musterig");
  }, 60000);

  it("le repère 12 et la Sakra : chaque signature tombe dans SA case, et seulement si elle existe", async () => {
    const i = lnw(LNW_INFRAGO, ["sakra", "auftraggeber"]);
    const oi = orte(await dokumentPdfAusgabe(i.gabarit, i.dok));
    expect(oi["unterschrift.sakra.bild"]).toBe("(Unterschrift)");
    expect(oi["unterschrift.sakra.name"], "le nom en lettres, après la signature").toBe("P-Sakra Muster");
    expect(oi["unterschrift.auftraggeber.bild"]).toBe("(Unterschrift)");
    expect(oi["unterschrift.auftraggeber.name"], "ce que le client a déclaré, rien de déduit").toBe("P-Auftraggeber AG · P-Bauer Max");
    expect(oi["unterschrift.auftraggeber.datum"]).toBe("18.06.2026, 07:10");

    const f = lnw(LNW_FWD, ["auftraggeber", "vorgesetzter"]);
    const of = orte(await dokumentPdfAusgabe(f.gabarit, f.dok));
    expect(of["unterschrift.auftraggeber.bild"], "la case « Auftraggeber sachl. Richtig »").toBe("(Unterschrift)");
    expect(of["unterschrift.auftraggeber.name"]).toBe("P-Bauer Max");
    expect(of["unterschrift.vorgesetzter.bild"], "« Firmenintern geprüft »").toBe("(Unterschrift)");

    // Une seule zone signée : l'autre reste vide.
    const s = lnw(LNW_INFRAGO, ["sakra"]);
    const os = orte(await dokumentPdfAusgabe(s.gabarit, s.dok));
    expect(Object.keys(os).filter((k) => k.startsWith("unterschrift.auftraggeber"))).toEqual([]);
  }, 90000);

  // 08.10.2026 · Wortlaut 450 : « Ceci n a pas sa place » (le propriétaire, sur la
  // capture de la feuille annexe d'un Leistungsnachweis). Ce test disait le
  // contraire depuis le 02.10 : il dit maintenant la règle du 08.10.
  it("Wortlaut 450 : le Leistungsnachweis sort SANS feuille annexe, l'original seul", async () => {
    const { gabarit, dok } = lnw(LNW_INFRAGO);
    const a = await dokumentPdfAusgabe(gabarit, dok, { erstelltAm: "18.06.2026" });
    expect(a.beiblattSeiten).toBe(0);
    const lu = await pdfLesen(a.bytes);
    expect(lu.seitenZahl).toBe(a.formularSeiten);
    expect(lu.text).not.toContain(BEIBLATT_UNTERTITEL);
    expect(lu.text).not.toContain("Noch zu ergänzen");
    expect(lu.seiten[0].text, "le formulaire lui-même ne dit jamais « zu ergänzen »").not.toContain("zu ergänzen");
  }, 60000);
});

// ============================================================
describe("336 · la Checkliste et la Kontrolle sur leur original", () => {
  const woche = (leute, tage, mat = []) => {
    const b = emptyBlock();
    b.addr = "Musterweg 1, 99999 Musterstadt";
    for (const d of tage) {
      b.titles[d] = "Musterstrecke Nord";
      b.days[d] = { ...b.days[d], uhrzeit: "07:00-19:00", kunde: "Muster Infra AG", anr: "A-MUSTER-1",
        ap: "Muster Ansprech · 0000 000000", z: { eigentum: { massnahme: "josan", material: "josan", personal: "josan" } } };
    }
    b.pers = leute.map((p) => { const perDay = Array(7).fill(null).map(() => ({})); for (const d of tage) perDay[d] = { gemeldet: p, funktion: "200 ARB", zweitfunktion: "" }; return { perDay }; });
    b.mat = mat;
    return { tag: "03.08-09.08.26", monday: new Date(2026, 7, 3).toISOString(), blocks: [b] };
  };
  const checkliste = (leute, mat) => {
    const W = [woche(leute, [0, 1, 2], mat)];
    const gruppe = checklisteGrappen({ weeks: W })[0];
    const k = akteKonsolidieren(normAktenRegister(null), { gruppe, kunde: "Muster Infra AG", jahr: "2026" });
    const e = checklisteEntwurf(postfachDerGruppe(W, gruppe), { akte: k.eintrag.nummer });
    const dok = neuesDokument({ id: "dok-c", vorlage: e.vorlage, vorlageVersion: e.vorlageVersion, akte: e.akte, anr: e.anr,
      zeitraum: e.zeitraum, felder: e.felder, tabellen: e.tabellen, zuErgaenzen: e.zuErgaenzen, jetzt: "2026-09-29T08:00:00.000Z" });
    return { gabarit: checklisteGabarit(e.jahr), dok };
  };

  it("Checkliste : l'original JOS-QM-CL-BAU-001, le matériel sur la ligne de sa sorte, le reste en annexe", async () => {
    const { gabarit, dok } = checkliste(["Anna Muster", "Bodo Muster"], [
      { tag: 0, name: "FA Muster 600", menge: "600", einheit: "m" },
      { tag: 1, name: "SH2 Scheibe", artikelId: "std-sh2-scheibe", menge: "6", einheit: "Stk" },
      { tag: 1, name: "Erdungsgarnitur", menge: "2", einheit: "Stk" },
      { tag: 1, name: "Absperrband", menge: "3", einheit: "Rollen" },
    ]);
    const a = await dokumentPdfAusgabe(gabarit, dok, { erstelltAm: "29.09.2026" });
    expect(a.original).toBe("baustellen-checkliste");
    expect(a.formularSeiten).toBe(2);
    const lu = await pdfLesen(a.bytes);
    expect([lu.seiten[0].breite, lu.seiten[0].hoehe], "A4 portrait").toEqual([595, 842]);
    expect(lu.seiten[0].text).toContain("JOS-QM-CL-BAU-001 | V1.0");
    const o = orte(a);
    expect(o.baustelle).toBe("Musterstrecke Nord");
    expect(o.akte).toBe("AKTE-2026-0001 | 03.08.2026 - 05.08.2026");
    expect(o["a4.FA.soll"]).toBe("600 m");
    expect(o["a4.FA.name"], "le nom du plan, à la suite du libellé imprimé").toBe("FA Muster 600");
    // La section A n'imprime ni Sh 2 ni Erdung : deux lignes « Weiteres Material ».
    expect(o["a4.Weiteres Material.soll"]).toBeDefined();
    expect(Object.keys(o).filter((k) => /\.ist$/.test(k)), "IST reste vide").toEqual([]);
    expect(Object.keys(o).filter((k) => k.startsWith("unterschrift.")), "aucune signature fabriquée").toEqual([]);
    // 08.10.2026 · Wortlaut 451 : plus de feuille annexe après l'original. Le
    // troisième article sans ligne n'est pas perdu : il est rendu à l'écran
    // (`ausserhalb`), nommé, et le PDF n'a que les pages du formulaire.
    expect(a.beiblattSeiten).toBe(0);
    expect(lu.seiten.length).toBe(a.formularSeiten);
    expect(lu.text).not.toContain("Geplantes Material ohne eigene Zeile im Formular");
    expect(a.ausserhalb.tabellen.material_ohne_zeile.map((m) => m.material).join(" ")).toContain("Absperrband");
    for (const g of ["☑", "☒", "✓", "✔"]) expect(lu.text.includes(g), g).toBe(false);
  }, 60000);

  it("Checkliste : quarante personnes reprennent la page 2 de l'original, personne ne disparaît", async () => {
    const leute = Array.from({ length: 40 }, (_, i) => `Muster ${String(i + 1).padStart(2, "0")}`);
    const { gabarit, dok } = checkliste(leute, []);
    const a = await dokumentPdfAusgabe(gabarit, dok);
    expect(a.formularSeiten).toBe(1 + Math.ceil(40 / PERSONAL_ZEILEN_JE_SEITE));
    const lu = await pdfLesen(a.bytes);
    for (const p of leute) expect(lu.text, p).toContain(p);
    for (let s = 1; s < a.formularSeiten; s += 1) expect(lu.seiten[s].text, `page ${s + 1}`).toContain("PERSONAL-ANLAGE");
  }, 60000);

  it("Kontrolle : la section 1 est remplie, les champs du contrôleur restent vides, aucune annexe ne suit (451)", async () => {
    const f = (wert) => ({ wert, schicht: "plan" });
    const dok = neuesDokument({ id: "dok-k", vorlage: KONTROLLE_VORLAGE_ID, vorlageVersion: "2.0", akte: "AKTE-2026-0001",
      felder: { baustelle: f("Musterstrecke Nord"), datum: f("28.09.2026"), ausfuehrende_firma: f("Josan GmbH"),
        sicherungsaufsicht: f("Anna Muster"), art_der_arbeiten: f("Gleisbau") },
      tabellen: { personal: [{ name: "Anna Muster", funktion: "150 SA", zweitfunktion: "", datum: "28.09.2026", uhrzeit: "07:00-19:00", ebene: "geplant", qualifikationen: "SA" }], massnahmen: [], kontakte: [] },
      zuErgaenzen: [], jetzt: "2026-09-29T08:00:00.000Z" });
    const a = await dokumentPdfAusgabe(kontrolleGabarit(null), dok, { erstelltAm: "29.09.2026" });
    expect(a.original).toBe("interne-baustellenkontrolle");
    expect(a.formularSeiten).toBe(2);
    const o = orte(a);
    expect(o.baustelle).toBe("Musterstrecke Nord");
    expect(o.sicherungsaufsicht).toBe("Anna Muster");
    expect(Object.keys(o).filter((k) => /^bemerkung_|^kontrolleur$|^ort_datum$|^unterschrift\./.test(k)),
      "ce qui appartient au contrôleur n'est pas écrit par la maison").toEqual([]);
    const lu = await pdfLesen(a.bytes);
    expect(lu.seiten[0].text).toContain("1. IDENTIFIKATION DER BAUSTELLE UND DER KONTROLLE");
    expect(lu.seiten[1].text).toContain("9. ABSCHLUSS UND UNTERSCHRIFTEN");
    // 08.10.2026 · Wortlaut 451 : les annexes de la maison ne suivent plus le
    // formulaire ; elles restent à l'écran (`ausserhalb`).
    expect(lu.seiten.length).toBe(2);
    expect(lu.text).not.toContain("nicht Teil der Vorlage");
    expect(a.ausserhalb.abschnitte.map((x) => x.titel || "")).toContain("Anlage A — Personal und Qualifikationen (nicht Teil der Vorlage)");
  }, 60000);
});

// ============================================================
describe("336/337 · on mesure avant d'écrire", () => {
  it("un texte trop long est réduit, replié, puis coupé EN LE DISANT ; pour la Kontrolle, l'écran le porte entier (451)", async () => {
    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    expect(passend(font, "kurz", { max: 100 })).toMatchObject({ size: 8, zeilen: ["kurz"], gekuerzt: false });
    const lang = "Baustellenkontrollprotokoll " .repeat(12).trim();
    const m = passend(font, lang, { max: 60, size: 8, min: 5.5, zeilenMax: 2 });
    expect(m.gekuerzt, "le témoin positif : la mesure voit ce qui ne tient pas").toBe(true);
    expect(m.zeilen.length).toBe(2);
    expect(m.zeilen[1].endsWith("…")).toBe(true);
    for (const z of m.zeilen) expect(font.widthOfTextAtSize(z, m.size)).toBeLessThanOrEqual(60);
    // Sous `umbruchAb`, une case basse ne prend deux lignes qu'en petit corps.
    expect(passend(font, "Musterstrecke Nord Musterweg", { max: 80, size: 8, min: 5, zeilenMax: 2, umbruchAb: 5.5 }).size).toBeLessThanOrEqual(8);

    const f = (wert) => ({ wert, schicht: "plan" });
    const dok = neuesDokument({ id: "dok-k2", vorlage: KONTROLLE_VORLAGE_ID, vorlageVersion: "2.0",
      felder: { baustelle: f(lang) }, tabellen: { personal: [], massnahmen: [], kontakte: [] }, zuErgaenzen: [],
      jetzt: "2026-09-29T08:00:00.000Z" });
    const a = await dokumentPdfAusgabe(kontrolleGabarit(null), dok);
    expect(a.protokoll.gekuerzt.map((g) => g.ort)).toEqual(["baustelle"]);
    const lu = await pdfLesen(a.bytes);
    // 08.10.2026 · Wortlaut 451 : pas de feuille « gekürzt » jointe à la
    // Kontrolle ; le texte entier est rendu à l'écran.
    expect(lu.text).not.toContain(GEKUERZT_TITEL);
    expect(a.ausserhalb.gekuerzt.map((g) => g.text)).toEqual([lang]);
  }, 60000);

  it("un signe que la police ne porte pas garde sa lettre de base, et ne fait rien tomber", async () => {
    const pdf = await PDFDocument.create();
    const font = await pdf.embedFont(StandardFonts.Helvetica);
    expect(sicherText(font, "Çağlarşen Łukasz Țăran")).toBe("Çaglarsen Lukasz Taran");
    expect(sicherText(font, "Müller  Größe")).toBe("Müller Größe");
    expect(sicherText(font, null)).toBe("");
  });
});
