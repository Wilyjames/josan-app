// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DU CONTRÔLE DE LA PLANIFICATION
//  (planKontrolle.js, hinweisTextKontrolle.js, le geste schichtAusPlan,
//  le bloc du détail d'une Schicht et le bloc « Planung aus dem Sicherungsplan »)
//
//  Ordre du propriétaire : « chaque planification commence par le SiPla, et un
//  système contrôle si la planification respecte les conditions du SiPla. »
//
//  Le plan inventé (szenarienFixture.js) : XX9-26-00001, gültig 09.03.2026
//  08:00 – 20.03.2026 17:00, Abschnitt 1.4 « 09.03.2026 / 08:00 Uhr -
//  20.03.2026 / 17:00 Uhr », km 12,4 – 13 (Annäherung comprise 11,56 – 13,84),
//  voie voisine en mesure 5 → un poste à Handschalter de chaque côté.
//  Besoin à la main : 1 SA (au moins), 1 ATWS BED (au moins), 2 × 425 ;
//  matériel : 1 Zentrale, 2 Warngeber (Funk), 2 Handschalter, 2 Sh 2.
//  Personnes et semaines inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyBlock } from "../../../lib/woche.js";
import { dossierMit, PLANER } from "./szenarienFixture.js";
import { planVon } from "../dossier.js";
import { OFFEN_CODES, detailWoche, materialAmTag, planKontrolle, schichtKontrolle, sollvorgaben, uhrzeitAusPlan } from "../planKontrolle.js";
import { schichtAusPlan, schichtenLesen } from "../wochenplan.js";
import { KONTROLLE_TEXT, abweichungenAufteilung, kontrolleSatz, urteilWort } from "../hinweisTextKontrolle.js";
import { HINWEIS_TEXT } from "../hinweisText.js";

globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.document = globalThis.document || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
globalThis.sessionStorage = globalThis.sessionStorage || globalThis.localStorage;
const { default: SchichtProjektierung, KontrolleBlock } = await import("../components/SchichtProjektierung.jsx");
const { default: PlanungAusSipla } = await import("../components/PlanungAusSipla.jsx");

const NR = "XX9-26-00001";
const ZEIT = "2026-03-05T10:00:00.000Z";
const entwurf = () => dossierMit({}).dossier;
const geprueft = (d = entwurf()) => ({ ...d, zustand: "geprueft", pruefer: { id: "u-2", name: "Prüferin Banc", zeit: ZEIT }, gepruefterPlan: planVon(d, { haus: {} }), spur: [...d.spur, { aktion: "zur_pruefung", zeit: ZEIT }, { aktion: "geprueft", zeit: ZEIT }] });
const VOLL = [["150 SA", "Anna Beispiel"], ["400 ATWS BED", "Emil Probe"], ["425 WS HFE", "Bert Muster"], ["425 WS HFE", "Cem Probe"]];
const slug = (n) => n.toLowerCase().replace(/\s+/g, "-");
const titel = (name, code) => ({ id: `q-${slug(name)}-${code}`, maId: slug(name), name: `Nachweis ${code}`, ablauf: "2027-12-31", fuerFunktionen: [code] });
const QUALIS = [titel("Anna Beispiel", "150"), titel("Emil Probe", "400"), titel("Bert Muster", "425"), titel("Cem Probe", "425")];
const MAT = [["Zentrale", 1], ["Warngeber", 2], ["Handschalter", 2], ["SH2 Scheibe", 2]];

/** Une semaine d'un Kasten : la Schicht au jour `tag`, son personnel, son matériel. */
function woche({ montag = "2026-03-09", tag = 1, uhrzeit = "08:00-16:00", z = { sipla: NR }, pers = VOLL, mat = MAT, name = "Musterstadt Gleismessung km 12,5" } = {}) {
  const b = emptyBlock();
  b.titles = Array(7).fill(name);
  b.days[tag] = { ...b.days[tag], uhrzeit, z };
  b.pers = pers.map(([funktion, gemeldet]) => ({ perDay: Array(7).fill(null).map(() => ({ funktion, gemeldet, abgerechnet: "", auto: "" })) }));
  b.mat = mat.map(([name2, menge]) => ({ tag, name: name2, menge: String(menge), einheit: "Stück" }));
  return [{ tag: "W1", monday: new Date(`${montag}T00:00:00`), blocks: [b] }];
}
const pruefe = (mehr = {}, { dossier = geprueft(), heute = "2026-03-01", qualis = QUALIS, tag = 1 } = {}) => schichtKontrolle({ dossier, schicht: { weekTag: "W1", bi: 0, tag }, weeks: woche({ tag, ...mehr }), qualis, heute, haus: {} });
const zeilen = (k) => k.themen.flatMap((t) => t.zeilen.map((z) => ({ ...z, thema: t.thema })));
const mit = (k, code) => zeilen(k).filter((z) => z.code === code);
const SAETZE = [];
const saetze = (k) => { const s = zeilen(k).map(kontrolleSatz); SAETZE.push(...s); return s; };

describe("① une Schicht conforme", () => {
  it("dossier geprüft, Schicht le 10.03 de 08:00 à 16:00, personnel complet et titré, matériel complet → entspricht", () => {
    const k = pruefe();
    saetze(k);
    expect(k.urteil).toBe("entspricht");
    expect(k.zaehler.abweichungen).toBe(0);
    // 3 rôles demandés, tous couverts ; 4 personnes, toutes titrées.
    expect(mit(k, "rolle_gedeckt").map((z) => [z.rolle, z.ist, z.soll])).toEqual([["sicherungsaufsicht", 1, 1], ["bediener_warnsystem", 1, 1], ["posten_handschalter", 2, 2]]);
    expect(mit(k, "person_qualifiziert")).toHaveLength(4);
    // 4 positions chiffrées, toutes posées au Kasten.
    expect(mit(k, "material_gedeckt").map((z) => [z.position, z.ist])).toEqual([["Zentrale", 1], ["Warngeber (Funk)", 2], ["Handschalter", 2], ["Sh 2 Wärterhaltscheibe", 2]]);
    expect(mit(k, "in_geltung")).toHaveLength(1);
    expect(mit(k, "in_arbeitszeit")).toHaveLength(1);
    expect(mit(k, "dossier_geprueft")).toHaveLength(1);
    // « km 12,5 » dans le nom du Kasten : dans 11,56 – 13,84.
    expect(mit(k, "km_gleis_passt")).toHaveLength(1);
    // Les postes (Signalhorn, Fahne, Lampe) n'ont pas de nombre : réserve dite, pas d'écart.
    expect(k.vorbehalte).toContain("material_soll_offen");
    expect(kontrolleSatz(mit(k, "rolle_gedeckt")[2])).toBe("Sicherungsposten mit Handschalter: 2 von 2 gesetzt (Qualifikation 425 WS HFE).");
  });
});

describe("② hors Gültigkeit : le jour, puis l'heure", () => {
  it("le 23.03 (lundi après le 20.03) → schicht_nach_geltung, Abweichung", () => {
    const k = pruefe({ montag: "2026-03-23", tag: 0 }, { tag: 0 });
    saetze(k);
    expect(k.urteil).toBe("abweichung");
    const z = mit(k, "schicht_nach_geltung")[0];
    expect(z).toMatchObject({ stufe: "abweichung", thema: "gueltigkeit", datum: "2026-03-23", bis: "2026-03-20" });
    expect(kontrolleSatz(z)).toBe("Die Schicht am 23.03.2026 liegt nach dem Außerkrafttreten des Sicherungsplans am 20.03.2026.");
  });
  it("le 09.03 à 07:00 : le plan entre en vigueur à 08:00 → schicht_beginn_vor_inkrafttreten", () => {
    const k = pruefe({ tag: 0, uhrzeit: "07:00-15:00" }, { tag: 0 });
    saetze(k);
    expect(k.urteil).toBe("abweichung");
    expect(kontrolleSatz(mit(k, "schicht_beginn_vor_inkrafttreten")[0])).toBe("Die Schicht beginnt um 07:00 Uhr, der Sicherungsplan tritt erst um 08:00 Uhr in Kraft.");
  });
});

describe("③ personnel", () => {
  it("SA et un seul 425 : il manque le Bediener (0 de ≥ 1) et un 425 (1 de 2)", () => {
    const k = pruefe({ pers: [["150 SA", "Anna Beispiel"], ["425 WS HFE", "Bert Muster"]] });
    saetze(k);
    expect(k.urteil).toBe("abweichung");
    // 2 rôles en manque = 2 écarts de personnel.
    expect(mit(k, "rolle_fehlt").map((z) => [z.rolle, z.ist, z.soll, z.fehlt])).toEqual([["bediener_warnsystem", 0, 1, 1], ["posten_handschalter", 1, 2, 1]]);
    expect(kontrolleSatz(mit(k, "rolle_fehlt")[1])).toBe("Sicherungsposten mit Handschalter: 1 von 2 gesetzt, es fehlt 1 (Qualifikation 425 WS HFE).");
  });
  it("Cem Probe sans titre 425 dans le registre lu → Abweichung nommée", () => {
    const k = pruefe({}, { qualis: QUALIS.filter((q) => q.maId !== "cem-probe") });
    saetze(k);
    expect(k.urteil).toBe("abweichung");
    const z = mit(k, "person_ohne_qualifikation");
    expect(z).toHaveLength(1);
    expect(kontrolleSatz(z[0])).toBe("Cem Probe: für 425 WS HFE ist kein gültiger Nachweis hinterlegt. Nachweis eintragen oder Person ersetzen.");
  });
  it("la MÊME Schicht : 4 écarts avec le registre complet, 7 avec un registre lu mais vide — et le titre dit pourquoi", () => {
    // Un 425 de moins ; au Kasten : la Zentrale et 1 Warngeber sur 2, ni Handschalter ni Sh 2.
    const schicht = { pers: VOLL.slice(0, 3), mat: [["Zentrale", 1], ["Warngeber", 1]] };
    const voll = pruefe(schicht);
    expect(voll.urteil).toBe("abweichung");
    expect(voll.zaehler.abweichungen).toBe(4);
    expect(voll.zaehler.jeThema).toEqual({ personal: 1, material: 3 });
    expect(voll.zaehler.nachweise).toBe(0);
    expect(abweichungenAufteilung(voll.zaehler)).toBe("Personal 1, Material 3");
    // Registre lu mais vide : les trois personnes posées n'ont aucun justificatif → 3 écarts de plus, rien d'autre ne change.
    const leer = pruefe(schicht, { qualis: [] });
    expect(leer.zaehler.abweichungen).toBe(7);
    expect(leer.zaehler.jeThema).toEqual({ personal: 4, material: 3 });
    expect(leer.zaehler.nachweise).toBe(3);
    expect(mit(leer, "person_ohne_qualifikation").map((z) => z.name)).toEqual(["Anna Beispiel", "Emil Probe", "Bert Muster"]);
    expect(abweichungenAufteilung(leer.zaehler)).toBe("Personal 4, Material 3 · davon 3 ohne gültigen Nachweis im Qualifikationsregister");
    const ohneNachweise = (k) => zeilen(k).filter((z) => !["person_ohne_qualifikation", "person_qualifiziert"].includes(z.code)).map(kontrolleSatz);
    expect(ohneNachweise(leer)).toEqual(ohneNachweise(voll));
    // Registre non lu : personne n'est jugée, on retrouve 4, et le contrôle le dit.
    const ungelesen = pruefe(schicht, { qualis: null });
    expect(ungelesen.zaehler.abweichungen).toBe(4);
    expect(ungelesen.zaehler.nachweise).toBe(0);
    expect(mit(ungelesen, "qualis_nicht_gelesen")).toHaveLength(1);
    // Sans écart : pas de décompte.
    expect(abweichungenAufteilung(pruefe().zaehler)).toBe("");
    expect(abweichungenAufteilung(null)).toBe("");
    // À l'écran : le décompte sous le titre.
    const html = renderToStaticMarkup(createElement(KontrolleBlock, { kontrolle: leer }));
    expect(html).toContain("7 Abweichungen vom Sicherungsplan");
    expect(html).toContain('data-anker="projektierung.kontrolle.aufteilung">Personal 4, Material 3 · davon 3 ohne gültigen Nachweis im Qualifikationsregister<');
    expect(renderToStaticMarkup(createElement(KontrolleBlock, { kontrolle: pruefe() }))).not.toContain("projektierung.kontrolle.aufteilung");
  });
  it("registre non lu : personne n'est jugée, le vert porte un Vorbehalt", () => {
    const k = pruefe({}, { qualis: null });
    expect(k.urteil).toBe("entspricht");
    expect(k.vorbehalte).toContain("qualis_nicht_gelesen");
  });
});

describe("④ matériel", () => {
  it("sans Sh 2 et un seul Handschalter → deux écarts de matériel", () => {
    const k = pruefe({ mat: [["Zentrale", 1], ["Warngeber", 2], ["Handschalter", 1]] });
    saetze(k);
    expect(k.urteil).toBe("abweichung");
    // Handschalter 1 de 2 (manque 1) ; Sh 2 : 0 de 2.
    expect(mit(k, "material_fehlt").map((z) => [z.position, z.ist, z.soll, z.fehlt])).toEqual([["Handschalter", 1, 2, 1], ["Sh 2 Wärterhaltscheibe", 0, 2, 2]]);
    expect(kontrolleSatz(mit(k, "material_fehlt")[1])).toBe("Sh 2 Wärterhaltscheibe: 0 von 2 Stück eingetragen, es fehlen 2 Stück.");
  });
  it("aucune ligne de matériel : un Hinweis honnête, pas d'écart", () => {
    const k = pruefe({ mat: [] });
    expect(mit(k, "material_nicht_eingetragen")).toHaveLength(1);
    expect(zeilen(k).filter((z) => z.thema === "material" && z.stufe === "abweichung")).toEqual([]);
  });
});

describe("⑤ l'état du dossier", () => {
  it("dossier en Entwurf, Schicht le lendemain → Abweichung (Frist 1 Tag)", () => {
    const k = pruefe({}, { dossier: entwurf(), heute: "2026-03-09" });
    saetze(k);
    expect(k.urteil).toBe("abweichung");
    expect(mit(k, "dossier_nicht_geprueft_schicht_steht_an")[0]).toMatchObject({ stufe: "abweichung", zustand: "entwurf" });
  });
  it("dossier en Entwurf, Schicht dans neuf jours → Hinweis seulement", () => {
    const k = pruefe({}, { dossier: entwurf(), heute: "2026-03-01" });
    expect(mit(k, "dossier_nicht_geprueft")[0]).toMatchObject({ stufe: "hinweis" });
  });
});

describe("⑥ une Schicht qui ne dit rien", () => {
  it("seulement le numéro du plan : des Hinweise « nicht eingetragen », aucun écart, verdict ouvert", () => {
    const k = pruefe({ uhrzeit: "", pers: [], mat: [], name: "" });
    saetze(k);
    expect(k.zaehler.abweichungen).toBe(0);
    expect(k.urteil).toBe("offen");
    expect(k.offen).toEqual(expect.arrayContaining(["schichtzeit_fehlt", "rolle_nicht_eingetragen"]));
    expect(mit(k, "rolle_nicht_eingetragen")).toHaveLength(3);
    expect(mit(k, "material_nicht_eingetragen")).toHaveLength(1);
    expect(mit(k, "km_gleis_nicht_eingetragen")).toHaveLength(1);
    expect(OFFEN_CODES).toContain("rolle_nicht_eingetragen");
  });
});

describe("⑦ l'ensemble, les Sollvorgaben, le geste « Schicht im Wochenplan anlegen »", () => {
  it("planKontrolle : compteurs, et les jours de la Gültigkeit sans Schicht ne sont qu'un Hinweis", () => {
    const k = planKontrolle({ dossier: geprueft(), weeks: woche(), qualis: QUALIS, heute: "2026-03-01", haus: {} });
    expect(k.zaehler).toMatchObject({ schichten: 1, entsprechen: 1, abweichungen: 0, offen: 0 });
    // 09.03 → 20.03 = 12 jours, dont 1 avec Schicht.
    expect(k.hinweise.find((h) => h.code === "tage_ohne_schicht")).toMatchObject({ stufe: "hinweis", anzahl: 11 });
    expect(k.soll.personal.map((r) => [r.rolle, r.anzahl, r.qualifikation])).toEqual([["sicherungsaufsicht", 1, "150 SA / 175 SA W"], ["bediener_warnsystem", 1, "400 ATWS BED"], ["posten_handschalter", 2, "425 WS HFE"]]);
  });
  it("schichtAusPlan crée un Kasten pré-rempli, sans personne, et le contrôle dit ce qui manque", () => {
    const soll = sollvorgaben({ dossier: geprueft(), haus: {} });
    const weeks = [{ tag: "W1", monday: new Date("2026-03-09T00:00:00"), blocks: [] }];
    const r = schichtAusPlan({ soll, datum: "2026-03-11", heute: "2026-03-01", weeks, darf: true, akteur: PLANER.name });
    expect(r).toMatchObject({ weekTag: "W1", tag: 2 });
    r.mutator(weeks[0]);
    const b = weeks[0].blocks[0];
    expect(b.pers).toEqual([]);
    expect(b.days[2].z.sipla).toContain(NR);
    expect(b.days[2].z.unterlagen).toContain(`Sicherungsplan ${NR}`);
    expect(b.addr).toContain("km 11,56 – 13,84");
    // 1.4 dit une période de plusieurs jours : l'heure n'est pas déduite.
    expect(b.days[2].uhrzeit).toBe("");
    expect(schichtenLesen(weeks)).toHaveLength(1);
    const k = schichtKontrolle({ dossier: geprueft(), schicht: { weekTag: "W1", bi: 0, tag: 2 }, weeks, qualis: QUALIS, heute: "2026-03-01", haus: {} });
    expect(mit(k, "rolle_nicht_eingetragen")).toHaveLength(3);
    expect(k.zaehler.abweichungen).toBe(0);
  });
  it("le geste refuse : exemple, sans droit, sans acteur, hors Gültigkeit, passé, semaine non chargée", () => {
    const soll = sollvorgaben({ dossier: geprueft(), haus: {} });
    const weeks = [{ tag: "W1", monday: new Date("2026-03-09T00:00:00"), blocks: [] }];
    const basis = { soll, datum: "2026-03-11", heute: "2026-03-01", weeks, darf: true, akteur: "Planerin Banc" };
    expect(schichtAusPlan({ ...basis, beispiel: true }).fehler).toBe("anlegen_beispiel");
    expect(schichtAusPlan({ ...basis, darf: false }).fehler).toBe("anlegen_kein_recht");
    expect(schichtAusPlan({ ...basis, akteur: null }).fehler).toBe("anlegen_akteur_fehlt");
    expect(schichtAusPlan({ ...basis, datum: "2026-03-21" }).fehler).toBe("anlegen_ausserhalb_geltung");
    expect(schichtAusPlan({ ...basis, heute: "2026-03-12" }).fehler).toBe("anlegen_vergangen");
    expect(schichtAusPlan({ ...basis, datum: "2026-03-17" }).fehler).toBe("anlegen_woche_fehlt");
    for (const c of ["anlegen_beispiel", "anlegen_kein_recht", "anlegen_akteur_fehlt", "anlegen_ausserhalb_geltung", "anlegen_vergangen", "anlegen_woche_fehlt"]) expect(KONTROLLE_TEXT[c]).toBeTruthy();
  });
  it("uhrzeitAusPlan : une fenêtre « täglich » se reprend, une période de plusieurs jours non", () => {
    expect(uhrzeitAusPlan({ fenster: [{ art: "taeglich", vonZeit: "22:00", bisZeit: "05:00" }] })).toBe("22:00-05:00");
    expect(uhrzeitAusPlan({ fenster: [{ art: "zeitraum", vonTag: "2026-03-09", bisTag: "2026-03-20", vonZeit: "08:00", bisZeit: "17:00" }] })).toBe(null);
  });
});

describe("⑧ le détail d'une Schicht : la même réponse que le Wochenplan entier", () => {
  it("detailWoche + materialAmTag rendent le même verdict que la semaine", () => {
    const personen = VOLL.map(([funktion, name]) => ({ name, funktion, id: name }));
    const planMaterial = MAT.map(([name, menge]) => ({ name, artikel: name, menge, einheit: "Stück", von: "2026-03-10", bis: "2026-03-10" }));
    const w = detailWoche({ z: { sipla: NR }, datum: "2026-03-10", tag: 1, von: "08:00", bis: "16:00", titel: "Musterstadt Gleismessung km 12,5", personen, mat: materialAmTag(planMaterial, "2026-03-10") });
    const k = schichtKontrolle({ dossier: geprueft(), schicht: w.schicht, weeks: w.weeks, qualis: QUALIS, heute: "2026-03-01", haus: {} });
    expect(k.urteil).toBe("entspricht");
    expect(materialAmTag(null, "2026-03-10")).toBe(null);
    expect(detailWoche({ z: {}, datum: "" })).toBe(null);
  });
});

describe("⑨ les phrases", () => {
  it("aucune phrase « undefined », « NaN » ni accolade restée ouverte", () => {
    expect(SAETZE.length).toBeGreaterThan(40);
    for (const s of SAETZE) {
      expect(s).not.toMatch(/undefined|NaN|\{|\}|\[object/);
      expect(s.length).toBeGreaterThan(10);
    }
  });
  it("chaque phrase est étalée dans HINWEIS_TEXT et tient sur {} ; la liaison garde ses propres phrases", () => {
    for (const [k, f] of Object.entries(KONTROLLE_TEXT)) {
      const satz = f({});
      expect(satz, k).not.toMatch(/undefined|NaN|\{|\}/);
      expect(satz.length, k).toBeGreaterThan(12);
      expect(typeof HINWEIS_TEXT[k], k).toBeTruthy();
    }
    expect(KONTROLLE_TEXT.schicht_vor_geltung).toBeUndefined();
    expect(KONTROLLE_TEXT.person_ohne_qualifikation({ name: "Cem Probe", funktion: "425 WS HFE" })).toBe("Cem Probe: für 425 WS HFE ist kein gültiger Nachweis hinterlegt. Nachweis eintragen oder Person ersetzen.");
    expect(urteilWort("abweichung", 1)).toBe("1 Abweichung vom Sicherungsplan");
    expect(urteilWort("abweichung", 3)).toBe("3 Abweichungen vom Sicherungsplan");
  });
});

describe("⑩ les blocs à l'écran", () => {
  it("KontrolleBlock : verdict vert, puis verdict avec écarts rangés par thème", () => {
    const gruen = renderToStaticMarkup(createElement(KontrolleBlock, { kontrolle: pruefe() }));
    expect(gruen).toContain('data-urteil="entspricht"');
    expect(gruen).toContain("Planung entspricht dem Sicherungsplan");
    expect(gruen).toContain("kf-chip gruen");
    const rot = renderToStaticMarkup(createElement(KontrolleBlock, { kontrolle: pruefe({ pers: [["150 SA", "Anna Beispiel"], ["425 WS HFE", "Bert Muster"]], mat: [["Zentrale", 1], ["Warngeber", 2], ["Handschalter", 2]] }) }));
    // 2 rôles en manque + 1 position (Sh 2) = 3 écarts.
    expect(rot).toContain("3 Abweichungen vom Sicherungsplan");
    expect(rot).toContain('data-thema="personal"');
    expect(rot).toContain('data-thema="material"');
    expect(rot).toContain("kf-chip orange");
    expect(rot).not.toMatch(/undefined|NaN/);
  });
  it("clé éteinte : SchichtProjektierung ne rend rien, même avec du personnel", () => {
    expect(renderToStaticMarkup(createElement(SchichtProjektierung, { z: { sipla: NR }, personen: [], tag: 1, datum: "2026-03-10" }))).toBe("");
  });
  it("PlanungAusSipla : les Sollvorgaben, le geste, la liste ; rien sans plan", () => {
    const dossier = geprueft();
    const html = renderToStaticMarkup(createElement(PlanungAusSipla, { dossier, plan: planVon(dossier, { haus: {} }), haus: {}, data: { weeks: woche() }, qualis: QUALIS, heute: "2026-03-01" }));
    // 17.11.2026 · l'écran s'ouvre sur le verdict du contrôle, les exigences du plan se déplient en dessous.
    expect(html).toContain("KONTROLLE DER PLANUNG");
    expect(html).toMatch(/data-anker="projektierung-planung-urteil" data-urteil="entspricht"/);
    expect(html).toContain("Die Schicht entspricht dem Sicherungsplan.");
    expect(html.indexOf('data-anker="projektierung-planung-urteil"')).toBeLessThan(html.indexOf('data-anker="projektierung-planung-vorgaben"'));
    expect(html.indexOf('data-anker="projektierung-planung-kontrolle-schicht"')).toBeLessThan(html.indexOf('data-anker="projektierung-planung-vorgaben"'));
    const leer = renderToStaticMarkup(createElement(PlanungAusSipla, { dossier, plan: planVon(dossier, { haus: {} }), haus: {}, data: { weeks: [] }, qualis: QUALIS, heute: "2026-03-01" }));
    expect(leer).toMatch(/data-anker="projektierung-planung-urteil" data-urteil="leer"/);
    expect(leer).toContain("Noch nennt keine Schicht im Wochenplan diesen Sicherungsplan.");
    expect(leer, "le constat n'est pas répété sous le verdict").not.toContain("projektierung-planung-hinweis-keine_schicht_im_wochenplan");
    expect(leer, "sans Schicht, les exigences sont dépliées").toMatch(/data-anker="projektierung-planung-vorgaben" open=""/);
    expect(html).toContain("Schicht im Wochenplan anlegen");
    expect(html).toContain("425 WS HFE");
    expect(html).toContain('data-anker="projektierung-planung-kontrolle-schicht"');
    expect(html).toContain('data-urteil="entspricht"');
    expect(renderToStaticMarkup(createElement(PlanungAusSipla, {}))).toBe("");
  });
});

// 17.11.2026 : vu dans le navigateur — une Schicht passée, sans son personnel, sortait « Planung entspricht » en vert.
describe("une Schicht passée ne s'affiche jamais en vert plein", () => {
  const k = pruefe({ pers: VOLL.slice(0, 2), mat: [] }, { heute: "2026-11-17" });
  it("le personnel et le matériel ne sont plus jugés, et c'est une réserve du verdict", () => {
    expect(k.vergangen).toBe(true);
    expect(mit(k, "schicht_vergangen")).toHaveLength(1);
    expect(mit(k, "rolle_fehlt")).toEqual([]);
    expect(k.vorbehalte).toContain("schicht_vergangen");
  });
  it("le mot du verdict le dit, et la puce n'est pas verte", () => {
    expect(urteilWort("entspricht", 0, { vergangen: true })).toBe("Vergangene Schicht: Gültigkeit, Arbeitszeit und Ort entsprechen, Personal und Material nicht mehr geprüft");
    expect(urteilWort("entspricht")).toBe("Planung entspricht dem Sicherungsplan");
    const html = renderToStaticMarkup(createElement(KontrolleBlock, { kontrolle: k }));
    expect(html).toContain("Vergangene Schicht");
    expect(html).not.toContain("Planung entspricht dem Sicherungsplan");
    expect(html).toMatch(/class="kf-chip grau"[^>]*data-anker="projektierung\.kontrolle\.urteil"/);
    expect(html).toContain('data-vergangen="ja"');
  });
  it("une Schicht à venir, complète, garde son vert plein", () => {
    const html = renderToStaticMarkup(createElement(KontrolleBlock, { kontrolle: pruefe() }));
    expect(html).toContain("Planung entspricht dem Sicherungsplan");
    expect(html).toMatch(/class="kf-chip gruen"[^>]*data-anker="projektierung\.kontrolle\.urteil"/);
  });

  it("« Storniert » ou « Ausfallschicht » : pas jugée dans le détail non plus, même sans personne ni matériel", () => {
    const urteil = (status) => {
      const w = detailWoche({ z: { sipla: NR }, datum: "2026-03-10", tag: 1, von: "08:00", bis: "16:00", titel: "Musterstadt Gleismessung km 12,5", personen: [], mat: [], status });
      return schichtKontrolle({ dossier: geprueft(), schicht: w.schicht, weeks: w.weeks, qualis: QUALIS, heute: "2026-03-01", haus: {} });
    };
    for (const status of ["Storniert", "Ausfallschicht bezahlt"]) {
      const k = urteil(status);
      expect(k.zaehler.abweichungen, status).toBe(0);
      expect(k.themen.flatMap((t) => t.zeilen.map((z) => z.code)), status).toContain("schicht_entfaellt");
    }
    expect(urteil("").themen.flatMap((t) => t.zeilen.map((z) => z.code))).not.toContain("schicht_entfaellt");
  });
});
