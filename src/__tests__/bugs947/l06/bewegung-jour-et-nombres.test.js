// BUGS-947 · L06 — bewegung.js : LE JOUR, LES NOMBRES, LE FAIT CONFIRME.
//
// S168-6 / S168-7  le jour lu de l'heure est un jour de Berlin
// S169-3 / S174-1  le point des milliers n'est pas une virgule decimale
// S169-4 / S169-5  une consommation sans quantite n'est pas une consommation de 0
// S169-6           des unites melangees ne font pas un fait confirme
// S169-7           ce qui est dehors ne descend pas sous zero
// S170-1           deux lignes pour un article du catalogue s'ADDITIONNENT
//
// Ces bancs nomment Europe/Berlin par le CODE, pas par le fuseau de la
// machine : ils doivent passer sous TZ=UTC comme sous TZ=Europe/Berlin.
import { describe, it, expect } from "vitest";
import { mengeZahl, bewegungenLesen, schichtBilanz, istWert, verbrauchAlsGemeldet }
  from "../../../modules/material/bewegung.js";

const lies = (roh) => bewegungenLesen(roh).bewegungen;

// ============================================================
describe("S168-6 / S168-7 · le jour lu de l'heure est un jour de BERLIN", () => {
  const tagVon = (ts) => lies([{ id: "b", artikelId: "a", typ: "ausgabe", menge: 1, ts }])[0].schicht;

  it("ete (UTC+2) : 2026-07-14T22:30Z est le 15.07 a Berlin", () => {
    expect(tagVon("2026-07-14T22:30:00Z").tag).toBe("2026-07-15");
  });

  it("le cas mesure du rapport : 2026-10-01T22:30Z est le 02.10 a Berlin", () => {
    expect(tagVon("2026-10-01T22:30:00Z").tag).toBe("2026-10-02");
  });

  it("hiver (UTC+1) : 2026-01-15T23:30Z est le 16.01 a Berlin", () => {
    expect(tagVon("2026-01-15T23:30:00Z").tag).toBe("2026-01-16");
  });

  it("en pleine journee, rien ne bascule", () => {
    expect(tagVon("2026-07-15T08:00:00Z").tag).toBe("2026-07-15");
  });

  it("un jour ECRIT prime sur l'heure, et il ne se recalcule pas", () => {
    const s = lies([{ id: "b", artikelId: "a", typ: "ausgabe", menge: 1,
      schicht: { tag: "2026-07-14" }, ts: "2026-07-14T22:30:00Z" }])[0].schicht;
    expect(s.tag).toBe("2026-07-14");
    expect(s.tagAusZeit, "le jour vient du plan, pas de l'heure").toBe(false);
  });

  it("…et le jour lu de l'heure le DIT, pour rester verifiable", () => {
    expect(tagVon("2026-07-14T22:30:00Z").tagAusZeit).toBe(true);
  });

  it("un horodatage illisible n'invente pas un jour de Berlin", () => {
    // Pas de date lisible, donc pas de conversion : la valeur brute tronquee,
    // exactement comme avant. On ne FABRIQUE pas un jour sur du vide.
    expect(tagVon("pas-une-date").tag).toBe("pas-une-da");
  });
});

// ============================================================
describe("S169-3 / S174-1 · le point des milliers allemand", () => {
  it("mille s'ecrit « 1.000 » et vaut 1000, plus 1", () => {
    expect(mengeZahl("1.000")).toBe(1000);
  });

  it("« 1.234,5 » vaut 1234,5 — plus NaN, donc plus null", () => {
    expect(mengeZahl("1.234,5")).toBe(1234.5);
  });

  it("deux points de milliers tiennent aussi", () => {
    expect(mengeZahl("1.234.567")).toBe(1234567);
  });

  it("la decimale anglaise GARDE sa lecture : « 2.5 » et « 14.50 »", () => {
    expect(mengeZahl("2.5")).toBe(2.5);
    expect(mengeZahl("14.50")).toBe(14.5);
  });

  it("un groupe de QUATRE chiffres n'est pas un millier : « 1.2500 » reste 1,25", () => {
    expect(mengeZahl("1.2500")).toBe(1.25);
  });

  it("la virgule decimale de la maison tient", () => {
    expect(mengeZahl("2,5")).toBe(2.5);
    expect(mengeZahl("12,50")).toBe(12.5);
  });

  it("null n'est pas 0 : « rien de saisi » reste un fait a part", () => {
    expect(mengeZahl(null)).toBe(null);
    expect(mengeZahl("")).toBe(null);
    expect(mengeZahl("abc")).toBe(null);
    expect(mengeZahl(0)).toBe(0);
  });
});

// ============================================================
describe("S169-4 / S169-5 / S169-6 · le fait confirme n'est rendu que lisible", () => {
  const SCHICHT = { sid: "s1", baustelle: "Bf Altona", tag: "2026-10-05" };
  const ART = { id: "a1", name: "Kabel", verbrauchsart: "verbrauch" };
  const bilanzVon = (roh) => schichtBilanz({ bewegungen: lies(roh), schicht: SCHICHT, inventar: [ART] })
    .zeilen.find((z) => z.artikelId === "a1");

  it("S169-4 · une consommation SANS quantite ne vaut pas un zero confirme", () => {
    const z = bilanzVon([{ id: "v1", artikelId: "a1", typ: "verbrauch",
      akteur: "Marek", ts: "2026-10-05T07:00:00Z", schicht: SCHICHT }]);
    expect(z.bestaetigterVerbrauch, "inconnu, pas zero").toBe(null);
    expect(istWert(z).bestaetigt).toBe(false);
    expect(istWert(z).wert).toBe(null);
  });

  it("S169-5 · une ligne sans quantite contamine le total : il devient inconnu", () => {
    const z = bilanzVon([
      { id: "v1", artikelId: "a1", typ: "verbrauch", menge: 4, einheit: "m",
        akteur: "Marek", ts: "2026-10-05T07:00:00Z", schicht: SCHICHT },
      { id: "v2", artikelId: "a1", typ: "verbrauch", einheit: "m",
        akteur: "Jonas", ts: "2026-10-05T09:00:00Z", schicht: SCHICHT },
    ]);
    expect(z.bestaetigterVerbrauch, "4 + inconnu n'est pas 4").toBe(null);
  });

  it("une consommation CHIFFREE, elle, se confirme et s'imprime avec son unite", () => {
    const z = bilanzVon([{ id: "v1", artikelId: "a1", typ: "verbrauch", menge: 4,
      einheit: "m", akteur: "Marek", ts: "2026-10-05T07:00:00Z", schicht: SCHICHT }]);
    expect(z.bestaetigterVerbrauch).toBe(4);
    expect(istWert(z)).toMatchObject({ wert: "4 m", bestaetigt: true });
  });

  it("S169-6 · des unites MELANGEES ne font pas un nombre : 4 m + 3 Stück", () => {
    const z = bilanzVon([
      { id: "v1", artikelId: "a1", typ: "verbrauch", menge: 4, einheit: "m",
        akteur: "Marek", ts: "2026-10-05T07:00:00Z", schicht: SCHICHT },
      { id: "v2", artikelId: "a1", typ: "verbrauch", menge: 3, einheit: "Stück",
        akteur: "Jonas", ts: "2026-10-05T09:00:00Z", schicht: SCHICHT },
    ]);
    expect(z.einheitKonflikt, "le conflit est bien vu").toBe(true);
    expect(z.einheit, "…et aucune unite ne peut etre nommee").toBe(null);
    expect(z.bestaetigterVerbrauch, "donc pas de « 7 » sans unite").toBe(null);
    // La somme brute reste lisible pour qui enquete — elle n'est juste plus
    // presentee comme un fait confirme.
    expect(z.benutzt).toBe(7);
    expect(istWert(z).bestaetigt).toBe(false);
  });
});

// ============================================================
describe("S169-7 · ce qui est encore dehors n'est jamais negatif", () => {
  const SCHICHT = { sid: "s1", baustelle: "Bf Altona", tag: "2026-10-05" };
  const ART = { id: "a1", name: "Gitter" };
  const zeile = (roh) => schichtBilanz({ bewegungen: lies(roh), schicht: SCHICHT, inventar: [ART] })
    .zeilen.find((z) => z.artikelId === "a1");

  it("une ARRIVEE sans sortie (livraison directe) donnait offen: -5", () => {
    const z = zeile([{ id: "k1", artikelId: "a1", typ: "ankunft", menge: 5,
      akteur: "Marek", ts: "2026-10-05T07:00:00Z", schicht: SCHICHT }]);
    expect(z.angekommen).toBe(5);
    expect(z.ausgegeben).toBe(0);
    expect(z.offen, "5 sont bien dehors, pas moins cinq").toBe(5);
  });

  it("la sortie et l'arrivee de la MEME marchandise ne se cumulent pas", () => {
    const z = zeile([
      { id: "b1", artikelId: "a1", typ: "ausgabe", menge: 5, akteur: "Lager",
        ts: "2026-10-05T06:00:00Z", schicht: SCHICHT },
      { id: "k1", artikelId: "a1", typ: "ankunft", menge: 5, akteur: "Marek",
        ts: "2026-10-05T07:00:00Z", schicht: SCHICHT },
    ]);
    expect(z.offen, "cinq pieces, pas dix").toBe(5);
  });

  it("rendu puis perdu : le reste tombe a zero et s'y arrete", () => {
    const z = zeile([
      { id: "b1", artikelId: "a1", typ: "ausgabe", menge: 5, akteur: "Lager",
        ts: "2026-10-05T06:00:00Z", schicht: SCHICHT },
      { id: "r1", artikelId: "a1", typ: "rueckgabe", menge: 4, akteur: "Marek",
        ts: "2026-10-05T15:00:00Z", schicht: SCHICHT },
      { id: "l1", artikelId: "a1", typ: "verlust", menge: 3, akteur: "Marek",
        ts: "2026-10-05T16:00:00Z", schicht: SCHICHT },
    ]);
    expect(z.offen).toBe(0);
  });

  it("rien de dehors du tout : offen reste null, pas 0", () => {
    const z = schichtBilanz({ bedarf: [{ schluessel: "a:a1", artikelId: "a1",
      name: "Gitter", menge: 5 }], bewegungen: [], schicht: SCHICHT, inventar: [ART] })
      .zeilen.find((z2) => z2.artikelId === "a1");
    expect(z.offen, "« pas de geste » n'est pas « zero dehors »").toBe(null);
  });
});

// ============================================================
describe("S170-1 · deux lignes vers un article du catalogue s'ADDITIONNENT", () => {
  const SCHICHT = { sid: "s1", baustelle: "Bf Altona", tag: "2026-10-05" };
  const INV = [{ id: "a1", name: "SH2 Lager", verbrauchsart: "verbrauch" },
    { id: "a2", name: "SH2 Hand", verbrauchsart: "verbrauch" }];

  /** Deux lignes de bilan, DEUX articles du magasin, UN article du catalogue
   *  du Nachweis : c'est le cas que `gemeldetTabelle` ecrasait. */
  const bilanz = () => schichtBilanz({
    bewegungen: lies([
      { id: "v1", artikelId: "a1", typ: "verbrauch", menge: 5, einheit: "Stück",
        akteur: "Marek", ts: "2026-10-05T07:00:00Z", schicht: SCHICHT },
      { id: "v2", artikelId: "a2", typ: "verbrauch", menge: 3, einheit: "Stück",
        akteur: "Jonas", ts: "2026-10-05T09:00:00Z", schicht: SCHICHT },
    ]),
    schicht: SCHICHT, inventar: INV,
  });
  const ZUORDNUNG = { "a:a1": "sh2", "a:a2": "sh2" };

  it("LE COMPTE DES PIECES : 5 + 3 constatees, 8 declarees — plus 3", () => {
    const b = bilanz();
    // AVANT : les deux lignes portent 5 et 3 pieces confirmees.
    const constate = b.zeilen.filter((z) => z.bestaetigterVerbrauch != null)
      .reduce((n, z) => n + z.bestaetigterVerbrauch, 0);
    expect(constate).toBe(8);

    // APRES : UNE entree pour l'article du catalogue, et elle porte les 8.
    const { gemeldet, ohneZuordnung } = verbrauchAlsGemeldet(b, { zuordnung: ZUORDNUNG });
    expect(gemeldet).toHaveLength(1);
    expect(gemeldet[0]).toEqual({ artikel: "sh2", menge: 8 });
    expect(ohneZuordnung).toHaveLength(0);
  });

  it("les METRES et les PIECES gardent chacun leur champ, jamais une somme mixte", () => {
    const b = schichtBilanz({
      bewegungen: lies([
        { id: "v1", artikelId: "a1", typ: "verbrauch", menge: 5, einheit: "m",
          akteur: "Marek", ts: "2026-10-05T07:00:00Z", schicht: SCHICHT },
        { id: "v2", artikelId: "a2", typ: "verbrauch", menge: 3, einheit: "Stück",
          akteur: "Jonas", ts: "2026-10-05T09:00:00Z", schicht: SCHICHT },
      ]),
      schicht: SCHICHT, inventar: INV,
    });
    const { gemeldet } = verbrauchAlsGemeldet(b, { zuordnung: ZUORDNUNG });
    expect(gemeldet).toEqual([{ artikel: "sh2", meter: 5, menge: 3 }]);
  });

  it("deux articles du catalogue DIFFERENTS restent deux entrees", () => {
    const { gemeldet } = verbrauchAlsGemeldet(bilanz(), { zuordnung: { "a:a1": "sh2", "a:a2": "fa" } });
    expect(gemeldet).toHaveLength(2);
    expect(gemeldet.map((g) => g.artikel).sort()).toEqual(["fa", "sh2"]);
  });

  it("une ligne sans correspondance est NOMMEE, pas jetee", () => {
    const { gemeldet, ohneZuordnung } = verbrauchAlsGemeldet(bilanz(), { zuordnung: { "a:a1": "sh2" } });
    expect(gemeldet).toHaveLength(1);
    expect(ohneZuordnung.map((o) => o.schluessel)).toEqual(["a:a2"]);
  });
});
