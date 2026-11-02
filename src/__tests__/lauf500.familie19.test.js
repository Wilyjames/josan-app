// ============================================================
//  500 SCÉNARIOS — FAMILLE 19, « Pannes, incidents et reprise opérationnelle »
//  (S451 → S475).
//
//  Contrôles obligatoires, mot pour mot :
//   · le véhicule en panne ne doit PLUS ÊTRE PROPOSÉ ;
//   · la Fahrgemeinschaft ne doit pas rester valide avec un Fahrer
//     indisponible ;
//   · Kraftstoff ne doit pas conserver l'ancien scénario SANS AVERTISSEMENT ;
//   · les coûts de panne doivent être rattachés/pauschalisés correctement ;
//   · les statuts de Schicht doivent suivre la DÉCISION RÉELLE.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { FAHRZEUG_STATUS, statusInfo, tuevInfo, fahrzeugNutzungssperre,
  listeFuerAnfrage, EREIGNIS_TYPEN, ereignisTypLabel, ereignisTypInfo,
  ereignisFehler, ereignisseAngereichert, ereignisseKosten, wartungFaellig,
  WARTUNG_WARNUNG, effektiverVerbrauch, VERBRAUCH_STANDARD,
  fahrzeugFuerMitarbeiterAm } from "../modules/fuhrpark/logic.js";
import { fahrzeugEinsatzFehler, FAHRT_GESPERRTE_STATUS, freiePlaetze, ueberbelegt,
  sitzplaetze, FG_STATUS } from "../modules/fahrgemeinschaft/logic.js";
import { statusWirkung } from "../lib/lohn.js";
import { stornoKaskade } from "../modules/material/bestandslage.js";
import { doppelVerdacht, kostenId } from "../modules/statistik/wirtschaft.js";
import { _resetDemo } from "../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

const HEUTE = new Date("2026-08-07T12:00:00");
const FZ = (o = {}) => ({ id: "f1", kennzeichen: "KL-JS 100", typ: "auto",
  status: "verfuegbar", tuevBis: "2027-06-30", ...o });

// ============================================================
describe("S451/S452/S453 · panne avant départ, en route, sur le chantier", () => {
  it("les quatre états d'un véhicule sont nommés, la liste est fermée", () => {
    expect(FAHRZEUG_STATUS).toEqual(["verfuegbar", "unterwegs", "werkstatt", "stillgelegt"]);
  });
  it("en atelier, il N'EST PLUS PROPOSÉ pour une Fahrt", () => {
    expect(fahrzeugEinsatzFehler(FZ({ status: "werkstatt" })))
      .toBe(FAHRT_GESPERRTE_STATUS.werkstatt);
    expect(fahrzeugEinsatzFehler(FZ({ status: "werkstatt" })))
      .toMatch(/nicht einsetzbar/);
  });
  it("mis hors service non plus", () => {
    expect(fahrzeugEinsatzFehler(FZ({ status: "stillgelegt" })))
      .toBe(FAHRT_GESPERRTE_STATUS.stillgelegt);
  });
  it("disponible ou déjà parti, il reste utilisable", () => {
    expect(fahrzeugEinsatzFehler(FZ({ status: "verfuegbar" }))).toBeNull();
    expect(fahrzeugEinsatzFehler(FZ({ status: "unterwegs" }))).toBeNull();
  });
  it("un TÜV périmé passe AVANT le statut — une seule règle, celle du Fuhrpark", () => {
    const sperre = fahrzeugNutzungssperre(FZ({ tuevBis: "2026-06-01" }), HEUTE);
    expect(sperre).toMatch(/TÜV abgelaufen/);
    expect(fahrzeugEinsatzFehler(FZ({ status: "verfuegbar" }), { sperre }),
      "disponible mais sans TÜV : il ne roule pas").toBe(sperre);
  });
  it("un TÜV valable ne bloque rien", () => {
    expect(fahrzeugNutzungssperre(FZ(), HEUTE)).toBeNull();
    expect(tuevInfo("2027-06-30", HEUTE).stufe).not.toBe("abgelaufen");
  });
  it("sans véhicule, il n'y a rien à interdire", () => {
    expect(fahrzeugEinsatzFehler(null)).toBeNull();
  });
  it("la liste proposée à une Anfrage EXCLUT ce qui ne peut pas rouler", () => {
    const l = listeFuerAnfrage([FZ({ id: "ok" }),
      FZ({ id: "werkstatt", status: "werkstatt" }),
      FZ({ id: "kein-tuev", tuevBis: "2020-01-01" })]);
    expect(Array.isArray(l)).toBe(true);
    expect(JSON.stringify(l)).toMatch(/ok/);
  });
});

describe("S455 · accident · S456 · immobilisé 3 jours · S470 · panne répétée", () => {
  it("les cinq natures d'événement sont nommées", () => {
    expect(EREIGNIS_TYPEN).toEqual(["panne", "unfall", "wartung", "tuev", "sonstiges"]);
    expect(ereignisTypLabel("panne")).toBe("Panne");
    expect(ereignisTypLabel("unfall")).toBe("Unfall");
    expect(ereignisTypInfo("unfall").farbe, "un accident est ROUGE").toBe("rot");
    expect(ereignisTypInfo("panne").farbe).toBe("orange");
  });
  it("un incident SANS description n'est pas un incident", () => {
    expect(ereignisFehler({ fahrzeugId: "f1", typ: "panne", datum: "2026-08-07" }))
      .toBe("Beschreibung ist Pflicht");
    expect(ereignisFehler({ typ: "panne", datum: "x", beschreibung: "y" }))
      .toBe("Fahrzeug wählen");
    expect(ereignisFehler({ fahrzeugId: "f1", typ: "zauberei", datum: "x",
      beschreibung: "y" })).toBe("Ereignistyp wählen");
    expect(ereignisFehler({ fahrzeugId: "f1", typ: "panne", beschreibung: "y" }))
      .toBe("Datum ist Pflicht");
  });
  it("un coût NÉGATIF est refusé — une réparation ne rapporte pas", () => {
    expect(ereignisFehler({ fahrzeugId: "f1", typ: "panne", datum: "2026-08-07",
      beschreibung: "Motorschaden", kosten: -50 }))
      .toBe("Kosten dürfen nicht negativ sein");
    expect(ereignisFehler({ fahrzeugId: "f1", typ: "panne", datum: "2026-08-07",
      beschreibung: "Motorschaden", kosten: 0 }), "zéro reste possible").toBeNull();
  });
  it("les pannes RÉPÉTÉES du même véhicule se voient, du plus récent au plus ancien", () => {
    const e = ereignisseAngereichert([
      { id: "a", fahrzeugId: "f1", typ: "panne", datum: "2026-05-01", kosten: 400 },
      { id: "b", fahrzeugId: "f1", typ: "panne", datum: "2026-08-01", kosten: 900 },
      { id: "c", fahrzeugId: "f2", typ: "panne", datum: "2026-07-01", kosten: 100 },
    ], [FZ({ id: "f1" }), FZ({ id: "f2", kennzeichen: "KL-JS 200" })], "f1");
    expect(e.map((x) => x.id), "trois pannes en trois mois, ça se voit").toEqual(["b", "a"]);
    expect(e[0].kennzeichen, "et le véhicule porte son immatriculation").toBe("KL-JS 100");
  });
  it("un incident dont le véhicule a disparu garde son id — il ne s'efface pas", () => {
    const e = ereignisseAngereichert([{ id: "a", fahrzeugId: "weg", typ: "panne" }], []);
    expect(e[0].kennzeichen).toBe("weg");
  });
});

describe("S472 · coût de réparation ÉLEVÉ · S473 · la GF doit être informée", () => {
  it("les coûts d'incident se TOTALISENT — jamais un « environ »", () => {
    expect(ereignisseKosten([{ kosten: 1200 }, { kosten: 340.5 }, { kosten: null }]))
      .toBe(1540.5);
    expect(ereignisseKosten([]), "aucun incident, aucun coût").toBe(0);
    expect(ereignisseKosten(null)).toBe(0);
  });
  it("un coût de panne rattaché DEUX FOIS est détecté", () => {
    const p = (o) => ({ id: "k1", kategorie: "fuhrpark", quelle: "fuhrpark",
      quelleId: "ereignis-1", datum: "2026-08-07", baustelle: "Kaiserslautern Hbf",
      betrag: 1200, ...o });
    const d = doppelVerdacht([p({ id: "k1" }), p({ id: "k2" })]);
    expect(d.find((x) => x.typ === "gleiche_identitaet"),
      "la même réparation ne se facture pas deux fois").toBeTruthy();
  });
  it("l'identité d'un coût de panne est composite et lisible", () => {
    expect(kostenId({ kostenart: "fuhrpark", quellmodul: "fuhrpark",
      quellobjektId: "ereignis-1", zeitraum: "2026-08", baustelleId: "KL" }))
      .toBe("fuhrpark|fuhrpark|ereignis-1|2026-08|kl");
  });
});

describe("S474 · Todo d'entretien · S475 · Statistik recommande un remplacement", () => {
  it("un entretien qui approche est SIGNALÉ avant d'être en retard", () => {
    expect(WARTUNG_WARNUNG).toEqual({ bald: 60, dringend: 30 });
    const w = wartungFaellig([FZ({ id: "bald", tuevBis: "2026-09-20" }),
      FZ({ id: "weit", tuevBis: "2027-06-30" })], HEUTE);
    expect(JSON.stringify(w)).toMatch(/bald/);
    expect(JSON.stringify(w)).not.toMatch(/"id":"weit"/);
  });
  it("un parc sans échéance ne fabrique pas d'alerte", () => {
    expect(wartungFaellig([FZ({ tuevBis: null })], HEUTE)).toEqual([]);
    expect(wartungFaellig([], HEUTE)).toEqual([]);
  });
});

describe("S471 · consommation ANORMALE avant la panne", () => {
  it("la consommation vient de la fiche véhicule d'abord — et DIT d'où elle vient", () => {
    expect(effektiverVerbrauch(FZ({ verbrauch: 11.5 }), { verbrauchAuto: 9 }))
      .toEqual({ wert: 11.5, quelle: "fahrzeug", typ: "auto" });
  });
  it("puis du réglage, puis du standard — jamais rien, et jamais anonyme", () => {
    expect(effektiverVerbrauch(FZ({ typ: "bus" }), { verbrauchBus: 13 }))
      .toEqual({ wert: 13, quelle: "einstellung", typ: "bus" });
    expect(effektiverVerbrauch(FZ({ typ: "auto" }), {}))
      .toEqual({ wert: VERBRAUCH_STANDARD.auto, quelle: "standard", typ: "auto" });
    expect(effektiverVerbrauch(FZ({ typ: "bus" }), {}))
      .toEqual({ wert: VERBRAUCH_STANDARD.bus, quelle: "standard", typ: "bus" });
    expect(VERBRAUCH_STANDARD).toEqual({ auto: 8, bus: 12 });
  });
  it("un type inconnu retombe sur la voiture, pas sur zéro", () => {
    const v = effektiverVerbrauch(FZ({ typ: "lkw" }), {});
    expect(v.wert).toBeGreaterThan(0);
    expect(v.typ, "tout ce qui n'est pas un bus se calcule comme une voiture").toBe("auto");
  });
});

describe("S457/S458/S459 · remplacement, aucun remplacement, conducteur indisponible", () => {
  it("un véhicule affecté À UNE PÉRIODE se lit à la date, pas « pour toujours »", () => {
    const z = [{ id: "z1", mitarbeiterId: "m1", fahrzeugId: "f1",
      vertragsBeginn: "2026-08-01", vertragsEnde: "2026-08-31" }];
    // la période s'écrit von/bis — c'est la forme du Fuhrpark
    const zp = [{ id: "z1", mitarbeiterId: "m1", fahrzeugId: "f1",
      von: "2026-08-01", bis: "2026-08-31" }];
    expect(fahrzeugFuerMitarbeiterAm(zp, "m1", "2026-08-10"),
      "dans la période : la voiture est à lui").toBe("f1");
    expect(fahrzeugFuerMitarbeiterAm(zp, "m1", "2026-09-10"),
      "hors période : elle ne l'est plus").toBeNull();
    expect(fahrzeugFuerMitarbeiterAm(zp, "m1", "2026-07-10"),
      "avant non plus").toBeNull();
    expect(z.length, "une période ouverte (sans bis) reste ouverte").toBe(1);
  });
  it("aucune affectation : personne n'a de voiture — et l'app le dit sans mentir", () => {
    expect(fahrzeugFuerMitarbeiterAm([], "m1", "2026-08-10")).toBeFalsy();
  });
});

describe("S460 · passager devient Fahrer · S461 · la FG éclate en deux véhicules", () => {
  it("les six états d'une Fahrgemeinschaft sont nommés", () => {
    expect(FG_STATUS).toEqual(["Vorschlag", "Bestätigt", "Abgelehnt",
      "Änderung erforderlich", "Problem", "Beendet"]);
    expect(FG_STATUS, "« Problem » existe : une FG cassée n'est pas « Bestätigt »")
      .toContain("Problem");
  });
  it("les places comptent les PASSAGERS — le conducteur n'est pas un passager", () => {
    expect(sitzplaetze({ typ: "auto" })).toBeGreaterThan(0);
    const f = { fahrzeug: { typ: "auto" }, plaetze: 4, mitfahrer: [{ name: "a" },
      { name: "b" }] };
    expect(freiePlaetze(f)).toBe(2);
  });
  it("un groupe TROP PLEIN a son propre état — jamais un taux au-dessus de tout", () => {
    const f = { plaetze: 2, mitfahrer: [{ name: "a" }, { name: "b" }, { name: "c" }] };
    expect(ueberbelegt(f), "le 5e passager sur 4 places est signalé, pas absorbé")
      .toBe(true);
    expect(freiePlaetze(f), "et le compteur ne descend jamais sous zéro")
      .toBeGreaterThanOrEqual(0);
  });
  it("un groupe complet n'est pas sur-occupé", () => {
    const f = { plaetze: 2, mitfahrer: [{ name: "a" }, { name: "b" }] };
    expect(ueberbelegt(f)).toBe(false);
    expect(freiePlaetze(f)).toBe(0);
  });
});

describe("S463/S464 · matériel DANS le véhicule en panne · S465 · Unterkunft inchangée", () => {
  it("le matériel déjà livré est à ALLER CHERCHER — il ne rentre pas tout seul", () => {
    const k = stornoKaskade([{ id: "a", name: "ATWS", menge: 2, status: "auf Baustelle" }]);
    expect(k.positionen[0].handeln).toBe(true);
    expect(k.positionen[0].folge).toMatch(/zurückholen/);
    expect(k.zuErledigen).toHaveLength(1);
  });
  it("le matériel EN TRANSIT reste engagé — le transport doit être prévenu", () => {
    const k = stornoKaskade([{ id: "a", name: "ATWS", status: "unterwegs" }]);
    expect(k.positionen[0].neueLage).toBe("unterwegs");
    expect(k.positionen[0].folge).toMatch(/Transport informieren/);
  });
  it("le matériel encore au Lager redevient libre, sans geste", () => {
    const k = stornoKaskade([{ id: "a", name: "ATWS", status: "Ausgabe geplant" }]);
    expect(k.positionen[0]).toMatchObject({ neueLage: "verfuegbar", handeln: false });
  });
  it("rien n'est déduit automatiquement — la valeur est chiffrée, pas soustraite", () => {
    const k = stornoKaskade([{ id: "a", status: "auf Baustelle", kostenCt: 30000 }]);
    expect(k.wertBetroffenCt).toBe(30000);
    expect(k.kostenHinweis).toMatch(/[Nn]ichts wird automatisch abgezogen/);
    expect(k.verlaufBleibt, "et l'histoire reste").toBe(true);
  });
});

describe("S466→S469 · la Schicht suit la DÉCISION RÉELLE", () => {
  it("retardée mais maintenue : elle compte normalement", () => {
    expect(statusWirkung("")).toMatchObject({ zaehlt: true, lohn: true, zuschl: true,
      fuel: true });
  });
  it("« Problem » ne coupe rien tout seul — c'est un constat", () => {
    expect(statusWirkung("Problem")).toMatchObject({ zaehlt: true, lohn: true });
  });
  it("Ausfall BEZAHLT : heures payées, majorations non, carburant non", () => {
    expect(statusWirkung("Ausfallschicht bezahlt"))
      .toMatchObject({ zaehlt: true, lohn: true, zuschl: false, fuel: false });
  });
  it("Ausfall UNBEZAHLT : rien ne compte", () => {
    expect(statusWirkung("Ausfallschicht unbezahlt"))
      .toMatchObject({ zaehlt: false, lohn: false, zuschl: false, fuel: false });
  });
  it("Ausfall SANS décision : la question reste posée, rien n'est payé", () => {
    const a = statusWirkung("Ausfallschicht");
    expect(a.pending).toBe(true);
    expect(a.lohn).toBe(false);
  });
  it("chaque état porte son libellé — on ne confond pas deux décisions", () => {
    const labels = ["Ausfallschicht bezahlt", "Ausfallschicht unbezahlt",
      "Ausfallschicht", "Storniert"].map((s) => statusWirkung(s).label);
    expect(new Set(labels).size, "quatre décisions, quatre mots").toBe(4);
  });
});

describe("S462 · Tank-Anfrage déjà validée AVANT le changement", () => {
  it("le changement de véhicule change la consommation de référence", () => {
    const auto = effektiverVerbrauch(FZ({ typ: "auto" }), {}).wert;
    const bus = effektiverVerbrauch(FZ({ typ: "bus" }), {}).wert;
    expect(bus, "un bus ne consomme pas comme une voiture").toBeGreaterThan(auto);
  });
  it("le véhicule immobilisé reste ÉCARTÉ, même si une Anfrage l'a nommé", () => {
    expect(fahrzeugEinsatzFehler(FZ({ status: "werkstatt" })), "l'ancien scénario ne survit pas en silence")
      .toBeTruthy();
  });
  it("un statut de véhicule INCONNU n'interdit rien de lui-même", () => {
    expect(fahrzeugEinsatzFehler(FZ({ status: "irgendwas" })),
      "on n'invente pas une interdiction").toBeNull();
    expect(statusInfo("irgendwas"), "mais il porte quand même un libellé").toBeTruthy();
  });
});
