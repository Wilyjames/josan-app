// ============================================================
//  HOTFIX 22.11.2026 · PLANUNG NACH VERTRAG — LE CONTRAT AU MOIS SE JUGE AU MOIS.
//
//  ORDRE DU PROPRIÉTAIRE (22.11) : « À chaque fois il faut "Für diese Woche
//  freigeben". Ça n'a aucun sens. La Freigabe ne doit entrer en compte que si
//  les conditions ne sont pas réunies … quand les heures de la semaine ou du
//  mois sont déjà dépassées. Ça doit tester sur la Woche et sur le mois. »
//
//  CAUSE. Une Vertragsart est un volume PAR MOIS (Geringfügig 40 h, Teilzeit
//  80 h, Vollzeit 168 h). La règle du 19.11 le ramène à la semaine (× 12 / 52 :
//  40 h → 9,2 h) et ne juge QUE la semaine : deux Schichten de 8 h la même
//  semaine font +74 %, donc « über », donc Freigabe — alors que le mois est à
//  32 h sur 40. Chaque planification normale demandait une Freigabe.
//
//  LA RÈGLE, sous la clé `planung:vertrag_kontingent_monat_1122` (« an ») :
//   · contrat au MOIS (Vertragsart) : le juge est le MOIS civil. Heures
//     planifiées du mois (toutes les semaines chargées, avec la Schicht qu'on
//     pose) contre les heures du contrat : ≤ contrat = frei ; ≤ + tolérance =
//     toleranz ; au-delà = über (Freigabe). La semaine n'est plus qu'une
//     information dans le message.
//   · contrat à la SEMAINE (réglage de la Lohnbuchhaltung, Wochenkontingent du
//     plan) : rien ne change, la semaine juge.
//   · une semaine à cheval sur deux mois : chaque mois est jugé avec SES jours.
//  Clé éteinte : le jugement d'hier, au caractère près.
//
//  Monde inventé, novembre 2026 (lundis 2, 9, 16, 23, 30). Aucune donnée réelle.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { emptyBlock } from "../../woche.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { kontingentZelle, kontingentFuerName, kontingentText, kontingentFreigabeVormerken, _kontingentFreigabenLeeren,
  kontingentWochenMerken, kontingentMonatAn, wocheMitZelle,
  KONTINGENT_SCHALTER, KONTINGENT_SPERRE_SCHALTER, KONTINGENT_MONAT_SCHALTER, STUFE } from "../vertragsKontingent.js";
import { kontingentUeberschreitungen } from "../kontingentDurchgehend.js";

const CLE = "planung:vertrag_kontingent_monat_1122";
const MINI = "Monat Testperson";       // Geringfügig 40 h / Monat  → 9,2 h / Woche
const WOCHE_V = "Woche Testperson";    // 10 h / Woche, réglées par la Lohnbuchhaltung
const SD = {
  mitarbeiter: [{ id: "ma-m-1", name: MINI, vertrag: "geringfuegig_40" }, { id: "ma-w-1", name: WOCHE_V }],
  vertragsWochenstunden: { "ma-w-1": [{ ab: "2026-01-01", stunden: 10 }] },
};
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
/** Un Kasten : `stunden` = { jour: "07:00-15:00" } ; ligne 0 = `namen[jour]`, ligne 1 libre. */
function kasten(stunden, namen = {}) {
  const b = emptyBlock();
  for (const [d, u] of Object.entries(stunden)) { b.titles[d] = "Musterstadt"; b.days[d] = { ...b.days[d], uhrzeit: u, kunde: "Musterbahn" }; }
  b.pers = [0, 1].map((z) => ({ perDay: Array.from({ length: 7 }, (_, d) =>
    (stunden[d] ? { ...leer(), funktion: "100 SI", gemeldet: (z === 0 && namen[d]) || "" } : leer())) }));
  return b;
}
const ACHT = "07:00-15:30", VIER = "07:00-11:00";   // 8 h nettes (30 min de pause déduites), 4 h nettes
const woche = (tag, tagImMonat, monat, blocks) => ({ tag, monday: new Date(2026, monat, tagImMonat).toISOString(), blocks });
/** KW45 et KW46 : 8 h le lundi. KW47 : 8 h le lundi ; mardi, mercredi, jeudi 8 h et vendredi 4 h à poser. */
const KW45 = () => woche("KW45", 2, 10, [kasten({ 0: ACHT }, { 0: MINI })]);
const KW46 = () => woche("KW46", 9, 10, [kasten({ 0: ACHT }, { 0: MINI })]);
const KW47 = (namen = { 0: MINI }) => woche("KW47", 16, 10, [kasten({ 0: ACHT, 1: ACHT, 2: ACHT, 3: ACHT, 4: VIER }, namen)]);
/** KW49 : lundi 30.11 et mardi 01.12, 8 h chacun. */
const KW49 = (namen = {}) => woche("KW49", 30, 10, [kasten({ 0: ACHT, 1: ACHT }, namen)]);

let karte = {};
const AN = (sperre = true) => ({ [KONTINGENT_SCHALTER]: "an", [CLE]: "an", ...(sperre ? { [KONTINGENT_SPERRE_SCHALTER]: "an" } : {}) });
const ALT = (sperre = true) => ({ [KONTINGENT_SCHALTER]: "an", ...(sperre ? { [KONTINGENT_SPERRE_SCHALTER]: "an" } : {}) });
/** Le geste de l'écran : poser `name` sur la ligne 0 du jour `d` de `week`. */
const geste = (week, d, name = MINI, darf = false) => kontingentZelle({ week, bi: 0, pi: 0, d, feld: "gemeldet", wert: name, sd: SD, drole: "einsatzleiter", recht: () => darf });

beforeEach(() => { karte = {}; schalterLeserSetzen(() => karte); _kontingentFreigabenLeeren(); kontingentWochenMerken(null); });
afterEach(() => { schalterLeserSetzen(null); _kontingentFreigabenLeeren(); kontingentWochenMerken(null); });

describe("la clé", () => {
  it("son nom ; « an » seulement ; elle ne vaut qu'avec la clé principale du 19.11", () => {
    expect(KONTINGENT_MONAT_SCHALTER).toBe(CLE);
    for (const k of [{}, { [CLE]: "an" }, { [KONTINGENT_SCHALTER]: "an" }, { [KONTINGENT_SCHALTER]: "an", [CLE]: "ein" },
      { [KONTINGENT_SCHALTER]: "an", [CLE]: true }, { [KONTINGENT_SCHALTER]: "an", [CLE]: "AN" }]) { karte = k; expect(kontingentMonatAn(), JSON.stringify(k)).toBe(false); }
    karte = AN(false); expect(kontingentMonatAn()).toBe(true);
  });
});

describe("clé éteinte : le jugement d'hier (la semaine seule)", () => {
  it("la 2e Schicht de 8 h de la semaine est « über » (+74 %) et bloquée, alors que le mois est à 32 h sur 40", () => {
    karte = ALT(); kontingentWochenMerken([KW45(), KW46(), KW47()]);
    const r = geste(KW47(), 1);
    expect(r.stufe).toBe(STUFE.UEBER);
    expect(r.erlaubt).toBe(false);
    expect(r.urteil.monat).toBeUndefined();
    expect(r.text).toContain("16,0 h / 9,2 h Vertrag");
  });
});

describe("clé allumée : le contrat au mois se juge au mois", () => {
  it("mois à 32 h sur 40 : frei, écrite sans Freigabe, sans message d'alerte", () => {
    karte = AN(); kontingentWochenMerken([KW45(), KW46(), KW47()]);
    const r = geste(KW47(), 1);
    expect(r.erlaubt).toBe(true);
    expect(r.stufe).toBe(STUFE.FREI);
    expect(r.art).toBeNull();
    expect(r.freigabeMoeglich).toBe(false);
    expect(r.urteil.monat).toEqual({ schluessel: "2026-11", istMin: 32 * 60, sollMin: 40 * 60, prozent: -20 });
    expect(r.text).toBe("Woche 16,0 h · Monat 11.2026: 32,0 h / 40,0 h Vertrag");
  });
  it("pile le contrat (40 h sur 40) : encore frei", () => {
    karte = AN(); const w = KW47({ 0: MINI, 1: MINI }); kontingentWochenMerken([KW45(), KW46(), w]);
    const r = geste(w, 2);
    expect(r.urteil.monat.istMin).toBe(40 * 60);
    expect(r.stufe).toBe(STUFE.FREI); expect(r.erlaubt).toBe(true);
  });
  it("44 h sur 40 (+10 %) : toleranz, écrite, message d'information", () => {
    karte = AN(); const w = KW47({ 0: MINI, 1: MINI, 2: MINI }); kontingentWochenMerken([KW45(), KW46(), w]);
    const r = geste(w, 4);
    expect(r.stufe).toBe(STUFE.TOLERANZ); expect(r.erlaubt).toBe(true); expect(r.art).toBe("info");
    expect(r.text).toBe("Woche 28,0 h · Monat 11.2026: 44,0 h / 40,0 h Vertrag (+10 %), im Toleranzbereich 15 %");
  });
  it("48 h sur 40 (+20 %) : über — LÀ la Freigabe entre en jeu (bloqué, puis débloqué pour la semaine)", () => {
    karte = AN(); const w = KW47({ 0: MINI, 1: MINI, 2: MINI }); kontingentWochenMerken([KW45(), KW46(), w]);
    const r = geste(w, 3, MINI, true);
    expect(r.stufe).toBe(STUFE.UEBER); expect(r.erlaubt).toBe(false); expect(r.art).toBe("err"); expect(r.freigabeMoeglich).toBe(true);
    expect(r.text).toContain("Woche 32,0 h · Monat 11.2026: 48,0 h / 40,0 h Vertrag (+20 %) — über dem Toleranzbereich 15 %");
    expect(r.text).toContain("Einplanung gesperrt");
    kontingentFreigabeVormerken({ maRef: r.maRef, woche: r.woche, name: MINI, von: "Eva Einsatz" });
    const r2 = geste(w, 3, MINI, true);
    expect(r2.erlaubt).toBe(true); expect(r2.text).toContain("für diese Woche freigegeben");
  });
  it("le blocage éteint : au-delà du mois, avertissement seulement", () => {
    karte = AN(false); const w = KW47({ 0: MINI, 1: MINI, 2: MINI }); kontingentWochenMerken([KW45(), KW46(), w]);
    const r = geste(w, 3);
    expect(r.stufe).toBe(STUFE.UEBER); expect(r.erlaubt).toBe(true); expect(r.art).toBe("warn");
  });
  it("la pastille dit la même chose que la porte", () => {
    karte = AN(); const w = wocheMitZelle(KW47(), 0, 0, 1, "gemeldet", MINI); kontingentWochenMerken([KW45(), KW46(), w]);
    const u = kontingentFuerName({ week: w, sd: SD, name: MINI });
    expect(u.stufe).toBe(STUFE.FREI);
    expect(kontingentText(u)).toBe("Woche 16,0 h · Monat 11.2026: 32,0 h / 40,0 h Vertrag");
  });
  it("la semaine jugée remplace sa copie chargée : aucune heure n'est comptée deux fois", () => {
    karte = AN(); const w = KW47({ 0: MINI, 1: MINI }); kontingentWochenMerken([KW45(), KW46(), KW47()]);   // la copie chargée est plus ancienne
    expect(kontingentFuerName({ week: w, sd: SD, name: MINI }).monat)
      .toEqual({ schluessel: "2026-11", istMin: 32 * 60, sollMin: 40 * 60, prozent: -20 });
  });
  it("sans autre semaine chargée : le mois compte ce qu'il connaît (jamais un blocage inventé)", () => {
    karte = AN(); kontingentWochenMerken(null);
    const r = geste(KW47(), 1);
    expect(r.urteil.monat.istMin).toBe(16 * 60); expect(r.erlaubt).toBe(true);
  });
});

describe("clé allumée : une semaine à cheval sur deux mois", () => {
  const VOLL = () => [KW45(), KW46(), KW47({ 0: MINI, 1: MINI, 2: MINI }), woche("KW48", 23, 10, [kasten({ 0: ACHT }, { 0: MINI })])];   // novembre : 8+8+24+8 = 48 h… déjà au-delà
  it("le mardi 01.12 se juge sur DÉCEMBRE (8 h sur 40) : frei, même si novembre est plein", () => {
    karte = AN(); kontingentWochenMerken([...VOLL(), KW49()]);
    const r = geste(KW49(), 1);
    expect(r.erlaubt).toBe(true); expect(r.stufe).toBe(STUFE.FREI);
    expect(r.urteil.monat.schluessel).toBe("2026-12"); expect(r.urteil.monat.istMin).toBe(8 * 60);
  });
  it("le lundi 30.11 se juge sur NOVEMBRE (56 h sur 40) : über, bloqué", () => {
    karte = AN(); kontingentWochenMerken([...VOLL(), KW49()]);
    const r = geste(KW49(), 0);
    expect(r.erlaubt).toBe(false); expect(r.stufe).toBe(STUFE.UEBER);
    expect(r.urteil.monat.schluessel).toBe("2026-11"); expect(r.urteil.monat.istMin).toBe(56 * 60);
  });
});

describe("clé allumée : le contrat à la semaine garde son juge", () => {
  it("10 h / Woche réglées : 16 h = +60 %, über, bloqué — comme hier, le mois seulement dit", () => {
    const w = () => woche("KW47", 16, 10, [kasten({ 0: ACHT, 1: ACHT }, { 0: WOCHE_V })]);
    karte = ALT(); kontingentWochenMerken([w()]); const hier = geste(w(), 1, WOCHE_V);
    karte = AN(); kontingentWochenMerken([w()]); const an = geste(w(), 1, WOCHE_V);
    expect(an.erlaubt).toBe(false); expect(an.stufe).toBe(STUFE.UEBER);
    expect(an.urteil.monat).toBeUndefined();
    // 22.11 (2) : le jugement de la semaine est celui d'hier ; s'y ajoutent les deux sommes (`beides`) et le mois dit à la suite du message
    const { beides, ...urteilOhne } = an.urteil;
    expect(beides.grund).toBe("woche");
    expect(JSON.stringify({ ...an, urteil: urteilOhne, text: an.text.replace(" · Monat 11.2026: 16,0 h / 43,3 h", "") })).toBe(JSON.stringify(hier));
  });
});

describe("clé allumée : la porte d'écriture (copie, import, lot) juge de même", () => {
  it("un lot qui laisse le mois dans le contrat passe ; un lot qui le dépasse est nommé", () => {
    karte = AN(); kontingentWochenMerken([KW45(), KW46(), KW47()]);
    const ok = wocheMitZelle(KW47(), 0, 0, 1, "gemeldet", MINI);                       // 32 h
    expect(kontingentUeberschreitungen({ alt: KW47(), neu: ok, sd: SD, toleranz: 15 })).toEqual([]);
    const zuviel = KW47({ 0: MINI, 1: MINI, 2: MINI, 3: MINI });                         // 48 h
    const o = kontingentUeberschreitungen({ alt: KW47(), neu: zuviel, sd: SD, toleranz: 15 });
    expect(o.map((x) => x.name)).toEqual([MINI]);
    expect(o[0].text).toContain("Monat 11.2026: 48,0 h / 40,0 h Vertrag (+20 %)");
  });
  it("clé éteinte : le même lot à 32 h est refusé (la semaine seule, comme hier)", () => {
    karte = ALT(); kontingentWochenMerken([KW45(), KW46(), KW47()]);
    const ok = wocheMitZelle(KW47(), 0, 0, 1, "gemeldet", MINI);
    expect(kontingentUeberschreitungen({ alt: KW47(), neu: ok, sd: SD, toleranz: 15 }).map((x) => x.name)).toEqual([MINI]);
  });
});
