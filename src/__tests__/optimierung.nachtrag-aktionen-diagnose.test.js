// ============================================================
//  §9.3 NACHTRAG · §11 INFORMATIONS EN ACTIONS · §13.2 DIAGNOSE
//  Konzept Optimierung 08.08.
//
//  Trois modules, une même discipline : ne jamais transformer une
//  absence de donnée en affirmation, et ne jamais laisser une machine
//  trancher ce qui appartient à quelqu'un.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  nachtragErkennen, nachtragUebergangFehler, nachtragErloesCt,
  nachtragUebersicht, NACHTRAG_WORT,
} from "../modules/projekte/nachtrag.js";
import {
  meldungenGruppieren, meldungPrioritaet, meldungenAufraeumen,
  aufgabeBereit, aufgabePrioritaet, auslastung, naechsteAktion,
} from "../lib/aktionen.js";
import { diagnose, reparaturPlan } from "../lib/diagnose.js";

// ─────────────────────────── §9.3 ───────────────────────────
describe("§9.3 — repérer ce qui a été fait au-delà du convenu", () => {
  const SAETZE = { stundeCt: 4500, personTagCt: 36000, fahrzeugTagCt: 8000,
    unterkunftNachtCt: 4500 };

  it("le plan tenu ne produit aucun Nachtrag", () => {
    const n = nachtragErkennen({ plan: { stunden: 80, personen: 4 },
      ist: { stunden: 80, personen: 4 } });
    expect(n.funde).toEqual([]);
    expect(n.text).toBe("kein Nachtrag erkennbar");
  });
  it("un écart d'heures sous 5 % est du bruit, pas un Nachtrag", () => {
    expect(nachtragErkennen({ plan: { stunden: 100 }, ist: { stunden: 103 } }).funde).toEqual([]);
  });
  it("les heures supplémentaires, chiffrées", () => {
    const n = nachtragErkennen({ plan: { stunden: 80 }, ist: { stunden: 100 }, saetze: SAETZE });
    expect(n.funde[0].art).toBe("mehrstunden");
    expect(n.funde[0].menge).toBe("20 h");
    expect(n.funde[0].betragCt).toBe(90000);
    expect(n.funde[0].sicherheit).toBe("gemessen");
  });
  it("les huit détections du concept existent", () => {
    const n = nachtragErkennen({
      plan: { stunden: 80, personen: 4, bisDatum: "2026-08-10", fahrzeuge: 1,
        unterkunftPlaetze: 4, leistungen: ["Sicherungsposten"] },
      ist: { stunden: 100, personen: 6, bisDatum: "2026-08-13", fahrzeuge: 2,
        unterkunftPlaetze: 6, leistungen: ["Sicherungsposten", "Kabelverlegung"],
        material: [{ name: "Spezialkran", sonder: true, kostenCt: 120000 }],
        kundenaenderungen: [{ text: "Sperrpause verschoben", von: "Bauleiter Müller" }] },
      saetze: SAETZE });
    expect(new Set(n.funde.map((f) => f.art))).toEqual(new Set([
      "mehrstunden", "mehr_personal", "verlaengerung", "kundenaenderung",
      "sondermaterial", "zusatzfahrzeug", "zusatzunterkunft", "nicht_geplante_leistung"]));
    expect(NACHTRAG_WORT.sondermaterial).toBe("Sondermaterial");
  });
  it("le plus cher d'abord, et ce qui n'a pas de montant est listé à part", () => {
    const n = nachtragErkennen({
      plan: { stunden: 80, leistungen: ["A"] },
      ist: { stunden: 100, leistungen: ["A", "B"],
        kundenaenderungen: [{ text: "Umbau" }] }, saetze: SAETZE });
    expect(n.funde[0].art).toBe("mehrstunden");
    expect(n.ohneBetrag).toContain("Kundenänderung");
    expect(n.ohneBetrag).toContain("nicht geplante Leistung");
  });
  it("sans plan, aucun soupçon", () => {
    expect(nachtragErkennen({ plan: {}, ist: { stunden: 500, personen: 20 } }).funde).toEqual([]);
  });
  it("en dessous du seuil, le suivi coûterait plus que le gain", () => {
    const n = nachtragErkennen({ plan: { stunden: 100 }, ist: { stunden: 110 },
      saetze: { stundeCt: 400 } });
    expect(n.summeCt).toBe(4000);
    expect(n.lohntSich).toBe(false);
  });

  // Le vocabulaire de statut est celui du module Projekte — le concept
  // n'en réclamait pas un second, il réclamait l'étape « Prüfung ».
  it("le circuit ne saute pas d'étape", () => {
    expect(nachtragUebergangFehler("erfasst", "pruefung")).toBe(null);
    expect(nachtragUebergangFehler("erfasst", "eingereicht"),
      "on ne soumet pas au client ce que personne n'a relu").toMatch(/nicht vorgesehen/);
    expect(nachtragUebergangFehler("eingereicht", "genehmigt", { istGf: true })).toBe(null);
    expect(nachtragUebergangFehler("eingereicht", "genehmigt")).toMatch(/Geschäftsführung/);
    expect(nachtragUebergangFehler("genehmigt", "erfasst")).toMatch(/nicht vorgesehen/);
    expect(nachtragUebergangFehler("genehmigt", "abgerechnet"),
      "on facture ce qui a été accepté").toBe(null);
    expect(nachtragUebergangFehler("abgelehnt", "pruefung"),
      "un refus se retravaille, il ne s'efface pas").toBe(null);
  });
  it("L'ERLÖS N'EXISTE QUE SI C'EST GENEHMIGT", () => {
    expect(nachtragErloesCt({ status: "eingereicht", betragCt: 500000 }),
      "espérer n'est pas encaisser").toBe(0);
    expect(nachtragErloesCt({ status: "erfasst", betragCt: 500000 })).toBe(0);
    expect(nachtragErloesCt({ status: "genehmigt", betragCt: 500000 })).toBe(500000);
    expect(nachtragErloesCt({ status: "abgerechnet", betragCt: 500000 }),
      "facturé = accepté puis encaissé").toBe(500000);
    expect(nachtragErloesCt({ status: "abgelehnt", betragCt: 500000 })).toBe(0);
  });
  it("la vue d'ensemble sépare l'acquis de ce qui dort", () => {
    const u = nachtragUebersicht([
      { id: "a", status: "genehmigt", betragCt: 300000 },
      { id: "b", status: "eingereicht", betragCt: 200000 },
      { id: "c", status: "erfasst", betragCt: 100000, updatedAt: "2026-07-01" },
      { id: "d", status: "abgelehnt", betragCt: 900000 },
    ], { heute: "2026-08-08" });
    expect(u.genehmigtCt).toBe(300000);
    expect(u.offenCt, "le refusé ne compte nulle part").toBe(300000);
    expect(u.liegenGeblieben[0].id, "erfasst depuis 38 jours").toBe("c");
    expect(u.text).toContain("3.000,00 € genehmigt");
  });
});

// ─────────────────────────── §11.1 ───────────────────────────
describe("§11.1 — dix cloches deviennent une phrase", () => {
  const belege = (n) => Array.from({ length: n }, (_, i) => ({
    id: "b" + i, typ: "Tankbeleg fehlt", baustelle: ["Speyer", "Worms", "Mainz", "Kaiserslautern"][i % 4],
    betragCt: 5000 }));

  it("« 10× Tankbeleg fehlt — 4 Baustellen, 500 € »", () => {
    const g = meldungenGruppieren(belege(10));
    expect(g).toHaveLength(1);
    expect(g[0].anzahl).toBe(10);
    expect(g[0].titel).toContain("10×");
    expect(g[0].titel).toContain("4 Baustelle(n)");
    expect(g[0].titel).toContain("500,00 €");
  });
  it("une seule occurrence garde son propre titre", () => {
    const g = meldungenGruppieren([{ id: "x", typ: "Tankbeleg fehlt", titel: "Beleg Speyer Bf fehlt" }]);
    expect(g[0].titel).toBe("Beleg Speyer Bf fehlt");
  });
  it("le groupe le plus urgent en tête", () => {
    const g = meldungenGruppieren([
      { id: "1", typ: "Alt", createdAt: "2026-08-01" },
      { id: "2", typ: "Schicht", schichtInStunden: 3, blockiert: true }],
    );
    expect(g[0].typ).toBe("Schicht");
  });

  it("la priorité s'explique, critère par critère", () => {
    const p = meldungPrioritaet({ betragCt: 120000, schichtInStunden: 6, blockiert: true,
      faelligAm: "2026-08-05", createdAt: "2026-07-20" }, { heute: "2026-08-08" });
    expect(p.stufe).toBe("kritisch");
    expect(p.gruende.join(" ")).toContain("1.200,00 €");
    expect(p.gruende.join(" ")).toContain("Schicht in 6 h");
    expect(p.gruende.join(" ")).toContain("blockiert");
    expect(p.gruende.join(" ")).toContain("überfällig");
    expect(p.gruende.join(" ")).toContain("Tage alt");
  });
  it("le montant pèse sans écraser le reste", () => {
    const enorme = meldungPrioritaet({ betragCt: 100000000 });
    expect(enorme.punkte, "plafonné : un gros chiffre n'achète pas la priorité").toBeLessThanOrEqual(30);
    expect(enorme.stufe).not.toBe("kritisch");
  });
  it("rien d'urgent se dit aussi", () => {
    expect(meldungPrioritaet({}).stufe).toBe("niedrig");
    expect(meldungPrioritaet({}).text).toBe("nichts Dringendes");
  });

  it("LA NOTIFICATION DISPARAÎT QUAND LE PROBLÈME EST RÉSOLU — pas quand elle est lue", () => {
    const meldungen = [
      { id: "1", typ: "Tankbeleg", refId: "t1" },
      { id: "2", typ: "Tankbeleg", refId: "t2" },
      { id: "3", typ: "LN", refId: "l1" }];
    const { bleiben, erledigt } = meldungenAufraeumen(meldungen, ["tankbeleg:t1", "ln:l1"]);
    expect(bleiben.map((m) => m.id)).toEqual(["1", "3"]);
    expect(erledigt.map((m) => m.id)).toEqual(["2"]);
  });
  it("sans référence, on ne ferme rien à la légère", () => {
    expect(meldungenAufraeumen([{ id: "1", typ: "frei" }], []).bleiben).toHaveLength(1);
  });
});

// ─────────────────────────── §11.2 ───────────────────────────
describe("§11.2 — Todo : dépendances, priorité, charge", () => {
  it("« Rechnung erstellen » attend le LN et l'A-Nummer", () => {
    const a = aufgabeBereit({ abhaengigkeiten: [
      { text: "LN akzeptiert", erfuellt: true },
      { text: "A-Nummer vorhanden", erfuellt: false }] });
    expect(a.bereit).toBe(false);
    expect(a.wartetAuf).toEqual(["A-Nummer vorhanden"]);
    expect(a.text).toContain("wartet auf");
  });
  it("une tâche qui ATTEND n'est pas en retard — elle perd sa priorité", () => {
    const p = aufgabePrioritaet({ titel: "Rechnung", betragCt: 900000,
      deadline: "2026-07-01", blockiertSchicht: true,
      abhaengigkeiten: [{ text: "LN akzeptiert", erfuellt: false }] }, { heute: "2026-08-08" });
    expect(p.punkte, "ce n'est pas à elle de porter l'urgence").toBe(0);
    expect(p.stufe).toBe("niedrig");
    expect(p.text).toContain("wartet auf");
  });
  it("la même tâche, une fois débloquée, remonte en tête", () => {
    const p = aufgabePrioritaet({ titel: "Rechnung", betragCt: 900000,
      deadline: "2026-07-01", blockiertSchicht: true,
      abhaengigkeiten: [{ text: "LN akzeptiert", erfuellt: true }] }, { heute: "2026-08-08" });
    expect(p.bereit).toBe(true);
    expect(p.stufe).toBe("kritisch");
  });
  it("ce qu'une tâche bloque en aval compte", () => {
    const p = aufgabePrioritaet({ titel: "A-Nummer eintragen", blockiertAufgaben: 3 });
    expect(p.gruende.join(" ")).toContain("blockiert 3 weitere");
  });

  it("la charge : « 6 tâches, 3 urgentes, 3 bloquent une Schicht »", () => {
    const aufgaben = [
      ...Array.from({ length: 5 }, (_, i) => ({ id: "u" + i, besitzer: "Anna",
        blockiertSchicht: i < 3, schichtInStunden: 4 })),
      { id: "w", besitzer: "Anna", abhaengigkeiten: [{ text: "LN", erfuellt: false }] },
      { id: "b1", besitzer: "Bernd" }];
    const l = auslastung(aufgaben);
    expect(l[0].besitzer, "celui qui bloque des Schichten d'abord").toBe("Anna");
    expect(l[0].gesamt).toBe(6);
    expect(l[0].dringend,
      "les 5 sont à 4 h du départ, mais seules 3 bloquent vraiment quelque chose — "
      + "être proche ne suffit pas à être urgent, sinon tout est urgent").toBe(3);
    expect(l[0].blockierenSchicht).toBe(3);
    expect(l[0].wartend).toBe(1);
    expect(l[0].text).toContain("3 blockieren eine Schicht");
  });

  it("la prochaine chose à faire : UNE, celle qui change le plus", () => {
    const n = naechsteAktion(
      [{ id: "m", typ: "Tankbeleg fehlt", betragCt: 5000 }],
      [{ id: "a", titel: "LN prüfen", betragCt: 900000, blockiertSchicht: true,
        schichtInStunden: 5 }], { heute: "2026-08-08" });
    expect(n.art).toBe("aufgabe");
    expect(n.titel).toBe("LN prüfen");
    expect(n.text).toContain("—");
  });
  it("rien d'urgent : on ne fabrique pas une action", () => {
    expect(naechsteAktion([], [])).toBe(null);
  });
  it("une tâche bloquée n'est jamais « la prochaine chose à faire »", () => {
    const n = naechsteAktion([], [{ id: "a", titel: "Rechnung", betragCt: 900000,
      abhaengigkeiten: [{ text: "LN", erfuellt: false }] }]);
    expect(n).toBe(null);
  });
});

// ─────────────────────────── §13.2 ───────────────────────────
describe("§13.2 — les auto-contrôles, et la ligne technique/métier", () => {
  it("une base saine se dit saine", () => {
    // 24.09.2026 — `gueltigeZiele` entre dans le montage, et ce n'est pas une
    //  rustine. ⑤ exige désormais SES DEUX entrées : sans la liste des
    //  adresses valides, il ne pouvait comparer à rien et rendait pourtant un
    //  vert qui n'avait mesuré que la chaîne vide. « Une base saine » est une
    //  base dont TOUT est lisible ; ce montage disait le contraire en taisant
    //  l'une des deux sources.
    // 24.09.2026 (suite) — ⑫ entre dans le montage : « une base saine » est
    //  une base dont TOUT est lisible, y compris l'état de la marque de
    //  divergence. `offen: false` est une MESURE (la maison ne diverge pas),
    //  là où l'absence du champ dirait « je n'ai pas pu regarder ».
    const d = diagnose({ referenzen: [], kosten: [], meldungen: [], gueltigeZiele: [],
      schichten: [], aktionen: [], demoSpuren: [], syncFehler: [], schluesselListe: [],
      legacySchluessel: [], rollen: [], divergenz: { offen: false } });
    expect(d.sauber).toBe(true);
    expect(d.text).toBe("alles sauber");
  });
  it("CE QUI N'A PAS PU ÊTRE CONTRÔLÉ SE DIT — il ne passe pas pour vert", () => {
    const d = diagnose({ kosten: [] });
    expect(d.sauber).toBe(true);
    expect(d.nichtGeprueft.length).toBeGreaterThan(5);
    expect(d.text).toContain("konnten nicht laufen");
  });

  it("références orphelines : technique, réparable seul", () => {
    const d = diagnose({ referenzen: [{ von: "schicht:1", feld: "fahrzeugId",
      zielTyp: "fahrzeug", zielId: "weg" }], vorhandeneIds: { fahrzeug: ["da"] } });
    const b = d.befunde.find((x) => x.pruefung === "referenzen");
    expect(b.schwere).toBe("fehler");
    expect(b.reparatur).toBe("technisch");
    expect(d.technischReparierbar).toHaveLength(1);
  });
  it("coûts sans Zuordnung : MÉTIER — personne ne devine à qui c'est", () => {
    const d = diagnose({ kosten: [{ id: "k1", betragCt: 120000, baustelle: "" }] });
    const b = d.befunde.find((x) => x.pruefung === "kosten_ohne_zuordnung");
    expect(b.reparatur).toBe("fachlich");
    expect(b.text).toContain("1.200,00 €");
    expect(d.brauchtEntscheidung).toHaveLength(1);
  });
  it("le même homme à deux endroits à la même heure", () => {
    const d = diagnose({ schichten: [
      { maName: "Anna", datum: "2026-08-12", von: "07:00", bis: "15:00", baustelle: "Speyer" },
      { maName: "Anna", datum: "2026-08-12", von: "13:00", bis: "21:00", baustelle: "Worms" }] });
    const b = d.befunde.find((x) => x.pruefung === "widerspruechliche_schichten");
    expect(b.schwere).toBe("fehler");
    expect(b.betroffen[0]).toContain("Anna");
    expect(b.reparatur, "c'est à l'Einsatzleiter de trancher").toBe("fachlich");
  });
  it("deux Schichten sans horaire ne prouvent aucune contradiction", () => {
    const d = diagnose({ schichten: [
      { maName: "Anna", datum: "2026-08-12", baustelle: "Speyer" },
      { maName: "Anna", datum: "2026-08-12", baustelle: "Worms" }] });
    expect(d.befunde.find((x) => x.pruefung === "widerspruechliche_schichten").schwere)
      .toBe("hinweis");
  });
  it("la saisie deux fois à l'identique est signalée", () => {
    const d = diagnose({ schichten: [
      { maName: "Anna", datum: "2026-08-12", von: "07:00", bis: "15:00", baustelle: "Speyer" },
      { maName: "Anna", datum: "2026-08-12", von: "07:00", bis: "15:00", baustelle: "Speyer" }] });
    expect(d.befunde.find((x) => x.pruefung === "doppelte_schichten").schwere).toBe("warnung");
  });
  it("notifications sans destinataire : technique", () => {
    const d = diagnose({ meldungen: [{ id: "m1", an: "" }, { id: "m2", an: "ma:1" }],
      gueltigeZiele: ["ma:1"] });
    expect(d.befunde.find((x) => x.pruefung === "meldungen_ohne_empfaenger").betroffen)
      .toEqual(["m1"]);
  });
  it("des données Demo en Prod ne se suppriment JAMAIS toutes seules", () => {
    const d = diagnose({ demoSpuren: [{ schluessel: "demo:state:plan" }], istProd: true });
    const b = d.befunde.find((x) => x.pruefung === "demo_in_prod");
    expect(b.schwere).toBe("fehler");
    expect(b.reparatur).toBe("fachlich");
    expect(b.aktion).toContain("nie automatisch löschen");
  });
  it("les mêmes traces hors Prod ne sont pas un problème", () => {
    expect(diagnose({ demoSpuren: [{ schluessel: "demo:x" }], istProd: false })
      .befunde.find((x) => x.pruefung === "demo_in_prod").schwere).toBe("hinweis");
  });
  it("clés hors schéma, legacy, synchro : technique", () => {
    const d = diagnose({ schluesselListe: ["state:plan", "kaputt"], erlaubtePrefixe: ["state:"],
      legacySchluessel: ["alt:conf"], syncFehler: [{ schluessel: "state:x", grund: "409" }] });
    expect(d.technischReparierbar.map((b) => b.pruefung).sort())
      .toEqual(["legacy", "schluessel", "sync"]);
  });
  it("un compte sans rôle, ou avec un rôle de trop : décision humaine", () => {
    const d = diagnose({ rollen: [
      { konto: "a@x", rollen: ["gf"], erlaubteRollen: ["einsatzleiter"] },
      { konto: "b@x", rollen: [] }] });
    const b = d.befunde.find((x) => x.pruefung === "rollen");
    expect(b.reparatur).toBe("fachlich");
    expect(b.betroffen).toHaveLength(2);
  });

  it("le plan de réparation sépare ce qui se lance de ce qui s'autorise", () => {
    const d = diagnose({
      referenzen: [{ von: "s:1", feld: "f", zielTyp: "fahrzeug", zielId: "weg" }],
      vorhandeneIds: { fahrzeug: [] },
      kosten: [{ id: "k1", betragCt: 5000, baustelle: "" }] });
    const p = reparaturPlan(d);
    expect(p.sofort.map((x) => x.pruefung)).toEqual(["referenzen"]);
    expect(p.nurMitFreigabe[0].grund).toContain("Freigabe");
    expect(p.text).toContain("1 technisch reparierbar");
  });
});

// 04.11.2026 · AUD-D17-301 (Business-Audit, lot C) — `euro()` écrit désormais le format
// allemand avec point de milliers (« 1.234,56 € », lib/format.js) : les montants attendus de
// quatre chiffres et plus de ce banc sont réécrits sous cette forme ; la garde (virgule
// décimale, deux décimales, même arrondi) reste entière.
