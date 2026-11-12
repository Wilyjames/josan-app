// ============================================================
//  Test final 10.08 · F11 — S-101 → S-110 : LE MOIS DE PAIE, AU CENTIME.
//
//  Les chaînes `U-016`/`U-017`. Ici une erreur ne se voit pas à l'écran :
//  elle se voit sur le virement de quelqu'un. On mesure donc le MONTANT, pas
//  la présence d'un bouton.
//
//  Trois règles se croisent et il faut les TROIS pour être payé :
//   · la Schicht est confirmée (la promesse),
//   · elle est constatée effectuée (le fait),
//   · et son statut la fait compter (Storniert / Ausfall).
//  Chacune a déjà produit un défaut majeur pendant ce test final (n°26, n°30) ;
//  ce banc les tient ensemble.
// ============================================================
import { dwKey } from "../modules/durchfuehrung/logic.js"; // n°345 : le fabricant officiel, pas un littéral
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { emptyBlock, allEinsaetze, setDurchfuehrung, setBestaetigungsTor } from "../lib/woche.js";
import { dayDate } from "../lib/dates.js";
import { normSd, statusWirkung } from "../lib/lohn.js";
import { berechneLohnMonat, lohnEinsatz } from "../modules/lohn/logic.js";
import { lohnZeilenAus, lohnSimulation, lohnAnomalien, lohnBlocker } from "../modules/lohn/pruefassistent.js";
import { abzugStand, abzugFaelligkeit, antragFehler } from "../modules/antraege/logic.js";
import { korrekturPruefen } from "../modules/durchfuehrung/abschluss.js";

const TAG = "03.08-09.08";
const MONTAG = new Date("2026-08-03T00:00:00.000Z").toISOString();
const MONAT = "2026-08";
const MA = { id: "ma-anna", name: "Anna Muster" };

const sd = normSd({
  mitarbeiter: [{ id: MA.id, name: MA.name, vertrag: "vollzeit_168" }],
  loehne: { [MA.id]: { "150 SA": 20 } },
  pausenregel: [{ h: 5, min: 30 }, { h: 9, min: 45 }],
});

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setDurchfuehrung({}); setBestaetigungsTor(null);
});

/** Une semaine à un seul jour, horaire libre. */
function woche({ von = "07:00", bis = "15:00", status = "" } = {}) {
  const b = emptyBlock();
  b.titles[0] = "Speyer Bf";
  b.days[0] = { ...b.days[0], uhrzeit: `${von}-${bis}`, kunde: "DB Netz", anr: "A-1", status };
  b.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
    funktion: d === 0 ? "150 SA" : "", gemeldet: d === 0 ? MA.name : "", abgerechnet: "", auto: "" })) }];
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}
const eins = (w) => allEinsaetze({ weeks: [w] }).map((e) => ({ ...e, date: dayDate(w.monday, e.tag) }));
const tousConfirmes = (E) => new Map(E.map((e) => [e.id, { st: "bestaetigt" }]));

// ============================================================
//  S-101 / S-102 / S-103 — LES TROIS CONDITIONS, ENSEMBLE
// ============================================================
describe("S-101 → S-103 · confirmée ET réalisée, sinon rien", () => {
  it("① confirmée et réalisée : 7,5 h × 20 € = 150 €", () => {
    const E = eins(woche());
    const r = berechneLohnMonat({ einsaetze: E, sd, konfig: {}, monat: MONAT,
      statusMap: tousConfirmes(E) });
    expect(r.rows).toHaveLength(1);
    expect(r.rows[0].netMin).toBe(450);
    expect(r.rows[0].brutto).toBe(150);
  });

  it("② non confirmée : elle ne compte pas — et le total tombe à zéro", () => {
    const E = eins(woche());
    const r = berechneLohnMonat({ einsaetze: E, sd, konfig: {}, monat: MONAT,
      statusMap: new Map() });
    expect(r.rows, "personne n'apparaît sur la liste de paie").toHaveLength(0);
    expect(r.summe.brutto).toBe(0);
  });

  it("③ confirmée mais NON réalisée : elle ne compte pas non plus", () => {
    setDurchfuehrung({ [dwKey(TAG, MA.name)]: { schichten: { "b0:t0:p0": { st: "nicht_durchgefuehrt" } } } });
    const E = eins(woche());
    const r = berechneLohnMonat({ einsaetze: E, sd, konfig: {}, monat: MONAT,
      statusMap: tousConfirmes(E) });
    expect(r.rows, "le constat de l'Einsatzleitung coupe la paie").toHaveLength(0);
  });

  it("④ les deux règles sont INDÉPENDANTES — il faut les deux", () => {
    // Réalisée mais jamais confirmée : toujours rien.
    setDurchfuehrung({ [dwKey(TAG, MA.name)]: { schichten: { "b0:t0:p0": { st: "durchgefuehrt" } } } });
    const E = eins(woche());
    expect(berechneLohnMonat({ einsaetze: E, sd, konfig: {}, monat: MONAT,
      statusMap: new Map() }).rows).toHaveLength(0);
  });
});

// ============================================================
//  S-105 — LA MAJORATION DE NUIT NE DÉBORDE PAS DE SA FENÊTRE
// ============================================================
describe("S-105 · la nuit se paie à la minute, pas à la Schicht", () => {
  it("① 20:00–02:00 : six heures faites, QUATRE de nuit (22:00–06:00)", () => {
    const E = eins(woche({ von: "20:00", bis: "02:00" }));
    const L = lohnEinsatz(sd, {}, E[0], null);
    const nz = (L.zuschlaege.list || []).find((z) => /Nacht/i.test(z.name));
    expect(nz, "la majoration existe").toBeTruthy();
    // 6 h brutes − 30 min de pause = 5,5 h nettes. La fenêtre de nuit couvre
    // 4 h des 6 h brutes → 4/6 du temps net = 3,666 h majorées.
    expect(Math.round(nz.h * 100) / 100,
      "les heures 20:00–22:00 ne sont PAS de la nuit").toBe(3.67);
    expect(nz.h, "…et surtout pas les 5,5 h de la Schicht entière").toBeLessThan(L.netMin / 60);
  });

  it("② une Schicht de plein jour ne déclenche aucune majoration de nuit", () => {
    const E = eins(woche({ von: "07:00", bis: "15:00" }));
    const L = lohnEinsatz(sd, {}, E[0], null);
    expect((L.zuschlaege.list || []).find((z) => /Nacht/i.test(z.name))).toBeFalsy();
  });

  it("③ une nuit complète 22:00–06:00 majore TOUT le temps net", () => {
    const E = eins(woche({ von: "22:00", bis: "06:00" }));
    const L = lohnEinsatz(sd, {}, E[0], null);
    const nz = (L.zuschlaege.list || []).find((z) => /Nacht/i.test(z.name));
    expect(Math.round(nz.h * 100) / 100).toBe(Math.round((L.netMin / 60) * 100) / 100);
  });
});

// ============================================================
//  S-107 — LIGNE PAR LIGNE, PUIS LE TOTAL
// ============================================================
describe("S-107 · le détail et la somme disent la même chose", () => {
  it("① la somme du mois est exactement la somme de ses lignes", () => {
    const w = woche();
    // deux jours : lundi jour, mardi nuit
    w.blocks[0].days[1] = { ...w.blocks[0].days[1], uhrzeit: "22:00-06:00", kunde: "DB Netz", anr: "A-1" };
    w.blocks[0].pers[0].perDay[1] = { funktion: "150 SA", gemeldet: MA.name, abgerechnet: "", auto: "" };
    const E = eins(w);
    const r = berechneLohnMonat({ einsaetze: E, sd, konfig: {}, monat: MONAT,
      statusMap: tousConfirmes(E) });
    const ligne = r.rows[0];
    expect(ligne.count, "deux Schichten").toBe(2);
    const sommeLignes = ligne.rows.reduce((s, x) => s + x.L.brutto, 0);
    expect(Math.round(sommeLignes * 100) / 100,
      "le total ne peut pas diverger de son propre détail")
      .toBe(Math.round(ligne.brutto * 100) / 100);
    expect(Math.round(r.summe.brutto * 100) / 100).toBe(Math.round(ligne.brutto * 100) / 100);
  });

  it("② chaque ligne porte sa date — sans elle, rien n'est vérifiable", () => {
    const E = eins(woche());
    const r = berechneLohnMonat({ einsaetze: E, sd, konfig: {}, monat: MONAT,
      statusMap: tousConfirmes(E) });
    const z = lohnZeilenAus({ res: r, sd });
    expect(z[0].schichten[0].datum, "date LOCALE, pas décalée par le fuseau").toBe("2026-08-03");
  });
});

// ============================================================
//  S-108 — LE VORSCHUSS : LE FLUX, LA DÉCISION, L'EFFET SUR LA PAIE
// ============================================================
describe("S-108 · l'avance se demande, se décide, et se retient", () => {
  it("① une demande sans montant est refusée", () => {
    expect(antragFehler({ typ: "vorschuss" })).toBe("Betrag angeben");
    expect(antragFehler({ typ: "vorschuss", betrag: -50 })).toBe("Betrag angeben");
    expect(antragFehler({ typ: "vorschuss", betrag: 300 })).toBeNull();
  });

  it("② accordée, elle tombe sur la paie du 15 — et la règle du 15 est nette", () => {
    expect(abzugFaelligkeit("2026-08-03"), "avant le 15 : ce mois-ci").toBe("2026-08-15");
    expect(abzugFaelligkeit("2026-08-20"), "après le 15 : le mois suivant").toBe("2026-09-15");
    expect(abzugFaelligkeit("2026-12-20"), "…et l'année tourne").toBe("2027-01-15");
  });

  it("③ une coupe PARTIELLE ne se déclare pas soldée — le reste se lit", () => {
    const a = { typ: "vorschuss", betrag: 300, status: "abgezogen",
      abzuege: [{ betrag: 100 }] };
    const s = abzugStand(a);
    expect(s.bereits).toBe(100);
    expect(s.rest, "il reste 200 € chez le Mitarbeiter").toBe(200);
    expect(s.teilweise).toBe(true);
  });

  it("④ en retard, elle le dit", () => {
    const a = { typ: "vorschuss", betrag: 300, status: "genehmigt",
      entschiedenAm: "2026-07-01" };
    expect(abzugStand(a, new Date("2026-08-10")).stufe).toBe("ueberfaellig");
    expect(abzugStand(a, new Date("2026-07-10")).stufe).toBe("offen");
  });

  it("⑤ l'effet sur la paie : le net versé est le brut MOINS l'avance", () => {
    const E = eins(woche());
    const r = berechneLohnMonat({ einsaetze: E, sd, konfig: {}, monat: MONAT,
      statusMap: tousConfirmes(E) });
    const sim = lohnSimulation({ zeilen: lohnZeilenAus({ res: r, sd,
      vorschuesse: [{ mitarbeiterId: MA.id, name: MA.name, betrag: 50 }] }) });
    expect(sim.brutto).toBe(150);
    expect(sim.vorschuesse).toBe(50);
    expect(sim.auszahlung, "150 − 50 : c'est ce que la banque envoie").toBe(100);
  });
});

// ============================================================
//  S-109 / S-110 — CORRIGER APRÈS COUP, ET APRÈS LA CLÔTURE
// ============================================================
describe("S-109 / S-110 · une correction se nomme et se motive", () => {
  const base = { rolle: "einsatzleiter", schichtDatum: "2026-08-05" };

  it("① mois OUVERT : la correction est ordinaire, mais le motif reste dû", () => {
    const ok = korrekturPruefen({ ...base, grund: "Mitarbeiter war doch da",
      monatsabschlussBis: "" });
    expect(ok.erlaubt).toBe(true);
    expect(ok.art).toBe("normal");

    const sans = korrekturPruefen({ ...base, grund: "", monatsabschlussBis: "" });
    expect(sans.erlaubt, "sans motif, la modification n'est plus explicable").toBe(false);
    expect(sans.fehler.join(" ")).toContain("Grund ist Pflicht");
  });

  it("② mois CLÔTURÉ et ça touche l'argent : c'est un Nachtrag, pas une retouche", () => {
    const r = korrekturPruefen({ ...base, grund: "Stunden falsch erfasst",
      monatsabschlussBis: "2026-08-31", betrifftGeld: true });
    expect(r.art).toBe("nachtrag");
    expect(r.nachMonatsabschluss).toBe(true);
    expect(r.hinweis).toContain("nicht still korrigieren");
    expect(r.wirktAuf, "et l'écran annonce AVANT ce qui va bouger")
      .toEqual(["Lohn", "Statistik", "Verlauf"]);
  });

  it("③ mois clôturé SANS effet sur l'argent : correction tardive, tracée", () => {
    const r = korrekturPruefen({ ...base, grund: "Tippfehler im Namen",
      monatsabschlussBis: "2026-08-31", betrifftGeld: false });
    expect(r.art).toBe("spaet");
    expect(r.wirktAuf, "le Lohn n'est pas touché").toEqual(["Statistik", "Verlauf"]);
  });

  it("④ tous les profils ne corrigent pas un mois clos", () => {
    const r = korrekturPruefen({ ...base, rolle: "material", grund: "x",
      monatsabschlussBis: "2026-08-31" });
    expect(r.erlaubt).toBe(false);
    expect(r.fehler.join(" ")).toContain("darf eine abgeschlossene Schicht nicht ändern");
  });

  it("⑤ le recalcul est RÉEL : le même mois change de montant après le constat", () => {
    const E = eins(woche());
    const avant = berechneLohnMonat({ einsaetze: E, sd, konfig: {}, monat: MONAT,
      statusMap: tousConfirmes(E) });
    expect(avant.summe.brutto).toBe(150);

    setDurchfuehrung({ [dwKey(TAG, MA.name)]: { schichten: { "b0:t0:p0": { st: "nicht_durchgefuehrt" } } } });
    const E2 = eins(woche());
    const apres = berechneLohnMonat({ einsaetze: E2, sd, konfig: {}, monat: MONAT,
      statusMap: tousConfirmes(E2) });
    expect(apres.summe.brutto, "le constat retire les 150 €").toBe(0);
  });
});

// ============================================================
//  LA RÈGLE ① DU PRÜFASSISTENT — DORMANTE DEPUIS SA NAISSANCE, RÉVEILLÉE.
//
//  Repérée le 09.08 en préparant S-071 : la règle « des heures SANS constat de
//  Durchführung » porte la sévérité `hoch` — donc elle BLOQUE la clôture du
//  mois. Mais elle testait `durchgefuehrt === false`, un champ que
//  `lohnZeilenAus` ne construisait NULLE PART. Elle valait toujours
//  `undefined` : la règle ne pouvait pas se déclencher.
//
//  Conséquence réelle : la Lohnbuchhaltung pouvait clore un mois plein
//  d'heures que l'Einsatzleitung n'avait jamais constatées — et le garde-fou
//  prévu pour l'en empêcher n'avait jamais parlé.
//
//  Elle ne change AUCUN euro : elle retient une clôture, elle ne paie pas de
//  travers. C'est le sens du réveil.
// ============================================================
describe("Fonction dormante · la règle ① se déclenche enfin", () => {
  const zeilesDe = (statutConstat) => {
    if (statutConstat) setDurchfuehrung({ [dwKey(TAG, MA.name)]: {
      schichten: { "b0:t0:p0": { st: statutConstat } } } });
    const E = eins(woche());
    const r = berechneLohnMonat({ einsaetze: E, sd, konfig: {}, monat: MONAT,
      statusMap: tousConfirmes(E) });
    return lohnZeilenAus({ res: r, sd });
  };

  it("① le champ existe enfin — il valait `undefined` pour toujours", () => {
    const z = zeilesDe(null);
    expect(z[0].schichten[0].durchgefuehrt,
      "aucun constat posé : pas de Nachweis positif").toBe(false);
  });

  it("② constatée effectuée : le champ dit vrai, et la règle se tait", () => {
    const z = zeilesDe("durchgefuehrt");
    expect(z[0].schichten[0].durchgefuehrt).toBe(true);
    const a = lohnAnomalien(z);
    expect(a.find((x) => x.typ === "stunden_ohne_durchfuehrung"),
      "une Schicht constatée ne doit rien signaler").toBeFalsy();
  });

  it("③ des heures payées SANS constat : la règle parle, et elle est grave", () => {
    const z = zeilesDe(null);
    const a = lohnAnomalien(z);
    const alerte = a.find((x) => x.typ === "stunden_ohne_durchfuehrung");
    expect(alerte, "AVANT : elle ne se déclenchait jamais").toBeTruthy();
    expect(alerte.schwere, "assez grave pour retenir la clôture").toBe("hoch");
    expect(alerte.text).toContain("ohne Durchführungs-Nachweis");
  });

  it("④ …et elle BLOQUE la clôture du mois — c'est tout ce qu'elle fait", () => {
    const z = zeilesDe(null);
    const E = eins(woche());
    const r = berechneLohnMonat({ einsaetze: E, sd, konfig: {}, monat: MONAT,
      statusMap: tousConfirmes(E) });
    const b = lohnBlocker(r, lohnAnomalien(z));
    expect(b.anomalienHoch, "un mois non constaté ne se ferme pas").toBeGreaterThan(0);
    expect(b.namen).toContain(MA.name);
  });

  it("⑤ elle ne change AUCUN euro — fail-safe, jamais un paiement de travers", () => {
    const E = eins(woche());
    const r = berechneLohnMonat({ einsaetze: E, sd, konfig: {}, monat: MONAT,
      statusMap: tousConfirmes(E) });
    expect(r.summe.brutto, "les 150 € restent exactement les 150 €").toBe(150);
  });
});

// ============================================================
//  DÉFAUT n°47 — UNE JOURNÉE ANNULÉE N'A RIEN À LIBÉRER.
//
//  Question de le propriétaire (10.08) : « est-ce qu'un Schicht storniert ou gelöscht
//  est complètement weg de toute l'app ? »
//
//  Le balayage a montré que oui presque partout — Wochenbilanz,
//  Wochen-Übersicht, heures des Mitarbeiter, Durchführung, Leistungsnachweise :
//  la Schicht STORNIERT `FINALTEST-BAU-007` n'y figure nulle part. Le
//  Kraftstoff la garde mais la SIGNALE (« Schicht storniert. Die Anfrage ist
//  gegenstandslos geworden »), ce qui est la règle du §S-078.
//
//  UNE exception : la liste `LOHN-FREIGABE (LO)` — « Kernaufgabe der
//  Lohnbuchhaltung » — proposait « Mi 12.08.26 · FINALTEST-BAU-007 ·
//  LO setzen ✓ ». Elle ne filtrait que sur le MOIS et la coche, jamais sur le
//  statut. Zéro heure, zéro euro, et pourtant un geste offert — qui aurait
//  marqué « paie libérée » un jour qui n'a jamais eu lieu.
// ============================================================
describe("n°47 · ce qui n'a pas eu lieu ne se libère pas", () => {
  // La règle appliquée par l'écran : `statusWirkung(status).lohn`.
  const entreDansLaListe = (status) => statusWirkung(status).lohn;

  it("① le Storniert n'entre pas dans la libération de paie", () => {
    expect(entreDansLaListe("Storniert")).toBe(false);
  });

  it("② l'Ausfall NON payé non plus — il ne coûte rien", () => {
    expect(entreDansLaListe("Ausfallschicht unbezahlt")).toBe(false);
  });

  it("③ un Ausfall dont la décision est OUVERTE attend, il ne se libère pas", () => {
    expect(entreDansLaListe("Ausfallschicht")).toBe(false);
  });

  it("④ mais l'Ausfall PAYÉ y reste — lui se paie, donc il se libère", () => {
    expect(entreDansLaListe("Ausfallschicht bezahlt"),
      "le retirer aurait été le défaut inverse : une paie due, jamais libérée").toBe(true);
  });

  it("⑤ une Schicht normale y reste, évidemment", () => {
    expect(entreDansLaListe("")).toBe(true);
    expect(entreDansLaListe("Erfolgreich")).toBe(true);
  });
});
