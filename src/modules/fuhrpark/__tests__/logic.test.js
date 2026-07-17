// Tests de la logique pure Fuhrpark (P3 « fahrzeuge embryonnaire ») :
// TÜV-Ampel, Verbrauch effectif (fiche > Einstellung > Standard — Auto ET
// Bus einstellbar, Wortlaut 17.07), validation du formulaire, Zuordnung
// historisée (miroir du trigger serveur) et liste résolue pour l'Anfrage.
import { describe, it, expect } from "vitest";
import {
  FAHRZEUG_STATUS, VERBRAUCH_STANDARD, statusInfo, tuevInfo,
  effektiverVerbrauch, einstellungenFehler, kennzeichenNorm, fahrzeugFehler,
  zuordnungenAktualisiert, historieVon, fahrzeugeSortiert, listeFuerAnfrage,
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
