// ============================================================
//  BUGS-947 · L13 — UNTERKUNFT : LE PRIX, LES NUITS, LE MOIS, LE CONTRAT.
//
//  S196-3 (M) · `zahlOderNull` de l ecran de decision lisait « 1.150,50 »
//    comme NaN (donc 0 une ligne plus bas) : un prix allemand se lit avec
//    un vrai analyseur.
//  S196-4 (M) · le dossier chiffrait son « preisJeNacht » sans dire a
//    `naechteRechnen` si la Schicht est de nuit, ni la veille, ni le
//    lendemain : une nuit de trop ou de moins sur chaque prix.
//  S197-6 (M) · `fahrtenProWoche` partait tel quel comme NOMBRE DE
//    TRAJETS DU SEJOUR : cinq trajets par semaine sur trois semaines ne
//    faisaient que cinq trajets.
//  S197-8 (M) · le retour d experience preferait l OFFRE au cout REEL des
//    que le reel valait 0 — et un 0 dit est un fait.
//  S198-1 (M) · le Soll d un mois se sondait au SEUL 15 : un bail qui
//    commence le 20 ou finit le 10 ne couvrait aucun 15, et son loyer
//    disparaissait du mois.
//  S198-4 (M) · le repli du terme prenait le contrat qui commence LE PLUS
//    TARD : un bail expire etait annonce comme courant.
//  S198-5 (M) · le double loyer groupait par `maId` SINON le nom : la
//    donnee mixte de production echappait au signal.
//
//  Aucune donnee reelle : noms « P-L13-… », maisons « P-L13-HAUS-… ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { zahlAusDe } from "../../../lib/format.js";
import { sollKostenMonat, monatsEnde, vertragsZeitraum, vertragsEndeAm,
  doppelBelegungen } from "../../../modules/unterkunft/logic.js";
import { entscheidungFuerMitarbeiter, naechteRechnen } from "../../../modules/unterkunft/entscheidung.js";
import { istBilanz } from "../../../modules/unterkunft/erfahrung.js";

const lis = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// ------------------------------------------------------------
//  S196-3 — un prix allemand se lit
// ------------------------------------------------------------
describe("S196-3 — l ecran de decision lit enfin un prix allemand", () => {
  it("le defaut, mesure sans le code : l ancienne lecture rendait NaN", () => {
    // `+String(x).replace(',', '.')` sur « 1.150,50 » donne « 1.150.50 ».
    expect(Number.isNaN(+"1.150,50".replace(",", "."))).toBe(true);
    // et ce NaN devenait 0 une ligne plus bas, par un `|| 0`.
    const ancien = (x) => +String(x).replace(",", ".") || 0;
    expect(ancien("1.150,50"), "mille cent cinquante euros devenaient zero").toBe(0);
  });

  it("les deux ecritures de la maison donnent le MEME nombre", () => {
    expect(zahlAusDe("1.150,50")).toBe(1150.5);
    expect(zahlAusDe("1150,50")).toBe(1150.5);
    expect(zahlAusDe("1150.50")).toBe(1150.5);
  });

  it("un non-nombre rend null, jamais zero : une absence n est pas un zero", () => {
    for (const x of ["", "  ", "k.A.", "abc", "—", null, undefined, NaN, Infinity])
      expect(zahlAusDe(x), String(x)).toBeNull();
  });

  it("le zero VOULU passe, et il vaut zero", () => {
    expect(zahlAusDe("0")).toBe(0);
    expect(zahlAusDe("0,00")).toBe(0);
    expect(zahlAusDe(0)).toBe(0);
  });

  it("l ecran delegue a cet analyseur, et ne refait pas sa propre lecture", () => {
    const src = lis("../../../modules/unterkunft/components/UnterkunftEntscheidung.jsx");
    expect(src).toMatch(/zahlAusDe/);
    expect(src).not.toMatch(/\+String\([a-zA-Z]+\)\.replace\(",", "\."\)/);
  });
});

// ------------------------------------------------------------
//  S196-4 — le prix par nuit compte les bonnes nuits
// ------------------------------------------------------------
describe("S196-4 — le prix par nuit du dossier compte les MEMES nuits", () => {
  it("les trois options changent le nombre de nuits : elles ne peuvent pas se taire", () => {
    const n = (o) => naechteRechnen({ tage: 5, ...o }).naechte;
    expect(n({}), "cinq jours de jour = quatre nuits").toBe(4);
    expect(n({ nachtSchicht: true }), "une equipe de nuit dort cinq fois").toBe(5);
    expect(n({ anreiseVorabend: true })).toBe(5);
    expect(n({ abreiseFolgetag: true })).toBe(5);
    expect(n({ anreiseVorabend: true, abreiseFolgetag: true })).toBe(6);
  });

  it("l ecran passe bien les quatre faits au calcul des nuits", () => {
    const src = lis("../../../modules/unterkunft/components/UnterkunftEntscheidung.jsx");
    expect(src).toMatch(/naechteRechnen\(\{[^}]*nachtSchicht[^}]*anreiseVorabend[^}]*abreiseFolgetag/s);
  });
});

// ------------------------------------------------------------
//  S197-6 — les trajets d un sejour de plusieurs semaines
// ------------------------------------------------------------
describe("S197-6 — « cinq par semaine » n est pas « cinq en tout »", () => {
  const BASE = {
    mitarbeiterId: "p-l13-1", mitarbeiterName: "P-L13-MA",
    baustelle: "P-L13-BAUSTELLE", routeKm: 400, heute: "2026-10-03",
    angebot: { preisProNachtEuro: 70, fixkostenEuro: 20, lokaleFahrtenEuro: 15 },
    freiePlaetze: 0, regeln: { fahrtRegel: "km_satz", kmSatzEuro: 0.3 },
  };
  const tage = (n, ab = 5) => Array.from({ length: n },
    (_, i) => `2026-10-${String(ab + i).padStart(2, "0")}`);

  it("une semaine : cinq trajets, comme le banc ㉔ le mesure depuis toujours", () => {
    const d = entscheidungFuerMitarbeiter({ ...BASE, tage: tage(5), fahrtenProWoche: 5 });
    expect(d.fahrt.annahmen[0]).toContain("5 Hin- und Rückfahrten");
    expect(d.fahrt.betrag).toBe(1200);
  });

  it("deux semaines pleines : DIX trajets, et non cinq", () => {
    const d = entscheidungFuerMitarbeiter({ ...BASE, tage: tage(14), fahrtenProWoche: 5 });
    expect(d.fahrt.annahmen[0], "le defaut en annoncait cinq").toContain("10 Hin- und Rückfahrten");
  });

  it("le plafond tient : on ne rentre pas plus souvent qu il y a de jours", () => {
    // Trois jours planifies, sept trajets par semaine « dits » : trois.
    const d = entscheidungFuerMitarbeiter({ ...BASE, tage: tage(3), fahrtenProWoche: 7 });
    expect(d.fahrt.annahmen[0]).toContain("3 Hin- und Rückfahrten");
  });

  it("zero trajet dit = zero, et le calcul le dit au lieu de deviner", () => {
    const d = entscheidungFuerMitarbeiter({ ...BASE, tage: tage(5), fahrtenProWoche: 0 });
    expect(d.fahrt.betrag).toBeNull();
    expect(d.fahrt.grund).toBe("keine_fahrten");
  });

  it("rien de dit : un aller-retour par jour planifie, le repli d avant", () => {
    const d = entscheidungFuerMitarbeiter({ ...BASE, tage: tage(5) });
    expect(d.fahrt.annahmen[0]).toContain("5 Hin- und Rückfahrten");
  });

  it("un illisible ne vaut pas zero : il retombe sur le repli", () => {
    const d = entscheidungFuerMitarbeiter({ ...BASE, tage: tage(5), fahrtenProWoche: "k.A." });
    expect(d.fahrt.annahmen[0]).toContain("5 Hin- und Rückfahrten");
  });
});

// ------------------------------------------------------------
//  S197-8 — une chaine vide n est pas un cout de zero
// ------------------------------------------------------------
describe("S197-8 — un champ laisse vide ne compte pas un logement gratuit", () => {
  const E = (o = {}) => ({ id: "e1", wahl: "unterkunft", zurueckgenommen: false,
    schritt: "beendet", mitarbeiterName: "P-L13-MA", baustelle: "P-L13-BAUSTELLE",
    von: "2099-09-07", bis: "2099-09-11", kostenEuro: 240, naechte: 4, ...o });
  const bilanz = (o = {}) => istBilanz({ entscheidung: E(o), anfragen: [], weeks: [] });

  it("le defaut, mesure sans le code : `Number(\"\")` vaut zero, et zero est fini", () => {
    expect(Number("")).toBe(0);
    const ancien = (x) => x != null && Number.isFinite(Number(x));
    expect(ancien(""), "le champ vide passait pour un cout REEL").toBe(true);
  });

  it("un cout reel laisse VIDE retombe sur le prix de l offre, et le nomme", () => {
    const b = bilanz({ istUnterkunftEuro: "" });
    expect(b.unterkunftQuelle, "le logement n etait pas gratuit").toBe("angebot");
    expect(b.unterkunftIstEuro).toBe(240);
  });

  it("un champ d espaces non plus n est pas un zero", () => {
    const b = bilanz({ istUnterkunftEuro: "   " });
    expect(b.unterkunftQuelle).toBe("angebot");
    expect(b.unterkunftIstEuro).toBe(240);
  });

  it("un VRAI zero saisi reste un vrai zero : un logement offert par le client", () => {
    const b = bilanz({ istUnterkunftEuro: 0 });
    expect(b.unterkunftQuelle).toBe("ist");
    expect(b.unterkunftIstEuro).toBe(0);
  });

  it("un cout reel dit passe devant l offre, comme avant", () => {
    const b = bilanz({ istUnterkunftEuro: 260 });
    expect(b.unterkunftQuelle).toBe("ist");
    expect(b.unterkunftIstEuro).toBe(260);
  });

  it("un illisible n est pas un cout : l offre sert", () => {
    for (const x of ["k.A.", "abc", NaN]) {
      const b = bilanz({ istUnterkunftEuro: x });
      expect(b.unterkunftQuelle, String(x)).toBe("angebot");
    }
  });

  it("ni reel ni offre : rien ne se chiffre, et rien ne s invente", () => {
    const b = bilanz({ istUnterkunftEuro: "", kostenEuro: null });
    expect(b.unterkunftIstEuro).toBeNull();
    expect(b.unterkunftQuelle).toBeNull();
  });
});

// ------------------------------------------------------------
//  S198-1 — le mois ne se sonde plus au seul 15
// ------------------------------------------------------------
describe("S198-1 — le loyer d un mois se cherche sur tout le mois", () => {
  const haus = { id: "u1", name: "P-L13-HAUS-A" };
  // Le loyer d un bail, c est `betrag` + `nebenkosten` (`monatsKostenAm`).
  const vertrag = (von, bis) => ([{ id: "v1", unterkunftId: "u1", von, bis,
    status: "Aktiv", betrag: 1100, nebenkosten: 100 }]);

  it("un bail qui COMMENCE le 20 : son premier mois porte son loyer", () => {
    expect(sollKostenMonat(haus, vertrag("2026-09-20", "2027-09-19"), "2026-09")).toBe(1200);
  });

  it("un bail qui FINIT le 10 : son dernier mois le porte aussi", () => {
    expect(sollKostenMonat(haus, vertrag("2025-01-01", "2026-09-10"), "2026-09")).toBe(1200);
  });

  it("le mois PLEIN n a jamais change", () => {
    expect(sollKostenMonat(haus, vertrag("2025-01-01", "2027-01-01"), "2026-09")).toBe(1200);
  });

  it("un mois VRAIMENT hors du bail ne porte rien", () => {
    expect(sollKostenMonat(haus, vertrag("2026-10-01", "2027-09-30"), "2026-08")).toBe(0);
  });

  it("le dernier jour d un mois se dit juste, fevrier compris", () => {
    expect(monatsEnde("2026-02")).toBe("2026-02-28");
    expect(monatsEnde("2028-02"), "une annee bissextile").toBe("2028-02-29");
    expect(monatsEnde("2026-04")).toBe("2026-04-30");
    expect(monatsEnde("2026-12")).toBe("2026-12-31");
  });

  it("un mois illisible ne jette pas et ne devine pas un 31", () => {
    expect(monatsEnde("")).toBe("-28");
    expect(monatsEnde("2026-13")).toBe("2026-13-28");
  });
});

// ------------------------------------------------------------
//  S198-4 — le terme nomme le bail qui vient de finir
// ------------------------------------------------------------
describe("S198-4 — un bail expire ne s annonce plus comme courant", () => {
  const haus = { id: "u1", name: "P-L13-HAUS-A" };
  //  A : termine en aout.  B : commence en novembre. Au 15 septembre,
  //  aucun des deux ne couvre le jour.
  const A = { id: "vA", unterkunftId: "u1", von: "2025-01-01", bis: "2026-08-31", status: "Aktiv" };
  const B = { id: "vB", unterkunftId: "u1", von: "2026-11-01", bis: "2026-12-31", status: "Aktiv" };
  const AM_15_09 = new Date("2026-09-15T12:00:00");

  it("le defaut, mesure sans le code : le tri decroissant designait l avenir", () => {
    const ancien = [A, B].sort((x, y) => String(y.von || "").localeCompare(String(x.von || "")))[0];
    expect(ancien.id, "le bail a VENIR passait devant").toBe("vB");
    expect(ancien.bis, "et l ecran rassurait avec ce terme-la").toBe("2026-12-31");
  });

  it("le repli nomme le dernier bail COMMENCE : celui qui vient de finir", () => {
    const z = vertragsZeitraum(haus, [A, B], AM_15_09);
    expect(z.bis).toBe("2026-08-31");
    expect(z.quelle).toBe("vertrag");
    expect(vertragsEndeAm(haus, [A, B], AM_15_09).ende).toBe("2026-08-31");
  });

  it("un bail qui COUVRE le jour passe toujours devant tout", () => {
    const C = { id: "vC", unterkunftId: "u1", von: "2026-09-01", bis: "2027-08-31", status: "Aktiv" };
    expect(vertragsZeitraum(haus, [A, B, C], AM_15_09).bis).toBe("2027-08-31");
  });

  it("une maison NEUVE, dont le premier bail n a pas pris effet, le nomme", () => {
    expect(vertragsZeitraum(haus, [B], AM_15_09).bis).toBe("2026-12-31");
  });

  it("sans aucun bail, la fiche sert de repli — et elle se nomme", () => {
    const z = vertragsZeitraum({ ...haus, vertragsBeginn: "2025-01-01",
      vertragsEnde: "2026-06-30" }, [], AM_15_09);
    expect(z.bis).toBe("2026-06-30");
    expect(z.quelle).toBe("fiche");
  });
});

// ------------------------------------------------------------
//  S198-5 — le double loyer voit la donnee mixte
// ------------------------------------------------------------
describe("S198-5 — le meme homme dans deux maisons, nomme de deux facons", () => {
  const parc = (b1, b2) => ([
    { id: "u1", name: "P-L13-HAUS-A", belegungen: [b1] },
    { id: "u2", name: "P-L13-HAUS-B", belegungen: [b2] },
  ]);
  const JOUR = "2026-10-06";
  const P = { von: "2026-10-05", bis: "2026-10-09" };

  it("compte puis NOM : le double loyer se voit", () => {
    const f = doppelBelegungen(parc(
      { id: "b1", maId: "p-l13-m1", name: "P-L13-MA", ...P },
      { id: "b2", maId: "", name: "P-L13-MA", ...P }), JOUR);
    expect(f, "deux loyers pour une tete").toHaveLength(1);
    expect(f[0].orte.sort()).toEqual(["P-L13-HAUS-A", "P-L13-HAUS-B"]);
  });

  it("et le nom rendu reste ce qu il a toujours ete : le compte quand il existe", () => {
    const f = doppelBelegungen(parc(
      { id: "b1", maId: "p-l13-m1", name: "P-L13-MA", ...P },
      { id: "b2", maId: "", name: "P-L13-MA", ...P }), JOUR);
    expect(f[0].ma, "aucune cle technique ne sort d ici").toBe("p-l13-m1");
  });

  it("deux noms seuls, a la casse pres, sont un seul homme (n°345)", () => {
    const f = doppelBelegungen(parc(
      { id: "b1", maId: "", name: "P-L13-MA", ...P },
      { id: "b2", maId: "", name: "p-l13-ma", ...P }), JOUR);
    expect(f).toHaveLength(1);
    expect(f[0].ma).toBe("P-L13-MA");
  });

  it("deux comptes DIFFERENTS restent deux hommes", () => {
    const f = doppelBelegungen(parc(
      { id: "b1", maId: "p-l13-m1", name: "P-L13-MA", ...P },
      { id: "b2", maId: "p-l13-m2", name: "P-L13-MB", ...P }), JOUR);
    expect(f).toHaveLength(0);
  });

  it("deux sejours dans la MEME maison ne sont pas un double loyer", () => {
    const f = doppelBelegungen([{ id: "u1", name: "P-L13-HAUS-A", belegungen: [
      { id: "b1", maId: "p-l13-m1", name: "P-L13-MA", ...P },
      { id: "b2", maId: "", name: "P-L13-MA", ...P }] }], JOUR);
    expect(f, "c est le lit qui parle alors, pas la maison").toHaveLength(0);
  });

  it("des periodes qui ne se touchent pas ne sont pas un double loyer", () => {
    const f = doppelBelegungen(parc(
      { id: "b1", maId: "p-l13-m1", name: "P-L13-MA", von: "2026-10-01", bis: "2026-10-04" },
      { id: "b2", maId: "", name: "P-L13-MA", von: "2026-10-20", bis: "2026-10-24" }),
    "2026-10-01", { bis: "2026-10-31" });
    expect(f).toHaveLength(0);
  });
});
