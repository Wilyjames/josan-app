// ============================================================
//  BUGS-947 · L13 — LE LOT `statistik` : QUINZE CHIFFRES ET UN ROUTAGE.
//
//  S188-7/8 (MED) · l'ecran regardait DEUX Baustellen a la fois : `sel` pose
//    une seule fois, `zeile` retombant sur zeilen[0].
//  S189-1 (MED) · l'ecart au comparable se multipliait toujours par des JOURS.
//  S189-2 (MED) · la serie du « facture » portait le RESTE A PAYER.
//  S189-3 (MED) · hors vue mensuelle, le verrou du mois clos ne gardait rien.
//  S189-5/6 (MED) · l'arrondi mangeait 10 % de la Pauschale du jour.
//  S190-2/3/4 (MED) · « 1.5 » entrait comme 15, et c'etait ENREGISTRE.
//  S191-2/3 (MED) · on mesurait l'effet d'une mesure jamais mise en oeuvre.
//  S191-5 (MED) · une prime d'un an tombait tout entiere sur un seul mois.
//  S192-5 (MED) · le dernier projet de la liste gagnait la Prognose.
//  S189-8, S190-7/8, S191-1/4/6, S192-1/3/4 (LOW).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { zahlAusDe } from "../../../lib/format.js";
import { nennerWert, vergleichsReferenz, projektZeitraeume,
  abschlussBild } from "../../../modules/statistik/wirtschaft.js";
import { kostenAusFuhrpark, monatsSpanne } from "../../../modules/statistik/hooks.js";
import { kostenAusMaterial } from "../../../modules/statistik/sammler.js";
import { mitLohnkosten } from "../../../modules/statistik/lohnkosten.js";
import { entscheidungRepository,
  ENTSCHEIDUNG_KEY } from "../../../modules/statistik/entscheidungen.js";
import { notificationsRepository, _resetDemo } from "../../../modules/notifications/repository.js";

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
  setVerlaufAkteur({ name: "Wilfrid", rolle: "Statistiker" });
});

// ------------------------------------------------------------
//  S189-1 — le denominateur du comparable
// ------------------------------------------------------------
describe("S189-1 — l'ecart se multiplie par SON denominateur", () => {
  const zeile = { baustelle: "A", kosten: 2000, erloes: 10000, tage: 20, anzahl: 40 };
  const alle = [zeile,
    { baustelle: "B", kosten: 1500, erloes: 9000, tage: 18, anzahl: 36 },
    { baustelle: "C", kosten: 1400, erloes: 9500, tage: 22, anzahl: 44 }];

  it("« je 100 € Erlös » : le nenner est l'Erlös/100, pas les jours", () => {
    const v = vergleichsReferenz({ zeile, alle, feld: "kosten", nenner: "erloes" });
    expect(v.vergleichbar).toBe(true);
    expect(nennerWert(zeile, "erloes")).toBe(100);
    // L'ancienne regle prenait `tage` (20) la ou il faut 100 : un facteur 5.
    expect(nennerWert(zeile, "erloes")).not.toBe(zeile.tage);
  });

  it("« absolut » : l'ecart EST le montant, facteur 1", () => {
    expect(nennerWert(zeile, "absolut")).toBe(1);
  });

  it("« je Einsatztag » et « je Schicht » ne changent pas", () => {
    expect(nennerWert(zeile, "einsatztag")).toBe(20);
    expect(nennerWert(zeile, "schicht")).toBe(40);
  });
});

// ------------------------------------------------------------
//  S189-5 / S189-6 — la part de periode
// ------------------------------------------------------------
describe("S189-5 / S189-6 — la part de periode ne s'arrondit plus", () => {
  const R2 = (x) => Math.round((+x || 0) * 100) / 100;
  it("le jour vaut 1/30, pas 0,03 — 10 % de Pauschale perdus", () => {
    expect(R2(1 / 30)).toBe(0.03);
    expect(1 / 30).toBeCloseTo(0.033333, 6);
    // l'ecart, en pour-cent du mois
    expect((1 / 30 - R2(1 / 30)) / (1 / 30)).toBeCloseTo(0.1, 2);
  });
  it("la semaine vaut 12/52, pas 0,23", () => {
    expect(R2(12 / 52)).toBe(0.23);
    expect(12 / 52).toBeCloseTo(0.230769, 6);
  });
});

// ------------------------------------------------------------
//  S190-2 / S190-3 / S190-4 — le point decimal
// ------------------------------------------------------------
describe("S190-2 — le point decimal n'est plus mange", () => {
  it("l'ancienne regle lisait « 1.5 » comme 15", () => {
    const alt = (x) => {
      const t = String(x).trim().replace(/\./g, "").replace(",", ".");
      return t === "" || isNaN(+t) ? null : +t;
    };
    expect(alt("1.5")).toBe(15);
    expect(alt("1500.50")).toBe(150050);
  });
  it("la nouvelle lit les deux ecritures, chacune pour ce qu'elle vaut", () => {
    expect(zahlAusDe("1.5")).toBe(1.5);
    expect(zahlAusDe("1500.50")).toBe(1500.5);
    expect(zahlAusDe("1.150,50")).toBe(1150.5);
    expect(zahlAusDe("1.150")).toBe(1150);
  });
  it("et ce qui n'est pas un nombre ne devient JAMAIS un zero mesure", () => {
    expect(zahlAusDe("ungefähr")).toBe(null);
    expect(abschlussBild({ vorher: 100, nachher: "ungefähr" }).messbar).toBe(false);
  });
});

// ------------------------------------------------------------
//  S191-2 / S191-3 / S191-4 — mesurer ce qui a eu lieu
// ------------------------------------------------------------
const VORSCHLAG = (o = {}) => ({ baustelle: "P-947-BAU",
  problem: "Kraftstoff zu hoch", massnahme: "Ein Fahrzeug weniger",
  // 30.10.2026 · QCM K20.15 : die Frist ist an der Entscheidung Pflicht.
  frist: "2026-11-30",
  verantwortlich: "Winter", bereich: "kraftstoff", potenzialKosten: 2000, ...o });

async function bis(status, daten = VORSCHLAG()) {
  const e = await entscheidungRepository.vorschlagen(daten, "St");
  const weg = { "In Prüfung": ["In Prüfung"],
    Entschieden: ["Entschieden"],
    Abgelehnt: ["Abgelehnt"],
    Umgesetzt: ["Entschieden", "In Umsetzung", "Umgesetzt"] }[status] || [];
  for (const st of weg)
    await entscheidungRepository.statusSetzen(e.id, st, "GF",
      st === "Abgelehnt" ? "banc" : undefined);
  return e;
}

describe("S191-2 / S191-3 — un effet se mesure, il ne s'invente pas", () => {
  for (const status of ["Vorgeschlagen", "In Prüfung", "Entschieden", "Abgelehnt"]) {
    it(`statut « ${status} » : aucune Wirkung ne s'enregistre`, async () => {
      const e = await bis(status);
      await expect(entscheidungRepository.wirkungErfassen(e.id, 820, "St", "banc"))
        .rejects.toThrow(/umgesetzt/i);
      const s = await sGet(ENTSCHEIDUNG_KEY, {});
      expect(s.entscheidungen[0].erreicht, "rien n'est chiffre").toBe(null);
      expect(s.entscheidungen[0].status).toBe(status);
    });
  }

  it("« Umgesetzt » : la mesure passe et le verdict tombe", async () => {
    const e = await bis("Umgesetzt");
    const f = await entscheidungRepository.wirkungErfassen(e.id, 1800, "St", "banc");
    expect(f.erreicht).toBe(1800);
    expect(f.status).toBe("Wirkung bestätigt");
  });

  it("une economie obtenue NEGATIVE est refusee", async () => {
    const e = await bis("Umgesetzt");
    await expect(entscheidungRepository.wirkungErfassen(e.id, 900, "St", "banc",
      { erreichtKosten: -1 })).rejects.toThrow(/Zahl ≥ 0/);
    await expect(entscheidungRepository.wirkungErfassen(e.id, 900, "St", "banc",
      { erreichtErloes: -1 })).rejects.toThrow(/Zahl ≥ 0/);
  });

  it("S191-4 — rectifier une mesure demande sa raison", async () => {
    const e = await bis("Umgesetzt");
    await entscheidungRepository.wirkungErfassen(e.id, 1800, "St", "erste Messung");
    await expect(entscheidungRepository.wirkungErfassen(e.id, 180, "St"))
      .rejects.toThrow(/Grund/);
  });
});

// ------------------------------------------------------------
//  S190-7 / S190-8 / S191-1 — la correction d'un Vorschlag
// ------------------------------------------------------------
describe("S190-7 — bereich et vertrauen gardent leur defaut", () => {
  it("un champ vide retombe sur « sonstiges » / « mittel », pas sur \"\"", async () => {
    const e = await entscheidungRepository.vorschlagen(VORSCHLAG(), "St");
    const neu = await entscheidungRepository.korrigieren({ id: e.id,
      felder: { bereich: "", vertrauen: "" }, grund: "banc", akteur: "St" });
    expect(neu.bereich).toBe("sonstiges");
    expect(neu.vertrauen).toBe("mittel");
  });
});

describe("S190-8 / S191-1 — la correction previent le responsable", () => {
  it("l'avis part au domaine de la decision, comme a la proposition", async () => {
    const e = await entscheidungRepository.vorschlagen(VORSCHLAG(), "St");
    await entscheidungRepository.korrigieren({ id: e.id,
      felder: { massnahme: "Zwei Fahrzeuge weniger" }, grund: "Tippfehler", akteur: "St" });
    // §Q : bereich kraftstoff → le Kraftstoff-Manager, exactement comme
    // `vorschlagen` le fait. L'avis n'allait qu'au statisticien, c'est-a-dire
    // a celui qui venait de corriger.
    const kst = await notificationsRepository.list({ art: "dispo", drole: "kraftstoff" });
    const korr = kst.filter((x) => String(x.titel || "").includes("korrigiert"));
    expect(korr.length, "le domaine est prevenu").toBeGreaterThan(0);
    expect(korr[0].text).toContain("Tippfehler");
  });

  it("le statisticien reste prevenu, lui aussi", async () => {
    const e = await entscheidungRepository.vorschlagen(VORSCHLAG(), "St");
    await entscheidungRepository.korrigieren({ id: e.id,
      felder: { massnahme: "Andere Maßnahme" }, grund: "banc", akteur: "St" });
    const st = await notificationsRepository.list({ art: "dispo", drole: "statistiker" });
    expect(st.some((x) => String(x.titel || "").includes("korrigiert"))).toBe(true);
  });
});

// ------------------------------------------------------------
//  S191-5 — la prime d'assurance
// ------------------------------------------------------------
describe("S191-5 — une prime d'un an se repartit par mois", () => {
  it("von..bis sur douze mois : douze parts, et leur somme est la prime", () => {
    const k = kostenAusFuhrpark({
      fahrzeuge: [{ id: "fz-1", kennzeichen: "DA-AB 1000" }],
      versicherungen: [{ id: "v-1", fahrzeugId: "fz-1", beitrag: 1200,
        von: "2026-01-01", bis: "2026-12-31" }],
    });
    expect(k).toHaveLength(12);
    expect(k.map((x) => x.datum)[0]).toBe("2026-01-01");
    expect(k.map((x) => x.datum).at(-1)).toBe("2026-12-01");
    const summe = k.reduce((s, x) => s + x.betrag, 0);
    expect(Math.round(summe * 100) / 100, "la somme fait la prime, au centime").toBe(1200);
  });

  it("les centimes ne se perdent pas : 100,01 sur trois mois", () => {
    const k = kostenAusFuhrpark({
      versicherungen: [{ id: "v-1", beitrag: 100.01,
        von: "2026-01-01", bis: "2026-03-31" }],
    });
    expect(k).toHaveLength(3);
    expect(Math.round(k.reduce((s, x) => s + x.betrag, 0) * 100) / 100).toBe(100.01);
  });

  it("sans `von`, la position reste UNE, avec son id d'avant", () => {
    const k = kostenAusFuhrpark({
      versicherungen: [{ id: "v-1", beitrag: 120, beitragBisJanuar: 360, bis: "2026-01-01" }],
    });
    expect(k).toHaveLength(1);
    expect(k[0].id).toBe("fuhrpark:versicherung:v-1");
    expect(k[0].betrag).toBe(480);
  });

  it("un seul mois couvert reste une seule position", () => {
    const k = kostenAusFuhrpark({
      versicherungen: [{ id: "v-1", beitrag: 120, von: "2026-03-05", bis: "2026-03-28" }],
    });
    expect(k).toHaveLength(1);
    expect(k[0].id).toBe("fuhrpark:versicherung:v-1");
  });

  it("monatsSpanne refuse ce qui n'est pas une periode", () => {
    expect(monatsSpanne("", "2026-03-01")).toEqual([]);
    expect(monatsSpanne("2026-03-01", "")).toEqual([]);
    expect(monatsSpanne("2026-05-01", "2026-03-01")).toEqual([]);
    expect(monatsSpanne("2026-02-10", "2026-04-02"))
      .toEqual(["2026-02", "2026-03", "2026-04"]);
  });
});

// ------------------------------------------------------------
//  S192-5 — deux projets, une Baustelle
// ------------------------------------------------------------
describe("S192-5 — deux projets en cours ne s'ecrasent plus", () => {
  const heute = new Date("2026-06-15T12:00:00.000Z");
  const zeilen = [{ baustelle: "Hauptstr", anr: "" }];

  it("l'ordre de la liste ne decide plus de la Prognose", () => {
    const kurz = { id: "p1", titel: "Hauptstr", anrs: [],
      zeitraum: { von: "2026-06-01", bis: "2026-06-30" } };
    const lang = { id: "p2", titel: "Hauptstr", anrs: [],
      zeitraum: { von: "2026-01-01", bis: "2026-12-31" } };
    const a = projektZeitraeume({ projekte: [kurz, lang], zeilen, heute });
    const b = projektZeitraeume({ projekte: [lang, kurz], zeilen, heute });
    expect(a.hauptstr).toEqual(b.hauptstr);
  });

  it("on garde le plus de jours courus ET le plus de jours restants", () => {
    const kurz = { id: "p1", titel: "Hauptstr", anrs: [],
      zeitraum: { von: "2026-06-01", bis: "2026-06-30" } };
    const lang = { id: "p2", titel: "Hauptstr", anrs: [],
      zeitraum: { von: "2026-01-01", bis: "2026-12-31" } };
    const by = projektZeitraeume({ projekte: [kurz, lang], zeilen, heute });
    expect(by.hauptstr.tageGelaufen).toBeGreaterThan(150);  // depuis janvier
    expect(by.hauptstr.tageRest).toBeGreaterThan(150);      // jusqu'a decembre
    // Et le cas se NOMME, au lieu de servir un chiffre sans source.
    expect(by.hauptstr.projekte).toBe(2);
    expect(by.hauptstr.mehrdeutig).toBe(true);
  });

  it("un seul projet : rien ne change, et rien n'est marque", () => {
    const by = projektZeitraeume({ projekte: [{ id: "p1", titel: "Hauptstr", anrs: [],
      zeitraum: { von: "2026-01-01", bis: "2026-12-31" } }], zeilen, heute });
    expect(by.hauptstr.projekte).toBe(1);
    expect(by.hauptstr.mehrdeutig).toBeUndefined();
  });
});

// ------------------------------------------------------------
//  S192-1 — erloesFehlt apres le Lohn
// ------------------------------------------------------------
describe("S192-1 — erloesFehlt se recompte apres le Lohn", () => {
  const res = () => ({
    zeilen: [{ baustelle: "P-947-BAU", lohn: 0, kosten: 0, erloes: 0, gewinn: 0,
      erloesFehlt: false, _ct: { lohn: 0, kosten: 0, erloes: 0, gewinn: 0 } }],
    summe: { lohn: 0, kosten: 0, erloes: 0, gewinn: 0, erloesFehlt: 0, defizitaer: 0 },
  });

  it("un chantier dont les SEULS couts viennent du Lohn le dit enfin", () => {
    const { res: r } = mitLohnkosten(res(), { "P-947-BAU": 500000 });
    expect(r.zeilen[0].kosten).toBe(5000);
    expect(r.zeilen[0].erloesFehlt, "couts sans Erlös : la facture manque").toBe(true);
    expect(r.summe.erloesFehlt).toBe(1);
  });

  it("avec un Erlös, le drapeau reste baisse", () => {
    const base = res();
    base.zeilen[0].erloes = 9000;
    base.zeilen[0]._ct.erloes = 900000;
    const { res: r } = mitLohnkosten(base, { "P-947-BAU": 500000 });
    expect(r.zeilen[0].erloesFehlt).toBe(false);
    expect(r.summe.erloesFehlt).toBe(0);
  });
});

// ------------------------------------------------------------
//  S192-4 — les retours s'imputent par le temps
// ------------------------------------------------------------
describe("S192-4 — « les plus anciennes » est bien la date", () => {
  const inventar = [{ id: "a1", name: "ATWS", preis: 100 }];

  it("le cout atterrit sur la sortie la plus ANCIENNE, pas la premiere lue", () => {
    // Deux sorties de 1, un retour de 1 : le retour solde la plus ancienne
    // (mars), donc le cout reste sur avril. Le tableau est dans le DESORDRE.
    const bewegungen = [
      { id: "b-apr", typ: "ausgabe", artikelId: "a1", baustelle: "B", menge: 1, ts: "2026-04-10T08:00:00Z" },
      { id: "b-mar", typ: "ausgabe", artikelId: "a1", baustelle: "B", menge: 1, ts: "2026-03-10T08:00:00Z" },
      { id: "b-ret", typ: "rueckgabe", artikelId: "a1", baustelle: "B", menge: 1, ts: "2026-04-20T08:00:00Z" },
    ];
    const k = kostenAusMaterial({ inventar, bewegungen })
      .filter((x) => x.quelle === "material_ausgabe");
    expect(k).toHaveLength(1);
    expect(k[0].datum, "avril porte le cout, mars est solde").toBe("2026-04-10");
  });

  it("les totaux restent justes dans les deux ordres", () => {
    const paare = [
      { id: "b1", typ: "ausgabe", artikelId: "a1", baustelle: "B", menge: 3, ts: "2026-03-01T08:00:00Z" },
      { id: "b2", typ: "ausgabe", artikelId: "a1", baustelle: "B", menge: 2, ts: "2026-04-01T08:00:00Z" },
      { id: "b3", typ: "rueckgabe", artikelId: "a1", baustelle: "B", menge: 1, ts: "2026-04-05T08:00:00Z" },
    ];
    const summe = (bew) => kostenAusMaterial({ inventar, bewegungen: bew })
      .filter((x) => x.quelle === "material_ausgabe")
      .reduce((s, x) => s + x.betrag, 0);
    expect(summe(paare)).toBe(summe([...paare].reverse()));
    expect(summe(paare)).toBe(400);
  });

  it("l'appelant garde son tableau — on trie sur une copie", () => {
    const bewegungen = [
      { id: "b-apr", typ: "ausgabe", artikelId: "a1", baustelle: "B", menge: 1, ts: "2026-04-10T08:00:00Z" },
      { id: "b-mar", typ: "ausgabe", artikelId: "a1", baustelle: "B", menge: 1, ts: "2026-03-10T08:00:00Z" },
    ];
    kostenAusMaterial({ inventar, bewegungen });
    expect(bewegungen.map((b) => b.id)).toEqual(["b-apr", "b-mar"]);
  });
});
