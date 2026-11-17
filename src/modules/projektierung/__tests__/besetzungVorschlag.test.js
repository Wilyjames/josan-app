// ============================================================
//  PROJEKTIERUNG · BANC — les postes du Sicherungsplan et la proposition de personnel
//
//  Concept d'optimisation, Baustein 4 (17.11.2026).
//    ① la clé : éteinte par défaut, et le module seul ne l'allume pas ;
//    ② ce qui manque, en postes : les postes déjà ouverts comptent, le reste est à poser ;
//    ③ le geste : refus dits, lignes posées sans nom, une seule fois ;
//    ④ la proposition : celle de la maison, sur une copie — rien n'est écrit,
//       et sans contexte lu elle ne s'invente pas ;
//    ⑤ l'écran : ce qui manque, le bouton qui dit pourquoi il attend.
//  Plan, personnes et semaines inventés (szenarienFixture.js).
// ============================================================
import { afterEach, describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyBlock } from "../../../lib/woche.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { dossierMit } from "./szenarienFixture.js";
import { planVon } from "../dossier.js";
import { planKontrolle } from "../planKontrolle.js";
import { besetzungAbgleich } from "../besetzungAbgleich.js";
import { besetzungVorschlagAn } from "../schalter.js";
import { besetzungVorschlag, fehlendePositionen, positionenAnlegen, schichtOrtAus } from "../besetzungVorschlag.js";
import BesetzungVorschlag from "../components/BesetzungVorschlag.jsx";
import { BesetzungAbgleichAnsicht } from "../components/BesetzungAbgleich.jsx";

const NR = "XX9-26-00001";
const ZEIT = "2026-03-05T10:00:00.000Z";
const HEUTE = "2026-03-09";
const entwurf = () => dossierMit({}).dossier;
const geprueft = (d = entwurf()) => ({ ...d, zustand: "geprueft", pruefer: { id: "u-2", name: "Prüferin Banc", zeit: ZEIT }, gepruefterPlan: planVon(d, { haus: {} }), spur: [...d.spur, { aktion: "zur_pruefung", zeit: ZEIT }] });
const slug = (n) => n.toLowerCase().replace(/\s+/g, "-");
const titel = (name, code, ablauf = "2027-12-31") => ({ id: `q-${slug(name)}-${code}`, maId: slug(name), name: `Nachweis ${code}`, ablauf, fuerFunktionen: [code] });
const QUALIS = [titel("Anna Beispiel", "150"), titel("Emil Probe", "400"), titel("Bert Muster", "425"), titel("Cem Probe", "425")];
const STAMM = { mitarbeiter: ["Anna Beispiel", "Emil Probe", "Bert Muster", "Cem Probe", "Dora Banc"].map((name) => ({ id: slug(name), name, aktiv: true })) };

/** Une semaine d'un Kasten : la Schicht du mardi 10.03.2026, avec les lignes données. */
function woche(pers = [["150 SA", "Anna Beispiel"]]) {
  const b = emptyBlock();
  b.titles = Array(7).fill("Musterstadt Gleismessung km 12,5");
  b.days[1] = { ...b.days[1], uhrzeit: "08:00-16:00", z: { sipla: NR } };
  b.pers = pers.map(([funktion, gemeldet]) => ({ perDay: Array(7).fill(null).map((_, d) => (d === 1 ? { funktion, gemeldet, abgerechnet: "", auto: "", maId: "", abMaId: "", zweitfunktion: "" } : { funktion: "", gemeldet: "", abgerechnet: "", auto: "", maId: "", abMaId: "", zweitfunktion: "" })) }));
  return [{ tag: "W1", monday: new Date("2026-03-09T00:00:00"), blocks: [b] }];
}
const schichtVon = (weeks) => {
  const dossier = geprueft();
  const kontrolle = planKontrolle({ dossier, weeks, qualis: QUALIS, heute: HEUTE, haus: {} });
  return besetzungAbgleich({ kontrolle, heute: HEUTE, dossierId: dossier.id }).schichten[0];
};
const ctxFuer = () => ({ sd: STAMM, stammdaten: STAMM, qualis: QUALIS, namen: STAMM.mitarbeiter.map((m) => m.name), verfuegbar: () => "", arbzg: {}, monatsMinuten: {}, wochenMinuten: {} });
const AN = { "projektierung:modul": "an", "projektierung:besetzung_vorschlag": "an" };

afterEach(() => _readFromFuerBank(null));

describe("① la clé", () => {
  it("éteinte par défaut ; le module seul ne l'allume pas", () => {
    expect(besetzungVorschlagAn()).toBe(false);
    _readFromFuerBank({ "projektierung:modul": "an" });
    expect(besetzungVorschlagAn()).toBe(false);
    _readFromFuerBank(AN);
    expect(besetzungVorschlagAn()).toBe(true);
  });
});

describe("② ce qui manque, en postes", () => {
  it("la clé d'une Schicht se relit en semaine, Kasten et jour", () => {
    expect(schichtOrtAus("W1|0|1")).toEqual({ weekTag: "W1", bi: 0, tag: 1 });
    expect(schichtOrtAus("W1|0")).toBe(null);
    expect(schichtOrtAus("W1|x|1")).toBe(null);
  });
  it("seule l'Aufsicht est posée : le Bediener et les deux Handschalter restent à poser", () => {
    const weeks = woche();
    const p = fehlendePositionen(schichtVon(weeks), weeks[0].blocks[0], 1, { sipoAls425: false });
    expect(p.map((x) => [x.code, x.fehlt, x.offen, x.anlegen])).toEqual([["400", 1, 0, 1], ["425", 2, 0, 2]]);
    expect(p.every((x) => x.funktion.startsWith(x.code))).toBe(true);
  });
  it("un poste déjà ouvert (fonction sans nom) n'est pas posé une seconde fois", () => {
    const weeks = woche([["150 SA", "Anna Beispiel"], ["425 WS HFE", ""]]);
    const p = fehlendePositionen(schichtVon(weeks), weeks[0].blocks[0], 1, { sipoAls425: false });
    expect(p.find((x) => x.code === "425")).toMatchObject({ fehlt: 2, offen: 1, anlegen: 1 });
  });
  it("interrupteur de la maison « Sipo ⇒ 425 » : le Handschalter se pose en 100 SI", () => {
    const weeks = woche();
    const p = fehlendePositionen(schichtVon(weeks), weeks[0].blocks[0], 1, { sipoAls425: true });
    expect(p.find((x) => x.rolle === "posten_handschalter")).toMatchObject({ code: "100", anlegen: 2 });
  });
  it("une Schicht complète : rien à poser", () => {
    const weeks = woche([["150 SA", "Anna Beispiel"], ["400 ATWS BED", "Emil Probe"], ["425 WS HFE", "Bert Muster"], ["425 WS HFE", "Cem Probe"]]);
    const s = schichtVon(weeks);
    expect(fehlendePositionen(s, weeks[0].blocks[0], 1)).toEqual([]);
  });
});

describe("③ le geste « Positionen im Wochenplan anlegen »", () => {
  it("les refus sont dits : sans droit, Schicht passée, Schicht disparue", () => {
    const weeks = woche();
    const s = schichtVon(weeks);
    expect(positionenAnlegen({ schicht: s, weeks, heute: HEUTE, darf: false })).toEqual({ fehler: "anlegen_kein_recht" });
    expect(positionenAnlegen({ schicht: s, weeks, heute: "2026-03-20", darf: true })).toEqual({ fehler: "anlegen_vergangen" });
    expect(positionenAnlegen({ schicht: s, weeks: [], heute: HEUTE, darf: true })).toEqual({ fehler: "positionen_schicht_fehlt" });
  });
  it("trois lignes posées, la fonction ce jour-là, aucun nom ; l'ancien personnel n'a pas bougé", () => {
    const weeks = woche();
    const s = schichtVon(weeks);
    const r = positionenAnlegen({ schicht: s, weeks, heute: HEUTE, darf: true, sipoAls425: false });
    expect(r).toMatchObject({ weekTag: "W1", bi: 0, tag: 1, anzahl: 3 });
    const vorher = JSON.stringify(weeks[0].blocks[0].pers[0]);
    r.mutator(weeks[0]);
    const pers = weeks[0].blocks[0].pers;
    expect(pers).toHaveLength(4);
    expect(JSON.stringify(pers[0])).toBe(vorher);
    expect(pers.slice(1).map((z) => [z.perDay[1].funktion.slice(0, 3), z.perDay[1].gemeldet, z.perDay[0].funktion])).toEqual([["400", "", ""], ["425", "", ""], ["425", "", ""]]);
    // une seconde fois : les postes sont ouverts, il n'y a plus rien à poser
    expect(positionenAnlegen({ schicht: schichtVon(weeks), weeks, heute: HEUTE, darf: true, sipoAls425: false })).toEqual({ fehler: "positionen_keine_offen" });
  });
});

describe("④ la proposition de la maison", () => {
  it("sans contexte lu : pas de proposition, et c'est dit", () => {
    const weeks = woche();
    expect(besetzungVorschlag({ schicht: schichtVon(weeks), weeks, ctxFuer: null })).toEqual({ gemessen: false, grund: "kontext_ungelesen" });
    expect(besetzungVorschlag({ schicht: schichtVon(weeks), weeks: [], ctxFuer })).toEqual({ gemessen: false, grund: "plan_ungelesen" });
  });
  it("un poste, une personne libre qui porte le titre ; personne deux fois ; la semaine n'est pas écrite", () => {
    const weeks = woche();
    const vorher = JSON.stringify(weeks);
    const r = besetzungVorschlag({ schicht: schichtVon(weeks), weeks, ctxFuer, sipoAls425: false });
    expect(JSON.stringify(weeks)).toBe(vorher);
    expect(r.gemessen).toBe(true);
    expect(r.zeilen.map((z) => [z.funktion.slice(0, 3), z.vorschlag])).toEqual([["400", "Emil Probe"], ["425", "Bert Muster"], ["425", "Cem Probe"]]);
    expect(r.zahl).toEqual({ offen: 3, vorgeschlagen: 3, leer: 0 });
    expect(r.zeilen[0].gruende).toContain("Nachweis gültig");
  });
  it("un poste sans titulaire ne « prend » personne : celui qui porte le titre du poste suivant y est proposé", () => {
    // Personne n'est posé, et personne ne porte le titre 150 : la maison proposerait quand même quelqu'un pour le 150 SA.
    const weeks = woche([]);
    // Seuls trois hommes sont libres, chacun titulaire d'un des postes suivants : celui que la maison poserait sur le 150 SA manquerait plus bas.
    const drei = { mitarbeiter: STAMM.mitarbeiter.filter((m) => ["Emil Probe", "Bert Muster", "Cem Probe"].includes(m.name)) };
    const ohne150 = () => ({ ...ctxFuer(), sd: drei, stammdaten: drei, namen: drei.mitarbeiter.map((m) => m.name), qualis: QUALIS.filter((q) => !q.fuerFunktionen.includes("150")) });
    const r = besetzungVorschlag({ schicht: schichtVon(weeks), weeks, ctxFuer: ohne150, sipoAls425: false });
    expect(r.zeilen.map((z) => [z.funktion.slice(0, 3), z.vorschlag])).toEqual([["150", null], ["400", "Emil Probe"], ["425", "Bert Muster"], ["425", "Cem Probe"]]);
    expect(r.zeilen[0].offen).toBe("Niemand mit gültigem Nachweis für diese Funktion ist frei.");
    expect(r.zahl).toEqual({ offen: 4, vorgeschlagen: 3, leer: 1 });
  });
  it("personne ne porte le titre : le poste reste vide, avec la phrase de la maison", () => {
    const weeks = woche();
    const ohne = () => ({ ...ctxFuer(), qualis: QUALIS.filter((q) => !q.fuerFunktionen.includes("400")) });
    const r = besetzungVorschlag({ schicht: schichtVon(weeks), weeks, ctxFuer: ohne, sipoAls425: false });
    const bediener = r.zeilen.find((z) => z.funktion.startsWith("400"));
    expect(bediener.vorschlag).toBe(null);
    expect(bediener.offen).toBe("Niemand mit gültigem Nachweis für diese Funktion ist frei.");
  });
});

describe("⑤ l'écran", () => {
  const bild = (weeks, mehr = {}) => renderToStaticMarkup(createElement(BesetzungVorschlag, { schicht: schichtVon(weeks), weeks, heute: HEUTE, darf: true, updateWeek: () => {}, oeffneZiel: () => {}, ...mehr }));
  it("ce qui manque est dit dans les fonctions du Wochenplan ; un bouton pose les postes", () => {
    const html = bild(woche());
    expect(html).toContain("Laut Sicherungsplan fehlen");
    expect(html).toContain('data-anlegen="3"');
    expect(html).toContain("3 offene Positionen im Wochenplan anlegen");
    expect(html).toContain("Besetzung vorschlagen");
  });
  it("sans droit : le bouton attend, et dit pourquoi", () => {
    const html = bild(woche(), { darf: false });
    expect(html).toMatch(/data-anker="projektierung-vorschlag-anlegen"[^>]*disabled/);
    expect(html).toContain("Dieses Profil darf den Wochenplan nicht ändern.");
  });
  it("les postes sont ouverts : il ne reste qu'à aller poser les noms", () => {
    const weeks = woche([["150 SA", "Anna Beispiel"], ["400 ATWS BED", ""], ["425 WS HFE", ""], ["425 WS HFE", ""]]);
    const html = renderToStaticMarkup(createElement(BesetzungVorschlag, { schicht: { ...schichtVon(weeks), ziel: { view: "plan" } }, weeks, heute: HEUTE, darf: true, updateWeek: () => {}, oeffneZiel: () => {} }));
    expect(html).toContain('data-anlegen="0"');
    expect(html).toContain("Im Wochenplan besetzen");
    expect(html).not.toContain("projektierung-vorschlag-anlegen");
  });
  it("une Schicht complète : le bloc ne paraît pas", () => {
    expect(bild(woche([["150 SA", "Anna Beispiel"], ["400 ATWS BED", "Emil Probe"], ["425 WS HFE", "Bert Muster"], ["425 WS HFE", "Cem Probe"]]))).toBe("");
  });
  it("l'Abgleich sans la clé : aucune trace du bloc", () => {
    const weeks = woche();
    const s = schichtVon(weeks);
    const html = renderToStaticMarkup(createElement(BesetzungAbgleichAnsicht, { gesamt: { schichten: [s], zaehler: { geprueft: 1, passt: 0, abweichung: 1, nichtBesetzt: 0, offen: 0 } } }));
    expect(html).not.toContain("projektierung-vorschlag");
  });
});
