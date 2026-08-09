// Tests de la logique pure Fuhrpark (P3 « fahrzeuge embryonnaire ») :
// TÜV-Ampel, Verbrauch effectif (fiche > Einstellung > Standard — Auto ET
// Bus einstellbar, Wortlaut 17.07), validation du formulaire, Zuordnung
// historisée (miroir du trigger serveur) et liste résolue pour l'Anfrage.
import { describe, it, expect } from "vitest";
import {
  FAHRZEUG_STATUS, VERBRAUCH_STANDARD, statusInfo, tuevInfo, fahrzeugNutzungssperre,
  effektiverVerbrauch, einstellungenFehler, kennzeichenNorm, fahrzeugFehler,
  zuordnungenAktualisiert, historieVon, fahrzeugeSortiert, listeFuerAnfrage,
  WARTUNG_WARNUNG, tuevWartungInfo, wartungFaellig,
  EREIGNIS_TYPEN, ereignisTypLabel, ereignisFehler, ereignisseAngereichert, ereignisseKosten,
  KFZ_KOSTEN_ART, kfzKostenArtLabel, kfzKostenFehler, kfzKostenSumme, kfzKostenNachArt, kfzKostenAngereichert,
  fahrtenJeFahrzeug,
  mitarbeiterFuerFahrzeugAm, fahrzeugFuerMitarbeiterAm,
  zuordnungMitPeriode, zuordnungPeriodeFehler, periodeBearbeiten, periodeLoeschen,
} from "../logic.js";

const NOW = new Date("2026-07-17T10:00:00");
const inTagen = (t) => {
  const d = new Date(NOW.getTime() + t * 86400000);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

describe("statusInfo — chip couleur par statut", () => {
  it("couvre les 4 statuts de l'enum", () => {
    expect(FAHRZEUG_STATUS).toHaveLength(4);
    expect(statusInfo("verfuegbar").farbe).toBe("gruen");
    expect(statusInfo("unterwegs").farbe).toBe("blau");
    expect(statusInfo("werkstatt")).toEqual({ farbe: "orange", label: "Werkstatt" });
    expect(statusInfo("stillgelegt").farbe).toBe("grau");
  });
  it("statut inconnu → verfügbar (robuste)", () => {
    expect(statusInfo(undefined).farbe).toBe("gruen");
  });
});

describe("tuevInfo — Ampel J-30/J-7 (comme les documents §4.3)", () => {
  it("vert au-delà de 30 jours", () => {
    expect(tuevInfo(inTagen(420), NOW)).toMatchObject({ stufe: "ok", farbe: "gruen" });
    expect(tuevInfo(inTagen(31), NOW).farbe).toBe("gruen");
  });
  it("orange ≤ 30 jours", () => {
    expect(tuevInfo(inTagen(30), NOW)).toMatchObject({ stufe: "bald", farbe: "orange", tage: 30 });
    expect(tuevInfo(inTagen(21), NOW).tage).toBe(21);
    expect(tuevInfo(inTagen(8), NOW).farbe).toBe("orange");
  });
  it("rouge ≤ 7 jours, le jour J compris", () => {
    expect(tuevInfo(inTagen(7), NOW)).toMatchObject({ stufe: "dringend", farbe: "rot" });
    expect(tuevInfo(inTagen(0), NOW)).toMatchObject({ stufe: "dringend", tage: 0 });
  });
  it("dépassé → abgelaufen, jours négatifs", () => {
    expect(tuevInfo(inTagen(-3), NOW)).toMatchObject({ stufe: "abgelaufen", farbe: "rot", tage: -3 });
  });
  it("289 : fahrzeugNutzungssperre bloque un TÜV expiré, pas un TÜV valide", () => {
    expect(fahrzeugNutzungssperre({ tuevBis: inTagen(-1) }, NOW)).toBeTruthy();
    expect(fahrzeugNutzungssperre({ tuevBis: inTagen(10) }, NOW)).toBe(null); // dringend mais valide
    expect(fahrzeugNutzungssperre({ tuevBis: inTagen(100) }, NOW)).toBe(null);
    expect(fahrzeugNutzungssperre({ tuevBis: null }, NOW)).toBe(null); // sans date → pas de blocage
  });
  it("sans date ou date invalide → null (pas de badge)", () => {
    expect(tuevInfo(null, NOW)).toBe(null);
    expect(tuevInfo("kaputt", NOW)).toBe(null);
  });
});

describe("effektiverVerbrauch — fiche > Einstellung > Standard (Auto ET Bus)", () => {
  it("la fiche véhicule a toujours priorité", () => {
    expect(effektiverVerbrauch({ typ: "auto", verbrauch: 6.8 }, { verbrauchAuto: 9 }))
      .toEqual({ wert: 6.8, quelle: "fahrzeug", typ: "auto" });
  });
  it("Bus sans valeur propre → Einstellung programmée (Wortlaut : Bus einstellbar)", () => {
    expect(effektiverVerbrauch({ typ: "bus", verbrauch: null }, { verbrauchBus: 12.5 }))
      .toEqual({ wert: 12.5, quelle: "einstellung", typ: "bus" });
  });
  it("Auto sans valeur propre → Einstellung programmée (Wortlaut : Auto AUSSI einstellbar)", () => {
    expect(effektiverVerbrauch({ typ: "auto" }, { verbrauchAuto: 7.9 }))
      .toEqual({ wert: 7.9, quelle: "einstellung", typ: "auto" });
  });
  it("sans fiche ni Einstellung → Standard serveur (Auto 8 / Bus 12)", () => {
    expect(effektiverVerbrauch({ typ: "auto" }, {})).toEqual({ wert: 8, quelle: "standard", typ: "auto" });
    expect(effektiverVerbrauch({ typ: "bus" }, {})).toEqual({ wert: 12, quelle: "standard", typ: "bus" });
    expect(VERBRAUCH_STANDARD).toEqual({ auto: 8, bus: 12 });
  });
  it("valeurs invalides (0, négatif) ignorées au profit du niveau suivant", () => {
    expect(effektiverVerbrauch({ typ: "auto", verbrauch: 0 }, { verbrauchAuto: -2 }).wert).toBe(8);
  });
});

describe("einstellungenFehler — panneau Verbrauch", () => {
  it("null (= Standard) et nombres > 0 valides", () => {
    expect(einstellungenFehler({ verbrauchAuto: null, verbrauchBus: 12.5 })).toBe(null);
    expect(einstellungenFehler({})).toBe(null);
  });
  it("0 ou négatif refusé", () => {
    expect(einstellungenFehler({ verbrauchAuto: 0 })).toMatch(/größer 0/);
    expect(einstellungenFehler({ verbrauchBus: -1 })).toMatch(/größer 0/);
  });
});

describe("fahrzeugFehler — validation du formulaire", () => {
  const ok = { kennzeichen: "GG-JS 123", typ: "auto" };
  it("véhicule minimal valide", () => {
    expect(fahrzeugFehler(ok)).toBe(null);
  });
  it("Kennzeichen Pflicht + typ Pflicht", () => {
    expect(fahrzeugFehler({ typ: "auto" })).toBe("Kennzeichen ist Pflicht");
    expect(fahrzeugFehler({ kennzeichen: "X", typ: "lkw" })).toBe("Fahrzeugtyp wählen");
  });
  it("Verbrauch optionnel mais > 0 si renseigné", () => {
    expect(fahrzeugFehler({ ...ok, verbrauch: 7.5 })).toBe(null);
    expect(fahrzeugFehler({ ...ok, verbrauch: "" })).toBe(null);
    expect(fahrzeugFehler({ ...ok, verbrauch: 0 })).toMatch(/größer 0/);
  });
  it("statut hors enum refusé", () => {
    expect(fahrzeugFehler({ ...ok, status: "verschollen" })).toBe("Unbekannter Status");
  });
  it("unicité du Kennzeichen (insensible casse/espaces), soi-même exclu", () => {
    const vorhandene = [{ id: "f1", kennzeichen: "GG-JS 123" }];
    expect(fahrzeugFehler({ kennzeichen: "gg-js  123", typ: "bus" }, vorhandene))
      .toBe("Kennzeichen bereits vergeben");
    expect(fahrzeugFehler({ id: "f1", kennzeichen: "GG-JS 123", typ: "auto" }, vorhandene)).toBe(null);
    expect(kennzeichenNorm("  gg-js 88 ")).toBe("GG-JS 88");
  });
});

describe("zuordnungenAktualisiert — Zuordnung HISTORISÉE (miroir du trigger)", () => {
  const t1 = "2026-07-01T08:00:00Z", t2 = "2026-07-17T08:00:00Z";
  it("un changement clôt la période ouverte et en ouvre une nouvelle", () => {
    const zu = [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "m1", von: t1, bis: null }];
    const neu = zuordnungenAktualisiert(zu, { id: "z2", fahrzeugId: "f1", mitarbeiterId: "m2", mitarbeiterName: "M2" }, t2);
    expect(neu.find((z) => z.id === "z1").bis).toBe(t2);
    expect(neu.find((z) => z.id === "z2")).toMatchObject({ mitarbeiterId: "m2", von: t2, bis: null });
  });
  it("mitarbeiterId null = freigeben — clôt sans rouvrir", () => {
    const zu = [{ id: "z1", fahrzeugId: "f1", mitarbeiterId: "m1", von: t1, bis: null }];
    const neu = zuordnungenAktualisiert(zu, { id: "z2", fahrzeugId: "f1", mitarbeiterId: null }, t2);
    expect(neu).toHaveLength(1);
    expect(neu[0].bis).toBe(t2);
  });
  it("ne touche pas les périodes des AUTRES véhicules ni les périodes closes", () => {
    const zu = [
      { id: "z1", fahrzeugId: "f1", mitarbeiterId: "m1", von: t1, bis: t1 },
      { id: "z2", fahrzeugId: "f2", mitarbeiterId: "m2", von: t1, bis: null },
    ];
    const neu = zuordnungenAktualisiert(zu, { id: "z3", fahrzeugId: "f1", mitarbeiterId: "m3" }, t2);
    expect(neu.find((z) => z.id === "z1").bis).toBe(t1);
    expect(neu.find((z) => z.id === "z2").bis).toBe(null);
  });
  it("historieVon : période ouverte d'abord, puis les plus récentes", () => {
    const zu = [
      { id: "a", fahrzeugId: "f1", mitarbeiterId: "m1", von: "2026-01-01", bis: "2026-03-01" },
      { id: "b", fahrzeugId: "f1", mitarbeiterId: "m2", von: "2026-03-01", bis: null },
      { id: "c", fahrzeugId: "f1", mitarbeiterId: "m0", von: "2025-06-01", bis: "2026-01-01" },
      { id: "d", fahrzeugId: "f9", mitarbeiterId: "mx", von: "2026-05-01", bis: null },
    ];
    expect(historieVon(zu, "f1").map((z) => z.id)).toEqual(["b", "a", "c"]);
  });
});

// ============================================================
//  Corrections 2 — Zuordnung par PÉRIODE PRÉCISE (Wortlaut §126)
// ============================================================
describe("Zuordnung par période précise — lookup date-exact + saisie/édition", () => {
  const zu = [
    { id: "a", fahrzeugId: "f1", mitarbeiterId: "m0", mitarbeiterName: "M0", von: "2026-01-01", bis: "2026-03-01" },
    { id: "b", fahrzeugId: "f1", mitarbeiterId: "m1", mitarbeiterName: "M1", von: "2026-03-01", bis: null },
    { id: "c", fahrzeugId: "f2", mitarbeiterId: "m2", mitarbeiterName: "M2", von: "2026-02-01", bis: null },
  ];
  it("mitarbeiterFuerFahrzeugAm : bonne période selon la date (bascule au jour de von)", () => {
    expect(mitarbeiterFuerFahrzeugAm(zu, "f1", "2026-02-15").mitarbeiterId).toBe("m0");
    expect(mitarbeiterFuerFahrzeugAm(zu, "f1", "2026-06-01").mitarbeiterId).toBe("m1");
    // jour de bascule : la période la plus récemment ouverte gagne
    expect(mitarbeiterFuerFahrzeugAm(zu, "f1", "2026-03-01").mitarbeiterId).toBe("m1");
    expect(mitarbeiterFuerFahrzeugAm(zu, "f1", "2025-12-01")).toBe(null); // avant toute période
  });
  it("fahrzeugFuerMitarbeiterAm : véhicule du MA à une date donnée", () => {
    expect(fahrzeugFuerMitarbeiterAm(zu, "m1", "2026-06-01")).toBe("f1");
    expect(fahrzeugFuerMitarbeiterAm(zu, "m0", "2026-02-15")).toBe("f1");
    expect(fahrzeugFuerMitarbeiterAm(zu, "m0", "2026-06-01")).toBe(null); // sa période est close
    expect(fahrzeugFuerMitarbeiterAm(zu, "m2", "2026-06-01")).toBe("f2");
  });
  it("zuordnungPeriodeFehler : MA + von obligatoires, von ≤ bis", () => {
    expect(zuordnungPeriodeFehler({ von: "2026-07-01" })).toBe("Mitarbeiter wählen");
    expect(zuordnungPeriodeFehler({ mitarbeiterId: "m1" })).toBe("Von-Datum ist Pflicht");
    expect(zuordnungPeriodeFehler({ mitarbeiterId: "m1", von: "2026-07-10", bis: "2026-07-01" })).toMatch(/Bis muss/);
    expect(zuordnungPeriodeFehler({ mitarbeiterId: "m1", von: "2026-07-01", bis: "2026-07-10" })).toBe(null);
    expect(zuordnungPeriodeFehler({ mitarbeiterId: "m1", von: "2026-07-01" })).toBe(null);
  });
  it("zuordnungMitPeriode : période OUVERTE clôt la période courante à von", () => {
    const neu = zuordnungMitPeriode(zu, { id: "d", fahrzeugId: "f1", mitarbeiterId: "m3", mitarbeiterName: "M3", von: "2026-08-01", bis: null });
    expect(neu.find((z) => z.id === "b").bis).toBe("2026-08-01"); // ancienne période fermée
    expect(neu.find((z) => z.id === "d")).toMatchObject({ mitarbeiterId: "m3", von: "2026-08-01", bis: null });
  });
  it("zuordnungMitPeriode : période BORNÉE = ajout historique, ne ferme pas l'ouverte", () => {
    const neu = zuordnungMitPeriode(zu, { id: "e", fahrzeugId: "f1", mitarbeiterId: "m9", von: "2025-06-01", bis: "2025-12-01" });
    expect(neu.find((z) => z.id === "b").bis).toBe(null); // période courante intacte
    expect(neu.find((z) => z.id === "e")).toMatchObject({ von: "2025-06-01", bis: "2025-12-01" });
  });
  it("periodeBearbeiten / periodeLoeschen", () => {
    const edit = periodeBearbeiten(zu, "a", { bis: "2026-04-01" });
    expect(edit.find((z) => z.id === "a").bis).toBe("2026-04-01");
    const del = periodeLoeschen(zu, "a");
    expect(del.some((z) => z.id === "a")).toBe(false);
    expect(del).toHaveLength(2);
  });
});

describe("fahrtenJeFahrzeug — affectation date-exacte via zuordnungen (Wortlaut §126)", () => {
  const fahrzeuge = [
    { id: "fz-a", kennzeichen: "A 1", typ: "auto", mitarbeiterId: "m1", status: "verfuegbar" },
    { id: "fz-b", kennzeichen: "B 1", typ: "auto", mitarbeiterId: null, status: "verfuegbar" },
  ];
  const mitarbeiter = [{ id: "m1", name: "Daniel Hebinger" }];
  // Daniel conduisait fz-b jusqu'au 10.07, puis fz-a à partir du 11.07.
  const zuordnungen = [
    { id: "z1", fahrzeugId: "fz-b", mitarbeiterId: "m1", von: "2026-06-01", bis: "2026-07-10" },
    { id: "z2", fahrzeugId: "fz-a", mitarbeiterId: "m1", von: "2026-07-11", bis: null },
  ];
  it("une Fahrt plan rejoint le véhicule VALIDE À LA DATE, pas le courant", () => {
    const einsaetze = [
      { id: "s1", name: "Daniel Hebinger", auto: true, baustelle: "Alt", datumIso: "2026-07-05" }, // → fz-b
      { id: "s2", name: "Daniel Hebinger", auto: true, baustelle: "Neu", datumIso: "2026-07-15" }, // → fz-a
    ];
    const r = fahrtenJeFahrzeug({ fahrzeuge, mitarbeiter, einsaetze, anfragen: [], zuordnungen, periode: "monat", ankerIso: "2026-07-15T00:00:00Z" });
    const a = r.find((x) => x.fahrzeug.id === "fz-a");
    const b = r.find((x) => x.fahrzeug.id === "fz-b");
    expect(b.fahrten.map((f) => f.nach)).toEqual(["Alt"]);   // 05.07 → fz-b
    expect(a.fahrten.map((f) => f.nach)).toEqual(["Neu"]);   // 15.07 → fz-a
  });
  it("sans zuordnungen → repli sur l'affectation courante (rétrocompat)", () => {
    const einsaetze = [{ id: "s1", name: "Daniel Hebinger", auto: true, baustelle: "X", datumIso: "2026-07-05" }];
    const r = fahrtenJeFahrzeug({ fahrzeuge, mitarbeiter, einsaetze, anfragen: [], periode: "monat", ankerIso: "2026-07-15T00:00:00Z" });
    expect(r.find((x) => x.fahrzeug.id === "fz-a").fahrten).toHaveLength(1); // fz-a = courant de m1
  });
});

describe("fahrzeugeSortiert & listeFuerAnfrage — ce que voient Stepper ④ et Leitstand", () => {
  const fahrzeuge = [
    { id: "f-still", kennzeichen: "AA-X 1", typ: "auto", status: "stillgelegt" },
    { id: "f-bus", kennzeichen: "GG-JS 88", typ: "bus", verbrauch: null, status: "verfuegbar", mitarbeiterId: "m1" },
    { id: "f-auto", kennzeichen: "GG-JS 214", name: "VW Caddy", typ: "auto", verbrauch: 7.5, status: "werkstatt" },
  ];
  it("tri : stillgelegt en queue, sinon Kennzeichen alphabétique", () => {
    expect(fahrzeugeSortiert(fahrzeuge).map((f) => f.id)).toEqual(["f-bus", "f-auto", "f-still"]);
  });
  it("stillgelegt exclu de la liste d'Anfrage ; Werkstatt reste visible", () => {
    const l = listeFuerAnfrage(fahrzeuge, {});
    expect(l.map((f) => f.id)).toEqual(["f-bus", "f-auto"]);
    expect(l[1].status).toBe("werkstatt");
  });
  it("Verbrauch DÉJÀ résolu : le Bus programmé arrive tel quel dans le calcul", () => {
    const l = listeFuerAnfrage(fahrzeuge, { verbrauchBus: 12.5 });
    const bus = l.find((f) => f.id === "f-bus");
    expect(bus.verbrauch).toBe(12.5);
    expect(bus.verbrauchQuelle).toBe("einstellung");
    expect(bus.mitarbeiterId).toBe("m1");
    const auto = l.find((f) => f.id === "f-auto");
    expect(auto.verbrauch).toBe(7.5);
    expect(auto.verbrauchQuelle).toBe("fahrzeug");
  });
});

// ============================================================
//  P5 — TÜV & Wartung (rappels J-60 / J-30)
// ============================================================
describe("tuevWartungInfo — fenêtre J-60/J-30 (radar Fuhrpark)", () => {
  it("vert au-delà de 60 jours", () => {
    expect(WARTUNG_WARNUNG).toEqual({ bald: 60, dringend: 30 });
    expect(tuevWartungInfo(inTagen(90), NOW)).toMatchObject({ stufe: "ok", farbe: "gruen" });
    expect(tuevWartungInfo(inTagen(61), NOW).farbe).toBe("gruen");
  });
  it("orange ≤ 60 jours (bald)", () => {
    expect(tuevWartungInfo(inTagen(60), NOW)).toMatchObject({ stufe: "bald", farbe: "orange", tage: 60 });
    expect(tuevWartungInfo(inTagen(31), NOW).farbe).toBe("orange");
  });
  it("rouge ≤ 30 jours (dringend) ou dépassé", () => {
    expect(tuevWartungInfo(inTagen(30), NOW)).toMatchObject({ stufe: "dringend", farbe: "rot", tage: 30 });
    expect(tuevWartungInfo(inTagen(-5), NOW)).toMatchObject({ stufe: "abgelaufen", farbe: "rot", tage: -5 });
  });
  it("sans date → null", () => {
    expect(tuevWartungInfo(null, NOW)).toBe(null);
  });
});

describe("wartungFaellig — véhicules dans la fenêtre, plus urgent d'abord", () => {
  const fahrzeuge = [
    { id: "ok", kennzeichen: "A 1", status: "verfuegbar", tuevBis: inTagen(200) },
    { id: "bald", kennzeichen: "A 2", status: "verfuegbar", tuevBis: inTagen(45) },
    { id: "dringend", kennzeichen: "A 3", status: "verfuegbar", tuevBis: inTagen(10) },
    { id: "weg", kennzeichen: "A 4", status: "stillgelegt", tuevBis: inTagen(-3) },
    { id: "kein", kennzeichen: "A 5", status: "verfuegbar", tuevBis: null },
  ];
  it("exclut > 60 j et sans date ; trie par urgence ; stillgelegt en queue", () => {
    const r = wartungFaellig(fahrzeuge, NOW);
    // dringend (10) < bald (45) < abgelaufen mais stillgelegt en queue
    expect(r.map((x) => x.fahrzeug.id)).toEqual(["dringend", "bald", "weg"]);
    expect(r[0].tuev.stufe).toBe("dringend");
  });
});

// ============================================================
//  P5 — Ereignisse (Panne / Unfall / Wartung / TÜV)
// ============================================================
describe("Ereignisse — validation, enrichissement, coûts", () => {
  const fahrzeuge = [{ id: "f1", kennzeichen: "GG-JS 1", name: "Caddy" }, { id: "f2", kennzeichen: "GG-JS 2" }];
  it("EREIGNIS_TYPEN couvre les types annoncés (Panne/Unfall/Wartung/TÜV)", () => {
    expect(EREIGNIS_TYPEN).toEqual(["panne", "unfall", "wartung", "tuev", "sonstiges"]);
    expect(ereignisTypLabel("unfall")).toBe("Unfall");
  });
  it("ereignisFehler : Fahrzeug/typ/date/description obligatoires, coût ≥ 0", () => {
    expect(ereignisFehler({ typ: "panne", datum: "2026-07-01", beschreibung: "x" })).toBe("Fahrzeug wählen");
    expect(ereignisFehler({ fahrzeugId: "f1", typ: "xx", datum: "2026-07-01", beschreibung: "x" })).toBe("Ereignistyp wählen");
    expect(ereignisFehler({ fahrzeugId: "f1", typ: "panne", beschreibung: "x" })).toBe("Datum ist Pflicht");
    expect(ereignisFehler({ fahrzeugId: "f1", typ: "panne", datum: "2026-07-01", beschreibung: " " })).toBe("Beschreibung ist Pflicht");
    expect(ereignisFehler({ fahrzeugId: "f1", typ: "panne", datum: "2026-07-01", beschreibung: "x", kosten: -1 })).toMatch(/negativ/);
    expect(ereignisFehler({ fahrzeugId: "f1", typ: "panne", datum: "2026-07-01", beschreibung: "x", kosten: 100 })).toBe(null);
  });
  it("ereignisseAngereichert : kennzeichen joint, filtre par véhicule, tri décroissant", () => {
    const er = [
      { id: "e1", fahrzeugId: "f1", typ: "panne", datum: "2026-05-01", beschreibung: "a", kosten: 100 },
      { id: "e2", fahrzeugId: "f1", typ: "unfall", datum: "2026-07-01", beschreibung: "b", kosten: 50 },
      { id: "e3", fahrzeugId: "f2", typ: "wartung", datum: "2026-06-01", beschreibung: "c", kosten: 30 },
    ];
    const alle = ereignisseAngereichert(er, fahrzeuge);
    expect(alle.map((e) => e.id)).toEqual(["e2", "e3", "e1"]); // plus récent d'abord
    expect(alle[0].kennzeichen).toBe("GG-JS 1");
    const nurF1 = ereignisseAngereichert(er, fahrzeuge, "f1");
    expect(nurF1.map((e) => e.id)).toEqual(["e2", "e1"]);
    expect(ereignisseKosten(er)).toBe(180);
  });
});

// ============================================================
//  P5 — Kfz-Kosten (Steuer / Versicherung / Leasing / Reparatur)
// ============================================================
describe("Kfz-Kosten — validation, sommes, regroupements", () => {
  const fahrzeuge = [{ id: "f1", kennzeichen: "GG-JS 1", name: "Caddy" }];
  it("KFZ_KOSTEN_ART couvre les 4 arten annoncées", () => {
    expect(KFZ_KOSTEN_ART).toContain("kfz_steuer");
    expect(KFZ_KOSTEN_ART).toContain("versicherung");
    expect(KFZ_KOSTEN_ART).toContain("leasing");
    expect(KFZ_KOSTEN_ART).toContain("reparatur");
    expect(kfzKostenArtLabel("kfz_steuer")).toBe("Kfz-Steuer");
  });
  it("kfzKostenFehler : art valide + Betrag ≥ 0 obligatoire", () => {
    expect(kfzKostenFehler({ art: "xx", betrag: 10 })).toBe("Kostenart wählen");
    expect(kfzKostenFehler({ art: "leasing" })).toBe("Betrag ist Pflicht");
    expect(kfzKostenFehler({ art: "leasing", betrag: -5 })).toMatch(/negativ/);
    expect(kfzKostenFehler({ art: "leasing", betrag: 420 })).toBe(null);
  });
  it("somme, regroupement par art et enrichissement kennzeichen", () => {
    const pos = [
      { id: "k1", art: "kfz_steuer", fahrzeugId: "f1", betrag: 168, datum: "2026-05-01" },
      { id: "k2", art: "reparatur", fahrzeugId: "f1", betrag: 210, datum: "2026-07-01" },
      { id: "k3", art: "kfz_steuer", fahrzeugId: null, betrag: 32, datum: "2026-06-01" },
    ];
    expect(kfzKostenSumme(pos)).toBe(410);
    expect(kfzKostenNachArt(pos)).toEqual({ kfz_steuer: 200, reparatur: 210 });
    const rows = kfzKostenAngereichert(pos, fahrzeuge);
    expect(rows.map((r) => r.id)).toEqual(["k2", "k3", "k1"]); // plus récent d'abord
    expect(rows.find((r) => r.id === "k1").kennzeichen).toBe("GG-JS 1");
  });
});

// ============================================================
//  P5 — Fahrten je Fahrzeug (Einsatzplan + Anfragen genehmigt)
// ============================================================
describe("fahrtenJeFahrzeug — reconstitution depuis Einsatzplan + Anfragen", () => {
  const fahrzeuge = [
    { id: "fz-a", kennzeichen: "A 1", typ: "auto", mitarbeiterId: "m1", status: "verfuegbar" },
    { id: "fz-b", kennzeichen: "B 1", typ: "bus", mitarbeiterId: null, status: "verfuegbar" },
  ];
  const mitarbeiter = [{ id: "m1", name: "Daniel Hebinger" }, { id: "m2", name: "Mesut Akbas" }];
  const anker = "2026-07-15T10:00:00Z";

  it("Anfrage genehmigt avec fahrzeugId → Fahrt (km & Betrag) ; non-genehmigt ignorée", () => {
    const anfragen = [
      { id: "a1", status: "angenommen", fahrzeugId: "fz-a", name: "Daniel Hebinger", createdAt: "2026-07-14T08:00:00Z",
        startAdresse: "Start", zielAdresse: "Ziel", kmBerechnet: 120, betragFreigegeben: 24, besonderheit: true, besonderheitGrund: "Material" },
      { id: "a2", status: "eingereicht", fahrzeugId: "fz-a", name: "Daniel Hebinger", createdAt: "2026-07-14T09:00:00Z", kmBerechnet: 50 },
    ];
    const r = fahrtenJeFahrzeug({ fahrzeuge, mitarbeiter, einsaetze: [], anfragen, periode: "monat", ankerIso: anker });
    const a = r.find((x) => x.fahrzeug.id === "fz-a");
    expect(a.fahrten).toHaveLength(1);
    expect(a.fahrten[0]).toMatchObject({ quelle: "anfrage", km: 120, betrag: 24, besonderheit: true });
    expect(a.summe).toEqual({ anzahl: 1, km: 120, betrag: 24 });
  });

  it("Einsatzplan : Einsatz mit Auto → véhicule zugeordnet du MA (sans km)", () => {
    const einsaetze = [
      { id: "s1", name: "Daniel Hebinger", auto: true, baustelle: "Bruchsal", datumIso: "2026-07-15" },
      { id: "s2", name: "Mesut Akbas", auto: true, baustelle: "Mannheim", datumIso: "2026-07-15" }, // Mesut = pas de véhicule → ignoré
      { id: "s3", name: "Daniel Hebinger", auto: false, baustelle: "X", datumIso: "2026-07-15" },   // ohne Auto → ignoré
    ];
    const r = fahrtenJeFahrzeug({ fahrzeuge, mitarbeiter, einsaetze, anfragen: [], periode: "monat", ankerIso: anker });
    const a = r.find((x) => x.fahrzeug.id === "fz-a");
    expect(a.fahrten).toHaveLength(1);
    expect(a.fahrten[0]).toMatchObject({ quelle: "plan", nach: "Bruchsal", km: null });
    // Mesut n'a aucun véhicule zugeordnet → aucune Fahrt sur fz-b
    expect(r.find((x) => x.fahrzeug.id === "fz-b").fahrten).toHaveLength(0);
  });

  it("Anfrage sur une Schicht masque la ligne plan de même schichtId (pas de doublon)", () => {
    const anfragen = [{ id: "a1", status: "abgeschlossen", fahrzeugId: "fz-a", name: "Daniel Hebinger",
      schichtId: "s1", createdAt: "2026-07-15T08:00:00Z", kmBerechnet: 80, betragFreigegeben: 12 }];
    const einsaetze = [{ id: "s1", name: "Daniel Hebinger", auto: true, baustelle: "Bruchsal", datumIso: "2026-07-15" }];
    const r = fahrtenJeFahrzeug({ fahrzeuge, mitarbeiter, einsaetze, anfragen, periode: "monat", ankerIso: anker });
    const a = r.find((x) => x.fahrzeug.id === "fz-a");
    expect(a.fahrten).toHaveLength(1); // une seule, via l'Anfrage
    expect(a.fahrten[0].quelle).toBe("anfrage");
  });

  it("filtre de période : une Fahrt hors semaine est exclue en périodicité 'woche'", () => {
    const anfragen = [
      { id: "a1", status: "angenommen", fahrzeugId: "fz-a", name: "Daniel Hebinger", createdAt: "2026-07-15T08:00:00Z", kmBerechnet: 10, betragFreigegeben: 2 },
      { id: "a2", status: "angenommen", fahrzeugId: "fz-a", name: "Daniel Hebinger", createdAt: "2026-06-01T08:00:00Z", kmBerechnet: 99, betragFreigegeben: 9 },
    ];
    const r = fahrtenJeFahrzeug({ fahrzeuge, mitarbeiter, einsaetze: [], anfragen, periode: "woche", ankerIso: anker });
    const a = r.find((x) => x.fahrzeug.id === "fz-a");
    expect(a.fahrten.map((f) => f.id)).toEqual(["a1"]);
  });
});

// ============================================================
//  Test final 09.08 — LA DATE DE TÜV DOIT VOYAGER AVEC LE VÉHICULE.
//
//  Mesuré en production : dans la Kraftstoff-Anfrage, étape ④, le véhicule
//  DA-ERB 550 — TÜV expiré depuis février, fiche Fuhrpark portant « darf nicht
//  genutzt/zugeordnet werden » — était proposé sans un mot.
//
//  L'avertissement existe pourtant, écrit et traduit, à deux endroits de la
//  même ligne : « · ⛔ TÜV » et « TÜV abgelaufen — bitte melden ». Le
//  commentaire de fahrzeugNutzungssperre l'annonce même noir sur blanc : « on
//  avertit à la sélection dans la Kraftstoff-Anfrage ». Il se calcule depuis
//  `f.tuevBis` — que `listeFuerAnfrage` ne recopiait pas. La condition ne
//  pouvait donc jamais être vraie : une règle sans son entrée.
//
//  Ce banc tient les deux bouts ensemble : la projection porte la date, ET
//  cette date suffit à déclencher le verdict que l'écran affiche.
// ============================================================
describe("la liste de l'étape ④ porte de quoi avertir sur le TÜV", () => {
  const parc = [
    { id: "a", kennzeichen: "DA-ERB 550", typ: "auto", status: "verfuegbar", tuevBis: "2020-02-01" },
    { id: "b", kennzeichen: "DA-AB 1100", typ: "auto", status: "verfuegbar", tuevBis: "2099-01-01" },
    { id: "c", kennzeichen: "DA-AB 1130", typ: "auto", status: "verfuegbar" },
  ];

  it("recopie la date de chaque véhicule", () => {
    const l = listeFuerAnfrage(parc);
    expect(l.find((f) => f.id === "a").tuevBis).toBe("2020-02-01");
    expect(l.find((f) => f.id === "b").tuevBis).toBe("2099-01-01");
  });

  it("null — jamais undefined — quand aucune date n'est saisie", () => {
    expect(listeFuerAnfrage(parc).find((f) => f.id === "c").tuevBis).toBeNull();
  });

  it("et cette date suffit à l'écran pour dire « abgelaufen »", () => {
    // C'est exactement le calcul de KraftstoffAnfrage.jsx à la sélection.
    const l = listeFuerAnfrage(parc);
    const stufe = (id) => {
      const t = tuevInfo(l.find((f) => f.id === id).tuevBis);
      return t && t.stufe;
    };
    expect(stufe("a"), "le véhicule interdit doit être signalé").toBe("abgelaufen");
    expect(stufe("b")).toBe("ok");
    expect(stufe("c"), "sans date, on n'invente pas d'alarme").toBeNull();
  });
});
