// ============================================================
//  RETEST P1 · DÉFAUT n°276 — LE COMPTE AZK DU DOCUMENT BÜRO AVAIT
//  DEUX SOLDES, ET LE SECOND JUGEAIT CONTRE UN CONTRAT QUE LE PREMIER
//  DÉCLARE INAPPLICABLE.
//
//  MESURÉ EN PRODUCTION LE 19.08.2026 (build index-BMYiMHUq.js, profil
//  Administrator), Lohn ▸ Nachweis ▸ 🏢 Nachweis Büro, T4-MA-STORNO,
//  AOÛT 2026 — donnée NATIVE, aucun objet P-* en cause :
//
//    · en-tête   « Stand – Arbeitsvertrag: Büro-Soll nicht hinterlegt »
//    · damier    BÜRO = 4   (une seule ligne : Mo 10.08. · Büro · 4 h)
//    · PANNEAU   Sollstunden (Vertrag) —  ·  Iststunden 4  ·  Abbau (+) —
//                AZK NEU 0
//                « Kein Büro-Soll hinterlegt — dieses Konto rechnet erst mit
//                  eigenen Büro-Konditionen. Der Baustellen-Vertrag gilt
//                  hier NICHT. »
//    · JOURNAL, deux lignes plus bas, SUR LE MÊME DOCUMENT
//                2026-08 · AZK Abbau · −76 · « Ist 4 h unter Soll 80 h
//                (Vertrag) » · System (berechnet) · davor 0 · danach −76
//
//  DEUX SOLDES POUR UN COMPTE : 0 au panneau, −76 au journal. Et le motif
//  du journal cite les 80 h du contrat de CHANTIER — celui-là même que le
//  panneau, deux lignes au-dessus, déclare inapplicable ici.
//
//  SECONDE MOITIÉ, MESURÉE SUR LE MÊME HOMME EN DÉCEMBRE 2026 : le champ
//  « AZK Vormonat (h) » du panneau Büro affiche −76 (lu à input.value). La
//  CHAÎNE remonte jusqu'à août, y juge les 4 h de bureau contre les 80 h du
//  chantier, et sert ce solde d'ouverture au panneau qui vient de dire que
//  ce contrat ne s'applique pas. Le panneau se contredit avec son propre
//  chiffre d'entrée.
//
//  SOLL — la décision est celle du n°63, et elle est ÉCRITE SUR L'ÉCRAN en
//  toutes lettres : sans Konditionen Büro, ce compte n'a AUCUNE référence.
//  Il ne se mesure pas. Donc :
//    ① le journal du compte Büro ne porte AUCUN mouvement (ni Aufbau, ni
//       Abbau) — on ne mesure pas un écart contre une référence absente ;
//    ② la chaîne rend 0 pour tout mois — rien ne peut s'accumuler ;
//    ③ le panneau ne change pas : AZK NEU 0, et il dit pourquoi.
//  Mettre le Soll à 0 ne vaudrait pas mieux : l'écart deviendrait un Aufbau
//  de +4 h, un crédit d'heures tout aussi imaginaire (n°63, verbatim).
//
//  CONTRE-TÉMOIN, mesuré le même jour, sur T14-MA-B — Nachweis Büro d'août :
//  celui-là A un Büro-Soll (en-tête « Büro-Soll », Soll 168) et ses trois
//  portes s'accordent déjà : panneau −162, journal « Ist 6 h unter Soll
//  168 h » −162. Un correctif qui se contenterait d'éteindre le journal
//  du Büro casserait CE cas : il doit continuer de calculer.
//
//  FAMILLE (ii) — une valeur que personne ne lit : `ohneEigenenSoll` est
//  calculé par l'écran (`!bueroSollMonat`) et remis à UN seul des trois
//  appels de `nachweisMonat`. `azkVormonatAuto` et `azkJournalFuer`
//  transmettent déjà `bereich` et `sollStunden`, neutralisent déjà les
//  Einsätze pour le bureau — mais retombent sur `vertragRoh`. Ce n'est pas
//  la source qui manque : c'est la DÉCISION qui n'a pas voyagé.
//
//  INVARIANTS : SINGLE_SOURCE (un compte, un solde) et TIME (un compte-temps
//  officiel faux de 76 h sur un document remis au Mitarbeiter).
// ============================================================
import { describe, it, expect } from "vitest";
import { nachweisMonat, azkVormonatAuto, azkJournalFuer, kategorienAusDaten,
  ohneEigenenSollFuer } from "../nachweis.js";
import { nachweisVorlageDaten } from "../nachweisVorlage.js";

const MONAT = "2026-08";
const SPAETER = "2026-12";

// La scène exacte de la production : contrat de CHANTIER Teilzeit 80 h,
// AUCUNE Kondition Büro, un jour Büro validé de 4 h le lundi 10.08.
const OHNE = { id: "n276-ohne", name: "P-N276-OHNE-BUEROSOLL", vertrag: "teilzeit_80" };
// T14-MA-B : pas de contrat de chantier, mais un Büro-Soll de 168 h.
const MIT = { id: "n276-mit", name: "P-N276-MIT-BUEROSOLL" };
// Le cas qui DISCRIMINE, et que la production n'offre pas : les deux à la
// fois. C'est lui qui prouve que le Soll propre GAGNE, au lieu de constater
// une égalité fortuite.
const BEIDES = { id: "n276-beides", name: "P-N276-BEIDES", vertrag: "teilzeit_80" };

const sd = {
  mitarbeiter: [OHNE, MIT, BEIDES],
  // 15,00 €/h — le taux nu lu sur le Nachweis de la production.
  loehne: { "n276-ohne": { std: 15 }, "n276-mit": { std: 15 }, "n276-beides": { std: 15 } },
};

/** Un jour Büro VALIDÉ — Bloc 15 : seul le validé fait foi. */
const bueroTag = (ma, datum, stunden) => ({ maId: ma.id, datum, stunden, geprueft: true });

/** Le prédicat de répartition du n°143, celui que NachweisTab applique pour
 *  couper les deux documents. Reproduit ici parce que la chaîne et le journal
 *  reçoivent EXACTEMENT ce que l'écran leur donne. */
const istBuero = (k) => k && (k.kuerzel === "Büro" || k.buero === true);

/** Les catégories du document BÜRO, mois par mois, depuis la VRAIE source. */
const bueroKats = (ma, buero) => (m) =>
  kategorienAusDaten({ monat: m, ma, buero }).filter(istBuero);

/** L'Einsatz de chantier de la production : Do 20.08.26, 4 h nettes. */
const einsatz = {
  id: "n276-e1", name: OHNE.name, monday: "2026-08-17", tag: 3,
  von: "09:00", bis: "13:00", net: 240, funktion: "100", wirk: { zaehlt: true },
};

// ============================================================
//  UNIT — la règle du document, par sa surface exportée
// ============================================================
describe("n276 UNIT — sans Soll propre, le compte Büro ne se mesure contre RIEN", () => {
  const kats = [{ datum: "2026-08-10", kuerzel: "Büro", stunden: 4 }];

  it("le panneau : aucune référence, aucun mouvement, et il le NOMME", () => {
    const n = nachweisMonat({ monat: MONAT, name: OHNE.name, sd, einsaetze: [],
      kategorien: kats, ohneEigenenSoll: true });
    expect(n.azk.ist).toBe(4);          // les heures de bureau sont bien là
    expect(n.azk.soll).toBe(0);
    expect(n.azk.aufbau).toBe(0);
    expect(n.azk.abbau).toBe(0);
    expect(n.azk.neu).toBe(0);
    expect(n.azk.ohneBueroSoll).toBe(true);
    // …et surtout PAS l'autre silence : le contrat existe, il est écarté.
    expect(n.azk.ohneVertrag).toBe(false);
    expect(n.kopf.standArbeitsvertrag).toBe("Büro-Soll nicht hinterlegt");
  });

  it("LE DÉFAUT : le même appel privé de la décision juge contre les 80 h du chantier", () => {
    // C'est mot pour mot ce que faisaient la chaîne et le journal.
    const n = nachweisMonat({ monat: MONAT, name: OHNE.name, sd, einsaetze: [],
      kategorien: kats });
    expect(n.azk.soll).toBe(80);
    expect(n.azk.abbau).toBe(76);
    expect(n.azk.neu).toBe(-76);
  });

  it("un Soll propre PRIME — la décision n'éteint pas un compte qui a sa référence", () => {
    for (const flag of [true, false]) {
      const n = nachweisMonat({ monat: MONAT, name: BEIDES.name, sd, einsaetze: [],
        kategorien: [{ datum: "2026-08-03", kuerzel: "Büro", stunden: 6 }],
        sollStunden: 168, ohneEigenenSoll: flag });
      expect(n.azk.soll).toBe(168);     // jamais les 80 h du chantier
      expect(n.azk.abbau).toBe(162);
      expect(n.azk.neu).toBe(-162);
    }
  });

  it("la question ne se pose qu'une fois : `ohneEigenenSollFuer` la porte", () => {
    expect(ohneEigenenSollFuer("buero", null)).toBe(true);
    expect(ohneEigenenSollFuer("buero", 0)).toBe(true);
    expect(ohneEigenenSollFuer("buero", 168)).toBe(false);
    // Le chantier n'est JAMAIS concerné : son contrat s'applique, toujours.
    expect(ohneEigenenSollFuer("baustelle", null)).toBe(false);
    expect(ohneEigenenSollFuer(null, null)).toBe(false);
  });
});

// ============================================================
//  KETTE — de la vraie source jusqu'aux deux vrais consommateurs,
//  puis jusqu'au vrai module de rendu. Aucun voisin métier n'est simulé.
// ============================================================
describe("n276 KETTE — un compte, un seul solde, sur les trois portes du document", () => {
  const buero = [bueroTag(OHNE, "2026-08-10", 4)];
  const kategorienVon = bueroKats(OHNE, buero);

  // ---------- AMONT → MODULE ----------
  it("amont : la VRAIE source (un jour Büro validé) traverse le pont et arrive au panneau", () => {
    const kats = kategorienVon(MONAT);
    expect(kats).toEqual([{ datum: "2026-08-10", kuerzel: "Büro", stunden: 4, von: "", bis: "" }]);
    const n = nachweisMonat({ monat: MONAT, name: OHNE.name, sd, einsaetze: [],
      kategorien: kats, ohneEigenenSoll: ohneEigenenSollFuer("buero", null) });
    expect(n.zaehler.kategorien.buero).toBe(4);   // la journée est bien imprimée
    expect(n.azk.neu).toBe(0);                    // et le compte reste muet
  });

  // ---------- MODULE → AVAL (le journal) ----------
  it("aval journal : aucune référence ⇒ AUCUN mouvement — on ne mesure pas un écart contre rien", () => {
    const j = azkJournalFuer({ name: OHNE.name, sd, einsaetze: [einsatz], kategorienVon,
      merk: {}, maId: OHNE.id, bisMonat: MONAT, bereich: "buero", sollStunden: null });
    expect(j).toEqual([]);
    // Et jamais le motif qui trahissait le défaut.
    expect(JSON.stringify(j)).not.toContain("Soll 80 h");
  });

  // ---------- MODULE → AVAL (la chaîne) ----------
  it("aval chaîne : rien ne peut s'accumuler — décembre ouvre à 0, pas à −76", () => {
    const v = azkVormonatAuto({ monat: SPAETER, name: OHNE.name, sd, einsaetze: [einsatz],
      kategorienVon, merk: {}, maId: OHNE.id, bereich: "buero", sollStunden: null });
    expect(v).toBe(0);
  });

  // ---------- LA JOINTURE : le même compte, le même nombre ----------
  it("panneau ⇄ journal ⇄ chaîne : les trois portes du MÊME document disent le MÊME solde", () => {
    const n = nachweisMonat({ monat: MONAT, name: OHNE.name, sd, einsaetze: [],
      kategorien: kategorienVon(MONAT), ohneEigenenSoll: ohneEigenenSollFuer("buero", null) });
    const j = azkJournalFuer({ name: OHNE.name, sd, einsaetze: [einsatz], kategorienVon,
      merk: {}, maId: OHNE.id, bisMonat: MONAT, bereich: "buero", sollStunden: null });
    const suite = azkVormonatAuto({ monat: SPAETER, name: OHNE.name, sd, einsaetze: [einsatz],
      kategorienVon, merk: {}, maId: OHNE.id, bereich: "buero", sollStunden: null });
    const soldeJournal = j.length ? j[j.length - 1].danach : 0;
    expect(soldeJournal).toBe(n.azk.neu);
    expect(suite).toBe(n.azk.neu);
  });

  // ---------- MODULE → AVAL (le vrai module de rendu) ----------
  it("aval rendu : le gabarit imprimé porte le même compte que l'écran", () => {
    const n = nachweisMonat({ monat: MONAT, name: OHNE.name, sd, einsaetze: [],
      kategorien: kategorienVon(MONAT), ohneEigenenSoll: ohneEigenenSollFuer("buero", null) });
    const v = nachweisVorlageDaten(n);
    expect(v.azk).toMatchObject({ soll: 0, ist: 4, aufbau: 0, abbau: 0, neu: 0 });
  });

  // ---------- LE CONTRE-TÉMOIN : un compte qui A sa référence CALCULE ----------
  it("contre-témoin T14-MA-B : avec un Büro-Soll, les trois portes calculent et s'accordent à −162", () => {
    const bueroMit = [bueroTag(MIT, "2026-08-03", 6)];
    const katsVon = bueroKats(MIT, bueroMit);
    const flag = ohneEigenenSollFuer("buero", 168);
    const n = nachweisMonat({ monat: MONAT, name: MIT.name, sd, einsaetze: [],
      kategorien: katsVon(MONAT), sollStunden: 168, ohneEigenenSoll: flag });
    const j = azkJournalFuer({ name: MIT.name, sd, einsaetze: [], kategorienVon: katsVon,
      merk: {}, maId: MIT.id, bisMonat: MONAT, bereich: "buero", sollStunden: 168 });
    expect(n.azk.neu).toBe(-162);
    expect(j).toHaveLength(1);
    expect(j[0]).toMatchObject({ monat: MONAT, art: "abbau", stunden: 162, danach: -162 });
    expect(j[0].grund).toBe("Ist 6 h unter Soll 168 h (Vertrag)");
    expect(j[0].danach).toBe(n.azk.neu);
  });

  // ---------- LE DISCRIMINANT QUE LA PRODUCTION N'OFFRE PAS ----------
  it("contrat 80 h ET Büro-Soll 168 h : les trois portes suivent le Büro-Soll, jamais le chantier", () => {
    const b = [bueroTag(BEIDES, "2026-08-03", 6)];
    const katsVon = bueroKats(BEIDES, b);
    const flag = ohneEigenenSollFuer("buero", 168);
    const n = nachweisMonat({ monat: MONAT, name: BEIDES.name, sd, einsaetze: [],
      kategorien: katsVon(MONAT), sollStunden: 168, ohneEigenenSoll: flag });
    const j = azkJournalFuer({ name: BEIDES.name, sd, einsaetze: [], kategorienVon: katsVon,
      merk: {}, maId: BEIDES.id, bisMonat: MONAT, bereich: "buero", sollStunden: 168 });
    expect(n.azk.soll).toBe(168);
    expect(j[0].grund).toBe("Ist 6 h unter Soll 168 h (Vertrag)");
    expect(j[0].danach).toBe(-162);
  });

  // ---------- LE TÉMOIN CHANTIER : intact, au cent et à l'heure ----------
  it("témoin chantier : le Nachweis Baustelle du même homme ne bouge pas — 4 h, Soll 80, −76", () => {
    const katsBaustelle = (m) =>
      kategorienAusDaten({ monat: m, ma: OHNE, buero }).filter((k) => !istBuero(k));
    const n = nachweisMonat({ monat: MONAT, name: OHNE.name, sd, einsaetze: [einsatz],
      kategorien: katsBaustelle(MONAT) });
    const j = azkJournalFuer({ name: OHNE.name, sd, einsaetze: [einsatz],
      kategorienVon: katsBaustelle, merk: {}, maId: OHNE.id, bisMonat: MONAT,
      bereich: "baustelle", sollStunden: null });
    expect(n.azk).toMatchObject({ soll: 80, ist: 4, abbau: 76, neu: -76 });
    expect(j).toHaveLength(1);
    expect(j[0]).toMatchObject({ art: "abbau", stunden: 76, davor: 0, danach: -76 });
    expect(j[0].grund).toBe("Ist 4 h unter Soll 80 h (Vertrag)");
    // Le jour de bureau n'a JAMAIS traversé vers le chantier (n°143).
    expect(n.zaehler.kategorien.buero || 0).toBe(0);
  });

  // ---------- LA MÉMOIRE MANUELLE RESTE SOUVERAINE ----------
  it("une correction manuelle du Vormonat Büro reste tracée — la règle n'éteint que le CALCUL", () => {
    const merk = { [`${OHNE.id}|buero|${MONAT}`]: { azkVormonat: -10, autor: "Lohnbüro",
      datum: "2026-08-01", grund: "AZK Vormonat von Hand gesetzt" } };
    const j = azkJournalFuer({ name: OHNE.name, sd, einsaetze: [einsatz], kategorienVon,
      merk, maId: OHNE.id, bisMonat: MONAT, bereich: "buero", sollStunden: null });
    expect(j).toHaveLength(1);
    expect(j[0]).toMatchObject({ art: "korrektur", davor: 0, danach: -10 });
    // …et aucun Abbau ne vient se coller derrière.
    expect(j.filter((x) => x.art === "abbau")).toEqual([]);
  });
});
