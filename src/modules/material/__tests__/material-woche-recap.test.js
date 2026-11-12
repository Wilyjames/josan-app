// ============================================================
//  11.11.2026 · RÉCAPITULATIF DE LA SEMAINE — MATERIAL (HOTFIX-FLOTTE,
//  complément 2 de le propriétaire, point 4). Lecture et analyse seulement.
//  TOUTES LES DONNÉES SONT FICTIVES : « Muster-* », « Bahnhof Nord »,
//  aucun nom de personne réel, aucune donnée de paie.
// ============================================================
import { describe, it, expect } from "vitest";
import { materialWocheRecap, wochenTage, wochenEnde, naechsterMontag, mieteLaufendInWoche,
  mieteKostenInTagen, planBedarfJeBaustelle, zeileLeer } from "../materialWoche.js";

const MONTAG = "2026-11-09";          // lundi
const HEUTE = "2026-11-15";           // dimanche de la même semaine
const inventar = [
  // le prix de la fiche : il sert à chiffrer ce qui est PERDU (§6.6).
  { id: "a1", name: "Leitkegel", einheit: "Stück", preis: 14 },
  { id: "a2", name: "Absperrgitter", einheit: "Stück", preis: 22.5 },
];
/** Un mouvement. `tag` est un JOUR DE BERLIN ; `uhr` l'heure de Berlin. */
const bew = (tag, uhr, x) => ({ id: `b-${tag}-${uhr}-${x.typ}-${x.baustelle}-${x.menge}`,
  ts: new Date(`${tag}T${uhr}:00+01:00`).toISOString(), ...x });

describe("les sept jours, et le lundi suivant", () => {
  it("wochenTage / wochenEnde / naechsterMontag", () => {
    expect(wochenTage(MONTAG)).toEqual(["2026-11-09", "2026-11-10", "2026-11-11", "2026-11-12", "2026-11-13", "2026-11-14", "2026-11-15"]);
    expect(wochenEnde(MONTAG)).toBe("2026-11-15");
    expect(naechsterMontag(MONTAG)).toBe("2026-11-16");
    expect(wochenTage("pas un jour")).toEqual([]);
    expect(materialWocheRecap({ montag: "" }).zeilen).toEqual([]);
  });

  it("LE JOUR DE BERLIN, PAS UTC : lundi 00:30 à Berlin compte dans CETTE semaine", () => {
    // `ts` = 2026-11-08T23:30:00Z — un tri sur le texte de l'instant le
    // mettrait dans la semaine d'avant.
    const b = bew("2026-11-09", "00:30", { artikelId: "a1", typ: "ausgabe", menge: 5, baustelle: "Bahnhof Nord" });
    expect(b.ts).toBe("2026-11-08T23:30:00.000Z");
    const r = materialWocheRecap({ inventar, bewegungen: [b], montag: MONTAG, heute: HEUTE });
    expect(r.zeilen.map((z) => [z.baustelle, z.ausgegeben])).toEqual([["Bahnhof Nord", 5]]);
    // et pas dans la semaine d'avant
    expect(materialWocheRecap({ inventar, bewegungen: [b], montag: "2026-11-02", heute: HEUTE }).zeilen).toEqual([]);
  });

  it("dimanche 23:30 à Berlin reste dans la semaine, lundi suivant 00:30 n'y est plus", () => {
    const dim = bew("2026-11-15", "23:30", { artikelId: "a1", typ: "ausgabe", menge: 2, baustelle: "Bahnhof Nord" });
    const lun = bew("2026-11-16", "00:30", { artikelId: "a1", typ: "ausgabe", menge: 7, baustelle: "Bahnhof Nord" });
    const r = materialWocheRecap({ inventar, bewegungen: [dim, lun], montag: MONTAG, heute: HEUTE });
    expect(r.summe.ausgegeben).toBe(2);
  });
});

describe("sorti / rendu / perdu / encore dehors, par Baustelle", () => {
  const bewegungen = [
    bew("2026-11-09", "07:00", { artikelId: "a1", typ: "ausgabe", menge: 20, baustelle: "Bahnhof Nord" }),
    bew("2026-11-12", "16:00", { artikelId: "a1", typ: "rueckgabe", menge: 8, baustelle: "Bahnhof Nord" }),
    bew("2026-11-13", "09:00", { artikelId: "a1", typ: "verlust", menge: 2, baustelle: "Bahnhof Nord" }),
    bew("2026-11-10", "07:00", { artikelId: "a2", typ: "ausgabe", menge: 6, baustelle: "BÜ Wiesloch" }),
    bew("2026-11-11", "12:00", { artikelId: "a2", typ: "verbrauch", menge: 3, baustelle: "BÜ Wiesloch" }),
  ];
  it("les trois colonnes ne se confondent pas, et le verbrauch n'y entre pas (S175-7)", () => {
    const r = materialWocheRecap({ inventar, bewegungen, montag: MONTAG, heute: HEUTE });
    const bn = r.zeilen.find((z) => z.baustelle === "Bahnhof Nord");
    expect(bn).toMatchObject({ ausgegeben: 20, zurueck: 8, verloren: 2, nochDraussen: 10 });
    const bw = r.zeilen.find((z) => z.baustelle === "BÜ Wiesloch");
    expect(bw).toMatchObject({ ausgegeben: 6, zurueck: 0, verloren: 0 });
    expect(r.summe).toMatchObject({ ausgegeben: 26, zurueck: 8, verloren: 2 });
  });

  it("« encore dehors » est un CUMUL : une sortie de la semaine d'avant manque aussi cette semaine", () => {
    const avant = bew("2026-11-05", "07:00", { artikelId: "a1", typ: "ausgabe", menge: 30, baustelle: "Bahnhof Nord" });
    const r = materialWocheRecap({ inventar, bewegungen: [avant, ...bewegungen], montag: MONTAG, heute: HEUTE });
    const bn = r.zeilen.find((z) => z.baustelle === "Bahnhof Nord");
    expect(bn.ausgegeben).toBe(20);        // la semaine ne compte que ses sept jours
    expect(bn.nochDraussen).toBe(40);      // 30 + 20 − 8 − 2, depuis le début
  });

  it("une sortie APRÈS la semaine ne compte pas dans « encore dehors »", () => {
    const apres = bew("2026-11-18", "07:00", { artikelId: "a1", typ: "ausgabe", menge: 99, baustelle: "Bahnhof Nord" });
    const r = materialWocheRecap({ inventar, bewegungen: [...bewegungen, apres], montag: MONTAG, heute: HEUTE });
    expect(r.zeilen.find((z) => z.baustelle === "Bahnhof Nord").nochDraussen).toBe(10);
  });

  it("les deux jambes d'un transfert sont comptées pour chaque chantier ET montrées à part", () => {
    const t = [
      bew("2026-11-11", "10:00", { artikelId: "a1", typ: "rueckgabe", menge: 4, baustelle: "Bahnhof Nord", quelle: "transfer", transferId: "t1" }),
      bew("2026-11-11", "10:00", { artikelId: "a1", typ: "ausgabe", menge: 4, baustelle: "BÜ Wiesloch", quelle: "transfer", transferId: "t1" }),
    ];
    const r = materialWocheRecap({ inventar, bewegungen: t, montag: MONTAG, heute: HEUTE });
    const bn = r.zeilen.find((z) => z.baustelle === "Bahnhof Nord");
    const bw = r.zeilen.find((z) => z.baustelle === "BÜ Wiesloch");
    expect(bn).toMatchObject({ zurueck: 4, transferAus: 4, transferEin: 0 });
    expect(bw).toMatchObject({ ausgegeben: 4, transferEin: 4, transferAus: 0 });
    expect(r.summe).toMatchObject({ ausgegeben: 4, zurueck: 4, transferEin: 4, transferAus: 4 });
  });

  it("une Baustelle vide est reconnaissable (l'écran la cache)", () => {
    expect(zeileLeer({ ausgegeben: 0, zurueck: 0, verloren: 0, nochDraussen: 0, mieten: 0 })).toBe(true);
    expect(zeileLeer({ ausgegeben: 0, zurueck: 0, verloren: 0, nochDraussen: 0, mieten: 1 })).toBe(false);
  });
});

// ------------------------------------------------------------
//  11.11.2026 · §6.6 — « CE QUE LE MATÉRIEL COÛTE POUR RIEN ».
//  `bestandslage.js#materialAnalyse` sait chiffrer une perte, mais rien ne
//  lui passe jamais une position perdue : le legacy ne donne à
//  `MaterialLage` que `DRAUSSEN_STATUS` + « defekt » (`App.jsx:15766`), et
//  une perte n'est pas un statut de plan — c'est un MOUVEMENT. La section
//  est donc structurellement vide en production (signalé à A). Le chiffre
//  arrive ici, par l'écran qui est monté, depuis la matière qui existe déjà :
//  le `verloren` par ARTICLE de `materialWochenBericht` et le prix de la fiche.
// ------------------------------------------------------------
describe("ce que la perte de la semaine a coûté", () => {
  it("la valeur du Verlust, par Baustelle et en somme", () => {
    const b = [
      bew("2026-11-09", "07:00", { artikelId: "a1", typ: "ausgabe", menge: 20, baustelle: "Bahnhof Nord" }),
      bew("2026-11-10", "09:00", { artikelId: "a1", typ: "verlust", menge: 2, baustelle: "Bahnhof Nord" }),
      bew("2026-11-10", "10:00", { artikelId: "a2", typ: "ausgabe", menge: 4, baustelle: "BÜ Wiesloch" }),
      bew("2026-11-11", "10:00", { artikelId: "a2", typ: "schaden", menge: 1, baustelle: "BÜ Wiesloch" }),
    ];
    const r = materialWocheRecap({ inventar, bewegungen: b, montag: MONTAG, heute: HEUTE });
    expect(r.zeilen.find((z) => z.baustelle === "Bahnhof Nord").verlustWertCt).toBe(2800);
    expect(r.zeilen.find((z) => z.baustelle === "BÜ Wiesloch").verlustWertCt).toBe(2250);
    expect(r.summe.verlustWertCt).toBe(5050);
  });

  it("un article inconnu du catalogue ne vaut RIEN ici — on n'invente pas un prix", () => {
    const b = [bew("2026-11-10", "09:00", { artikelId: "zzz", typ: "verlust", menge: 3, baustelle: "Bahnhof Nord" })];
    const r = materialWocheRecap({ inventar, bewegungen: b, montag: MONTAG, heute: HEUTE });
    expect(r.zeilen[0].verloren).toBe(3);
    expect(r.zeilen[0].verlustWertCt).toBe(0);
  });

  it("sans perte, la valeur est zéro — et la semaine vide le reste", () => {
    const b = [bew("2026-11-09", "07:00", { artikelId: "a1", typ: "ausgabe", menge: 5, baustelle: "Bahnhof Nord" })];
    expect(materialWocheRecap({ inventar, bewegungen: b, montag: MONTAG, heute: HEUTE }).summe.verlustWertCt).toBe(0);
    expect(materialWocheRecap({ inventar, montag: MONTAG, heute: HEUTE }).summe.verlustWertCt).toBe(0);
  });

  it("une quantité décimale se chiffre au centime", () => {
    const b = [bew("2026-11-10", "09:00", { artikelId: "a2", typ: "verlust", menge: 1.5, baustelle: "Bahnhof Nord" })];
    expect(materialWocheRecap({ inventar, bewegungen: b, montag: MONTAG, heute: HEUTE }).summe.verlustWertCt).toBe(3375);
  });
});

describe("le matériel LOUÉ et son coût, dans la semaine", () => {
  const miete = (x = {}) => ({ id: "m1", bezeichnung: "Minibagger", menge: 1, vermieter: { name: "Muster-Verleih" },
    baustelle: "Bahnhof Nord", beginn: "2026-11-09", rueckgabeGeplant: "2026-12-10", preisArt: "tag", preis: 45,
    nebenkosten: [], status: "im_einsatz", ...x });

  it("loyer au jour : sept jours de la semaine à 45 €", () => {
    const r = materialWocheRecap({ inventar, miete: [miete()], montag: MONTAG, heute: HEUTE });
    const bn = r.zeilen.find((z) => z.baustelle === "Bahnhof Nord");
    expect(bn).toMatchObject({ mieten: 1, mietKosten: 7 * 45 });
  });

  it("les frais annexes et le forfait tombent au jour du Beginn, une seule fois", () => {
    const m = miete({ preisArt: "pauschal", preis: 900, nebenkosten: [{ art: "lieferung", betrag: 80 }] });
    expect(mieteKostenInTagen(m, wochenTage(MONTAG), HEUTE)).toBe(980);
    // la semaine suivante ne les reprend pas
    expect(mieteKostenInTagen(m, wochenTage("2026-11-16"), HEUTE)).toBe(0);
  });

  it("la Kaution est montrée à part et N'ENTRE PAS dans le coût (décision n°34 : hors coûts)", () => {
    const m = miete({ nebenkosten: [{ art: "kaution", betrag: 500 }] });
    const r = materialWocheRecap({ inventar, miete: [m], montag: MONTAG, heute: HEUTE });
    const bn = r.zeilen.find((z) => z.baustelle === "Bahnhof Nord");
    expect(bn.kaution).toBe(500);
    // Le Beginn tombe dans la semaine, donc les frais annexes aussi — mais la
    // Kaution n'en fait pas partie : `nebenKosten` l'exclut déjà.
    expect(bn.mietKosten).toBe(7 * 45);
  });

  it("loyer à la semaine : une seule échéance par semaine commencée", () => {
    const m = miete({ preisArt: "woche", preis: 200 });
    expect(mieteKostenInTagen(m, wochenTage(MONTAG), HEUTE)).toBe(200);
  });

  it("une location rendue avant la semaine, ou commencée après, n'y est pas", () => {
    expect(mieteLaufendInWoche(miete({ beginn: "2026-10-01", rueckgabeIst: "2026-11-02" }), MONTAG)).toBe(false);
    expect(mieteLaufendInWoche(miete({ beginn: "2026-11-20" }), MONTAG)).toBe(false);
    expect(mieteLaufendInWoche(miete({ beginn: "2026-10-01" }), MONTAG)).toBe(true);
    expect(mieteLaufendInWoche(miete({ archiv: { art: "storniert" } }), MONTAG)).toBe(false);
  });

  it("une location sans Baustelle est rangée sous « — » et comptée comme telle", () => {
    const r = materialWocheRecap({ inventar, miete: [miete({ baustelle: "" })], montag: MONTAG, heute: HEUTE });
    expect(r.mieteOhneBaustelle).toBe(1);
    expect(r.zeilen.map((z) => z.baustelle)).toContain("—");
  });
});

describe("la semaine SUIVANTE : le besoin anticipé, si le plan le dit", () => {
  const woche = (monday, titel, tage) => ({ monday, blocks: [{ titles: [titel],
    days: Array.from({ length: 7 }, (_, d) => (tage[d] ? { uhrzeit: "07:00", kunde: "Muster-Kunde", material: tage[d] } : {})) }] });

  it("sans plan pour la semaine suivante, le besoin est vide — et on ne l'invente pas", () => {
    const r = materialWocheRecap({ inventar, weeks: [], montag: MONTAG, heute: HEUTE });
    expect(r.naechste).toEqual({ montag: "2026-11-16", zeilen: [] });
  });

  // ------------------------------------------------------------
  //  11.11.2026 · REVUE DE MON PROPRE WAGON 5 — L'UNITÉ VOYAGE AVEC LA
  //  QUANTITÉ. Audit JOSAN-P1-027 · n°109(b) (`logic.js:340`) : « chaque
  //  ligne de matériel porte son UNITÉ à côté de la Menge et s'affiche
  //  PARTOUT où la Menge se montre » ; et l'ordre de le propriétaire du 16.10 :
  //  « 60 Meter ATWS au plan s'abgleicht avec 60 + Meter », le désaccord SE
  //  DIT au lieu de comparer deux nombres qui ne parlent pas de la même
  //  chose. `planBedarfJeArtikelBaustelle` porte le nécessaire
  //  (`einheiten`) ; mon récapitulatif le jetait et écrivait « Kabel · 60 ».
  //  Même règle que `radarPlan.planListeJeBaustelle` (le second lecteur du
  //  même besoin) : l'unité de la FICHE, et sur désaccord les deux unités.
  // ------------------------------------------------------------
  const inv2 = [...inventar, { id: "a3", name: "Kabel", einheit: "Meter" }];
  const planWoche = (mat) => [{ monday: "2026-11-16", blocks: [{ titles: ["Bahnhof Nord"], mat }] }];

  it("le besoin porte l'unité de la fiche, à côté du nombre", () => {
    const r = planBedarfJeBaustelle(planWoche([{ name: "Kabel", menge: 60, einheit: "Meter", tag: 0 }]),
      "2026-11-16", inv2);
    expect(r[0].artikel[0]).toMatchObject({ name: "Kabel", menge: 60, einheit: "Meter", einheitKonflikt: false });
    expect(r[0]).toMatchObject({ einheit: "Meter", einheitenGemischt: false });
  });

  it("un plan qui mélange les unités d'UN article le DIT, il ne choisit pas", () => {
    const r = planBedarfJeBaustelle(planWoche([
      { name: "Kabel", menge: 60, einheit: "Meter", tag: 0 },
      { name: "Kabel", menge: 2, einheit: "Stück", tag: 1 },
    ]), "2026-11-16", inv2);
    const a = r[0].artikel[0];
    expect(a.einheitKonflikt).toBe(true);
    expect(a.einheit).toMatch(/meter/i);
    expect(a.einheit).toMatch(/stück|stueck/i);
  });

  it("deux articles d'unités différentes : la Baustelle ne revendique AUCUNE unité", () => {
    const r = planBedarfJeBaustelle(planWoche([
      { name: "Kabel", menge: 60, einheit: "Meter", tag: 0 },
      { name: "Leitkegel", menge: 20, einheit: "Stück", tag: 0 },
    ]), "2026-11-16", inv2);
    expect(r[0].einheitenGemischt).toBe(true);
    expect(r[0].einheit).toBe("");
    expect(r[0].artikel.map((a) => [a.name, a.einheit]))
      .toEqual([["Kabel", "Meter"], ["Leitkegel", "Stück"]]);
  });

  it("un article hors catalogue garde l'unité que le PLAN a écrite", () => {
    const r = planBedarfJeBaustelle(planWoche([{ name: "Unbekanntes Teil", menge: 4, einheit: "Rolle", tag: 0 }]),
      "2026-11-16", inv2);
    // l'orthographe du PLAN, pas la forme normalisée de la comparaison.
    expect(r[0].artikel[0]).toMatchObject({ name: "Unbekanntes Teil", einheit: "Rolle" });
  });

  it("sans unité nulle part, on n'en invente pas", () => {
    const r = planBedarfJeBaustelle(planWoche([{ name: "Leitkegel", menge: 3, tag: 0 }]),
      "2026-11-16", [{ id: "a1", name: "Leitkegel" }]);
    expect(r[0].artikel[0].einheit).toBe("");
    expect(r[0].einheit).toBe("");
    expect(r[0].einheitenGemischt).toBe(false);
  });

  it("planBedarfJeBaustelle ne lit QUE la semaine demandée", () => {
    const weeks = [woche(MONTAG, "Bahnhof Nord", {}), woche("2026-11-16", "Bahnhof Nord", {})];
    expect(planBedarfJeBaustelle(weeks, "2026-11-16", inventar)).toEqual([]);
    expect(planBedarfJeBaustelle(weeks, "pas un jour", inventar)).toEqual([]);
  });
});

// ============================================================
//  L'ANALYSE (second jalon du hotfix). Données fictives.
// ============================================================
import { materialWocheTrend, materialWocheAnomalien, materialWocheCsv, WOCHE_ANOMALIE } from "../materialWoche.js";

describe("la tendance, semaine après semaine", () => {
  const bewegungen = [
    bew("2026-11-03", "07:00", { artikelId: "a1", typ: "ausgabe", menge: 10, baustelle: "Bahnhof Nord" }),
    bew("2026-11-10", "07:00", { artikelId: "a1", typ: "ausgabe", menge: 25, baustelle: "Bahnhof Nord" }),
  ];
  it("trois semaines, de la plus ancienne à la plus récente, avec l'écart", () => {
    const t = materialWocheTrend({ inventar, bewegungen, montag: MONTAG, anzahl: 3, heute: HEUTE });
    expect(t.map((x) => x.montag)).toEqual(["2026-10-26", "2026-11-02", "2026-11-09"]);
    expect(t[0].ecart).toBe(null);                       // on ne compare pas à rien
    expect(t[1].summe.ausgegeben).toBe(10);
    expect(t[2].summe.ausgegeben).toBe(25);
    expect(t[2].ecart.ausgegeben).toBe(15);
    expect(t[2].summe.nochDraussen).toBe(35);            // cumul
  });
  it("sans lundi valable, pas de tendance inventée", () => {
    expect(materialWocheTrend({ montag: "", anzahl: 3 })).toEqual([]);
    expect(materialWocheTrend({ montag: MONTAG, anzahl: 0 })).toEqual([]);
  });
});

describe("les anomalies : ce qui mérite un coup de téléphone", () => {
  it("« encore dehors » qui GROSSIT d'une semaine à l'autre", () => {
    const bewegungen = [
      bew("2026-11-03", "07:00", { artikelId: "a1", typ: "ausgabe", menge: 10, baustelle: "Bahnhof Nord" }),
      bew("2026-11-10", "07:00", { artikelId: "a1", typ: "ausgabe", menge: 25, baustelle: "Bahnhof Nord" }),
    ];
    const a = materialWocheAnomalien({ inventar, bewegungen, montag: MONTAG, heute: HEUTE });
    const w = a.find((x) => x.art === WOCHE_ANOMALIE.DRAUSSEN_WAECHST);
    expect(w).toMatchObject({ baustelle: "Bahnhof Nord", vorher: 10, nochDraussen: 35, zuwachs: 25 });
  });

  it("une sortie VIEILLE que rien n'a rendue, avec son article et son âge", () => {
    const bewegungen = [bew("2026-10-05", "07:00", { artikelId: "a1", typ: "ausgabe", menge: 4, baustelle: "BÜ Wiesloch" })];
    const a = materialWocheAnomalien({ inventar, bewegungen, montag: MONTAG, heute: HEUTE, grenzeTage: 21 });
    const v = a.find((x) => x.art === WOCHE_ANOMALIE.LANGE_DRAUSSEN);
    expect(v).toMatchObject({ baustelle: "BÜ Wiesloch", artikel: "Leitkegel", menge: 4, seit: "2026-10-05" });
    expect(v.seitTagen).toBeGreaterThanOrEqual(21);
  });

  it("rendue, consommée ou perdue, la sortie vieille ne s'annonce plus", () => {
    const base = bew("2026-10-05", "07:00", { artikelId: "a1", typ: "ausgabe", menge: 4, baustelle: "BÜ Wiesloch" });
    for (const typ of ["rueckgabe", "verbrauch", "verlust"]) {
      const a = materialWocheAnomalien({ inventar, montag: MONTAG, heute: HEUTE,
        bewegungen: [base, bew("2026-10-06", "08:00", { artikelId: "a1", typ, menge: 4, baustelle: "BÜ Wiesloch" })] });
      expect(a.filter((x) => x.art === WOCHE_ANOMALIE.LANGE_DRAUSSEN), typ).toEqual([]);
    }
  });

  it("le seuil de jours est un PARAMÈTRE, pas une constante cachée", () => {
    const bewegungen = [bew("2026-11-02", "07:00", { artikelId: "a1", typ: "ausgabe", menge: 4, baustelle: "BÜ Wiesloch" })];
    expect(materialWocheAnomalien({ inventar, bewegungen, montag: MONTAG, heute: HEUTE, grenzeTage: 21 })
      .filter((x) => x.art === WOCHE_ANOMALIE.LANGE_DRAUSSEN)).toEqual([]);
    expect(materialWocheAnomalien({ inventar, bewegungen, montag: MONTAG, heute: HEUTE, grenzeTage: 7 })
      .filter((x) => x.art === WOCHE_ANOMALIE.LANGE_DRAUSSEN)).toHaveLength(1);
  });

  it("les signaux d'une location viennent du juge du module, pas d'un second juge", () => {
    const m = { id: "m1", bezeichnung: "Minibagger", menge: 1, vermieter: { name: "Muster-Verleih" },
      baustelle: "Bahnhof Nord", beginn: "2026-10-01", rueckgabeGeplant: "2026-11-02", preisArt: "tag", preis: 45,
      nebenkosten: [], status: "im_einsatz" };   // retour prévu DÉPASSÉ
    const a = materialWocheAnomalien({ inventar, miete: [m], montag: MONTAG, heute: HEUTE });
    const s = a.find((x) => x.art === WOCHE_ANOMALIE.MIETE_SIGNAL);
    expect(s).toMatchObject({ baustelle: "Bahnhof Nord", signal: "ueberfaellig" });
  });

  it("une location sans Baustelle s'annonce pour elle-même", () => {
    const m = { id: "m2", bezeichnung: "Bauzaun", menge: 1, vermieter: { name: "Muster-Verleih" }, baustelle: "",
      beginn: "2026-11-09", rueckgabeGeplant: "2026-12-01", preisArt: "tag", preis: 10, nebenkosten: [], status: "im_einsatz" };
    const a = materialWocheAnomalien({ inventar, miete: [m], montag: MONTAG, heute: HEUTE });
    expect(a.some((x) => x.art === WOCHE_ANOMALIE.MIETE_OHNE_BAUSTELLE)).toBe(true);
  });

  it("une semaine calme ne produit AUCUNE anomalie", () => {
    expect(materialWocheAnomalien({ inventar, bewegungen: [], miete: [], montag: MONTAG, heute: HEUTE })).toEqual([]);
    expect(materialWocheAnomalien({ montag: "" })).toEqual([]);
  });
});

describe("le CSV de la semaine", () => {
  const bewegungen = [
    bew("2026-11-09", "07:00", { artikelId: "a1", typ: "ausgabe", menge: 20, baustelle: "Bahnhof Nord" }),
    bew("2026-11-12", "16:00", { artikelId: "a1", typ: "rueckgabe", menge: 8, baustelle: "Bahnhof Nord" }),
  ];
  const miete = [{ id: "m1", bezeichnung: "Minibagger", menge: 1, vermieter: { name: "Muster-Verleih" },
    baustelle: "Bahnhof Nord", beginn: "2026-11-09", rueckgabeGeplant: "2026-12-10", preisArt: "tag", preis: 45,
    nebenkosten: [{ art: "kaution", betrag: 500 }], status: "im_einsatz" }];
  const recap = () => materialWocheRecap({ inventar, bewegungen, miete, montag: MONTAG, heute: HEUTE });

  it("en-tête, une ligne par Baustelle, une ligne SUMME, CRLF et virgule décimale", () => {
    const t = materialWocheCsv(recap());
    const l = t.split("\r\n");
    expect(l[0]).toContain("Baustelle");
    expect(l[0]).toContain("Mietkosten der Woche");
    expect(l[1]).toContain("Bahnhof Nord");
    expect(l.at(-1)).toContain("SUMME");
    expect(t).toContain("315");            // 7 × 45 €, heute = dimanche
  });

  it("le CSV porte la valeur du Verlust, et elle NE dépend PAS de la vue des montants", () => {
    const b = [bew("2026-11-09", "07:00", { artikelId: "a1", typ: "ausgabe", menge: 20, baustelle: "Bahnhof Nord" }),
      bew("2026-11-10", "09:00", { artikelId: "a1", typ: "verlust", menge: 2, baustelle: "Bahnhof Nord" })];
    const r = materialWocheRecap({ inventar, bewegungen: b, montag: MONTAG, heute: HEUTE });
    const mit = materialWocheCsv(r, { geld: true });
    expect(mit.split("\r\n")[0]).toContain("Wert des Verlusts");
    expect(mit).toContain("28");
    // le prix du catalogue n'est pas le prix du loueur : la colonne reste.
    expect(materialWocheCsv(r, { geld: false })).toContain("28");
  });

  it("sans vue des montants, les colonnes d'euros sont VIDES — pas à zéro", () => {
    const t = materialWocheCsv(recap(), { geld: false });
    expect(t).not.toContain("500");
    expect(t).not.toContain("315");
    expect(t.split("\r\n")[1]).toContain(";;");   // deux colonnes d'euros vides
  });

  it("une formule dans un nom de Baustelle ne devient pas une formule dans Excel", () => {
    const b = [bew("2026-11-09", "07:00", { artikelId: "a1", typ: "ausgabe", menge: 1, baustelle: "=1+1" })];
    const t = materialWocheCsv(materialWocheRecap({ inventar, bewegungen: b, montag: MONTAG, heute: HEUTE }));
    expect(t).toContain("'=1+1");
  });
});
