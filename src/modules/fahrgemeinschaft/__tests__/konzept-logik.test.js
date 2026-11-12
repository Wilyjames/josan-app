// ============================================================
//  FAHRGEMEINSCHAFT — le concept 07.08, logique pure.
//  (docs/KONZEPT-FAHRGEMEINSCHAFT-2026-08-07.md)
//
//  Le cœur : §10, l'exemple pratique du concept, joué tel quel —
//  A/B/C/D autour de Darmstadt, E à Bensheim, Baustelle Frankfurt.
//  La DIRECTION n'est pas un mot : c'est le calcul du détour qui
//  écarte Bensheim (§6.3/§6.6), et le système EXPLIQUE (règle 24).
// ============================================================
import { describe, it, expect } from "vitest";
import { fahrzeugNutzungssperre } from "../../fuhrpark/logic.js";
import {
  FG_STATUS, FG_REGELN_STANDARD, fgRegelnMitStandard,
  startpunktVon, umwegKm, ersparnisRechnen, scoreRechnen, fgAnalyse,
  fgAktualitaet, fgWirksam, kraftstoffKonflikte, maFgStatusAm,
  fgStatistik, fgFehler,
} from "../logic.js";

// ---- Le décor du §10 : adresses, distances routières (km) ----
const DA = "Rheinstr. 20, 64283 Darmstadt";
const DA2 = "Heidelberger Str. 5, 64285 Darmstadt";
const WEI = "Bahnhofstr. 3, 64331 Weiterstadt";
const GRI = "Wilhelm-Leuschner-Str. 8, 64347 Griesheim";
const BEN = "Hauptstr. 44, 64625 Bensheim";
const FFM = "Mainzer Landstr. 1, 60311 Frankfurt";

const KM = {
  [`${DA}|${FFM}`]: 33, [`${DA2}|${FFM}`]: 33, [`${WEI}|${FFM}`]: 30,
  [`${GRI}|${FFM}`]: 36, [`${BEN}|${FFM}`]: 45,
  [`${DA}|${DA2}`]: 2, [`${DA}|${WEI}`]: 7, [`${DA}|${GRI}`]: 6, [`${DA}|${BEN}`]: 26,
  [`${DA2}|${WEI}`]: 8, [`${DA2}|${GRI}`]: 7, [`${DA2}|${BEN}`]: 25,
  [`${WEI}|${GRI}`]: 5, [`${WEI}|${BEN}`]: 30, [`${GRI}|${BEN}`]: 28,
};
const dist = (a, b) => {
  if (a === b) return 0;
  const k = KM[`${a}|${b}`] ?? KM[`${b}|${a}`];
  return k == null ? null : k;
};

const MA = [
  { id: "ma-a", name: "Anton", start: DA },
  { id: "ma-b", name: "Bruno", start: WEI },
  { id: "ma-c", name: "Carlo", start: GRI },
  { id: "ma-d", name: "David", start: DA2 },
  { id: "ma-e", name: "Emil", start: BEN },
];
const EINTRAG = (name, von = "07:00") => ({ name, von, bis: "16:00" });
const FZ = [
  { id: "fz-a", kennzeichen: "DA-AB 1", typ: "auto", sitze: 4, status: "verfuegbar" },
  { id: "fz-e", kennzeichen: "HP-EF 5", typ: "auto", sitze: 4, status: "verfuegbar" },
];
const ZUORD = [
  { id: "z-a", fahrzeugId: "fz-a", mitarbeiterId: "ma-a", von: "2026-01-01", bis: "" },
  { id: "z-e", fahrzeugId: "fz-e", mitarbeiterId: "ma-e", von: "2026-01-01", bis: "" },
];
// Règle 7 : sans Führerschein VALIDE, personne ne conduit — les fixtures
// portent donc leurs permis, comme la vraie base.
const FS = { "ma-a": { nummer: "B-100" }, "ma-e": { nummer: "B-500" } };

const analyse = (extra = {}) => fgAnalyse({
  datum: "2026-08-10", baustelle: "Frankfurt West", baustellenAdr: FFM,
  eintraege: ["Anton", "Bruno", "Carlo", "David", "Emil"].map((n) => EINTRAG(n)),
  mitarbeiter: MA, zuordnungen: ZUORD, fahrzeuge: FZ, fuehrerscheine: FS, dist, ...extra,
});

describe("§5C — le point de départ réel", () => {
  const UK = [{ id: "uk-1", name: "Pension Bahnblick", adresse: "Bahnhofstr. 12, 67346 Speyer",
    plaetze: 4, belegungen: [{ id: "b1", maId: "ma-a", name: "Anton", von: "2026-08-01", bis: "" }] }];
  it("l'Unterkunft active PRIME sur le domicile", () => {
    const s = startpunktVon({ ma: MA[0], datum: "2026-08-10", unterkuenfte: UK });
    expect(s.quelle).toBe("unterkunft");
    expect(s.adresse).toContain("Speyer");
    expect(s.unterkunftName).toBe("Pension Bahnblick");
  });
  it("hors période d'hébergement : le domicile", () => {
    const s = startpunktVon({ ma: MA[0], datum: "2026-07-01", unterkuenfte: UK });
    expect(s.quelle).toBe("wohnort");
    expect(s.adresse).toBe(DA);
  });
  it("un départ MANUEL (Lager, Büro…) prime sur tout — borné au jour", () => {
    const s = startpunktVon({ ma: MA[0], datum: "2026-08-10", unterkuenfte: UK, manuell: "Lager Groß-Gerau" });
    expect(s.quelle).toBe("manuell");
    expect(s.adresse).toBe("Lager Groß-Gerau");
  });
  it("sans rien : unbekannt — jamais une adresse inventée", () => {
    expect(startpunktVon({ ma: { id: "x", name: "X", start: "" }, datum: "2026-08-10" }).quelle).toBe("unbekannt");
  });
});

describe("§6.6 — le détour EST le test de direction", () => {
  it("Weiterstadt est sur la route Darmstadt→Frankfurt : 4 km de détour", () => {
    expect(umwegKm(dist, DA, WEI, FFM)).toBe(4);
  });
  it("Bensheim ne l'est pas : 38 km de détour — l'exemple du concept", () => {
    expect(umwegKm(dist, DA, BEN, FFM)).toBe(38);
  });
  it("distance inconnue → null, jamais un zéro trompeur (§5)", () => {
    expect(umwegKm(dist, DA, "Unbekanntes Dorf", FFM)).toBe(null);
  });
});

describe("§7 — les économies : la formule du concept, mot à mot", () => {
  it("km référence − km FG → litres → euros", () => {
    const e = ersparnisRechnen({ kmReferenz: 264, kmFahrgemeinschaft: 92 });
    expect(e.kmErsparnis).toBe(172);
    expect(e.liter, "172 × 8,5 / 100 = 14,62 → 14,6 affichés").toBe(14.6);
    // Q25 (02.09.2026, agents ; le propriétaire : bug franc, on répare) — les euros
    // partaient des 14,62 L que l'écran ne montre PAS, et 26,32 € ne se
    // recomposait pas depuis le chiffre affiché. Un seul chiffre fait autorité
    // pour ce centime : les litres rendus. 14,6 × 1,80 = 26,28 €.
    expect(e.betrag, "14,6 L affichés × 1,80 €").toBe(26.28);
    expect(Math.round(e.liter * 1.8 * 100) / 100, "l'écran se recompose").toBe(e.betrag);
  });
  it("les règles réglées changent le chiffre — rien n'est codé en dur", () => {
    const e = ersparnisRechnen({ kmReferenz: 100, kmFahrgemeinschaft: 0,
      regeln: { verbrauchL100: 10, kraftstoffPreis: 2 } });
    expect(e.liter).toBe(10);
    expect(e.betrag).toBe(20);
  });
  it("sans distances : tout reste null — une estimation, pas une invention", () => {
    const e = ersparnisRechnen({ kmReferenz: null, kmFahrgemeinschaft: 50 });
    expect(e.betrag).toBe(null);
  });
});

describe("§8 — le score explique chacun de ses points (règle 24)", () => {
  it("même Unterkunft + même heure + petit détour + Dienstwagen = Sehr gut", () => {
    const s = scoreRechnen({ gleicheUnterkunft: true, gleicheZeit: true, umweg: 2,
      dienstFahrzeug: true, auslastung: 0.75 });
    expect(s.stufe).toBe("Sehr gut geeignet");
    expect(s.punkte.map((p) => p.grund)).toContain("gleiche Unterkunft");
    expect(s.punkte.find((p) => p.grund.includes("Umweg")).grund).toContain("gleiche Richtung");
  });
  it("un grand détour PÈSE contre — chiffré dans le motif", () => {
    const s = scoreRechnen({ gleicheZeit: true, umweg: 38 });
    const u = s.punkte.find((p) => p.grund.includes("Umweg"));
    expect(u.p).toBeLessThan(0);
    expect(u.grund).toContain("38 km");
  });
  it("les six statuts du concept existent", () => {
    expect(FG_STATUS).toEqual(["Vorschlag", "Bestätigt", "Abgelehnt", "Änderung erforderlich", "Problem", "Beendet"]);
  });
});

describe("§10 — l'exemple pratique du concept, joué tel quel", () => {
  it("A conduit B, C, D — E (Bensheim) part seul : la direction a tranché", () => {
    const r = analyse();
    expect(r.vorschlaege).toHaveLength(1);
    const [fg] = r.vorschlaege;
    expect(fg.fahrer.name).toBe("Anton");
    expect(fg.fahrzeugArt).toBe("dienst");
    expect(fg.mitfahrer.map((m) => m.name).sort()).toEqual(["Bruno", "Carlo", "David"]);
    // E n'est pas escamoté : il est rendu À PART, avec son motif.
    expect(r.alleine.map((a) => a.name)).toContain("Emil");
    expect(r.alleine.find((a) => a.name === "Emil").grund).toContain("Mitfahrer im vertretbaren Umweg");
  });
  it("les économies de la FG sont chiffrées depuis les distances réelles", () => {
    const [fg] = analyse().vorschlaege;
    // Référence : 2×(33+30+36+33) = 264 km ; FG : 2×(33 + 2+4+9… selon l'ordre).
    expect(fg.kmReferenz).toBe(264);
    expect(fg.kmErsparnis).toBeGreaterThan(100);
    expect(fg.liter).toBeGreaterThan(0);
    expect(fg.betrag).toBeGreaterThan(0);
  });
  it("le score porte ses motifs — Dienstwagen, heure, capacité", () => {
    const [fg] = analyse().vorschlaege;
    const gruende = fg.score.punkte.map((p) => p.grund).join(" · ");
    expect(gruende).toContain("Dienstfahrzeug");
    expect(gruende).toContain("gleiche Anfangszeit");
  });
  it("sans adresse hinterlegt → Adresse prüfen, JAMAIS exclu en silence (§5)", () => {
    const r = analyse({ mitarbeiter: [...MA.slice(0, 4), { id: "ma-e", name: "Emil", start: "" }] });
    expect(r.adressePruefen.map((p) => p.name)).toContain("Emil");
    expect(r.adressePruefen[0].grund).toContain("Adresse prüfen");
  });
  it("qui roule déjà ce jour-là est rendu à part (§4)", () => {
    const r = analyse({ fahrten: [{ datum: "2026-08-10", baustelle: "Anderswo",
      fahrerId: "ma-c", fahrerName: "Carlo", mitfahrer: [] }] });
    expect(r.bereitsUnterwegs.map((p) => p.name)).toContain("Carlo");
    expect(r.vorschlaege[0].mitfahrer.map((m) => m.name)).not.toContain("Carlo");
  });
  it("des horaires incompatibles séparent les groupes (tolérance réglable §6.1)", () => {
    const r = analyse({ eintraege: [EINTRAG("Anton", "07:00"), EINTRAG("Bruno", "07:30"),
      EINTRAG("Carlo", "13:00"), EINTRAG("David", "13:15")] });
    // 07:00/07:30 ensemble — 13:00/13:15 ensemble, mais sans conducteur.
    expect(r.vorschlaege).toHaveLength(1);
    expect(r.vorschlaege[0].mitfahrer.map((m) => m.name)).toEqual(["Bruno"]);
    expect(r.ohneFahrer, "l'après-midi n'a pas de voiture — dit, pas caché").toHaveLength(1);
    expect(r.ohneFahrer[0].mitglieder.map((m) => m.name).sort()).toEqual(["Carlo", "David"]);
  });
  it("personne n'a de voiture → ohneFahrer, avec les noms (§6.4)", () => {
    const r = analyse({ zuordnungen: [], fuehrerscheine: {} });
    expect(r.vorschlaege).toHaveLength(0);
    expect(r.ohneFahrer[0].grund).toContain("Fahrzeug");
  });
  it("la voiture privée déclarée compte — sauf si la règle l'interdit (règle 11)", () => {
    const mit = analyse({ zuordnungen: [], fuehrerscheine: { "ma-c": { privatAuto: true, nummer: "B-300" } } });
    expect(mit.vorschlaege[0].fahrzeugArt).toBe("privat");
    const ohne = analyse({ zuordnungen: [], fuehrerscheine: { "ma-c": { privatAuto: true, nummer: "B-300" } },
      regeln: { privatAutosErlaubt: false } });
    expect(ohne.vorschlaege).toHaveLength(0);
  });
  it("un véhicule au garage n'est jamais proposé (§6.4)", () => {
    const r = analyse({ fahrzeuge: [{ ...FZ[0], status: "werkstatt" }, FZ[1]] });
    // Anton perd sa voiture — Emil (Bensheim) reste conducteur possible,
    // mais son détour est trop grand pour ramasser le groupe… selon le sens.
    expect(r.vorschlaege.every((v) => v.fahrzeugId !== "fz-a")).toBe(true);
  });
});

describe("revue 07.08 — les portes qui fermaient mal", () => {
  it("règle 15 : une Schicht STORNIERT ne produit NI proposition NI conducteur", () => {
    const r = analyse({ eintraege: [
      { ...EINTRAG("Anton"), status: "Storniert" },
      EINTRAG("Bruno"), EINTRAG("Carlo"), EINTRAG("David")] });
    const alle = [...r.vorschlaege.flatMap((v) => [v.fahrer.name, ...v.mitfahrer.map((m) => m.name)]),
      ...r.alleine.map((a) => a.name), ...r.ohneFahrer.flatMap((o) => o.mitglieder.map((m) => m.name))];
    expect(alle).not.toContain("Anton");
  });
  it("§4 : une Schicht non confirmée marque le Vorschlag SIMULATION", () => {
    const r = analyse({ eintraege: [EINTRAG("Anton"),
      { ...EINTRAG("Bruno"), unbestaetigt: true }, EINTRAG("Carlo"), EINTRAG("David")] });
    expect(r.vorschlaege[0].simulation).toBe(true);
  });
  it("règle 7 : un Führerschein abgelaufen écarte le conducteur — dienst ET privat", () => {
    const r = analyse({ fuehrerscheine: { "ma-a": { nummer: "B-100", gueltigBis: "2026-01-01" },
      "ma-e": { nummer: "B-500", gueltigBis: "2026-01-01" } } });
    expect(r.vorschlaege).toHaveLength(0);
    expect(r.ohneFahrer.length).toBeGreaterThan(0);
  });
  it("§6.4 : le TÜV échu (sperreFn du Fuhrpark) écarte le véhicule à l'ANALYSE", () => {
    const r = analyse({ sperreFn: (fz) => fz.id === "fz-a" ? "TÜV abgelaufen" : null });
    expect(r.vorschlaege.every((v) => v.fahrzeugId !== "fz-a")).toBe(true);
  });
  it("P0 : une liste Fuhrpark encore VIDE ne fabrique pas de faux « disparu »", () => {
    const FG = { id: "x", datum: "2026-08-10", baustelle: "B", status: "Bestätigt",
      fahrer: { maId: "ma-a", name: "Anton" }, fahrzeugId: "fz-a",
      mitfahrer: [{ maId: "ma-b", name: "Bruno" }] };
    const p = fgAktualitaet(FG, { eintraege: [{ name: "Anton" }, { name: "Bruno" }], fahrzeuge: [] });
    expect(p.map((x) => x.typ)).not.toContain("fahrzeug_problem");
  });
  it("§14 : le permis expiré du conducteur CONFIRMÉ remonte en problème", () => {
    const FG = { id: "x", datum: "2026-08-10", baustelle: "B", status: "Bestätigt",
      fahrer: { maId: "ma-a", name: "Anton" }, mitfahrer: [{ name: "Bruno" }] };
    const p = fgAktualitaet(FG, { eintraege: [{ name: "Anton" }, { name: "Bruno" }],
      fuehrerscheine: { "ma-a": { nummer: "B-100", gueltigBis: "2026-01-01" } } });
    expect(p.some((x) => x.typ === "fahrer_ausgefallen" && x.text.includes("abgelaufen"))).toBe(true);
  });
  it("§19.4 : « proposées » compte aussi les traitées issues d'un Vorschlag", () => {
    const st = fgStatistik([{ status: "Bestätigt", quelleVorschlagId: "v1", mitfahrer: [] }], [{ id: "v2" }]);
    expect(st.vorgeschlagen).toBe(2);
  });
});

describe("§18 — l'Unterkunft comme porte commune", () => {
  const UK = [{ id: "uk-sp", name: "Pension Speyer", adresse: "Bahnhofstr. 12, 67346 Speyer", plaetze: 8,
    belegungen: [
      { id: "b1", maId: "ma-a", name: "Anton", von: "2026-08-01", bis: "" },
      { id: "b2", maId: "ma-b", name: "Bruno", von: "2026-08-01", bis: "" },
      { id: "b3", maId: "ma-c", name: "Carlo", von: "2026-08-01", bis: "" },
    ] }];
  const SP = "Bahnhofstr. 12, 67346 Speyer";
  const distSp = (a, b) => (a === b || (a === SP && b === SP)) ? 0
    : ((a === SP && b === FFM) || (a === FFM && b === SP)) ? 78 : dist(a, b);
  it("même toit = même départ : détour 0, Treffpunkt = l'Unterkunft, +40 au score", () => {
    const r = fgAnalyse({ datum: "2026-08-10", baustelle: "Frankfurt West", baustellenAdr: FFM,
      eintraege: ["Anton", "Bruno", "Carlo"].map((n) => EINTRAG(n)),
      mitarbeiter: MA, zuordnungen: ZUORD, fahrzeuge: FZ, fuehrerscheine: FS, unterkuenfte: UK, dist: distSp });
    expect(r.vorschlaege).toHaveLength(1);
    const [fg] = r.vorschlaege;
    expect(fg.fahrer.startQuelle).toBe("unterkunft");
    expect(fg.mitfahrer.every((m) => m.umweg === 0), "même porte, zéro détour").toBe(true);
    expect(fg.treffpunkt).toBe("Pension Speyer");
    expect(fg.score.punkte.map((p) => p.grund)).toContain("gleiche Unterkunft");
    expect(fg.score.stufe).toBe("Sehr gut geeignet");
  });
});

describe("§6.5 — la capacité ne se dépasse jamais (règle 8)", () => {
  it("6 personnes, 4 places : un deuxième véhicule est proposé ou signalé", () => {
    const LEUTE = [...MA, { id: "ma-f", name: "Franz", start: DA }];
    const kmF = { ...KM, [`${DA}|${DA}`]: 0 };
    const d2 = (a, b) => a === b ? 0 : (kmF[`${a}|${b}`] ?? kmF[`${b}|${a}`] ?? null);
    const r = fgAnalyse({ datum: "2026-08-10", baustelle: "Frankfurt West", baustellenAdr: FFM,
      eintraege: LEUTE.map((m) => EINTRAG(m.name)),
      mitarbeiter: LEUTE, zuordnungen: ZUORD, fahrzeuge: FZ, fuehrerscheine: FS, dist: d2 });
    const [fg1] = r.vorschlaege;
    expect(fg1.mitfahrer.length).toBeLessThanOrEqual(fg1.plaetze);
    // le reste n'est pas avalé : deuxième Vorschlag, ou ohneFahrer/alleine.
    const imBoot = new Set([fg1.fahrer.name, ...fg1.mitfahrer.map((m) => m.name)]);
    const draussen = LEUTE.map((m) => m.name).filter((n) => !imBoot.has(n));
    const anderswo = [
      ...r.vorschlaege.slice(1).flatMap((v) => [v.fahrer.name, ...v.mitfahrer.map((m) => m.name)]),
      ...r.alleine.map((a) => a.name),
      ...r.ohneFahrer.flatMap((o) => o.mitglieder.map((m) => m.name)),
    ];
    for (const n of draussen) expect(anderswo, n + " ne disparaît pas").toContain(n);
  });
});

describe("§14 — la réaction aux changements de planning", () => {
  const FG = { id: "fg-1", datum: "2026-08-10", baustelle: "Frankfurt West", status: "Bestätigt",
    fahrer: { maId: "ma-a", name: "Anton" }, fahrzeugId: "fz-a",
    mitfahrer: [{ maId: "ma-b", name: "Bruno" }] };
  const PLAN = [{ name: "Anton", status: "" }, { name: "Bruno", status: "" }];
  it("tout en ordre → aucun problème", () => {
    expect(fgAktualitaet(FG, { eintraege: PLAN, fahrzeuge: FZ })).toEqual([]);
  });
  it("le conducteur retiré du plan → fahrer_ausgefallen", () => {
    const p = fgAktualitaet(FG, { eintraege: [{ name: "Bruno", status: "" }], fahrzeuge: FZ });
    expect(p.map((x) => x.typ)).toContain("fahrer_ausgefallen");
  });
  it("sa Schicht STORNIERT vaut retrait (règle 15)", () => {
    const p = fgAktualitaet(FG, { eintraege: [{ name: "Anton", status: "Storniert" }, { name: "Bruno", status: "" }], fahrzeuge: FZ });
    expect(p.map((x) => x.typ)).toContain("fahrer_ausgefallen");
  });
  it("déplacé sur une AUTRE Baustelle vaut retrait — il ne conduit pas ici", () => {
    const p = fgAktualitaet(FG, { eintraege: [
      { name: "Anton", baustelle: "Worms Süd", status: "" },
      { name: "Bruno", baustelle: "Frankfurt West", status: "" }], fahrzeuge: FZ });
    expect(p.map((x) => x.typ)).toContain("fahrer_ausgefallen");
    expect(p.map((x) => x.typ)).not.toContain("passagier_offen");
  });
  it("un passager disparu → passagier_offen ; véhicule au garage → fahrzeug_problem", () => {
    // Anton reste au plan : seul Bruno manque, et la voiture est au garage.
    const p = fgAktualitaet(FG, { eintraege: [{ name: "Anton", status: "" }],
      fahrzeuge: [{ ...FZ[0], status: "werkstatt" }] });
    expect(p.map((x) => x.typ).sort()).toEqual(["fahrzeug_problem", "passagier_offen"]);
  });
  it("une FG Beendet ou Abgelehnt ne réclame plus rien", () => {
    expect(fgAktualitaet({ ...FG, status: "Beendet" }, { eintraege: [], fahrzeuge: [] })).toEqual([]);
  });
});

describe("§15 — les statuts de Schicht et la réalité des économies", () => {
  it("Erfolgreich : la FG confirmée compte en réel", () => {
    expect(fgWirksam({ status: "Bestätigt" }, "Erfolgreich")).toBe(true);
  });
  it("Ausfallschicht (bezahlt ou non) : rien de réel sans trajet", () => {
    expect(fgWirksam({ status: "Bestätigt" }, "Ausfallschicht bezahlt")).toBe(false);
    expect(fgWirksam({ status: "Bestätigt" }, "Ausfallschicht unbezahlt")).toBe(false);
  });
  it("Storniert : rien ; une FG non validée : jamais", () => {
    expect(fgWirksam({ status: "Bestätigt" }, "Storniert")).toBe(false);
    expect(fgWirksam({ status: "Vorschlag" }, "Erfolgreich")).toBe(false);
  });
});

describe("§16 — Kraftstoff : l'alerte de l'équipe aux quatre demandes", () => {
  const FGS = [{ id: "fg-1", datum: "2026-08-10", baustelle: "Frankfurt West", status: "Bestätigt",
    fahrer: { maId: "ma-a", name: "Anton" },
    mitfahrer: [{ maId: "ma-b", name: "Bruno" }, { maId: "ma-c", name: "Carlo" }, { maId: "ma-d", name: "David" }] }];
  const ANFRAGE = (maId, name) => ({ maId, name, datum: "2026-08-10", baustelle: "Frankfurt West" });
  it("FG à 1 véhicule, 4 demandes séparées → une alerte chiffrée", () => {
    const k = kraftstoffKonflikte(FGS, [ANFRAGE("ma-a", "Anton"), ANFRAGE("ma-b", "Bruno"),
      ANFRAGE("ma-c", "Carlo"), ANFRAGE("ma-d", "David")]);
    expect(k).toHaveLength(1);
    expect(k[0].fahrzeuge).toBe(1);
    expect(k[0].anfragen).toBe(4);
    expect(k[0].text).toContain("4 getrennte Kraftstoff-Anfragen");
  });
  it("une seule demande (le conducteur) : aucun bruit", () => {
    expect(kraftstoffKonflikte(FGS, [ANFRAGE("ma-a", "Anton")])).toEqual([]);
  });
  it("une FG en Vorschlag n'alerte pas — seule la validée engage", () => {
    expect(kraftstoffKonflikte([{ ...FGS[0], status: "Vorschlag" }],
      [ANFRAGE("ma-a", "Anton"), ANFRAGE("ma-b", "Bruno")])).toEqual([]);
  });
});

describe("§20 — l'indicateur par Mitarbeiter dans l'Einsatzplanung", () => {
  const FGS = [{ id: "fg-1", datum: "2026-08-10", baustelle: "Frankfurt West", status: "Bestätigt",
    fahrer: { maId: "ma-a", name: "Anton" }, mitfahrer: [{ maId: "ma-b", name: "Bruno" }] }];
  const VOR = [{ datum: "2026-08-10", baustelle: "Frankfurt West",
    fahrer: { maId: "ma-c", name: "Carlo" }, mitfahrer: [{ maId: "ma-d", name: "David" }] }];
  const am = (wer) => maFgStatusAm({ fahrgemeinschaften: FGS, vorschlaege: VOR,
    maIdOderName: wer, datum: "2026-08-10" });
  it("les six états du concept se distinguent", () => {
    expect(am("ma-a").stufe).toBe("fahrer");
    expect(am("ma-b").stufe).toBe("mitfahrer");
    expect(am("ma-c").stufe).toBe("vorschlag");
    expect(am("ma-x").stufe).toBe("nicht_organisiert");
    expect(maFgStatusAm({ fahrgemeinschaften: [{ ...FGS[0], status: "Problem" }],
      maIdOderName: "ma-a", datum: "2026-08-10" }).stufe).toBe("problem");
  });
  it("un autre jour : rien — l'indicateur est journalier", () => {
    expect(maFgStatusAm({ fahrgemeinschaften: FGS, maIdOderName: "ma-a", datum: "2026-08-11" }).stufe)
      .toBe("nicht_organisiert");
  });
});

describe("§19.4 — la Statistik du module", () => {
  const FGS = [
    { status: "Bestätigt", baustelle: "FFM", plaetze: 4, kmErsparnis: 100, liter: 8.5, betrag: 15.3,
      mitfahrer: [{ name: "B" }, { name: "C" }], durchgefuehrt: true },
    { status: "Bestätigt", baustelle: "FFM", plaetze: 4, kmErsparnis: 50, liter: 4.2, betrag: 7.6,
      mitfahrer: [{ name: "X" }] },
    { status: "Abgelehnt", ablehnGrund: "Fahrer krank", mitfahrer: [] },
    { status: "Abgelehnt", ablehnGrund: "Fahrer krank", mitfahrer: [] },
    { status: "Beendet", mitfahrer: [] },
  ];
  it("compte, sépare estimé et CONFIRMÉ, et nomme les motifs de refus", () => {
    const st = fgStatistik(FGS, [{ id: "v1" }]);
    expect(st.vorgeschlagen).toBe(1);
    expect(st.bestaetigt).toBe(2);
    expect(st.fahrzeugeVermieden).toBe(3);
    expect(st.geschaetzt.km).toBe(150);
    expect(st.bestaetigtReal.km, "seul le trajet DURCHGEFÜHRT est réel").toBe(100);
    expect(st.ablehnGruende["Fahrer krank"]).toBe(2);
    expect(st.auslastung).toBe(0.38); // 3 passagers / 8 sièges
    expect(st.jeBaustelle["FFM"].kmErsparnis).toBe(150);
  });
});

describe("les gardes et les règles réglables", () => {
  it("une FG sans conducteur, sans passager, ou sur-capacité est refusée", () => {
    expect(fgFehler({ datum: "2026-08-10", baustelle: "X", mitfahrer: [{}] })).toMatch(/Fahrer/);
    expect(fgFehler({ datum: "2026-08-10", baustelle: "X", fahrer: { name: "A" }, mitfahrer: [] })).toMatch(/Mitfahrer/);
    expect(fgFehler({ datum: "2026-08-10", baustelle: "X", fahrer: { name: "A" },
      plaetze: 1, mitfahrer: [{ name: "B" }, { name: "C" }] })).toMatch(/Kapazität/);
    expect(fgFehler({ datum: "2026-08-10", baustelle: "X", fahrer: { name: "A" },
      plaetze: 3, mitfahrer: [{ name: "B" }] })).toBe(null);
  });
  it("les standards se complètent sans écraser la saisie", () => {
    expect(fgRegelnMitStandard(null)).toEqual(FG_REGELN_STANDARD);
    expect(fgRegelnMitStandard({ umwegMaxKm: 25 }).umwegMaxKm).toBe(25);
    expect(fgRegelnMitStandard({ umwegMaxKm: 25 }).zeitToleranzMin).toBe(60);
  });
});

// ============================================================
//  Test final 09.08 — LE TÜV SE JUGE AU JOUR DU TRAJET.
//
//  Signalé par le propriétaire en essayant d'affecter un véhicule : « il faut
//  d'abord régler la TÜV ». Le verrou existait, mais il posait la mauvaise
//  question — `sperreFn(fz)` sans date demande « expiré MAINTENANT ? ».
//  On pouvait donc planifier pour demain une voiture dont le TÜV tombe ce
//  soir. Le §9 dit « avant expiration : possible ; après : impossible », et
//  « après » se compte au jour où la voiture roule, pas au jour du clic.
//
//  Le permis, lui, était déjà jugé au bon jour (`fahrbereitAm`) — deux
//  lignes plus haut dans la même fonction. Le motif existait ; il n'avait
//  pas été appliqué au véhicule.
// ============================================================
describe("le TÜV se juge au jour du trajet, pas au jour où on regarde", () => {
  const tag = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

  it("la règle du Fuhrpark reçoit la DATE DE LA SCHICHT", () => {
    const recues = [];
    analyse({ sperreFn: (fz, wann) => { recues.push(wann); return null; } });
    expect(recues.length, "la règle doit être consultée").toBeGreaterThan(0);
    for (const w of recues) {
      expect(w instanceof Date, "une date, pas undefined").toBe(true);
      expect(tag(w), "celle du trajet — le 10.08 — et pas aujourd'hui").toBe("2026-08-10");
    }
  });

  it("une voiture dont le TÜV tombe la VEILLE du trajet est écartée", () => {
    // La règle réelle du Fuhrpark, pas un mock : expiré au 09.08, trajet le 10.
    const sperreFn = (fz, wann) => fahrzeugNutzungssperre({ ...fz, tuevBis: "2026-08-09" }, wann);
    const r = analyse({ sperreFn });
    expect(r.vorschlaege, "aucune voiture ne peut rouler le 10").toHaveLength(0);
  });

  it("et celle dont le TÜV court encore le jour du trajet reste proposable", () => {
    const sperreFn = (fz, wann) => fahrzeugNutzungssperre({ ...fz, tuevBis: "2026-08-10" }, wann);
    const r = analyse({ sperreFn });
    expect(r.vorschlaege.length, "le 10 il est encore valable — 0 jour restant, pas expiré")
      .toBeGreaterThan(0);
  });
});

// ============================================================
//  Test final 09.08 — UN NOM DE CHANTIER N'EST PAS UNE ADRESSE.
//
//  Mesuré sur la production : FINALTEST-BAU-002, créé sans adresse,
//  produisait « −3 843,4 km · 326,7 L · 588,04 € » d'économie pour DEUX
//  personnes sur UNE vacation — un chantier à 1 921 km de Saarbrücken. Les
//  distances étaient calculées contre `baustellenAdr || baustelle`, donc
//  contre le NOM quand l'adresse manquait, et les géocodeurs rendent
//  presque toujours « quelque chose ».
//
//  Le §6 fait remonter cette économie à la Statistik : un chiffre inventé
//  y aurait faussé la rentabilité du chantier.
// ============================================================
describe("sans adresse de chantier, on groupe encore mais on n'invente aucune économie", () => {
  // `dist` ne répond que si la CIBLE est une vraie adresse — comme un
  // géocodeur honnête. Si on lui passe un nom de chantier, il ne sait pas.
  const distStricte = (a, b) => (b === FFM ? 20 : null);

  it("l'économie est NULLE, pas fantaisiste, quand l'adresse manque", () => {
    const r = fgAnalyse({
      datum: "2026-08-10", baustelle: "Frankfurt West", baustellenAdr: "",
      eintraege: ["Anton", "Bruno"].map((n) => EINTRAG(n)),
      mitarbeiter: MA, zuordnungen: ZUORD, fahrzeuge: FZ, fuehrerscheine: FS,
      dist: distStricte,
    });
    for (const v of r.vorschlaege) {
      expect(v.kmErsparnis, "aucun kilomètre inventé").toBeNull();
      expect(v.betrag, "aucun euro inventé").toBeNull();
    }
  });

  it("mais le regroupement reste possible — l'économie n'est pas la raison de grouper", () => {
    const r = fgAnalyse({
      datum: "2026-08-10", baustelle: "Frankfurt West", baustellenAdr: "",
      eintraege: ["Anton", "Bruno"].map((n) => EINTRAG(n)),
      mitarbeiter: MA, zuordnungen: ZUORD, fahrzeuge: FZ, fuehrerscheine: FS,
      dist: distStricte,
    });
    expect(r.vorschlaege.length + r.alleine.length + r.ohneFahrer.length,
      "l'analyse répond quelque chose plutôt que de disparaître").toBeGreaterThan(0);
  });

  it("avec une vraie adresse, l'économie revient — la correction ne casse pas le calcul", () => {
    const r = analyse({});
    const chiffres = r.vorschlaege.filter((v) => v.kmErsparnis != null);
    expect(chiffres.length, "adresse connue → économie chiffrée").toBeGreaterThan(0);
  });
});
