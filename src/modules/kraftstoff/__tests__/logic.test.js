// Tests de la logique pure Kraftstoff (P3) : calculs km/€ (miroir de la
// formule serveur, arrondis au centime), validation du Stepper (Umweg-Grund
// obligatoire, Besonderheit-Grund obligatoire), mapping des statuts,
// heuristique OCR (Vorschlag) et saldo dérivé des bewegungen.
import { describe, it, expect } from "vitest";
import {
  gesamtKm, umwegKmSumme, umwegMehrKm, betragVorschlag, verbrauchFuer,
  schrittFehler, ersteOffeneStufe, umwegGueltig, statusInfo, belegFehlt, adresseGenau,
  saldoAus, belegDifferenz, ocrBetragAusText, ocrFelderAusText, routenPunkte, rund2,
  rueckzahlungsFaelle,
  leitstandSortiert, transaktionsPhase, nachPhasen, belegFehltSeitTagen,
  ocrAbweichung, saldenListe, berichtAggregat, periodenKey, periodenLabel,
  istGenehmigt, genehmigteJeSchicht, wocheDynamisch, schichtTag,
  besondereFahrten, anfragenImZeitraum, mitAutoRecap,
  betragDerAnfrage, freigabeAbweichung, freigabeAbweichungen,
} from "../logic.js";

describe("Kosten = montant ENVOYÉ (freigegeben), jamais le Vorschlag (Wortlaut 19.07)", () => {
  it("betragDerAnfrage prend le freigegeben quand il existe", () => {
    expect(betragDerAnfrage({ betragVorschlag: 50, betragFreigegeben: 42 })).toBe(42);
    expect(betragDerAnfrage({ betragVorschlag: 50, betragFreigegeben: null })).toBe(50);
    expect(betragDerAnfrage({ betragVorschlag: null, betragFreigegeben: 0 })).toBe(0);
  });
  it("freigabeAbweichung = freigegeben − vorschlag (null si incomplet)", () => {
    expect(freigabeAbweichung({ betragVorschlag: 50, betragFreigegeben: 42 })).toBe(-8);
    expect(freigabeAbweichung({ betragVorschlag: 40, betragFreigegeben: 55 })).toBe(15);
    expect(freigabeAbweichung({ betragVorschlag: 40, betragFreigegeben: null })).toBe(null);
  });
  it("freigabeAbweichungen liste les Anfragen genehmigt avec écart + note", () => {
    const anfragen = [
      { id: "a1", status: "angenommen", name: "Ben", betragVorschlag: 50, betragFreigegeben: 42,
        bearbeitungNotiz: "Kürzere Route", bearbeiter: "Leo", schichtInfo: { baustelle: "KA Gbf" } },
      { id: "a2", status: "angenommen", name: "Anna", betragVorschlag: 30, betragFreigegeben: 30 }, // pas d'écart
      { id: "a3", status: "eingereicht", name: "Tom", betragVorschlag: 20, betragFreigegeben: 5 }, // pas genehmigt
      { id: "a4", status: "ausgezahlt", name: "Max", betragVorschlag: 10, betragFreigegeben: 25, bearbeitungNotiz: "" },
    ];
    const abw = freigabeAbweichungen(anfragen);
    expect(abw.map((x) => x.id)).toEqual(["a4", "a1"]); // trié par |écart| desc (15 puis 8)
    expect(abw[1].differenz).toBe(-8);
    expect(abw[1].notiz).toBe("Kürzere Route");
    expect(abw[0].notiz).toBe(""); // sans justification → signalable
  });
});

describe("gesamtKm — miroir exact de la RPC (km_einfach × 2 + Umwege)", () => {
  it("aller-retour : trajet simple doublé, Umwege comptés UNE fois", () => {
    expect(gesamtKm({ kmEinfach: 78.2, hinRueck: true, umwege: [{ km: 9.4 }] })).toBe(165.8);
  });
  it("aller simple : pas de doublement", () => {
    expect(gesamtKm({ kmEinfach: 78.2, hinRueck: false, umwege: [] })).toBe(78.2);
  });
  it("hors-ligne (kmEinfach null) → null (« Berechnung folgt »)", () => {
    expect(gesamtKm({ kmEinfach: null, hinRueck: true, umwege: [{ km: 5 }] })).toBe(null);
  });
  it("Umwege sans km (non géocodés) comptent 0 — le serveur recalcule", () => {
    expect(umwegKmSumme([{ km: 3.2 }, { km: null }, {}])).toBe(3.2);
    expect(gesamtKm({ kmEinfach: 10, hinRueck: true, umwege: [{ km: null }] })).toBe(20);
  });
});

describe("umwegMehrKm — détour = (start→umweg)+(umweg→ziel)−direct, jamais négatif", () => {
  it("cas normal", () => expect(umwegMehrKm(12.5, 8.3, 15.1)).toBe(5.7));
  it("détour « sur le chemin » → 0, pas de km négatifs", () => {
    expect(umwegMehrKm(5, 5, 12)).toBe(0);
  });
  it("distance manquante → null", () => expect(umwegMehrKm(null, 5, 12)).toBe(null));
});

describe("betragVorschlag — km × l/100km × €/l, arrondi AU CENTIME", () => {
  it("colle à la formule SQL round(km*verbrauch/100*preis, 2)", () => {
    expect(betragVorschlag(165.8, 7.5, 2)).toBe(24.87);
  });
  it("arrondi bancaire simple au centime (pas de flottant qui traîne)", () => {
    expect(betragVorschlag(100.1, 8, 1.999)).toBe(rund2(100.1 * 8 / 100 * 1.999));
    expect(String(betragVorschlag(33.3, 7.7, 1.87))).not.toMatch(/\.\d{3,}/);
  });
  it("données manquantes → null (jamais 0 € trompeur)", () => {
    expect(betragVorschlag(null, 8, 2)).toBe(null);
    expect(betragVorschlag(100, 0, 2)).toBe(null);
    expect(betragVorschlag(100, 8, 0)).toBe(null);
  });
});

describe("verbrauchFuer — fiche véhicule > config (Bus programmable) > défauts", () => {
  it("le verbrauch du fahrzeug prime", () => {
    expect(verbrauchFuer("auto", { verbrauch: 6.8 }, { auto: 8 })).toBe(6.8);
  });
  it("Bus : config programmable, sinon 12 (défaut serveur)", () => {
    expect(verbrauchFuer("bus", null, { bus: 11.5 })).toBe(11.5);
    expect(verbrauchFuer("bus", null, {})).toBe(12);
  });
  it("Auto : config (sd.verbrauch v1), sinon 8", () => {
    expect(verbrauchFuer("auto", null, { auto: 8.5 })).toBe(8.5);
    expect(verbrauchFuer("auto", null, {})).toBe(8);
  });
});

describe("validation du Stepper (cahier §1)", () => {
  it("① Schicht obligatoire hors Besonderheit", () => {
    expect(schrittFehler(1, { besonderheit: false, schichtId: null })).toBeTruthy();
    expect(schrittFehler(1, { besonderheit: false, schichtId: "x_0_0_0" })).toBe(null);
  });
  it("① Besonderheit : grund OBLIGATOIRE (espaces = vide)", () => {
    expect(schrittFehler(1, { besonderheit: true, besonderheitGrund: "  " })).toBeTruthy();
    expect(schrittFehler(1, { besonderheit: true, besonderheitGrund: "Materialfahrt" })).toBe(null);
  });
  it("② n°76 : Start ET Ziel — Straße + Ort obligatoires, sinon rien ne part", () => {
    expect(schrittFehler(2, { startAdresse: "" })).toBeTruthy();
    expect(schrittFehler(2, { startAdresse: "Langgasse", zielAdresse: "Bahnhofstr. 5, Speyer" }),
      "rue sans ville : GENAU exigé").toMatch(/genau/);
    expect(schrittFehler(2, { startAdresse: "Langgasse 27, Messel", zielAdresse: "" }),
      "l'arrivée aussi").toMatch(/Ziel/);
    expect(schrittFehler(2, { startAdresse: "Langgasse 27, Messel", zielAdresse: "Speyer" }),
      "ville seule : GENAU exigé").toMatch(/genau/);
    expect(schrittFehler(2, { startAdresse: "Langgasse 27, Messel", zielAdresse: "Bahnhofstr. 5, 67346 Speyer" })).toBe(null);
    expect(schrittFehler(2, { startAdresse: "Bahnhofstr. 5 67346 Speyer", zielAdresse: "Langgasse 27, Messel" }),
      "sans virgule : rue + PLZ + ville passe").toBe(null);
    expect(adresseGenau(""), "vide : non").toBe(false);
    expect(adresseGenau("67346"), "PLZ seule : non").toBe(false);
  });
  it("③ chaque Umweg : adresse ET grund obligatoires", () => {
    expect(umwegGueltig({ adresse: "Lager Rodgau", grund: "" })).toBe(false);
    expect(umwegGueltig({ adresse: "", grund: "Material" })).toBe(false);
    expect(umwegGueltig({ adresse: "Lager Rodgau", grund: "Material holen" })).toBe(true);
    expect(schrittFehler(3, { umwege: [{ adresse: "Lager", grund: "Material" }, { adresse: "X", grund: " " }] })).toBeTruthy();
    expect(schrittFehler(3, { umwege: [] })).toBe(null);
  });
  it("④ typ auto/bus", () => {
    expect(schrittFehler(4, { fahrzeugTyp: "auto" })).toBe(null);
    expect(schrittFehler(4, { fahrzeugTyp: "bus" })).toBe(null);
    expect(schrittFehler(4, { fahrzeugTyp: "" })).toBeTruthy();
  });
  it("ersteOffeneStufe reprend le brouillon au bon endroit", () => {
    expect(ersteOffeneStufe({ besonderheit: true, besonderheitGrund: "" })).toBe(1);
    expect(ersteOffeneStufe({ besonderheit: true, besonderheitGrund: "x", startAdresse: "" })).toBe(2);
    expect(ersteOffeneStufe({ besonderheit: true, besonderheitGrund: "x",
      startAdresse: "Langgasse 27, Messel", zielAdresse: "Bahnhofstr. 5, 67346 Speyer",
      umwege: [], fahrzeugTyp: "auto" })).toBe(5);
  });
});

describe("mapping des statuts (chips MA)", () => {
  it("eingereicht orange / angenommen vert / abgelehnt rouge", () => {
    // 24.09 : statusInfo porte aussi `key`, le code du statut (jamais traduit), lu par data-status de la pastille.
    expect(statusInfo("eingereicht")).toEqual({ key: "eingereicht", farbe: "orange", label: "eingereicht" });
    expect(statusInfo("angenommen").farbe).toBe("gruen");
    expect(statusInfo("abgelehnt").farbe).toBe("rot");
  });
  it("cycle Beleg : ausgezahlt vert, beleg_erhalten bleu, abgeschlossen gris", () => {
    expect(statusInfo("ausgezahlt").farbe).toBe("gruen");
    expect(statusInfo("beleg_erhalten").farbe).toBe("blau");
    expect(statusInfo("abgeschlossen").farbe).toBe("grau");
  });
  it("belegFehlt : transaction sans Beleg (ou Beleg 'fehlt') → badge rouge", () => {
    expect(belegFehlt({ transaktion: { id: "t" }, beleg: null })).toBe(true);
    expect(belegFehlt({ transaktion: { id: "t" }, beleg: { status: "fehlt" } })).toBe(true);
    expect(belegFehlt({ transaktion: { id: "t" }, beleg: { status: "eingereicht" } })).toBe(false);
    expect(belegFehlt({ transaktion: null, beleg: null })).toBe(false); // pas encore accepté
  });
});

describe("saldo & différence Tankbeleg (cahier §15)", () => {
  it("saldo = somme exacte des bewegungen, au centime", () => {
    expect(saldoAus([{ betrag: -12.4 }])).toBe(-12.4);
    expect(saldoAus([{ betrag: -12.4 }, { betrag: 12.4 }])).toBe(0);
    expect(saldoAus([{ betrag: -0.1 }, { betrag: -0.2 }])).toBe(-0.3); // pas de 0.30000000000000004
  });
  it("differenz = beleg − gesendet (négatif = réclamable au MA)", () => {
    expect(belegDifferenz(18.6, 31)).toBe(-12.4);
    expect(belegDifferenz(35, 31)).toBe(4);
  });
});

describe("OCR — lecture du montant (Vorschlag, jamais appliqué seul)", () => {
  it("préfère la ligne à mot-clé (Summe/Total/Betrag …)", () => {
    const text = "ARAL Tankstelle\nSuperE10 32,45 l\n1,899 EUR/l\nSumme 61,63\nMwSt 9,84";
    expect(ocrBetragAusText(text)).toBe(61.63);
  });
  it("repli : plus grand montant plausible du ticket", () => {
    expect(ocrBetragAusText("Shell\n45,20\n12,10\nDanke")).toBe(45.2);
  });
  it("borne de plausibilité 0,50–500 € (les litres/prix au litre ne gagnent pas)", () => {
    expect(ocrBetragAusText("0,05\n999,99")).toBe(null);
  });
  it("texte vide / illisible → null (silencieux)", () => {
    expect(ocrBetragAusText("")).toBe(null);
    expect(ocrBetragAusText(null)).toBe(null);
    expect(ocrBetragAusText("Danke fuer Ihren Einkauf")).toBe(null);
  });
});

// ============================================================
//  Bloc 16 — l'OCR essaie TOUS les champs : « montant ; date ; station ;
//  type de carburant ; quantité ; numéro de ticket ; véhicule ; devise »
//  — l'incertain se NOMME (validation manuelle).
// ============================================================
describe("Bloc 16 — ocrFelderAusText : tous les champs, l'incertain nommé", () => {
  it("un ticket complet : chaque champ trouvé, unsicher vide", () => {
    const f = ocrFelderAusText(
      "ARAL Tankstelle Speyer\n12.08.2026 14:32\nDiesel 32,45 L\n1,899 EUR/l\n" +
      "Summe 61,63 €\nBeleg-Nr. 483920\nKennzeichen SP-JO 123\nMwSt 9,84");
    expect(f.betrag).toBe(61.63);
    expect(f.datum).toBe("2026-08-12");
    expect(f.station).toBe("ARAL");
    expect(f.kraftstoff).toBe("DIESEL");
    expect(f.menge).toBe(32.45);
    expect(f.ticketNr).toBe("483920");
    expect(f.fahrzeug).toBe("SP-JO 123");
    expect(f.waehrung).toBe("EUR");
    expect(f.unsicher).toEqual([]);
  });

  it("MULTITANK : plusieurs montants différents sur le même document — tous listés", () => {
    const f = ocrFelderAusText("Multitank Abrechnung\nBetrag 45,20 €\nBetrag 61,63 €\nGesamt 106,83 €");
    expect(f.betraege).toContain(45.2);
    expect(f.betraege).toContain(61.63);
    expect(f.betraege).toContain(106.83);
    expect(f.betrag, "le montant principal reste le plus grand des lignes à mot-clé").toBe(106.83);
  });

  it("une donnée absente est INCERTAINE — elle demande la validation manuelle", () => {
    const f = ocrFelderAusText("Summe 45,20 €");
    expect(f.betrag).toBe(45.2);
    expect(f.unsicher).toContain("datum");
    expect(f.unsicher).toContain("station");
    expect(f.unsicher).toContain("kraftstoff");
    expect(f.unsicher).toContain("menge");
    expect(f.unsicher).toContain("ticketNr");
    expect(f.unsicher).toContain("fahrzeug");
    expect(f.unsicher, "l'euro est lu au signe €").not.toContain("waehrung");
  });

  it("texte vide : tout est incertain, rien d'inventé", () => {
    const f = ocrFelderAusText("");
    expect(f.betrag).toBe(null);
    expect(f.betraege).toEqual([]);
    expect(f.unsicher).toHaveLength(8);
  });
});

describe("routenPunkte — récapitulatif itinéraire", () => {
  it("start → umwege (motivés) → ziel, les Umwege invalides n'apparaissent pas", () => {
    const pts = routenPunkte({
      startAdresse: "A 1", zielAdresse: "Z 9",
      umwege: [{ adresse: "U 5", grund: "Material" }, { adresse: "", grund: "x" }],
    });
    expect(pts.map((p) => p.art)).toEqual(["start", "umweg", "ziel"]);
    expect(pts[1].grund).toBe("Material");
  });
});

// ============================================================
//  Côté GESTIONNAIRE (Leitstand, P3 étape 3)
// ============================================================

describe("leitstandSortiert — file : eingereicht d'abord (FIFO), reste plus récent d'abord", () => {
  const A = [
    { id: "n1", status: "angenommen", createdAt: "2026-07-16T10:00:00Z" },
    { id: "e2", status: "eingereicht", createdAt: "2026-07-17T09:00:00Z" },
    { id: "e1", status: "eingereicht", createdAt: "2026-07-15T08:00:00Z" },
    { id: "n2", status: "abgelehnt", createdAt: "2026-07-17T11:00:00Z" },
  ];
  it("les eingereicht en tête, la plus ANCIENNE d'abord", () => {
    expect(leitstandSortiert(A).map((a) => a.id)).toEqual(["e1", "e2", "n2", "n1"]);
  });
  it("ne mute pas l'entrée", () => {
    const kopie = A.map((a) => a.id);
    leitstandSortiert(A);
    expect(A.map((a) => a.id)).toEqual(kopie);
  });
});

describe("transaktionsPhase / nachPhasen — file par statut du cycle", () => {
  it("mappe chaque statut sur sa phase", () => {
    expect(transaktionsPhase({ status: "eingereicht" })).toBe("eingereicht");
    expect(transaktionsPhase({ status: "angenommen" })).toBe("freigegeben");
    expect(transaktionsPhase({ status: "ausgezahlt" })).toBe("freigegeben");
    expect(transaktionsPhase({ status: "beleg_erhalten" })).toBe("beleg_erhalten");
    expect(transaktionsPhase({ status: "abgeschlossen" })).toBe("abgeschlossen");
    expect(transaktionsPhase({ status: "abgelehnt" })).toBe("abgelehnt");
  });
  it("regroupe le cycle — les abgelehnt n'entrent dans aucune file", () => {
    const g = nachPhasen([
      { id: "a", status: "eingereicht", createdAt: "1" },
      { id: "b", status: "angenommen", createdAt: "2" },
      { id: "c", status: "abgelehnt", createdAt: "3" },
      { id: "d", status: "abgeschlossen", createdAt: "4" },
    ]);
    expect(g.eingereicht.map((x) => x.id)).toEqual(["a"]);
    expect(g.freigegeben.map((x) => x.id)).toEqual(["b"]);
    expect(g.abgeschlossen.map((x) => x.id)).toEqual(["d"]);
    expect(g.beleg_erhalten).toEqual([]);
  });
});

describe("belegFehltSeitTagen — badge « Beleg fehlt seit X Tagen »", () => {
  const now = new Date("2026-07-17T12:00:00Z");
  it("jours ENTIERS depuis l'envoi de la transaction", () => {
    const a = { status: "angenommen",
      transaktion: { id: "t", gesendetAm: "2026-07-12T11:00:00Z" },
      beleg: { status: "fehlt" } };
    expect(belegFehltSeitTagen(a, now)).toBe(5);
  });
  it("null quand le Beleg est là (rien à relancer)", () => {
    const a = { status: "beleg_erhalten",
      transaktion: { id: "t", gesendetAm: "2026-07-12T11:00:00Z" },
      beleg: { status: "eingereicht" } };
    expect(belegFehltSeitTagen(a, now)).toBe(null);
  });
  it("jamais négatif (horloges décalées)", () => {
    const a = { status: "angenommen",
      transaktion: { id: "t", gesendetAm: "2026-07-18T11:00:00Z" },
      beleg: { status: "fehlt" } };
    expect(belegFehltSeitTagen(a, now)).toBe(0);
  });
});

describe("ocrAbweichung — écart MA↔OCR surligné, jamais arbitré", () => {
  it("écart réel (OCR < saisie)", () => {
    expect(ocrAbweichung({ belegBetrag: 32.5, ocrBetrag: 23.5 }))
      .toEqual({ differenz: -9, weicht: true });
  });
  it("accord au centime → pas d'alerte", () => {
    expect(ocrAbweichung({ belegBetrag: 20.5, ocrBetrag: 20.5 }))
      .toEqual({ differenz: 0, weicht: false });
  });
  it("sans OCR → null (rien à comparer)", () => {
    expect(ocrAbweichung({ belegBetrag: 20.5, ocrBetrag: null })).toBe(null);
    expect(ocrAbweichung(null)).toBe(null);
  });
});

describe("saldenListe — saldi par MA (dérivés) + Freischaltung", () => {
  it("agrège bewegungen + konten + noms, tri saldo croissant (dettes d'abord)", () => {
    const rows = saldenListe({
      anfragen: [{ maId: "m1", name: "Dorian", status: "angenommen" },
                 { maId: "m2", name: "Timon", status: "eingereicht" }],
      bewegungen: [
        { id: "b1", maId: "m1", betrag: -12.4, createdAt: "2" },
        { id: "b2", maId: "m1", betrag: -3.5, createdAt: "3" },
        { id: "b3", maId: "m2", betrag: 2, createdAt: "1" },
      ],
      konten: { m1: { aufrechnungFreigeschaltet: true } },
    });
    expect(rows.map((r) => r.maId)).toEqual(["m1", "m2"]);
    expect(rows[0]).toMatchObject({ name: "Dorian", saldo: -15.9, aufrechnung: true });
    expect(rows[1]).toMatchObject({ name: "Timon", saldo: 2, aufrechnung: false });
    expect(rows[0].bewegungen.map((b) => b.id)).toEqual(["b2", "b1"]); // plus récent d'abord
  });
  it("un MA avec konto mais sans bewegung apparaît (saldo 0)", () => {
    const rows = saldenListe({ anfragen: [], bewegungen: [], konten: { mx: { aufrechnungFreigeschaltet: false } } });
    expect(rows).toHaveLength(1);
    expect(rows[0].saldo).toBe(0);
  });
});

describe("periodenKey / periodenLabel — PeriodSwitch Tag/Woche/Monat/Jahr", () => {
  const iso = "2026-07-17T10:00:00";
  it("clés triables par période", () => {
    expect(periodenKey(iso, "tag")).toBe("2026-07-17");
    expect(periodenKey(iso, "woche")).toBe("2026-W29");
    expect(periodenKey(iso, "monat")).toBe("2026-07");
    expect(periodenKey(iso, "jahr")).toBe("2026");
  });
  it("année ISO de la semaine (le 29.12. peut appartenir à la KW 01 suivante)", () => {
    expect(periodenKey("2025-12-29T08:00:00", "woche")).toBe("2026-W01");
  });
  it("libellés humains", () => {
    expect(periodenLabel("2026-07-17", "tag")).toBe("17.07.2026");
    expect(periodenLabel("2026-W29", "woche")).toBe("KW 29/2026");
    expect(periodenLabel("2026", "jahr")).toBe("2026");
  });
  it("date invalide → null (ligne ignorée, pas de crash)", () => {
    expect(periodenKey(null, "tag")).toBe(null);
    expect(periodenKey("quatsch", "monat")).toBe(null);
  });
});

describe("berichtAggregat — volets Baustellen vs Besonderheiten, AU CENTIME", () => {
  const A = [
    { status: "angenommen", besonderheit: false, createdAt: "2026-07-13T08:00:00", betragVorschlag: 24.87, betragFreigegeben: 24 },
    { status: "abgeschlossen", besonderheit: false, createdAt: "2026-07-14T08:00:00", betragVorschlag: 10.1, betragFreigegeben: 10.1 },
    { status: "eingereicht", besonderheit: true, createdAt: "2026-07-14T09:00:00", betragVorschlag: 9.22, betragFreigegeben: null },
    { status: "angenommen", besonderheit: true, createdAt: "2026-07-06T09:00:00", betragVorschlag: 29.2, betragFreigegeben: 30 },
    { status: "abgelehnt", besonderheit: true, createdAt: "2026-07-14T10:00:00", betragVorschlag: 99, betragFreigegeben: null },
  ];
  it("sommes par volet — les abgelehnt sont EXCLUES", () => {
    const { summe } = berichtAggregat(A, "jahr");
    expect(summe.baustellen).toEqual({ n: 2, offen: 0, vorschlag: 34.97, freigegeben: 34.1 });
    expect(summe.besonderheiten).toEqual({ n: 2, offen: 1, vorschlag: 38.42, freigegeben: 30 });
    expect(summe.gesamtFreigegeben).toBe(64.1);
  });
  it("regroupe par semaine, la plus récente d'abord", () => {
    const { zeilen } = berichtAggregat(A, "woche");
    expect(zeilen.map((z) => z.key)).toEqual(["2026-W29", "2026-W28"]);
    expect(zeilen[0].baustellen.freigegeben).toBe(34.1);
    expect(zeilen[1].besonderheiten.freigegeben).toBe(30);
  });
  it("pas de dérive flottante : 0,10 + 0,20 sommés en centimes", () => {
    const { summe } = berichtAggregat([
      { status: "angenommen", besonderheit: false, createdAt: "2026-07-13", betragVorschlag: 0.1, betragFreigegeben: 0.1 },
      { status: "angenommen", besonderheit: false, createdAt: "2026-07-13", betragVorschlag: 0.2, betragFreigegeben: 0.2 },
    ], "jahr");
    expect(summe.baustellen.vorschlag).toBe(0.3);   // pas 0.30000000000000004
    expect(summe.baustellen.freigegeben).toBe(0.3);
  });
});

// ============================================================
//  Wortlaut 17.07 (Ajouts) — tableau DYNAMIQUE + récap mit Auto.
// ============================================================
describe("istGenehmigt / genehmigteJeSchicht — seules les Anfragen genehmigt comptent", () => {
  it("les 4 statuts « engagés » sont genehmigt, les autres non", () => {
    for (const s of ["angenommen", "ausgezahlt", "beleg_erhalten", "abgeschlossen"])
      expect(istGenehmigt(s)).toBe(true);
    for (const s of ["eingereicht", "abgelehnt", null, undefined])
      expect(istGenehmigt(s)).toBe(false);
  });
  it("map par schichtId, restreinte à la semaine (le tag contient des points/tirets)", () => {
    const tag = "13.07-19.07.26";
    const A = [
      { id: "a", status: "angenommen", schichtId: tag + "_0_0_0" },
      { id: "b", status: "eingereicht", schichtId: tag + "_1_1_1" },     // pas genehmigt
      { id: "c", status: "abgeschlossen", schichtId: "20.07-26.07.26_0_0_0" }, // autre semaine
      { id: "d", status: "angenommen", schichtId: null },                // Besonderheit
    ];
    const m = genehmigteJeSchicht(A, tag);
    expect([...m.keys()]).toEqual([tag + "_0_0_0"]);
    expect(genehmigteJeSchicht(A).size).toBe(2); // sans filtre semaine : a + c
  });
});

describe("wocheDynamisch — l'Anfrage genehmigt OVERRIDE sa ligne ou en AJOUTE une", () => {
  const tag = "13.07-19.07.26";
  const autos = [{ id: tag + "_0_0_0", name: "Dorian", tag: 0 }, { id: tag + "_2_3_0", name: "Fabian", tag: 3 }];
  it("ligne appariée : einsatz + anfrage ; ligne sans anfrage : anfrage null", () => {
    const A = [{ id: "x", status: "angenommen", schichtId: tag + "_0_0_0", kmBerechnet: 165.8 }];
    const z = wocheDynamisch({ autos, anfragen: A, weekTag: tag });
    expect(z).toHaveLength(2);
    expect(z[0].anfrage.id).toBe("x");
    expect(z[1].anfrage).toBeNull();
  });
  it("Anfrage genehmigt sur une Schicht SANS ligne auto → ligne ajoutée à la fin", () => {
    const A = [{ id: "y", status: "beleg_erhalten", schichtId: tag + "_1_1_1", name: "Milan" }];
    const z = wocheDynamisch({ autos, anfragen: A, weekTag: tag });
    expect(z).toHaveLength(3);
    expect(z[2].einsatz).toBeNull();
    expect(z[2].anfrage.name).toBe("Milan");
  });
  it("eingereicht/abgelehnt ne changent RIEN au tableau", () => {
    const A = [
      { id: "e", status: "eingereicht", schichtId: tag + "_0_0_0" },
      { id: "r", status: "abgelehnt", schichtId: tag + "_1_1_1" },
    ];
    const z = wocheDynamisch({ autos, anfragen: A, weekTag: tag });
    expect(z).toHaveLength(2);
    expect(z.every((x) => x.anfrage === null)).toBe(true);
  });
});

describe("schichtTag — jour extrait depuis la FIN de la schichtId", () => {
  it("parse `${tag}_${bi}_${d}_${pi}` malgré les points/tirets du tag", () => {
    expect(schichtTag("13.07-19.07.26_1_4_2")).toBe(4);
    expect(schichtTag("13.07-19.07.26_0_0_0")).toBe(0);
  });
  it("invalide → null", () => {
    expect(schichtTag(null)).toBeNull();
    expect(schichtTag("kaputt")).toBeNull();
    expect(schichtTag("a_b_9_c")).toBeNull(); // jour hors 0–6
  });
});

describe("besondereFahrten — volet 2 : genehmigt + besonderheit + même semaine ISO", () => {
  const lundi = "2026-07-13"; // une semaine ISO précise
  it("filtre besonderheit + genehmigt + semaine, tri plus récent d'abord", () => {
    const A = [
      { id: "b1", besonderheit: true, status: "angenommen", createdAt: "2026-07-14T08:00:00Z" },
      { id: "b2", besonderheit: true, status: "abgeschlossen", createdAt: "2026-07-16T08:00:00Z" },
      { id: "n1", besonderheit: false, status: "angenommen", createdAt: "2026-07-14T09:00:00Z" }, // Schicht
      { id: "n2", besonderheit: true, status: "eingereicht", createdAt: "2026-07-14T10:00:00Z" }, // pas genehmigt
      { id: "n3", besonderheit: true, status: "angenommen", createdAt: "2026-07-21T08:00:00Z" },  // semaine suivante
    ];
    expect(besondereFahrten(A, lundi).map((a) => a.id)).toEqual(["b2", "b1"]);
  });
  it("anker invalide → liste vide (pas de crash)", () => {
    expect(besondereFahrten([{ besonderheit: true, status: "angenommen", createdAt: "2026-07-14" }], "quatsch")).toEqual([]);
  });
});

describe("anfragenImZeitraum — détail « Fahrten » du Bericht (routes réelles)", () => {
  it("période exacte, abgelehnt exclues, tri chronologique", () => {
    const A = [
      { id: "f2", status: "angenommen", createdAt: "2026-07-15T10:00:00Z" },
      { id: "f1", status: "eingereicht", createdAt: "2026-07-13T06:00:00Z" },
      { id: "ab", status: "abgelehnt", createdAt: "2026-07-14T06:00:00Z" },
      { id: "au", status: "angenommen", createdAt: "2026-08-02T06:00:00Z" },
    ];
    const key = periodenKey("2026-07-15", "woche");
    expect(anfragenImZeitraum(A, "woche", key).map((a) => a.id)).toEqual(["f1", "f2"]);
  });
});

describe("mitAutoRecap — « Plan der Woche (lesen) » = UNIQUEMENT les MA mit Auto", () => {
  const F = [
    { schichtId: "s1", name: "Dorian", datumIso: "2026-07-13", baustelle: "KL Hbf", auto: true, zaehlt: true },
    { schichtId: "s2", name: "Timon", datumIso: "2026-07-14", baustelle: "Mannheim", auto: true, zaehlt: true },
    { schichtId: "s3", name: "Fabian", datumIso: "2026-07-14", baustelle: "Mannheim", auto: false, zaehlt: true }, // SANS auto
    { schichtId: "s4", name: "Bertil", datumIso: "2026-07-13", baustelle: "Wiesloch", auto: true, zaehlt: false }, // storniert
    { schichtId: "s5", name: "Milan", datumIso: "2026-08-04", baustelle: "Speyer", auto: true, zaehlt: true },     // autre mois
  ];
  const A = [
    { schichtId: "s1", status: "angenommen", betragFreigegeben: 24, createdAt: "b",
      beleg: { status: "fehlt" } },
    { schichtId: "s2", status: "eingereicht", createdAt: "a" },
  ];
  it("semaine : SEULS les mit Auto de la semaine, joints à leur Anfrage + Beleg", () => {
    const { zeilen, summe } = mitAutoRecap({ fahrten: F, anfragen: A, periode: "woche", ankerIso: "2026-07-15" });
    expect(zeilen.map((z) => z.name)).toEqual(["Dorian", "Timon"]); // ni Fabian (ohne Auto), ni Bertil (storniert), ni Milan (autre période)
    expect(zeilen[0].anfrage.status).toBe("angenommen");
    expect(zeilen[0].belegFehlt).toBe(true); // « chaque anfrage accepter doit avoir son tankbeleg »
    expect(zeilen[1].belegFehlt).toBe(false); // eingereicht : pas encore d'argent engagé
    expect(summe).toEqual({ einsaetze: 2, mitAnfrage: 1, freigegeben: 24, belegFehlt: 1 });
  });
  it("Tag : seul le jour de l'ancre reste", () => {
    const { zeilen } = mitAutoRecap({ fahrten: F, anfragen: A, periode: "tag", ankerIso: "2026-07-13" });
    expect(zeilen.map((z) => z.name)).toEqual(["Dorian"]);
  });
  it("Monat : les deux semaines de juillet, pas août", () => {
    const { zeilen } = mitAutoRecap({ fahrten: F, anfragen: A, periode: "monat", ankerIso: "2026-07-01" });
    expect(zeilen).toHaveLength(2);
  });
  it("la jointure préfère l'Anfrage GENEHMIGT à une plus récente non genehmigt", () => {
    const A2 = [
      { schichtId: "s1", status: "eingereicht", createdAt: "2026-07-14" },
      { schichtId: "s1", status: "abgeschlossen", betragFreigegeben: 30, createdAt: "2026-07-13",
        beleg: { status: "geprueft" } },
    ];
    const { zeilen } = mitAutoRecap({ fahrten: F, anfragen: A2, periode: "tag", ankerIso: "2026-07-13" });
    expect(zeilen[0].anfrage.status).toBe("abgeschlossen");
    expect(zeilen[0].belegFehlt).toBe(false);
  });
});

// ============================================================
//  Bloc 17 — « Argent reçu pour une Schicht non exécutée » : les CINQ cas
//  (storniert, gelöscht, Ausfall bezahlt, Ausfall unbezahlt, non exécutée)
//  déclenchent le remboursement.
// ============================================================
describe("Bloc 17 — rueckzahlungsFaelle : les cinq cas de la mission", () => {
  const TAG = "10.08-16.08";
  const tage = (status = "") => Array.from({ length: 7 }, () => ({ uhrzeit: "07:00-15:00", kunde: "DB", anr: "A-1", status }));
  const woche = (status, name = "Lili") => ({ tag: TAG, monday: "10.08.2026", blocks: [{
    titles: ["Speyer Bf", "", "", "", "", "", ""], days: tage(status),
    pers: [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "100 SI", gemeldet: name, abgerechnet: name, auto: "" })) }],
  }] });
  const anfrage = { id: "a1", name: "Lili", schichtId: `${TAG}_0_2_0`, status: "ausgezahlt", betragFreigegeben: 80 };

  const faelle = (w, extra = {}) => rueckzahlungsFaelle({ anfragen: [anfrage], weeks: w ? [w] : [], rueckzahlungen: [], ...extra });

  it("storniert / Ausfall BEZAHLT / Ausfall unbezahlt → candidat", () => {
    expect(faelle(woche("Storniert"))[0].grund).toBe("storniert");
    expect(faelle(woche("Ausfallschicht bezahlt"))[0].grund, "même bezahlt : l'avance revient").toBe("ausfall");
    expect(faelle(woche("Ausfallschicht unbezahlt"))[0].grund).toBe("ausfall");
  });

  it("GELÖSCHT : le Kasten a disparu de la semaine → candidat", () => {
    const w = { tag: TAG, monday: "10.08.2026", blocks: [] };
    expect(faelle(w)[0].grund).toBe("geloescht");
  });

  it("retiré du plan → nicht_erschienen ; NON EXÉCUTÉE via le constat Durchführung", () => {
    expect(faelle(woche("", "Anders"))[0].grund, "un autre nom occupe la ligne").toBe("nicht_erschienen");
    const nd = faelle(woche(""), { durchfuehrungNicht: ({ tag, bi, d, pi }) =>
      tag === TAG && bi === 0 && d === 2 && pi === 0 });
    expect(nd[0].grund).toBe("nicht_durchgefuehrt");
  });

  it("garde-fous : Schicht normale gefahren → rien ; semaine hors fenêtre → rien (pas de faux gelöscht)", () => {
    expect(faelle(woche(""))).toHaveLength(0);
    expect(faelle(null), "semaine non chargée : on ne juge pas à l'aveugle").toHaveLength(0);
  });
});

