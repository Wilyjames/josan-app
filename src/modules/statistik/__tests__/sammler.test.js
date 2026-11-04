// ============================================================
//  LE COLLECTEUR DE COÛTS — « corrige tout » (25.07)
//
//  Le recensement des six domaines a rendu 54 constats. Ce fichier vérifie
//  que chaque euro qui sort de la caisse arrive maintenant chez le
//  Statistiker — et, ce qui est plus dangereux, qu'il n'y arrive QU'UNE FOIS.
//
//  Sous-compter rend un chantier trop beau. Double-compter le condamne à tort
//  et fait fermer un chantier rentable. Le second défaut est pire, parce qu'on
//  agit dessus.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  kostenAusMaterial, kostenAusKraftstoff, kostenAusSchulungen, kostenAusEreignissen,
  kostenAusUnterkunft,
  abgeleiteteKosten, baustellenMitEchtemKraftstoff, lagerwert, herkunftsBilanz,
} from "../sammler.js";
import { wirkungFuer, kostenVorschlag, kostenmodell, rentabilitaetJeBaustelle } from "../logic.js";

// ------------------------------------------------------------
const inventar = [
  { id: "a-atws", name: "ATWS-Anlage", einheit: "Stück", preis: 3200, bestand: 4 },
  { id: "a-gitter", name: "Absperrgitter", einheit: "Stück", preis: 22, bestand: 60 },
  { id: "a-ohne", name: "Ohne Preis", einheit: "Stück", preis: 0, bestand: 10 },
];
const bew = (o) => ({ id: o.id, artikelId: o.artikelId, typ: o.typ, menge: o.menge,
  baustelle: o.baustelle || null, zustand: o.zustand || "einsatzbereit",
  ts: o.ts || "2026-07-20T08:00:00.000Z" });

describe("MATÉRIEL — la consommation d'un chantier devient enfin un coût", () => {
  it("ce qui sort et ne revient pas est une dépense du chantier", () => {
    const material = { inventar, bewegungen: [
      bew({ id: "b1", artikelId: "a-gitter", typ: "ausgabe", menge: 20, baustelle: "Speyer Bf" }),
    ] };
    const k = kostenAusMaterial(material);
    expect(k, "① une position").toHaveLength(1);
    expect(k[0].betrag, "② 20 × 22 € = 440 €").toBe(440);
    expect(k[0].baustelle, "③ sur le bon chantier").toBe("Speyer Bf");
    expect(k[0].kategorie, "④ catégorie material : le modèle décidera").toBe("material");
    expect(k[0].id, "⑤ id stable et traçable").toBe("material:aus:b1");
    expect(k[0].abgeleitet, "⑥ dérivé, jamais recopié").toBe(true);
  });

  it("ce qui REVIENT ne coûte rien — le matériel se réutilise", () => {
    const material = { inventar, bewegungen: [
      bew({ id: "b1", artikelId: "a-gitter", typ: "ausgabe", menge: 20, baustelle: "Speyer Bf" }),
      bew({ id: "b2", artikelId: "a-gitter", typ: "rueckgabe", menge: 20, baustelle: "Speyer Bf" }),
    ] };
    expect(kostenAusMaterial(material), "tout rendu = zéro coût").toHaveLength(0);
  });

  it("un retour PARTIEL ne fait payer que ce qui manque", () => {
    const material = { inventar, bewegungen: [
      bew({ id: "b1", artikelId: "a-gitter", typ: "ausgabe", menge: 20, baustelle: "Speyer Bf" }),
      bew({ id: "b2", artikelId: "a-gitter", typ: "rueckgabe", menge: 15, baustelle: "Speyer Bf" }),
    ] };
    const k = kostenAusMaterial(material);
    expect(k[0].betrag, "5 barrières perdues × 22 € = 110 €").toBe(110);
  });

  it("un retour sur UN chantier n'efface pas la sortie d'un AUTRE", () => {
    // Le piège : apparier les retours sans regarder le chantier ferait
    // disparaître la consommation du voisin.
    const material = { inventar, bewegungen: [
      bew({ id: "b1", artikelId: "a-gitter", typ: "ausgabe", menge: 10, baustelle: "Speyer Bf" }),
      bew({ id: "b2", artikelId: "a-gitter", typ: "ausgabe", menge: 10, baustelle: "Homburg" }),
      bew({ id: "b3", artikelId: "a-gitter", typ: "rueckgabe", menge: 10, baustelle: "Homburg" }),
    ] };
    const k = kostenAusMaterial(material);
    expect(k, "une seule position reste").toHaveLength(1);
    expect(k[0].baustelle, "celle de Speyer").toBe("Speyer Bf");
    expect(k[0].betrag).toBe(220);
  });

  it("le matériel rendu CASSÉ est une valeur détruite, même s'il revient", () => {
    const material = { inventar, bewegungen: [
      bew({ id: "b1", artikelId: "a-atws", typ: "ausgabe", menge: 1, baustelle: "Speyer Bf" }),
      bew({ id: "b2", artikelId: "a-atws", typ: "rueckgabe", menge: 1, baustelle: "Speyer Bf", zustand: "defekt" }),
    ] };
    const k = kostenAusMaterial(material);
    expect(k, "la casse compte").toHaveLength(1);
    expect(k[0].betrag, "3 200 € partis en fumée").toBe(3200);
    expect(k[0].bezeichnung).toMatch(/defekt/i);
  });

  it("une Rückgabe REFUSÉE devient une perte du chantier", () => {
    const material = { inventar, bewegungen: [],
      rueckgaben: [{ id: "r1", artikelId: "a-atws", menge: 1, baustelle: "Homburg",
        status: "abgelehnt", entschiedenAm: "2026-07-22T10:00:00.000Z" }] };
    const k = kostenAusMaterial(material);
    expect(k).toHaveLength(1);
    expect(k[0].betrag).toBe(3200);
    expect(k[0].baustelle).toBe("Homburg");
  });

  it("un article SANS prix ne produit aucun chiffre inventé", () => {
    const material = { inventar, bewegungen: [
      bew({ id: "b1", artikelId: "a-ohne", typ: "ausgabe", menge: 50, baustelle: "Speyer Bf" }),
    ] };
    expect(kostenAusMaterial(material), "mieux vaut zéro qu'un faux chiffre").toHaveLength(0);
  });

  it("la valeur du dépôt est un CAPITAL, jamais un coût de chantier", () => {
    const material = { inventar, bewegungen: [] };
    expect(lagerwert(material), "4×3200 + 60×22 = 14 120 €").toBe(14120);
    expect(kostenAusMaterial(material), "…et rien n'est imputé à un chantier").toHaveLength(0);
  });

  it("aucune donnée : aucune position, aucune exception", () => {
    expect(kostenAusMaterial({})).toEqual([]);
    expect(kostenAusMaterial()).toEqual([]);
    expect(lagerwert({})).toBe(0);
  });
});

describe("CARBURANT — l'argent vraiment versé, pas l'estimation", () => {
  const fuelreq = {
    anfragen: [
      { id: "a1", name: "Anna", status: "abgeschlossen", betragFreigegeben: 50,
        createdAt: "2026-07-20T06:00:00.000Z", schichtInfo: { baustelle: "Speyer Bf" } },
      { id: "a2", name: "Bernd", status: "angenommen", betragFreigegeben: 30,
        createdAt: "2026-07-21T06:00:00.000Z", besonderheit: true, besonderheitGrund: "Werkstattfahrt" },
      { id: "a3", name: "Carla", status: "eingereicht", betragGeschaetzt: 40,
        createdAt: "2026-07-21T06:00:00.000Z", schichtInfo: { baustelle: "Homburg" } },
    ],
  };

  it("une demande acceptée devient un coût du chantier", () => {
    const k = kostenAusKraftstoff(fuelreq);
    const a1 = k.find((x) => x.quelleId === "a1");
    expect(a1, "① la demande d'Anna remonte").toBeTruthy();
    expect(a1.betrag, "② 50 € versés").toBe(50);
    expect(a1.baustelle, "③ sur son chantier").toBe("Speyer Bf");
  });

  it("une Besondere Fahrt reste pauschale — elle sert la maison, pas un chantier", () => {
    const k = kostenAusKraftstoff(fuelreq);
    const a2 = k.find((x) => x.quelleId === "a2");
    expect(a2.baustelle, "aucun chantier visé (Wortlaut §64)").toBeNull();
    expect(wirkungFuer(a2), "…donc elle se pauschalise").not.toBe("direkt");
  });

  it("une demande PAS ENCORE acceptée ne coûte rien", () => {
    const k = kostenAusKraftstoff(fuelreq);
    expect(k.find((x) => x.quelleId === "a3"), "un souhait n'est pas une dépense").toBeFalsy();
  });

  it("un Tankbeleg attribué à un Kasten désigne le chantier — et il prime", () => {
    const mit = {
      ...fuelreq,
      transaktionen: [{ id: "t1", anfrageId: "a1", betrag: 50 }],
      belege: [{ id: "bl1", transaktionId: "t1", belegBetrag: 48 }],
    };
    const k = kostenAusKraftstoff(mit, {
      tankbelegZuordnung: { bl1: { baustelleKey: "20.07-26.07|2", baustelle: "Landau" } },
    });
    expect(k.find((x) => x.quelleId === "a1").baustelle,
      "l'attribution du justificatif est le lien le plus fort").toBe("Landau");
  });

  it("les chantiers à carburant RÉEL sont signalés — pour faire taire l'estimation", () => {
    // C'est le garde-fou anti-double-compte : sans lui, l'essence d'un chantier
    // serait comptée une fois pour de vrai et une fois estimée.
    const k = kostenAusKraftstoff(fuelreq);
    const echte = baustellenMitEchtemKraftstoff(k);
    expect(echte.has("Speyer Bf"), "Speyer a du réel").toBe(true);
    expect(echte.has("Homburg"), "Homburg n'a qu'une demande en attente").toBe(false);
    expect(echte.size, "et la Besondere Fahrt ne désigne aucun chantier").toBe(1);
  });
});

describe("FORMATIONS et PANNES — les deux domaines muets", () => {
  it("une Schulung payée remonte, au nom de qui l'a suivie", () => {
    const k = kostenAusSchulungen(
      { schulungen: [
        { id: "s1", thema: "SiPo-Auffrischung", kosten: 320, datum: "2026-06-10", mitarbeiterId: "ma-anna" },
        { id: "s2", thema: "Erste Hilfe", kosten: 0, datum: "2026-06-11" },
      ] },
      { mitarbeiter: [{ id: "ma-anna", name: "Anna Muster" }] });
    expect(k, "① seule celle qui coûte quelque chose").toHaveLength(1);
    expect(k[0].betrag).toBe(320);
    expect(k[0].bezeichnung, "② on lit qui l'a suivie").toContain("Anna Muster");
    expect(k[0].kategorie, "③ catégorie ausbildung").toBe("ausbildung");
    expect(k[0].baustelle, "④ une formation profite aux chantiers SUIVANTS : pauschale").toBeNull();
  });

  it("une panne chiffrée remonte, avec sa plaque", () => {
    const k = kostenAusEreignissen({
      fahrzeuge: [{ id: "f1", kennzeichen: "KL-JS 100", name: "Sprinter" }],
      ereignisse: [
        { id: "e1", fahrzeugId: "f1", typ: "panne", kosten: 2450, datum: "2026-07-12", beschreibung: "Getriebe" },
        { id: "e2", fahrzeugId: "f1", typ: "wartung", kosten: 0, datum: "2026-07-13" },
      ],
    });
    expect(k, "① seule celle qui coûte").toHaveLength(1);
    expect(k[0].betrag).toBe(2450);
    expect(k[0].bezeichnung, "② la plaque est lisible").toContain("KL-JS 100");
    expect(k[0].baustelle, "③ un véhicule roule pour tous : pauschale").toBeNull();
  });
});

describe("LE GARDE-FOU : aucun euro compté deux fois", () => {
  const quellen = {
    material: { inventar, bewegungen: [
      bew({ id: "b1", artikelId: "a-gitter", typ: "ausgabe", menge: 20, baustelle: "Speyer Bf" }),
    ] },
    fuelreq: { anfragen: [{ id: "a1", name: "Anna", status: "abgeschlossen", betragFreigegeben: 50,
      createdAt: "2026-07-20T06:00:00.000Z", schichtInfo: { baustelle: "Speyer Bf" } }] },
    verwaltung: { schulungen: [{ id: "s1", thema: "SiPo", kosten: 320, datum: "2026-06-10" }] },
    fuhrpark: { fahrzeuge: [{ id: "f1", kennzeichen: "KL-JS 100" }],
      ereignisse: [{ id: "e1", fahrzeugId: "f1", typ: "panne", kosten: 2450, datum: "2026-07-12" }] },
  };

  it("chaque identifiant n'apparaît qu'une seule fois", () => {
    const k = abgeleiteteKosten(quellen);
    const ids = k.map((x) => x.id);
    expect(new Set(ids).size, "aucun doublon d'id").toBe(ids.length);
  });

  it("les identifiants sont PRÉFIXÉS par domaine — impossible de collider", () => {
    // Deux domaines qui génèrent le même uuid produiraient sinon la même
    // position, et l'un écraserait l'autre en silence.
    const k = abgeleiteteKosten(quellen);
    for (const p of k)
      expect(p.id, `${p.id} est préfixé`).toMatch(/^(material|kraftstoff|schulung|ereignis):/);
  });

  it("appeler deux fois donne exactement le même résultat", () => {
    // Des positions dérivées se recalculent à chaque lecture : si elles
    // n'étaient pas déterministes, chaque rafraîchissement changerait la marge.
    expect(JSON.stringify(abgeleiteteKosten(quellen)))
      .toBe(JSON.stringify(abgeleiteteKosten(quellen)));
  });

  it("le total collecté est exactement la somme des quatre domaines", () => {
    const k = abgeleiteteKosten(quellen);
    const total = k.reduce((s, x) => s + x.betrag, 0);
    expect(total, "440 (matériel) + 50 (carburant) + 320 (formation) + 2450 (panne)").toBe(3260);
  });

  it("le bilan par domaine dit d'où vient chaque euro", () => {
    const b = herkunftsBilanz(abgeleiteteKosten(quellen));
    const parRolle = Object.fromEntries(b.map((x) => [x.rolle, x.summe]));
    expect(parRolle.fuhrpark).toBe(2450);
    expect(parRolle.material).toBe(440);
    expect(parRolle.verwaltung).toBe(320);
    expect(parRolle.kraftstoff).toBe(50);
    expect(b[0].rolle, "trié par poids : on regarde d'abord où ça coûte").toBe("fuhrpark");
  });

  it("les positions dérivées obéissent au MODÈLE réglé, comme les autres", () => {
    // Elles ne doivent pas être un régime à part : le panneau du Wortlaut doit
    // les gouverner elles aussi.
    const k = abgeleiteteKosten(quellen);
    const panne = k.find((x) => x.quelle === "fuhrpark_ereignis");
    expect(wirkungFuer(panne), "① par défaut : pauschalisée sur tous").toBe("pauschal_tage");
    const m = kostenmodell({ kostenmodell: { steuern: "nicht_umlegen" } });
    expect(kostenVorschlag(panne, m).nichtUmlegen,
      "② réglée en Gemeinkosten, elle ne pèse plus sur aucun chantier").toBe(true);
    const mat = k.find((x) => x.quelle === "material_ausgabe");
    expect(wirkungFuer(mat), "③ le matériel nomme son chantier : direct").toBe("direkt");
  });

  it("sans aucune source, le collecteur rend une liste vide", () => {
    expect(abgeleiteteKosten({})).toEqual([]);
    expect(abgeleiteteKosten()).toEqual([]);
    expect(herkunftsBilanz([])).toEqual([]);
  });
});

describe("DANS LE MOTEUR : l'essence n'est jamais comptée deux fois", () => {
  // Le collecteur peut être juste et le résultat faux quand même : c'est
  // `rentabilitaetJeBaustelle` qui additionne. On l'éprouve donc là où le
  // chiffre se forme, pas seulement là où il naît.
  const einsatz = (id, baustelle) => ({
    id, baustelle, kunde: "DB Netz", anr: "A-4711",
    date: "2026-07-20", wirk: { zaehlt: true },
  });
  const gemeinsam = {
    einsaetze: [einsatz("e1", "Speyer Bf"), einsatz("e2", "Homburg")],
    lohnBy: { e1: 200, e2: 200 },
    // L'ESTIMATION : 30 € devinés pour chaque chantier.
    fuelBy: { e1: 30, e2: 30 },
    erloes: { e1: 1000, e2: 1000 },
    periode: "tag", ankerIso: "2026-07-20",
  };
  // Le RÉEL : 50 € vraiment versés, mais pour Speyer seulement.
  const echteKosten = [{
    id: "kraftstoff:anfrage:a1", kategorie: "kraftstoff", betrag: 50,
    datum: "2026-07-20", baustelle: "Speyer Bf", quelle: "kraftstoff_anfrage",
  }];

  it("là où le réel existe, l'estimation se tait", () => {
    const res = rentabilitaetJeBaustelle({
      ...gemeinsam,
      kostenPositionen: echteKosten,
      echterKraftstoff: baustellenMitEchtemKraftstoff(echteKosten),
    });
    const speyer = res.zeilen.find((z) => z.baustelle === "Speyer Bf");
    // 50 € réels, et PAS 50 + 30 : l'estimation a été écartée.
    expect(speyer.kraftstoff + speyer.sonstige,
      "① le carburant de Speyer vaut le réel, pas réel + estimé").toBe(50);
  });

  it("là où le réel MANQUE, l'estimation reste — mieux qu'un trou", () => {
    const res = rentabilitaetJeBaustelle({
      ...gemeinsam,
      kostenPositionen: echteKosten,
      echterKraftstoff: baustellenMitEchtemKraftstoff(echteKosten),
    });
    const homburg = res.zeilen.find((z) => z.baustelle === "Homburg");
    expect(homburg.kraftstoff,
      "② Homburg n'a pas de demande acceptée : on garde l'ordre de grandeur").toBe(30);
  });

  it("sans le garde-fou, on compterait bien 80 € au lieu de 50 — la preuve", () => {
    // Ce test existe pour montrer ce qui se passerait si quelqu'un retirait
    // `echterKraftstoff` un jour. Il documente le danger, il ne l'accepte pas.
    const ohneSchutz = rentabilitaetJeBaustelle({ ...gemeinsam, kostenPositionen: echteKosten });
    const speyer = ohneSchutz.zeilen.find((z) => z.baustelle === "Speyer Bf");
    expect(speyer.kraftstoff + speyer.sonstige,
      "30 estimés + 50 réels = 80 : exactement ce qu'il ne faut pas").toBe(80);
  });
});

// ============================================================
//  UNTERKUNFT — Wortlaut 45 : « les kosten dus aux unterkunft doivent
//  remonter également dans les kosten au niveau des statistiques »
// ============================================================
describe("kostenAusUnterkunft — le loyer de chaque mois de vie", () => {
  const HAUS = { id: "u1", name: "WG Speyer", baustelle: "Speyer Bf",
    kostenMonat: 1200, vertragsBeginn: "2026-06-01", belegungen: [], zahlungen: [] };

  it("une position PAR MOIS, id stable, rattachée au chantier du logement", () => {
    const k = kostenAusUnterkunft({ unterkuenfte: [HAUS] }, { bisMonat: "2026-08" });
    expect(k.map((x) => x.id)).toEqual(
      ["unterkunft:u1:2026-06", "unterkunft:u1:2026-07", "unterkunft:u1:2026-08"]);
    expect(k[0].betrag).toBe(1200);
    expect(k[0].kategorie).toBe("unterkunft");
    // 04.11.2026 · AUD-D17-009 : sans occupant connu, la maison est Leerstand
    // (même règle que l'Übersicht) ; le chantier du logement reste nommé.
    expect(k[0].baustelle, "Leerstand : aucun chantier").toBe(null);
    expect(k[0].heimatBaustelle).toBe("Speyer Bf");
    expect(k[0].abgeleitet, "dérivée, jamais recopiée").toBe(true);
  });

  it("sans loyer réglé : rien — zéro chiffre inventé ; sans bisMonat : rien non plus", () => {
    expect(kostenAusUnterkunft({ unterkuenfte: [{ ...HAUS, kostenMonat: 0 }] }, { bisMonat: "2026-08" })).toEqual([]);
    expect(kostenAusUnterkunft({ unterkuenfte: [HAUS] }, {})).toEqual([]);
  });

  it("le terme du contrat arrête la facture ; le collecteur global l'embarque", () => {
    const k = kostenAusUnterkunft({ unterkuenfte: [{ ...HAUS, vertragsEnde: "2026-07-15" }] }, { bisMonat: "2026-12" });
    expect(k.map((x) => x.id.slice(-7))).toEqual(["2026-06", "2026-07"]);
    const alle = abgeleiteteKosten({ unterkunft: { unterkuenfte: [HAUS] }, bisMonat: "2026-06" });
    expect(alle.some((x) => x.id === "unterkunft:u1:2026-06"), "présent dans alleKosten").toBe(true);
  });
});
