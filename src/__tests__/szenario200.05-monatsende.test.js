import "./_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  LES 200 SCÉNARIOS — ⑤ LA FIN DE MOIS (136 à 170)
//
//  C'est le moment où tout ce qui a été saisi devient de l'argent. Lili, la
//  Lohnbuchhaltung, ouvre son mois. Ce qu'elle voit doit être exactement ce
//  que le Stundenzettel imprime, et exactement ce que le Steuerberater
//  reçoit. Trois documents, un seul chiffre.
// ============================================================
import { describe, it, expect } from "vitest";
import { nachweisMonat, nachweisSaetze, vmaRegel, NACHWEIS_SAETZE_STANDARD } from "../modules/lohn/nachweis.js";
import { rateFor, zusatzFuer, zuschlaegeFuer, ZUSCHLAG_DEF, statusWirkung, normSd } from "../lib/lohn.js";
import { azkMonat, azkKette, vertragMitVolumen, absenzBezahlt, zuschlaegeErlaubt, steuerklasseVon } from "../lib/vertrag.js";
import { emptyBlock, allEinsaetze } from "../lib/woche.js";
import { isoDay, dayDate } from "../lib/dates.js";

const LUNDI = new Date("2026-08-03T00:00:00").toISOString();

/** Le dossier de la maison : deux Mitarbeiter, deux régimes. */
const SD = normSd({
  mitarbeiter: [
    { id: "ma-dorian", name: "Dorian Hellmann", vertrag: "vollzeit_168", steuerklasse: 1 },
    { id: "ma-lili", name: "Lili Muster", vertrag: "teilzeit_80", steuerklasse: 4 },
  ],
  loehne: {
    "ma-dorian": { std: 18 },
    "ma-lili": { std: 15, zusaetze: { "250": 2.5 } },   // barème négocié
  },
  funktionsZusaetze: { "100": 0, "250": 1 },
});

/** Une semaine de travail réelle pour un nom donné. */
function semaine({ name, tage = [0, 1, 2, 3, 4], uhrzeit = "07:00-15:30", status = "", funktion = "100 SI" }) {
  const b = emptyBlock();
  for (const d of tage) {
    b.titles[d] = "Kaiserslautern Hbf";
    b.days[d] = { ...b.days[d], uhrzeit, kunde: "InfraGo", anr: "A-2291", status };
  }
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d)
    ? { gemeldet: name, abgerechnet: "", funktion }
    : { gemeldet: "", abgerechnet: "", funktion: "" })) }];
  return { tag: "KW32", monday: LUNDI, blocks: [b] };
}
const eins = (w) => allEinsaetze({ weeks: [w] });

// ============================================================
describe("⑤ le taux horaire — ce que vaut une heure", () => {
  it("136 · Grundlohn seul quand la fonction ne porte aucun Zusatz", () => {
    expect(rateFor(SD, "ma-dorian", "100 SI")).toBe(18);
  });

  it("137 · Grundlohn + Zusatz global du code", () => {
    expect(rateFor(SD, "ma-dorian", "250 BE")).toBe(19);
  });

  it("138 · le barème INDIVIDUEL de Lili prime sur le global (Bloc 11)", () => {
    expect(rateFor(SD, "ma-lili", "250 BE"), "15 + 2,50 négociés, pas 15 + 1").toBe(17.5);
  });

  it("139 · la paie et le Nachweis lisent le MÊME Zusatz — plus deux tables", () => {
    for (const id of ["ma-dorian", "ma-lili"]) {
      const l = SD.loehne[id];
      expect(rateFor(SD, id, "250 BE") - Number(l.std)).toBe(zusatzFuer("250 BE", l, SD));
    }
  });

  it("140 · sans Grundlohn, aucun Zusatz ne paie personne", () => {
    const sd = normSd({ ...SD, loehne: { ...SD.loehne, "ma-x": { std: 0, zusaetze: { "250": 5 } } },
      mitarbeiter: [...SD.mitarbeiter, { id: "ma-x", name: "X" }] });
    expect(rateFor(sd, "ma-x", "250 BE")).toBe(0);
  });

  it("141 · un taux EXPLICITE saisi pour ce MA dit déjà le total — il ne s'additionne pas", () => {
    const sd = normSd({ ...SD, loehne: { ...SD.loehne, "ma-dorian": { std: 18, "250 BE": 30 } } });
    expect(rateFor(sd, "ma-dorian", "250 BE")).toBe(30);
  });
});

// ============================================================
describe("⑤ les majorations — nuit, dimanche, férié", () => {
  const e = (von, bis, tag) => ({ von, bis, net: 480, tag });

  it("142 · un jour ouvrable de jour ne porte aucune majoration", () => {
    const z = zuschlaegeFuer(SD, e("07:00", "15:30", 0), new Date("2026-08-03"), 18);
    expect(z.sum).toBe(0);
  });

  it("143 · la nuit déclenche la majoration NZ", () => {
    const z = zuschlaegeFuer(SD, e("22:00", "06:00", 0), new Date("2026-08-03"), 18);
    expect(z.list.some((x) => /Nacht/.test(x.name))).toBe(true);
  });

  it("144 · le dimanche déclenche SZ", () => {
    const z = zuschlaegeFuer(SD, e("07:00", "15:30", 6), new Date("2026-08-09"), 18);
    expect(z.list.some((x) => /Sonntag/.test(x.name))).toBe(true);
  });

  it("145 · un jour FÉRIÉ déclenche FZ — et le taux est celui de la règle réglable", () => {
    const z = zuschlaegeFuer(SD, e("07:00", "15:30", 3), new Date("2026-05-14"), 18);
    expect(z.list.some((x) => /Feiertag/.test(x.name))).toBe(true);
    const regel = ZUSCHLAG_DEF.regeln.find((r) => r.typ === "feiertag");
    expect(regel.proz, "le taux vit dans la règle, éditable dans Konditionen").toBe(125);
  });

  it("146 · le Nachweis imprime le MÊME taux que la paie applique (décision 07.08)", () => {
    const s = nachweisSaetze(SD);
    expect(s.fz).toBe(125);
    expect(s.nz).toBe(25);
    expect(s.sz).toBe(50);
  });

  it("147 · changer le taux dans Konditionen change les DEUX documents", () => {
    const sd = { ...SD, zuschlaege: { ...ZUSCHLAG_DEF,
      regeln: ZUSCHLAG_DEF.regeln.map((r) => (r.typ === "feiertag" ? { ...r, proz: 110 } : r)) } };
    expect(nachweisSaetze(sd).fz, "un seul réglage gouverne tout").toBe(110);
  });

  it("148 · une règle DÉSACTIVÉE fait retomber le Nachweis sur le taux du gabarit", () => {
    const sd = { ...SD, zuschlaege: { ...ZUSCHLAG_DEF,
      regeln: ZUSCHLAG_DEF.regeln.map((r) => (r.typ === "feiertag" ? { ...r, aktiv: false } : r)) } };
    expect(nachweisSaetze(sd).fz).toBe(NACHWEIS_SAETZE_STANDARD.fz);
  });

  it("149 · un contrat « ohne Zuschläge » voit ses heures, mais l'argent ne suit pas", () => {
    expect(zuschlaegeErlaubt({ vertrag: "teilzeit_80_oz" })).toBe(false);
    expect(zuschlaegeErlaubt({ vertrag: "vollzeit" })).toBe(true);
  });
});

// ============================================================
describe("⑤ le Stundenzettel de Dorian — août 2026", () => {
  const n = () => nachweisMonat({ monat: "2026-08", name: "Dorian Hellmann", sd: SD,
    einsaetze: eins(semaine({ name: "Dorian Hellmann" })) });

  it("150 · l'en-tête porte son nom, son mois et son contrat", () => {
    const r = n();
    expect(r.kopf.mitarbeiter).toBe("Dorian Hellmann");
    expect(r.kopf.monat).toBe("2026-08");
    expect(r.kopf.standArbeitsvertrag).toMatch(/Vollzeit/);
  });

  it("151 · une ligne par jour travaillé, avec sa pause déduite", () => {
    const r = n();
    const jours = r.zeilen.filter((z) => z.art === "einsatz");
    expect(jours).toHaveLength(5);
    expect(jours[0].std, "8h30 moins 30 min").toBe(8);
    expect(jours[0].pause).toBe(0.5);
  });

  it("152 · le damier compte les heures sous le bon code de fonction", () => {
    expect(n().zaehler.funktionen["100"]).toBe(40);
  });

  it("153 · le total des lignes ÉGALE le total du damier — contrôle n°1", () => {
    expect(n().kontrollen.zeilenGleichZaehler).toBe(true);
  });

  it("154 · le Grundlohn se calcule sur les heures réellement comptées", () => {
    const r = n();
    expect(r.lohnkosten.grundlohn.stunden).toBe(40);
    expect(r.lohnkosten.grundlohn.summe).toBe(720);
  });

  it("155 · une journée de 8 h ouvre un VMA, une courte n'en ouvre pas", () => {
    const vma = vmaRegel(SD);
    expect(vma.abStunden).toBe(8);
    const court = nachweisMonat({ monat: "2026-08", name: "Dorian Hellmann", sd: SD,
      einsaetze: eins(semaine({ name: "Dorian Hellmann", tage: [0], uhrzeit: "08:00-12:00" })) });
    expect(court.lohnkosten.vma).toBe(0);
  });

  it("156 · une Schicht STORNIERT n'apparaît pas du tout au Stundenzettel", () => {
    const r = nachweisMonat({ monat: "2026-08", name: "Dorian Hellmann", sd: SD,
      einsaetze: eins(semaine({ name: "Dorian Hellmann", status: "Storniert" })) });
    expect(r.zeilen).toHaveLength(0);
    expect(r.lohnkosten.grundlohn.summe).toBe(0);
  });

  it("157 · une Ausfallschicht BEZAHLT est payée mais marquée comme telle", () => {
    const r = nachweisMonat({ monat: "2026-08", name: "Dorian Hellmann", sd: SD,
      einsaetze: eins(semaine({ name: "Dorian Hellmann", tage: [0], status: "Ausfallschicht bezahlt" })) });
    expect(r.zeilen[0].ausfall, "jamais présentée comme une prestation exécutée").toBe(true);
    expect(r.lohnkosten.grundlohn.summe).toBeGreaterThan(0);
  });

  it("158 · une Ausfallschicht UNBEZAHLT ne paie rien", () => {
    const r = nachweisMonat({ monat: "2026-08", name: "Dorian Hellmann", sd: SD,
      einsaetze: eins(semaine({ name: "Dorian Hellmann", tage: [0], status: "Ausfallschicht unbezahlt" })) });
    expect(r.lohnkosten.grundlohn.summe).toBe(0);
  });

  // ============================================================
  //  06.09.2026 — RESSERRÉ (BEFUND LNS-005 · décision 31 de le propriétaire).
  //
  //  CE BANC ÉPINGLAIT LA RÈGLE D'AVANT : `gesamt = stdUndZulagen + vma`,
  //  toujours. C'est précisément ce que le défaut LNS-005 a mis au jour —
  //  910,00 € de Verpflegungsmehraufwand annoncés dans « Lohnkosten-Gesamt »
  //  de six documents officiels, et versés par AUCUNE porte : ni Lohn-Monat,
  //  ni DATEV, ni CSV. le propriétaire a tranché (décision 31, lecture B) : le VMA est
  //  une LIGNE D'INFORMATION du Stundenzettel, hors du total, tant que le
  //  régime `hinweis` court — et un réglage `auszahlung` daté, réservé à qui
  //  tient les taux, le fait entrer dans la paie ET dans le total.
  //
  //  Le banc ne se désarme pas : il exige maintenant les DEUX régimes, et la
  //  ligne du VMA doit rester IMPRIMÉE dans les deux — un total qui la
  //  laisserait dehors en la faisant aussi disparaître de la feuille serait
  //  un autre défaut, pas une réparation.
  // ============================================================
  it("159 · le total final additionne heures et primes, plus le VMA seulement quand il est VERSÉ", () => {
    const r = n();
    // ① la règle, telle qu'elle est écrite : le total compte le VMA PAYÉ.
    expect(r.lohnkosten.gesamt).toBe(
      Math.round((r.lohnkosten.stdUndZulagen + r.lohnkosten.vmaAusgezahlt) * 100) / 100);
    // ② régime de la maison (« hinweis », le défaut) : rien n'est versé, donc
    //    le total est celui des heures et des primes — 720,00 €, pas 790,00 €.
    expect(r.lohnkosten.vmaModus).toBe("hinweis");
    expect(r.lohnkosten.vmaAusgezahlt).toBe(0);
    expect(r.lohnkosten.gesamt).toBe(r.lohnkosten.stdUndZulagen);
    // ③ … et la ligne est quand même IMPRIMÉE, avec la mention qui dit
    //    pourquoi elle n'entre dans aucun total : 5 journées × 14,00 €.
    expect(r.lohnkosten.vma).toBe(70);
    expect(r.lohnkosten.vmaTage).toBe(5);
    expect(r.lohnkosten.vmaHinweis, "le document DIT que ce montant n'est pas versé").toBe(true);
    // ④ l'autre régime, mesuré et non supposé : versé, le VMA entre dans le
    //    total — la même feuille passe de 720,00 € à 790,00 €.
    const sdGezahlt = normSd({ ...SD, vma: { ...(SD.vma || {}), modus: "auszahlung" } });
    const gezahlt = nachweisMonat({ monat: "2026-08", name: "Dorian Hellmann", sd: sdGezahlt,
      einsaetze: eins(semaine({ name: "Dorian Hellmann" })) });
    expect(gezahlt.lohnkosten.vmaAusgezahlt).toBe(70);
    expect(gezahlt.lohnkosten.gesamt).toBe(
      Math.round((gezahlt.lohnkosten.stdUndZulagen + gezahlt.lohnkosten.vma) * 100) / 100);
    expect(gezahlt.lohnkosten.gesamt - r.lohnkosten.gesamt).toBe(70);
  });
});

// ============================================================
describe("⑤ le compte d'heures (AZK) de Lili — Teilzeit 80 h", () => {
  const avecKrank = (kat = []) => nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd: SD,
    einsaetze: eins(semaine({ name: "Lili Muster", tage: [0, 1] })), kategorien: kat, azkVormonat: 10 });

  it("160 · le Soll vient du contrat, pas d'un chiffre en dur", () => {
    const v = vertragMitVolumen({ vertrag: "teilzeit_80" }, SD);
    expect(v.stunden).toBe(80);
  });

  it("161 · deux jours travaillés remplissent 16 h du Soll", () => {
    expect(avecKrank().azk.ist).toBe(16);
  });

  it("162 · le manque sort du compte : Abbau, et le solde peut devenir négatif", () => {
    const a = avecKrank().azk;
    expect(a.abbau).toBe(64);
    expect(a.neu).toBe(-54);
    expect(a.unterdeckung).toBe(true);
  });

  it("163 · le Krank en Teilzeit n'est PAS payé (n°64)", () => {
    expect(absenzBezahlt(SD, { vertrag: "teilzeit_80" }, "krank")).toBe(false);
    expect(absenzBezahlt(SD, { vertrag: "vollzeit" }, "krank")).toBe(true);
  });

  it("164 · mais ses heures RESTENT dans l'AZK-Ist (n°104) — sinon on la punit deux fois", () => {
    const r = avecKrank([{ datum: "2026-08-05", kuerzel: "Krank", stunden: 8 }]);
    expect(r.azk.ist, "16 h travaillées + 8 h documentées").toBe(24);
    expect(r.lohnkosten.kategorien.krank.bezahlt, "l'argent, lui, ne suit pas").toBe(false);
  });

  it("165 · l'Urlaub, lui, est payé ET compté", () => {
    const r = avecKrank([{ datum: "2026-08-05", kuerzel: "Urlaub", stunden: 8 }]);
    expect(r.lohnkosten.kategorien.urlaub.bezahlt).toBe(true);
    expect(r.azk.ist).toBe(24);
  });

  it("166 · la chaîne AZK est arithmétiquement juste — contrôle n°3 du gabarit", () => {
    expect(avecKrank().kontrollen.azkKette).toBe(true);
  });

  it("167 · sans contrat réglé : aucun AZK inventé sans Grundlohn ; avec Grundlohn, la Standard-Referenz", () => {
    // 31.10.2026 · fix/azk-grundlohn-szenario-rot — attente PÉRIMÉE depuis K1-LOHN-AZK-CSS (a4245ae2c,
    // dans c7fc95667, GRÜN K4-PRÜFER-24 #43 6539325449) : Auftrag 30.10 (#43 6532799236, « „Kein Vertrag“
    // rechnet sichtbar mit der Standard-Referenz »), RENDU #43 6533773727. Sans Grundlohn : le solde
    // traverse ; avec Grundlohn : Soll = 8 h × 5 jours × 52 ÷ 12 = 173,33 h (azkStandardReferenz).
    const ohne = normSd({ mitarbeiter: [{ id: "m", name: "Sans Contrat" }], loehne: {} });
    const r = nachweisMonat({ monat: "2026-08", name: "Sans Contrat", sd: ohne,
      einsaetze: eins(semaine({ name: "Sans Contrat", tage: [0] })), azkVormonat: 4 });
    expect(r.azk.ohneVertrag).toBe(true);
    expect(r.azk.neu, "sans Grundlohn : le solde traverse").toBe(4);
    const sd = normSd({ mitarbeiter: [{ id: "m", name: "Sans Contrat" }], loehne: { m: { std: 15 } } });
    const g = nachweisMonat({ monat: "2026-08", name: "Sans Contrat", sd,
      einsaetze: eins(semaine({ name: "Sans Contrat", tage: [0] })), azkVormonat: 4 });
    expect(g.azk.ohneVertrag, "avec Grundlohn : Standard-Referenz").toBeFalsy();
    expect(g.azk).toMatchObject({ soll: 173.33, ist: 8, sollQuelle: "standard-referenz" });
    expect(g.azk.neu, "4 + 8 − 173,33").toBe(-161.33);
    expect(g.kontrollen.azkKette).toBe(true);
  });

  it("168 · en régime « zuschlag », l'excédent est payé et NE va PAS au compte", () => {
    const sd = normSd({ ...SD, mitarbeiter: SD.mitarbeiter.map((m) =>
      (m.id === "ma-lili" ? { ...m, ueberzeit: "zuschlag" } : m)) });
    const r = nachweisMonat({ monat: "2026-08", name: "Lili Muster", sd,
      einsaetze: eins(semaine({ name: "Lili Muster", tage: [0, 1, 2, 3, 4] })), azkVormonat: 0 });
    expect(r.azk.aufbau, "jamais les deux à la fois").toBe(0);
  });

  it("169 · le NEU d'un mois EST le Vormonat du suivant, sur toute la chaîne", () => {
    const k = azkKette([{ soll: 80, ist: 92 }, { soll: 80, ist: 70 }], 0);
    expect(k[1].vormonat).toBe(k[0].neu);
  });

  it("170 · la classe d'imposition accompagne le Mitarbeiter jusqu'à l'export", () => {
    // `normSd` fusionne le personnel STANDARD de la maison (65 personnes) :
    // on retrouve les siens par identifiant, jamais par position.
    const dorian = SD.mitarbeiter.find((m) => m.id === "ma-dorian");
    const lili = SD.mitarbeiter.find((m) => m.id === "ma-lili");
    expect(steuerklasseVon(dorian)).toBe(1);
    expect(steuerklasseVon(lili)).toBe(4);
    expect(statusWirkung("").lohn, "un Schicht sans statut est une prestation normale").toBe(true);
    void azkMonat; void isoDay; void dayDate;
  });
});
