// ============================================================
//  17.11.2026 · PROJEKTIERUNG · BANC DE L'ABGLEICH DER BESETZUNG
//
//  Demande du propriétaire (« KI-Abgleich mit dem Sicherungsplan ») : « Vor
//  Schichtbeginn wird geprüft, ob die eingeteilte Besetzung zum Sicherungsplan
//  passt: Anzahl, Funktionen (Sipo, Sakra) und gültige Qualifikationen. Bei
//  Abweichung Warnung an Einsatzleitung, bevor jemand ins Gleis geht. »
//
//  ① une Schicht des prochains jours, complète et titrée : « passt », aucune cloche ;
//  ② il manque un poste (Anzahl / Funktion) : écart, cloche à l'Einsatzleitung ;
//  ③ un titre échu ou absent (Qualifikation) : écart, cloche ;
//  ④ personne n'est posé : « nicht besetzt », cloche seulement la veille et le jour même ;
//  ⑤ hors de la fenêtre, passée ou annulée : pas jugée ; registre non lu : « offen », pas de cloche ;
//  ⑥ la cloche : identifiant stable, cible = le Kasten du Wochenplan, « kritisch » la veille et le jour.
//  Plan, personnes et semaines inventés (szenarienFixture.js).
// ============================================================
import { afterEach, describe, it, expect } from "vitest";
import fs from "node:fs";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { abgleichMeldenAn } from "../schalter.js";
import { emptyBlock } from "../../../lib/woche.js";
import { dossierMit } from "./szenarienFixture.js";
import { planVon } from "../dossier.js";
import { planKontrolle } from "../planKontrolle.js";
import { ABGLEICH_STAND, ABGLEICH_VORLAUF_TAGE, abgleichBis, abgleichKw, abgleichSatz, besetzungAbgleich, besetzungMeldungen } from "../besetzungAbgleich.js";
import { MELDUNG_PRAEFIX, MELDUNG_TYP } from "../meldungen.js";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { abgleichGesamt, abgleichKandidaten } from "../besetzungAbgleich.js";
import { abgleichLaden, abgleichRechnen } from "../besetzungAbgleichLaden.js";
import { BesetzungAbgleichAnsicht } from "../components/BesetzungAbgleich.jsx";
import { FUNKTIONEN, FUNKTION_SATZ } from "../ergebnis.js";

const NR = "XX9-26-00001";
const ZEIT = "2026-03-05T10:00:00.000Z";
const entwurf = () => dossierMit({}).dossier;
const geprueft = (d = entwurf()) => ({ ...d, zustand: "geprueft", pruefer: { id: "u-2", name: "Prüferin Banc", zeit: ZEIT }, gepruefterPlan: planVon(d, { haus: {} }), spur: [...d.spur, { aktion: "zur_pruefung", zeit: ZEIT }, { aktion: "geprueft", zeit: ZEIT }] });
const VOLL = [["150 SA", "Anna Beispiel"], ["400 ATWS BED", "Emil Probe"], ["425 WS HFE", "Bert Muster"], ["425 WS HFE", "Cem Probe"]];
const slug = (n) => n.toLowerCase().replace(/\s+/g, "-");
const titel = (name, code, ablauf = "2027-12-31") => ({ id: `q-${slug(name)}-${code}`, maId: slug(name), name: `Nachweis ${code}`, ablauf, fuerFunktionen: [code] });
const QUALIS = [titel("Anna Beispiel", "150"), titel("Emil Probe", "400"), titel("Bert Muster", "425"), titel("Cem Probe", "425")];

/** Une semaine d'un Kasten : la Schicht au jour `tag` (0 = lundi 09.03.2026), son personnel. */
function woche({ tag = 1, uhrzeit = "08:00-16:00", pers = VOLL, z = { sipla: NR } } = {}) {
  const b = emptyBlock();
  b.titles = Array(7).fill("Musterstadt Gleismessung km 12,5");
  b.days[tag] = { ...b.days[tag], uhrzeit, z };
  b.pers = pers.map(([funktion, gemeldet]) => ({ perDay: Array(7).fill(null).map(() => ({ funktion, gemeldet, abgerechnet: "", auto: "" })) }));
  return [{ tag: "W1", monday: new Date("2026-03-09T00:00:00"), blocks: [b] }];
}
const abgleich = ({ heute = "2026-03-09", qualis = QUALIS, vorlaufTage, ...mehr } = {}) => {
  const dossier = geprueft();
  const weeks = woche(mehr);
  const kontrolle = planKontrolle({ dossier, weeks, qualis, heute, haus: {} });
  return { weeks, a: besetzungAbgleich({ kontrolle, heute, dossierId: dossier.id, ...(vorlaufTage == null ? {} : { vorlaufTage }) }) };
};
const AN = ["dispo:einsatzleitung", "dispo:disposition"];

describe("① une Schicht des prochains jours, complète et titrée", () => {
  it("« passt » : 3 rôles couverts, aucune cloche", () => {
    const { a, weeks } = abgleich();
    expect(a.nummer).toBe(NR);
    expect(a.schichten).toHaveLength(1);
    const [s] = a.schichten;
    expect(s).toMatchObject({ stand: ABGLEICH_STAND.PASST, datum: "2026-03-10", tageBis: 1 });
    expect(s.rollen.map((r) => [r.rolle, r.ist, r.soll])).toEqual([["sicherungsaufsicht", 1, 1], ["bediener_warnsystem", 1, 1], ["posten_handschalter", 2, 2]]);
    expect(s.saetze).toEqual([]);
    expect(a.zaehler).toEqual({ geprueft: 1, passt: 1, abweichung: 0, nichtBesetzt: 0, offen: 0 });
    expect(abgleichSatz(a.zaehler)).toBe("1 Schicht dieser und der nächsten Kalenderwoche ist nach Sicherungsplan besetzt.");
    const m = besetzungMeldungen({ abgleiche: [a], weeks, empfaenger: AN, heute: "2026-03-09" });
    expect(m.meldungen).toEqual([]);
    expect(m.soll).toEqual([]);
  });
});

describe("② il manque un poste : nombre et fonction", () => {
  const { a, weeks } = abgleich({ pers: VOLL.slice(0, 3) });
  it("l'écart est établi, la phrase le dit en clair", () => {
    const [s] = a.schichten;
    expect(s.stand).toBe(ABGLEICH_STAND.ABWEICHUNG);
    expect(s.rollen.find((r) => r.rolle === "posten_handschalter")).toMatchObject({ ist: 1, soll: 2, fehlt: 1 });
    expect(s.saetze).toHaveLength(1);
    expect(s.saetze[0]).toMatch(/Sicherungsposten mit Handschalter.*1 von 2/);
    expect(abgleichSatz(a.zaehler)).toBe("1 von 1 Schicht passt nicht zum Sicherungsplan.");
  });
  it("une cloche par profil qui écrit le Wochenplan, la veille : « kritisch », vers le Kasten", () => {
    const m = besetzungMeldungen({ abgleiche: [a], weeks, empfaenger: AN, heute: "2026-03-09" });
    expect(m.meldungen).toHaveLength(2);
    expect(m.soll).toEqual(m.meldungen.map((x) => x.id));
    const [erste] = m.meldungen;
    expect(erste).toMatchObject({ an: "dispo:einsatzleitung", typ: MELDUNG_TYP, prioritaet: "kritisch", ziel: { view: "plan", weekTag: "W1", bi: 0, nummer: NR } });
    expect(erste.id.startsWith(`${MELDUNG_PRAEFIX}besetzung:`)).toBe(true);
    expect(erste.id.endsWith(":einsatzleitung")).toBe(true);
    expect(erste.titel).toBe(`Besetzung passt nicht zum Sicherungsplan ${NR}`);
    expect(erste.text).toMatch(/^Schicht am 10\.03\.2026, 08:00-16:00 \(Musterstadt Gleismessung km 12,5\): /);
    expect(erste.text).toMatch(/1 von 2/);
    expect(erste.text).toMatch(/Bitte vor Schichtbeginn klären: Niemand geht ins Gleis, bevor die Besetzung dem Sicherungsplan entspricht\.$/);
    // Rejouée, la même cloche : mêmes identifiants (elle se remplace, elle ne s'empile pas).
    expect(besetzungMeldungen({ abgleiche: [a], weeks, empfaenger: AN, heute: "2026-03-09" }).soll).toEqual(m.soll);
  });
  it("deux jours avant : « wichtig »", () => {
    const frueh = abgleich({ pers: VOLL.slice(0, 3), tag: 2 });
    expect(frueh.a.schichten[0].tageBis).toBe(2);
    expect(besetzungMeldungen({ abgleiche: [frueh.a], weeks: frueh.weeks, empfaenger: AN, heute: "2026-03-09" }).meldungen[0].prioritaet).toBe("wichtig");
  });
});

describe("③ les qualifications", () => {
  it("un titre échu le jour de la Schicht : écart, la cloche nomme la fonction", () => {
    const qualis = [...QUALIS.slice(0, 3), titel("Cem Probe", "425", "2026-03-01")];
    const { a, weeks } = abgleich({ qualis });
    expect(a.schichten[0].stand).toBe(ABGLEICH_STAND.ABWEICHUNG);
    expect(a.schichten[0].saetze.join(" ")).toMatch(/Cem Probe: der Nachweis für .* abgelaufen/);
    expect(besetzungMeldungen({ abgleiche: [a], weeks, empfaenger: AN, heute: "2026-03-09" }).meldungen).toHaveLength(2);
  });
  it("aucun titre au registre pour la fonction : écart", () => {
    const { a } = abgleich({ qualis: QUALIS.slice(0, 3) });
    expect(a.schichten[0].stand).toBe(ABGLEICH_STAND.ABWEICHUNG);
    expect(a.schichten[0].saetze.join(" ")).toMatch(/Cem Probe: für .* kein gültiger Nachweis/);
  });
  it("registre non lu : rien n'est affirmé (« offen »), aucune cloche", () => {
    const { a, weeks } = abgleich({ qualis: null });
    expect(a.schichten[0].stand).toBe(ABGLEICH_STAND.OFFEN);
    expect(besetzungMeldungen({ abgleiche: [a], weeks, empfaenger: AN, heute: "2026-03-09" }).meldungen).toEqual([]);
  });
});

describe("④ personne n'est posé", () => {
  it("« nicht besetzt » ; la cloche part la veille et le jour même, pas avant", () => {
    const { a, weeks } = abgleich({ pers: [] });
    expect(a.schichten[0].stand).toBe(ABGLEICH_STAND.NICHT_BESETZT);
    const m = besetzungMeldungen({ abgleiche: [a], weeks, empfaenger: AN, heute: "2026-03-09" });
    expect(m.meldungen).toHaveLength(2);
    expect(m.meldungen[0].titel).toBe(`Schicht noch nicht besetzt: Sicherungsplan ${NR}`);
    const frueh = abgleich({ pers: [], tag: 2 });
    expect(frueh.a.schichten[0]).toMatchObject({ stand: ABGLEICH_STAND.NICHT_BESETZT, tageBis: 2 });
    expect(besetzungMeldungen({ abgleiche: [frueh.a], weeks: frueh.weeks, empfaenger: AN, heute: "2026-03-09" }).meldungen).toEqual([]);
  });
});

describe("⑤ ce qui n'est pas jugé", () => {
  it(`la fenêtre est de ${ABGLEICH_VORLAUF_TAGE} jours : une Schicht plus lointaine ou passée n'y est pas`, () => {
    expect(ABGLEICH_VORLAUF_TAGE).toBe(7);
    // 7 jours, portés au dimanche : la KW en cours et la suivante, en entier.
    expect(abgleichBis("2026-03-09")).toBe("2026-03-22");   // un lundi
    expect(abgleichBis("2026-03-05")).toBe("2026-03-15");   // un jeudi : toute la KW suivante y est
    expect(abgleichBis("2026-03-08")).toBe("2026-03-15");   // un dimanche
    expect(abgleichBis(null)).toBe(null);
    expect(abgleichKw("2026-03-09")).toBe(11);
    expect(abgleichKw("2026-01-01")).toBe(1);
    expect(abgleichKw("2027-01-03")).toBe(53);
    // la Schicht du jeudi 12.03 : vue dès le jeudi d'avant, pas encore le dimanche 22.02
    expect(abgleich({ pers: VOLL.slice(0, 3), tag: 3, heute: "2026-03-05" }).a.schichten[0]).toMatchObject({ datum: "2026-03-12", kw: 11, tageBis: 7 });
    expect(abgleich({ pers: VOLL.slice(0, 3), tag: 3, heute: "2026-02-22" }).a.schichten).toEqual([]);
    expect(abgleich({ pers: VOLL.slice(0, 3), tag: 1, heute: "2026-03-11" }).a.schichten).toEqual([]);
    expect(abgleich({ pers: VOLL.slice(0, 3), tag: 3, heute: "2026-02-22", vorlaufTage: 21 }).a.schichten).toHaveLength(1);
  });
  it("sans destinataire ou sans jour : aucune cloche, et c'est dit", () => {
    const { a, weeks } = abgleich({ pers: VOLL.slice(0, 3) });
    expect(besetzungMeldungen({ abgleiche: [a], weeks, empfaenger: [], heute: "2026-03-09" })).toMatchObject({ meldungen: [], hinweise: [{ code: "meldung_ohne_empfaenger" }] });
    expect(besetzungMeldungen({ abgleiche: [a], weeks, empfaenger: AN, heute: null })).toMatchObject({ meldungen: [], hinweise: [{ code: "meldung_heute_fehlt" }] });
  });
});

describe("⑥ charger, calculer, montrer", () => {
  const dossier = geprueft();
  const eintraege = [{ id: dossier.id, nummer: NR, zustand: "geprueft", version: 1 }];
  it("les candidats : seulement les dossiers dont une Schicht tombe dans la fenêtre", () => {
    expect(abgleichKandidaten({ weeks: woche({ tag: 1 }), eintraege, heute: "2026-03-09" })).toEqual([{ id: dossier.id, nummer: NR, version: 1, naechste: "2026-03-10" }]);
    expect(abgleichKandidaten({ weeks: woche({ tag: 5 }), eintraege, heute: "2026-03-09" })).toHaveLength(1);
    expect(abgleichKandidaten({ weeks: woche({ tag: 5 }), eintraege, heute: "2026-02-22" })).toEqual([]);
    expect(abgleichKandidaten({ weeks: woche({ tag: 1 }), eintraege: [], heute: "2026-03-09" })).toEqual([]);
    expect(abgleichKandidaten({ weeks: woche({ tag: 1 }), eintraege, heute: null })).toEqual([]);
  });
  it("le chargement passe par la porte de lecture ; un dossier illisible est compté, pas inventé", async () => {
    const repo = { laden: async (id) => (id === dossier.id ? { dossier, stand: {} } : { fehler: "nicht_gefunden" }), regelwerkLesen: async () => ({ werte: {} }) };
    const r = await abgleichLaden([{ id: dossier.id }, { id: "weg" }], repo);
    expect(r.dossiers).toHaveLength(1);
    expect(r.fehlend).toBe(1);
    const [a] = abgleichRechnen({ ...r, weeks: woche({ pers: VOLL.slice(0, 3) }), qualis: QUALIS, heute: "2026-03-09" });
    expect(a.schichten[0]).toMatchObject({ stand: ABGLEICH_STAND.ABWEICHUNG, dossierId: dossier.id, ziel: { view: "plan", weekTag: "W1", bi: 0 } });
  });
  it("l'écran : le verdict en une phrase, chaque Schicht avec ses rôles posé/exigé, la phrase de l'écart et ses deux boutons ; aucune pastille", () => {
    const { a } = abgleich({ pers: VOLL.slice(0, 3) });
    const html = renderToStaticMarkup(createElement(BesetzungAbgleichAnsicht, { gesamt: abgleichGesamt([a]), oeffneZiel() {}, onOeffnen() {} }));
    expect(html).toMatch(/data-anker="projektierung-abgleich" data-urteil="abweichung"/);
    expect(html).toContain("1 von 1 Schicht passt nicht zum Sicherungsplan.");
    expect(html).toMatch(/data-anker="projektierung-abgleich-schicht" data-stand="abweichung"/);
    expect(html).toContain("10.03.2026");
    expect(html).toMatch(/Sicherungsposten mit Handschalter <b class="tnum">1\/2<\/b>/);
    expect(html).toContain("Besetzung weicht ab");
    expect(html).toContain('data-anker="projektierung-abgleich-wochenplan"');
    expect(html).toContain('data-anker="projektierung-abgleich-projektierung"');
    expect(html).not.toContain("wchip");
    const gut = renderToStaticMarkup(createElement(BesetzungAbgleichAnsicht, { gesamt: abgleichGesamt([abgleich().a]) }));
    expect(gut).toMatch(/data-anker="projektierung-abgleich" data-urteil="entspricht"/);
    expect(gut).toContain("Besetzung passt");
    expect(renderToStaticMarkup(createElement(BesetzungAbgleichAnsicht, { gesamt: abgleichGesamt([]) }))).toContain("In dieser und der nächsten Kalenderwoche nennt keine Schicht einen Sicherungsplan mit Projektierung.");
  });
  it("la fonction est nommée dans « Alle Funktionen »", () => {
    expect(FUNKTIONEN.flatMap((g) => g.segs)).toContain("abgleich");
    expect(FUNKTION_SATZ.abgleich).toMatch(/Besetzung/);
  });
});

describe("⑦ la sous-clé projektierung:abgleich_melden retient la cloche", () => {
  afterEach(() => _readFromFuerBank(null));
  it("éteinte par défaut ; le module seul ne l'allume pas", () => {
    expect(abgleichMeldenAn()).toBe(false);
    _readFromFuerBank({ "projektierung:modul": "an" });
    expect(abgleichMeldenAn()).toBe(false);
    _readFromFuerBank({ "projektierung:modul": "an", "projektierung:abgleich_melden": "an" });
    expect(abgleichMeldenAn()).toBe(true);
  });
  it("le raccord de la coque n'envoie une cloche d'Abgleich que derrière la sous-clé ; les rappels n'attendent pas l'Abgleich quand elle est éteinte", () => {
    const quelle = fs.readFileSync(new URL("../components/SchichtProjektierung.jsx", import.meta.url), "utf8");
    expect(quelle).toContain("const melden = abgleichMeldenAn();");
    expect(quelle).toContain("if (melden && (!abgleich || !abgleich.ganz)) return undefined;");
    expect(quelle).toContain("const besetzung = melden && abgleich.liste.length ? besetzungMeldungen(");
    // une seule fabrique de cloches d'Abgleich dans le raccord, et elle est gardée
    expect((quelle.match(/besetzungMeldungen\(/g) || []).length).toBe(1);
  });
});
