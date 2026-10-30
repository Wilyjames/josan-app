// ============================================================
//  BLOC 27b — AUDIT GLOBAL, PROFIL P11 : GESCHÄFTSFÜHRUNG / CHEFIN
//  (Wortlaut 83 — 50 scénarios clés : « le geschaffuhrung doit avoir
//   tout les chiffres qui compte dans tout les abteilungs » — le
//   Zahlen-Cockpit (Gewinn, marge, postes), une Kachel par Abteilung
//   avec ses alarmes, les Berichte reçus, le dashboard des Mitarbeiter,
//   les escalades, et les actions de la GF (assigner, überwachen).)
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { koordinationRepository } from "../modules/koordination/repository.js";
import {
  gfKennzahlen, abteilungsKacheln, mitarbeiterDashboard, eskalationen,
  berichteVon, letzteBerichte, ueberwachung, zieleDerPeriode, zielFortschritt,
} from "../modules/koordination/logic.js";

const repo = koordinationRepository;
const NOW = new Date("2026-08-05T10:00:00");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// ============================================================
//  A · LE ZAHLEN-COCKPIT (10)
// ============================================================
describe("A · le Zahlen-Cockpit — tous les chiffres qui comptent", () => {
  it("A1 · Gewinn = Erlöse − (Lohn + Kraftstoff + Kfz + Verwaltung), marge en %", () => {
    const k = gfKennzahlen({ erloese: 20000, lohn: 8000, kraftstoff: 2000, kfzKosten: 1000, verwaltungKosten: 1000 });
    expect(k.kostenGesamt).toBe(12000);
    expect(k.gewinn).toBe(8000);
    expect(k.marge).toBe(40);
  });
  it("A2 · seuls les postes RÉELS s'affichent (les zéros ne polluent pas)", () => {
    const k = gfKennzahlen({ erloese: 10000, lohn: 4000, kraftstoff: 0, kfzKosten: 0, verwaltungKosten: 500 });
    expect(k.posten.map((p) => p.key)).toEqual(["lohn", "verwaltung"]);
  });
  it("A3 · sans recette : pas de marge inventée", () => {
    expect(gfKennzahlen({ erloese: 0, lohn: 100 }).marge).toBeNull();
  });
  it("A4 · sans coûts : le Gewinn EST la recette", () => {
    const k = gfKennzahlen({ erloese: 5000 });
    expect(k.gewinn).toBe(5000);
    expect(k.posten).toHaveLength(0);
  });
  it("A5 · une entreprise dans le minus se VOIT (gewinn négatif, jamais maquillé)", () => {
    expect(gfKennzahlen({ erloese: 1000, lohn: 5000 }).gewinn).toBe(-4000);
  });
  it("A6 · une Kachel par Abteilung — les huit services, toujours dans le même ordre", () => {
    const K = abteilungsKacheln({});
    expect(K.map((k) => k.rolle)).toEqual(
      ["einsatzleiter", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "lnb", "material", "statistiker"]);
  });
  it("A7 · Einsatzleitung : des Schichten non bestätigt → la Kachel passe au ROUGE", () => {
    const K = abteilungsKacheln({ einsatz: { schichten: 12, unbestaetigt: 2 } });
    expect(K.find((k) => k.rolle === "einsatzleiter").farbe).toBe("rot");
    expect(abteilungsKacheln({ einsatz: { schichten: 12, unbestaetigt: 0 } })
      .find((k) => k.rolle === "einsatzleiter").farbe).toBe("gruen");
  });
  it("A8 · Kraftstoff : Anfragen ouvertes OU Belege manquants → rouge", () => {
    expect(abteilungsKacheln({ kraftstoff: { betrag: 900, offen: 3 } })
      .find((k) => k.rolle === "kraftstoff").farbe).toBe("rot");
    expect(abteilungsKacheln({ kraftstoff: { betrag: 900, belegeFehlen: 1 } })
      .find((k) => k.rolle === "kraftstoff").farbe).toBe("rot");
  });
  it("A9 · Fuhrpark : TÜV fällig → rouge ; Verwaltung : nicht planbar → rouge", () => {
    expect(abteilungsKacheln({ fuhrpark: { kfzKosten: 500, tuevFaellig: 1 } })
      .find((k) => k.rolle === "fuhrpark").farbe).toBe("rot");
    expect(abteilungsKacheln({ verwaltung: { kosten: 100, nichtPlanbar: 2 } })
      .find((k) => k.rolle === "verwaltung").farbe).toBe("rot");
  });
  it("A10 · Statistiker : un Gewinn négatif rougit sa Kachel", () => {
    expect(abteilungsKacheln({ statistiker: { gewinn: -500, plus: 1, minus: 2 } })
      .find((k) => k.rolle === "statistiker").farbe).toBe("rot");
    expect(abteilungsKacheln({ statistiker: { gewinn: 500 } })
      .find((k) => k.rolle === "statistiker").farbe).toBe("gruen");
  });
});

// ============================================================
//  B · LES BERICHTE DES ABTEILUNGEN (8)
// ============================================================
describe("B · les Berichte — chaque Abteilung rapporte, la GF lit", () => {
  it("B1 · chaque Abteilung envoie — la GF voit le DERNIER de chacune", async () => {
    await repo.berichtSpeichern({ abteilung: "kraftstoff", titel: "Alt", datum: "2026-08-01" });
    await repo.berichtSpeichern({ abteilung: "kraftstoff", titel: "Neu", datum: "2026-08-04" });
    await repo.berichtSpeichern({ abteilung: "lohn", titel: "L1", datum: "2026-08-03" });
    const map = letzteBerichte((await repo.uebersicht()).berichte);
    expect(map.get("kraftstoff").titel).toBe("Neu");
    expect(map.get("lohn").titel).toBe("L1");
  });
  it("B2 · un Bericht porte ses KENNZAHLEN — les chiffres, pas que du texte", async () => {
    const b = await repo.berichtSpeichern({
      abteilung: "kraftstoff", titel: "Woche 32", kennzahlen: { anfragen: 14, betrag: 890 }, datum: "2026-08-04" });
    expect(b.kennzahlen.anfragen).toBe(14);
  });
  it("B3 · l'AUTEUR du rapport est connu", async () => {
    const b = await repo.berichtSpeichern({ abteilung: "lohn", titel: "Monat", autor: "Lohnbuchhaltung", datum: "2026-08-04" });
    expect(b.autor).toBe("Lohnbuchhaltung");
  });
  it("B4 · les rapports d'UNE Abteilung se lisent à part, plus récents d'abord", async () => {
    await repo.berichtSpeichern({ abteilung: "material", titel: "M1", datum: "2026-08-01" });
    await repo.berichtSpeichern({ abteilung: "material", titel: "M2", datum: "2026-08-04" });
    await repo.berichtSpeichern({ abteilung: "lohn", titel: "L", datum: "2026-08-02" });
    const nur = berichteVon((await repo.uebersicht()).berichte, "material");
    expect(nur.map((b) => b.titel)).toEqual(["M2", "M1"]);
  });
  it("B5 · un rapport erroné se supprime", async () => {
    const b = await repo.berichtSpeichern({ abteilung: "lohn", titel: "Falsch", datum: "2026-08-04" });
    await repo.berichtLoeschen(b.id, "Bericht doppelt abgelegt");
    expect((await repo.uebersicht()).berichte).toHaveLength(0);
  });
  it("B6 · SYNCHRO : deux Abteilungen rapportent au même instant — les deux restent", async () => {
    await Promise.all([
      repo.berichtSpeichern({ abteilung: "kraftstoff", titel: "K", datum: "2026-08-04" }),
      repo.berichtSpeichern({ abteilung: "material", titel: "M", datum: "2026-08-04" }),
    ]);
    expect((await repo.uebersicht()).berichte).toHaveLength(2);
  });
  it("B7 · VOLUME : 20 rapports — rien ne se perd", async () => {
    for (let i = 0; i < 20; i++)
      await repo.berichtSpeichern({ abteilung: i % 2 ? "lohn" : "material", titel: "B" + i, datum: "2026-08-04" });
    expect((await repo.uebersicht()).berichte).toHaveLength(20);
  });
  it("B8 · un Bericht sans Abteilung connue est refusé", async () => {
    await expect(repo.berichtSpeichern({ abteilung: "gibtEsNicht", titel: "X" })).rejects.toThrow(/Abteilung/);
  });
});

// ============================================================
//  C · LE DASHBOARD DES MITARBEITER (6)
// ============================================================
describe("C · « …et même des Mitarbeiter » — le dashboard MA", () => {
  it("C1 · trié par heures décroissantes", () => {
    const d = mitarbeiterDashboard({
      mitarbeiter: [{ id: "m1", name: "Anna" }, { id: "m2", name: "Ben" }],
      stundenJeName: new Map([["Anna", 480], ["Ben", 960]]),
    });
    expect(d[0].name).toBe("Ben");
    expect(d[0].stunden).toBe(16);
  });
  it("C2 · la note de la source dédiée PRIME sur celle des Stammdaten", () => {
    const d = mitarbeiterDashboard({
      mitarbeiter: [{ id: "m1", name: "Anna", note: 2 }],
      noten: new Map([["m1", 4.5]]),
    });
    expect(d[0].note).toBe(4.5);
  });
  it("C3 · sans heures : 0, jamais NaN", () => {
    const d = mitarbeiterDashboard({ mitarbeiter: [{ id: "m1", name: "Anna" }] });
    expect(d[0].minuten).toBe(0);
    expect(Number.isNaN(d[0].stunden)).toBe(false);
  });
  it("C4 · les heures s'arrondissent au dixième", () => {
    const d = mitarbeiterDashboard({
      mitarbeiter: [{ id: "m1", name: "Anna" }], stundenJeName: new Map([["Anna", 475]]) });
    expect(d[0].stunden).toBe(7.9);
  });
  it("C5 · la fonction du MA est visible", () => {
    const d = mitarbeiterDashboard({ mitarbeiter: [{ id: "m1", name: "Anna", funktion: "150 SA" }] });
    expect(d[0].funktion).toBe("150 SA");
  });
  it("C6 · VOLUME : 50 Mitarbeiter — tous là, ordre stable", () => {
    const mitarbeiter = Array.from({ length: 50 }, (_, i) => ({ id: "m" + i, name: "MA " + i }));
    const stunden = new Map(mitarbeiter.map((m, i) => [m.name, i * 10]));
    const d = mitarbeiterDashboard({ mitarbeiter, stundenJeName: stunden });
    expect(d).toHaveLength(50);
    expect(d[0].name).toBe("MA 49");
  });
});

// ============================================================
//  D · ESCALADES & ÜBERWACHUNG (8)
// ============================================================
describe("D · escalades & Überwachung générale", () => {
  it("D1 · les ROUGES passent toujours devant les oranges", () => {
    // n°334 : `maNichtPlanbar` — le fait compté est un nombre d'hommes.
    const E = eskalationen({ lnAbgelehnt2x: [{ id: 1 }], bestaetigungOffen: 3, maNichtPlanbar: 1, kraftstoffOffen: 2 });
    const letzterRot = E.map((e) => e.schwere).lastIndexOf("rot");
    const ersterOrange = E.map((e) => e.schwere).indexOf("orange");
    expect(ersterOrange).toBeGreaterThan(letzterRot);
  });
  it("D2 · chaque escalade NOMME sa cible — le clic mène au bon écran", () => {
    const E = eskalationen({ lnAbgelehnt2x: [{ id: 1 }], todosUeberfaellig: 2 });
    expect(E.find((e) => /LN/.test(e.text)).ziel).toBe("ln");
    expect(E.find((e) => /Aufgabe/.test(e.text)).ziel).toBe("todosall");
  });
  it("D3 · quand tout va bien : AUCUNE fausse alerte", () => {
    expect(eskalationen({})).toHaveLength(0);
  });
  it("D4 · les comptes sont dans le texte — la GF lit le chiffre sans cliquer", () => {
    const E = eskalationen({ bestaetigungOffen: 7 });
    expect(E[0].text).toContain("7");
  });
  it("D5 · l'Überwachung montre l'avancée de CHAQUE tâche assignée", async () => {
    // 30.10.2026 · QCM K23.9 — un ordre CONFIÉ porte son Termin : chaque
    // fixture « zugewiesen » de ce fichier en reçoit un. Ce qu'on se donne
    // à soi-même (« selbst ») n'en a pas besoin, et n'en a pas reçu.
    await repo.todoSpeichern({ besitzerRolle: "material", titel: "Inventur", quelle: "zugewiesen", zugewiesenVon: "chefin", deadline: "2026-11-30" });
    const u = ueberwachung((await repo.uebersicht()).todos, NOW);
    expect(u).toHaveLength(1);
    expect(u[0].organisationOffen).toBe(true);
  });
  it("D6 · la CHEFIN assigne — le porteur est notifié, elle garde la main", async () => {
    await repo.todoSpeichern({
      besitzerRolle: "fuhrpark", titel: "Winterreifen planen", quelle: "zugewiesen", zugewiesenVon: "chefin", deadline: "2026-11-30" });
    const n = await notificationsRepository.list({ art: "dispo", drole: "fuhrpark" });
    expect(n.some((x) => x.typ === "aufgabe_zugewiesen")).toBe(true);
  });
  it("D7 · l'organisation proposée REVIENT à la Chefin — elle accepte", async () => {
    const t = await repo.todoSpeichern({
      besitzerRolle: "fuhrpark", titel: "X", quelle: "zugewiesen", zugewiesenVon: "chefin", deadline: "2026-11-30" });
    await repo.todoOrganisation({ id: t.id, organisationDeadline: "2026-08-10T00:00:00Z" });
    const nChefin = await notificationsRepository.list({ art: "dispo", drole: "chefin" });
    expect(nChefin.some((x) => x.typ === "aufgabe_organisation")).toBe(true);
    const a = await repo.todoOrganisationAkzeptieren({ id: t.id });
    expect(a.organisationStatus).toBe("akzeptiert");
  });
  it("D8 · les objectifs : la GF lit le taux d'atteinte de la semaine", async () => {
    await repo.zielSpeichern({ periode: "woche", datum: "2026-08-03", titel: "Alle LN da" });
    const { ziele } = await repo.uebersicht();
    await repo.zielStatus({ id: ziele[0].id, status: "erreicht" });
    const f = zielFortschritt((await repo.uebersicht()).ziele);
    expect(f.quote).toBe(100);
    expect(zieleDerPeriode((await repo.uebersicht()).ziele, "woche", "2026-08-03")).toHaveLength(1);
  });
});

// ============================================================
//  E · LES KACHELN EN DÉTAIL — rien ne manque (10)
// ============================================================
describe("E · les Kacheln en détail — toutes les données remontent", () => {
  it("E1 · Einsatzleitung : Schichten + non-bestätigt + Stellungnahmen", () => {
    const k = abteilungsKacheln({ einsatz: { schichten: 12, unbestaetigt: 2, stellungnahmen: 1 } })
      .find((x) => x.rolle === "einsatzleiter");
    expect(k.haupt).toContain("12");
    expect(k.metriken.find((m) => m.label === "nicht bestätigt").wert).toBe(2);
    expect(k.metriken.find((m) => m.label === "Stellungnahmen").wert).toBe(1);
  });
  it("E2 · Kraftstoff : le montant en euros + les deux compteurs", () => {
    const k = abteilungsKacheln({ kraftstoff: { betrag: 890, offen: 3, belegeFehlen: 2 } })
      .find((x) => x.rolle === "kraftstoff");
    expect(k.metriken.find((m) => m.label === "offene Anfragen").wert).toBe(3);
    expect(k.metriken.find((m) => m.label === "Belege fehlen").wert).toBe(2);
  });
  it("E3 · Fuhrpark : coûts + flotte + TÜV", () => {
    const k = abteilungsKacheln({ fuhrpark: { kfzKosten: 1200, fahrzeuge: 8, tuevFaellig: 1 } })
      .find((x) => x.rolle === "fuhrpark");
    expect(k.metriken.find((m) => m.label === "Fahrzeuge").wert).toBe(8);
    expect(k.metriken.find((m) => m.label === "TÜV fällig").alarm).toBe(true);
  });
  it("E4 · Verwaltung : coûts + nicht planbar + docs qui expirent", () => {
    const k = abteilungsKacheln({ verwaltung: { kosten: 300, nichtPlanbar: 1, dokLaeuftAb: 4 } })
      .find((x) => x.rolle === "verwaltung");
    // n°335 : l'etiquette nomme desormais les DEUX etats que le compte
    // transporte — `laeuftAbListe` rend `laeuft_ab` ET `abgelaufen`. La cle
    // change, l'assertion reste : c'est bien 4 que la tuile doit afficher.
    expect(k.metriken.find((m) => m.label === "Doku läuft ab / abgelaufen").wert).toBe(4);
    expect(k.farbe).toBe("rot");
  });
  it("E5 · Lohn : somme + effectif + Netto-Stunden — jamais d'alarme inventée", () => {
    const k = abteilungsKacheln({ lohn: { summe: 42000, mitarbeiter: 23, stunden: 3120.4 } })
      .find((x) => x.rolle === "lohn");
    expect(k.metriken.find((m) => m.label === "Mitarbeiter").wert).toBe(23);
    expect(k.metriken.find((m) => m.label === "Netto-Stunden").wert).toBe(3120);
    expect(k.farbe).toBe("gruen");
  });
  it("E6 · LN-Management : les chantiers ouverts font l'alarme", () => {
    const k = abteilungsKacheln({ ln: { offen: 4, gesamt: 12, abgelehnt: 1 } })
      .find((x) => x.rolle === "lnb");
    expect(k.haupt).toContain("4");
    expect(k.farbe).toBe("rot");
    expect(k.metriken.find((m) => m.label === "abgelehnt").alarm).toBe(true);
  });
  it("E7 · Material : positions + plan encore dehors + à recommander", () => {
    const k = abteilungsKacheln({ material: { positionen: 48, radar: 2, nachbestellen: 1 } })
      .find((x) => x.rolle === "material");
    expect(k.farbe).toBe("rot");
    // n°309 / Wortlaut 164 : le nom « Rückgabe-Radar » appartient au seul
    // `offeneRueckgaben` (radar QR) ; cette tuile dit désormais ce qu'elle compte.
    expect(k.metriken.find((m) => m.label === "Plan: draußen aus Vorwochen").wert).toBe(2);
  });
  it("E8 · Statistiker : Gewinn + chantiers dans le plus / le minus", () => {
    const k = abteilungsKacheln({ statistiker: { gewinn: 8000, plus: 4, minus: 1 } })
      .find((x) => x.rolle === "statistiker");
    expect(k.metriken.find((m) => m.label === "Baustellen +").wert).toBe(4);
    expect(k.metriken.find((m) => m.label === "Baustellen −").alarm).toBe(true);
  });
  it("E9 · données PARTIELLES : les Kacheln tiennent, zéro par défaut", () => {
    const K = abteilungsKacheln({ lohn: { summe: 100 } });
    expect(K).toHaveLength(8);
    expect(K.find((x) => x.rolle === "material").metriken.every((m) => m.wert === 0)).toBe(true);
  });
  it("E10 · le calcul est PUR et stable — deux passages, mêmes Kacheln", () => {
    const d = { einsatz: { schichten: 5, unbestaetigt: 1 }, statistiker: { gewinn: -1 } };
    expect(JSON.stringify(abteilungsKacheln(d))).toBe(JSON.stringify(abteilungsKacheln(d)));
  });
});

// ============================================================
//  F · LES ACTIONS DE LA GF & LE DIGEST (8)
// ============================================================
describe("F · les actions de la GF & le digest du matin", () => {
  it("F1 · un Bericht sans titre est refusé — pas de rapport vide", async () => {
    await expect(repo.berichtSpeichern({ abteilung: "lohn" })).rejects.toThrow(/Titel/);
  });
  it("F2 · une tâche erledigt SORT de l'Überwachung « ouverte »", async () => {
    const t = await repo.todoSpeichern({
      besitzerRolle: "material", titel: "X", quelle: "zugewiesen", zugewiesenVon: "chefin", deadline: "2026-11-30" });
    await repo.todoStatus({ id: t.id, status: "erledigt" });
    const u = ueberwachung((await repo.uebersicht()).todos, NOW);
    expect(u.find((x) => x.id === t.id).offen).toBe(false);
  });
  it("F3 · la VALIDATION FINALE porte le nom de la Chefin", async () => {
    const t = await repo.todoSpeichern({
      besitzerRolle: "material", titel: "X", quelle: "zugewiesen", zugewiesenVon: "chefin", deadline: "2026-11-30" });
    await repo.todoStatus({ id: t.id, status: "erledigt" });
    const g = await repo.todoStatus({ id: t.id, status: "geprueft", wer: "chefin" });
    expect(g.geprueftVon).toBe("chefin");
  });
  it("F4 · la Chefin écrit au porteur SUR la tâche — le fil garde tout", async () => {
    const t = await repo.todoSpeichern({
      besitzerRolle: "material", titel: "X", quelle: "zugewiesen", zugewiesenVon: "chefin", deadline: "2026-11-30" });
    await repo.todoNachricht({ id: t.id, von: "chefin", text: "Bis Freitag bitte" });
    await repo.todoNachricht({ id: t.id, von: "material", text: "Machen wir" });
    const neu = (await repo.uebersicht()).todos.find((x) => x.id === t.id);
    expect(neu.nachrichten.map((n) => n.von)).toEqual(["chefin", "material"]);
  });
  it("F5 · SYNCHRO : deux assignations de la GF au même instant — les deux vivent", async () => {
    await Promise.all([
      repo.todoSpeichern({ besitzerRolle: "material", titel: "A", quelle: "zugewiesen", zugewiesenVon: "chefin", deadline: "2026-11-30" }),
      repo.todoSpeichern({ besitzerRolle: "fuhrpark", titel: "B", quelle: "zugewiesen", zugewiesenVon: "chefin", deadline: "2026-11-30" }),
    ]);
    expect((await repo.uebersicht()).todos).toHaveLength(2);
  });
  it("F6 · la marge s'arrondit au dixième — lisible, pas trompeuse", () => {
    expect(gfKennzahlen({ erloese: 3000, lohn: 2000 }).marge).toBe(33.3);
  });
  it("F7 · sans objectifs évalués : PAS de fausse réussite (quote null)", () => {
    expect(zielFortschritt([]).quote).toBeNull();
    expect(zielFortschritt([{ status: "offen" }]).quote).toBeNull();
  });
  it("F8 · le digest du matin a toute sa matière : escalades + Kacheln + Berichte", async () => {
    await repo.berichtSpeichern({ abteilung: "kraftstoff", titel: "Woche", datum: "2026-08-04" });
    const esk = eskalationen({ bestaetigungOffen: 3, belegeFehlen: 2 });
    const kacheln = abteilungsKacheln({ einsatz: { schichten: 10, unbestaetigt: 3 } });
    const berichte = letzteBerichte((await repo.uebersicht()).berichte);
    expect(esk.length).toBeGreaterThan(0);
    expect(kacheln).toHaveLength(8);
    expect(berichte.get("kraftstoff")).toBeTruthy();
  });
});
