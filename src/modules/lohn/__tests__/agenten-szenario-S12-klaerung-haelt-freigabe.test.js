// ============================================================
//  05.09.2026 — BANC DE SCÉNARIO S12 · « Die Klärung, die die Freigabe
//  anhält » (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, l. 526).
//
//  CE QUE LE MESUREUR A RENDU (2026-09-05/12.json, verdikt ROUGE) : le
//  formulaire « ⚖ Fall anlegen » de `Lohn > Klärung` a bien été atteint et
//  rempli à l'écran (select Mitarbeiter + textarea Grund), mais son bouton de
//  SOUMISSION n'a pas été localisé dans le temps imparti — un clic de repli a
//  touché la cloche. La création du cas n'ayant pas été confirmée, TOUTES les
//  cellules du tableau d'impact sont restées « non lues ».
//
//  CE QUE LE CORRECTEUR MESURE ICI. Le bouton EXISTE (KlaerungTab.jsx, la
//  rangée `.fakt` de la grille `.fgrid` de la carte « ⚖ Fall anlegen ») : il
//  porte le MÊME libellé que le titre de sa carte et que les boutons de la
//  liste des candidats — trois fois le même nom accessible sur un écran, ce
//  qui explique la sonde perdue, mais pas un défaut de l'app. Faux rouge :
//  le banc ① l'épingle par le texte de la source, et la sonde est refaite.
//
//  LE DÉFAUT RÉEL, lui, était une cellule que personne n'avait encore lue :
//  la ligne « Notifications » du tableau attend TROIS cloches — einsaetzleiter
//  à la question, lohn à la réponse, **chefin quand le mois devient prêt** — et
//  la ligne « Verlauf » attend une QUATRIÈME trace après ouverture/réponse/
//  libération. Mesuré aux portes : `fragen` et `antworten` sonnaient ; le geste
//  qui libère le mois entier, `freigeben`, ne sonnait chez PERSONNE et
//  n'écrivait aucune trace du fait. Signature d'échec nommée par le cahier :
//  « aucune cloche chez la chefin ». Réparé dans `klaerung.js`
//  (`monatFreigeraeumt`) ; bancs ⑤ ⑥ ⑦ ⑧.
//
//  Troupe : P-KETTE-S12-* — aucun des 66 Mitarbeiter réels n'est acteur ici.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { abschlussPruefung } from "../../abschluss/logic.js";
import { lohnEinsatz } from "../logic.js";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import {
  lohnKlaerungRepository, offeneFaelleImMonat,
} from "../klaerung.js";

globalThis.__glockenS12 = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { globalThis.__glockenS12.push(n); return n; },
    zurueckziehen: async () => {} } };
});

const MONAT = "2026-09";
const MA = "P-KETTE-S12-ALI";
const SCHICHT = "BS-KETTE-NORD · 2026-09-22";
const GRUND = "Ausfall 22.09: Grund? Kunde oder Haus?";
const ANTWORT = "Kunde KD-NORD hat Sperrpause abgesagt, 21.09 20:00 — Ausfall zu Lasten Kunde";

const lies = (p) => readFileSync(`${process.cwd()}/${p}`, "utf8");

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  globalThis.__glockenS12.length = 0;
  setActiveLang("de");
});

const anlegen = () => lohnKlaerungRepository.anlegen(
  { name: MA, monat: MONAT, schicht: SCHICHT, grund: GRUND }, "Lohnbüro");

/** Le circuit complet du cahier : 14:05 → 08:35. */
async function circuitBisFreigabe() {
  const f = await anlegen();
  await lohnKlaerungRepository.fragen(f.id, GRUND, "Lohnbüro");
  await lohnKlaerungRepository.antworten(f.id, ANTWORT, "Einsatzleitung");
  await lohnKlaerungRepository.geklaert(f.id, "Zu Lasten Kunde KD-NORD", "Lohnbüro");
  return lohnKlaerungRepository.freigeben(f.id, "Lohnbüro");
}

// ------------------------------------------------------------
describe("S12 ① — le rouge du mesureur : le bouton de soumission", () => {
  it("FAUX ROUGE · le bouton EXISTE dans la carte « Fall anlegen », et il appelle `anlegen`", () => {
    const src = lies("src/modules/lohn/components/KlaerungTab.jsx");
    // La rangée d'actions de la grille de formulaire (.fgrid > .fakt) et son
    // unique bouton, qui passe les champs du formulaire au dépôt.
    expect(src).toContain('<div className="fakt">');
    // 05.09.2026 — CE BANC SE RESSERRE, IL NE SE DÉSARME PAS.
    //
    // Il citait l'appel MOT POUR MOT, avec ses TROIS champs. S12 bord 4 (« le
    // cas doit passer `überfällig` sans se fermer tout seul ») en a ajouté un
    // QUATRIÈME — `frist`, l'échéance de la réponse — et la citation gravée
    // rougissait donc sur du travail juste. Ce que ce banc défend n'a jamais
    // été le nombre de champs : c'est que le bouton EXISTE et qu'il passe au
    // dépôt les champs DU FORMULAIRE, jamais des constantes d'écran. On le dit
    // donc champ par champ, et le banc rougit encore si l'un d'eux est perdu
    // en route — ce qui était le rouge d'origine.
    const appel = /anlegen\(\{([^}]*)\}\)/.exec(src.slice(src.indexOf('<div className="fakt">')));
    expect(appel, "le bouton de soumission appelle `anlegen`").toBeTruthy();
    for (const feld of ["name: fName", "schicht: fSchicht", "grund: fGrund", "frist: fFrist"]) {
      expect(appel[1], `« ${feld} » part du formulaire au dépôt`).toContain(feld);
    }
  });

  it("POURQUOI LA SONDE S'EST PERDUE · trois libellés identiques sur un écran", () => {
    const src = lies("src/modules/lohn/components/KlaerungTab.jsx");
    // Titre de la carte, bouton de chaque candidat, bouton de soumission :
    // même nom accessible. Ce n'est pas un défaut — c'est la raison pour
    // laquelle la sonde doit viser `.fgrid .fakt button`, pas le libellé.
    const n = src.split('tt("Fall anlegen")').length - 1;
    expect(n, "le nom « Fall anlegen » sert plus d'une fois").toBeGreaterThanOrEqual(3);
  });
});

// ------------------------------------------------------------
describe("S12 ② — Lohn-Klärung : un cas ouvert puis libéré", () => {
  it("le formulaire refuse un cas sans Mitarbeiter et sans Grund", async () => {
    await expect(lohnKlaerungRepository.anlegen({ name: "", monat: MONAT, grund: GRUND }, "Lohnbüro"))
      .rejects.toThrow(/Mitarbeiter ist Pflicht/);
    await expect(lohnKlaerungRepository.anlegen({ name: MA, monat: MONAT, grund: "  " }, "Lohnbüro"))
      .rejects.toThrow(/Grund ist Pflicht/);
  });

  it("les cinq statuts du Wortlaut se parcourent dans l'ordre", async () => {
    const f = await anlegen();
    expect(f.status).toBe("Klärung erforderlich");
    expect((await lohnKlaerungRepository.fragen(f.id, GRUND, "Lohnbüro")).status)
      .toBe("Frage gesendet");
    expect((await lohnKlaerungRepository.antworten(f.id, ANTWORT, "Einsatzleitung")).status)
      .toBe("Antwort erhalten");
    expect((await lohnKlaerungRepository.geklaert(f.id, "Zu Lasten Kunde", "Lohnbüro")).status)
      .toBe("geklärt");
    const frei = await lohnKlaerungRepository.freigeben(f.id, "Lohnbüro");
    expect(frei.status).toBe("für Lohn freigegeben");
    expect(frei.antwortVon, "la réponse garde son auteur").toBe("Einsatzleitung");
  });

  it("libérer avant d'avoir tranché est refusé — le raccourci n'existe pas", async () => {
    const f = await anlegen();
    await expect(lohnKlaerungRepository.freigeben(f.id, "Lohnbüro"))
      .rejects.toThrow(/Erst klären/);
  });
});

// ------------------------------------------------------------
describe("S12 ③ — Abschluss : le mois refuse de se fermer, puis accepte", () => {
  const pruefungMit = (offeneKlaerungen) => abschlussPruefung({
    einsaetze: [], statusMap: null, lnState: {}, monat: MONAT, offeneKlaerungen });

  it("14:07 · un cas ouvert → le point « Lohn-Klärungen erledigt » porte offen: 1", async () => {
    await anlegen();
    const offen = offeneFaelleImMonat(await lohnKlaerungRepository.liste(), MONAT).length;
    expect(offen).toBe(1);
    const p = pruefungMit(offen);
    const punkt = p.punkte.find((x) => x.id === "klaerung");
    expect(punkt.offen, "le refus doit NOMMER le point").toBe(1);
    expect(punkt.label).toBe("Lohn-Klärungen erledigt");
    expect(p.bereit, "le mois ne peut pas se déclarer prêt").toBe(false);
  });

  it("08:36 · le cas libéré → offen: 0 et le mois devient bereit", async () => {
    await circuitBisFreigabe();
    const offen = offeneFaelleImMonat(await lohnKlaerungRepository.liste(), MONAT).length;
    expect(offen).toBe(0);
    const p = pruefungMit(offen);
    expect(p.punkte.find((x) => x.id === "klaerung").offen).toBe(0);
    expect(p.bereit).toBe(true);
  });

  it("un cas d'un AUTRE mois ne retient pas septembre", async () => {
    await lohnKlaerungRepository.anlegen(
      { name: MA, monat: "2026-08", schicht: SCHICHT, grund: GRUND }, "Lohnbüro");
    expect(offeneFaelleImMonat(await lohnKlaerungRepository.liste(), MONAT)).toEqual([]);
  });
});

// ------------------------------------------------------------
describe("S12 ④ — l'argent : la Klärung DOCUMENTE, elle ne recalcule pas", () => {
  const SD = normSd({
    mitarbeiter: [{ id: "p-kette-s12-ali", name: MA, vertrag: "vollzeit_168" }],
    loehne: { "p-kette-s12-ali": { std: 16.5 } },
  });
  // Mardi 22.09.2026, Ausfallschicht bezahlt, 9,00 h — le cas du cahier.
  const E = {
    id: "e-s12", name: MA, date: "2026-09-22", von: "18:00", bis: "03:00",
    net: 540, funktion: "100 SI", baustelle: "BS-KETTE-NORD",
    status: "Ausfallschicht bezahlt", wirk: statusWirkung("Ausfallschicht bezahlt"),
  };
  const konfig = { nurBestaetigt: false, ausfallBezahltZuschlaege: false };

  it("Ausfall bezahlt = Grundlohn NU : 148,50 € et AUCUN Zuschlag (§2.7)", () => {
    const l = lohnEinsatz(SD, konfig, E, null);
    expect(l.brutto).toBeCloseTo(148.5, 2);
    const zus = Object.values(l.zuschlaege || {}).reduce((s, z) => s + (z.eur || 0), 0);
    expect(zus, "un mardi de NUIT ne gagne aucune majoration sur un Ausfall payé").toBeCloseTo(0, 2);
  });

  it("LA PREUVE PAR L'IMMOBILITÉ · le montant est le même avant et après la réponse", async () => {
    const vor = lohnEinsatz(SD, konfig, E, null).brutto;
    await circuitBisFreigabe();
    const nach = lohnEinsatz(SD, konfig, E, null).brutto;
    expect(nach, "la Klärung ne porte aucun montant : elle ne peut rien déplacer")
      .toBeCloseTo(vor, 2);
    expect(nach).toBeCloseTo(148.5, 2);
  });

  it("un cas de Klärung ne porte NI heures NI euros — il n'y a rien à recalculer", async () => {
    const f = await anlegen();
    for (const feld of ["betrag", "summe", "stunden", "minuten", "brutto"]) {
      expect(f[feld], `un cas ne porte pas de champ « ${feld} »`).toBeUndefined();
    }
  });
});

// ------------------------------------------------------------
describe("S12 ⑤ — Nachweis/LN : le distinguo Ausfall / Storniert tient", () => {
  const E = (id, tag, status) => ({
    id, name: MA, date: new Date(2026, 8, tag), weekTag: "21.09-27.09.26",
    block: 0, tag: tag - 21, baustelle: "BS-KETTE-NORD",
    status, wirk: statusWirkung(status),
  });

  it("l'Ausfall payé EXIGE son LN ; le Storniert ne compte pas", () => {
    const p = abschlussPruefung({
      einsaetze: [E("a", 22, "Ausfallschicht bezahlt"), E("b", 23, "Storniert")],
      statusMap: null, lnState: {}, monat: MONAT, offeneKlaerungen: 0,
    });
    const ln = p.punkte.find((x) => x.id === "ln");
    expect(ln.offen, "une Schicht seulement — le Storniert est hors du compte").toBe(1);
  });
});

// ------------------------------------------------------------
// m8 (07.11.2026) : la cloche « Monat frei » se reconnaît à son id ; elle va à dispo:lohn.
const istFrei = (x) => String(x && x.id).startsWith("lohnklaerung-monat-frei:") && x.an === "dispo:lohn";
describe("S12 ⑥ — Notifications : les trois cloches ciblées du cahier", () => {
  it("14:05 einsatzleiter · 08:30 lohn · 08:40 lohn (m8 : plus la chefin) — et rien pour tout le monde", async () => {
    await circuitBisFreigabe();
    const an = globalThis.__glockenS12.map((g) => g.an);
    expect(an).toContain("dispo:einsatzleiter");   // la question
    expect(an).toContain("dispo:lohn");            // la réponse
    // m8 (07.11.2026, Wilfrid) : la cloche « Monat frei » va au Lohn (+ master), plus à la chefin.
    expect(an, "m8 : plus aucune cloche de paie chez la chefin").not.toContain("dispo:chefin");
    expect(globalThis.__glockenS12.filter(istFrei), "la cloche « Monat frei » chez le Lohn").toHaveLength(1);
    expect(an.filter((x) => x === "dispo"), "aucune cloche au tronc commun").toEqual([]);
  });

  it("la cloche « Monat frei » (Lohn, m8) dit le FAIT : le mois, et que plus rien ne le retient", async () => {
    await circuitBisFreigabe();
    const g = globalThis.__glockenS12.find(istFrei);
    expect(g.titel).toContain(MONAT);
    expect(g.text).toContain(MA);
    expect(g.prioritaet).toBe("wichtig");
    expect(g.id, "id déterministe par mois — la même phrase ne sonne pas deux fois")
      .toBe(`lohnklaerung-monat-frei:${MONAT}`);
  });

  it("elle ne PRÉTEND PAS que le mois est prêt — ce module ne connaît qu'un point sur sept", async () => {
    await circuitBisFreigabe();
    const g = globalThis.__glockenS12.find(istFrei);
    expect(`${g.titel} ${g.text}`, "l'écran de clôture dit le reste").not.toMatch(/bereit/i);
  });
});

// ------------------------------------------------------------
describe("S12 ⑦ — la cloche ne part que quand le mois est VRAIMENT libéré", () => {
  it("deux cas ouverts, un seul libéré : personne n'est dérangé", async () => {
    const a = await anlegen();
    await lohnKlaerungRepository.anlegen(
      { name: "P-KETTE-S12-MAREK", monat: MONAT, schicht: SCHICHT, grund: GRUND }, "Lohnbüro");
    await lohnKlaerungRepository.geklaert(a.id, "Zu Lasten Kunde", "Lohnbüro");
    await lohnKlaerungRepository.freigeben(a.id, "Lohnbüro");
    expect(globalThis.__glockenS12.filter(istFrei), "il reste un cas ouvert")
      .toEqual([]);
    expect(offeneFaelleImMonat(await lohnKlaerungRepository.liste(), MONAT)).toHaveLength(1);
  });

  it("ÉCARTER le dernier cas libère le mois exactement comme le libérer", async () => {
    const f = await anlegen();
    await lohnKlaerungRepository.fallVerwerfen(f.id, "Doppelt angelegt", "Lohnbüro", "lohn");
    const g = globalThis.__glockenS12.filter(istFrei);
    expect(g, "`offeneFaelle` ne fait pas la différence, la cloche non plus").toHaveLength(1);
  });

  it("un cas SANS mois ne libère aucun mois", async () => {
    const f = await lohnKlaerungRepository.anlegen(
      { name: MA, monat: "", schicht: SCHICHT, grund: GRUND }, "Lohnbüro");
    await lohnKlaerungRepository.geklaert(f.id, "geklärt", "Lohnbüro");
    await lohnKlaerungRepository.freigeben(f.id, "Lohnbüro");
    expect(globalThis.__glockenS12.filter(istFrei)).toEqual([]);
  });
});

// ------------------------------------------------------------
describe("S12 ⑧ — Verlauf : les quatre lignes du domaine « lohn »", () => {
  it("ouverture · réponse · libération · le mois dégagé — avec avant/après", async () => {
    await circuitBisFreigabe();
    const zeilen = (await verlaufListe("lohn"))
      .filter((z) => String(z.ref || "") === MONAT
        || String(z.aktion || "").startsWith("lohnklaerung"));
    const aktionen = zeilen.map((z) => z.aktion);
    expect(aktionen).toContain("lohnklaerung_angelegt");
    expect(aktionen).toContain("lohnklaerung_beantwortet");
    expect(aktionen).toContain("lohnklaerung_freigegeben");
    expect(aktionen, "la 4ᵉ ligne : le point d'Abschluss est passé à offen: 0")
      .toContain("abschluss_klaerungen_erledigt");
    const fertig = zeilen.find((z) => z.aktion === "abschluss_klaerungen_erledigt");
    expect(fertig.ref).toBe(MONAT);
    expect(fertig.vorher).toBe("offen: 1");
    expect(fertig.nachher).toBe("offen: 0");
  });
});
