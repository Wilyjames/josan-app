// ============================================================
//  F1 · UPDATE 12 — LA RECETTE DU CONCEPT, LES QUATRE CAS.
//  30.09.2026 · Wortlaut 219, clause 232 (la porte), clause 254 (le SOLL de
//  la Checkliste), clause 220 (les Box de l'ATWS).
//
//  LA RECETTE, MOT POUR MOT. « 8 Sh2 planifiés, 8 sortis, 6 utilisés, 2
//  retournés, même bilan dans Material, QR, checkliste et LN avec provenance ;
//  deux scans du même événement ne doublent pas ; 130m ATWS / 4TD sur trois
//  jours rapprochés sans cumul ; annulation révoque la réservation selon
//  règles sans effacer un mouvement constaté. »
//
//  CE QUE CE BANC MESURE, ET CE QU'IL NE MESURE PAS. Il mesure la logique
//  PURE (`modules/material/bewegung.js`) : les sept états, le mouvement
//  `verbrauch`, la déduplication, le rapprochement des répétitions et le bilan
//  par Schicht. Les mondes sont INVENTÉS — trois articles, une Baustelle
//  « Musterstrecke », deux personnes nommées par leur rôle. Aucune donnée
//  personnelle, aucune Baustelle réelle.
//
//  L'étage CHAÎNE (la porte, la Checkliste, la remarque du Nachweis) vit dans
//  `f1-die-kette-vom-scan-bis-zum-nachweis.test.js`.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  ZUSTAND, ZUSTAENDE, ZUSTAND_WORT, ZUSTAND_AUS_TYP, zustandAusLage,
  TYP, bewegungLesen, bewegungenLesen, bewegungenEntdoppeln, ereignisSchluessel,
  planBedarf, REGEL, REGEL_QUELLE, schichtBilanz, dominanterZustand,
  istWert, istJeArtikel, istFuer, IST_OHNE_VERBRAUCH,
  verbrauchAlsGemeldet, stornoWirkung, verbrauchFehler, stornoGrundFehler, gehoertZu,
  VERBRAUCH_OHNE_MENGE, VERBRAUCH_OHNE_SCHICHT, VERBRAUCH_UEBER_AUSGABE,
  STORNO_OHNE_GRUND, mengeZahl,
} from "../bewegung.js";

// ------------------------------------------------------------
//  LE MONDE INVENTÉ. Une Schicht, trois articles, rien de réel.
// ------------------------------------------------------------
const SCHICHT = { sid: "sh-muster-1", baustelle: "Musterstrecke Nord", tag: "2026-10-05" };
const AUTRE = { sid: "sh-muster-2", baustelle: "Musterstrecke Süd", tag: "2026-10-05" };

const planZeile = (o) => ({ name: "Sh2-Scheiben", artikelId: "std-sh2", menge: "8",
  einheit: "Stk", d: 0, ...o });

const bew = (o) => ({ id: o.id || "b-" + Math.random().toString(36).slice(2, 8),
  artikelId: "std-sh2", name: "Sh2-Scheiben", einheit: "Stk",
  schicht: SCHICHT, akteur: "Lagerist", quelle: "scan",
  ts: "2026-10-05T05:00:00.000Z", ...o });

// ============================================================
//  ① HUIT PLANIFIÉS, HUIT SORTIS, SIX UTILISÉS, DEUX RETOURNÉS.
// ============================================================
describe("F1 ① — les huit Sh2 : le plan, le geste, et le même bilan partout", () => {
  const bedarf = planBedarf([planZeile({})]);
  const bewegungen = bewegungenLesen([
    bew({ id: "b1", typ: "ausgabe", menge: 8, ts: "2026-10-05T04:00:00.000Z" }),
    bew({ id: "b2", typ: "ankunft", menge: 8, ts: "2026-10-05T06:00:00.000Z", akteur: "Sakra" }),
    bew({ id: "b3", typ: "verbrauch", menge: 6, ts: "2026-10-05T14:00:00.000Z",
      akteur: "Sakra", fotoId: "foto-1", fotoName: "verbrauch.jpg" }),
    bew({ id: "b4", typ: "rueckgabe", menge: 2, ts: "2026-10-05T18:00:00.000Z", akteur: "Lagerist" }),
  ]).bewegungen;
  // 01.10.2026 · DÉCISION 38 — la recette pose six Sh2 « utilisés » et rien
  // dehors : elle suppose un CONSOMMABLE. La règle est désormais une colonne
  // du catalogue, article par article ; la fiche le dit donc ici.
  const inventar = [{ id: "std-sh2", name: "Sh2-Scheiben", verbrauchsart: "verbrauchbar" }];
  const bilanz = schichtBilanz({ bedarf, bewegungen, schicht: SCHICHT, inventar });
  const z = bilanz.zeilen[0];

  it("les cinq nombres du geste sont SÉPARÉS — sorti n'est jamais utilisé", () => {
    expect(z.ausgegeben).toBe(8);
    expect(z.angekommen).toBe(8);
    expect(z.benutzt).toBe(6);
    expect(z.zurueck).toBe(2);
    expect(z.verloren).toBe(0);
    // La faute que l'update 12 interdit, mesurée : le type `ausgabe` ne produit
    // PAS l'état `benutzt`.
    expect(ZUSTAND_AUS_TYP[TYP.AUSGABE]).toBe(ZUSTAND.AUSGEGEBEN);
    expect(ZUSTAND_AUS_TYP[TYP.AUSGABE]).not.toBe(ZUSTAND.BENUTZT);
  });

  it("la demande vaut huit, et elle vient du plan (provenance)", () => {
    expect(z.geplant).toBe(8);
    expect(z.reserviert).toBe(8);
    expect(z.einheit).toBe("Stk");
    const p = z.herkunft.find((h) => h.feld === "bedarf");
    expect(p.quelle).toBe("plan");
    expect(p.text).toMatch(/Wochenplan/);
  });

  it("rien ne reste dehors : 8 sortis − 6 utilisés − 2 rendus = 0", () => {
    expect(z.offen).toBe(0);
    expect(z.verbrauchsart).toBe("verbrauchbar");
    expect(z.verbrauchSoldiert).toBe(true);
  });

  it("décision 38 : la MÊME Schicht sans la colonne compte les six comme dehors (défaut durable)", () => {
    const ohne = schichtBilanz({ bedarf, bewegungen, schicht: SCHICHT }).zeilen[0];
    expect(ohne.offen).toBe(6);
    expect(ohne.verbrauchsart).toBeNull();
    expect(ohne.verbrauchSoldiert).toBe(false);
    expect(ohne.verbrauchsartSatz).toMatch(/nicht angegeben/);
    // Le fait confirmé, lui, ne bouge pas : seul ce qui est DEHORS dépend de la règle.
    expect(ohne.bestaetigterVerbrauch).toBe(6);
  });

  it("le fait CONFIRMÉ vaut six, et il porte sa preuve", () => {
    expect(z.bestaetigterVerbrauch).toBe(6);
    expect(z.verbrauchBelege).toEqual([{ id: "foto-1", name: "verbrauch.jpg", art: null }]);
  });

  it("le même bilan sert l'IST de la Checkliste et la remarque du Nachweis", () => {
    // Checkliste : la cellule IST.
    expect(istWert(z)).toMatchObject({ wert: "6 Stk", bestaetigt: true, grund: null });
    // Leistungsnachweis : la table `gemeldet` que `bemerkungBefund` attend.
    const { gemeldet, ohneZuordnung } = verbrauchAlsGemeldet(bilanz,
      { zuordnung: { "a:std-sh2": "sh2" } });
    expect(gemeldet).toEqual([{ artikel: "sh2", menge: 6 }]);
    expect(ohneZuordnung).toEqual([]);
  });

  it("chaque nombre dit QUI, QUAND et PAR QUEL CANAL", () => {
    const v = z.herkunft.find((h) => h.feld === ZUSTAND.BENUTZT);
    expect(v).toMatchObject({ quelle: "scan", wer: "Sakra", wann: "2026-10-05T14:00:00.000Z" });
    expect(v.beleg).toMatchObject({ id: "foto-1" });
  });

  it("l'état qui résume la ligne est « benutzt », pas « ausgegeben »", () => {
    expect(z.zustand).toBe(ZUSTAND.BENUTZT);
  });
});

// ============================================================
//  ② SANS CONSOMMATION CONFIRMÉE : « inconnu / à confirmer », AVEC SON MOTIF.
// ============================================================
describe("F1 ② — une sortie de stock n'est pas une consommation", () => {
  const bedarf = planBedarf([planZeile({})]);
  const bewegungen = bewegungenLesen([
    bew({ id: "b1", typ: "ausgabe", menge: 8 }),
    bew({ id: "b2", typ: "ankunft", menge: 8 }),
  ]).bewegungen;
  const bilanz = schichtBilanz({ bedarf, bewegungen, schicht: SCHICHT });
  const z = bilanz.zeilen[0];

  it("le fait confirmé reste `null` — jamais huit, jamais zéro", () => {
    expect(z.ausgegeben).toBe(8);
    expect(z.bestaetigterVerbrauch).toBeNull();
    expect(z.bestaetigterVerbrauch).not.toBe(0);
  });

  it("l'IST dit pourquoi il est vide", () => {
    const w = istWert(z);
    expect(w.wert).toBeNull();
    expect(w.bestaetigt).toBe(false);
    expect(w.grund).toBe(IST_OHNE_VERBRAUCH);
    expect(w.grund).toMatch(/Lagerausgabe ist kein Verbrauch/);
  });

  it("huit pièces restent dehors sans réponse", () => {
    expect(z.offen).toBe(8);
  });

  it("la remarque du Nachweis n'écrit RIEN — un chiffre non constaté ne part pas au client", () => {
    const { gemeldet } = verbrauchAlsGemeldet(bilanz, { zuordnung: { "a:std-sh2": "sh2" } });
    expect(gemeldet).toEqual([]);
  });

  it("une ligne sans mouvement du tout n'a pas d'« offen » : rien dehors ≠ zéro en suspens", () => {
    const leer = schichtBilanz({ bedarf, bewegungen: [], schicht: SCHICHT });
    expect(leer.zeilen[0].offen).toBeNull();
    expect(leer.zeilen[0].zustand).toBe(ZUSTAND.RESERVIERT);
  });
});

// ============================================================
//  ③ DEUX SCANS DU MÊME ÉVÉNEMENT NE DOUBLENT PAS — ET LA FUSION SE VOIT.
// ============================================================
describe("F1 ③ — deux scans, un événement", () => {
  it("le même `ereignisId` deux fois ne compte qu'une fois", () => {
    const bewegungen = bewegungenLesen([
      bew({ id: "b1", typ: "verbrauch", menge: 6, ereignisId: "ev-77",
        ts: "2026-10-05T14:00:00.000Z" }),
      bew({ id: "b2", typ: "verbrauch", menge: 6, ereignisId: "ev-77",
        ts: "2026-10-05T14:03:00.000Z", akteur: "Sakra 2" }),
    ]).bewegungen;
    const bilanz = schichtBilanz({ bedarf: [], bewegungen, schicht: SCHICHT });
    expect(bilanz.zeilen[0].benutzt).toBe(6);
    expect(bilanz.zeilen[0].ereignisse).toBe(1);
    expect(bilanz.zeilen[0].scans).toBe(2);
    expect(bilanz.zusammengefasst).toHaveLength(1);
    expect(bilanz.zusammengefasst[0]).toMatchObject({ behalten: "b1", verschmolzen: "b2" });
  });

  it("sans identifiant d'événement, l'empreinte suffit — trois minutes plus tard aussi", () => {
    // La garde du repository ne voit que dix secondes ; celle-ci voit le geste.
    const bewegungen = bewegungenLesen([
      bew({ id: "b1", typ: "verbrauch", menge: 6, ts: "2026-10-05T14:00:00.000Z" }),
      bew({ id: "b2", typ: "verbrauch", menge: 6, ts: "2026-10-05T14:03:00.000Z" }),
    ]).bewegungen;
    const { bewegungen: eind } = bewegungenEntdoppeln(bewegungen);
    expect(eind).toHaveLength(1);
    expect(eind[0].scans).toBe(2);
  });

  it("un second geste RÉELLEMENT distinct se nomme, et il compte", () => {
    const bewegungen = bewegungenLesen([
      bew({ id: "b1", typ: "verbrauch", menge: 6, ereignisId: "ev-1" }),
      bew({ id: "b2", typ: "verbrauch", menge: 6, ereignisId: "ev-2" }),
    ]).bewegungen;
    const bilanz = schichtBilanz({ bedarf: [], bewegungen, schicht: SCHICHT });
    expect(bilanz.zeilen[0].benutzt).toBe(12);
    expect(bilanz.zusammengefasst).toEqual([]);
  });

  it("deux Schichten différentes ne se fusionnent jamais", () => {
    const bewegungen = bewegungenLesen([
      bew({ id: "b1", typ: "verbrauch", menge: 6 }),
      bew({ id: "b2", typ: "verbrauch", menge: 6, schicht: AUTRE }),
    ]).bewegungen;
    const { bewegungen: eind } = bewegungenEntdoppeln(bewegungen);
    expect(eind).toHaveLength(2);
    // Et le bilan d'une Schicht ne lit QUE la sienne.
    const bilanz = schichtBilanz({ bedarf: [], bewegungen, schicht: SCHICHT });
    expect(bilanz.zeilen[0].benutzt).toBe(6);
  });

  it("la photo du second scan complète le premier quand il n'en avait pas", () => {
    const bewegungen = bewegungenLesen([
      bew({ id: "b1", typ: "verbrauch", menge: 6, ereignisId: "ev-9" }),
      bew({ id: "b2", typ: "verbrauch", menge: 6, ereignisId: "ev-9",
        fotoId: "foto-2", fotoName: "beleg.jpg" }),
    ]).bewegungen;
    const { bewegungen: eind } = bewegungenEntdoppeln(bewegungen);
    expect(eind[0].beleg).toMatchObject({ id: "foto-2" });
  });

  it("l'empreinte d'un mouvement sans Schicht ni identifiant ne fusionne rien", () => {
    const b = bewegungLesen({ typ: "verbrauch", name: "Sh2", menge: 6 });
    expect(ereignisSchluessel(b)).toBeTruthy();
    const { bewegungen: eind } = bewegungenEntdoppeln([b, { ...b }]);
    expect(eind).toHaveLength(2);
  });
});

// ============================================================
//  ④ « 130m ATWS / 4TD » SUR TROIS JOURS — SANS CUMUL.
// ============================================================
describe("F1 ④ — les répétitions du classeur ne valent pas sept sorties", () => {
  const atwsJour = (d) => ({ name: "ATWS Zollner", artikelId: "std-atws-zollner",
    menge: "130", einheit: "m", boxen: 4, d });
  const tdJour = (d) => ({ name: "ATWS Zollner TD", artikelId: "std-atws-zollner-td",
    menge: "4", einheit: "Stk", d });

  const bedarf = planBedarf([atwsJour(0), atwsJour(1), atwsJour(2),
    tdJour(0), tdJour(1), tdJour(2)]);
  const atws = bedarf.find((b) => b.artikelId === "std-atws-zollner");
  const td = bedarf.find((b) => b.artikelId === "std-atws-zollner-td");

  it("trois lignes « 130 m » font 130 m, pas 390", () => {
    expect(atws.menge).toBe(130);
    expect(atws.einheit).toBe("m");
    expect(atws.wiederholungen).toBe(3);
    expect(atws.tage).toEqual([0, 1, 2]);
  });

  it("quatre Box restent quatre Box (clause 220), et le TD est un article à part", () => {
    expect(atws.boxen).toBe(4);
    expect(td.menge).toBe(4);
    expect(td.einheit).toBe("Stk");
    expect(td.wiederholungen).toBe(3);
  });

  it("la règle retenue est NOMMÉE : Vorhaltung, tirée du concept, pas d'une saisie", () => {
    expect(atws.regel).toBe(REGEL.VORHALTUNG);
    expect(atws.regelQuelle).toBe(REGEL_QUELLE.KONZEPT);
    expect(atws.herkunft.text).toMatch(/Wiederholung ist keine Ausgabe/);
  });

  it("quand la Dispo DIT « täglich », la somme reprend ses droits — et elle le dit", () => {
    const b = planBedarf([atwsJour(0), atwsJour(1), atwsJour(2)],
      { regelJeArtikel: { "std-atws-zollner": "taeglich" } })[0];
    expect(b.menge).toBe(390);
    expect(b.regel).toBe(REGEL.TAEGLICH);
    expect(b.regelQuelle).toBe(REGEL_QUELLE.GESETZT);
  });

  it("les Box ne se posent pas sur un article qui n'est pas un ATWS", () => {
    const b = planBedarf([{ name: "Erdungsgarnitur", artikelId: "std-erdungsgarnitur",
      menge: "2", einheit: "Stk", boxen: 4, d: 0 }])[0];
    expect(b.boxen).toBeUndefined();
    expect("boxen" in b).toBe(false);
  });

  it("des mètres et des pièces ne s'additionnent jamais", () => {
    const b = planBedarf([
      { name: "Feste Absperrung", menge: "300", einheit: "m", d: 0 },
      { name: "Feste Absperrung", menge: "2", einheit: "Stk", d: 0 },
    ])[0];
    expect(b.menge).toBeNull();
    expect(b.einheitKonflikt).toBe(true);
    expect(b.proEinheit).toEqual([
      { einheit: "m", menge: 300, tage: [0] },
      { einheit: "Stk", menge: 2, tage: [0] },
    ]);
  });

  it("un jour storniert ne demande rien, et sa ligne reste lisible", () => {
    const b = planBedarf([atwsJour(0), { ...atwsJour(1), ohneAusgang: true, dayStatus: "Storniert" }])[0];
    expect(b.menge).toBe(130);
    expect(b.tage).toEqual([0]);
    expect(b.widerrufen).toEqual([{ tag: 1, grund: "Storniert" }]);
  });
});

// ============================================================
//  ⑤ L'ANNULATION RÉVOQUE LA RÉSERVATION, ELLE N'EFFACE PAS UN CONSTAT.
// ============================================================
describe("F1 ⑤ — l'annulation", () => {
  const bedarf = planBedarf([planZeile({})]);
  const bewegungen = bewegungenLesen([
    bew({ id: "b1", typ: "ausgabe", menge: 8 }),
    bew({ id: "b3", typ: "verbrauch", menge: 6 }),
  ]).bewegungen;

  it("la Schicht annulée : la demande tombe, les mouvements restent", () => {
    const bilanz = schichtBilanz({ bedarf, bewegungen, schicht: SCHICHT, storniert: true });
    const z = bilanz.zeilen[0];
    expect(z.geplant).toBeNull();
    expect(z.reserviert).toBeNull();
    expect(z.widerrufen).toMatchObject({ menge: 8, einheit: "Stk", grund: "Schicht storniert" });
    expect(z.ausgegeben).toBe(8);
    expect(z.benutzt).toBe(6);
    expect(z.bestaetigterVerbrauch).toBe(6);
  });

  it("le bouton peut le dire AVANT : ce qui tombe, ce qui reste", () => {
    const bilanz = schichtBilanz({ bedarf, bewegungen, schicht: SCHICHT });
    const w = stornoWirkung(bilanz);
    expect(w.widerrufen).toEqual([{ schluessel: "a:std-sh2", name: "Sh2-Scheiben",
      menge: 8, einheit: "Stk" }]);
    expect(w.bleibt[0].fest).toEqual([
      { zustand: "ausgegeben", menge: 8 }, { zustand: "benutzt", menge: 6 },
    ]);
  });

  it("un mouvement storniert ne compte plus, mais il se voit encore", () => {
    const mit = bewegungenLesen([
      bew({ id: "b1", typ: "ausgabe", menge: 8 }),
      bew({ id: "b3", typ: "verbrauch", menge: 6, storniert: true }),
    ]).bewegungen;
    const bilanz = schichtBilanz({ bedarf, bewegungen: mit, schicht: SCHICHT });
    const z = bilanz.zeilen[0];
    expect(z.benutzt).toBe(0);
    expect(z.bestaetigterVerbrauch).toBeNull();
    expect(z.ereignisse).toBe(2);
    expect(z.herkunft.some((h) => h.quelle === "storno")).toBe(true);
  });

  it("une reprise sans motif se refuse, et elle dit pourquoi", () => {
    expect(stornoGrundFehler({ grund: "" })).toBe(STORNO_OHNE_GRUND);
    expect(stornoGrundFehler({ grund: "Doppelt erfasst" })).toBeNull();
  });
});

// ============================================================
//  ⑥ LES REFUS — LE MÊME JUGE POUR L'ÉCRAN ET POUR LA PORTE.
// ============================================================
describe("F1 ⑥ — tout refus dit pourquoi", () => {
  const gut = { artikelId: "std-sh2", menge: 6, schicht: SCHICHT, akteur: "Sakra" };

  it("une quantité vide n'est pas un zéro", () => {
    expect(verbrauchFehler({ ...gut, menge: "" })).toBe(VERBRAUCH_OHNE_MENGE);
    expect(mengeZahl("")).toBeNull();
    expect(mengeZahl(0)).toBe(0);
  });

  it("un verbrauch sans Schicht ne se range nulle part", () => {
    expect(verbrauchFehler({ ...gut, schicht: null })).toBe(VERBRAUCH_OHNE_SCHICHT);
  });

  it("plus utilisé que sorti se refuse — mais seulement si la sortie est MESURÉE", () => {
    expect(verbrauchFehler(gut, { ausgegeben: 4 })).toBe(VERBRAUCH_UEBER_AUSGABE);
    // `null` veut dire « non mesuré » : on ne refuse pas sur une absence.
    expect(verbrauchFehler(gut, { ausgegeben: null })).toBeNull();
  });

  it("une saisie complète passe", () => {
    expect(verbrauchFehler(gut, { ausgegeben: 8 })).toBeNull();
  });
});

// ============================================================
//  ⑦ LES SEPT ÉTATS, ET LA COUCHE DE LECTURE DE `bestandslage.js`.
// ============================================================
describe("F1 ⑦ — sept états, séparés, et leur correspondance", () => {
  it("les sept sont là, dans l'ordre du concept, chacun avec son mot", () => {
    expect(ZUSTAENDE).toEqual(["geplant", "reserviert", "ausgegeben", "angekommen",
      "benutzt", "zurueck", "verloren"]);
    for (const z of ZUSTAENDE) expect(ZUSTAND_WORT[z]).toBeTruthy();
  });

  it("« unterwegs » se lit « ausgegeben » et surtout PAS « angekommen »", () => {
    expect(zustandAusLage("unterwegs")).toBe(ZUSTAND.AUSGEGEBEN);
    expect(zustandAusLage("geliefert")).toBe(ZUSTAND.ANGEKOMMEN);
    expect(zustandAusLage("benutzt")).toBe(ZUSTAND.BENUTZT);
  });

  it("« verfuegbar » ne dit rien d'une Schicht : `null`, pas « geplant »", () => {
    expect(zustandAusLage("verfuegbar")).toBeNull();
    expect(zustandAusLage("mot-inconnu")).toBeNull();
  });

  it("l'état dominant ne ment pas : rendu ≠ utilisé, perdu l'emporte", () => {
    expect(dominanterZustand({ ausgegeben: 8, benutzt: 0, zurueck: 8, verloren: 0, angekommen: 0 }))
      .toBe(ZUSTAND.ZURUECK);
    expect(dominanterZustand({ ausgegeben: 8, benutzt: 6, zurueck: 2, verloren: 0, angekommen: 0 }))
      .toBe(ZUSTAND.BENUTZT);
    expect(dominanterZustand({ ausgegeben: 8, benutzt: 6, zurueck: 0, verloren: 2, angekommen: 0 }))
      .toBe(ZUSTAND.VERLOREN);
    expect(dominanterZustand(LEER, null, true)).toBeNull();
  });

  it("une unité QR unique vaut une pièce — parce que son numéro le dit", () => {
    const b = bewegungLesen({ typ: "ausgabe", artikelId: "std-mfw", einheitNr: 3 });
    expect(b.menge).toBe(1);
    expect(b.einheitNr).toBe(3);
    // Sans numéro d'unité et sans quantité, rien n'est inventé.
    expect(bewegungLesen({ typ: "ausgabe", artikelId: "std-mfw" }).menge).toBeNull();
  });

  it("une ligne illisible est comptée, jamais avalée", () => {
    const r = bewegungenLesen([bew({ typ: "verbrauch", menge: 1 }), { typ: "unsinn" }, null]);
    expect(r.bewegungen).toHaveLength(1);
    expect(r.verworfen).toBe(2);
  });
});

const LEER = { ausgegeben: 0, angekommen: 0, benutzt: 0, zurueck: 0, verloren: 0 };

// ============================================================
//  ⑧ L'INDEX QUE LIT LA CHECKLISTE — PAR ARTICLE, PAR NOM, ET LE VIDE MOTIVÉ.
// ============================================================
describe("F1 ⑧ — l'index de lecture de la Checkliste", () => {
  const bedarf = planBedarf([planZeile({}), { name: "Erdungsgarnitur", menge: "2",
    einheit: "Stk", d: 0 }]);
  const bewegungen = bewegungenLesen([bew({ id: "b3", typ: "verbrauch", menge: 6 })]).bewegungen;
  const index = istJeArtikel(schichtBilanz({ bedarf, bewegungen, schicht: SCHICHT }));

  it("la ligne qui a un fait confirmé le rend, par identifiant", () => {
    expect(istFuer(index, { artikelId: "std-sh2" }).wert).toBe("6 Stk");
  });

  it("la ligne sans identifiant se retrouve par son nom", () => {
    expect(istFuer(index, { name: "Erdungsgarnitur" }).grund).toBe(IST_OHNE_VERBRAUCH);
  });

  it("un article que personne ne connaît rend l'inconnu MOTIVÉ, jamais zéro", () => {
    const w = istFuer(index, { artikelId: "std-gibt-es-nicht" });
    expect(w.wert).toBeNull();
    expect(w.grund).toBe(IST_OHNE_VERBRAUCH);
  });

  it("sans index du tout, le lecteur dit la même chose — il n'invente pas", () => {
    expect(istFuer(null, { artikelId: "std-sh2" }).grund).toBe(IST_OHNE_VERBRAUCH);
  });
});

// ============================================================
//  ⑨ QUEL MOUVEMENT APPARTIENT À QUELLE SCHICHT.
//
//  Les mouvements déjà en base n'ont jamais porté de `sid` : ils portent une
//  Baustelle et un `ts`. Sans le rapprochement par la Baustelle et le jour,
//  le bilan montrerait un plan sans aucun geste — un écran vert qui ne prouve
//  rien.
// ============================================================
describe("F1 ⑨ — le rapprochement d'un mouvement et d'une Schicht", () => {
  const legacy = { id: "alt-1", typ: "ausgabe", artikelId: "std-sh2", menge: 8,
    baustelle: "Musterstrecke Nord", ts: "2026-10-05T04:00:00.000Z" };

  it("une ligne d'hier (Baustelle + heure, sans sid) entre dans le bilan", () => {
    const b = bewegungLesen(legacy);
    expect(b.schicht).toMatchObject({ baustelle: "Musterstrecke Nord", tag: "2026-10-05" });
    expect(b.schicht.tagAusZeit).toBe(true);
    expect(gehoertZu(b, SCHICHT)).toBe(true);
    const bilanz = schichtBilanz({ bedarf: [], bewegungen: [b], schicht: SCHICHT });
    expect(bilanz.zeilen[0].ausgegeben).toBe(8);
    // Et le rapprochement se DIT : le jour vient de l'heure, pas d'un champ.
    expect(bilanz.zeilen[0].herkunft[0].tagAusZeit).toBe(true);
  });

  it("le sid tranche quand les deux l'ont — deux équipes du même jour ne se mélangent pas", () => {
    const nacht = bewegungLesen({ ...legacy, schicht: { sid: "sh-muster-nacht",
      baustelle: "Musterstrecke Nord", tag: "2026-10-05" } });
    expect(gehoertZu(nacht, SCHICHT)).toBe(false);
  });

  it("un autre jour n'entre pas — et la nuit ne s'invente pas, elle se déclare", () => {
    const lendemain = bewegungLesen({ ...legacy, ts: "2026-10-06T02:00:00.000Z" });
    expect(gehoertZu(lendemain, SCHICHT)).toBe(false);
    expect(gehoertZu(lendemain, { ...SCHICHT, sid: null,
      tage: ["2026-10-05", "2026-10-06"] })).toBe(true);
  });

  it("sans Schicht demandée, aucun mouvement n'est écarté", () => {
    expect(gehoertZu(bewegungLesen(legacy), null)).toBe(true);
  });
});
