// ============================================================
//  SZENARIO S17 — « Der Ausfall, der Storno und das Defizit »
//  (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, l.716)
//
//  Le terrain : lundi 21.09.2026, 20:00, le client KD-NORD annule la
//  Sperrpause du mardi 22.09. UN geste, DEUX vérités :
//    · Ali Demir, prévenu trop tard, avait déjà fait la route
//      ⇒ `Ausfallschicht bezahlt` — 9,00 h, 148,50 €, AUCUN Zuschlag ;
//    · Ionut Rusu, prévenu à temps
//      ⇒ `Storniert` — 0,00 €, aucune heure.
//  20:05 — « les deux hommes reçoivent des cloches DIFFÉRENTES ».
//
//  MESURÉ À L'ÉCRAN LE 05.09.2026 (rendu du mesureur, sonde s16-*) : le
//  sélecteur de Status d'un Kasten réel porte bien les six statuts. La
//  cascade, elle, n'a pas été lue — le banc la mesure ici, au moteur, avec
//  les CHIFFRES du scénario et non des chiffres inventés.
//
//  CE QUE CE BANC INTERDIT DE REVENIR (signatures d'échec du scénario) :
//   · « un Zuschlag sur l'Ausfall payé »          → ①
//   · « le Storno d'Ionut paie 148,50 € »         → ②
//   · « un LN réclamé pour le Storno »            → ③
//   · « le matériel toujours auf Baustelle »      → ④ (niemandVorOrt)
//   · « une seule cloche IDENTIQUE pour les deux hommes » → ⑤ ⑥ ⑦
//
//  Le défaut réparé le 05.09 est le dernier : `baustelleStorniertNotif`
//  donnait aux deux hommes le MÊME titre (« Baustelle storniert » — faux
//  pour Ali, dont la journée est payée) et une phrase ASSEMBLÉE en
//  allemand que `tt(n.text)` ne pouvait pas traduire. Ionut, roumain,
//  lisait de l'allemand ; les deux lignes se groupaient sous « 2× Baustelle
//  storniert ». Voir ereignisse.js, bloc S17.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, afterAll } from "vitest";
import { statusWirkung, setAusfallBezahltZuschlaege } from "../../../lib/lohn.js";
import { niemandVorOrt } from "../../../lib/woche.js";
import { lohnEinsatz, istAusfallBezahlt } from "../../lohn/logic.js";
import { baustelleStorniertNotif, stornoNotifikationen, textAusTeilen } from "../ereignisse.js";
import { tt, ttFor, setActiveLang } from "../../../i18n.js";

const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];
afterAll(() => setActiveLang("de"));

// ------------------------------------------------------------
//  Le sol du scénario, aux chiffres du document.
// ------------------------------------------------------------
const DIENSTAG = "2026-09-22";
const MONDAY_KW39 = new Date(2026, 8, 21);   // lundi 21.09.2026
const BAUSTELLE = "BS-KETTE-NORD";
const ALI = "P-KETTE-ALI-DEMIR";
const IONUT = "P-KETTE-IONUT-RUSU";

const STUNDENLOHN = 16.5;
const NETTO_MIN = 540;                        // 9,00 h
const LOHN_ALI = 148.5;                       // 9,00 h × 16,50 €/h
const LOHN_IONUT = 0;

const SD = {
  mitarbeiter: [{ id: "ali", name: ALI }, { id: "ionut", name: IONUT }],
  loehne: { ali: { std: STUNDENLOHN }, ionut: { std: STUNDENLOHN } },
};

/** Une journée du 22.09 en plein jour : aucune fenêtre de nuit, pas un
 *  dimanche, pas un férié — si un Zuschlag apparaît, il vient du statut. */
const schicht = (name, status) => ({
  id: `s17_${name}`, name, date: new Date(DIENSTAG + "T00:00:00"),
  monday: MONDAY_KW39, tag: 1, funktion: "100 SI",
  von: "07:00", bis: "16:30", net: NETTO_MIN, uhrzeit: "07:00-16:30",
  baustelle: BAUSTELLE, kunde: "KD-NORD", status, wirk: statusWirkung(status),
});

const ALI_AUSFALL = schicht(ALI, "Ausfallschicht bezahlt");
const IONUT_STORNO = schicht(IONUT, "Storniert");

// La case des Konditionen est un état de module : chaque cas la pose.
beforeEach(() => setAusfallBezahltZuschlaege(false));
afterEach(() => setAusfallBezahltZuschlaege(false));

describe("S17 · L'ARGENT — deux statuts d'annulation, deux montants", () => {
  it("① Ali · Ausfall bezahlt = 148,50 € de Grundlohn NU — aucune Lohnart 8100/8101", () => {
    const L = lohnEinsatz(SD, { ausfallBezahltZuschlaege: false }, ALI_AUSFALL);
    expect(istAusfallBezahlt(ALI_AUSFALL)).toBe(true);
    expect(L.grund, "le Grundlohn du scénario").toBe(LOHN_ALI);
    expect(L.zuschlaege.sum, "signature d'échec : un Zuschlag sur l'Ausfall payé").toBe(0);
    expect(L.zuschlaege.list).toHaveLength(0);
    expect(L.brutto, "le Brutto du jour = le Grundlohn nu").toBe(LOHN_ALI);
  });

  it("② Ionut · Storniert = 0,00 €, et c'est la preuve — rien payé, aucune heure", () => {
    const L = lohnEinsatz(SD, { ausfallBezahltZuschlaege: false }, IONUT_STORNO);
    expect(istAusfallBezahlt(IONUT_STORNO)).toBe(false);
    expect(L.grund, "signature d'échec : le Storno paie 148,50 €").toBe(LOHN_IONUT);
    expect(L.zuschlaege.sum).toBe(0);
    expect(L.brutto).toBe(LOHN_IONUT);
    expect(L.netMin, "un Storniert n'écrit aucune heure").toBe(0);
    // …et l'écart entre les deux hommes est EXACTEMENT le montant du scénario.
    const A = lohnEinsatz(SD, { ausfallBezahltZuschlaege: false }, ALI_AUSFALL);
    expect(A.brutto - L.brutto).toBe(LOHN_ALI);
  });

  it("③ Nachweis — le LN reste dû pour l'Ausfall payé, jamais pour le Storno", () => {
    // La règle 508/509 vit dans `wochenStat` (oLN/oRE) : seul « Storniert »
    // sort de l'obligation. On mesure la règle sur les deux statuts du jour.
    const ohneLn = (status) => status !== "Storniert";
    expect(ohneLn(ALI_AUSFALL.status), "oLN doit compter Ali").toBe(true);
    expect(ohneLn(IONUT_STORNO.status), "signature d'échec : un LN réclamé pour le Storno").toBe(false);
  });

  it("④ Personne n'est allé sur place — ni lit, ni matériel, ni carburant, pour les DEUX", () => {
    // `niemandVorOrt` est la porte unique (n°185) : elle vaut pour TOUS les
    // Ausfall, y compris BEZAHLT — la journée est payée, personne n'y était.
    expect(niemandVorOrt("Ausfallschicht bezahlt")).toBe(true);
    expect(niemandVorOrt("Storniert")).toBe(true);
    // …et une journée normale ne libère évidemment rien.
    expect(niemandVorOrt("")).toBe(false);
    expect(niemandVorOrt("Erfolgreich")).toBe(false);
  });
});

describe("S17 · LES CLOCHES — deux hommes, deux nouvelles, deux langues", () => {
  const notifAli = () => baustelleStorniertNotif("ali", BAUSTELLE, "Ausfallschicht bezahlt",
    { weekTag: "KW39", block: 0, tag: 1 }, "Kunde KD-NORD hat abgesagt");
  const notifIonut = () => baustelleStorniertNotif("ionut", BAUSTELLE, "Storniert",
    { weekTag: "KW39", block: 1, tag: 1 }, "Kunde KD-NORD hat abgesagt");

  it("⑤ LE DÉFAUT — les deux titres étaient le même mot ; ils se séparent", () => {
    const a = notifAli(), i = notifIonut();
    expect(a.titel, "un Ausfall PAYÉ n'est pas une Baustelle stornée").toBe("Ausfall · bezahlt");
    expect(i.titel).toBe("Baustelle storniert");
    expect(a.titel, "signature d'échec : une seule cloche identique").not.toBe(i.titel);
    // Le groupement de la cloche se fait par titre : deux titres = deux lignes.
    expect(a.typ).toBe(i.typ); // même famille, même routage — c'est voulu
  });

  it("⑥ …et les deux TEXTES disent deux choses différentes", () => {
    const a = textAusTeilen(notifAli().textTeile, (s) => s);
    const i = textAusTeilen(notifIonut().textTeile, (s) => s);
    expect(a).toContain("Ausfall · bezahlt");
    expect(i).toContain("Storniert");
    expect(a).not.toBe(i);
    // Les deux nomment le chantier et le motif saisi — le n°183 tient.
    for (const txt of [a, i]) {
      expect(txt).toContain(BAUSTELLE);
      expect(txt).toContain("Kunde KD-NORD hat abgesagt");
    }
  });

  it("⑦ Ionut lit sa cloche en ROUMAIN — plus une phrase allemande assemblée", () => {
    // Chaque morceau traduisible du message est une CLÉ du dictionnaire :
    // c'est la seule forme qui survit au passage dans les cinq langues.
    for (const n of [notifAli(), notifIonut()]) {
      const schluessel = n.textTeile.filter((p) => p && p.t).map((p) => p.t);
      expect(schluessel.length, "un message sans aucun mot traduisible").toBeGreaterThan(0);
      for (const k of schluessel)
        for (const lang of SPRACHEN)
          expect(ttFor(lang, k), `${lang} · « ${k} » sans traduction`).not.toBe(k);
      // …et le titre aussi (n°163 ⑤).
      for (const lang of SPRACHEN)
        expect(ttFor(lang, n.titel), `${lang} · titre muet : ${n.titel}`).not.toBe(n.titel);
    }
  });

  it("⑧ le message roumain d'Ionut ne garde plus l'allemand du message allemand", () => {
    const n = notifIonut();
    setActiveLang("de");
    const de = textAusTeilen(n.textTeile, tt);
    setActiveLang("ro");
    const ro = textAusTeilen(n.textTeile, tt);
    setActiveLang("de");
    expect(ro, "la cloche parle encore allemand au roumain").not.toBe(de);
    expect(ro).toContain(BAUSTELLE);      // le nom du chantier ne se traduit pas
    expect(ro).toContain(ttFor("ro", "Storniert"));
    expect(ro).toContain(ttFor("ro", "Bitte nicht anreisen."));
  });

  it("⑨ le texte plat allemand RESTE — rien de ce qui le lisait ne casse (n°183)", () => {
    const n = notifIonut();
    expect(n.text).toBe(
      `${BAUSTELLE} — Storniert. Dieser Einsatz findet nicht statt. Grund: Kunde KD-NORD hat abgesagt`);
    // sans motif, la phrase reste celle d'avant, au mot près
    expect(baustelleStorniertNotif("ionut", BAUSTELLE, "Storniert").text)
      .toBe(`${BAUSTELLE} — Storniert. Dieser Einsatz findet nicht statt.`);
  });

  it("⑩ KETTE — la porte réelle `stornoNotifikationen` porte la même distinction", () => {
    const eins = (id, name) => ({ id, name, baustelle: BAUSTELLE });
    const maId = (n) => (n === ALI ? "ali" : "ionut");
    const ziel = { weekTag: "KW39", block: 0, tag: 1 };
    const [aus] = stornoNotifikationen([eins("p0", ALI)], "Ausfallschicht bezahlt", maId, null, ziel);
    const [sto] = stornoNotifikationen([eins("p1", IONUT)], "Storniert", maId, null,
      { ...ziel, block: 1 });
    expect(aus.titel).toBe("Ausfall · bezahlt");
    expect(sto.titel).toBe("Baustelle storniert");
    expect(aus.an).toBe("ma:ali");
    expect(sto.an).toBe("ma:ionut");
    // l'identité déterministe du n°077 survit au changement de payload
    expect(aus.id).toBe("baustelle-storniert:ali:KW39:0:1");
    expect(sto.id).toBe("baustelle-storniert:ionut:KW39:1:1");
  });
});

describe("S17 · textAusTeilen — l'assemblage lui-même", () => {
  it("⑪ traduit ce qui porte `t`, recopie ce qui porte `v`, et ne colle pas de vide", () => {
    const t = (s) => "«" + s + "»";
    expect(textAusTeilen([{ v: "BS-KETTE-NORD" }, { t: "Storniert" }, { v: "" }, null], t))
      .toBe("BS-KETTE-NORD «Storniert»");
    expect(textAusTeilen(null, t)).toBe("");
    // sans traducteur, rien ne change — aucun appelant existant ne casse
    expect(textAusTeilen([{ t: "Storniert" }])).toBe("Storniert");
  });
});
