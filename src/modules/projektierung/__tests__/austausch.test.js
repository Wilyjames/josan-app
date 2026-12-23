// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DE L'ÉCHANGE (austausch.js, austauschCsv.js)
//
//  ① aller-retour : export → import → le même plan calculé, un dossier NEUF ;
//  ② sans noms : aucun nom de personne ne sort ;
//  ③ ce qui n'entre pas : fichier abîmé, format, version, somme, champ
//     inconnu, valeur hors bornes, id déjà pris — chacun avec sa phrase ;
//  ④ un schéma plus ancien est migré ;
//  ⑤ les CSV : point-virgule, CRLF, virgule décimale, case vide sans valeur.
//  Personnes et plan inventés.
// ============================================================
import { describe, it, expect } from "vitest";
import { siplaModell } from "../siplaModell.js";
import { dossierAnlegen, korrigieren, optionSetzen, planVon } from "../dossier.js";
import { schulfall } from "./siplaFixture.js";
import { AUSTAUSCH_FORMAT, AUSTAUSCH_SCHEMA, dossierExport, dossierImport, exportText, kanonisch, pruefsummeVon, sha256Hex } from "../austausch.js";
import { druckText } from "../druckText.js";
import { austauschDateien, blaetterCsv, csvText, hinweiseCsv, schichtenCsv, stuecklisteCsv, tabelle31Csv } from "../austauschCsv.js";
import { AUSTAUSCH_TEXT, austauschText } from "../hinweisTextAustausch.js";

const PLANER = { id: "u-1", name: "Anton Erfunden" };
const ANDERE = { id: "u-9", name: "Berta Ausgedacht" };
const T = (n) => `2026-03-0${n}T10:00:00.000Z`;
const ok = (r) => { expect(r.fehler).toBeUndefined(); return r.dossier; };
function dossier() {
  let d = dossierAnlegen({ id: "d-1", modell: siplaModell(schulfall()), datei: { name: "plan.pdf", sha256: "abc" }, akteur: PLANER, zeit: T(1) }).dossier;
  d = ok(korrigieren(d, { gleis: "ngl1", feld: "vArbeitKmh", wert: 100, akteur: PLANER, zeit: T(2) }));
  d = ok(optionSetzen(d, { feld: "sicherheitszuschlagS", wert: 30, akteur: PLANER, zeit: T(2) }));
  return ok(optionSetzen(d, { feld: "planKmAbsteigend", wert: true, akteur: PLANER, zeit: T(2) }));
}
const rein = (json, mehr = {}) => dossierImport(json, { neueId: "d-neu", akteur: ANDERE, zeit: T(5), vorhandeneIds: ["d-1", "d-7"], ...mehr });
/** Un fichier retouché à la main, avec une somme recalculée (donc « honnête »). */
const mitSumme = (huelle, aendern) => { const h = JSON.parse(JSON.stringify(huelle)); aendern(h.inhalt.dossier, h); h.pruefsumme = pruefsummeVon(h.inhalt); return h; };

describe("PDF : arrondi vers le haut", () => {
  it("⌈…⌉ s'écrit en mots, jamais en « ? »", () => { expect(druckText("n = ⌈L ÷ 2a⌉ + 1")).toBe("n = aufgerundet (L ÷ 2a) + 1"); });
});
describe("la somme de contrôle", () => {
  it("SHA-256 : vecteurs de FIPS 180-4", () => {
    expect(sha256Hex("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    expect(sha256Hex("")).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
    expect(sha256Hex("abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq")).toBe("248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1");
  });
  it("l'ordre des clés ne change pas la somme", () => {
    expect(kanonisch({ b: 1, a: [2, { d: 3, c: undefined }] })).toBe('{"a":[2,{"d":3}],"b":1}');
    expect(pruefsummeVon({ a: 1, b: 2 })).toBe(pruefsummeVon({ b: 2, a: 1 }));
  });
});

describe("① aller-retour", () => {
  it("export → texte → import : le même plan calculé, dans un dossier neuf en entwurf", () => {
    const d = dossier();
    const huelle = dossierExport(d, { zeit: T(4) });
    expect(huelle).toMatchObject({ format: AUSTAUSCH_FORMAT, schema: AUSTAUSCH_SCHEMA, erzeugt: T(4), anonym: false });
    expect(huelle.pruefsumme).toMatch(/^sha256:[0-9a-f]{64}$/);
    const r = rein(exportText(huelle));
    expect(r.fehler).toBeUndefined();
    expect(planVon(r.dossier)).toEqual(planVon(d));
    expect(r.dossier).toMatchObject({ id: "d-neu", nummer: d.nummer, zustand: "entwurf", version: 1, pruefer: null, gepruefterPlan: null, planer: ANDERE, angelegt: T(5) });
    expect(r.dossier.herkunft).toMatchObject({ id: "d-1", zustand: "entwurf", version: 1, erzeugt: T(4), pruefsumme: huelle.pruefsumme, anonym: false });
    expect(r.dossier.spur).toHaveLength(1);
    expect(r.dossier.spur[0]).toMatchObject({ aktion: "importiert", von: ANDERE, zeit: T(5) });
    // La saisie garde son auteur et son heure d'origine.
    expect(r.dossier.korrekturen.ngl1.vArbeitKmh).toEqual({ wert: 100, von: PLANER, zeit: T(2) });
    expect(r.vorschau).toMatchObject({ nummer: d.nummer, gleise: 3, korrekturen: 1, quittungen: 0 });
    expect(r.vorschau.optionen.sort()).toEqual(["planKmAbsteigend", "sicherheitszuschlagS"]);
  });
  it("l'export ne touche pas le dossier, et l'objet passe aussi sans passer par le texte", () => {
    const d = dossier();
    const avant = JSON.stringify(d);
    const huelle = dossierExport(d, { zeit: T(4) });
    expect(JSON.stringify(d)).toBe(avant);
    expect(rein(huelle).dossier.optionen).toEqual(d.optionen);
  });
  it("un dossier contrôlé ailleurs entre en entwurf, et l'import le dit", () => {
    const d = { ...dossier(), zustand: "geprueft", version: 3, pruefer: { id: "u-2", name: "Cora Erdacht", zeit: T(3) }, gepruefterPlan: planVon(dossier()) };
    const r = rein(dossierExport(d, { zeit: T(4) }));
    expect(r.dossier).toMatchObject({ zustand: "entwurf", version: 1, pruefer: null, gepruefterPlan: null });
    expect(r.hinweise.map((h) => h.code)).toContain("austausch_pruefung_gilt_nicht");
    expect(r.vorschau.nichtUebernommen).toEqual(expect.arrayContaining(["pruefer", "gepruefterPlan", "spur"]));
  });
});

describe("② sans noms", () => {
  it("aucun nom ne sort ; les rôles restent distincts ; le plan est le même", () => {
    const d = { ...dossier(), pruefer: { id: "u-2", name: "Cora Erdacht", zeit: T(3) }, quittiert: { "x|ngl1": { von: ANDERE, zeit: T(3), bemerkung: "gelesen" } } };
    const huelle = dossierExport(d, { anonym: true, zeit: T(4) });
    const text = exportText(huelle);
    for (const name of ["Anton Erfunden", "Berta Ausgedacht", "Cora Erdacht", "u-1", "u-2", "u-9"]) expect(text).not.toContain(name);
    const a = huelle.inhalt.dossier;
    expect(a.planer).toEqual({ id: "rolle:planer", name: "Planer" });
    expect(a.pruefer).toEqual({ id: "rolle:pruefer", name: "Prüfer", zeit: T(3) });
    expect(a.quittiert["x|ngl1"]).toEqual({ von: { id: "rolle:person-1", name: "Person 1" }, zeit: T(3), bemerkung: "gelesen" });
    expect(a.spur.every((s) => s.von.id === "rolle:planer")).toBe(true);
    const r = rein(text);
    expect(r.herkunft.anonym).toBe(true);
    expect(planVon(r.dossier)).toEqual(planVon(dossier()));
    // L'acquittement visait une alerte que le plan ne porte pas : il ne suit pas.
    expect(r.dossier.quittiert).toEqual({});
    expect(r.hinweise).toContainEqual({ code: "austausch_quittung_verworfen", name: "x|ngl1" });
  });
});

describe("③ ce qui n'entre pas", () => {
  const huelle = dossierExport(dossier(), { zeit: T(4) });
  const text = exportText(huelle);
  it("fichier abîmé ou qui n'est pas du JSON", () => {
    expect(rein(text.slice(0, text.length / 2))).toEqual({ fehler: "datei_unlesbar" });
    expect(rein("Gleis;Sperrung\r\n")).toEqual({ fehler: "datei_unlesbar" });
    expect(rein("[1,2]")).toEqual({ fehler: "datei_unlesbar" });
    expect(rein(null)).toEqual({ fehler: "datei_unlesbar" });
  });
  it("autre format, version inconnue, version plus récente", () => {
    expect(rein({ ...huelle, format: "anderes" })).toEqual({ fehler: "format_unbekannt" });
    expect(rein({ ...huelle, schema: "2" })).toMatchObject({ fehler: "schema_unbekannt" });
    expect(rein({ ...huelle, schema: 0 })).toMatchObject({ fehler: "schema_unbekannt" });
    expect(rein({ ...huelle, schema: AUSTAUSCH_SCHEMA + 1 })).toEqual({ fehler: "schema_zu_neu", schema: AUSTAUSCH_SCHEMA + 1 });
  });
  it("somme fausse : un seul chiffre retouché suffit", () => {
    expect(rein(text.replace('"wert": 100', '"wert": 160'))).toEqual({ fehler: "pruefsumme_falsch" });
    expect(rein({ ...huelle, pruefsumme: "sha256:" + "0".repeat(64) })).toEqual({ fehler: "pruefsumme_falsch" });
    expect(rein({ ...huelle, pruefsumme: undefined })).toEqual({ fehler: "pruefsumme_falsch" });
  });
  it("champ inconnu : dans l'enveloppe, le dossier, les saisies, les réglages", () => {
    expect(rein({ ...huelle, extra: 1 })).toEqual({ fehler: "feld_unbekannt", feld: "extra" });
    expect(rein(mitSumme(huelle, (d) => { d.geheim = 1; }))).toEqual({ fehler: "feld_unbekannt", feld: "geheim" });
    expect(rein(mitSumme(huelle, (d) => { d.korrekturen.ngl1.erfunden = { wert: 1 }; }))).toEqual({ fehler: "feld_unbekannt", feld: "korrekturen.ngl1.erfunden" });
    expect(rein(mitSumme(huelle, (d) => { d.optionen.erfunden = 1; }))).toEqual({ fehler: "feld_unbekannt", feld: "optionen.erfunden" });
    expect(rein(mitSumme(huelle, (d) => { d.datei.inhalt = "JVBERi0"; }))).toEqual({ fehler: "dossier_ungueltig", feld: "datei" });
  });
  it("valeur hors bornes : les mêmes règles que l'écran (optionSetzen, korrigieren)", () => {
    expect(optionSetzen(dossier(), { feld: "sicherheitszuschlagS", wert: 5, akteur: PLANER, zeit: T(3) })).toEqual({ fehler: "wert_ausserhalb_regel" });
    expect(rein(mitSumme(huelle, (d) => { d.optionen.sicherheitszuschlagS = 5; }))).toEqual({ fehler: "wert_ausserhalb_regel", feld: "optionen.sicherheitszuschlagS", wert: 5 });
    expect(rein(mitSumme(huelle, (d) => { d.korrekturen.ngl1.vArbeitKmh.wert = -3; }))).toEqual({ fehler: "dossier_ungueltig", feld: "korrekturen.ngl1.vArbeitKmh" });
    expect(rein(mitSumme(huelle, (d) => { d.korrekturen.ngl9 = { vArbeitKmh: { wert: 80 } }; }))).toEqual({ fehler: "dossier_ungueltig", feld: "korrekturen.ngl9.vArbeitKmh" });
  });
  it("dossier incomplet", () => {
    expect(rein(mitSumme(huelle, (d) => { delete d.modell.kopf.nummer; }))).toMatchObject({ fehler: "dossier_ungueltig", feld: "modell.kopf.nummer" });
    expect(rein(mitSumme(huelle, (d) => { d.nummer = "XX9-26-99999"; }))).toMatchObject({ fehler: "dossier_ungueltig", feld: "nummer" });
    expect(rein(mitSumme(huelle, (d) => { d.zustand = "fertig"; }))).toMatchObject({ fehler: "dossier_ungueltig", feld: "zustand" });
  });
  it("jamais d'écrasement : l'id d'origine ou un id déjà pris est refusé ; pas d'auteur, pas d'import", () => {
    expect(rein(huelle, { neueId: "d-1" })).toEqual({ fehler: "id_vergeben" });
    expect(rein(huelle, { neueId: "d-7" })).toEqual({ fehler: "id_vergeben" });
    expect(rein(huelle, { neueId: "" })).toEqual({ fehler: "id_fehlt" });
    expect(rein(huelle, { akteur: null })).toEqual({ fehler: "akteur_fehlt" });
  });
  it("chaque refus a sa phrase allemande", () => {
    for (const r of [rein("x"), rein({ ...huelle, format: "a" }), rein({ ...huelle, schema: 9 }), rein({ ...huelle, pruefsumme: "x" }), rein({ ...huelle, extra: 1 }),
      rein(mitSumme(huelle, (d) => { d.optionen.sicherheitszuschlagS = 5; })), rein(huelle, { neueId: "d-1" }), rein(huelle, { akteur: null })]) {
      expect(AUSTAUSCH_TEXT[r.fehler]).toBeDefined();
      expect(austauschText(r)).toMatch(/^[A-ZÄÖÜ].*\.$/);
    }
    expect(austauschText({ fehler: "feld_unbekannt", feld: "geheim" })).toContain("geheim");
  });
});

describe("④ migration d'un schéma plus ancien", () => {
  it("schéma 1 : les anciens noms de réglages deviennent les noms courants, et restent dans les bornes", () => {
    const d = dossier();
    const alt = { ...JSON.parse(JSON.stringify(d)), optionen: { zuschlagS: 30, raeumzeitS: 10 } };
    delete alt.quittiert;
    const inhalt = { dossier: alt };
    const huelle = { format: AUSTAUSCH_FORMAT, schema: 1, erzeugt: T(4), anonym: false, pruefsumme: pruefsummeVon(inhalt), inhalt };
    const r = rein(huelle);
    expect(r.fehler).toBeUndefined();
    expect(r.dossier.optionen).toEqual({ sicherheitszuschlagS: 30, raeumzeitNglS: 10 });
    expect(r.hinweise).toContainEqual({ code: "austausch_schema_migriert", schema: 1 });
    expect(planVon(r.dossier)).toEqual(planVon({ ...d, optionen: { sicherheitszuschlagS: 30, raeumzeitNglS: 10 } }));
    const zuKlein = { dossier: { ...alt, optionen: { zuschlagS: 5 } } };
    expect(rein({ ...huelle, pruefsumme: pruefsummeVon(zuKlein), inhalt: zuKlein })).toMatchObject({ fehler: "wert_ausserhalb_regel", feld: "optionen.sicherheitszuschlagS" });
  });
});

describe("⑤ les CSV", () => {
  const d = dossier();
  const plan = planVon(d);
  const zeilen = (csv) => csv.split("\r\n").filter(Boolean).map((z) => z.split(";"));
  it("forme de la maison : point-virgule, CRLF jusqu'au bout, virgule décimale, formules désarmées", () => {
    const csv = csvText(["A", "B"], [[1.5, "x;y"], [null, "=SUMME(A1)"], [0, 'sagt "ja"']]);
    expect(csv).toBe('A;B\r\n1,5;"x;y"\r\n;\'=SUMME(A1)\r\n0;"sagt ""ja"""\r\n');
    for (const t of [tabelle31Csv(plan), blaetterCsv(plan), stuecklisteCsv(plan), schichtenCsv([])]) {
      expect(t.endsWith("\r\n")).toBe(true);
      expect(/[^\r]\n/.test(t)).toBe(false);
      expect(t.charCodeAt(0)).not.toBe(0xFEFF);
    }
  });
  it("Tabelle 3.1 : une ligne par voie, les valeurs du plan recalculé", () => {
    const t = zeilen(tabelle31Csv(plan));
    expect(t).toHaveLength(1 + plan.tabelle31.length);
    const s = plan.tabelle31.find((x) => x.gleis === "ngl1");
    const z = t.find((x) => x[0] === "Nachbargleis 1");
    expect(z[6]).toBe(String(s.frist));
    expect(z[7]).toBe(String(s.annaeherungsstrecke));
    expect(z[8]).toBe(s.signal);
  });
  it("feuilles et Stückliste : les km à la virgule, le nombre de Warngeber du calcul", () => {
    const b = plan.blaetter[0];
    const z = zeilen(blaetterCsv(plan))[1];
    expect(z[8]).toBe(b.links.beginnKm.toFixed(3).replace(".", ","));
    expect(z[14]).toBe(String(b.warngeber.gesamt));
    const st = zeilen(stuecklisteCsv(plan));
    expect(st.find((x) => x[2] === "Warngeber")[3]).toBe(String(b.stueckliste.warngeber.gesamt));
    expect(st.filter((x) => x[2].startsWith("Einschaltstelle"))).toHaveLength(b.stueckliste.einschaltstellen.length);
  });
  it("Hinweise et quittances ; Schichten", () => {
    const h = [{ code: "km_fehlt", art: "sperrend", gleis: "ngl1", quittiert: null },
      { code: "erfunden", art: "zu_quittieren", quittiert: { von: ANDERE, zeit: T(3), bemerkung: "mit Bauleitung geklärt; ok" } }];
    const t = hinweiseCsv(h).split("\r\n");
    expect(t[1].split(";").slice(0, 3)).toEqual(["km_fehlt", "sperrend", "Nachbargleis 1"]);
    expect(t[2]).toContain('Berta Ausgedacht;03.03.2026, 11:00;"mit Bauleitung geklärt; ok"');
    expect(schichtenCsv({ schichten: [{ datum: "2026-03-10", baustelle: "Musterstadt", imZeitraum: true }, { datum: null, baustelle: "", imZeitraum: null }] }))
      .toBe("Datum;Baustelle;Im Geltungszeitraum des Sicherungsplans\r\n10.03.2026;Musterstadt;Ja\r\n;;unbekannt\r\n");
  });
  it("tous les fichiers d'un dossier : un JSON relisible et cinq CSV, noms distincts", () => {
    const { dateien, hinweise } = austauschDateien(d, plan, { zeit: T(4), schichten: [] });
    expect(hinweise).toEqual([]);
    expect(dateien.map((x) => x.art)).toEqual(["dossier", "tabelle-3-1", "blaetter", "stueckliste", "hinweise", "schichten"]);
    expect(new Set(dateien.map((x) => x.name)).size).toBe(6);
    expect(dateien[0].name).toBe("projektierung_XX9-26-00001_v1.json");
    expect(rein(dateien[0].text).fehler).toBeUndefined();
    expect(austauschDateien(d, plan, { zeit: T(4), anonym: true }).dateien.map((x) => x.text).join("")).not.toContain("Anton Erfunden");
  });
});
