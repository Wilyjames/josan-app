// ============================================================
//  Q5 · LE BANC DE L'INSTRUMENT QUI LIT LES AVANCES PARTIES DEUX FOIS.
//
//  03.09.2026 — LE PROPRIÉTAIRE TRANCHE (Q5) : « aucun mois clos n'est retouche
//  automatiquement ; les avances versees deux fois se LISENT par l'outil
//  scripts/v10/balayage/avances-doppelt.mjs et le propriétaire tranche cas par cas ».
//  L'outil est ne le meme matin. Il n'avait AUCUN banc : un instrument de
//  lecture sans banc est une opinion, et une opinion sur l'argent d'un homme
//  n'a pas le droit de se dire preuve.
//
//  CE QUE CE BANC MESURE — les trois seules choses que Q5 demande a l'outil :
//   (a) LE CAS MESURE. Vorschuss 150,00 EUR, nom saisi « MAX MUSTERMANN »,
//       statut `abgezogen` sur 2026-08 ; la fiche de paie porte
//       « Max Mustermann » ; le mois est CLOS et sa photo retient 0,00 EUR.
//       -> UNE ligne, et une seule, dans la table qu'on travaille — verdict
//       FEHLT. C'est exactement la mesure du 03.09 : `Abzuege` 0,00 EUR,
//       `Auszahlung` 1000,00 EUR au lieu de 850,00 EUR (docs/AUTOPILOT/V10/
//       Q5-AVANCES-2026-09-03.md §1).
//   (b) L'AVANCE BIEN RETENUE. Meme mois clos, meme montant, la photo retient
//       les 150,00 EUR et le nom s'ecrit pareil des deux cotes -> AUCUNE
//       ligne a regarder. Un balayage qui crie sur un dossier sain est un
//       balayage qu'on cesse de lire au bout de trois jours.
//   (c) LA NORMALISATION DES NOMS SUIT CELLE DE lohn/logic.js. L'outil ne
//       recopie pas la regle : il IMPORTE `abzuegeJeMitarbeiter` et replie
//       sous `namensSchluessel` (n°321/n°345) comme le fait `mitAbzuegen`.
//       Le banc ne recopie pas davantage : il rappelle lui-meme
//       `abzuegeJeMitarbeiter`, replie avec `namensSchluessel`, et exige que
//       l'instrument dise LE MEME euro. Le jour ou la paie changera sa facon
//       d'indexer un nom, c'est ICI que l'ecart se verra.
//
//  CE QU'IL NE MESURE PAS. Ce que l'outil IMPRIME (`tabelle` n'est pas
//  exportee — l'imprimer serait epingler une mise en page, pas une regle) et
//  ce qu'une vraie sauvegarde contient. Il ne lit ni fichier ni reseau : la
//  sauvegarde Diagnose est fabriquee ici, en clair, cas par cas.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  BEFUNDE,
  avancenDoppelt,
  schluesselAus,
  vorschuesseAus,
  stammdatenNamenAus,
} from "../../../../scripts/v10/balayage/avances-doppelt.mjs";
import { namensSchluessel } from "../../../lib/format.js";
import { abzuegeJeMitarbeiter } from "../logic.js";

/** Les verdicts que la table montre par defaut — l'outil garde cette liste
 *  privee (`ZU_ZEIGEN`) ; on la reconstruit par son complement, qui, lui, est
 *  public : `OFFEN` et `OK` sont les deux seuls verdicts tranquilles. Ainsi le
 *  banc ne fige pas une constante interne, il fige la REGLE. */
const RUHIG = new Set(["OFFEN", "OK"]);
const zuArbeiten = (bericht) => bericht.zeilen.filter((z) => !RUHIG.has(z.befund));

/** Une sauvegarde Diagnose, reduite aux quatre clefs que l'outil consulte. */
function sicherung({ antraege = [], kraftstoff = [], abschluss = {}, mitarbeiter = [] } = {}) {
  return {
    app: "josan", typ: "backup", welt: "real", erstelltAm: "2026-09-03T09:12:00.000Z",
    keys: {
      "state:sonstige_antraege": { antraege },
      "state:fuelreq": { lohnabzuege: kraftstoff },
      "state:monatsabschluss": abschluss,
      "app:stammdaten": { mitarbeiter },
    },
  };
}

/** Un mois CLOS dont la photo retient `abzuege` (null = « on n'a pas regarde »,
 *  le cas n°240 : la photo ne porte pas la ligne). */
const geschlossen = (abzuege) => ({
  status: "geschlossen",
  geschlossenAm: "2026-09-01T08:00:00.000Z",
  geschlossenVon: "le propriétaire",
  schnappschuss: { lohn: { abzuege } },
});

/** Le Vorschuss du cas mesure — 150,00 EUR, coupe annoncee sur 2026-08. */
const vorschuss = (name, betrag = 150, id = "V-1") => ({
  id, typ: "vorschuss", name, betrag,
  status: "abgezogen", abzugMonat: "2026-08", abzugBetrag: betrag,
});

describe("Q5 · avances-doppelt — l'instrument qui dit ou l'argent est parti deux fois", () => {
  // ------------------------------------------------------------
  //  (a) LE CAS MESURE
  // ------------------------------------------------------------
  it("(a) le cas mesure — « MAX MUSTERMANN », 150,00 EUR, mois clos a 0,00 EUR : UNE ligne, FEHLT", () => {
    const bericht = avancenDoppelt(sicherung({
      antraege: [vorschuss("MAX MUSTERMANN")],
      abschluss: { "2026-08": geschlossen(0) },
      mitarbeiter: [{ id: "ma-1", name: "Max Mustermann" }],
    }));

    const zuSehen = zuArbeiten(bericht);
    expect(zuSehen).toHaveLength(1);
    expect(bericht.gefunden).toBe(1);

    const z = zuSehen[0];
    expect(z.befund).toBe("FEHLT");
    expect(z.mitarbeiter).toBe("MAX MUSTERMANN");
    expect(z.monat).toBe("2026-08");
    expect(z.betrag).toBe(150);
    expect(z.statusAntrag).toBe("abgezogen");
    expect(z.herkunft).toBe("vorschuss");
    // La photo du mois clos retient ZERO — c'est cela, et rien d'autre, qui
    // prouve que l'argent a pu sortir deux fois.
    expect(z.abzugGefunden).toBe(0);
    expect(z.erwartetImMonat).toBe(150);
    expect(z.monatStatus).toBe("geschlossen");

    // LE MECANISME DU DEFAUT, EPINGLE : c'est le MEME homme (n°321), mais
    // l'egalite de chaine nue — celle que faisait `mitAbzuegen` avant sa
    // reparation du 03.09 — le manquait.
    expect(z.stammdatenName).toBe("Max Mustermann");
    expect(z.selberMensch).toBe(true);
    expect(z.strengGleich).toBe(false);

    // Le mois, lui, dit le manque en euros.
    const m = bericht.monate.find((x) => x.monat === "2026-08");
    expect(m).toMatchObject({ geschlossen: true, erwartet: 150, fotoAbzuege: 0, fehlbetrag: 150 });

    // FEHLT est le verdict le PLUS GRAVE : l'ordre de BEFUNDE est la gravite,
    // et c'est lui qui trie la table. Une ligne a 0,00 EUR sur un mois clos
    // doit se lire en premier.
    expect(BEFUNDE[0]).toBe("FEHLT");
  });

  // ------------------------------------------------------------
  //  (b) L'AVANCE BIEN RETENUE
  // ------------------------------------------------------------
  it("(b) l'avance bien retenue — la photo porte les 150,00 EUR : AUCUNE ligne a regarder", () => {
    const bericht = avancenDoppelt(sicherung({
      antraege: [vorschuss("Max Mustermann")],
      abschluss: { "2026-08": geschlossen(150) },
      mitarbeiter: [{ id: "ma-1", name: "Max Mustermann" }],
    }));

    expect(zuArbeiten(bericht)).toEqual([]);
    expect(bericht.gefunden).toBe(0);

    // La ligne EXISTE quand meme — `--alle` la montre : un dossier sain se
    // prouve, il ne se tait pas.
    expect(bericht.zeilen).toHaveLength(1);
    expect(bericht.zeilen[0]).toMatchObject({
      befund: "OK", mitarbeiter: "Max Mustermann", monat: "2026-08",
      betrag: 150, abzugGefunden: 150, erwartetImMonat: 150,
      selberMensch: true, strengGleich: true,
    });
    expect(bericht.monate.find((x) => x.monat === "2026-08").fehlbetrag).toBe(0);
  });

  it("(b bis) un mois PAS CLOS ne se reproche rien — OFFEN, meme sans photo", () => {
    const bericht = avancenDoppelt(sicherung({
      antraege: [vorschuss("MAX MUSTERMANN")],
      abschluss: {},                              // aout n'est pas ferme
      mitarbeiter: [{ id: "ma-1", name: "Max Mustermann" }],
    }));
    expect(zuArbeiten(bericht)).toEqual([]);
    expect(bericht.gefunden).toBe(0);
    expect(bericht.zeilen[0].befund).toBe("OFFEN");
  });

  it("(b ter) mois clos SANS photo des Abzuege : UNBEKANNT — on ne devine pas", () => {
    const bericht = avancenDoppelt(sicherung({
      antraege: [vorschuss("MAX MUSTERMANN")],
      abschluss: { "2026-08": geschlossen(null) },
      mitarbeiter: [{ id: "ma-1", name: "Max Mustermann" }],
    }));
    const z = zuArbeiten(bericht);
    expect(z).toHaveLength(1);
    expect(z[0].befund).toBe("UNBEKANNT");
    expect(z[0].abzugGefunden).toBeNull();
    // Aucun manque n'est ANNONCE quand la photo se tait.
    expect(bericht.monate.find((x) => x.monat === "2026-08").fehlbetrag).toBeNull();
  });

  it("(b quater) le mois clos retient MOINS que du : TEILWEISE, et le manque se chiffre", () => {
    const bericht = avancenDoppelt(sicherung({
      antraege: [vorschuss("Max Mustermann", 150, "V-1"), vorschuss("Max Mustermann", 100, "V-2")],
      abschluss: { "2026-08": geschlossen(150) },   // 150 retenus sur 250 dus
      mitarbeiter: [{ id: "ma-1", name: "Max Mustermann" }],
    }));
    expect(zuArbeiten(bericht)).toHaveLength(2);
    expect(bericht.zeilen.map((z) => z.befund)).toEqual(["TEILWEISE", "TEILWEISE"]);
    expect(bericht.monate.find((x) => x.monat === "2026-08"))
      .toMatchObject({ erwartet: 250, fotoAbzuege: 150, fehlbetrag: 100 });
  });

  // ------------------------------------------------------------
  //  (c) LA NORMALISATION DES NOMS SUIT lohn/logic.js
  // ------------------------------------------------------------
  it("(c) l'euro attendu est celui de `abzuegeJeMitarbeiter`, replie sous `namensSchluessel`", () => {
    const antraege = [
      vorschuss("MAX  MUSTERMANN", 150, "V-1"),   // casse ET double espace
      vorschuss("  max mustermann ", 100, "V-2"),  // le meme homme, autre main
      vorschuss("Hans Müller", 40, "V-3"),
    ];
    const kraftstoff = [
      { id: "K-1", maName: "max   MUSTERMANN", monat: "2026-08", betrag: 10, status: "bestaetigt" },
      { id: "K-2", maName: "Hans Müller", monat: "2026-08", betrag: 7, status: "vorgeschlagen" },
    ];

    // L'AUTORITE, ON LA RAPPELLE — on ne la recopie pas. Le repli est celui de
    // `mitAbzuegen` : clef `namensSchluessel`, montants ADDITIONNES.
    const brut = abzuegeJeMitarbeiter({ antraege, kraftstoff, monat: "2026-08" });
    const erwartetJeSchluessel = new Map();
    for (const [n, b] of brut) {
      const k = namensSchluessel(n);
      erwartetJeSchluessel.set(k, Math.round(((erwartetJeSchluessel.get(k) || 0) + b) * 100) / 100);
    }
    // La paie indexe TROIS ecritures du meme homme sous UNE clef...
    expect(brut.size).toBe(4);
    expect(erwartetJeSchluessel.size).toBe(2);
    expect(erwartetJeSchluessel.get(namensSchluessel("Max Mustermann"))).toBe(260);
    // ...et la coupe carburant NON confirmee n'entre pas.
    expect(erwartetJeSchluessel.get(namensSchluessel("Hans Müller"))).toBe(40);

    const total = [...erwartetJeSchluessel.values()].reduce((s, x) => s + x, 0);
    const bericht = avancenDoppelt(sicherung({
      antraege, kraftstoff,
      abschluss: { "2026-08": geschlossen(0) },
      mitarbeiter: [{ id: "ma-1", name: "Max Mustermann" }, { id: "ma-2", name: "Hans Müller" }],
    }));

    // L'instrument dit LE MEME euro que la paie. Un balayage qui diverge de la
    // paie ment sur la paie.
    expect(bericht.monate.find((x) => x.monat === "2026-08").erwartet).toBe(total);
    expect(total).toBe(300);
    for (const z of bericht.zeilen) expect(z.erwartetImMonat).toBe(300);

    // Une ligne par coupe ANNONCEE — les trois avances et la seule coupe
    // carburant confirmee.
    expect(bericht.zeilen).toHaveLength(4);
    expect(bericht.zeilen.map((z) => z.herkunft).filter((h) => h === "kraftstoff")).toHaveLength(1);
  });

  it("(c bis) casse et espaces ne cachent plus l'homme : le nom de la fiche est retrouve", () => {
    const bericht = avancenDoppelt(sicherung({
      antraege: [vorschuss("  max   MUSTERMANN ")],
      abschluss: { "2026-08": geschlossen(150) },   // le total du mois TIENT
      mitarbeiter: [{ id: "ma-1", name: "Max Mustermann" }],
    }));
    const z = bericht.zeilen[0];
    // Le total tient, mais le nom diverge : a verifier a la main — le total
    // pouvait tenir pour une autre raison.
    expect(z.befund).toBe("NAMENSABWEICHUNG");
    expect(z.stammdatenName).toBe("Max Mustermann");
    expect(z.selberMensch).toBe(true);
    expect(z.strengGleich).toBe(false);
    // `clean` (n°321) est l'autorite de l'affichage : espaces replies, rien
    // d'autre invente.
    expect(z.mitarbeiter).toBe("max MUSTERMANN");
  });

  it("(c ter) un nom qui ne designe aucun Mitarbeiter se dit OHNE STAMMDATEN, jamais OK", () => {
    const bericht = avancenDoppelt(sicherung({
      antraege: [vorschuss("Karl Unbekannt", 60)],
      abschluss: { "2026-08": geschlossen(60) },
      mitarbeiter: [{ id: "ma-1", name: "Max Mustermann" }],
    }));
    const z = bericht.zeilen[0];
    expect(z.befund).toBe("OHNE STAMMDATEN");
    expect(z.stammdatenName).toBeNull();
    expect(z.selberMensch).toBe(false);
  });

  // ------------------------------------------------------------
  //  LA LECTURE ELLE-MEME — quatre clefs, et rien d'invente.
  // ------------------------------------------------------------
  it("la sauvegarde se lit sous ses deux formes, et un objet inconnu rend un sac VIDE", () => {
    const nu = { "state:sonstige_antraege": { antraege: [vorschuss("Max Mustermann")] } };
    expect(schluesselAus(sicherung({ antraege: [] }))).toHaveProperty("app:stammdaten");
    expect(schluesselAus(nu)).toBe(nu);
    expect(schluesselAus({ irgendwas: 1 })).toEqual({});
    expect(schluesselAus(null)).toEqual({});
    // Un sac vide ne rend pas une ligne : on ne lit pas ce qu'on n'a pas.
    expect(avancenDoppelt({ irgendwas: 1 }).zeilen).toEqual([]);
  });

  it("un Vorschuss depose par une porte ancienne (`state:antraege`) n'est pas ignore, ni compte deux fois", () => {
    const a = vorschuss("MAX MUSTERMANN");
    const keys = {
      "state:sonstige_antraege": { antraege: [a] },
      "state:antraege": [a, { ...a, id: "V-9", name: "Hans Müller", betrag: 40, abzugBetrag: 40 }],
      "state:monatsabschluss": { "2026-08": geschlossen(0) },
      "app:stammdaten": { mitarbeiter: [{ id: "ma-1", name: "Max Mustermann" }] },
    };
    expect(vorschuesseAus(keys).map((x) => x.id)).toEqual(["V-1", "V-9"]);
    const bericht = avancenDoppelt(keys);
    expect(bericht.quelle.vorschuesse).toBe(2);
    expect(bericht.zeilen).toHaveLength(2);
    // 150 + 40 : le doublon d'`id` n'a pas gonfle la dette.
    expect(bericht.monate.find((x) => x.monat === "2026-08").erwartet).toBe(190);
  });

  it("les noms de la paie viennent de `app:stammdaten.mitarbeiter`, replies par `clean`", () => {
    expect(stammdatenNamenAus({
      "app:stammdaten": { mitarbeiter: [{ name: "  Max   Mustermann " }, { name: "" }, null] },
    })).toEqual(["Max Mustermann"]);
    expect(stammdatenNamenAus({})).toEqual([]);
  });
});
