// ============================================================
//  LES TROIS SCORES D'ANOMALIE — Konzept Optimierung 08.08.
//  §4.3 Kraftstoff-Plausibilität · §8.2 Lohn-Prüfassistent ·
//  §8.1 LN-Prüfscore. Chacun ne montre QUE ce qui cloche, et se tait
//  quand la donnée manque : un soupçon inventé coûte plus cher qu'un
//  contrôle manqué. Mais se taire n'est pas rassurer — ce qui n'a pas pu
//  être contrôlé se dit « ungeprüft », jamais « sauber ».
// ============================================================
import { describe, it, expect } from "vitest";
import { plausibilitaet, PLAUSI_WORT, gruppierbar, belegverlustPruefung,
  kraftstoffPrognose } from "../modules/kraftstoff/plausibilitaet.js";
import { lohnAnomalien, lohnSimulation, lohnErklaerung,
  gemischteStunden } from "../modules/lohn/pruefassistent.js";
import { lnPruefscore, lnPriorisieren, mehrerloesPotenzial, LN_STUFE_WORT } from "../modules/ln/pruefscore.js";

// ─────────────────────────── §4.3 ───────────────────────────
describe("§4.3 — le Plausibilitäts-Score des demandes de carburant", () => {
  const A = (o = {}) => ({ id: "a1", name: "Anna", betragFreigegeben: 40,
    kmBerechnet: 200, ...o });

  it("une demande normale : Plausibel, sans un mot de plus", () => {
    const p = plausibilitaet(A(), { belegBetrag: 40 });
    expect(p.stufe).toBe("plausibel");
    expect(p.punkte).toEqual([]);
  });
  it("beaucoup d'argent pour peu de kilomètres → ungewöhnlich, chiffré", () => {
    const p = plausibilitaet(A({ betragFreigegeben: 90, kmBerechnet: 15 }));
    expect(p.stufe).toBe("ungewoehnlich");
    expect(p.punkte[0].grund).toContain("€ je km");
  });
  it("un gros montant SANS distance calculée ne passe plus au travers", () => {
    const p = plausibilitaet(A({ betragFreigegeben: 120, kmBerechnet: 0 }));
    expect(p.punkte.some((x) => x.grund.includes("ohne berechnete Strecke"))).toBe(true);
  });
  it("versé plus que prouvé : la différence est nommée", () => {
    const p = plausibilitaet(A(), { belegBetrag: 25 });
    expect(p.punkte.find((x) => x.grund.includes("Differenz")).grund).toContain("15");
  });
  it("mauvais carburant + trajet déjà payé = KRITISCH", () => {
    const p = plausibilitaet(A({ kraftstoffArt: "Diesel" }),
      { fahrzeugKraftstoff: "Benzin", schonBezahltKm: true });
    expect(p.stufe).toBe("kritisch");
    expect(p.hoch).toBeGreaterThanOrEqual(2);
  });
  it("un ticket déjà utilisé pour une autre demande", () => {
    const p = plausibilitaet(A(), { belegSchonVerwendet: true });
    expect(p.punkte.some((x) => x.grund.includes("bereits für eine andere Anfrage"))).toBe(true);
  });
  it("quatre demandes pour une Fahrgemeinschaft à un véhicule : signalé", () => {
    const p = plausibilitaet(A(), { fgFahrzeuge: 1, fgAnfragen: 4 });
    expect(p.punkte.some((x) => x.grund.includes("Fahrgemeinschaft"))).toBe(true);
  });
  it("un ticket daté de la semaine d'avant interroge", () => {
    const p = plausibilitaet(A(), { belegDatum: "2026-08-01", schichtDatum: "2026-08-12" });
    expect(p.punkte.some((x) => x.grund.includes("Tage auseinander"))).toBe(true);
  });
  it("ce qui n'est pas fourni ne fabrique AUCUN soupçon", () => {
    expect(plausibilitaet({ id: "x" }).stufe).toBe("plausibel");
  });
  it("les quatre niveaux du concept existent", () => {
    expect(Object.values(PLAUSI_WORT)).toEqual(["Plausibel", "Prüfung empfohlen",
      "Ungewöhnlich", "Kritisch"]);
  });

  it("le groupé : la Fahrgemeinschaft prime sur le véhicule et la Baustelle", () => {
    const g = gruppierbar([
      { id: "1", datum: "2026-08-12", fgId: "fg7", schichtInfo: { baustelle: "Speyer Bf" }, betragFreigegeben: 40 },
      { id: "2", datum: "2026-08-12", fgId: "fg7", schichtInfo: { baustelle: "Worms" }, betragFreigegeben: 35 },
      { id: "3", datum: "2026-08-12", schichtInfo: { baustelle: "Worms" }, betragFreigegeben: 20 }]);
    expect(g).toHaveLength(1);
    expect(g[0].art).toBe("fahrgemeinschaft");
    expect(g[0].summe).toBe(75);
  });
  it("le groupé : à défaut, même Baustelle et même jour", () => {
    const g = gruppierbar([
      { id: "1", datum: "2026-08-12", schichtInfo: { baustelle: "Speyer Bf" }, betragFreigegeben: 40 },
      { id: "2", datum: "2026-08-12", schichtInfo: { baustelle: "Speyer Bf" }, betragFreigegeben: 35 },
      { id: "3", datum: "2026-08-13", schichtInfo: { baustelle: "Speyer Bf" }, betragFreigegeben: 20 }]);
    expect(g).toHaveLength(1);
    expect(g[0].anzahl).toBe(2);
  });
  it("sans rien de commun, aucun groupe n'est inventé", () => {
    expect(gruppierbar([{ id: "1", datum: "2026-08-12" }, { id: "2", datum: "2026-08-12" }])).toEqual([]);
  });

  it("§4.3 Belegverlust — une fois par mois, et JAMAIS une dette", () => {
    const erste = belegverlustPruefung({ maId: "m1", monat: "2026-08", verlauf: [] });
    expect(erste.erlaubt).toBe(true);
    expect(erste.erzeugtSchuld, "le concept l'écrit : pas de dette automatique").toBe(false);
    expect(erste.inErstattungStatistik).toBe(false);
    const zweite = belegverlustPruefung({ maId: "m1", monat: "2026-08",
      verlauf: [{ maId: "m1", monat: "2026-08-04" }] });
    expect(zweite.erlaubt).toBe(false);
    expect(zweite.grund).toContain("Grenze");
  });
  it("§4.3 Belegverlust — seul le Kraftstoff-Manager saisit", () => {
    const r = belegverlustPruefung({ maId: "m1", monat: "2026-08", istTankManager: false });
    expect(r.erlaubt).toBe(false);
    // le nom du profil est celui de l'app, pas un second vocabulaire
    expect(r.grund).toContain("Kraftstoff-Manager");
  });

  it("§4.3 Prognose — extrapolation du mois, dépassement, potentiel FG", () => {
    const p = kraftstoffPrognose([
      { datum: "2026-08-03", betragFreigegeben: 100, fahrzeugId: "B-JS 100", schichtInfo: { baustelle: "Speyer Bf" } },
      { datum: "2026-08-03", betragFreigegeben: 60, fahrzeugId: "B-JS 200", schichtInfo: { baustelle: "Speyer Bf" } },
      { datum: "2026-08-05", betragFreigegeben: 40, fahrzeugId: "B-JS 100", schichtInfo: { baustelle: "Worms" } },
    ], { budget: 300, tagImMonat: 10, tageImMonat: 30 });
    expect(p.bisher).toBe(200);
    expect(p.hochrechnung, "200 € en 10 jours → 600 € le mois").toBe(600);
    expect(p.ueberBudget).toBe(true);
    expect(p.ueberschreitung).toBe(300);
    expect(p.teuersteFahrzeuge[0].name).toBe("B-JS 100");
    expect(p.fgPotenzial, "le 03.08 à Speyer, un seul plein aurait suffi").toBe(60);
    expect(p.art).toBe("geschaetzt");
  });
  it("§4.3 Prognose — sans jour de référence, on n'extrapole rien", () => {
    expect(kraftstoffPrognose([{ datum: "2026-08-03", betragFreigegeben: 100 }]).hochrechnung).toBe(null);
  });
});

// ─────────────────────────── §8.2 ───────────────────────────
describe("§8.2 — le Lohn-Prüfassistent : les dix anomalies", () => {
  const Z = (o = {}) => ({ maId: "m1", name: "Anna", stunden: 160, brutto: 2400,
    zuschlaege: 100, schichten: [], ...o });

  it("un mois propre ne remonte RIEN", () => {
    expect(lohnAnomalien([Z({ schichten: [{ datum: "2026-08-03", stunden: 8,
      durchgefuehrt: true, bestaetigt: true }] })])).toEqual([]);
  });
  it("des heures sans Durchführung et sans Bestätigung", () => {
    const a = lohnAnomalien([Z({ schichten: [
      { datum: "2026-08-03", stunden: 8, durchgefuehrt: false, bestaetigt: false }] })]);
    expect(a.map((x) => x.typ)).toContain("stunden_ohne_durchfuehrung");
    expect(a.map((x) => x.typ)).toContain("nicht_bestaetigt");
  });
  it("la MÊME saisie deux fois : Doppelerfassung, même sur une journée courte", () => {
    const a = lohnAnomalien([Z({ schichten: [
      { datum: "2026-08-03", baustelle: "Speyer Bf", stunden: 6 },
      { datum: "2026-08-03", baustelle: "Speyer Bf", stunden: 6 }] })]);
    expect(a.find((x) => x.typ === "doppelte_stunden").text).toContain("2026-08-03");
  });
  it("deux Schichten différentes le même jour restent légitimes", () => {
    const a = lohnAnomalien([Z({ schichten: [
      { datum: "2026-08-03", baustelle: "Speyer Bf", stunden: 6, durchgefuehrt: true, bestaetigt: true },
      { datum: "2026-08-03", baustelle: "Worms", stunden: 4, durchgefuehrt: true, bestaetigt: true }] })]);
    expect(a).toEqual([]);
  });
  it("une journée de plus de 14 h se signale à part", () => {
    const a = lohnAnomalien([Z({ schichten: [
      { datum: "2026-08-03", baustelle: "A", stunden: 9, durchgefuehrt: true, bestaetigt: true },
      { datum: "2026-08-03", baustelle: "B", stunden: 8, durchgefuehrt: true, bestaetigt: true }] })]);
    expect(a.find((x) => x.typ === "stunden_tag_hoch").text).toContain("17");
  });
  it("absent mais des heures : contradiction", () => {
    const a = lohnAnomalien([Z({ abwesend: true, schichten: [{ datum: "2026-08-03", stunden: 8 }] })]);
    expect(a.some((x) => x.typ === "abwesend_mit_stunden")).toBe(true);
  });
  it("Vorschuss approuvé non déduit, retenue carburant en attente", () => {
    const a = lohnAnomalien([Z({ vorschussOffen: 250, kraftstoffAbzugOffen: 40 })]);
    expect(a.find((x) => x.typ === "vorschuss_offen").text).toContain("250");
    expect(a.some((x) => x.typ === "kraftstoff_abzug_offen")).toBe(true);
  });
  it("la Zulage d'une fonction qui ne colle pas", () => {
    const a = lohnAnomalien([Z({ funktion: "400 ATWS B", zulageErwartet: 2, zulageGezahlt: 0 })]);
    expect(a.find((x) => x.typ === "zulage_falsch").text).toContain("400 ATWS B");
  });
  it("AZK, contrat dépassé, majorations inhabituelles", () => {
    const a = lohnAnomalien([Z({ azkSaldo: 60, azkErwartet: 10,
      vertragStunden: 140, zuschlaege: 1400 })]);
    const typen = a.map((x) => x.typ);
    expect(typen).toContain("azk_abweichung");
    expect(typen).toContain("vertrag_ueberschritten");
    expect(typen).toContain("zuschlag_ungewoehnlich");
  });
  it("les graves d'abord", () => {
    const a = lohnAnomalien([Z({ vorschussOffen: 100, azkSaldo: 60, azkErwartet: 10 })]);
    expect(a[0].schwere).toBe("hoch");
  });

  it("§8.2 mixte — Büro et Baustelle comptés séparément, puis consolidés", () => {
    const g = gemischteStunden({ satzBuero: 18, satzBaustelle: 22, schichten: [
      { stunden: 8, art: "baustelle" }, { stunden: 4, art: "buero" }] });
    expect(g.gemischt).toBe(true);
    expect(g.baustelle.betrag).toBe(176);
    expect(g.buero.betrag).toBe(72);
    expect(g.betrag, "le total additionne les deux calculs, il n'en moyenne aucun").toBe(248);
    expect(g.stunden).toBe(12);
  });
  it("§8.2 mixte — une seule nature de travail n'est pas « gemischt »", () => {
    expect(gemischteStunden({ satzBaustelle: 22, schichten: [{ stunden: 8 }] }).gemischt).toBe(false);
  });

  it("la simulation avant clôture : masse, Vorschüsse, Ausfall, écart, feu vert", () => {
    const zeilen = [
      Z({ brutto: 2400, stunden: 160, vorschussOffen: 200,
        schichten: [{ datum: "2026-08-03", stunden: 8, ausfall: true }] }),
      Z({ maId: "m2", name: "B", brutto: 2000, stunden: 150 })];
    const s = lohnSimulation({ zeilen, anomalien: [], vormonatBrutto: 4000 });
    expect(s.brutto).toBe(4400);
    expect(s.auszahlung, "les Vorschüsse déjà versés sortent de l'auszahlung").toBe(4200);
    expect(s.ausfallStunden).toBe(8);
    expect(s.veraenderung).toBe(400);
    expect(s.veraenderungProzent).toBe(10);
    expect(s.abschlussBereit).toBe(true);
    expect(lohnSimulation({ zeilen, anomalien: [{ schwere: "hoch" }] }).abschlussBereit).toBe(false);
  });
  it("§8.2 — chaque montant est traçable, comme l'exemple du concept", () => {
    const e = lohnErklaerung({ grundlohn: 15, zulagen: [{ label: "Funktionszulage ATWS", betrag: 2 }],
      zuschlagProzent: 25, stunden: 8 });
    expect(e.stundensatz).toBe(21.25);
    expect(e.summe).toBe(170);
    expect(e.zeilen.map((z) => z.label)).toEqual(["Grundlohn", "Funktionszulage ATWS", "Zuschlag", "Stunden"]);
  });
});

// ─────────────────────────── §8.1 ───────────────────────────
describe("§8.1 — le LN-Prüfscore : les écarts, pas la relecture", () => {
  const LN = (o = {}) => ({ id: "ln1", zeitraumVon: "2026-08-01", zeitraumBis: "2026-08-07",
    baustelle: "Speyer Bf", anr: "A-2291", personen: ["Anna", "Bernd"], stunden: 80,
    funktionen: ["SIPO", "ATWS"], unterschrift: "ok", ...o });
  const IST = { baustelle: "Speyer Bf", anr: "A-2291", personen: ["Anna", "Bernd"],
    stunden: 80, funktionen: ["SIPO", "ATWS"] };

  it("un LN qui colle : 100, sauber, aucune différence", () => {
    const r = lnPruefscore(LN(), IST);
    expect(r.score).toBe(100);
    expect(r.stufe).toBe("sauber");
    expect(r.unterschiede).toEqual([]);
  });
  it("A-Nummer, équipe et heures divergentes : chaque écart est nommé", () => {
    const r = lnPruefscore(LN({ anr: "A-9999", personen: ["Anna"], stunden: 60 }), IST);
    const felder = r.unterschiede.map((u) => u.feld);
    expect(felder).toContain("anr");
    expect(felder).toContain("team");
    expect(felder).toContain("stunden");
    expect(r.stufe === "pruefen" || r.stufe === "kritisch").toBe(true);
  });
  it("une fonction facturée qui n'a pas été mise en œuvre", () => {
    const r = lnPruefscore(LN({ funktionen: ["SIPO", "ATWS", "BÜP"] }), IST);
    expect(r.unterschiede.find((u) => u.feld === "funktionen").text).toContain("nicht eingesetzt");
  });
  it("sans signature, ça se voit", () => {
    const r = lnPruefscore(LN({ unterschrift: "" }), IST);
    expect(r.unterschiede.some((u) => u.feld === "unterschrift")).toBe(true);
  });
  it("le document n'est exigé que là où il est exigé", () => {
    expect(lnPruefscore(LN({ dateiId: null }), IST).unterschiede
      .some((u) => u.feld === "dokument")).toBe(false);
    expect(lnPruefscore(LN({ dateiId: null }), { ...IST, dokumentPflicht: true })
      .unterschiede.some((u) => u.feld === "dokument")).toBe(true);
  });
  it("une petite différence d'heures (< 5 %) ne fait pas de bruit", () => {
    expect(lnPruefscore(LN({ stunden: 82 }), IST).score).toBe(100);
  });
  it("un LN que RIEN n'a pu comparer n'est pas « sauber » — il est ungeprüft", () => {
    const r = lnPruefscore(LN(), {});
    expect(r.vergleichbar).toBe(false);
    expect(r.stufe).toBe("ungeprueft");
    expect(LN_STUFE_WORT.ungeprueft).toBe("Ungeprüft");
  });
  it("un contrôle impossible ne compte pas comme réussi", () => {
    const ohneStunden = lnPruefscore(LN({ stunden: 0 }), IST);
    expect(ohneStunden.geprueft, "6 contrôles au lieu de 7 : les heures sont écartées").toBe(6);
    expect(ohneStunden.unterschiede.some((u) => u.feld === "stunden")).toBe(false);
  });

  it("la priorisation : le plus d'argent bloqué et le plus vieux d'abord", () => {
    const p = lnPriorisieren([
      { lnId: "a", baustelle: "Klein", betragOffen: 500, zeitraumBis: "2026-08-01" },
      { lnId: "b", baustelle: "Gross", betragOffen: 9000, zeitraumBis: "2026-05-01", abgelehntZaehler: 2 },
    ], { heute: "2026-08-15" });
    expect(p[0].lnId).toBe("b");
    expect(p[0].gruende.join(" ")).toContain("2× abgelehnt");
  });
  it("recette élevée et facturation partielle pèsent aussi", () => {
    const p = lnPriorisieren([{ lnId: "x", baustelle: "S", erloes: 12000, teilFakturiert: true }]);
    expect(p[0].gruende.join(" ")).toContain("Erlös");
    expect(p[0].gruende.join(" ")).toContain("teilweise fakturiert");
  });
  it("des Schichten réussies sans LN pèsent dans la priorité", () => {
    const p = lnPriorisieren([{ lnId: "x", baustelle: "S", schichtenOhneLn: 6 }]);
    expect(p[0].punkte).toBeGreaterThan(0);
    expect(p[0].text).toContain("6 erfolgreiche");
  });

  it("§8.1 — le Mehrerlöspotenzial : ce qui est fait et non couvert, ESTIMÉ", () => {
    const m = mehrerloesPotenzial([
      { baustelle: "Speyer Bf", datum: "2026-08-03", stunden: 8, status: "Erfolgreich" },
      { baustelle: "Speyer Bf", datum: "2026-08-20", stunden: 8, status: "Erfolgreich" },
      { baustelle: "Speyer Bf", datum: "2026-08-21", stunden: 8, status: "Storniert" },
    ], [LN()], { stundensatz: 45 });
    expect(m).toHaveLength(1);
    expect(m[0].stunden, "seul le 20.08 est hors LN ; le storniert ne compte pas").toBe(8);
    expect(m[0].betrag).toBe(360);
    expect(m[0].art, "une estimation, jamais une recette acquise").toBe("geschaetzt");
  });
  it("§8.1 — travailler au-delà du plan est aussi du Mehrerlös", () => {
    const m = mehrerloesPotenzial([
      { baustelle: "Speyer Bf", datum: "2026-08-03", stunden: 11, stundenPlan: 8, status: "Erfolgreich" },
    ], [LN()], { stundensatz: 45 });
    expect(m[0].mehrleistungStunden).toBe(3);
    expect(m[0].betrag).toBe(135);
    expect(m[0].text).toContain("über Plan");
  });
  it("sans taux horaire, on donne les heures — pas un montant inventé", () => {
    const m = mehrerloesPotenzial([{ baustelle: "X", datum: "2026-08-20", stunden: 8, status: "Erfolgreich" }], []);
    expect(m[0].betrag).toBe(null);
  });
});
