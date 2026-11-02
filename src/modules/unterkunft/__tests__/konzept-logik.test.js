// ============================================================
//  UNTERKUNFT — le modèle global du concept 07.08, logique pure.
//  (docs/KONZEPT-UNTERKUNFT-2026-08-07.md)
//
//  Ici se vérifient les quatre piliers : la capacité globale (§8),
//  la détection du besoin (§6), les quatre valeurs de coût (§13),
//  et la répartition multi-Baustellen (§14).
// ============================================================
import { describe, it, expect } from "vitest";
import {
  UNTERKUNFT_STATUS, ZAHLUNG_STATUS, REGELN_STANDARD, regelnMitStandard,
  zeitraumUeberlappt, naechteImMonat, kapazitaetsBilanz, unterkunftStatus,
  maBedarfStufe, bedarfJeBaustelle, maHausStatus,
  vertragAktivAm, sollKostenMonat, sollIstLeerstand, kostenProNacht,
  aufteilungJeBaustelle, zahlungStatus, zahlungDifferenz, kuendigungsDeadline,
  zuordnungFehler, vertragFehler, zahlungFehler,
} from "../logic.js";

const HAUS = { id: "uk-1", name: "Pension Speyer", plaetze: 10, kostenMonat: 3000 };
const Z = (o = {}) => ({ id: "z-1", unterkunftId: "uk-1", baustelle: "Speyer Bf",
  von: "2026-08-01", bis: "2026-08-31", geplant: 6, tatsaechlich: 6, ...o });

describe("les périodes et les nuits", () => {
  it("deux périodes bornées se chevauchent aux bornes incluses", () => {
    expect(zeitraumUeberlappt("2026-08-01", "2026-08-10", "2026-08-10", "2026-08-20")).toBe(true);
    expect(zeitraumUeberlappt("2026-08-01", "2026-08-09", "2026-08-10", "2026-08-20")).toBe(false);
  });
  it("une période sans fin reste ouverte", () => {
    expect(zeitraumUeberlappt("2026-08-01", "", "2027-01-01", "2027-01-31")).toBe(true);
  });
  it("sans date de début, pas de chevauchement inventé", () => {
    expect(zeitraumUeberlappt("", "", "2026-08-01", "2026-08-31")).toBe(false);
  });
  it("les nuits d'un mois se comptent bornes incluses", () => {
    expect(naechteImMonat("2026-08-01", "2026-08-31", "2026-08")).toBe(31);
    expect(naechteImMonat("2026-08-10", "2026-08-12", "2026-08")).toBe(3);
  });
  it("une période ouverte remplit le mois jusqu'au bout", () => {
    expect(naechteImMonat("2026-08-15", "", "2026-08")).toBe(17);
  });
  it("un mois hors période compte zéro", () => {
    expect(naechteImMonat("2026-09-01", "2026-09-30", "2026-08")).toBe(0);
  });
});

describe("§8 — Kapazität − untergebracht = frei", () => {
  it("l'exemple du concept : 10 places, 6 hébergés → 4 libres", () => {
    const b = kapazitaetsBilanz(HAUS, [Z()], "2026-08-15");
    expect(b).toMatchObject({ kapazitaet: 10, geplant: 6, tatsaechlich: 6, frei: 4 });
  });
  it("deux Baustellen sous le même toit s'ADDITIONNENT", () => {
    const b = kapazitaetsBilanz(HAUS, [Z(), Z({ id: "z-2", baustelle: "Worms", geplant: 3, tatsaechlich: 2 })], "2026-08-15");
    expect(b.geplant).toBe(9);
    expect(b.tatsaechlich).toBe(8);
    expect(b.frei).toBe(1);
  });
  it("planifier au-delà de la capacité ALERTE mais ne bloque pas (règle 15)", () => {
    const b = kapazitaetsBilanz(HAUS, [Z({ geplant: 12 })], "2026-08-15");
    expect(b.ueberplant).toBe(true);
    expect(b.frei).toBe(0);
  });
  it("une Zuordnung terminée ne compte plus", () => {
    const b = kapazitaetsBilanz(HAUS, [Z({ beendet: true })], "2026-08-15");
    expect(b.geplant).toBe(0);
  });
  it("hors période, la Zuordnung ne pèse rien", () => {
    const b = kapazitaetsBilanz(HAUS, [Z()], "2026-10-01");
    expect(b.geplant).toBe(0);
  });
  it("moins de réels que de planifiés → nichtGenutzt visible", () => {
    const b = kapazitaetsBilanz(HAUS, [Z({ geplant: 6, tatsaechlich: 4 })], "2026-08-15");
    expect(b.nichtGenutzt).toBe(2);
  });
  it("sans Zuordnung, les Belegungen legacy par personne font foi", () => {
    const u = { ...HAUS, belegungen: [{ maId: "ma-1", von: "2026-08-01", bis: "" }] };
    expect(kapazitaetsBilanz(u, [], "2026-08-15").tatsaechlich).toBe(1);
  });
});

describe("le statut d'une Unterkunft", () => {
  it("les quatre statuts du concept existent", () => {
    expect(UNTERKUNFT_STATUS).toEqual(["Aktiv", "Voll", "Nicht verfügbar", "Beendet"]);
  });
  it("pleine quand plus une place — dérivé, pas saisi", () => {
    expect(unterkunftStatus(HAUS, [Z({ geplant: 10, tatsaechlich: 10 })], "2026-08-15")).toBe("Voll");
  });
  it("« Nicht verfügbar » est une DÉCISION qui prime sur le calcul", () => {
    expect(unterkunftStatus({ ...HAUS, status: "Nicht verfügbar" }, [], "2026-08-15")).toBe("Nicht verfügbar");
  });
  it("après verfuegbarBis, la maison est Beendet", () => {
    expect(unterkunftStatus({ ...HAUS, verfuegbarBis: "2026-07-31" }, [], "2026-08-15")).toBe("Beendet");
  });
  it("sinon : Aktiv", () => {
    expect(unterkunftStatus(HAUS, [Z()], "2026-08-15")).toBe("Aktiv");
  });
});

describe("§6 — la détection du besoin, réglable jamais codée en dur", () => {
  it("loin du chantier → besoin probable", () => {
    expect(maBedarfStufe("10115 Berlin", "67655 Kaiserslautern")).toBe("bedarf");
  });
  it("tout près → pas de besoin", () => {
    expect(maBedarfStufe("67655 KL", "67655 KL")).toBe("kein");
  });
  it("distance moyenne : la RÈGLE décide (bedarfAbStufe)", () => {
    expect(maBedarfStufe("67433 Neustadt", "67655 Kaiserslautern")).toBe("kein");
    expect(maBedarfStufe("67433 Neustadt", "67655 Kaiserslautern", { bedarfAbStufe: "mittel" })).toBe("bedarf");
  });
  it("sans adresse, on ne devine pas : pruefen", () => {
    expect(maBedarfStufe("", "67655 KL")).toBe("pruefen");
  });
  it("les règles standard se complètent sans écraser la saisie", () => {
    expect(regelnMitStandard(null)).toEqual(REGELN_STANDARD);
    expect(regelnMitStandard({ warnAuslastung: 0.7 }).warnAuslastung).toBe(0.7);
    expect(regelnMitStandard({ warnAuslastung: 0.7 }).bedarfAbStufe).toBe("fern");
  });
});

describe("§6 — le besoin par Baustelle et période", () => {
  const LEUTE = [
    { name: "A", maId: "ma-a", start: "10115 Berlin" },
    { name: "B", maId: "ma-b", start: "20095 Hamburg" },
    { name: "C", maId: "ma-c", start: "67655 KL" },
    { name: "D", maId: "ma-d", start: "" },
  ];
  it("planifiés · besoin · couvert · manquant — l'exemple du concept", () => {
    const r = bedarfJeBaustelle({ baustelle: "Speyer Bf", von: "2026-08-01", bis: "2026-08-31",
      eintraege: LEUTE, baustellenAdr: "67655 Kaiserslautern",
      zuordnungen: [Z({ geplant: 1 })], unterkuenfte: [HAUS] });
    expect(r.geplant).toBe(4);
    expect(r.mitBedarf.map((p) => p.name)).toEqual(["A", "B"]);
    expect(r.pruefen.map((p) => p.name)).toEqual(["D"]);
    expect(r.gedeckt).toBe(1);
    expect(r.fehlt, "2 avec besoin − 1 couvert").toBe(1);
  });
  it("seuls les CONFIRMÉS fondent le besoin ferme quand le prédicat est fourni", () => {
    const r = bedarfJeBaustelle({ baustelle: "Speyer Bf", von: "2026-08-01", bis: "2026-08-31",
      eintraege: LEUTE, baustellenAdr: "67655 Kaiserslautern",
      bestaetigt: (p) => p.name === "A" });
    expect(r.bestaetigt).toBe(1);
    expect(r.mitBedarf.map((p) => p.name)).toEqual(["A"]);
  });
  it("la capacité couverte ignore les Zuordnungen d'AUTRES Baustellen", () => {
    const r = bedarfJeBaustelle({ baustelle: "Worms", von: "2026-08-01", bis: "2026-08-31",
      eintraege: [], zuordnungen: [Z({ geplant: 5 })] });
    expect(r.gedeckt).toBe(0);
  });
});

describe("§7 — l'icône 🏠 : quatre états qui ne sont pas des statuts de Schicht", () => {
  const UK = { ...HAUS, belegungen: [{ maId: "ma-a", name: "A", von: "2026-08-01", bis: "" }] };
  it("hébergé → vorhanden", () => {
    expect(maHausStatus({ unterkuenfte: [UK], maIdOderName: "ma-a", datum: "2026-08-15" }).stufe).toBe("vorhanden");
  });
  it("loin sans logement → fehlt", () => {
    expect(maHausStatus({ maStart: "10115 Berlin", baustellenAdr: "67655 KL",
      unterkuenfte: [UK], maIdOderName: "ma-b", datum: "2026-08-15" }).stufe).toBe("fehlt");
  });
  it("adresse inconnue → pruefung, jamais une exclusion silencieuse", () => {
    expect(maHausStatus({ maStart: "", baustellenAdr: "67655 KL",
      maIdOderName: "ma-x", datum: "2026-08-15" }).stufe).toBe("pruefung");
  });
  it("habite à côté → nicht_notwendig", () => {
    expect(maHausStatus({ maStart: "67655 KL", baustellenAdr: "67655 KL",
      maIdOderName: "ma-c", datum: "2026-08-15" }).stufe).toBe("nicht_notwendig");
  });
});

describe("§13 — Soll · Ist · Genutzt · Leerstand", () => {
  it("l'exemple chiffré du concept : 3000 € · 10 places · 6 têtes → 60/40", () => {
    const r = sollIstLeerstand({ soll: 3000, kapazitaet: 10, tatsaechlich: 6 });
    expect(r.genutzt).toBe(60);
    expect(r.leerstand).toBe(40);
    expect(r.genutztKosten).toBe(1800);
    expect(r.leerstandKosten).toBe(1200);
  });
  it("l'Ist réel prime sur le Soll quand il est connu", () => {
    const r = sollIstLeerstand({ soll: 3000, ist: 3100, kapazitaet: 10, tatsaechlich: 5 });
    expect(r.genutztKosten).toBe(1550);
  });
  it("sans capacité, pas de pourcentage inventé", () => {
    expect(sollIstLeerstand({ soll: 3000, kapazitaet: 0, tatsaechlich: 3 }).genutzt).toBe(null);
  });
  it("le coût par nuit et par tête", () => {
    expect(kostenProNacht(3000, 150)).toBe(20);
    expect(kostenProNacht(3000, 0)).toBe(null);
  });
});

describe("le contrat : Soll du mois, échéance de résiliation", () => {
  const V = { id: "v-1", unterkunftId: "uk-1", von: "2026-01-01", bis: "2026-12-31",
    betrag: 2800, nebenkosten: 200, kuendigungsfristTage: 90 };
  it("le contrat actif fait le Soll : Miete + Nebenkosten", () => {
    expect(sollKostenMonat(HAUS, [V], "2026-08")).toBe(3000);
  });
  it("sans contrat, le kostenMonat legacy reste lu — compat sans perte", () => {
    expect(sollKostenMonat(HAUS, [], "2026-08")).toBe(3000);
  });
  it("un contrat Beendet ne fait plus le Soll", () => {
    // R33 : `beenden` pose le terme (`bis`) — APRES lui, plus de Soll ; un
    // Beendet sans terme (legacy) n'en fait aucun. Avant le terme, le loyer
    // dû reste dû (r33-beendet-heisst-endet-am.test.js).
    expect(vertragAktivAm([{ ...V, status: "Beendet", bis: "2026-08-10" }], "uk-1", "2026-08-15")).toBe(null);
    expect(vertragAktivAm([{ ...V, status: "Beendet", bis: "" }], "uk-1", "2026-08-15")).toBe(null);
  });
  it("la deadline de résiliation : fin − Kündigungsfrist", () => {
    expect(kuendigungsDeadline(V)).toBe("2026-10-02");
    expect(kuendigungsDeadline({ bis: "", kuendigungsfristTage: 90 })).toBe(null);
  });
});

describe("§14 — une maison, plusieurs Baustellen : la répartition", () => {
  const ZZ = [
    Z({ id: "z-1", baustelle: "Speyer Bf", geplant: 6, tatsaechlich: 6 }),
    Z({ id: "z-2", baustelle: "Worms", geplant: 2, tatsaechlich: 2 }),
  ];
  it("par têtes : 6/2 → 75 %/25 % du coût UTILISÉ, Leerstand à part", () => {
    const r = aufteilungJeBaustelle({ unterkunft: HAUS, zuordnungen: ZZ, monat: "2026-08" });
    // 8 têtes / 10 places → 2400 € utilisés, 600 € de Leerstand VISIBLE.
    expect(r.leerstand.betrag).toBe(600);
    const speyer = r.teile.find((t) => t.baustelle === "Speyer Bf");
    const worms = r.teile.find((t) => t.baustelle === "Worms");
    expect(speyer.betrag).toBe(1800);
    expect(worms.betrag).toBe(600);
    expect(speyer.zuordnungId, "la part garde un id stable").toBe("z-1");
  });
  it("le total réparti + Leerstand redonne exactement le mois", () => {
    const r = aufteilungJeBaustelle({ unterkunft: HAUS, zuordnungen: ZZ, monat: "2026-08" });
    const somme = r.teile.reduce((s, t) => s + t.betrag, 0) + r.leerstand.betrag;
    expect(Math.round(somme * 100) / 100).toBe(3000);
  });
  it("par nuits : une Zuordnung courte pèse moins", () => {
    const r = aufteilungJeBaustelle({ unterkunft: HAUS, monat: "2026-08", methode: "naechte",
      zuordnungen: [
        Z({ id: "z-1", baustelle: "Speyer Bf", geplant: 5, tatsaechlich: 5 }),                       // 31 nuits
        Z({ id: "z-2", baustelle: "Worms", geplant: 5, tatsaechlich: 5, von: "2026-08-01", bis: "2026-08-05" }), // 5 nuits
      ] });
    const speyer = r.teile.find((t) => t.baustelle === "Speyer Bf");
    const worms = r.teile.find((t) => t.baustelle === "Worms");
    expect(speyer.betrag).toBeGreaterThan(worms.betrag * 5);
  });
  it("manuell : les anteilProzent saisis font la clé", () => {
    const r = aufteilungJeBaustelle({ unterkunft: HAUS, monat: "2026-08", methode: "manuell",
      zuordnungen: [
        Z({ id: "z-1", geplant: 10, tatsaechlich: 10, anteilProzent: 70 }),
        Z({ id: "z-2", baustelle: "Worms", geplant: 0, tatsaechlich: 0, anteilProzent: 30 }),
      ] });
    expect(r.teile[0].anteil).toBe(0.7);
  });
  it("maison sans Zuordnung le mois entier : 100 % Leerstand — visible, jamais absorbé", () => {
    const r = aufteilungJeBaustelle({ unterkunft: HAUS, zuordnungen: [], monat: "2026-08" });
    expect(r.teile).toEqual([]);
    expect(r.leerstand.betrag).toBe(3000);
  });
  it("un tiers ne tombe pas dans la fente d'arrondi : le total reste juste", () => {
    const r = aufteilungJeBaustelle({ unterkunft: { ...HAUS, plaetze: 3, kostenMonat: 1000 }, monat: "2026-08",
      zuordnungen: [
        Z({ id: "z-1", geplant: 1, tatsaechlich: 1 }),
        Z({ id: "z-2", baustelle: "Worms", geplant: 1, tatsaechlich: 1 }),
        Z({ id: "z-3", baustelle: "Mainz", geplant: 1, tatsaechlich: 1 }),
      ] });
    const somme = r.teile.reduce((s, t) => s + t.betrag, 0);
    expect(Math.round(somme * 100) / 100).toBe(1000);
  });
});

describe("§5D — les paiements : six statuts, différence explicite", () => {
  it("les six statuts du concept existent", () => {
    expect(ZAHLUNG_STATUS).toEqual(["Geplant", "Fällig", "Bezahlt", "Teilbezahlt", "Überfällig", "In Klärung"]);
  });
  it("payé en entier → Bezahlt", () => {
    expect(zahlungStatus({ betragSoll: 3000, betragIst: 3000 })).toBe("Bezahlt");
  });
  it("payé en partie → Teilbezahlt, la différence est chiffrée", () => {
    const z = { betragSoll: 3000, betragIst: 2000 };
    expect(zahlungStatus(z)).toBe("Teilbezahlt");
    expect(zahlungDifferenz(z)).toBe(1000);
  });
  it("échéance passée sans paiement → Überfällig", () => {
    expect(zahlungStatus({ betragSoll: 3000, faelligAm: "2026-08-01" }, "2026-08-15")).toBe("Überfällig");
  });
  it("le jour J → Fällig ; avant → Geplant", () => {
    expect(zahlungStatus({ betragSoll: 3000, faelligAm: "2026-08-15" }, "2026-08-15")).toBe("Fällig");
    expect(zahlungStatus({ betragSoll: 3000, faelligAm: "2026-09-01" }, "2026-08-15")).toBe("Geplant");
  });
  it("« In Klärung » est une décision humaine qui prime sur le calcul", () => {
    expect(zahlungStatus({ betragSoll: 3000, betragIst: 3000, status: "In Klärung" })).toBe("In Klärung");
  });
});

describe("les gardes de saisie — l'erreur se refuse à l'entrée", () => {
  it("une Zuordnung sans Baustelle, sans début, ou à l'envers est refusée", () => {
    expect(zuordnungFehler({ von: "2026-08-01", geplant: 2 })).toMatch(/Baustelle/);
    expect(zuordnungFehler({ baustelle: "X", geplant: 2 })).toMatch(/Beginn/);
    expect(zuordnungFehler({ baustelle: "X", von: "2026-08-10", bis: "2026-08-01", geplant: 2 })).toMatch(/Ende/);
    expect(zuordnungFehler(Z())).toBe(null);
  });
  it("un contrat à l'envers ou négatif est refusé", () => {
    expect(vertragFehler({ von: "2026-08-10", bis: "2026-08-01", betrag: 100 })).toMatch(/vor dem Beginn/);
    expect(vertragFehler({ von: "2026-08-01", betrag: -5 })).toMatch(/negativ/);
    expect(vertragFehler({ von: "2026-08-01", betrag: 2800 })).toBe(null);
  });
  it("une Zahlung sans montant ou sans échéance est refusée", () => {
    expect(zahlungFehler({ betragSoll: 0, faelligAm: "2026-08-01" })).toMatch(/Betrag/);
    expect(zahlungFehler({ betragSoll: 3000 })).toMatch(/Fälligkeit/);
    expect(zahlungFehler({ betragSoll: 3000, faelligAm: "2026-08-01" })).toBe(null);
  });
});
