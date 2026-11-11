// ============================================================
//  11.11.2026 · RÉCAPITULATIF DE LA SEMAINE — MATERIAL (HOTFIX-FLOTTE,
//  complément 2 de Wilfrid, point 4). Lecture et analyse seulement.
//  TOUTES LES DONNÉES SONT FICTIVES : « Muster-* », « Bahnhof Nord »,
//  aucun nom de personne réel, aucune donnée de paie.
// ============================================================
import { describe, it, expect } from "vitest";
import { materialWocheRecap, wochenTage, wochenEnde, naechsterMontag, mieteLaufendInWoche,
  mieteKostenInTagen, planBedarfJeBaustelle, zeileLeer } from "../materialWoche.js";

const MONTAG = "2026-11-09";          // lundi
const HEUTE = "2026-11-15";           // dimanche de la même semaine
const inventar = [
  { id: "a1", name: "Leitkegel", einheit: "Stück" },
  { id: "a2", name: "Absperrgitter", einheit: "Stück" },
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

  it("planBedarfJeBaustelle ne lit QUE la semaine demandée", () => {
    const weeks = [woche(MONTAG, "Bahnhof Nord", {}), woche("2026-11-16", "Bahnhof Nord", {})];
    expect(planBedarfJeBaustelle(weeks, "2026-11-16", inventar)).toEqual([]);
    expect(planBedarfJeBaustelle(weeks, "pas un jour", inventar)).toEqual([]);
  });
});
