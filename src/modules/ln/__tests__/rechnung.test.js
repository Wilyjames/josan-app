// Tests du rapprochement Rechnung ↔ Baustelle (P4) : prédicats Storno/Gutschrift/
// Sammel, énumération des Baustellen zählenden, et classement 1:1 / manuel /
// zugeordnet / offen. Décision actée : 1 RE = 1 Baustelle auto ; multi/Storno/
// avoirs en file manuelle.
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import {
  istStorno, istGutschrift, rowAnrs, istSammelZeile,
  baustellenDerWoche, rechnungAbgleich,
  vorschlagListe, manuellListe, zugeordnetListe, abgelehntListe, offenListe,
  baustellenImZeitraum, ausgangNummern,
  rechnungZeitraum, zeitraumAlsTage,
  anrDerWoche, baustellenNachAnr,
} from "../rechnung.js";

// --- Fabrique de semaine ---------------------------------------------------
function mkBlock(title, dayCfg, rechnr) {
  const b = emptyBlock();
  Object.entries(dayCfg).forEach(([d, cfg]) => {
    d = +d;
    b.titles[d] = title;
    b.days[d] = { ...b.days[d], uhrzeit: cfg.u || "07:00-15:00", kunde: cfg.k || "", anr: cfg.a || "", status: cfg.st || "Erfolgreich", re: cfg.re || "" };
  });
  if (rechnr) b.rechnr = rechnr;
  return b;
}
function mkWeek(blocks, tag = "13.07-19.07.26") {
  return { tag, monday: new Date(2026, 6, 13).toISOString(), blocks };
}
const row = (o) => ({ nr: "", anr: "", netto: 1000, brutto: 1190, eingB: 1190, eingNetto: 1000, offen: 0, status: "bez.", kunde: "InfraGo", baustelle: "", ...o });

describe("prédicats de ligne du Rechnungsausgang", () => {
  it("istStorno détecte 'Storniert'", () => {
    expect(istStorno(row({ status: "Storniert" }))).toBe(true);
    expect(istStorno(row({ status: "bez." }))).toBe(false);
  });
  it("istGutschrift : montant négatif ou statut explicite", () => {
    expect(istGutschrift(row({ netto: -500, eingNetto: -500 }))).toBe(true);
    expect(istGutschrift(row({ status: "Gutschrift" }))).toBe(true);
    expect(istGutschrift(row({ netto: 500 }))).toBe(false);
  });
  it("rowAnrs sépare les A-Nr multiples ; istSammelZeile", () => {
    expect(rowAnrs(row({ anr: "A-1, A-2" }))).toEqual(["A-1", "A-2"]);
    expect(istSammelZeile(row({ anr: "A-1, A-2" }))).toBe(true);
    expect(istSammelZeile(row({ anr: "A-1", sammel: true }))).toBe(true);
    expect(istSammelZeile(row({ anr: "A-1" }))).toBe(false);
  });
});

describe("baustellenDerWoche", () => {
  it("ne garde que les blocs avec au moins un jour zählend", () => {
    const week = mkWeek([
      mkBlock("Aktiv", { 0: { a: "A-1" } }),
      mkBlock("Storno", { 1: { a: "A-2", st: "Storniert" } }),
    ]);
    const bst = baustellenDerWoche(week);
    expect(bst.map((b) => b.title)).toEqual(["Aktiv"]);
    expect(bst[0].anrs).toEqual(["A-1"]);
    expect(bst[0].tage).toEqual([0]);
    expect(bst[0].key).toBe("13.07-19.07.26|0");
  });
  it("reGesetzt = vrai si tous les jours zählenden portent RE=X", () => {
    const week = mkWeek([mkBlock("B", { 0: { a: "A-1", re: "X" }, 1: { a: "A-1", re: "X" } })]);
    expect(baustellenDerWoche(week)[0].reGesetzt).toBe(true);
    const week2 = mkWeek([mkBlock("B", { 0: { a: "A-1", re: "X" }, 1: { a: "A-1" } })]);
    expect(baustellenDerWoche(week2)[0].reGesetzt).toBe(false);
  });
});

describe("rechnungAbgleich — classement", () => {
  it("Vorschlag 1:1 : A-Nr unique valide, pas de rechnr → 'vorschlag' konfidenz hoch", () => {
    const week = mkWeek([mkBlock("Mannheim", { 0: { a: "A-2301", k: "DB Netz" } })]);
    const reg = { stand: "x", rows: [row({ nr: "26020", anr: "A-2301", eingNetto: 2650 })] };
    const { eintraege, bilanz } = rechnungAbgleich(week, reg, {});
    expect(eintraege).toHaveLength(1);
    const e = eintraege[0];
    expect(e.klasse).toBe("vorschlag");
    expect(e.vorschlag.nr).toBe("26020");
    expect(e.vorschlag.betrag).toBe(2650);
    expect(e.vorschlag.konfidenz).toBe("hoch");
    expect(bilanz.vorschlag).toBe(1);
    expect(vorschlagListe(eintraege)).toHaveLength(1);
  });

  it("Storno-Konflikt : rechnr pointant une facture stornée → 'manuell' storno_konflikt", () => {
    const week = mkWeek([mkBlock("Karlsruhe", { 0: { a: "A-2305" } }, "26011")]);
    const reg = { stand: "x", rows: [row({ nr: "26011", anr: "A-2305", status: "Storniert" })] };
    const e = rechnungAbgleich(week, reg, {}).eintraege[0];
    expect(e.klasse).toBe("manuell");
    expect(e.manuellGrund).toBe("storno_konflikt");
  });

  it("Sammelrechnung multi-chantiers → les deux Baustellen en 'manuell' (multi)", () => {
    const week = mkWeek([
      mkBlock("Neustadt", { 0: { a: "A-2314" } }),
      mkBlock("Wörth", { 1: { a: "A-2318" } }),
    ]);
    const reg = { stand: "x", rows: [row({ nr: "26021", anr: "A-2314, A-2318", sammel: true })] };
    const { eintraege } = rechnungAbgleich(week, reg, {});
    expect(eintraege.every((e) => e.klasse === "manuell" && e.manuellGrund === "multi")).toBe(true);
    expect(manuellListe(eintraege)).toHaveLength(2);
  });

  it("Deux factures valides pour une Baustelle → 'manuell' (mehrere)", () => {
    const week = mkWeek([mkBlock("Bf", { 0: { a: "A-9" } })]);
    const reg = { stand: "x", rows: [row({ nr: "1", anr: "A-9" }), row({ nr: "2", anr: "A-9" })] };
    const e = rechnungAbgleich(week, reg, {}).eintraege[0];
    expect(e.klasse).toBe("manuell");
    expect(e.manuellGrund).toBe("mehrere");
  });

  it("rechnr valide au registre → 'zugeordnet' avec betrag ; sinon 'offen'", () => {
    const week = mkWeek([
      mkBlock("Kaiserslautern", { 0: { a: "A-2291" } }, "26010"),
      mkBlock("Bruchsal", { 1: { a: "A-2288" } }), // aucune facture au registre
    ]);
    const reg = { stand: "x", rows: [row({ nr: "26010", anr: "A-2291", eingNetto: 3200 })] };
    const { eintraege, bilanz } = rechnungAbgleich(week, reg, {});
    const zu = eintraege.find((e) => e.title === "Kaiserslautern");
    const of = eintraege.find((e) => e.title === "Bruchsal");
    expect(zu.klasse).toBe("zugeordnet");
    expect(zu.betrag).toBe(3200);
    expect(of.klasse).toBe("offen");
    expect(bilanz.zugeordnet).toBe(1);
    expect(bilanz.offen).toBe(1);
    expect(zugeordnetListe(eintraege)).toHaveLength(1);
    expect(offenListe(eintraege)).toHaveLength(1);
  });

  it("zugeordnet sans RE compte dans bilanz.ohneRe", () => {
    const week = mkWeek([mkBlock("K", { 0: { a: "A-1" } }, "10")]);
    const reg = { stand: "x", rows: [row({ nr: "10", anr: "A-1" })] };
    const { eintraege, bilanz } = rechnungAbgleich(week, reg, {});
    expect(eintraege[0].reGesetzt).toBe(false);
    expect(bilanz.ohneRe).toBe(1);
  });

  it("le sidecar d'audit remonte bestaetigt/zrec sur l'entrée zugeordnet", () => {
    const week = mkWeek([mkBlock("K", { 0: { a: "A-1", re: "X" } }, "10")]);
    const reg = { stand: "x", rows: [row({ nr: "10", anr: "A-1" })] };
    const z = { "13.07-19.07.26|0": { nr: "10", bestaetigt: true, manuell: false, von: "LN-Management" } };
    const e = rechnungAbgleich(week, reg, z).eintraege[0];
    expect(e.bestaetigt).toBe(true);
    expect(e.zrec.von).toBe("LN-Management");
  });

  it("sans registre chargé, tout est 'offen'", () => {
    const week = mkWeek([mkBlock("K", { 0: { a: "A-1" } })]);
    const { eintraege } = rechnungAbgleich(week, { stand: "", rows: [] }, {});
    expect(eintraege[0].klasse).toBe("offen");
  });
});

describe("rechnungAbgleich — Vorschlag ablehnen (refus explicite de la Zuordnung auto)", () => {
  const week = mkWeek([mkBlock("Mannheim", { 0: { a: "A-2301", k: "DB Netz" } })]);
  const reg = { stand: "x", rows: [row({ nr: "26020", anr: "A-2301", eingNetto: 2650 })] };

  it("un zrec abgelehnt (sans rechnr) → klasse 'abgelehnt', rien attribué, trace conservée", () => {
    const z = { "13.07-19.07.26|0": { abgelehnt: true, nr: "26020", betrag: 2650,
      abgelehnt_von: "LN-Management", abgelehnt_am: "2026-07-18T10:00:00Z" } };
    const { eintraege, bilanz } = rechnungAbgleich(week, reg, z);
    const e = eintraege[0];
    expect(e.klasse).toBe("abgelehnt");
    expect(e.rechnr).toBe("");                 // rien n'a été attribué
    expect(e.abgelehntVon).toBe("LN-Management");
    expect(e.abgelehntAm).toBe("2026-07-18T10:00:00Z");
    expect(e.vorschlag.nr).toBe("26020");      // le candidat refusé reste visible
    expect(bilanz.abgelehnt).toBe(1);
    expect(bilanz.vorschlag).toBe(0);          // n'est plus proposé
    expect(abgelehntListe(eintraege)).toHaveLength(1);
    expect(vorschlagListe(eintraege)).toHaveLength(0);
  });

  it("un Vorschlag refusé peut être ré-attribué plus tard (rechnr posé → 'zugeordnet')", () => {
    // Ré-attribution manuelle = rechnr posé sur le Kasten : l'entrée redevient zugeordnet
    // même si une trace abgelehnt subsiste dans le sidecar.
    const week2 = mkWeek([mkBlock("Mannheim", { 0: { a: "A-2301", k: "DB Netz" } }, "26020")]);
    const z = { "13.07-19.07.26|0": { abgelehnt: true, nr: "26020" } };
    const e = rechnungAbgleich(week2, reg, z).eintraege[0];
    expect(e.klasse).toBe("zugeordnet");
    expect(e.rechnr).toBe("26020");
  });

  it("re-proposition = suppression de la trace → l'entrée redevient 'vorschlag'", () => {
    // vorschlagWiederherstellen supprime la clé du sidecar : plus de zrec.abgelehnt.
    const { eintraege } = rechnungAbgleich(week, reg, {});
    expect(eintraege[0].klasse).toBe("vorschlag");
    expect(eintraege[0].vorschlag.nr).toBe("26020");
  });
});

describe("Rechnung per Leistungszeitraum — baustellenImZeitraum / ausgangNummern (§88)", () => {
  it("baustellenImZeitraum = Baustellen dont un jour tombe dans [von,bis]", () => {
    const week = mkWeek([
      mkBlock("Mo-Baustelle", { 0: { a: "A-1" } }),
      mkBlock("Mi-Baustelle", { 2: { a: "A-2" } }),
      mkBlock("Fr-Baustelle", { 4: { a: "A-3" } }),
    ]);
    const cov = baustellenImZeitraum(week, 0, 2);
    expect(cov.map((o) => o.title).sort()).toEqual(["Mi-Baustelle", "Mo-Baustelle"]);
    expect(cov.some((o) => o.title === "Fr-Baustelle")).toBe(false);
    expect(cov.find((o) => o.title === "Mi-Baustelle").gedeckteTage).toEqual([2]);
  });
  it("baustellenImZeitraum exclut les jours stornierten (non zählenden)", () => {
    const week = mkWeek([mkBlock("Storno", { 1: { a: "A-9", st: "Storniert" } })]);
    expect(baustellenImZeitraum(week, 0, 6)).toHaveLength(0);
  });
  it("ausgangNummern = lignes du registre sélectionnables (Storno exclu), Nr décroissante", () => {
    const reg = { stand: "x", rows: [
      row({ nr: "26001", anr: "A-1" }),
      row({ nr: "26030", anr: "A-2" }),
      row({ nr: "26011", anr: "A-3", status: "Storniert" }),
    ] };
    const nums = ausgangNummern(reg);
    expect(nums.map((r) => r.nr)).toEqual(["26030", "26001"]); // Storno exclu, tri desc
  });
});

describe("Zuordnung par A-NUMMER — anrDerWoche / baustellenNachAnr (§139)", () => {
  const week = mkWeek([
    mkBlock("Mo-KL", { 0: { a: "A-100" } }),
    mkBlock("Mi-KL", { 2: { a: "A-100" } }),      // même A-Nummer, autre bloc
    mkBlock("Fr-Speyer", { 4: { a: "A-200" } }),  // autre A-Nummer
  ]);

  it("anrDerWoche = A-Nummern distinctes + nb de Baustellen, tri naturel", () => {
    const l = anrDerWoche(week);
    expect(l.map((a) => a.anr)).toEqual(["A-100", "A-200"]);
    expect(l.find((a) => a.anr === "A-100").anzahl).toBe(2);
    expect(l.find((a) => a.anr === "A-200").anzahl).toBe(1);
  });

  it("baustellenNachAnr : toutes les Baustellen portant l'A-Nummer (sans Zeitraum)", () => {
    const cov = baustellenNachAnr(week, "A-100");
    expect(cov.map((o) => o.title).sort()).toEqual(["Mi-KL", "Mo-KL"]);
    expect(cov.find((o) => o.title === "Mo-KL").gedeckteTage).toEqual([0]);
    expect(cov.find((o) => o.title === "Mi-KL").gedeckteTage).toEqual([2]);
  });

  it("baustellenNachAnr : A-Nummer ∩ Einsatzzeitraum (combinables)", () => {
    // A-100 mais bornée à [0,1] → seule Mo-KL (Mi hors période)
    const cov = baustellenNachAnr(week, "A-100", 0, 1);
    expect(cov.map((o) => o.title)).toEqual(["Mo-KL"]);
  });

  it("baustellenNachAnr : A-Nummer inconnue → vide", () => {
    expect(baustellenNachAnr(week, "A-999")).toHaveLength(0);
    expect(baustellenNachAnr(week, "")).toHaveLength(0);
  });
});

describe("Einsatzzeitraum aus der Rechnung — rechnungZeitraum / zeitraumAlsTage (§88)", () => {
  // Dates absolues telles que stockées dans rechnreg.rows (colonne leistungszeitraum).
  const iso = (y, m, d) => new Date(y, m, d).toISOString();

  it("rechnungZeitraum : von/bis absents → kein Zeitraum (hat=false)", () => {
    expect(rechnungZeitraum(row({})).hat).toBe(false);
    expect(rechnungZeitraum(row({ von: null, bis: null })).hat).toBe(false);
    expect(rechnungZeitraum(null).hat).toBe(false);
  });

  it("rechnungZeitraum : von/bis présents → hat=true, bornes ordonnées", () => {
    const z = rechnungZeitraum(row({ von: iso(2026, 6, 14), bis: iso(2026, 6, 16) }));
    expect(z.hat).toBe(true);
    expect(z.von instanceof Date && z.bis instanceof Date).toBe(true);
    expect(z.von <= z.bis).toBe(true);
    // von > bis dans la ligne → normalisé (ordre croissant)
    const z2 = rechnungZeitraum(row({ von: iso(2026, 6, 16), bis: iso(2026, 6, 14) }));
    expect(z2.von <= z2.bis).toBe(true);
  });

  // Semaine dont le lundi = 13.07.2026 (index 0..6 = 13..19.07).
  it("zeitraumAlsTage : dates de la Rechnung → indices de jour (pré-remplissage)", () => {
    const week = mkWeek([
      mkBlock("Mo", { 0: { a: "A-1" } }),
      mkBlock("Di", { 1: { a: "A-2" } }),
      mkBlock("Mi", { 2: { a: "A-3" } }),
      mkBlock("Do", { 3: { a: "A-4" } }),
      mkBlock("Fr", { 4: { a: "A-5" } }),
    ]);
    expect(zeitraumAlsTage(week, iso(2026, 6, 14), iso(2026, 6, 16))).toEqual({ vonD: 1, bisD: 3 });
    expect(zeitraumAlsTage(week, iso(2026, 6, 13), iso(2026, 6, 17))).toEqual({ vonD: 0, bisD: 4 });
  });

  it("zeitraumAlsTage : snap sur les jours actifs (lacunes/week-end)", () => {
    const week = mkWeek([
      mkBlock("Mo", { 0: { a: "A-1" } }),
      mkBlock("Mi", { 2: { a: "A-3" } }),
      mkBlock("Fr", { 4: { a: "A-5" } }),
    ]);
    // Di–Do → Von remonte à Mi(2), Bis redescend à Mi(2).
    expect(zeitraumAlsTage(week, iso(2026, 6, 14), iso(2026, 6, 16))).toEqual({ vonD: 2, bisD: 2 });
  });

  it("zeitraumAlsTage : zeitraum hors semaine ou vide → null (saisie manuelle)", () => {
    const week = mkWeek([mkBlock("Mo", { 0: { a: "A-1" } })]);
    expect(zeitraumAlsTage(week, iso(2026, 6, 6), iso(2026, 6, 8))).toBe(null); // semaine précédente
    expect(zeitraumAlsTage(week, null, null)).toBe(null);
  });

  it("flux complet : Rechnung avec zeitraum → pré-rempli → Baustellen couverts", () => {
    const week = mkWeek([
      mkBlock("Mo-Baustelle", { 0: { a: "A-1" } }),
      mkBlock("Mi-Baustelle", { 2: { a: "A-2" } }),
      mkBlock("Fr-Baustelle", { 4: { a: "A-3" } }),
    ]);
    const rechnung = row({ nr: "26030", von: iso(2026, 6, 13), bis: iso(2026, 6, 15) }); // Mo–Mi
    const z = rechnungZeitraum(rechnung);
    expect(z.hat).toBe(true);
    const t = zeitraumAlsTage(week, z.von, z.bis);
    expect(t).toEqual({ vonD: 0, bisD: 2 });
    const cov = baustellenImZeitraum(week, t.vonD, t.bisD).map((o) => o.title).sort();
    expect(cov).toEqual(["Mi-Baustelle", "Mo-Baustelle"]); // Fr hors période
  });
});
