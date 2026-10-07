// ============================================================
//  SMART · LOT E, PARTIE 1 — LE BANC DE « VERBUNDEN ».
//  (Concept Assistent V5 + SMART, version 2, §2.4.)
//
//  CE QU'IL DÉFEND, dans l'ordre d'importance :
//   ① LES TROIS ÉTATS NE SE CONFONDENT PAS. Un groupe LU avec zéro entrée
//     (« rien n'est relié ») n'est pas un groupe NON LU (« je ne sais pas »),
//     et un groupe non lu faute de source n'est pas un groupe non lu faute de
//     code. Trois faits, et le §2.4 n'en nomme qu'un : c'est à ce fichier de
//     tenir les trois distincts.
//   ② AUCUN CALCUL NEUF. Le volet appelle `weekEinsaetze`, `maPlanbar`,
//     `nkFuerProbe`, `entscheidungenFuer`. Les cas ci-dessous construisent un
//     monde, appellent AUSSI la fonction d'origine, et comparent : si le volet
//     se mettait à juger par lui-même, les deux divergeraient.
//   ③ AUCUN NOMBRE DANS UN TEXTE, AUCUNE VUE INVENTÉE. Une phrase qui porte
//     son nombre n'est pas traduisible ; un `ziel.view` qui n'existe pas dans
//     la matrice mène à un écran blanc.
// ============================================================
import { describe, it, expect } from "vitest";
import { verbundenFuer, verbundenStand, VERBUNDEN_DIMENSIONEN, VERBUNDEN_GRUND }
  from "../verbunden.js";
import { DISPO_ALLOW } from "../../roles.js";
import { emptyBlock, weekEinsaetze, setBestaetigungsTor } from "../../woche.js";
import { maPlanbar } from "../../../modules/verwaltung/logic.js";
// Les producteurs eux-mêmes : chaque cas compare le volet à SA source.
import { lnWarteschlange, dossierMeta } from "../../../modules/ln/dossier.js";
import { wasFehlt, zeitbefundId } from "../../../modules/zeitbefund/logic.js";
import { fahrzeugFuerMitarbeiterAm } from "../../../modules/fuhrpark/logic.js";
import { arbzgMessung, ARBZG_MINUTEN } from "../../arbzg.js";
import { DRAUSSEN_STATUS } from "../../../modules/material/logic.js";
import { varianteText } from "../../zwilling/variante.js";
import { antragOffen, statusInfo } from "../../../modules/antraege/logic.js";
import { unterweisungStand } from "../../unterweisung-stand.js";
import { maFahrtAm } from "../../../modules/fahrgemeinschaft/logic.js";
import { matNormalisieren, matAnzeige } from "../../atws.js";
import { koepfeAm } from "../../../modules/unterkunft/logic.js";
import { DIMENSION_IDS } from "../dimensionen.js";

const ALLE_ANSICHTEN = new Set(Object.values(DISPO_ALLOW).flat());

const MO = 0, DI = 1;
const machePers = (funktion, name) => {
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  [MO, DI].forEach((d) => { perDay[d] = { funktion, gemeldet: name, abgerechnet: "", auto: "" }; });
  return { perDay };
};

/** Une semaine inventée, et elle le dit : deux hommes, deux jours, un chantier. */
function macheWoche() {
  const b = emptyBlock();
  b.titles[MO] = "Kandel";
  b.titles[DI] = "Kandel";
  [MO, DI].forEach((d) => {
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "InfraGO", anr: "A-9001" };
  });
  b.pers = [machePers("100 SI", "Adel Mansour"), machePers("150 SA", "Bea Bauer")];
  return { tag: "05.10-11.10.26", monday: new Date(2026, 9, 5).toISOString(), blocks: [b] };
}

const WOCHE = macheWoche();

const DOK_TYPEN = [
  { id: "t1", name: "Bahnübergangsposten-Schein", voraussetzung: true, funktionen: [] },
];
const MA_DOKUMENTE = [
  { id: "d1", maName: "Adel Mansour", typId: "t1", ablaufAm: "2020-01-01", pruefung: "geprueft" },
];

/** Tous les groupes d'un résultat, à plat, par titre. */
const nachTitel = (r) => Object.fromEntries(r.gruppen.map((g) => [g.titel, g]));

describe("SMART · E1 · les trois états d'un groupe", () => {
  it("①  un monde VIDE ne rend aucun groupe lu — et nomme la source qui manque", () => {
    const r = verbundenFuer({ art: "person", name: "Adel Mansour" }, {});
    expect(r.gruppen.length, "les groupes sont nommés même quand ils sont muets")
      .toBeGreaterThan(5);
    for (const g of r.gruppen) {
      expect(g.gelesen, `« ${g.titel} » prétend avoir lu un monde vide`).toBe(false);
      expect(g.grund, `« ${g.titel} » est muet sans dire pourquoi`).toBeTruthy();
      expect(VERBUNDEN_GRUND[g.grund], `motif inconnu : ${g.grund}`).toBeTruthy();
      expect(g.eintraege, "un groupe non lu ne porte JAMAIS d'entrée").toEqual([]);
    }
    const stand = verbundenStand(r);
    expect(stand.gelesen).toBe(0);
    expect(stand.gesamt).toBe(r.gruppen.length);
  });

  it("②  « pas de source » et « pas encore branché » ne se confondent pas", () => {
    const r = verbundenFuer({ art: "person", name: "Adel Mansour" }, {});
    const g = nachTitel(r);
    expect(g["Schichten"].grund, "la source manque au monde").toBe("quelle_fehlt");
    // 07.10.2026 — IL N'Y A PLUS AUCUN GROUPE NON BRANCHÉ, et c'est la fin du
    // lot E : les quinze de la table du §2.4 lisent tous leur source. Ce cas
    // gardait jusqu'ici un témoin vivant (« Fahrzeug », puis
    // « Fahrgemeinschaft », puis « Lektionen ») qui tombait à chaque pose. Le
    // motif `nicht_angeschlossen` RESTE au catalogue et garde son sens — il
    // servira au premier groupe d'un objet neuf (LN, véhicule, mois, dossier,
    // §2.4) — mais plus aucun groupe ne le porte aujourd'hui, et le cas ㉒ le
    // vérifie plutôt que de faire semblant.
    expect(VERBUNDEN_GRUND.nicht_angeschlossen, "le motif existe toujours au catalogue").toBeTruthy();
    // `{}` EST un monde lu — c'est la règle de `fileGelesen` (« `null` ≠ un
    // objet vide ») : ce qui manque alors n'est pas la file, c'est le profil.
    expect(g["Offene Aufgaben"].grund).toBe("ohne_profil");
    // Et un monde ABSENT, lui, manque bien de source.
    const ohneWelt = nachTitel(verbundenFuer({ art: "person", name: "Adel Mansour" }, null,
      { profil: "einsatzleiter" }));
    expect(ohneWelt["Offene Aufgaben"].grund).toBe("quelle_fehlt");
  });

  it("③  un groupe LU et VIDE dit « rien », pas « je ne sais pas »", () => {
    setBestaetigungsTor(null);
    // Le monde porte bien les semaines ; simplement, cet homme n'y est pas.
    const r = verbundenFuer({ art: "person", name: "Niemand Hier" }, { weeks: [WOCHE] });
    const g = nachTitel(r)["Schichten"];
    expect(g.gelesen, "la source a été lue").toBe(true);
    expect(g.grund).toBe(null);
    expect(g.eintraege, "…et elle ne contient rien pour lui").toEqual([]);
  });

  it("④  sans profil, la file des tâches ne se lit pas — elle porte des droits", () => {
    // `kompass.js` garde `entscheidungenAlle` PRIVÉE, « pour qu'on voie qu'aucun
    // droit n'est contourné ». Le volet n'a aucune liste fermée pour le borner :
    // il exige donc le profil, et le dit.
    const ohne = nachTitel(verbundenFuer({ art: "person", name: "Adel Mansour" }, { jetzt: "2026-10-07" }));
    expect(ohne["Offene Aufgaben"].gelesen).toBe(false);
    expect(ohne["Offene Aufgaben"].grund).toBe("ohne_profil");
    const mit = nachTitel(verbundenFuer({ art: "person", name: "Adel Mansour" },
      { jetzt: "2026-10-07" }, { profil: "einsatzleiter" }));
    expect(mit["Offene Aufgaben"].gelesen, "avec un profil, elle se lit").toBe(true);
  });
});

describe("SMART · E1 · le volet n'établit aucun fait", () => {
  it("⑤  les vacations viennent de `weekEinsaetze`, au nom EFFECTIF", () => {
    setBestaetigungsTor(null);
    const r = nachTitel(verbundenFuer({ art: "person", name: "Adel Mansour" }, { weeks: [WOCHE] }));
    const g = r["Schichten"];
    expect(g.gelesen).toBe(true);
    // La SOURCE, appelée ici même : si le volet jugeait par lui-même, les deux
    // nombres divergeraient au premier changement de la règle du nom.
    const direkt = weekEinsaetze(WOCHE).filter((e) => e.name === "Adel Mansour").length;
    expect(direkt, "le fixture porte bien des vacations").toBeGreaterThan(0);
    expect(g.eintraege.reduce((s, e) => s + (e.zahl || 0), 0)).toBe(direkt);
  });

  it("⑥  les pièces viennent de `maPlanbar`, motif par motif", () => {
    const welt = { maDokumente: MA_DOKUMENTE, dokumentTypen: DOK_TYPEN, jetzt: "2026-10-07" };
    const g = nachTitel(verbundenFuer({ art: "person", name: "Adel Mansour" }, welt))["Unterlagen & Fristen"];
    expect(g.gelesen).toBe(true);
    const direkt = maPlanbar(MA_DOKUMENTE, DOK_TYPEN, [], new Date("2026-10-07"), null);
    // Autant d'entrées que de motifs — pas une de plus, pas une de moins.
    if (direkt.gruende.length) {
      expect(g.eintraege.length).toBe(direkt.gruende.length);
      expect(g.eintraege.some((e) => e.namen.includes("Bahnübergangsposten-Schein"))).toBe(true);
    } else {
      expect(g.eintraege.length).toBe(1);
    }
  });

  it("⑦  les personnes d'une Baustelle sortent du plan, dédoublonnées", () => {
    setBestaetigungsTor(null);
    const g = nachTitel(verbundenFuer({ art: "baustelle", name: "Kandel" }, { weeks: [WOCHE] }))["Personen"];
    expect(g.gelesen).toBe(true);
    expect(g.eintraege).toHaveLength(1);
    expect(g.eintraege[0].namen.sort()).toEqual(["Adel Mansour", "Bea Bauer"]);
    expect(g.eintraege[0].zahl, "le nombre voyage à côté du texte").toBe(2);
  });
});

// ============================================================
//  LES SIX SOURCES BRANCHÉES LE 07.10, CHACUNE CONTRE SON PRODUCTEUR.
//
//  Pour chacune : un monde SANS la source (le groupe se tait et dit pourquoi),
//  puis un monde AVEC (le groupe parle, et dit ce que la fonction d'origine
//  dit). Un fixture dont la forme est inventée rendrait un zéro MESURÉ, donc
//  muet — c'est la faute que [[lire-la-forme-chez-son-producteur]] nomme, et
//  ces cas sont écrits pour qu'elle se voie.
// ============================================================
describe("SMART · E1 · les six sources branchées", () => {
  const PERSON = { art: "person", name: "Adel Mansour" };

  it("⑬  les Leistungsnachweise : sans `lnState`, le groupe se tait", () => {
    const g = nachTitel(verbundenFuer(PERSON, { weeks: [WOCHE] }))["Offene Leistungsnachweise"];
    expect(g.gelesen).toBe(false);
    expect(g.grund).toBe("quelle_fehlt");
  });

  it("⑭  …et avec lui, il lit `lnWarteschlange`, destinataire par destinataire", () => {
    setBestaetigungsTor(null);
    const welt = { weeks: [WOCHE], lnState: {}, stammdaten: { mitarbeiter: [] } };
    // La SOURCE, appelée ici : le volet ne doit jamais en voir plus qu'elle.
    const direkt = lnWarteschlange(welt.weeks, welt.lnState, { stammdaten: welt.stammdaten });
    const g = nachTitel(verbundenFuer(PERSON, welt))["Offene Leistungsnachweise"];
    expect(g.gelesen).toBe(true);
    const gezaehlt = g.eintraege.reduce((s, e) => s + (e.zahl || 0), 0);
    const fuerIhn = direkt.filter((d) => d.empfaenger && d.empfaenger.name === "Adel Mansour"
      && !dossierMeta(d.status).zaehltAlsErledigt).length;
    expect(gezaehlt).toBe(fuerIhn);
  });

  it("⑮  la Bestätigung d'une Schicht : sans `conf2`, aucun verdict fabriqué", () => {
    // Sans les magasins du tri-état, `wochenStatus` répondrait « offen » pour
    // tout le monde : ce serait un verdict inventé, pas une lecture.
    const g = nachTitel(verbundenFuer({ art: "schicht", sid: "s-1" }, { weeks: [WOCHE] }))["Bestätigung"];
    expect(g.gelesen).toBe(false);
    expect(g.grund).toBe("quelle_fehlt");
  });

  it("⑯  …et avec eux, elle porte le nom EFFECTIF et l'état, jamais dans la phrase", () => {
    setBestaetigungsTor(null);
    const eins = weekEinsaetze(WOCHE);
    expect(eins.length, "le fixture porte des vacations").toBeGreaterThan(0);
    const welt = { weeks: [WOCHE], conf: {}, conf2: {} };
    const g = nachTitel(verbundenFuer({ art: "schicht", sid: eins[0].id }, welt))["Bestätigung"];
    expect(g.gelesen).toBe(true);
    expect(g.eintraege.length).toBeGreaterThan(0);
    // Le nom et l'état voyagent à CÔTÉ : la phrase reste traduisible.
    expect(g.eintraege[0].namen).toContain(eins[0].name);
    expect(g.eintraege[0].text).not.toContain(eins[0].name);
  });

  it("⑰  les Ist-Zeiten : la clé du magasin se relit par `idTeile`, pas à la main", () => {
    const id = zeitbefundId({ sid: "s-9", person: "Adel Mansour" });
    expect(id, "le producteur fabrique bien une clé").toBeTruthy();
    const zb = { praesenz: { status: "anwesend" }, durchfuehrung: { status: "offen" }, ist: null };
    const welt = { zeitbefunde: { [id]: zb } };
    const g = nachTitel(verbundenFuer(PERSON, welt))["Ist-Zeiten"];
    expect(g.gelesen).toBe(true);
    // Autant de manques que `wasFehlt` en nomme — pas un de plus.
    const direkt = wasFehlt(zb);
    expect(direkt.length, "le fixture produit bien des manques").toBeGreaterThan(0);
    expect(g.eintraege.reduce((s, e) => s + (e.zahl || 0), 0)).toBe(direkt.length);
    for (const e of g.eintraege) expect(direkt).toContain(e.namen[0]);
  });

  it("⑱  …et la même Schicht les retrouve par son `sid`", () => {
    const id = zeitbefundId({ sid: "s-9", person: "Adel Mansour" });
    const welt = { zeitbefunde: { [id]: { praesenz: { status: "offen" } } } };
    const g = nachTitel(verbundenFuer({ art: "schicht", sid: "s-9" }, welt))["Ist-Zeiten"];
    expect(g.gelesen).toBe(true);
    expect(g.eintraege.length).toBeGreaterThan(0);
  });

  it("⑲  le Lohn : les anomalies du Prüfassistent, leur TYPE en clé", () => {
    const lohn = (welt) => nachTitel(verbundenFuer(PERSON, welt))["Lohn des Monats"];
    expect(lohn({}).gelesen).toBe(false);
    expect(lohn({}).grund).toBe("quelle_fehlt");
    // ============================================================
    //  07.10.2026 — LE GROUPE EXIGE SES DEUX SOURCES, et c'est un durcissement.
    //  La première version lisait les retenues carburant en `|| []`, sur un
    //  champ que PERSONNE n'écrit : la règle ⑧ du Prüfassistent ne pouvait
    //  rien trouver, et le groupe concluait « Keine Abweichung im Lohn ». Un
    //  calme faux, produit par le repli. Avec le résultat de paie SEUL, le
    //  groupe dit maintenant qu'une source lui manque.
    // ============================================================
    expect(lohn({ lohnRes: { rows: [] } }).gelesen,
      "le résultat de paie seul ne suffit pas : la retenue carburant est une règle").toBe(false);
    expect(lohn({ lohnRes: { rows: [] } }).grund).toBe("quelle_fehlt");
    expect(lohn({ lohnabzuege: [] }).gelesen, "et les retenues seules non plus").toBe(false);
    // Les DEUX données, une paie vide : le groupe se lit — et ne trouve rien.
    const mit = lohn({ lohnRes: { rows: [] }, lohnabzuege: [] });
    expect(mit.gelesen).toBe(true);
    expect(mit.eintraege).toEqual([]);
  });

  it("⑳  le logement : `belegungAm` au jour dit, jamais « en général »", () => {
    const welt = {
      jetzt: "2026-10-07",
      unterkuenfte: [{ id: "u1", name: "Haus Kandel",
        belegungen: [{ name: "Adel Mansour", von: "2026-10-01", bis: "2026-10-31", bett: "B2" }] }],
    };
    const g = nachTitel(verbundenFuer(PERSON, welt))["Unterkunft"];
    expect(g.gelesen).toBe(true);
    expect(g.eintraege.length).toBe(1);
    expect(g.eintraege[0].namen).toContain("Haus Kandel");
    // Hors période, le même monde ne trouve plus rien — et le DIT.
    const spaeter = nachTitel(verbundenFuer(PERSON, { ...welt, jetzt: "2026-12-01" }))["Unterkunft"];
    expect(spaeter.gelesen).toBe(true);
    expect(spaeter.eintraege).toEqual([]);
  });

  it("㉑  le véhicule : jugé par IDENTIFIANT, via la fiche — jamais par le nom", () => {
    const welt = {
      jetzt: "2026-10-07",
      stammdaten: { mitarbeiter: [{ id: "m1", name: "Adel Mansour" }] },
      fzZuordnungen: [{ mitarbeiterId: "m1", fahrzeugId: "f1", von: "2026-09-01", bis: "" }],
      fahrzeuge: [{ id: "f1", kennzeichen: "KL-JO 123" }],
    };
    const g = nachTitel(verbundenFuer(PERSON, welt))["Fahrzeug"];
    expect(g.gelesen).toBe(true);
    expect(g.eintraege[0].namen).toContain("KL-JO 123");
    // La même affectation lue par `fahrzeugFuerMitarbeiterAm` : même réponse.
    expect(fahrzeugFuerMitarbeiterAm(welt.fzZuordnungen, "m1", "2026-10-07")).toBe("f1");
    // Sans fiche, on ne devine pas : le groupe est LU, et vide.
    const ohneAkte = nachTitel(verbundenFuer(PERSON,
      { ...welt, stammdaten: { mitarbeiter: [] } }))["Fahrzeug"];
    expect(ohneAkte.gelesen).toBe(true);
    expect(ohneAkte.eintraege).toEqual([]);
  });

  it("㉒bis  la Ruhezeit : `arbzgMessung` et SON seuil, jamais un nombre écrit ici", () => {
    setBestaetigungsTor(null);
    const eins = weekEinsaetze(WOCHE);
    const welt = { weeks: [WOCHE] };
    const g = nachTitel(verbundenFuer({ art: "schicht", sid: eins[0].id }, welt))["Ruhezeit"];
    // La semaine est lue : `arbzgMessung` a mesuré.
    expect(arbzgMessung(WOCHE, eins[0].name).gemessen).toBe(true);
    expect(g.gelesen).toBe(true);
    // Le seuil vient de sa source. Un banc qui garde un chiffre périmé ment le
    // jour où la loi change : on compare à `ARBZG_MINUTEN.ruhe`, pas à 660.
    for (const e of g.eintraege)
      expect(e.zahl, "seule une lacune SOUS le seuil entre").toBeLessThan(ARBZG_MINUTEN.ruhe);
  });

  it("㉒ter  …et une semaine NON LUE ne se lit pas « tout va bien »", () => {
    // `arbzgMessung` dit elle-même qu'un objet sans `blocks` est une semaine
    // qu'on n'a pas lue, pas une semaine vide. Le volet recopie ce fait.
    const ohne = { weeks: [{ tag: "x", monday: "" }] };
    expect(arbzgMessung(ohne.weeks[0], "Adel Mansour").gemessen).toBe(false);
    const g = nachTitel(verbundenFuer({ art: "schicht", sid: "s-1" }, ohne))["Ruhezeit"];
    expect(g.gelesen).toBe(false);
    expect(g.eintraege).toEqual([]);
  });

  it("㉒quater  le LN d'une Schicht vient de SON Kasten, pas du titre du chantier", () => {
    setBestaetigungsTor(null);
    const eins = weekEinsaetze(WOCHE);
    const welt = { weeks: [WOCHE], lnState: {}, stammdaten: { mitarbeiter: [] } };
    const g = nachTitel(verbundenFuer({ art: "schicht", sid: eins[0].id }, welt))["Leistungsnachweis"];
    expect(g.gelesen).toBe(true);
    // Chaque entrée doit correspondre à un dossier du MÊME `weekTag` et `bi` :
    // chercher par le titre rapprocherait deux Kästen homonymes de deux semaines.
    const dossiers = lnWarteschlange(welt.weeks, welt.lnState, { stammdaten: welt.stammdaten });
    const erlaubt = new Set(dossiers
      .filter((d) => d.weekTag === eins[0].weekTag && d.bi === eins[0].block)
      .map((d) => d.titel));
    for (const e of g.eintraege)
      expect([...erlaubt].some((t) => e.namen.includes(t))).toBe(true);
  });

  it("㉓  le matériel : la DERNIÈRE écriture par article, jamais une somme", () => {
    // `bestandJeBaustelle` replie l'historique : une ligne par couple
    // chantier|article, la plus récente. Additionner les mouvements ici
    // donnerait un stock qui n'est celui de personne.
    const verlauf = [
      { baustelle: "Kandel", name: "Warnkegel", menge: 10, status: "auf Baustelle", monday: 1, dtag: 1 },
      { baustelle: "Kandel", name: "Warnkegel", menge: 3, status: "auf Baustelle", monday: 2, dtag: 1 },
      { baustelle: "Kandel", name: "Absperrband", menge: 1, status: "zurück", monday: 1, dtag: 1 },
      { baustelle: "Woerth", name: "Handlampe", menge: 2, status: "auf Baustelle", monday: 1, dtag: 1 },
    ];
    const g = nachTitel(verbundenFuer({ art: "baustelle", name: "Kandel" },
      { materialVerlauf: verlauf }))["Material"];
    expect(g.gelesen).toBe(true);
    // Un seul article dehors sur ce chantier, à sa DERNIÈRE quantité.
    expect(g.eintraege).toHaveLength(1);
    expect(g.eintraege[0].namen).toContain("Warnkegel");
    expect(g.eintraege[0].zahl, "3, la dernière écriture — pas 13").toBe(3);
    // Et « dehors » est ce que la source nomme, pas une liste écrite ici.
    expect(DRAUSSEN_STATUS).toContain("auf Baustelle");
  });

  it("㉔  l'Auftrag : les variantes DÉJÀ décidées, et ce qui leur manquait", () => {
    const g0 = nachTitel(verbundenFuer({ art: "baustelle", name: "Kandel" }, {}))["Auftrag & Machbarkeit"];
    expect(g0.gelesen).toBe(false);
    expect(g0.grund).toBe("quelle_fehlt");
    const welt = { varianten: [
      { option: "A", status: "angenommen", anfrage: { baustelle: "Kandel" },
        schnappschuss: { fehlendeQuellen: ["verfuegbarkeit"] } },
      { option: "B", status: "erfasst", anfrage: { baustelle: "Woerth" }, schnappschuss: { fehlendeQuellen: [] } },
    ] };
    const g = nachTitel(verbundenFuer({ art: "baustelle", name: "Kandel" }, welt))["Auftrag & Machbarkeit"];
    expect(g.gelesen).toBe(true);
    // La variante de l'autre chantier n'entre pas.
    expect(g.eintraege.some((e) => e.namen.includes("Variante B"))).toBe(false);
    expect(g.eintraege.some((e) => e.namen.includes("Variante A"))).toBe(true);
    // Le mot vient de `varianteText`, pas d'une phrase écrite ici.
    expect(g.eintraege[0].namen).toContain(varianteText(welt.varianten[0]));
    // Et ce qui MANQUAIT à la simulation se dit : une variante calculée sur
    // des sources incomplètes n'est pas un verdict.
    expect(g.eintraege.some((e) => e.namen.includes("verfuegbarkeit"))).toBe(true);
  });

  it("㉕  les Anträge : `antragOffen` juge, pas une liste de statuts écrite ici", () => {
    const antraege = [
      { name: "Adel Mansour", typ: "tausch", status: "genehmigt" },   // approuvé ≠ fini
      { name: "Adel Mansour", typ: "vorschuss", status: "kollege" },
      { name: "Adel Mansour", typ: "vorschuss", status: "umgesetzt" }, // clos
      { name: "Bea Bauer", typ: "tausch", status: "beantragt" },       // quelqu'un d'autre
    ];
    const g = nachTitel(verbundenFuer(PERSON, { antraege }))["Anträge"];
    expect(g.gelesen).toBe(true);
    // Le piège exact du n°69 : « genehmigt » et « kollege » sont OUVERTS — un
    // Tausch approuvé attend encore son inscription au plan. Une liste écrite
    // ici les aurait perdus, et le compteur aurait dit « rien à faire ».
    expect(antragOffen("genehmigt"), "le juge le dit lui-même").toBe(true);
    expect(antragOffen("umgesetzt")).toBe(false);
    expect(g.eintraege).toHaveLength(2);
    // Le mot de l'état vient de `statusInfo`, pour que le volet et le panneau
    // des Anträge disent la même chose.
    expect(g.eintraege.some((e) => e.namen.includes(statusInfo("kollege").label))).toBe(true);
  });

  it("㉖  les Unterweisungen : « sans échéance » n'est pas « expirée »", () => {
    const welt = {
      jetzt: "2026-10-07",
      unterweisungen: [
        { maName: "Adel Mansour", titel: "Sicherungsposten", ablaufAm: "2027-12-01" }, // gültig
        { maName: "Adel Mansour", titel: "Erste Hilfe", ablaufAm: "2026-10-20" },      // läuft ab
        { maName: "Adel Mansour", titel: "Brandschutz", ablaufAm: "2020-01-01" },      // abgelaufen
        { maName: "Adel Mansour", titel: "Hausordnung", ablaufAm: "" },                // ohne Ablauf
      ],
    };
    const g = nachTitel(verbundenFuer(PERSON, welt))["Unterweisungen"];
    expect(g.gelesen).toBe(true);
    // Trois entrées : tout ce qui n'est pas « gueltig ». Et chacune porte SON
    // état — confondre « ohne_ablauf » et « abgelaufen » condamnerait une
    // Unterweisung permanente, ce que la source refuse explicitement.
    expect(g.eintraege).toHaveLength(3);
    const staende = g.eintraege.flatMap((e) => e.namen);
    expect(staende).toContain("laeuft_ab");
    expect(staende).toContain("abgelaufen");
    expect(staende).toContain("ohne_ablauf");
    expect(unterweisungStand("", new Date("2026-10-07")).stand).toBe("ohne_ablauf");
  });

  it("㉗  la Fahrgemeinschaft : le RÔLE voyage avec le trajet", () => {
    setBestaetigungsTor(null);
    // Les deux rôles ne se valent pas : l'un répond du véhicule et du
    // carburant, l'autre non (clause 269). Les réduire à « il voyage »
    // perdrait précisément ce qui distingue les deux.
    const tag = "2026-10-05";
    const welt = { weeks: [WOCHE], fahrten: [
      { datum: tag, baustelle: "Kandel", fahrerName: "Adel Mansour", mitfahrer: [{ name: "Bea Bauer" }] },
    ] };
    const a = nachTitel(verbundenFuer(PERSON, welt))["Fahrgemeinschaft"];
    expect(a.gelesen).toBe(true);
    expect(a.eintraege.length).toBeGreaterThan(0);
    expect(a.eintraege[0].namen).toContain("fahrer");
    const b = nachTitel(verbundenFuer({ art: "person", name: "Bea Bauer" }, welt))["Fahrgemeinschaft"];
    expect(b.eintraege[0].namen, "la passagère n'est pas la conductrice").toContain("mitfahrer");
    // Et la source dit la même chose.
    expect(maFahrtAm(welt.fahrten, "Bea Bauer", tag).rolle).toBe("mitfahrer");
  });

  it("㉘  le logement et le trajet d'une Schicht : pour CHAQUE homme, à SON jour", () => {
    setBestaetigungsTor(null);
    const eins = weekEinsaetze(WOCHE);
    const welt = {
      weeks: [WOCHE],
      unterkuenfte: [{ id: "u1", name: "Haus Kandel",
        belegungen: [{ name: "Adel Mansour", von: "2026-10-01", bis: "2026-10-31" }] }],
      fahrten: [{ datum: "2026-10-05", baustelle: "Kandel", fahrerName: "Adel Mansour", mitfahrer: [] }],
    };
    const g = nachTitel(verbundenFuer({ art: "schicht", sid: eins[0].id }, welt))["Unterkunft & Fahrt"];
    expect(g.gelesen).toBe(true);
    // Le nom de l'homme concerné accompagne chaque ligne : sans lui, « quelqu'un
    // est logé » ne dirait pas qui.
    for (const e of g.eintraege) expect(e.namen.length).toBeGreaterThan(0);
    expect(g.eintraege.some((e) => e.namen.includes("Haus Kandel"))).toBe(true);
  });

  it("㉙  le matériel d'une Schicht vient du PLAN, pas du stock du chantier", () => {
    setBestaetigungsTor(null);
    // Deux questions différentes, et le volet les garde séparées : le groupe
    // « Material » de la Baustelle dit ce qui est DEHORS, celui de la Schicht
    // dit ce qui est ATTENDU ce jour-là. Même mot, deux sources.
    const w = macheWoche();
    w.blocks[0].mat = [
      { tag: MO, name: "Warnkegel", menge: "12", standort: "LKW 7" },
      { tag: DI, name: "Absperrband", menge: "1" },
    ];
    const eins = weekEinsaetze(w).filter((e) => e.tag === MO);
    const g = nachTitel(verbundenFuer({ art: "schicht", sid: eins[0].id }, { weeks: [w] }))["Material"];
    expect(g.gelesen).toBe(true);
    // Seul le matériel du JOUR de la Schicht, pas celui du lendemain.
    expect(g.eintraege).toHaveLength(1);
    expect(g.eintraege[0].namen).toContain("Warnkegel");
    expect(g.eintraege[0].namen.join(" ")).not.toContain("Absperrband");
    // Le libellé vient de `matAnzeige` : une quantité absente ne s'écrit pas « 0 ».
    expect(g.eintraege[0].namen).toContain(matAnzeige(matNormalisieren(w.blocks[0].mat[0])));
  });

  it("㉚  les logements d'un chantier : les têtes se comptent par `koepfeAm`", () => {
    const welt = {
      jetzt: "2026-10-07",
      unterkuenfte: [
        { id: "u1", name: "Haus Kandel", baustelle: "Kandel", plaetze: 6,
          belegungen: [{ name: "Adel Mansour", von: "2026-10-01", bis: "2026-10-31" }] },
        { id: "u2", name: "Haus Woerth", baustelle: "Woerth", plaetze: 4, belegungen: [] },
      ],
    };
    const g = nachTitel(verbundenFuer({ art: "baustelle", name: "Kandel" }, welt))["Unterkünfte"];
    expect(g.gelesen).toBe(true);
    expect(g.eintraege).toHaveLength(1);
    expect(g.eintraege[0].namen).toContain("Haus Kandel");
    // Le nombre vient de la règle, qui connaît les Zuordnungen et prend le
    // maximum entre prévu et réel — on ne recompte pas les têtes à la main.
    expect(g.eintraege[0].zahl).toBe(koepfeAm(welt.unterkuenfte[0], "2026-10-07", null));
  });

  it("㉛  la Marge : la ligne DÉJÀ calculée, recopiée poste par poste", () => {
    const g0 = nachTitel(verbundenFuer({ art: "baustelle", name: "Kandel" }, {}))["Marge"];
    expect(g0.gelesen).toBe(false);
    expect(g0.grund).toBe("quelle_fehlt");
    const welt = { rentabilitaet: { zeilen: [
      { baustelle: "Kandel", kunde: "InfraGO", lohn: 1200, kraftstoff: 300,
        material: 0, unterkunft: 450, kfz: 0, gewinn: -250 },
      { baustelle: "Woerth", kunde: "Fwd", lohn: 900, gewinn: 100 },
    ] } };
    const g = nachTitel(verbundenFuer({ art: "baustelle", name: "Kandel" }, welt))["Marge"];
    expect(g.gelesen).toBe(true);
    // Le résultat d'abord, puis les postes — et AUCUNE somme refaite ici :
    // les euros sont déjà arrondis comme la paie les arrondit.
    expect(g.eintraege[0].zahl, "le résultat est recopié, négatif compris").toBe(-250);
    expect(g.eintraege.some((e) => e.namen.includes("Unterkunft") && e.zahl === 450)).toBe(true);
    // Un poste à zéro EXISTE et se montre : ce n'est pas une absence.
    expect(g.eintraege.some((e) => e.namen.includes("Material") && e.zahl === 0)).toBe(true);
    // Le chantier voisin n'entre pas.
    expect(g.eintraege.some((e) => e.namen.includes("Fwd"))).toBe(false);
  });


  it("㉒  aucun groupe ne se dit plus « non branché » — le lot E est complet", () => {
    const r = verbundenFuer(PERSON, {});
    const g = nachTitel(r);
    for (const titel of ["Offene Leistungsnachweise", "Lohn des Monats", "Fahrzeug", "Unterkunft"])
      expect(g[titel].grund, `« ${titel} » se dit encore non branché`).not.toBe("nicht_angeschlossen");
    const s = nachTitel(verbundenFuer({ art: "schicht", sid: "x" }, {}));
    expect(s["Bestätigung"].grund).not.toBe("nicht_angeschlossen");
    expect(s["Ist-Zeiten"].grund).not.toBe("nicht_angeschlossen");
    // Et PLUS AUCUN groupe, nulle part, ne se dit non branché : le lot E est
    // complet. Un groupe neuf qui arriverait sans lecteur ferait rougir ce cas
    // — c'est exactement ce qu'on veut, il faudra alors le brancher ou dire
    // pourquoi on ne le fait pas.
    const alle = [...r.gruppen,
      ...verbundenFuer({ art: "baustelle", name: "Kandel" }, {}).gruppen,
      ...verbundenFuer({ art: "schicht", sid: "x" }, {}).gruppen];
    // Un balayage qui ne verrait presque rien rendrait « aucun non branché »
    // sans rien mesurer — le faux vert que ce dépôt traque depuis le n°97.
    expect(alle.length, "les trois objets sont bien parcourus").toBeGreaterThan(25);
    const offen = alle.filter((x) => x.grund === "nicht_angeschlossen").map((x) => x.titel);
    expect(offen, `groupes sans lecteur : ${offen.join(", ")}`).toEqual([]);
  });
});

describe("SMART · E1 · ce qui sort est montrable", () => {
  const alleGruppen = () => [
    ...verbundenFuer({ art: "person", name: "Adel Mansour" },
      { weeks: [WOCHE], maDokumente: MA_DOKUMENTE, dokumentTypen: DOK_TYPEN, jetzt: "2026-10-07" },
      { profil: "einsatzleiter" }).gruppen,
    ...verbundenFuer({ art: "baustelle", name: "Kandel" },
      { weeks: [WOCHE], nichtkonformitaeten: [], jetzt: "2026-10-07" },
      { profil: "einsatzleiter" }).gruppen,
    ...verbundenFuer({ art: "schicht", sid: "s-1" },
      { weeks: [WOCHE], jetzt: "2026-10-07" }, { profil: "einsatzleiter" }).gruppen,
  ];

  it("⑧  aucune phrase ne porte de nombre ni de nom propre", () => {
    setBestaetigungsTor(null);
    for (const g of alleGruppen()) {
      for (const e of g.eintraege) {
        expect(e.text, `« ${e.text} » porte un chiffre : elle ne se traduit plus`)
          .not.toMatch(/\d/);
        for (const n of e.namen)
          expect(e.text, `« ${e.text} » contient le nom « ${n} »`).not.toContain(n);
      }
    }
  });

  it("⑨  chaque `ziel.view` existe dans la matrice des vues", () => {
    setBestaetigungsTor(null);
    let gesehen = 0;
    for (const g of alleGruppen()) {
      for (const e of g.eintraege) {
        if (!e.ziel || !e.ziel.view) continue;
        gesehen += 1;
        expect(ALLE_ANSICHTEN.has(e.ziel.view), `vue inconnue : « ${e.ziel.view} »`).toBe(true);
      }
    }
    // Un balayage qui ne voit aucune cible rendrait « aucune vue inventée »
    // sans rien mesurer — le faux vert que ce dépôt traque depuis le n°97.
    expect(gesehen, "aucune cible parcourue : le garde est aveugle").toBeGreaterThan(0);
  });

  it("⑩  chaque dimension est l'une des sept du §2.5 — et la liste a UN seul écrivain", () => {
    setBestaetigungsTor(null);
    // 07.10.2026 : `verbunden.js` portait sa propre liste des sept mots, le
    // temps que le catalogue arrive sur le socle. Il est là. Ce cas garde que
    // le volet lit le CATALOGUE et non une copie : deux listes divergent au
    // premier ajout, et c'est la huitième dimension qui manquerait en silence.
    expect(VERBUNDEN_DIMENSIONEN, "le volet lit le catalogue, pas une copie").toBe(DIMENSION_IDS);
    for (const g of alleGruppen())
      expect(VERBUNDEN_DIMENSIONEN, `« ${g.titel} » porte « ${g.dimension} »`)
        .toContain(g.dimension);
  });

  it("⑪  chaque entrée porte les quatre champs, et `zahl` n'est jamais 0 déguisé", () => {
    setBestaetigungsTor(null);
    for (const g of alleGruppen()) {
      for (const e of g.eintraege) {
        expect(Object.keys(e).sort()).toEqual(["namen", "text", "zahl", "ziel"]);
        expect(Array.isArray(e.namen)).toBe(true);
        expect(e.zahl === null || Number.isFinite(e.zahl),
          "un nombre inconnu est `null`, jamais 0").toBe(true);
      }
    }
  });
});

describe("SMART · E1 · un objet qu'on ne sait pas lire", () => {
  it("⑫  ne reçoit AUCUN groupe — un volet vide affirmerait que rien n'est relié", () => {
    for (const quoi of [null, {}, { art: "person" }, { art: "haus", name: "X" }, { art: "schicht" }]) {
      const r = verbundenFuer(quoi, { weeks: [WOCHE] });
      expect(r.gruppen, `« ${JSON.stringify(quoi)} » a reçu des groupes`).toEqual([]);
    }
  });
});
