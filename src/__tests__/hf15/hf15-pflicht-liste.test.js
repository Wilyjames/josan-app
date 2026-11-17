// ============================================================
//  17.11.2026 · HF15 — « PFLICHTANGABEN NACHTRAGEN » (décision M6, à la place de « Nummern nachtragen »).
//  Constat en prod (lecture seule) : 87 LNW et 195 Checklisten en « zu ergänzen ». Ce qui les y tient, ce sont des
//  Pflichtangaben ouvertes (LNW-Typ des Kunden, Sakra, Auftraggeber, Ausfallschicht, AKTE, Eigentum der Maßnahme…),
//  pas les numéros (LN-Nr., Projekt-Nr., SAP… : pflicht = false, des rappels). Personne ne voit quoi remplir.
//  La liste : les têtes de chaîne en « zu ergänzen », groupées par Kasten et par Pflicht ouverte, avec pour
//  chacune le geste qui la ferme. Lecture seule : rien n'est écrit ici. Noms inventés.
// ============================================================
import { describe, it, expect } from "vitest";
import { pflichtListe, pflichtArt, PFLICHT_ARTEN, pflichtGeste, PFLICHT_LISTE_SCHALTER } from "../../modules/ln/pflichtListe.js";

const p = (feld, label, pflicht = true, extra = {}) => ({ feld, label, pflicht, grund: "…", ...extra });
const dok = (id, x = {}) => ({ id, wurzel: x.wurzel || id, version: x.version || 1, vorgaenger: x.vorgaenger || null, vorlage: "LNW-INFRAGO-2026",
  zustand: "zu ergänzen", baustelle: "Beispielstadt Hbf", kunde: "Kunde X", zeitraum: { von: "2026-11-02", bis: "2026-11-08" }, zuErgaenzen: [], ...x });

describe("HF15 · la nature d'une Pflichtangabe", () => {
  it("chaque manque connu a sa nature ; l'inconnu est « sonst »", () => {
    expect(pflichtArt(p("lnwTyp", "LNW-Typ des Kunden bestätigen"))).toBe("lnwTyp");
    expect(pflichtArt(p("sakra", "Sakra"))).toBe("sakra");
    expect(pflichtArt(p("sakra:2026-11-03", "Sakra — 03.11.2026"))).toBe("sakra");
    expect(pflichtArt(p("kunde", "Auftraggeber"))).toBe("auftraggeber");
    expect(pflichtArt(p("auftraggeber", "Auftraggeber / Auftrag"))).toBe("auftraggeber");
    expect(pflichtArt(p("akte", "AKTE"))).toBe("akte");
    expect(pflichtArt(p("eigentum", "Eigentum der Maßnahme"))).toBe("eigentum");
    expect(pflichtArt(p("ausfall:x", "Ausfallschicht — Anna Beispiel, 02.11.2026"))).toBe("ausfall");
    expect(pflichtArt(p("fn", "Funktionscode 425 → FWD"))).toBe("funktion");
    expect(pflichtArt(p("anr", "A-Nummer"))).toBe("anr");
    expect(pflichtArt(p("x", "Etwas anderes"))).toBe("sonst");
    for (const a of ["lnwTyp", "sakra", "auftraggeber", "akte", "eigentum", "ausfall", "funktion", "anr", "sonst"]) {
      expect(PFLICHT_ARTEN).toContain(a); expect(pflichtGeste(a).text).toBeTruthy(); expect(["kunde", "plan", "dokument"]).toContain(pflichtGeste(a).ziel);
    }
  });
  it("le geste qui ferme : LNW-Typ → Kundenstammdaten ; Sakra et Auftraggeber → Wochenplan ; le reste → le document", () => {
    expect(pflichtGeste("lnwTyp").ziel).toBe("kunde");
    expect(pflichtGeste("sakra").ziel).toBe("plan"); expect(pflichtGeste("auftraggeber").ziel).toBe("plan"); expect(pflichtGeste("anr").ziel).toBe("plan");
    for (const a of ["akte", "eigentum", "ausfall", "funktion", "sonst"]) expect(pflichtGeste(a).ziel).toBe("dokument");
  });
});

describe("HF15 · la liste", () => {
  const liste = [
    dok("a1", { zuErgaenzen: [p("lnwTyp", "LNW-Typ des Kunden bestätigen"), p("lnNr", "Blatt 1 · Leistungsnachweis - Nr.:", false), p("projektNr", "Blatt 1 · Projekt-Nr.:", false)] }),
    dok("a2", { vorlage: "Baustellen-Checkliste", zuErgaenzen: [p("akte", "AKTE"), p("eigentum", "Eigentum der Maßnahme"), p("unterschriften", "Unterschriften (Einsatzleitung, SA, Lagerist)", false)] }),
    dok("b1", { baustelle: "Musterdorf Gbf", kunde: "Kunde Y", zuErgaenzen: [p("sakra", "Sakra"), p("lnwTyp", "LNW-Typ des Kunden bestätigen")] }),
    dok("c0", { baustelle: "Altstadt", zuErgaenzen: [p("sakra", "Sakra")] }),
    dok("c1", { baustelle: "Altstadt", wurzel: "c0", vorgaenger: "c0", version: 2, zustand: "Entwurf", zuErgaenzen: [] }),   // la tête n'a plus de Pflicht
    dok("d1", { baustelle: "Neustadt", zustand: "Entwurf", zuErgaenzen: [p("lnNr", "Blatt 1 · Leistungsnachweis - Nr.:", false)] }),   // prêt : pas dans la liste
    dok("e1", { baustelle: "Weststadt", zuErgaenzen: [p("kunde", "Auftraggeber", true, { quittung: { von: "Büro", motiv: "geklärt" } })] }),   // quittancée : plus ouverte
    dok("f1", { baustelle: "Oststadt", zustand: "archiviert", zuErgaenzen: [p("sakra", "Sakra")] }),
  ];
  const L = pflichtListe(liste);
  it("seules les têtes de chaîne en « zu ergänzen » avec une Pflicht OUVERTE entrent", () => {
    expect(L.dokumente).toBe(3);
    expect(L.gruppen.map((g) => g.kasten)).toEqual(["Beispielstadt Hbf", "Musterdorf Gbf"]);
  });
  it("groupé par Kasten, le plus chargé d'abord ; chaque pièce porte ses Pflichtangaben et ses rappels à part", () => {
    const g = L.gruppen[0];
    expect(g.dokumente.map((d) => d.id)).toEqual(["a1", "a2"]);
    expect(g.dokumente[0].pflicht.map((x) => x.art)).toEqual(["lnwTyp"]);
    expect(g.dokumente[0].hinweise.map((x) => x.label)).toEqual(["Blatt 1 · Leistungsnachweis - Nr.:", "Blatt 1 · Projekt-Nr.:"]);
    expect(g.dokumente[1].pflicht.map((x) => x.art).sort()).toEqual(["akte", "eigentum"]);
    expect(g.arten).toEqual({ lnwTyp: 1, akte: 1, eigentum: 1 });
    expect(g.kunde).toBe("Kunde X");
  });
  it("le total par nature, pour les filtres ; et les Kunden dont le LNW-Typ manque, une fois chacun", () => {
    expect(L.arten).toEqual({ lnwTyp: 2, akte: 1, eigentum: 1, sakra: 1 });
    expect(L.kundenOhneTyp).toEqual([{ kunde: "Kunde X", dokumente: 1 }, { kunde: "Kunde Y", dokumente: 1 }]);
  });
  it("filtrée par nature : seules les pièces qui portent cette Pflicht, leurs autres Pflichtangaben restent lisibles", () => {
    const S = pflichtListe(liste, { art: "sakra" });
    expect(S.gruppen.map((g) => g.kasten)).toEqual(["Musterdorf Gbf"]);
    expect(S.gruppen[0].dokumente[0].pflicht.map((x) => x.art).sort()).toEqual(["lnwTyp", "sakra"]);
    expect(S.arten).toEqual(L.arten);   // les compteurs des filtres ne bougent pas avec le filtre
  });
  it("le Kasten se lit par son NOM (felder.baustelle), pas par sa clé « semaine|bloc » ; deux semaines d'une Baustelle : un groupe", () => {
    const f = { baustelle: { wert: "Fiktivhausen Bf", schicht: "plan" } };
    const X = pflichtListe([
      dok("w1", { baustelle: "09.11-15.11.26|3", felder: f, zuErgaenzen: [p("sakra", "Sakra")] }),
      dok("w2", { baustelle: "16.11-22.11.26|7", felder: f, zuErgaenzen: [p("sakra", "Sakra")] }),
    ]);
    expect(X.gruppen.map((g) => g.kasten)).toEqual(["Fiktivhausen Bf"]);
    expect(X.gruppen[0].dokumente.map((d) => d.id)).toEqual(["w1", "w2"]);
  });
  it("une liste vide, absente ou non lue ne casse rien", () => {
    for (const x of [null, undefined, [], "x"]) expect(pflichtListe(x)).toMatchObject({ dokumente: 0, gruppen: [], arten: {}, kundenOhneTyp: [] });
  });
  it("la clé", () => { expect(PFLICHT_LISTE_SCHALTER).toBe("ln:pflicht_liste"); });
});
