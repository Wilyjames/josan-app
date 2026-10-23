// ============================================================
//  29.09.2026 — UPDATE 1 : LE CATALOGUE DES COMBINAISONS (« 302 SAS/BAE »).
//
//  Concept de professionnalisation (Wortlaut 219), update 1 : « S'ajoute une
//  entrée de combinaison au catalogue, distincte d'une fonction simple : code,
//  libellé, code primaire, code secondaire, actif, date d'effet. 302 = SAS/BAE
//  est préréglé ; si 302 est déjà occupé par une fonction maison, la collision
//  est montrée à l'administrateur qui choisit un code libre, et 302 existant
//  n'est jamais écrasé. L'ordre des composantes compte : SAS/BAE et BAE/SAS ne
//  fusionnent jamais. […] Une personne = une affectation par Schicht ; le code
//  combiné apparaît dans la planification et les exports sans inventer un
//  second salarié. La règle de paie de la fonction primaire reste. »
//
//  DEUX ÉTAGES, comme la maison l'exige :
//    UNITÉ  — le catalogue lui-même : normalisation stricte, collisions
//             motivées dans les deux sens, `gueltigAb`, migration.
//    CHAÎNE — ce que la semaine, le Nachweis et la paie en font : une ligne
//             par personne, un seul euro, et le code combiné qui n'entre
//             JAMAIS dans une cellule ni dans un calcul de salaire.
//
//  LE POINT LE PLUS DANGEREUX, et c'est pour lui que ce banc existe :
//  `funktionsCode("302 SAS/BAE")` DOIT rendre `null`. S'il rendait un code,
//  une paie se calculerait sous 302 — un salaire sous un code qui n'a ni
//  barème ni Zusatz, donc un euro deviné. Le dernier recours de `funktionsCode`
//  (« le texte APRÈS un code inconnu ») rendait précisément ce genre de
//  service : « 302 SAS » y serait devenu du 300.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import {
  KOMBINATIONEN_STANDARD, normKombinationen, setKombinationen, kombinationenVon,
  kombiFuer, kombiLabel, kombiGiltAm, kombinationPruefen, kombinationGrund,
  kombiLohnHinweis, kombinationenMigrieren, kombiOptionen,
  kombinationAngelegtEreignis, kombinationEntferntEreignis, kombinationKollisionEreignis,
  eigeneFunktionPruefen, eigeneFunktionGrund, setEigeneFunktionen,
  funktionsCode, funktionKurz, funktionenTeilen, doppelfunktionOptionen, FUNKTIONS_KATALOG,
} from "../lib/funktionen.js";
import { normSd, statusWirkung } from "../lib/lohn.js";
import { packWeek, unpackWeek, emptyBlock, weekEinsaetze } from "../lib/woche.js";
import { leereZelle, leereZeile, darfEingeplantWerden, planungsKontext, sperrText, SPERRE }
  from "../modules/einsatzsteuerung/logic.js";
import { psaFuer, psaFor } from "../lib/psa.js";
import { berechneLohnMonat } from "../modules/lohn/logic.js";
import { nachweisMonat } from "../modules/lohn/nachweis.js";
import { AKTION_LABEL, aktionLabel } from "../modules/verlauf/aktionen.js";
import auto from "../i18n.auto.js";

const NAME = "Zwei Funktionen";
const MONTAG = "2026-09-07T00:00:00.000Z";
const WOCHE = "07.09-13.09.26";
const JOUR = "2026-09-07";          // fixe : ce banc ne lit jamais l'horloge

// LA PORTE ET SES PAPIERS — fixtures inventées qui reproduisent la grammaire
// des vrais dossiers (aucun nom, aucun numéro réel n'entre dans un banc).
// Le Schein du SAS tient, celui du Bahnerder est périmé : c'est exactement
// l'asymétrie dont la qualification d'une PAIRE doit rendre compte.
const MA = { id: "m1", name: NAME };
const TAG = new Date("2026-09-07T00:00:00");
const GEPRUEFT = { status: "geprueft", wer: "Verwaltung", am: "2026-01-10T09:00:00.000Z" };
const KONTEXT = planungsKontext({
  stammdaten: { mitarbeiter: [MA] },
  maDokumente: [
    { id: "d-sas", mitarbeiterId: "m1", typId: "t-sas", ausgestelltAm: "2026-01-01",
      ablaufAm: "2027-12-31", deletedAt: null, pruefung: GEPRUEFT },
    { id: "d-be", mitarbeiterId: "m1", typId: "t-be", ausgestelltAm: "2025-01-01",
      ablaufAm: "2026-08-31", deletedAt: null, pruefung: GEPRUEFT },
  ],
  dokumentTypen: [
    { id: "t-sas", name: "Prüfungsschein 300 SAS", kategorie: "pruefung", pflicht: false,
      voraussetzungFuerFunktionen: ["300"], warnungTage: [30, 7] },
    { id: "t-be", name: "Prüfungsschein 250 BAE Bahnerder", kategorie: "pruefung", pflicht: false,
      voraussetzungFuerFunktionen: ["250"], warnungTage: [30, 7] },
  ],
});

// Le catalogue est un état de module (comme `PAUSENREGEL`) : chaque banc le
// repose, sinon un `setKombinationen` d'un `it` contaminerait le suivant.
afterEach(() => { setEigeneFunktionen([]); setKombinationen(null); });

// ============================================================
//  ÉTAGE 1 — L'UNITÉ : le catalogue, ses refus et ses dates
// ============================================================
describe("① le catalogue préréglé ne porte QUE 302", () => {
  it("302 = SAS/BAE, actif, sans date d'effet ; les cinq autres paires de la Dispo n'ont pas de code", () => {
    expect(KOMBINATIONEN_STANDARD).toHaveLength(1);
    expect(KOMBINATIONEN_STANDARD[0]).toMatchObject({
      code: "302", erste: "300", zweite: "250", aktiv: true, gueltigAb: "",
    });
    expect(KOMBINATIONEN_STANDARD[0].kuerzel).toBe("SAS/BAE");
    // Les cinq autres paires du standard restent des paires SANS code.
    for (const [a, b] of [["150", "250"], ["100", "250"], ["375", "100"], ["150", "400"], ["200", "250"]])
      expect(kombiFuer(a, b, null, JOUR), `${a}/${b} ne doit pas avoir de code`).toBeNull();
  });
  it("une entrée est DISTINCTE d'une fonction : 302 n'est pas au catalogue des fonctions", () => {
    expect(FUNKTIONS_KATALOG.some((f) => f.code === "302")).toBe(false);
  });
  it("absente des Stammdaten = le standard ; réglée à vide = aucune combinaison", () => {
    expect(kombinationenVon(null)).toHaveLength(1);
    expect(kombinationenVon({ kombinationen: [] })).toEqual([]);
  });
});

describe("② la liste STRICTE (normKombinationen)", () => {
  const bon = { code: "302", kuerzel: "SAS/BAE", erste: "300", zweite: "250" };
  it("garde ce qui tient debout et jette le reste, sans rien deviner", () => {
    const r = normKombinationen([
      bon,
      { code: "30", erste: "300", zweite: "250" },        // pas trois chiffres
      { code: "302", erste: "150", zweite: "250" },       // code déjà pris dans la liste
      { code: "303", erste: "300", zweite: "300" },       // deux fois la même fonction
      { code: "304", erste: "999", zweite: "250" },       // fonction inconnue
      { code: "150", erste: "300", zweite: "250" },       // code d'une fonction intégrée
      { code: "305", erste: "SAS", zweite: "BE" },        // écritures anciennes : acceptées
    ]);
    expect(r.map((k) => k.code)).toEqual(["302", "305"]);
    expect(r[1]).toMatchObject({ code: "305", erste: "300", zweite: "250", kuerzel: "SAS/BAE" });
  });
  it("le sigle et le nom se déduisent des deux fonctions quand ils manquent — jamais le code", () => {
    const [k] = normKombinationen([{ code: "306", erste: "300", zweite: "250" }]);
    expect(k.kuerzel).toBe("SAS/BAE");
    expect(k.name).toBe("Schaltantragsteller / Bahnerder");   // 14.10.2026, Wilfrid : SAS = Schaltantragsteller
  });
  it("`aktiv` vaut vrai sauf refus explicite ; une date d'effet illisible vaut « depuis toujours »", () => {
    const [a, b] = normKombinationen([
      { code: "302", erste: "300", zweite: "250", aktiv: false, gueltigAb: "2026-10" },
      { code: "303", erste: "150", zweite: "250", gueltigAb: "2026-10-01" },
    ]);
    expect(a).toMatchObject({ aktiv: false, gueltigAb: "" });
    expect(b).toMatchObject({ aktiv: true, gueltigAb: "2026-10-01" });
  });
});

describe("③ LA COLLISION, dans les deux sens, AVEC son motif", () => {
  it("une fonction maison ne prend pas un code tenu par une combinaison ACTIVE", () => {
    setKombinationen([{ code: "302", erste: "300", zweite: "250" }]);
    const g = eigeneFunktionGrund({ code: "302", kuerzel: "FLAPO" });
    expect(g.ok).toBe(false);
    expect(g.grund).toBe("kombination");
    expect(g.code).toBe("302");
    expect(g.text).toBe("Dieser Code gehört schon zu einer Kombination.");
    expect(eigeneFunktionPruefen({ code: "302", kuerzel: "FLAPO" })).toBeNull();
    // Un code libre passe : le refus vise le code pris, pas la fonction maison.
    expect(eigeneFunktionPruefen({ code: "303", kuerzel: "FLAPO" })).toMatchObject({ code: "303" });
  });
  it("une combinaison ne prend pas le code d'une fonction INTÉGRÉE ni d'une fonction MAISON", () => {
    const integre = kombinationGrund({ code: "150", erste: "300", zweite: "250" });
    expect(integre).toMatchObject({ ok: false, grund: "funktion", code: "150" });
    expect(integre.text).toBe("Dieser Code gehört schon zu einer Funktion.");
    setEigeneFunktionen([{ code: "302", kuerzel: "FLAPO", name: "Flachpositionierer" }]);
    const maison = kombinationGrund({ code: "302", erste: "300", zweite: "250" });
    expect(maison).toMatchObject({ ok: false, grund: "funktion", code: "302" });
    expect(kombinationPruefen({ code: "302", erste: "300", zweite: "250" })).toBeNull();
  });
  it("chaque autre refus dit aussi son motif — un refus exige son motif (09.08.2026)", () => {
    expect(kombinationGrund({ code: "3", erste: "300", zweite: "250" }))
      .toMatchObject({ ok: false, grund: "code", text: "Ein Code hat genau drei Ziffern." });
    expect(kombinationGrund({ code: "303", erste: "300", zweite: "300" }))
      .toMatchObject({ ok: false, grund: "gleich", text: "Erste und zweite Funktion müssen verschieden sein." });
    expect(kombinationGrund({ code: "303", erste: "999", zweite: "250" }))
      .toMatchObject({ ok: false, grund: "unbekannt", text: "Beide Funktionen müssen im Funktionskatalog stehen." });
    expect(kombinationGrund({ code: "303", erste: "300", zweite: "250" }, null, new Set(["303"])))
      .toMatchObject({ ok: false, grund: "doppelt", text: "Dieser Code ist in der Liste schon vergeben." });
    expect(eigeneFunktionGrund({ code: "150", kuerzel: "X" }))
      .toMatchObject({ ok: false, grund: "eingebaut" });
    expect(eigeneFunktionGrund({ code: "303", kuerzel: "" }))
      .toMatchObject({ ok: false, grund: "kuerzel", text: "Ohne Kürzel gibt es keine Funktion." });
  });
  it("UN 302 EXISTANT N'EST JAMAIS ÉCRASÉ : la fonction maison enregistrée bat la combinaison préréglée", () => {
    // Le chargement passe par `normSd` : fonctions d'abord, combinaisons ensuite.
    const sd = normSd({ mitarbeiter: [], funktionen: [{ code: "302", kuerzel: "FLAPO", name: "Flachpositionierer" }] });
    expect(FUNKTIONS_KATALOG.some((f) => f.code === "302"), "la fonction maison survit").toBe(true);
    expect(funktionsCode("302 FLAPO"), "et elle se relit").toBe("302");
    // La combinaison préréglée, elle, cède : elle ne nomme plus la paire.
    expect(kombiFuer("300 SAS", "250 BAE", sd, JOUR)).toBeNull();
    expect(kombiLabel("300 SAS", "250 BAE", sd, JOUR), "la paire garde l'écriture courte d'avant").toBe("SAS/BAE");
  });
});

describe("④ l'ORDRE des composantes : SAS/BAE et BAE/SAS ne fusionnent jamais", () => {
  it("la paire inversée ne trouve pas l'entrée de la paire droite", () => {
    expect(kombiFuer("300 SAS", "250 BAE", null, JOUR)).toMatchObject({ code: "302" });
    expect(kombiFuer("250 BAE", "300 SAS", null, JOUR)).toBeNull();
    expect(kombiLabel("300 SAS", "250 BAE", null, JOUR)).toBe("302 SAS/BAE");
    expect(kombiLabel("250 BAE", "300 SAS", null, JOUR)).toBe("BAE/SAS");
  });
  it("les deux sens peuvent coexister au catalogue avec DEUX codes distincts", () => {
    const sd = { kombinationen: [
      { code: "302", erste: "300", zweite: "250" },
      { code: "303", erste: "250", zweite: "300" },
    ] };
    expect(kombiLabel("300 SAS", "250 BAE", sd, JOUR)).toBe("302 SAS/BAE");
    expect(kombiLabel("250 BAE", "300 SAS", sd, JOUR)).toBe("303 BAE/SAS");
  });
  it("sans code, l'écriture courte d'avant reste — jamais rien de vide", () => {
    expect(kombiLabel("150 SA", "250 BAE", null, JOUR)).toBe(funktionKurz("150 SA", "250 BAE"));
    expect(kombiLabel("150 SA", "", null, JOUR)).toBe("150 SA");
    expect(kombiLabel("", "", null, JOUR)).toBe("");
  });
});

describe("⑤ `gueltigAb` et `aktiv` sont respectées", () => {
  const sd = { kombinationen: [{ code: "302", erste: "300", zweite: "250", gueltigAb: "2026-10-01" }] };
  it("avant la date d'effet, le code n'existe pas encore ; à partir d'elle, il nomme la paire", () => {
    expect(kombiLabel("300 SAS", "250 BAE", sd, "2026-09-30")).toBe("SAS/BAE");
    expect(kombiLabel("300 SAS", "250 BAE", sd, "2026-10-01")).toBe("302 SAS/BAE");
    expect(kombiLabel("300 SAS", "250 BAE", sd, new Date("2026-10-15T00:00:00"))).toBe("302 SAS/BAE");
  });
  it("un mois se juge à son PREMIER jour, comme la paie le fait", () => {
    expect(kombiGiltAm({ gueltigAb: "2026-10-01" }, "2026-10")).toBe(true);
    expect(kombiGiltAm({ gueltigAb: "2026-10-02" }, "2026-10")).toBe(false);
  });
  it("une règle datée et un jour ILLISIBLE ne donnent rien de deviné ; sans date, toujours", () => {
    expect(kombiGiltAm({ gueltigAb: "2026-10-01" }, "demain")).toBe(false);
    expect(kombiGiltAm({ gueltigAb: "" }, "demain")).toBe(true);
    expect(kombiGiltAm({}, "demain")).toBe(true);
  });
  it("une combinaison désactivée ne nomme plus rien, mais garde son code hors des fonctions", () => {
    const eteint = { kombinationen: [{ code: "302", erste: "300", zweite: "250", aktiv: false }] };
    expect(kombiFuer("300 SAS", "250 BAE", eteint, JOUR)).toBeNull();
    setKombinationen(eteint.kombinationen);
    expect(funktionsCode("302 SAS"), "302 ne redevient pas du 300 en silence").toBeNull();
  });
});

describe("⑥ LA PORTE DE LA PAIE : le code combiné n'est PAS une fonction", () => {
  it("funktionsCode(« 302 SAS/BAE ») rend null — jamais une paie sous 302", () => {
    expect(funktionsCode("302 SAS/BAE")).toBeNull();
    expect(funktionsCode("302")).toBeNull();
    expect(funktionsCode("302 SAS")).toBeNull();
  });
  it("les deux composantes, elles, se lisent toujours", () => {
    expect(funktionsCode("300 SAS")).toBe("300");
    expect(funktionsCode("250 BAE")).toBe("250");
  });
  it("la phrase de la paie est affichable par le bulletin et le Nachweis", () => {
    expect(kombiLohnHinweis(null))
      .toBe("Bei einer Kombination zählt für den Lohn nur die erste Funktion; die zweite wird nicht vergütet.");
    expect(kombiLohnHinweis({ kombinationen: [] }), "sans combinaison, rien à dire").toBe("");
    expect(kombiLohnHinweis({ kombinationen: [{ code: "302", erste: "300", zweite: "250", aktiv: false }] })).toBe("");
  });
});

describe("⑦ la migration des paires historiques : un RATTACHEMENT, pas une conversion", () => {
  it("la paire SAS + BE se rattache à 302 ; les cinq autres restent listées telles quelles", () => {
    const { zuordnung, offen } = kombinationenMigrieren(null, JOUR);
    expect(zuordnung).toEqual([{ erste: "300", zweite: "250", code: "302", kuerzel: "SAS/BAE" }]);
    expect(offen.map((o) => o.kurz)).toEqual(["SA/BAE", "SI/BAE", "HIB/SI", "SA/ATWS BED", "HELFER/BAE"]); // Wortlaut 552 : 200 HELFER
    for (const o of offen) expect(o.grund).toBe("kein_code");
  });
  it("une paire que DEUX entrées actives nomment reste ouverte : l'ambiguïté ne se tranche pas seule", () => {
    const sd = {
      doppelfunktionen: [{ erste: "300", zweite: "250" }],
      kombinationen: [{ code: "302", erste: "300", zweite: "250" }, { code: "303", erste: "300", zweite: "250" }],
    };
    // La liste stricte écarte déjà le second code s'il répète le premier ;
    // ici les codes diffèrent, donc les deux entrées vivent et l'ambiguïté est réelle.
    const { zuordnung, offen } = kombinationenMigrieren(sd, JOUR);
    expect(zuordnung).toEqual([]);
    expect(offen).toEqual([{ erste: "300", zweite: "250", kurz: "SAS/BAE", grund: "mehrdeutig" }]);
  });
  it("une combinaison pas encore en vigueur ne rattache rien avant sa date", () => {
    const sd = { doppelfunktionen: [{ erste: "300", zweite: "250" }],
      kombinationen: [{ code: "302", erste: "300", zweite: "250", gueltigAb: "2026-10-01" }] };
    expect(kombinationenMigrieren(sd, "2026-09-30").zuordnung).toEqual([]);
    expect(kombinationenMigrieren(sd, "2026-10-01").zuordnung).toHaveLength(1);
  });
});

describe("⑧ les trois actes du journal", () => {
  it("les entrées portent leur code d'action, et le refus porte son MOTIF", () => {
    expect(kombinationAngelegtEreignis({ code: "302", kuerzel: "SAS/BAE", erste: "300", zweite: "250" }))
      .toMatchObject({ aktion: "kombination_angelegt", detail: "302 SAS/BAE", erste: "300", zweite: "250" });
    expect(kombinationEntferntEreignis({ code: "302", kuerzel: "SAS/BAE" }))
      .toMatchObject({ aktion: "kombination_entfernt", detail: "302 SAS/BAE" });
    const refus = kombinationKollisionEreignis(kombinationGrund({ code: "150", erste: "300", zweite: "250" }));
    expect(refus).toMatchObject({ aktion: "kombination_kollision_verweigert", detail: "150", grund: "funktion" });
    expect(refus.text, "un refus sans motif ne dirait rien au relecteur").toBeTruthy();
  });
  it("les trois codes ont leur libellé allemand et passent par tt()", () => {
    for (const c of ["kombination_angelegt", "kombination_entfernt", "kombination_kollision_verweigert"]) {
      expect(AKTION_LABEL[c], `« ${c} » sans libellé`).toBeTruthy();
      expect(aktionLabel(c, (s) => `[xx]${s}`).startsWith("[xx]"), `« ${c} » hors tt()`).toBe(true);
    }
    expect(aktionLabel("kombination_angelegt", (s) => s)).toBe("Kombination angelegt");
  });
  it("tout texte neuf existe dans les cinq langues", () => {
    const keys = [
      "Kombination angelegt", "Kombination entfernt", "Kombination wegen Code-Kollision abgelehnt",
      "Ein Code hat genau drei Ziffern.",
      "Dieser Code gehört zum Nachweis und lässt sich nicht neu belegen.",
      "Dieser Code gehört schon zu einer Kombination.",
      "Ohne Kürzel gibt es keine Funktion.",
      "Dieser Code gehört schon zu einer Funktion.",
      "Dieser Code ist in der Liste schon vergeben.",
      "Beide Funktionen müssen im Funktionskatalog stehen.",
      "Erste und zweite Funktion müssen verschieden sein.",
      "Bei einer Kombination zählt für den Lohn nur die erste Funktion; die zweite wird nicht vergütet.",
    ];
    for (const lang of ["fr", "en", "tr", "pl", "ro"])
      for (const k of keys) expect(auto[lang][k], `${lang} · ${k}`).toBeTruthy();
  });
});

// ============================================================
//  ÉTAGE 2 — LA CHAÎNE : la semaine, le Nachweis, la paie
// ============================================================
/** Une semaine comme l'écran la produit : une personne à deux fonctions
 *  (SAS puis BE), une autre à une seule. */
function woche() {
  const b = emptyBlock();
  b.titles[0] = "Baustelle Test";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A1" };
  b.pers = [leereZeile(), leereZeile()];
  b.pers[0].perDay[0] = { ...leereZelle(), funktion: "300 SAS", zweitfunktion: "250 BAE", gemeldet: NAME, maId: "m1" };
  b.pers[1].perDay[0] = { ...leereZelle(), funktion: "100 SI", gemeldet: "Eine Funktion" };
  return { tag: WOCHE, monday: MONTAG, blocks: [b] };
}

describe("⑨ CHAÎNE — le stockage NE CHANGE PAS : deux composantes, jamais 302", () => {
  it("la cellule garde funktion et zweitfunktion ; l'aller-retour ne fabrique aucun code combiné", () => {
    const packed = packWeek(woche());
    expect(packed.blocks[0].p[0][0]).toEqual(["300 SAS", NAME, "", "", "m1", "", "250 BAE"]);
    expect(JSON.stringify(packed)).not.toContain("302");
    const back = unpackWeek(packed);
    const z = back.blocks[0].pers[0].perDay[0];
    expect(z.funktion).toBe("300 SAS");
    expect(z.zweitfunktion).toBe("250 BAE");
    expect(z).not.toHaveProperty("kombination");
  });
  it("une paire importée « 300 SAS / 250 BAE » reste deux composantes ET SE LIT « 302 SAS/BAE »", () => {
    const back = unpackWeek(packWeek(woche()));
    const z = back.blocks[0].pers[0].perDay[0];
    expect(kombiLabel(z.funktion, z.zweitfunktion, null, JOUR)).toBe("302 SAS/BAE");
    // La lecture n'a rien réécrit : le stockage est intact.
    expect(z.funktion).toBe("300 SAS");
    expect(z.zweitfunktion).toBe("250 BAE");
  });
  it("UNE LIGNE PAR PERSONNE au LN : la paire n'invente pas un second salarié", () => {
    const eins = weekEinsaetze(woche());
    expect(eins).toHaveLength(2);
    expect(eins.filter((e) => e.name === NAME)).toHaveLength(1);
    const zwei = eins.find((e) => e.name === NAME);
    expect(zwei.funktion).toBe("300 SAS");
    expect(zwei.zweitfunktion).toBe("250 BAE");
  });
});

describe("⑩ CHAÎNE — qualification et PSA jugées pour LES DEUX fonctions", () => {
  it("l'équipement est l'union des deux listes, la première d'abord, sans doublon", () => {
    const a = psaFor(null, "300 SAS"), b = psaFor(null, "250 BAE");
    const u = psaFuer(null, "300 SAS", "250 BAE");
    expect(u.slice(0, a.length)).toEqual(a);
    for (const x of b) expect(u).toContain(x);
    expect(new Set(u).size).toBe(u.length);
  });
  it("le code 302 ne remplace jamais les deux composantes devant la PSA", () => {
    // Si quelqu'un passait « 302 SAS/BAE » à la PSA, `normFunktion` le viderait :
    // la liste tomberait sur la base et la seconde fonction serait perdue.
    expect(psaFuer(null, "302 SAS/BAE", "")).not.toEqual(psaFuer(null, "300 SAS", "250 BAE"));
  });

  // LA QUALIFICATION — le point où nommer une paire pourrait coûter cher.
  // Si l'écran, une fois qu'il lit « 302 SAS/BAE », présentait CE texte à la
  // porte au lieu des deux composantes, le Prüfungsschein du Bahnerder ne
  // serait plus jamais regardé : un homme sans papier de BE serait planifié
  // comme BE sous un code que la porte ne sait pas lire. Le banc mesure les
  // deux côtés — ce que la paire donne, et ce que le code seul donnerait.
  it("la porte juge les papiers DES DEUX fonctions d'une paire nommée 302", () => {
    const u = darfEingeplantWerden(MA, { datum: TAG, funktion: "300 SAS", name: NAME, zweitfunktion: "250 BAE" }, KONTEXT);
    expect(u.erlaubt, "le Schein BE est périmé : la porte ferme").toBe(false);
    expect(u.gruende.map((g) => g.code)).toEqual([SPERRE.DOKUMENT]);
    expect(sperrText(u.gruende)).toContain("nicht planbar als BAE");
    // …et c'est bien la SECONDE composante qui ferme : la première passe seule.
    expect(darfEingeplantWerden(MA, { datum: TAG, funktion: "300 SAS", name: NAME }, KONTEXT).erlaubt).toBe(true);
  });
  it("LE CODE SEUL NE PASSE PAS LA PORTE : « 302 SAS/BAE » n'est pas une qualification", () => {
    // `funktionsCode` rend `null` : la porte ne verrait AUCUNE fonction, donc
    // aucun papier à juger, et elle ouvrirait. C'est la preuve par l'absurde
    // que l'écran doit continuer à passer `funktion` et `zweitfunktion`, et
    // jamais l'étiquette combinée — `kombiLabel` se lit, ne se transmet pas.
    const u = darfEingeplantWerden(MA, { datum: TAG, funktion: "302 SAS/BAE", name: NAME }, KONTEXT);
    expect(u.erlaubt, "un code sans fonction ne fait rien juger").toBe(true);
    expect(u.gruende).toEqual([]);
  });
});

describe("⑬ CHAÎNE — le menu du Wochenplan nomme la paire en un geste", () => {
  it("l'entrée garde sa VALEUR en deux composantes et reçoit « 302 SAS/BAE » comme libellé", () => {
    const o = kombiOptionen(null, JOUR);
    const sasBe = o.find((x) => x.erste === "300" && x.zweite === "250");
    expect(sasBe).toMatchObject({ wert: "300 SAS / 250 BAE", kurz: "SAS/BAE", code: "302", label: "302 SAS/BAE" });
    // Ce que la cellule écrira reste deux composantes : 302 n'entre pas.
    expect(funktionenTeilen(sasBe.wert)).toEqual({ funktion: "300 SAS", zweitfunktion: "250 BAE" });
  });
  it("les paires SANS code gardent leur écriture courte, et aucun code n'est inventé", () => {
    for (const x of kombiOptionen(null, JOUR).filter((y) => y.erste !== "300" || y.zweite !== "250")) {
      expect(x.code, `${x.kurz} ne doit pas avoir de code`).toBe("");
      expect(x.label).toBe(x.kurz);
    }
  });
  it("le menu d'avant n'a pas bougé : doppelfunktionOptionen garde ses quatre champs", () => {
    const [a] = doppelfunktionOptionen({ doppelfunktionen: [{ erste: "300", zweite: "250" }] });
    expect(a).toEqual({ erste: "300", zweite: "250", wert: "300 SAS / 250 BAE", kurz: "SAS/BAE" });
  });
  it("avant sa date d'effet, le menu ne montre pas encore le code", () => {
    const sd = { doppelfunktionen: [{ erste: "300", zweite: "250" }],
      kombinationen: [{ code: "302", erste: "300", zweite: "250", gueltigAb: "2026-10-01" }] };
    expect(kombiOptionen(sd, "2026-09-30")[0]).toMatchObject({ code: "", label: "SAS/BAE" });
    expect(kombiOptionen(sd, "2026-10-01")[0]).toMatchObject({ code: "302", label: "302 SAS/BAE" });
  });
});

describe("⑪ CHAÎNE — UNE SEULE RÉMUNÉRATION : les euros d'une paire = ceux de la première seule", () => {
  const sdMit = (zusaetze) => normSd({
    mitarbeiter: [{ id: "m1", name: NAME, vertrag: "vollzeit_168" }],
    loehne: { m1: { std: 16.8 } }, funktionsZusaetze: zusaetze,
  });
  const schicht = (funktion, zweitfunktion = "") => ({
    name: NAME, monday: MONTAG, tag: 0, funktion, zweitfunktion, von: "07:00", bis: "15:00", net: 450,
    baustelle: "Baustelle Test", wirk: statusWirkung(""), uhrzeit: "07:00-15:00",
    date: new Date("2026-09-07T00:00:00.000Z"),
  });
  const lohn = (sd, e) => berechneLohnMonat({ einsaetze: [e], sd, konfig: { nurBestaetigt: false }, monat: "2026-09" });

  it("« 302 SAS/BAE » paie exactement « 300 SAS » seul, sans le Zusatz du BE", () => {
    const sd = sdMit({ "250": 2 });               // le BE porte 2 €/h, le SAS rien
    const paar = lohn(sd, schicht("300 SAS", "250 BAE"));
    const allein = lohn(sd, schicht("300 SAS"));
    expect(paar.rows).toHaveLength(1);
    expect(paar.rows[0].brutto).toBe(126);        // 7,5 h × 16,80 €
    expect(paar.rows[0].brutto).toBe(allein.rows[0].brutto);
    expect(paar.rows[0].netMin, "450 minutes, une seule fois").toBe(450);
  });
  it("le Nachweis écrit les deux codes et ne compte les heures que sous la première", () => {
    const sd = sdMit({ "250": 2 });
    const n = nachweisMonat({ monat: "2026-09", name: NAME, sd, einsaetze: [schicht("300 SAS", "250 BAE")] });
    const zeile = n.zeilen.find((z) => z.art === "einsatz");
    expect(zeile.als).toBe("300 SAS / 250 BAE");
    expect(zeile.code).toBe("300");
    expect(zeile.zweitCode).toBe("250");
    expect(n.zaehler.funktionen["300"]).toBe(7.5);
    expect(n.zaehler.funktionen["250"]).toBe(0);
    expect(n.lohnkosten.stdUndZulagen).toBe(126);
  });
  // PREMIÈRE ÉCRITURE DE CE BANC, ET CE QU'ELLE SE TROMPAIT À EXIGER : elle
  // demandait zéro euro pour une Schicht écrite « 302 SAS/BAE ». Mesuré : 126 €.
  // Et 126 € est JUSTE — l'homme a travaillé 7,5 heures, son Grundlohn lui est
  // dû. Ce que le concept interdit, ce n'est pas de payer ces heures, c'est
  // qu'un BARÈME s'accroche au code 302. Zéro euro pour des heures faites
  // aurait été le défaut, pas la garde. L'assertion est donc réécrite sur la
  // règle vraie, et le fait mesuré est gardé ici pour qu'il ne se reperde pas.
  it("AUCUN barème ne s'accroche à 302 : ni Zusatz, ni taux par fonction", () => {
    const avecZusatz = sdMit({ "302": 5 });
    const nu = sdMit({});
    expect(lohn(avecZusatz, schicht("302 SAS/BAE")).rows[0].brutto,
      "un Zusatz réglé sous 302 ne donne pas un centime").toBe(lohn(nu, schicht("302 SAS/BAE")).rows[0].brutto);
    // Un taux explicite « 302 SAS/BAE » ne peut même pas se stocker : les clés
    // par fonction se re-clent par `normFunktion`, qui efface ce qui n'a pas
    // de code (`normFnSchluessel`, lohn.js). La paie ne peut donc pas
    // connaître un barème sous 302.
    const mitSatz = normSd({ mitarbeiter: [{ id: "m1", name: NAME, vertrag: "vollzeit_168" }],
      loehne: { m1: { std: 16.8, "302 SAS/BAE": 25 } } });
    expect(mitSatz.loehne.m1).not.toHaveProperty("302 SAS/BAE");
    expect(lohn(mitSatz, schicht("302 SAS/BAE")).rows[0].brutto, "le Grundlohn nu, jamais 7,5 × 25").toBe(126);
  });
});

describe("⑫ CHAÎNE — normSd porte les combinaisons comme il porte les paires", () => {
  it("une ligne incomplète reste pendant la saisie ; seule la liste stricte tranche", () => {
    const sd = normSd({ mitarbeiter: [], kombinationen: [
      { code: "302", erste: "300", zweite: "" },
      { code: "", kuerzel: "", erste: "", zweite: "" },
      { code: "303", erste: "150", zweite: "250", kuerzel: "SA/BAE" },
    ] });
    expect(sd.kombinationen).toHaveLength(2);
    expect(sd.kombinationen[0]).toMatchObject({ code: "302", erste: "300", zweite: "", aktiv: true, gueltigAb: "" });
    expect(kombinationenVon(sd).map((k) => k.code)).toEqual(["303"]);
  });
  it("LIRE LES STAMMDATEN ARME LE MODULE : setKombinationen n'est appelé que par normSd", () => {
    // Avant la lecture, 305 n'est rien ; le sigle seul se relit encore comme
    // du 300 (dernier recours de `funktionsCode`). Après, le code est tenu.
    expect(funktionsCode("305 SAS")).toBe("300");
    normSd({ mitarbeiter: [], kombinationen: [{ code: "305", erste: "300", zweite: "250" }] });
    expect(funktionsCode("305 SAS"), "un code de combinaison ne paie pas").toBeNull();
    expect(kombinationenVon({ kombinationen: [{ code: "305", erste: "300", zweite: "250" }] })
      .map((k) => k.code)).toEqual(["305"]);
  });
  it("une ligne de fonction ENCORE INCOMPLÈTE ne tient aucun code — pas de collision inventée", () => {
    // Celui qui tape une fonction maison commence par le code : « 302 », sigle
    // vide. Cette ligne-là ne deviendra jamais une fonction tant qu'elle n'a
    // pas de sigle (`setEigeneFunktionen` la rejette) ; elle ne doit donc pas
    // faire disparaître la combinaison 302, sinon l'écran la verrait partir
    // puis revenir au premier caractère du sigle.
    const sd = normSd({ mitarbeiter: [], funktionen: [{ code: "302", kuerzel: "" }] });
    expect(kombinationenVon(sd).map((k) => k.code)).toEqual(["302"]);
    // Le sigle posé, la fonction maison existe et c'est la combinaison qui cède.
    const fertig = normSd({ mitarbeiter: [], funktionen: [{ code: "302", kuerzel: "FLAPO" }] });
    expect(kombinationenVon(fertig)).toEqual([]);
  });
  it("rien de réglé = le standard, et normSd n'invente pas le champ", () => {
    const sd = normSd({ mitarbeiter: [] });
    expect(sd).not.toHaveProperty("kombinationen");
    expect(kombinationenVon(sd)).toHaveLength(1);
    expect(kombiLabel("300 SAS", "250 BAE", sd, JOUR)).toBe("302 SAS/BAE");
  });
});
