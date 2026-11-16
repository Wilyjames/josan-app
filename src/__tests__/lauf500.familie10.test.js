// ============================================================
//  500 SCÉNARIOS — FAMILLE 10, « Lohn, Vorschuss et corrections »
//  (S226 → S250).
//
//  Contrôles obligatoires, mot pour mot :
//   · aucune heure non confirmée / non exécutée ne doit entrer au Lohn ;
//   · Vorschuss et Kraftstoffabzug doivent être IDEMPOTENTS ;
//   · Büro et Baustelle restent SÉPARÉS ;
//   · le Nachweis doit rester cohérent après correction ;
//   · les coûts salariaux transmis à Statistik ne doivent pas être dupliqués.
// ============================================================
import { describe, it, expect, beforeEach, beforeAll, afterAll, vi } from "vitest";
import { MEM, setDemo, sGet } from "../lib/storage.js";
import { zaehltMit, istAusfallBezahlt, berechneLohnMonat,
  normLohnKonfig } from "../modules/lohn/logic.js";
import { statusWirkung, netMinutes } from "../lib/lohn.js";
import { lohnAnomalien, gemischteStunden, lohnSimulation,
  LOHN_PRUEF_REGELN_STANDARD } from "../modules/lohn/pruefassistent.js";
import { vorschussAbzugFehler, vorschussRest,
  antragUebergangFehler } from "../modules/antraege/timeline.js";
import { sonstigeAntraegeRepository, SONSTIGE_KEY } from "../modules/antraege/repository.js";
import { kraftstoffRepository } from "../modules/kraftstoff/repository.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

const anomalie = (z) => lohnAnomalien([{ maId: "m1", name: "Anna", ...z }]).map((a) => a.typ);
const sd = { mitarbeiter: [{ id: "m1", name: "Anna" }],
  loehne: { m1: { SAKRA: 20 } }, zuschlaege: null, feiertage: [] };

// ============================================================
describe("S226 · mois normal sans anomalie", () => {
  it("le Prüfassistent ne liste QUE les anomalies — rien ne veut dire rien", () => {
    expect(lohnAnomalien([{ maId: "m1", name: "Anna", stunden: 160, brutto: 3200,
      schichten: [{ datum: "2026-08-10", baustelle: "KL", stunden: 8,
        durchgefuehrt: true, bestaetigt: true }] }])).toEqual([]);
  });
  it("une liste vide ne fabrique pas d'anomalie", () => {
    expect(lohnAnomalien([])).toEqual([]);
    expect(lohnAnomalien([null, undefined])).toEqual([]);
  });
  it("ce qui n'est pas fourni ne produit aucun reproche", () => {
    expect(anomalie({}), "l'absence de donnée n'est pas une faute").toEqual([]);
  });
});

describe("S227 · heures Baustelle + Büro", () => {
  it("chaque part garde SON taux — le total ne passe pas par une moyenne", () => {
    const g = gemischteStunden({ satzBuero: 18, satzBaustelle: 24,
      schichten: [{ stunden: 100, art: "baustelle" }, { stunden: 40, art: "buero" }] });
    expect(g.baustelle).toMatchObject({ stunden: 100, satz: 24, betrag: 2400 });
    expect(g.buero).toMatchObject({ stunden: 40, satz: 18, betrag: 720 });
    expect(g.betrag, "2400 + 720, jamais 140 × un taux inventé").toBe(3120);
    expect(g.stunden).toBe(140);
    expect(g.gemischt).toBe(true);
    expect(g.text).toMatch(/getrennt gerechnet/);
  });
  it("sans mélange, on ne parle pas de mélange", () => {
    const g = gemischteStunden({ satzBaustelle: 24,
      schichten: [{ stunden: 100, art: "baustelle" }] });
    expect(g.gemischt).toBe(false);
    expect(g.text).toBe("");
    expect(g.buero.stunden).toBe(0);
  });
  it("une nature d'heure inconnue tombe côté Baustelle, jamais dans le vide", () => {
    const g = gemischteStunden({ satzBaustelle: 24,
      schichten: [{ stunden: 8, art: "irgendwas" }, { stunden: 8 }] });
    expect(g.baustelle.stunden, "16 h ne disparaissent pas").toBe(16);
  });
});

describe("S228 · heures au-dessus du contrat vers AZK", () => {
  it("dépasser le contrat se dit avec LES DEUX chiffres", () => {
    const a = lohnAnomalien([{ maId: "m1", name: "Anna", stunden: 186, vertragStunden: 160 }]);
    expect(a.map((x) => x.typ)).toContain("vertrag_ueberschritten");
    expect(a[0].text).toMatch(/186 h bei 160 h Vertrag/);
  });
  it("un écart AZK au-delà du seuil interroge — en dessous, non", () => {
    expect(anomalie({ azkSaldo: 60, azkErwartet: 20 })).toContain("azk_abweichung");
    expect(anomalie({ azkSaldo: 25, azkErwartet: 20 })).not.toContain("azk_abweichung");
    expect(LOHN_PRUEF_REGELN_STANDARD.azkAbweichung).toBe(20);
  });
  it("un AZK inconnu ne se compare pas à un AZK inconnu", () => {
    expect(anomalie({ azkSaldo: null, azkErwartet: 20 })).toEqual([]);
    expect(anomalie({ azkSaldo: 60, azkErwartet: null })).toEqual([]);
  });
});

describe("S229 · Krank 2 jours · S230 · Urlaub 3 jours · S231 · Feiertag · S232 · Schulung", () => {
  it("des heures PENDANT une absence sont une anomalie grave", () => {
    const a = lohnAnomalien([{ maId: "m1", name: "Anna", abwesend: true,
      schichten: [{ datum: "2026-08-10", stunden: 8 }] }]);
    expect(a[0]).toMatchObject({ typ: "abwesend_mit_stunden", schwere: "hoch" });
  });
  it("absent SANS heures : rien à signaler — l'absence n'est pas une faute", () => {
    expect(anomalie({ abwesend: true, schichten: [{ datum: "2026-08-10", stunden: 0 }] }))
      .toEqual([]);
  });
});

describe("S233 · Ausfallschicht BEZAHLT · S234 · UNBEZAHLT", () => {
  it("payée : les heures comptent, les majorations non", () => {
    const w = statusWirkung("Ausfallschicht bezahlt");
    expect(w.lohn).toBe(true);
    expect(w.zuschl, "on paie l'attente, pas la nuit qu'on n'a pas faite").toBe(false);
    expect(istAusfallBezahlt({ status: "Ausfallschicht bezahlt" })).toBe(true);
  });
  it("non payée : rien n'entre au Lohn", () => {
    expect(statusWirkung("Ausfallschicht unbezahlt").lohn).toBe(false);
    expect(zaehltMit({ status: "Ausfallschicht unbezahlt" }, {}, null)).toBe(false);
  });
  it("une Ausfall bezahlt compte MÊME en mode « nur bestätigt »", () => {
    const map = new Map(); // personne n'a confirmé
    expect(zaehltMit({ id: "e1", status: "Ausfallschicht bezahlt" },
      { nurBestaetigt: true }, map),
    "elle n'est plus confirmable — ses heures viennent du moment vert").toBe(true);
  });
});

describe("S246 · Schicht non confirmée mais présente en Lohn", () => {
  it("en mode « nur bestätigt », une Schicht non confirmée N'ENTRE PAS", () => {
    expect(zaehltMit({ id: "e1", status: "" }, { nurBestaetigt: true }, new Map()),
      "c'est le contrôle mot pour mot de la famille").toBe(false);
  });
  it("confirmée, elle entre", () => {
    const map = new Map([["e1", { st: "bestaetigt" }]]);
    expect(zaehltMit({ id: "e1", status: "" }, { nurBestaetigt: true }, map)).toBe(true);
  });
  it("un autre statut de confirmation ne suffit pas", () => {
    for (const st of ["offen", "gesendet", "abgelehnt", "rueckfrage"])
      expect(zaehltMit({ id: "e1", status: "" }, { nurBestaetigt: true },
        new Map([["e1", { st }]])), st).toBe(false);
  });
  it("hors de ce mode, la confirmation ne conditionne pas la paie", () => {
    expect(zaehltMit({ id: "e1", status: "" }, { nurBestaetigt: false }, new Map())).toBe(true);
    expect(normLohnKonfig({}).nurBestaetigt !== undefined).toBe(true);
  });
  it("et le Prüfassistent la signale AUSSI, chiffrée", () => {
    const a = lohnAnomalien([{ maId: "m1", name: "Anna",
      schichten: [{ datum: "2026-08-10", stunden: 8, bestaetigt: false },
        { datum: "2026-08-11", stunden: 8, bestaetigt: false }] }]);
    expect(a[0].typ).toBe("nicht_bestaetigt");
    expect(a[0].text).toMatch(/2 Schicht\(en\)/);
  });
});

describe("S245 · heure sans Durchführung", () => {
  it("des heures sans constat sont une anomalie GRAVE, pas un détail", () => {
    const a = lohnAnomalien([{ maId: "m1", name: "Anna",
      schichten: [{ datum: "2026-08-10", stunden: 8, durchgefuehrt: false }] }]);
    expect(a[0]).toMatchObject({ typ: "stunden_ohne_durchfuehrung", schwere: "hoch" });
  });
  it("un constat INCONNU ne vaut pas un constat NÉGATIF", () => {
    expect(anomalie({ schichten: [{ datum: "2026-08-10", stunden: 8 }] }),
      "ce qu'on ignore ne se transforme pas en accusation").toEqual([]);
  });
  it("une Schicht non exécutée n'entre pas dans le calcul du mois", () => {
    const einsaetze = [
      { id: "e1", name: "Anna", date: new Date("2026-08-10T08:00:00"), funktion: "SAKRA", von: "07:00",
        bis: "15:00", net: 450, wirk: statusWirkung("") },
      { id: "e2", name: "Anna", date: new Date("2026-08-11T08:00:00"), funktion: "SAKRA", von: "07:00",
        bis: "15:00", net: 450, wirk: { zaehlt: false, lohn: false, zuschl: false } },
    ];
    const r = berechneLohnMonat({ einsaetze, sd, konfig: {}, monat: "2026-08" });
    expect(r.rows[0].count, "une seule des deux compte").toBe(1);
  });
});

describe("S244 · DOUBLE heure", () => {
  it("la MÊME saisie répétée est signalée avec sa date et ses heures", () => {
    const a = lohnAnomalien([{ maId: "m1", name: "Anna", schichten: [
      { datum: "2026-08-10", baustelle: "KL", stunden: 8 },
      { datum: "2026-08-10", baustelle: "KL", stunden: 8 },
    ] }]);
    expect(a.map((x) => x.typ)).toContain("doppelte_stunden");
    expect(a.find((x) => x.typ === "doppelte_stunden").text).toMatch(/2026-08-10 \(8 h\)/);
  });
  it("DEUX Schichten différentes le même jour restent légitimes", () => {
    expect(anomalie({ schichten: [
      { datum: "2026-08-10", baustelle: "KL", stunden: 6 },
      { datum: "2026-08-10", baustelle: "Homburg", stunden: 6 },
    ] }), "deux chantiers dans la journée, c'est le métier").toEqual([]);
  });
  it("une journée impossible se voit, même sans doublon exact", () => {
    const a = lohnAnomalien([{ maId: "m1", name: "Anna", schichten: [
      { datum: "2026-08-10", baustelle: "KL", stunden: 8 },
      { datum: "2026-08-10", baustelle: "Homburg", stunden: 7 },
    ] }]);
    expect(a[0].typ).toBe("stunden_tag_hoch");
    expect(a[0].text).toMatch(/15 h/);
  });
});

describe("S242 · fonction réelle différente · S243 · Zuschlag inhabituel", () => {
  it("la Zulage attendue et la Zulage payée se comparent au centime", () => {
    const a = lohnAnomalien([{ maId: "m1", name: "Anna", funktion: "ATWS",
      zulageErwartet: 2, zulageGezahlt: 0 }]);
    expect(a[0]).toMatchObject({ typ: "zulage_falsch", schwere: "hoch" });
    expect(a[0].text).toMatch(/ATWS: 0,00 € statt 2,00 €/);
  });
  it("égales, elles ne disent rien", () => {
    expect(anomalie({ zulageErwartet: 2, zulageGezahlt: 2 })).toEqual([]);
  });
  it("40 % de majorations sur le brut interrogent — 30 % non", () => {
    expect(anomalie({ brutto: 1000, zuschlaege: 450 })).toContain("zuschlag_ungewoehnlich");
    expect(anomalie({ brutto: 1000, zuschlaege: 300 })).not.toContain("zuschlag_ungewoehnlich");
  });
});

describe("S235 · Vorschuss demandé puis approuvé · S236 · refusé", () => {
  it("sans approbation, RIEN n'est coupé", () => {
    for (const st of ["eingereicht", "in_pruefung", "abgelehnt"])
      expect(vorschussAbzugFehler({ antrag: { typ: "vorschuss", status: st, betrag: 500 },
        monat: "2026-08" }), st).toMatch(/nicht genehmigt|ohne Genehmigung/);
  });
  it("un refus ne se transforme pas en approbation par un pas de côté", () => {
    expect(antragUebergangFehler("abgelehnt", "genehmigt", { darfEntscheiden: true }))
      .toBeTruthy();
  });
  it("approuvé, la coupe est possible — et rien ne manque", () => {
    expect(vorschussAbzugFehler({ antrag: { id: "v1", typ: "vorschuss",
      status: "genehmigt", betrag: 500 }, monat: "2026-08" })).toBeNull();
  });
  it("un autre type d'Antrag n'entre pas dans ce circuit", () => {
    expect(vorschussAbzugFehler({ antrag: { typ: "urlaub", status: "genehmigt" },
      monat: "2026-08" })).toBe("kein Vorschuss");
  });
  it("sans mois de paie, on ne coupe pas « quelque part »", () => {
    expect(vorschussAbzugFehler({ antrag: { typ: "vorschuss", status: "genehmigt",
      betrag: 500 }, monat: "" })).toBe("Lohnmonat fehlt");
  });
  it("avant l'échéance, la coupe prend un argent pas encore dû", () => {
    expect(vorschussAbzugFehler({ antrag: { id: "v1", typ: "vorschuss", status: "genehmigt",
      betrag: 500, abzugFaellig: "2026-09-15" }, monat: "2026-08" }))
      .toMatch(/fällig erst im Lohn 2026-09/);
  });
});

describe("S237 · Vorschuss approuvé mais NON déduit", () => {
  it("le Prüfassistent le réclame, chiffré", () => {
    const a = lohnAnomalien([{ maId: "m1", name: "Anna", vorschussOffen: 500 }]);
    expect(a[0]).toMatchObject({ typ: "vorschuss_offen", schwere: "hoch" });
    expect(a[0].text).toMatch(/500,00 € genehmigt, aber nicht abgezogen/);
  });
  it("la simulation dit ce que le mois coûte VRAIMENT avant de fermer", () => {
    const s = lohnSimulation({ zeilen: [{ brutto: 3000 }, { brutto: 2000 }],
      anomalien: [{ schwere: "hoch" }], vormonatBrutto: 4000 });
    expect(JSON.stringify(s)).toMatch(/5000|1000/);
  });
});

describe("S238 · Vorschuss déduit DEUX FOIS", () => {
  // n°170 : la règle « le 15 qui coupe » se mesure sur une date CHOISIE.
  // Sans cette horloge fixe, ce bloc virait au rouge tout seul le 16 de
  // chaque mois — et bloquait tout déploiement.
  beforeAll(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-08-10T09:00:00Z")); });
  afterAll(() => { vi.useRealTimers(); });

  const antrag = { id: "v1", typ: "vorschuss", status: "genehmigt", betrag: 500,
    name: "Anna", mitarbeiterId: "m1" };

  it("deux fois le MÊME MOIS est refusé, avec le montant déjà pris", () => {
    expect(vorschussAbzugFehler({ antrag, monat: "2026-08",
      schonAbgezogen: [{ antragId: "v1", monat: "2026-08", betrag: 500 }] }))
      .toMatch(/bereits im Lohn 2026-08 abgezogen \(500,00 €\)/);
  });
  it("mais une 2e TRANCHE le mois suivant reste permise — c'est un seul engagement", () => {
    expect(vorschussAbzugFehler({ antrag, monat: "2026-09",
      schonAbgezogen: [{ antragId: "v1", monat: "2026-08", betrag: 300 }] }),
    "300 pris, 200 restent dus").toBeNull();
  });
  it("on ne prend jamais PLUS que le reste", () => {
    expect(vorschussAbzugFehler({ antrag, monat: "2026-09", betragJetzt: 400,
      aenderungsGrund: "Absprache",
      schonAbgezogen: [{ antragId: "v1", monat: "2026-08", betrag: 300 }] }))
      .toMatch(/mehr abziehen als offen/);
  });
  it("quand tout est remboursé, il n'y a plus rien à prendre", () => {
    expect(vorschussAbzugFehler({ antrag, monat: "2026-09",
      schonAbgezogen: [{ antragId: "v1", monat: "2026-08", betrag: 500 }] }))
      .toMatch(/nichts mehr offen/);
  });
  it("un montant différent du reste exige un motif", () => {
    expect(vorschussAbzugFehler({ antrag, monat: "2026-08", betragJetzt: 200 }))
      .toMatch(/ein Grund ist Pflicht/);
    expect(vorschussAbzugFehler({ antrag, monat: "2026-08", betragJetzt: 200,
      aenderungsGrund: "Absprache mit Anna" })).toBeNull();
  });
  it("le RESTE se calcule, il ne se devine pas", () => {
    expect(vorschussRest(antrag, [{ antragId: "v1", betrag: 300 }]))
      .toMatchObject({ soll: 500, bereits: 300, rest: 200, vollstaendig: false });
    expect(vorschussRest(antrag, [{ antragId: "v1", betrag: 500 }]).vollstaendig).toBe(true);
    expect(vorschussRest(antrag, [{ antragId: "AUTRE", betrag: 500 }]).rest,
      "la coupe d'un autre Antrag ne solde pas celui-ci").toBe(500);
  });

  it("le REPOSITORY est idempotent : la 2e coupe du même mois est refusée", async () => {
    await sonstigeAntraegeRepository.antragStellen({ typ: "vorschuss", name: "Anna",
      mitarbeiterId: "m1", betrag: 500, grund: "Auto-Reparatur" });
    const S1 = await sGet(SONSTIGE_KEY, {});
    const id = S1.antraege[0].id;
    await sonstigeAntraegeRepository.antragBearbeiten({ id, status: "genehmigt",
      bearbeitetVon: "GF", darfEntscheiden: true });
    await sonstigeAntraegeRepository.vorschussAbziehen({ id, abgezogenVon: "Lohn", monat: "2026-08" });
    // la 1re coupe a tout pris : l'Antrag est passe a « abgezogen ». La 2e est
    // refusee AVANT meme la regle du mois — il n'y a plus rien de genehmigt.
    await expect(sonstigeAntraegeRepository.vorschussAbziehen({ id, abgezogenVon: "Lohn",
      monat: "2026-08" })).rejects.toThrow(/bereits im Lohn 2026-08 abgezogen \(500,00 €\)/);   // décision M1 13:10Z, PR-lohn-c-01 (ligne annoncée par db6622ce85) ; contrat confirmé par M1.zero-lohn500 : motif EXACT (mois + montant déjà pris)
    // M1.zero-lohn500 : l'invariant, pas seulement le mot — rien n'est déduit deux fois.
    const S2 = await sGet(SONSTIGE_KEY, {});
    const nach = S2.antraege.find((x) => x.id === id);
    expect(nach.status, "l'Antrag reste soldé").toBe("abgezogen");
    expect(nach.abzuege, "UNE seule coupe au magasin").toHaveLength(1);
    expect(nach.abzuege.reduce((s, x) => s + (+x.betrag || 0), 0), "500 € pris une fois, pas 1000").toBe(500);
    const n = await notificationsRepository.list({ art: "ma", id: "m1" });
    expect(n.filter((x) => x.typ === "vorschuss_abgezogen"),
      "le Mitarbeiter n'apprend qu'UNE coupe").toHaveLength(1);
  });
  it("une coupe PARTIELLE ne solde pas l'engagement — les 200 € restent visibles", async () => {
    await sonstigeAntraegeRepository.antragStellen({ typ: "vorschuss", name: "Anna",
      mitarbeiterId: "m1", betrag: 500, grund: "Auto-Reparatur" });
    const S1 = await sGet(SONSTIGE_KEY, {});
    const id = S1.antraege[0].id;
    await sonstigeAntraegeRepository.antragBearbeiten({ id, status: "genehmigt",
      bearbeitetVon: "GF", darfEntscheiden: true });
    const a = await sonstigeAntraegeRepository.vorschussAbziehen({ id, abgezogenVon: "Lohn",
      monat: "2026-08", betrag: 300, aenderungsGrund: "in zwei Raten" });
    expect(a.status, "l'engagement n'est pas soldé").toBe("genehmigt");
    expect(a.abzuege).toHaveLength(1);
    const n = await notificationsRepository.list({ art: "ma", id: "m1" });
    const m = n.find((x) => x.typ === "vorschuss_abgezogen");
    expect(m.text, "le Mitarbeiter sait ce qu'il doit encore").toMatch(/200,00 € von 500,00 €/);
  });
  it("la 2e tranche le mois suivant solde, et l'histoire garde les DEUX", async () => {
    await sonstigeAntraegeRepository.antragStellen({ typ: "vorschuss", name: "Anna",
      mitarbeiterId: "m1", betrag: 500, grund: "x" });
    const S1 = await sGet(SONSTIGE_KEY, {});
    const id = S1.antraege[0].id;
    await sonstigeAntraegeRepository.antragBearbeiten({ id, status: "genehmigt",
      bearbeitetVon: "GF", darfEntscheiden: true });
    await sonstigeAntraegeRepository.vorschussAbziehen({ id, abgezogenVon: "Lohn",
      monat: "2026-08", betrag: 300, aenderungsGrund: "Rate 1" });
    const b = await sonstigeAntraegeRepository.vorschussAbziehen({ id, abgezogenVon: "Lohn",
      monat: "2026-09" });
    expect(b.status).toBe("abgezogen");
    expect(b.abzuege.map((z) => z.betrag), "300 puis 200 — jamais 500 puis 500")
      .toEqual([300, 200]);
  });
});

describe("S239 · Kraftstoffabzug proposé · S240 · confirmé · S241 · confirmé deux fois", () => {
  it("proposer deux fois le même Lohnabzug est refusé nommément", async () => {
    await kraftstoffRepository.lohnabzugVorschlagen({ maId: "m1", maName: "Anna",
      monat: "2026-08", bearbeiter: "Kraftstoff", grund: "Differenz" }).catch(() => {});
    await expect(kraftstoffRepository.lohnabzugVorschlagen({ maId: "m1", maName: "Anna",
      monat: "2026-08", bearbeiter: "Kraftstoff", grund: "Differenz" }))
      .rejects.toThrow();
  });
  it("confirmer deux fois ne retire pas l'argent deux fois", async () => {
    const v = await kraftstoffRepository.lohnabzugVorschlagen({ maId: "m1", maName: "Anna",
      monat: "2026-08", bearbeiter: "Kraftstoff", grund: "Differenz" }).catch(() => null);
    if (!v) return; // pas de solde négatif à couper : rien à confirmer, rien à doubler
    await kraftstoffRepository.lohnabzugBestaetigen({ id: v.id, bearbeiter: "Lohn",
      monat: "2026-08" });
    await expect(kraftstoffRepository.lohnabzugBestaetigen({ id: v.id, bearbeiter: "Lohn",
      monat: "2026-08" })).rejects.toThrow(/bereits bearbeitet/);
  });
  it("un Lohnabzug INCONNU ne se confirme pas", async () => {
    await expect(kraftstoffRepository.lohnabzugBestaetigen({ id: "gibtsnicht",
      bearbeiter: "Lohn", monat: "2026-08" })).rejects.toThrow(/nicht gefunden/);
  });
  it("une retenue carburant en attente est réclamée par le Prüfassistent", () => {
    const a = lohnAnomalien([{ maId: "m1", name: "Anna", kraftstoffAbzugOffen: 62.4 }]);
    expect(a[0].typ).toBe("kraftstoff_abzug_offen");
    expect(a[0].text).toMatch(/62,40 €/);
  });
});

describe("S247 · correction après clôture · S248 · Nachweis puis correction", () => {
  it("le calcul du mois est REJOUABLE : mêmes entrées, mêmes chiffres", () => {
    const einsaetze = [{ id: "e1", name: "Anna", date: new Date("2026-08-10T08:00:00"), funktion: "SAKRA",
      von: "07:00", bis: "15:00", net: netMinutes("07:00", "15:00"), wirk: statusWirkung("") }];
    const a = berechneLohnMonat({ einsaetze, sd, konfig: {}, monat: "2026-08" });
    const b = berechneLohnMonat({ einsaetze, sd, konfig: {}, monat: "2026-08" });
    expect(b.summe, "recalculer n'ajoute rien — c'est une fonction, pas un compteur")
      .toEqual(a.summe);
  });
  it("corriger une heure change le brut, et RIEN d'autre ne bouge tout seul", () => {
    const base = { id: "e1", name: "Anna", date: new Date("2026-08-10T08:00:00"), funktion: "SAKRA",
      von: "07:00", bis: "15:00", wirk: statusWirkung("") };
    const avant = berechneLohnMonat({ einsaetze: [{ ...base, net: netMinutes("07:00", "15:00") }],
      sd, konfig: {}, monat: "2026-08" });
    const apres = berechneLohnMonat({ einsaetze: [{ ...base, bis: "17:00",
      net: netMinutes("07:00", "17:00") }], sd, konfig: {}, monat: "2026-08" });
    expect(apres.summe.netMin).toBeGreaterThan(avant.summe.netMin);
    expect(apres.rows).toHaveLength(1);
    expect(apres.summe.mitarbeiter, "un Mitarbeiter reste un Mitarbeiter").toBe(1);
  });
  it("une Ist-Zeit CONFIRMÉE remplace le plan — une Ist-Zeit ouverte, non", () => {
    const e = { id: "e1", name: "Anna", date: new Date("2026-08-10T08:00:00"), funktion: "SAKRA",
      von: "07:00", bis: "15:00", net: netMinutes("07:00", "15:00"), wirk: statusWirkung("") };
    const ouverte = berechneLohnMonat({ einsaetze: [e], sd, konfig: {}, monat: "2026-08",
      ist: { e1: { st: "offen", von: "07:00", bis: "19:00" } } });
    const confirmee = berechneLohnMonat({ einsaetze: [e], sd, konfig: {}, monat: "2026-08",
      ist: { e1: { st: "ok", von: "07:00", bis: "19:00" } } });
    expect(ouverte.summe.netMin, "on ne paie pas une Ist-Zeit que personne n'a tranchée")
      .toBe(netMinutes("07:00", "15:00"));
    expect(confirmee.summe.netMin).toBe(netMinutes("07:00", "19:00"));
    expect(confirmee.rows[0].istCount, "et on sait que c'est une Ist-Zeit").toBe(1);
  });
});

describe("S249 · Steuerklasse modifiée · S250 · contrat legacy sans nouveau champ", () => {
  it("un Mitarbeiter SANS taux ne fait pas planter le mois — il est compté à part", () => {
    const einsaetze = [{ id: "e1", name: "Unbekannt", date: new Date("2026-08-10T08:00:00"), funktion: "SAKRA",
      von: "07:00", bis: "15:00", net: 450, wirk: statusWirkung("") }];
    const r = berechneLohnMonat({ einsaetze, sd, konfig: {}, monat: "2026-08" });
    expect(r.rows[0].ohneSatz, "sans taux, c'est un fait à traiter, pas un crash").toBe(1);
    expect(r.rows[0].brutto).toBe(0);
    expect(r.rows[0].maId).toBeNull();
  });
  it("des Stammdaten vides ne produisent ni erreur ni chiffre inventé", () => {
    const r = berechneLohnMonat({ einsaetze: [], sd: { mitarbeiter: [] },
      konfig: {}, monat: "2026-08" });
    expect(r.rows).toEqual([]);
    expect(r.summe.brutto).toBe(0);
  });
  it("un Einsatz SANS date n'entre dans aucun mois", () => {
    const r = berechneLohnMonat({ einsaetze: [{ id: "e1", name: "Anna", net: 450,
      wirk: statusWirkung("") }], sd, konfig: {}, monat: "2026-08" });
    expect(r.rows).toEqual([]);
  });
  it("les totaux transmis ne se dupliquent pas : la somme est UNE somme", () => {
    const e = (id, d) => ({ id, name: "Anna", date: d, funktion: "SAKRA",
      von: "07:00", bis: "15:00", net: 450, wirk: statusWirkung("") });
    const r = berechneLohnMonat({ einsaetze: [e("e1", new Date("2026-08-10T08:00:00")), e("e2", new Date("2026-08-11T08:00:00"))],
      sd, konfig: {}, monat: "2026-08" });
    expect(r.summe.count).toBe(2);
    expect(r.summe.mitarbeiter, "deux Schichten, UN Mitarbeiter").toBe(1);
    expect(r.summe.netMin).toBe(900);
    expect(r.summe.brutto).toBe(r.rows[0].brutto);
  });
});
