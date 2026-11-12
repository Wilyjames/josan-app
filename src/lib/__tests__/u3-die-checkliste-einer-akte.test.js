// ============================================================
//  BANC UPDATE 3 · PREMIER ÉTAGE (UNITÉ) — LA CHECKLISTE D'UNE AKTE.
//  29.09.2026, mission C2 (Wortlaut 219, phase C ; relevé D3).
//
//  TOUTES LES FIXTURES SONT INVENTÉES, ET ELLES LE DISENT. « Musterstrecke
//  Nord », « Fremdbau Muster GmbH », « Anna Muster », « A-MUSTER-1 » : rien de
//  cela n'existe. Les pièces réelles (D1 à D11) restent HORS DÉPÔT, et les 38
//  fiches de D4 portent des noms de personnes qui n'ont rien à faire ici.
//
//  29.09.2026 · Wortlaut 246 — LA SECTION EST CELLE DE L'AUFTRAG. Ce banc
//  épinglait la règle d'avant : un article du catalogue en A, un jour
//  « fremd » en B, ligne par ligne, si bien qu'une fiche remplissait les
//  deux sections. le propriétaire l'a remplacée : « si le auftrag est de josan tu
//  remplis le A … si le auftrag est d'une fremdfirma c'est le B ». Le
//  chantier d'essai est une mesure ÉTRANGÈRE : c'est B qui se remplit, A
//  dit « entfällt ». La grappe restreinte à une A-Nummer, la Betra et le nom
//  « abgerechnet als » sont au banc f1-die-checkliste-einer-a-nummer.
//
//  CE QUE CE BANC MESURE : la logique pure de `lib/checkliste.js`. Le PDF, sa
//  pagination et sa relecture par `pdfjs-dist` sont au second étage, dans
//  `u3-die-checkliste-wird-gedruckt-und-zurueckgelesen.test.js`.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../woche.js";
import {
  CHECKLISTE_VORLAGE, CHECKLISTE_VORLAGE_VERSION, CHECKLISTE_QUELLE, okKaestenAnzahl,
  SEKTION_A, SEKTION_B, MAT_SORTE, PERSONAL_STATUS, ABGLEICH,
  datumsIntervalle, gabaritDatum, gabaritTag, materialSorte, auftragSektion, AUFTRAG, ENTFAELLT,
  sollText, funktionAnzahlMax, personalAnlage, gruppenKaesten, postfachDerGruppe,
  checklisteEntwurf, checklisteAbgleich, checklisteGrappen, checklisteGabarit, hatFremdes,
} from "../checkliste.js";
import { akteKonsolidieren, normAktenRegister } from "../akte.js";

// ------------------------------------------------------------
//  LE MONDE D'ESSAI : UN CHANTIER EXTERNE SUR TROIS SEMAINES.
//
//  C'est la recette du concept, mot pour mot : « chantier externe avec 3
//  salariés JOSAN, FA fourni par une autre société et Sh2 fourni par JOSAN ;
//  un chantier de trois semaines a un seul dossier ».
//
//  Les trois semaines ne se touchent pas : la deuxième suit la première, la
//  troisième saute une semaine. C'est voulu — l'annexe Personal des fiches
//  réelles montre des intervalles DISCONTINUS (« 13.08. - 30.08., 07.09. -
//  10.09. », D3 §2.1), et une fiche qui les recollerait mentirait.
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

/** Une personne, sept jours, la même fonction les jours travaillés. */
function person(p, tage) {
  const perDay = Array(7).fill(null).map(() => ({}));
  for (const d of tage) perDay[d] = { gemeldet: p.name, funktion: p.funktion, zweitfunktion: p.zweit };
  return { perDay };
}

/**
 *  Une semaine de la grappe. `tage` = les jours travaillés.
 *  `eigentum` est posé sur CHAQUE jour travaillé : c'est bien ainsi que la
 *  Dispo pose la marque — « par jour et par ligne de chantier », 112 cellules
 *  sur huit feuilles (D3 §4.1), jamais une fois par chantier.
 */
function woche(tag, monday, tage, { mat = [], eigentum = null, titel = NAME } = {}) {
  const b = emptyBlock();
  b.addr = "Musterweg 1, 99999 Musterstadt";
  for (const d of tage) {
    b.titles[d] = titel;
    b.days[d] = {
      ...b.days[d], uhrzeit: "07:00-19:00", kunde: KUNDE, anr: ANR,
      ap: "Muster Ansprech · 0000 000000", tp: "Treffpunkt Musterhalle",
    };
    if (eigentum) b.days[d].z = { eigentum, sipla: "SIPLA-MUSTER-7" };
  }
  b.pers = LEUTE.map((p) => person(p, tage));
  b.mat = mat;
  return { tag, monday, blocks: [b] };
}

// Le FA vient d'une AUTRE société : aucune `artikelId`, un nom hors catalogue.
const FA_FREMD = { tag: 0, name: "FA Fremdbau 600", menge: "600", einheit: "m" };
// Le Sh2 est de la maison : il pointe l'article du catalogue.
const SH2_JOSAN = { tag: 1, name: "SH2 Scheibe", artikelId: "std-sh2-scheibe", menge: "6", einheit: "Stk" };

const EIGENTUM_FREMD = { massnahme: "fremd", material: "fremd", personal: "josan", firma: FREMDFIRMA };

const WEEKS = [
  woche("03.08-09.08.26", new Date(2026, 7, 3).toISOString(), [0, 1, 2],
    { mat: [FA_FREMD, SH2_JOSAN], eigentum: EIGENTUM_FREMD }),
  woche("10.08-16.08.26", new Date(2026, 7, 10).toISOString(), [0, 1, 2, 3, 4],
    { eigentum: EIGENTUM_FREMD }),
  // …puis un TROU d'une semaine, et la reprise.
  woche("24.08-30.08.26", new Date(2026, 7, 24).toISOString(), [0, 1],
    { eigentum: EIGENTUM_FREMD }),
];

const grappe = () => checklisteGrappen({ weeks: WEEKS })[0];
const bund = () => postfachDerGruppe(WEEKS, grappe());

// ============================================================
describe("U3 · les intervalles de dates se compressent, et ne se recollent pas", () => {
  it("regroupe les jours consécutifs et sépare les plages par un trou", () => {
    const d = (m, j) => new Date(2026, m - 1, j);
    const iv = datumsIntervalle([d(8, 3), d(8, 4), d(8, 5), d(8, 24), d(8, 25)]);
    expect(iv.spannen.length, "deux plages, pas une").toBe(2);
    expect(iv.text).toBe("03.08. - 05.08., 24.08. - 25.08.");
  });

  it("un jour isolé s'écrit seul, jamais « 03.08. - 03.08. »", () => {
    expect(datumsIntervalle([new Date(2026, 7, 3)]).text).toBe("03.08.");
  });

  it("aucune date ne rend une chaîne VIDE, jamais un tiret ni une date du jour", () => {
    expect(datumsIntervalle([]).text).toBe("");
    expect(datumsIntervalle(null).spannen).toEqual([]);
  });

  it("les deux formats du gabarit : longue en en-tête, courte en annexe", () => {
    expect(gabaritDatum(new Date(2026, 7, 3))).toBe("03.08.2026");
    expect(gabaritTag(new Date(2026, 7, 3))).toBe("03.08.");
    expect(gabaritDatum(null), "une non-date ne fabrique pas une date").toBe("");
  });
});

// ============================================================
describe("U3 · FUNKTION & ANZAHL (MAX.) est un maximum d'un jour", () => {
  it("compte le maximum d'un même jour, pas le total de la période", () => {
    const r = funktionAnzahlMax(bund());
    const arb = r.zeilen.find((z) => z.funktion === "200 HELFER");
    // Deux ARB travaillent ensemble sur dix jours. Le total de personnes-jours
    // vaut vingt ; le gabarit écrit « (MAX.) », donc deux.
    expect(arb.max, "deux ARB le même jour").toBe(2);
    expect(r.text).toContain("200 HELFER (2)");
  });

  it("une personne à deux fonctions compte UNE fois, sous la première", () => {
    const r = funktionAnzahlMax(bund());
    const be = r.zeilen.find((z) => z.funktion === "250 BAE");
    expect(be, "la Zweitfunktion ne crée pas une ligne de compte").toBeUndefined();
    const total = r.zeilen.reduce((s, z) => s + z.max, 0);
    expect(total, "trois personnes sur le chantier, trois au compte").toBe(3);
  });

  it("un sigle que le catalogue ne reconnaît pas reste BRUT et se signale", () => {
    const w = woche("31.08-06.09.26", new Date(2026, 7, 31).toISOString(), [0]);
    w.blocks[0].pers = [person({ name: "Dora Muster", funktion: "ZZZ", zweit: "" }, [0])];
    const b = postfachDerGruppe([w], checklisteGrappen({ weeks: [w] })[0]);
    const r = funktionAnzahlMax(b);
    expect(r.unbekannte, "le sigle inconnu est nommé").toContain("ZZZ");
    expect(r.text, "il s'écrit tel quel, il ne se rattache pas à une fonction voisine").toContain("ZZZ (1)");
  });
});

// ============================================================
describe("U3 · le matériel : quelle ligne du gabarit, et quelle section", () => {
  it("TD se distingue d'ATWS — l'ordre des tests l'exige", () => {
    expect(materialSorte({ name: "ATWS Zollner TD", artikelId: "std-atws-zollner-td" })).toBe(MAT_SORTE.TD);
    expect(materialSorte({ name: "ATWS Zollner", artikelId: "std-atws-zollner" })).toBe(MAT_SORTE.ATWS);
  });

  it("« LA » ne se devine PAS depuis Lf-Signalisierung (clause 223 bis)", () => {
    expect(materialSorte({ name: "Set Lf-Signalisierung", artikelId: "std-lf-set" })).toBe(MAT_SORTE.WEITERES);
    expect(materialSorte({ name: "LA Abbau" })).toBe(MAT_SORTE.LA);
  });

  // Wortlaut 246 : la section ne se décide plus ligne par ligne. C'est
  // l'Auftrag — « Eigentum der Maßnahme » au Schicht-Detail — qui choisit.
  it("l'Auftrag de JOSAN choisit A, celui d'une Fremdfirma choisit B", () => {
    expect(auftragSektion({ massnahme: "josan" })).toEqual({ sektion: "A", auftrag: AUFTRAG.JOSAN, firma: "" });
    expect(auftragSektion({ massnahme: "fremd", firmen: [FREMDFIRMA] }))
      .toEqual({ sektion: "B", auftrag: AUFTRAG.FREMD, firma: FREMDFIRMA });
  });

  it("inconnu ou contradictoire : AUCUNE section — jamais JOSAN par habitude", () => {
    expect(auftragSektion(null).sektion).toBeNull();
    expect(auftragSektion({ massnahme: "unbekannt" }).auftrag).toBe(AUFTRAG.UNBEKANNT);
    expect(auftragSektion({ massnahme: "gemischt" }).auftrag).toBe(AUFTRAG.GEMISCHT);
  });

  it("le matériel d'un jour ANNULÉ ne se réclame pas au Lagerist (n°116)", () => {
    // Le volet du Postfach garde la ligne visible et la marque `ohneAusgang` :
    // c'est juste pour un dossier, et faux pour un SOLL. Personne sur le
    // chantier, donc rien ne sort du Lager, donc rien n'était dû.
    // Un Auftrag de JOSAN : c'est la section A qui porte le SOLL (Wortlaut 246).
    const w = woche("07.09-13.09.26", new Date(2026, 8, 7).toISOString(), [0, 1],
      { mat: [{ tag: 0, name: "FA Normal", artikelId: "std-fa-normal", menge: "600", einheit: "m" },
        { tag: 1, name: "SH2 Scheibe", artikelId: "std-sh2-scheibe", menge: "6", einheit: "Stk" }],
      eigentum: { massnahme: "josan" } });
    w.blocks[0].days[0].status = "Storniert";
    const b = postfachDerGruppe([w], checklisteGrappen({ weeks: [w] })[0]);
    expect(b.material.length, "le dossier garde les deux lignes — il ne tait pas l'annulation").toBe(2);
    const e = checklisteEntwurf(b, { akte: "AKTE-2026-0003" });
    // Wortlaut 254 : une ligne par article planifié. Le FA du jour annulé
    // n'a pas de ligne du tout — il n'était pas dû.
    expect(e.tabellen.a4.map((z) => z.material),
      "les 600 m du jour annulé ne sont pas réclamés").toEqual(["SH2 Scheibe"]);
    expect(e.tabellen.a4.find((z) => z.nr === "A.4.1").soll,
      "le jour qui a eu lieu, lui, compte").toBe("6 Stk");
    expect(e.tabellen.einsatzdetails.some((d) => String(d.angabe).includes("FA Normal")),
      "et la ligne annulée n'entre pas non plus aux détails").toBe(false);
  });

  it("un SOLL absent vaut NULL, jamais zéro — et deux unités ne s'additionnent pas", () => {
    expect(sollText([]), "rien de prévu ≠ zéro prévu").toBeNull();
    expect(sollText([{ menge: "600", einheit: "m" }, { menge: "6", einheit: "Stk" }]))
      .toBe("600 m · 6 Stk");
  });
});

// ============================================================
describe("U3 · trois semaines, un seul dossier", () => {
  it("la grappe retrouve ses trois Kästen par nom, A-Nummer et Projekt-Nr", () => {
    const paare = gruppenKaesten(WEEKS, grappe());
    expect(paare.length, "les trois semaines, pas une de plus").toBe(3);
    expect(paare.map((p) => p.kasten.key)).toEqual(
      ["03.08-09.08.26|0", "10.08-16.08.26|0", "24.08-30.08.26|0"]);
  });

  it("une grappe SANS clé ne ramasse rien — surtout pas tous les Kästen", () => {
    expect(gruppenKaesten(WEEKS, { baustelle: "", namen: [], anrs: [], pnrs: [] })).toEqual([]);
  });

  it("les volets de toutes les semaines sont recousus en un seul dossier", () => {
    const b = bund();
    expect(b.wochen.length).toBe(3);
    expect(b.ln.tage.length, "3 + 5 + 2 jours au volet LN").toBe(10);
    expect(b.team.map((p) => p.name)).toEqual(["Anna Muster", "Bodo Muster", "Cem Muster"]);
    expect(b.einsaetze.length, "trois personnes sur dix jours").toBe(30);
  });

  it("la période va du premier au dernier jour travaillé, trou compris", () => {
    const b = bund();
    expect(gabaritDatum(b.zeitraum.von)).toBe("03.08.2026");
    expect(gabaritDatum(b.zeitraum.bis)).toBe("25.08.2026");
  });

  it("la propriété de la mesure se consolide, et la firme étrangère est nommée", () => {
    const b = bund();
    expect(b.eigentum.massnahme).toBe("fremd");
    // 01.10.2026 · le propriétaire : « si c est une fremdfirma tout es pour la
    // fremdfirma ». Le personnel suit la Maßnahme, plus sa valeur de jour.
    expect(b.eigentum.personal).toBe("fremd");
    expect(b.eigentum.firmen).toContain(FREMDFIRMA);
    expect(hatFremdes(b.eigentum)).toBe(true);
  });

  it("un chantier sans aucune marque n'a PAS d'objet eigentum — null, pas {}", () => {
    const w = woche("07.09-13.09.26", new Date(2026, 8, 7).toISOString(), [0], { eigentum: null });
    const b = postfachDerGruppe([w], checklisteGrappen({ weeks: [w] })[0]);
    expect(b.eigentum, "absence ≠ objet vide").toBeNull();
    expect(hatFremdes(b.eigentum)).toBe(false);
  });
});

// ============================================================
describe("U3 · l'annexe Personal", () => {
  it("une ligne par personne et par horaire, avec ses intervalles compressés", () => {
    const zeilen = personalAnlage(bund());
    const anna = zeilen.filter((z) => z.mitarbeiter === "Anna Muster");
    expect(anna.length, "un seul horaire, donc une seule ligne").toBe(1);
    expect(anna[0].uhrzeit).toBe("07:00 - 19:00");
    expect(anna[0].einsatzdatum, "les trois plages, le trou respecté")
      .toBe("03.08. - 05.08., 10.08. - 14.08., 24.08. - 25.08.");
    expect(anna[0].anz).toBe(1);
  });

  it("la Zweitfunktion se VOIT dans l'annexe, même si elle ne compte pas", () => {
    const bodo = personalAnlage(bund()).find((z) => z.mitarbeiter === "Bodo Muster");
    expect(bodo.funktion).toBe("200 HELFER / 250 BAE");
  });

  it("une ligne planifiée et non confirmée est MARQUÉE comme telle", () => {
    const b = bund();
    // MESURÉ, PAS SUPPOSÉ : sans état de confirmation chargé, la porte de la
    // maison (`torBestaetigt`, woche.js l.100 : « if(!TOR) return true »)
    // compte la Schicht comme confirmée — « Bestand geschützt ». La marque se
    // mesure donc sur une Schicht que la maison DIT non confirmée.
    const offen = { ...b, einsaetze: b.einsaetze.map((e) => ({ ...e, unbestaetigt: true })) };
    const zeilen = personalAnlage(offen);
    expect(zeilen.every((z) => z.status === PERSONAL_STATUS.GEPLANT_UNBESTAETIGT)).toBe(true);
    expect(zeilen[0].statusLabel).toBe("geplant · nicht bestätigt");
  });

  it("sans constat, l'état par défaut est « offen » — jamais « durchgeführt »", () => {
    expect(personalAnlage(bund()).every((z) => z.status === PERSONAL_STATUS.OFFEN)).toBe(true);
  });

  it("un constat positif de la Durchführung se lit tel quel", () => {
    const b = bund();
    const fait = { ...b, einsaetze: b.einsaetze.map((e) => ({ ...e, durchgefuehrt: true })) };
    expect(personalAnlage(fait).every((z) => z.statusLabel === "durchgeführt")).toBe(true);
  });

  it("deux états sur les mêmes dates font DEUX lignes, jamais une moyenne", () => {
    const b = bund();
    const durch = (e) => (e.tag === 0 ? PERSONAL_STATUS.DURCHGEFUEHRT : PERSONAL_STATUS.OFFEN);
    const zeilen = personalAnlage({ ...b, durchStatus: durch });
    const anna = zeilen.filter((z) => z.mitarbeiter === "Anna Muster");
    expect(anna.length, "les lundis d'un côté, le reste de l'autre").toBe(2);
    expect(anna.map((z) => z.status).sort())
      .toEqual([PERSONAL_STATUS.DURCHGEFUEHRT, PERSONAL_STATUS.OFFEN].sort());
  });
});

// ============================================================
describe("U3 · le brouillon ne fabrique ni OK, ni signature, ni IST", () => {
  const entwurf = () => checklisteEntwurf(bund(), { akte: "AKTE-2026-0001" });

  // 30.09.2026 · Wortlaut 254 — le gabarit imprimait 29 cases quel que soit le
  // chantier ; le matériel suit désormais le plan. Ce chantier étranger porte
  // DEUX articles (le FA de la Fremdfirma, le Sh2 de la maison) : B.4 a deux
  // lignes, A.4 une seule, qui dit « entfällt ». 8 + 1 + 8 + 2 = 19 cases.
  it("les lignes de contrôle existent, le matériel est celui du plan, et pas une case n'est posée", () => {
    const e = entwurf();
    const lignes = [...e.tabellen.a1, ...e.tabellen.a2, ...e.tabellen.a3, ...e.tabellen.a4,
      ...e.tabellen.b1, ...e.tabellen.b2, ...e.tabellen.b3, ...e.tabellen.b4];
    expect(lignes.length, "8 + 1 en A, 8 + 2 en B").toBe(19);
    expect(okKaestenAnzahl(e.tabellen), "le compte est celui de CETTE feuille").toBe(19);
    expect(e.okKaesten).toBe(19);
    // Aucune ligne ne porte de champ `ok` : la case est une COLONNE du
    // gabarit, dessinée vide par le moteur, et jamais une donnée.
    expect(lignes.some((z) => "ok" in z), "aucune ligne ne porte un OK").toBe(false);
    expect(lignes.map((z) => z.nr)).toEqual([
      ...SEKTION_A.a1, ...SEKTION_A.a2, ...SEKTION_A.a3, "A.4",
      ...SEKTION_B.b1, ...SEKTION_B.b2, ...SEKTION_B.b3, "B.4.1", "B.4.2",
    ]);
  });

  it("les cellules IST de la section de l'Auftrag sont NULLES, et la feuille dit pourquoi", () => {
    const e = entwurf();
    expect(e.tabellen.b4.every((z) => z.ist === null), "la section qui s'applique : à compléter").toBe(true);
    expect(e.tabellen.a4.every((z) => z.ist === ENTFAELLT), "celle qui tombe : entfällt").toBe(true);
    const ist = e.zuErgaenzen.find((z) => z.feld === "ist");
    expect(ist.grund).toContain("bestätigten Verbrauch");
    expect(ist.grund, "pas de jargon interne (Audit 14-M4)").not.toContain("Update 12");
    expect(ist.grund, "une sortie de stock n'est pas une consommation").toContain("Lagerausgabe");
  });

  it("le manque des cases et des signatures est NOMMÉ, pas tu", () => {
    const e = entwurf();
    expect(e.zuErgaenzen.find((z) => z.feld === "ok").label).toBe("OK-Kästchen (19)");
    expect(e.zuErgaenzen.find((z) => z.feld === "unterschriften").grund)
      .toContain("Die App unterschreibt an niemandes Stelle");   // Wortlaut 260
  });

  it("aucun nom de signataire n'est proposé comme un fait", () => {
    const e = entwurf();
    const texte = JSON.stringify(e.felder) + JSON.stringify(e.tabellen);
    for (const p of LEUTE) {
      expect(texte.includes(`Einsatzleitung: ${p.name}`)).toBe(false);
    }
    expect(Object.keys(e.felder)).not.toContain("unterschrift");
  });
});

// ============================================================
describe("U3 · la section de l'Auftrag se remplit, l'autre tombe (Wortlaut 246)", () => {
  it("mesure étrangère : le FA en B.4.1, le Sh2 en B.4.2 — et A dit « entfällt »", () => {
    const e = checklisteEntwurf(bund(), { akte: "AKTE-2026-0001" });
    expect(e.sektion).toBe("B");
    // Wortlaut 254 : les lignes SONT les articles planifiés, rangés dans
    // l'ordre des sortes du gabarit (FA avant Sh 2), le SOLL est leur quantité.
    expect(e.tabellen.b4.map((z) => [z.nr, z.material, z.soll])).toEqual([
      ["B.4.1", "FA Fremdbau 600", "600 m"],
      ["B.4.2", "SH2 Scheibe", "6 Stk"],
    ]);
    expect(e.tabellen.a4.every((z) => z.soll === ENTFAELLT && z.entfaellt === true)).toBe(true);
  });

  it("la firme étrangère connue entre en B.2.1 ; inconnue, elle reste à renseigner", () => {
    const e = checklisteEntwurf(bund(), { akte: "AKTE-2026-0001" });
    expect(e.tabellen.b2.find((z) => z.nr === "B.2.1").angabe).toBe(FREMDFIRMA);

    const sansNom = WEEKS.map((w) => {
      const c = JSON.parse(JSON.stringify(w));
      for (const d of c.blocks[0].days) if (d && d.z && d.z.eigentum) delete d.z.eigentum.firma;
      return c;
    });
    const b2 = postfachDerGruppe(sansNom, checklisteGrappen({ weeks: sansNom })[0]);
    const e2 = checklisteEntwurf(b2, { akte: "AKTE-2026-0002" });
    expect(e2.tabellen.b2.find((z) => z.nr === "B.2.1").angabe,
      "jamais « Josan » par défaut").toBeNull();
    const manque = e2.zuErgaenzen.find((z) => z.label.includes("Fremdfirma"));
    expect(manque.pflicht, "une fiche qui tait le tiers ne sort pas").toBe(true);
  });

  it("le personnel planifié reste à l'annexe ; le lieu se lit en B.2.2", () => {
    const e = checklisteEntwurf(bund(), { akte: "AKTE-2026-0001" });
    expect(e.tabellen.a2.find((z) => z.nr === "A.2.1").angabe, "A tombe tout entière").toBe(ENTFAELLT);
    expect(e.tabellen.personal.length, "les trois salariés de la maison").toBe(3);
    expect(e.tabellen.b2.find((z) => z.nr === "B.2.2").angabe).toBe(NAME + " · Musterweg 1, 99999 Musterstadt");
  });

  it("le SiPla du Zusatz alimente B.3.2 ; le LN écrit son ÉTAT ; la Betra absente se dit", () => {
    const e = checklisteEntwurf(bund(), { akte: "AKTE-2026-0001" });
    expect(e.tabellen.b3.find((z) => z.nr === "B.3.2").angabe).toBe("SIPLA-MUSTER-7");
    expect(e.tabellen.b3.find((z) => z.nr === "B.3.3").angabe).toContain("fehlt");
    expect(e.tabellen.b3.find((z) => z.nr === "B.3.1").angabe,
      "la Betra vient du Schicht-Detail (247), et ce monde n'en porte pas").toBeNull();
    expect(e.zuErgaenzen.find((z) => z.feld === "betra").label).toBe("B.3.1 Betra");
  });
});

// ============================================================
describe("U3 · le brouillon porte la version qu'il suit", () => {
  it("le modèle, sa version et sa source sont dits — le PDF vierge, pas le DOCX", () => {
    const e = checklisteEntwurf(bund(), { akte: "AKTE-2026-0001" });
    expect(e.vorlage).toBe(CHECKLISTE_VORLAGE);
    expect(e.vorlageVersion).toBe(CHECKLISTE_VORLAGE_VERSION);
    expect(CHECKLISTE_QUELLE).toContain("TEMPLATE_LEER");
    expect(checklisteGabarit().quelle).toBe(CHECKLISTE_QUELLE);
  });

  it("l'année de l'annexe se LIT des dates ; deux années n'en fabriquent pas une", () => {
    expect(checklisteGabarit(2026).abschnitte.find((a) => a.tabelle === "personal")
      .spalten.find((s) => s.feld === "einsatzdatum").label).toBe("Einsatzdatum 2026");
    expect(checklisteGabarit(null).abschnitte.find((a) => a.tabelle === "personal")
      .spalten.find((s) => s.feld === "einsatzdatum").label).toBe("Einsatzdatum");
  });

  it("la colonne OK du gabarit est une colonne de CASES", () => {
    for (const a of checklisteGabarit().abschnitte.filter((x) => x.art === "tabelle" && /^[ab][1-4]$/.test(x.tabelle))) {
      const ok = a.spalten[a.spalten.length - 1];
      expect(ok.feld, a.tabelle).toBe("ok");
      expect(ok.art, a.tabelle).toBe("kasten");
    }
  });
});

// ============================================================
describe("U3 · le rapprochement se montre, il ne se tranche pas", () => {
  it("sans dossier ouvert, l'état le dit — et aucune AKTE n'est inventée", () => {
    const r = checklisteAbgleich(normAktenRegister(null), grappe());
    expect(r.stand).toBe(ABGLEICH.OHNE_AKTE);
    expect(r.akte).toBeNull();
  });

  it("un dossier consolidé se retrouve, et l'entrée du brouillon le porte", () => {
    const k = akteKonsolidieren(normAktenRegister(null), { gruppe: grappe(), kunde: KUNDE, jahr: "2026" });
    const r = checklisteAbgleich(k.register, grappe());
    expect(r.stand).toBe(ABGLEICH.OK);
    expect(r.akte.nummer).toBe("AKTE-2026-0001");
    const e = checklisteEntwurf(bund(), { akte: r.akte.nummer });
    expect(e.felder.akte.wert).toBe("AKTE-2026-0001");
    expect(e.felder.akte.schicht, "un numéro opposable est une preuve, pas un plan").toBe("beleg");
  });

  it("deux dossiers touchés : le cas est rendu AMBIGU, rien n'est fusionné", () => {
    let reg = normAktenRegister(null);
    reg = akteKonsolidieren(reg, { gruppe: { baustelle: NAME, namen: [NAME] }, jahr: "2026" }).register;
    reg = akteKonsolidieren(reg, { gruppe: { baustelle: "Andere", namen: ["Andere"], anrs: [ANR] }, jahr: "2026" }).register;
    const r = checklisteAbgleich(reg, grappe());
    expect(r.stand).toBe(ABGLEICH.MEHRDEUTIG);
    expect(r.nummern.length).toBe(2);
    expect(r.akte, "un rapprochement ambigu ne choisit pas").toBeNull();
  });

  // R35 · 27.10.2026 — INHABER-ENTSCHEID : « la checklist, c'est par Baustelle ». L'état
  // « ohne_projekt » a disparu ; un projet n'est qu'une information en plus (checkliste.js ⑧).
  it("R35 : sans projet, le rapprochement reste OK ; un projet trouvé s'ajoute, jamais exigé", () => {
    const k = akteKonsolidieren(normAktenRegister(null), { gruppe: grappe(), jahr: "2026" });
    expect(checklisteAbgleich(k.register, grappe(), null).projekt,
      "null : la liste des projets n'a pas été donnée").toBeNull();
    const leer = checklisteAbgleich(k.register, grappe(), []);
    expect(leer.stand, "[] : aucun projet, et la Baustelle a son Akte").toBe(ABGLEICH.OK);
    expect(leer.projekt).toBeNull();
    const mit = checklisteAbgleich(k.register, grappe(), [{ pnr: "", titel: "P-Projekt", anrs: [ANR] }]);
    expect(mit.stand).toBe(ABGLEICH.OK);
    expect(mit.projekt && mit.projekt.titel).toBe("P-Projekt");
    expect(Object.values(ABGLEICH)).not.toContain("ohne_projekt");
  });
});

// ============================================================
describe("U3 · un manque obligatoire ferme la porte de la sortie", () => {
  it("sans titre de chantier, la fiche ne sort pas — et le motif est écrit", () => {
    const w = woche("07.09-13.09.26", new Date(2026, 8, 7).toISOString(), [0], { titel: "" });
    // Sans titre, le bloc garde son A-Nummer : la grappe existe encore.
    const g = checklisteGrappen({ weeks: [w] })[0];
    const e = checklisteEntwurf(postfachDerGruppe([w], g), { akte: null });
    const pflicht = e.zuErgaenzen.filter((z) => z.pflicht).map((z) => z.feld);
    expect(pflicht, "le nom du chantier").toContain("baustelle");
    expect(pflicht, "le numéro de dossier").toContain("akte");
    expect(e.zuErgaenzen.find((z) => z.feld === "baustelle").grund).toContain("Disposition");
  });
});
