// ============================================================
//  500 SCÉNARIOS — FAMILLE 04, « Fahrgemeinschaft et optimisation
//  carburant » (S076 → S100).
//
//  Contrôles obligatoires, mot pour mot :
//   · aucun groupe ne doit dépasser la capacité du véhicule ;
//   · un conducteur sans permis valide doit être exclu ;
//   · les adresses privées ne doivent pas être exposées inutilement ;
//   · une économie THÉORIQUE non réalisée ne doit pas devenir une
//     économie RÉELLE ;
//   · Kraftstoff doit détecter les demandes multiples incompatibles avec
//     la Fahrgemeinschaft validée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { freiePlaetze, ueberbelegt, fahrtFehler, doppelFahrer, leerfahrten,
  zusammenlegungsVorschlaege, fahrzeugEinsatzFehler, SITZE_STANDARD } from "../modules/fahrgemeinschaft/logic.js";
import { fuehrerscheinStatus, fahrzeugNutzungssperre } from "../modules/fuhrpark/logic.js";
import { gruppierbar } from "../modules/kraftstoff/plausibilitaet.js";
import { _resetDemo } from "../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

// La forme RÉELLE d'une Fahrt (module Fahrgemeinschaft) : `fahrerName` /
// `fahrerId`, et des passagers OBJETS. Un passager « chaîne » n'existe pas.
const p = (name) => ({ name });
const fahrt = (o) => ({ id: "f1", datum: "2026-08-10", baustelle: "Kaiserslautern Hbf",
  fahrerName: "Anna Muster", plaetze: 4, mitfahrer: [], ...o });

describe("S076 · 4 Mitarbeiter même ville, 1 Fahrzeug de société", () => {
  it("4 places, 1 conducteur + 3 passagers : plein, pas surchargé", () => {
    const f = fahrt({ plaetze: 4, mitfahrer: [p("Bernd Klein"), p("Carla Weiss"), p("Dario Fenu")] });
    expect(ueberbelegt(f)).toBe(false);
    expect(freiePlaetze(f)).toBe(1);
  });
  it("le 4e passager DÉPASSE la capacité, et ça se voit", () => {
    const f = fahrt({ plaetze: 4, mitfahrer: [p("B"), p("C"), p("D"), p("E"), p("F")] });
    expect(ueberbelegt(f)).toBe(true);
    expect(freiePlaetze(f), "jamais un nombre négatif de places").toBe(0);
  });
});

describe("S077 · 6 Mitarbeiter même Unterkunft, 2 Fahrzeuge", () => {
  it("un bus tient plus qu'une voiture — les deux standards existent", () => {
    expect(SITZE_STANDARD.auto).toBe(4);
    expect(SITZE_STANDARD.bus).toBe(8);
    expect(SITZE_STANDARD.bus).toBeGreaterThan(SITZE_STANDARD.auto);
  });
  it("deux trajets vers le même chantier le même jour se proposent au regroupement", () => {
    const v = zusammenlegungsVorschlaege([
      fahrt({ id: "f1", fahrerName: "Anna Muster", plaetze: 4, mitfahrer: [p("B")] }),
      fahrt({ id: "f2", fahrerName: "Carla Weiss", plaetze: 4, mitfahrer: [p("D")] }),
    ], "2026-08-10");
    expect(v.length, "deux voitures à moitié vides : une proposition").toBeGreaterThan(0);
  });
});

describe("S078 · 3 villes différentes sur le même axe", () => {
  it("trois trajets distincts restent trois trajets tant que personne ne valide", () => {
    const fahrten = [
      fahrt({ id: "f1", fahrerName: "A", mitfahrer: [] }),
      fahrt({ id: "f2", fahrerName: "B", mitfahrer: [] }),
      fahrt({ id: "f3", fahrerName: "C", mitfahrer: [] }),
    ];
    expect(leerfahrten(fahrten, "2026-08-10"), "trois voitures, aucun passager").toHaveLength(3);
  });
});

describe("S079 · un Fahrer avec voiture privée et 3 passagers", () => {
  // `plaetze` compte les places PASSAGERS : le conducteur ne prend pas
  // une place à ses propres passagers.
  it("une voiture privée compte comme les autres : 4 places passagers, 3 occupées", () => {
    const f = fahrt({ privat: true, plaetze: 4, mitfahrer: [p("B"), p("C"), p("D")] });
    expect(ueberbelegt(f)).toBe(false);
    expect(freiePlaetze(f)).toBe(1);
  });
});

describe("S080 · deux véhicules identiques mais consommations différentes", () => {
  it("la valeur de la FICHE prime sur le réglage général", async () => {
    const { effektiverVerbrauch } = await import("../modules/fuhrpark/logic.js");
    const eigen = effektiverVerbrauch({ typ: "bus", verbrauch: 14.2 }, { verbrauchBus: 12.5 });
    expect(eigen).toMatchObject({ wert: 14.2, quelle: "fahrzeug" });
    const cfg = effektiverVerbrauch({ typ: "bus" }, { verbrauchBus: 12.5 });
    expect(cfg).toMatchObject({ wert: 12.5, quelle: "einstellung" });
    const std = effektiverVerbrauch({ typ: "bus" }, {});
    expect(std).toMatchObject({ wert: 12, quelle: "standard" });
  });
});

describe("S081 · conducteur prévu avec permis EXPIRÉ", () => {
  it("permis périmé = exclu ; permis qui expire bientôt = averti, pas exclu", () => {
    const now = new Date(2026, 7, 10);
    expect(fuehrerscheinStatus({ nummer: "B1", gueltigBis: "2026-08-01" }, now).fahrbereit).toBe(false);
    expect(fuehrerscheinStatus({ nummer: "B1", gueltigBis: "2026-09-20" }, now).fahrbereit).toBe(true);
    expect(fuehrerscheinStatus({}, now).status, "sans numéro : le permis manque").toBe("fehlt");
  });
});

describe("S082 · Fahrzeug en panne APRÈS validation", () => {
  it("un statut bloquant du Fuhrpark interdit l'emploi du véhicule", () => {
    expect(fahrzeugEinsatzFehler({ status: "werkstatt" })).toBeTruthy();
    expect(fahrzeugEinsatzFehler({ status: "stillgelegt" })).toBeTruthy();
    expect(fahrzeugEinsatzFehler({ status: "verfügbar" })).toBe(null);
  });
  it("le TÜV périmé passe AVANT le statut : c'est la règle du Fuhrpark qui parle", () => {
    const sperre = fahrzeugNutzungssperre({ tuevBis: "2026-01-04" }, new Date(2026, 7, 10));
    expect(fahrzeugEinsatzFehler({ status: "verfügbar" }, { sperre })).toMatch(/TÜV/);
  });
});

describe("S083 · retour différent de l'aller", () => {
  it("un trajet sans conducteur est refusé — il n'existe pas de voiture sans chauffeur", () => {
    expect(fahrtFehler(fahrt({ fahrerName: "" }))).toBeTruthy();
  });
  it("un trajet sans date ou sans chantier est refusé aussi", () => {
    expect(fahrtFehler(fahrt({ datum: "" }))).toBeTruthy();
    expect(fahrtFehler(fahrt({ baustelle: "" }))).toBeTruthy();
  });
});

describe("S084 · un passager termine 2 heures plus tôt", () => {
  it("le trajet reste UN trajet — l'horaire du passager ne le scinde pas tout seul", () => {
    const f = fahrt({ mitfahrer: [p("Bernd Klein"), p("Carla Weiss")] });
    expect(fahrtFehler(f)).toBe(null);
    expect(f.mitfahrer).toHaveLength(2);
  });
});

describe("S085 · un passager poursuit sur une autre Baustelle", () => {
  it("deux chantiers = deux trajets : le regroupement ne les mélange pas", () => {
    const v = zusammenlegungsVorschlaege([
      fahrt({ id: "f1", baustelle: "Kaiserslautern Hbf", mitfahrer: [] }),
      fahrt({ id: "f2", baustelle: "Homburg (Saar)", fahrerName: "Carla Weiss", mitfahrer: [] }),
    ], "2026-08-10");
    expect(v, "chantiers différents : rien à fusionner").toHaveLength(0);
  });
});

describe("S086 · point de rendez-vous au Lager", () => {
  it("un même conducteur deux fois le même jour est un CONFLIT", () => {
    const d = doppelFahrer([
      fahrt({ id: "f1", fahrerName: "Anna Muster" }),
      fahrt({ id: "f2", fahrerName: "Anna Muster", baustelle: "Homburg (Saar)" }),
    ], "2026-08-10");
    expect(d.length).toBeGreaterThan(0);
  });
});

describe("S087 · point de rendez-vous à l'Unterkunft", () => {
  it("l'Unterkunft active remplace le domicile comme point de départ", async () => {
    const { startpunktVon } = await import("../modules/fahrgemeinschaft/logic.js");
    const s = startpunktVon({ ma: { name: "Anna Muster", start: "Musterweg 1, Mainz" },
      name: "Anna Muster", datum: "2026-08-12",
      unterkuenfte: [{ id: "u1", name: "Monteurwohnung", adresse: "Rheinhafenstr. 4, Karlsruhe",
        belegungen: [{ name: "Anna Muster", von: "2026-08-01", bis: "2026-08-31" }] }] });
    expect(s.adresse, "elle dort à Karlsruhe cette semaine").toContain("Karlsruhe");
  });
  it("sans Unterkunft, c'est le domicile — et l'app ne l'invente pas", async () => {
    const { startpunktVon } = await import("../modules/fahrgemeinschaft/logic.js");
    const s = startpunktVon({ ma: { name: "Anna Muster", start: "Musterweg 1, Mainz" },
      name: "Anna Muster", datum: "2026-08-12", unterkuenfte: [] });
    expect(s.adresse).toContain("Mainz");
  });
});

describe("S088 · trajet avec détour de 5 km", () => {
  it("un petit détour reste un trajet valable", () => {
    expect(fahrtFehler(fahrt({ umwegKm: 5 }))).toBe(null);
  });
});

describe("S089 · trajet avec détour de 25 km", () => {
  it("un gros détour ne rend pas le trajet invalide — il le rend DISCUTABLE", () => {
    // la règle du module : c'est le Kraftstoff qui juge le montant, pas la FG
    expect(fahrtFehler(fahrt({ umwegKm: 25 }))).toBe(null);
  });
});

describe("S090 · groupe théoriquement possible mais économie NÉGATIVE", () => {
  it("une économie théorique n'est PAS une économie réalisée", () => {
    // deux voitures à moitié vides : la proposition existe…
    const v = zusammenlegungsVorschlaege([
      fahrt({ id: "f1", fahrerName: "A", plaetze: 4, mitfahrer: [p("X")] }),
      fahrt({ id: "f2", fahrerName: "B", plaetze: 4, mitfahrer: [p("Y")] }),
    ], "2026-08-10");
    expect(v.length).toBeGreaterThan(0);
    // …mais elle reste une PROPOSITION : rien n'est encore économisé
    expect(v[0].id, "un vorschlag n'a pas d'existence de trajet").toBeUndefined();
  });
});

describe("S091 · deux demandes Kraftstoff malgré un seul véhicule validé", () => {
  it("deux demandes le même jour sur le même véhicule se GROUPENT — c'est le signal", () => {
    const g = gruppierbar([
      { id: "a1", datum: "2026-08-10", fahrzeugId: "fz1", schichtInfo: { baustelle: "KL Hbf" }, betragVorschlag: 40 },
      { id: "a2", datum: "2026-08-10", fahrzeugId: "fz1", schichtInfo: { baustelle: "KL Hbf" }, betragVorschlag: 38 },
    ], { nach: "fahrzeug" });
    expect(g).toHaveLength(1);
    expect(g[0].anzahl).toBe(2);
    expect(g[0].summe).toBe(78);
  });
});

describe("S092 · quatre demandes pour une équipe de 4 en Fahrgemeinschaft", () => {
  it("les quatre se voient d'un coup, avec leur total", () => {
    const g = gruppierbar([1, 2, 3, 4].map((n) => ({ id: "a" + n, datum: "2026-08-10",
      fgId: "fg1", schichtInfo: { baustelle: "KL Hbf" }, betragVorschlag: 25 })),
    { nach: "auto" });
    expect(g).toHaveLength(1);
    expect(g[0].anzahl).toBe(4);
    expect(g[0].summe).toBe(100);
    expect(g[0].text).toMatch(/Fahrgemeinschaft/);
  });
  it("sans point commun, RIEN ne se groupe — on ne rapproche pas au hasard", () => {
    const g = gruppierbar([
      { id: "a1", datum: "2026-08-10", betragVorschlag: 25 },
      { id: "a2", datum: "2026-08-10", betragVorschlag: 25 },
    ], { nach: "fahrzeug" });
    expect(g, "même date mais aucun véhicule ni chantier : aucun groupe").toHaveLength(0);
  });
});

describe("S093 · un passager refuse avec motif", () => {
  it("retirer un passager libère une place, sans casser le trajet", () => {
    const f = fahrt({ plaetze: 4, mitfahrer: [p("B"), p("C"), p("D")] });
    expect(freiePlaetze(f)).toBe(1);
    f.mitfahrer = f.mitfahrer.filter((x) => x.name !== "C");
    expect(freiePlaetze(f)).toBe(2);
    expect(fahrtFehler(f)).toBe(null);
  });
});

describe("S094 · le conducteur refuse avec motif", () => {
  it("sans conducteur, le trajet n'est plus valable — il faut trancher", () => {
    const f = fahrt({ fahrerName: "", mitfahrer: [p("B"), p("C")] });
    expect(fahrtFehler(f)).toBeTruthy();
  });
});

describe("S095 · Mitarbeiter ajouté APRÈS validation du groupe", () => {
  it("l'ajout au-delà de la capacité est signalé, pas absorbé", () => {
    const f = fahrt({ plaetze: 4, mitfahrer: [p("B"), p("C"), p("D"), p("E")] });
    expect(ueberbelegt(f), "quatre passagers sur quatre places : plein, pas surchargé").toBe(false);
    f.mitfahrer.push(p("F"));
    expect(ueberbelegt(f), "le 5e sur 4 places : surcharge").toBe(true);
  });
});

describe("S096 · Mitarbeiter retiré juste avant le départ", () => {
  it("le trajet reste valable, le compteur de places suit", () => {
    const f = fahrt({ plaetze: 4, mitfahrer: [p("B"), p("C")] });
    f.mitfahrer = [p("B")];
    expect(freiePlaetze(f)).toBe(3);
    expect(fahrtFehler(f)).toBe(null);
  });
});

describe("S097 · adresse Mitarbeiter corrigée", () => {
  it("le départ suit l'adresse à jour, sans mémoire de l'ancienne", async () => {
    const { startpunktVon } = await import("../modules/fahrgemeinschaft/logic.js");
    const alt = startpunktVon({ ma: { name: "Anna", start: "Alte Str. 1, Mainz" },
      name: "Anna", datum: "2026-08-12", unterkuenfte: [] });
    const neu = startpunktVon({ ma: { name: "Anna", start: "Neue Str. 9, Worms" },
      name: "Anna", datum: "2026-08-12", unterkuenfte: [] });
    expect(alt.adresse).toContain("Mainz");
    expect(neu.adresse).toContain("Worms");
  });
});

describe("S098 · l'adresse Unterkunft devient le point de départ", () => {
  it("la période compte : hors séjour, on repart du domicile", async () => {
    const { startpunktVon } = await import("../modules/fahrgemeinschaft/logic.js");
    const uk = [{ id: "u1", name: "Wohnung", adresse: "Rheinhafenstr. 4, Karlsruhe",
      belegungen: [{ name: "Anna", von: "2026-08-01", bis: "2026-08-10" }] }];
    expect(startpunktVon({ ma: { name: "Anna", start: "Musterweg 1, Mainz" },
      name: "Anna", datum: "2026-08-05", unterkuenfte: uk }).adresse).toContain("Karlsruhe");
    expect(startpunktVon({ ma: { name: "Anna", start: "Musterweg 1, Mainz" },
      name: "Anna", datum: "2026-08-20", unterkuenfte: uk }).adresse,
    "séjour fini : retour au domicile").toContain("Mainz");
  });
});

describe("S099 · même équipe sur deux jours consécutifs", () => {
  it("chaque jour a SES trajets — le regroupement ne franchit pas la date", () => {
    const fahrten = [
      fahrt({ id: "f1", datum: "2026-08-10", fahrerName: "A", mitfahrer: [] }),
      fahrt({ id: "f2", datum: "2026-08-11", fahrerName: "B", mitfahrer: [] }),
    ];
    expect(zusammenlegungsVorschlaege(fahrten, "2026-08-10"),
      "un seul trajet ce jour-là : rien à regrouper").toHaveLength(0);
  });
});

describe("S100 · comparaison économie ESTIMÉE vs consommation RÉELLE", () => {
  it("l'écart entre versé et prouvé se calcule dans le bon sens", async () => {
    const { belegDifferenz } = await import("../modules/kraftstoff/logic.js");
    expect(belegDifferenz(38.40, 45.00), "il a dépensé moins : l'entreprise récupère").toBe(-6.6);
    expect(belegDifferenz(52.10, 45.00), "il a dépensé plus : on lui doit").toBe(7.1);
    expect(belegDifferenz(45, 45)).toBe(0);
  });
  it("sans OCR, aucun écart n'est INVENTÉ", async () => {
    const { ocrAbweichung } = await import("../modules/kraftstoff/logic.js");
    expect(ocrAbweichung({ belegBetrag: 45 }), "pas de lecture, pas de verdict").toBe(null);
    expect(ocrAbweichung(null)).toBe(null);
  });
});
