// ============================================================
//  LAUF 4 · L'INSTANTANÉ ET LE D0 DU STAGING (lot K15, Wortlaut 540).
//  « tout, deux fois, du premier au dernier jour » : avant de rejouer la
//  fenêtre, l'outil qui en photographie l'état doit lui-même être prouvé,
//  sur des données d'essai, SANS AUCUN RÉSEAU — le staging reste réservé au
//  PC de le propriétaire (concept LAUF 4 §12, décision 9 ; mémoire
//  rollen-konten-help-ecrit-la-production). Ce banc prouve : le tri stable
//  d'un instantané (deux constructions identiques rendent le même texte),
//  le refus de la production (aucune option ne la rouvre), un écart table
//  contre KV NOMMÉ (jamais masqué), et le décalage d'un jour des dates du
//  plan DÉTECTÉ (migration 20261010100000, lot K14).
// ============================================================
import { describe, it, expect } from "vitest";
import { join } from "node:path";
import {
  weltPruefen, pruefeSelect, stabil, abdruck, alsText, imDepot,
  tagZuMontag, montagZuTag, montagVon, plusTage, tageZwischen, berlinTag,
  wocheAusTabellen, tagBelegt, schichtenDerWoche, datumVersatz,
  planVergleichen, glockeVergleichen, fichenVergleichen, lohnVergleichen,
  schnappschussBauen, schnappschussVergleichen, mitBancVergleichen,
  argumente as argumenteSchnappschuss, ABFRAGEN, RACINE,
} from "../../../scripts/v10/lauf4/schnappschuss.mjs";
import {
  FENSTER, semainesDeLaFenetre, joursDeLaFenetre, schichtenFenetre,
  vorschuesseFenetre, lnFenetre, glockeFenetre, d0Bauen, lesen,
  argumente as argumenteD0, ABFRAGEN_D0,
} from "../../../scripts/v10/lauf4/d0.mjs";

// ------------------------------------------------------------
//  Un monde d'essai, à la forme exacte que les requêtes rendent : une
//  semaine avec UN JOUR DE RETARD (comme le staging mesuré le 11.10, lot
//  K14), une Schicht, une ligne, un avis de cloche, une fiche, un taux.
// ------------------------------------------------------------
const TAG = "23.11-29.11.26";               // lundi réel 2026-11-23
const MONTAG_RETARD = "2026-11-22";         // ce que la table porte (un jour avant)
const KOPF_RETARD = { monday: "2026-11-22T23:00:00.000Z" }; // idem côté « monday » du kopf
const ROH_SCHICHT = ["06:00-18:00", "", "A9001005", "", "", "", "Erfolgreich", "", "", "", "", "", "", "sid-1"];
const ROH_ZEILE = ["100 SI", "M01", "", "", "", "", "", ""];

function mondeEssai() {
  const woche = { id: "w1", tag: TAG, monday: MONTAG_RETARD, version: "3", kopf: { ...KOPF_RETARD }, struktur_hash: "h1", deleted_at: null };
  const bloecke = [{ id: "b1", woche_id: "w1", block_index: 0, kasten: { a: "", t: ["", "", "", "VT-B05", "", "", ""] }, material: [], zeilen_anzahl: 1, inhalt_hash: "x1" }];
  // wochentag 3 (jeudi) avec un jour de retard : datum = 2026-11-25 au lieu de 2026-11-26
  const schichten = [{ id: "s1", woche_id: "w1", block_id: "b1", wochentag: 3, datum: "2026-11-25", roh: ROH_SCHICHT, status: "abgeschlossen", belegt: true, source_key: `plan:${TAG}:b0:t3` }];
  const zeilen = [{ schicht_id: "s1", zeilen_index: 0, roh: ROH_ZEILE }];
  const kvWoche = {
    tag: TAG, ...KOPF_RETARD,
    blocks: [{ a: "", t: ["", "", "", "VT-B05", "", "", ""], d: [null, null, null, ROH_SCHICHT], p: [[null, null, null, ROH_ZEILE]], m: [] }],
  };
  return { woche, bloecke, schichten, zeilen, kvWoche };
}

// ============================================================
//  1. La fenêtre et le calendrier de la maison
// ============================================================
describe("LAUF 4 · K15 · la fenêtre et le calendrier", () => {
  it("① la fenêtre est le J0 (25.11) au 16.12.2026, quatre semaines, vingt-deux jours", () => {
    expect(FENSTER).toEqual({ j0: "2026-11-25", von: "2026-11-26", bis: "2026-12-16" });
    expect(semainesDeLaFenetre()).toEqual(["23.11-29.11.26", "30.11-06.12.26", "07.12-13.12.26", "14.12-20.12.26"]);
    const jours = joursDeLaFenetre();
    // PLAN_TAG (13.10) : « vingt-deux » ne se recopie plus en littéral —
    // dérivé de la fenêtre déjà affirmée ci-dessus (tageZwischen, même
    // module), jamais une seconde arithmétique à côté de la vraie.
    expect(jours).toHaveLength(tageZwischen(FENSTER.j0, FENSTER.bis) + 1);
    expect(jours[0]).toBe("2026-11-25");
    expect(jours.at(-1)).toBe("2026-12-16");
  });

  it("② tag ↔ lundi, aller-retour, y compris autour d'un changement d'année", () => {
    expect(tagZuMontag("23.11-29.11.26")).toBe("2026-11-23");
    expect(montagZuTag("2026-11-23")).toBe("23.11-29.11.26");
    expect(tagZuMontag("28.12-03.01.27")).toBe("2026-12-28");
    expect(montagZuTag("2026-12-28")).toBe("28.12-03.01.27");
    expect(montagVon("2026-11-26")).toBe("2026-11-23"); // jeudi → lundi de sa semaine
  });

  it("③ plusTage et tageZwischen s'accordent, et berlinTag lit une heure Berlin", () => {
    expect(plusTage("2026-11-23", 3)).toBe("2026-11-26");
    expect(tageZwischen("2026-11-23", "2026-11-22")).toBe(-1);
    // minuit à Berlin, le 26.11.2026 (hiver, UTC+1) = 23:00 UTC la veille
    expect(berlinTag("2026-11-25T23:30:00.000Z")).toBe("2026-11-26");
    expect(berlinTag(null)).toBeNull();
  });
});

// ============================================================
//  2. Les gardes : refus de la production, SELECT seul
// ============================================================
describe("LAUF 4 · K15 · les gardes (Wortlaut 540 : jamais la production)", () => {
  it("① refuse la production sous tous ses noms, sans aucune option pour la rouvrir", () => {
    for (const nom of ["production", "produktion", "prod", "miroir", "PRODUCTION"])
      expect(() => weltPruefen(nom, { staging: "abc", production: "xyz" })).toThrow(/production/i);
  });

  it("② refuse un monde absent, inconnu, ou un staging sans adresse", () => {
    expect(() => weltPruefen(null, {})).toThrow(/doit être nommé/);
    expect(() => weltPruefen("vt2609", { staging: "abc" })).toThrow(/inconnu/);
    expect(() => weltPruefen("staging", {})).toThrow(/adresse/);
  });

  it("③ refuse si l'adresse du staging est celle de la production (même projet)", () => {
    expect(() => weltPruefen("staging", { staging: "abc", production: "abc" })).toThrow(/production/);
  });

  it("④ accepte le staging, adresse présente et distincte de la production", () => {
    expect(weltPruefen("staging", { staging: "abc", production: "xyz" })).toBe(true);
    expect(weltPruefen("staging", { staging: "abc" })).toBe(true); // prod inconnue : pas un refus
  });

  it("⑤ --production sur la ligne de commande refuse avant toute lecture", () => {
    expect(argumenteSchnappschuss(["--production", "--tag", "2026-11-26"]).welt).toBe("production");
    expect(argumenteD0(["--production"]).welt).toBe("production");
    expect(argumenteD0(["--prod"]).welt).toBe("production");
    expect(argumenteD0([]).welt).toBe("staging"); // le défaut de d0.mjs reste staging, jamais prod
  });
});

describe("LAUF 4 · K15 · la garde SELECT (lecture seule)", () => {
  it("① accepte un SELECT ou un WITH, sans verbe d'écriture", () => {
    expect(pruefeSelect("select 1")).toBe("select 1");
    expect(pruefeSelect("with x as (select 1) select * from x")).toBeTruthy();
  });

  it("② refuse chaque verbe d'écriture, les instructions multiples, et `into`", () => {
    for (const q of [
      "insert into t values (1)", "update t set a = 1", "delete from t",
      "select * into x from t", "select 1; select 2", "drop table t",
      "select plan_woche_schreiben('x', '{}')", "select 1 for update",
      "truncate t", "select pg_sleep(1)",
    ]) expect(() => pruefeSelect(q)).toThrow(/REFUS/);
  });

  it("③ n'est pas trompée par un mot interdit dans une chaîne ou un commentaire", () => {
    expect(() => pruefeSelect("select 'insert' as mot from t")).not.toThrow();
    expect(() => pruefeSelect("select 1 -- insert into t\n from t")).not.toThrow();
  });

  it("④ chaque requête réelle (schnappschuss et D0) passe la garde", () => {
    for (const q of Object.values(ABFRAGEN)) expect(() => pruefeSelect(q)).not.toThrow();
    for (const q of Object.values(ABFRAGEN_D0)) expect(() => pruefeSelect(q)).not.toThrow();
  });

  it("⑤ refuse une adresse de script en dehors du dépôt pour --werte", () => {
    expect(imDepot(RACINE)).toBe(true);
    // Relevé de K7 : « C:/Users/… » n'est une adresse absolue que sur Windows ;
    // sur Linux (le cloud) elle se résout SOUS le dépôt, et l'épreuve passait
    // au rouge sans qu'aucun code soit en faute. Le voisin du dépôt, lui, est
    // dehors dans les deux mondes.
    expect(imDepot(`${RACINE}/../ailleurs.json`)).toBe(false);
    expect(imDepot(`${RACINE}-voisin/ailleurs.json`)).toBe(false);
    // 12.10.2026 · K2 y ajoute deux mesures, en jouant la garde au banc. Le
    // témoin positif, qu'aucune ligne ne portait : un chemin DANS le dépôt est
    // bien vu dedans, sinon la garde pourrait tout laisser passer et le banc
    // resterait vert. Et l'adresse Windows elle-même, qui est la règle que K0 a
    // posée dans la garde (schnappschuss.mjs:670) : une lettre de lecteur n'est
    // jamais dans un dépôt qui n'en a pas, et cela se mesure sur les DEUX
    // plateformes, au lieu de se raconter en commentaire.
    expect(imDepot(join(RACINE, "docs", "AUTOPILOT", "ailleurs.json"))).toBe(true);
    expect(imDepot("C:/Users/wilfr/AppData/Local/Temp/ailleurs.json")).toBe(false);
    expect(imDepot("D:\\Temp\\ailleurs.json")).toBe(false);
  });
});

// ============================================================
//  3. Le planning : la semaine des tables, comme plan_woche_lesen
// ============================================================
describe("LAUF 4 · K15 · la semaine reconstruite depuis les tables", () => {
  it("① rend exactement la forme packWeek, Kasten par Kasten, jour par jour", () => {
    const { woche, bloecke, schichten, zeilen } = mondeEssai();
    const tab = wocheAusTabellen(woche, bloecke, schichten, zeilen);
    expect(tab.blocks).toHaveLength(1);
    expect(tab.blocks[0].d).toHaveLength(4); // jusqu'au dernier jour stocké (wochentag 3)
    expect(tab.blocks[0].d[3]).toEqual(ROH_SCHICHT);
    expect(tab.blocks[0].d[0]).toBeNull();
    expect(tab.blocks[0].p[0][3]).toEqual(ROH_ZEILE);
  });

  it("② rend null sans kopf, ou une semaine supprimée", () => {
    expect(wocheAusTabellen({ id: "w", kopf: null }, [], [], [])).toBeNull();
    expect(wocheAusTabellen({ id: "w", kopf: {}, deleted_at: "2026-10-01" }, [], [], [])).toBeNull();
  });

  it("③ tagBelegt : un jour est occupé par une heure, un client, l'Auftrag, ou une personne", () => {
    expect(tagBelegt({ d: [["06:00", "", ""]] }, 0)).toBe(true);
    expect(tagBelegt({ d: [["", "Kunde", ""]] }, 0)).toBe(true);
    expect(tagBelegt({ d: [["", "", ""]], p: [[["", "M01", "x"]]] }, 0)).toBe(true);
    expect(tagBelegt({ d: [["", "", ""]], p: [[["", "", ""]]] }, 0)).toBe(false);
    expect(tagBelegt({}, 0)).toBe(false);
  });

  it("④ schichtenDerWoche date par le TAG et le wochentag, jamais par une colonne datum", () => {
    const { kvWoche } = mondeEssai();
    const s = schichtenDerWoche(TAG, kvWoche);
    expect(s).toEqual([{ datum: "2026-11-26", kasten: 0, wochentag: 3, status: "Erfolgreich", personen: 1 }]);
    // la date rendue (26.11, le vrai jeudi) diffère de schichten.datum ci-dessus (25.11, en retard)
  });
});

// ============================================================
//  4. LE DÉCALAGE D'UN JOUR : détecté, nommé, pas masqué
// ============================================================
describe("LAUF 4 · K15 · le décalage d'un jour des dates du plan (lot K14)", () => {
  it("① une semaine juste rend l'urteil « juste », versatz 0", () => {
    const woche = { id: "w", monday: "2026-11-23" };
    const schichten = [{ id: "s", woche_id: "w", wochentag: 3, datum: "2026-11-26" }];
    const v = datumVersatz(TAG, woche, schichten);
    expect(v).toEqual({ erwartet: "2026-11-23", montag_tabelle: "2026-11-23", versatz_montag: 0, schichten: { 0: 1 }, urteil: "juste" });
  });

  it("② une semaine en retard d'un jour (comme le staging mesuré le 11.10) est NOMMÉE « un_jour_de_retard »", () => {
    const { woche, schichten } = mondeEssai();
    const v = datumVersatz(TAG, woche, schichten);
    expect(v.urteil).toBe("un_jour_de_retard");
    expect(v.versatz_montag).toBe(-1);
    expect(v.montag_tabelle).toBe(MONTAG_RETARD);
    expect(v.erwartet).toBe("2026-11-23");
    expect(v.schichten).toEqual({ "-1": 1 });
  });

  it("③ un décalage de deux jours, ou un mélange, se distinguent du décalage connu", () => {
    const woche2 = { id: "w", monday: "2026-11-21" };
    expect(datumVersatz(TAG, woche2, []).urteil).toBe("autre_versatz");
    const wocheMelange = { id: "w", monday: "2026-11-22" };
    const schichtsMelange = [{ id: "s", woche_id: "w", wochentag: 0, datum: "2026-11-23" }]; // versatz 0 ici, -1 au lundi
    expect(datumVersatz(TAG, wocheMelange, schichtsMelange).urteil).toBe("melange");
  });

  it("④ une semaine sans table (vide) rend « sans_objet », jamais « juste »", () => {
    expect(datumVersatz(TAG, null, []).urteil).toBe("sans_objet");
  });

  it("⑤ le décalage se retrouve au niveau de l'instantané ET du D0, avec sa cause et le lot K14", () => {
    const { woche, bloecke, schichten, zeilen, kvWoche } = mondeEssai();
    const roh = rohDunInstantane({ woche, bloecke, schichten, zeilen, kvWoche });
    const s = schnappschussBauen(roh, { tag: "2026-11-26" });
    expect(s.tabellen.datum_versatz.urteil).toBe("un_jour_de_retard");
    expect(s.tabellen.datum_versatz.cause).toMatch(/K14/);
    expect(s.ecarts.some((e) => e.art === "date_un_jour_de_retard")).toBe(true);

    const d0 = d0Bauen(rohDuD0({ woche, bloecke, schichten, zeilen, kvWoche }));
    expect(d0.semaines[TAG].datum.urteil).toBe("un_jour_de_retard");
    expect(d0.ecarts.some((e) => e.art === "date_un_jour_de_retard")).toBe(true);
  });
});

// ============================================================
//  5. L'ÉCART TABLE CONTRE KV : nommé, jamais masqué
// ============================================================
describe("LAUF 4 · K15 · les écarts table contre KV sont nommés", () => {
  it("① deux Kästen identiques (à la règle de l'app) ne produisent aucun écart", () => {
    const { kvWoche } = mondeEssai();
    const v = planVergleichen(TAG, structuredClone(kvWoche), structuredClone(kvWoche), "tables");
    expect(v.gleich_regel_der_app).toBe(true);
    expect(v.ecarts).toEqual([]);
    expect(v.gilt).toBe("tables");
  });

  it("② un Kasten qui diffère (une personne de plus) est nommé « kasten_verschieden » avec son champ", () => {
    const { kvWoche } = mondeEssai();
    const tab = structuredClone(kvWoche);
    const kv = structuredClone(kvWoche);
    kv.blocks[0].p[0][3] = ["100 SI", "M02", "", "", "", "", "", ""]; // un autre nom au KV
    const v = planVergleichen(TAG, tab, kv, "tables");
    expect(v.gleich_regel_der_app).toBe(false);
    expect(v.ecarts).toContainEqual(expect.objectContaining({ domaene: "planung", art: "kasten_verschieden", ref: TAG, kasten: 0, felder: expect.arrayContaining(["pers[0]"]) }));
  });

  it("③ un Kasten absent d'un côté est nommé « kasten_nur_in_tabellen » ou « kasten_nur_im_kv »", () => {
    const { kvWoche } = mondeEssai();
    const avecDeux = structuredClone(kvWoche);
    avecDeux.blocks.push({ a: "", t: ["", "", "", "autre", "", "", ""], d: [], p: [], m: [] });
    const unSeul = structuredClone(kvWoche);
    const v = planVergleichen(TAG, avecDeux, unSeul, "tables");
    expect(v.ecarts).toContainEqual(expect.objectContaining({ art: "kasten_nur_in_tabellen", kasten: 1 }));
    expect(v.ecarts).toContainEqual(expect.objectContaining({ art: "anzahl_kaesten_verschieden", tabellen: 2, kv: 1 }));
  });

  it("④ une semaine au KV sans aucune table (read_from tables) est nommée, avec son motif", () => {
    const { kvWoche } = mondeEssai();
    const v = planVergleichen(TAG, null, kvWoche, "tables");
    expect(v.gilt).toBe("kv");
    expect(v.ecarts).toContainEqual(expect.objectContaining({ art: "kv_ohne_tabellen", kaesten: 1 }));
  });

  it("⑤ une semaine vide au KV sans table dit le motif « sans Schicht, pas de ligne »", () => {
    const vide = { tag: TAG, monday: "x", blocks: [] };
    const v = planVergleichen(TAG, null, vide, "tables");
    expect(v.ecarts[0].hinweis).toMatch(/sans Schicht/);
  });

  it("⑥ quand les tables font foi et divergent du KV, « kv_gewinnt_beim_lesen » dit la règle de l'app", () => {
    const { kvWoche } = mondeEssai();
    const tab = structuredClone(kvWoche);
    const kv = structuredClone(kvWoche);
    kv.blocks[0].d[3] = [...ROH_SCHICHT.slice(0, 6), "Storniert", ...ROH_SCHICHT.slice(7)];
    const v = planVergleichen(TAG, tab, kv, "tables");
    expect(v.ecarts.some((e) => e.art === "kv_gewinnt_beim_lesen")).toBe(true);
    expect(v.ecarts.find((e) => e.art === "kv_gewinnt_beim_lesen").hinweis).toMatch(/tabellenAbgleichen/);
  });

  it("⑦ en mode « kv » (lot non basculé), la source qui GILT reste le KV même si les tables existent", () => {
    const { kvWoche } = mondeEssai();
    const v = planVergleichen(TAG, structuredClone(kvWoche), structuredClone(kvWoche), "kv");
    expect(v.gilt).toBe("kv");
  });

  it("⑧ la cloche : un avis KV sans ligne de table, et une ligne sans avis KV, sont nommés avec leur mois et leur type", () => {
    const v = glockeVergleichen(
      [{ id: "av1", typ: "dokument_ablauf", created_at: "2026-10-05T00:00:00Z" }],
      [{ avis: "av2", typ: "schicht_zuweisung", zeilen: 3, offen: 2, c: "2026-10-06T00:00:00Z" }],
      "tables",
    );
    expect(v.ecarts).toContainEqual(expect.objectContaining({ art: "avis_kv_sans_ligne", ref: "2026-10 dokument_ablauf", anzahl: 1 }));
    expect(v.ecarts).toContainEqual(expect.objectContaining({ art: "ligne_sans_avis_kv", ref: "2026-10 schicht_zuweisung", anzahl: 1 }));
  });

  it("⑨ les fiches : une ligne active sans fiche est nommée avec ses identifiants, une ligne inactive ne l'est pas", () => {
    const sd = { mitarbeiter: [{ id: "m01", name: "M01" }] };
    const zeilesSql = [
      { source_key: "m01", id: "u1", name: "M01", getragene_felder: ["name"] },
      { source_key: "m99", id: "u2", name: "Sans fiche actif", aktiv: true, getragene_felder: ["name", "aktiv"] },
      { source_key: "m98", id: "u3", name: "Sans fiche inactif", aktiv: false, getragene_felder: ["name", "aktiv"] },
    ];
    const v = fichenVergleichen(sd, zeilesSql, "tables");
    expect(v.identiques).toBe(1);
    expect(v.ecarts).toContainEqual(expect.objectContaining({ art: "ligne_active_sans_fiche", ids: ["m99"] }));
    expect(v.ecarts.some((e) => e.art === "ligne_active_sans_fiche" && e.ids.includes("m98"))).toBe(false);
  });

  it("⑩ une fiche différente nomme les CHAMPS qui diffèrent, jamais leur valeur", () => {
    const sd = { mitarbeiter: [{ id: "m01", name: "M01", tel: "0000" }] };
    const zeilesSql = [{ source_key: "m01", id: "u1", name: "M01", tel: "9999", getragene_felder: ["name", "tel"] }];
    const v = fichenVergleichen(sd, zeilesSql, "tables");
    expect(v.ecarts).toContainEqual({ domaene: "verwaltung", art: "fiche_differente", ref: "m01", champs: ["tel"] });
    expect(JSON.stringify(v)).not.toMatch(/0000|9999/); // aucune valeur dans le rapport
  });

  it("⑪ les Stundenlöhne : un taux différent, et une ligne datée hors de la règle « depuis toujours »", () => {
    const ls = { loehne: { m01: { std: 50 } } };
    const cle = "state:lohnsaetze|loehne|m01|grundlohn"; // lohnsatzQuelle("m01", "grundlohn", null)
    const saetze = [{ source_key: cle, satz: 55, gueltig_ab: "1970-01-01" }, { source_key: "m02", satz: 10, gueltig_ab: "2026-01-01" }];
    const v = lohnVergleichen(ls, saetze, [], "tables");
    expect(v.ecarts).toContainEqual({ domaene: "lohn", art: "satz_verschieden", ref: cle });
    expect(v.lignes_datees_hors_regle).toBe(1);
  });
});

// ============================================================
//  6. LE TRI STABLE : deux constructions identiques, un seul texte
// ============================================================
describe("LAUF 4 · K15 · le tri stable de l'instantané", () => {
  it("① stabil trie les clefs à toute profondeur, sans toucher l'ordre des listes", () => {
    const a = stabil({ b: 1, a: { d: 1, c: 2 }, z: [3, 1, 2] });
    expect(Object.keys(a)).toEqual(["a", "b", "z"]);
    expect(Object.keys(a.a)).toEqual(["c", "d"]);
    expect(a.z).toEqual([3, 1, 2]); // les LISTES ne sont pas re-triées, juste copiées
  });

  it("② deux ordres d'entrée différents rendent la même empreinte", () => {
    expect(abdruck({ a: 1, b: 2 })).toBe(abdruck({ b: 2, a: 1 }));
    expect(abdruck([1, 2])).not.toBe(abdruck([2, 1])); // les listes restent ordonnées
  });

  it("③ deux instantanés construits depuis les MÊMES lignes, dans un ordre différent, rendent le MÊME texte", () => {
    const { woche, bloecke, schichten, zeilen, kvWoche } = mondeEssai();
    const roh1 = rohDunInstantane({ woche, bloecke, schichten, zeilen, kvWoche });
    const roh2 = { ...roh1, kv_liste: [...roh1.kv_liste].reverse(), fiches: [...roh1.fiches].reverse(), tabellen: [...roh1.tabellen].reverse() };
    const s1 = schnappschussBauen(roh1, { tag: "2026-11-26", erzeugt: "2026-10-12T00:00:00Z" });
    const s2 = schnappschussBauen(roh2, { tag: "2026-11-26", erzeugt: "2026-10-12T00:00:00Z" });
    expect(alsText(s1)).toBe(alsText(s2));
  });

  it("④ le texte écrit n'a qu'une forme : clefs triées, deux espaces de fin, pas de retour chariot interne imprévu", () => {
    const t = alsText({ b: 1, a: 2 });
    expect(t.startsWith("{\n \"a\": 2,\n \"b\": 1\n}")).toBe(true);
    expect(t.endsWith("}\n")).toBe(true);
  });
});

// ============================================================
//  7. Comparer deux instantanés, et comparer au banc (lot K2)
// ============================================================
describe("LAUF 4 · K15 · comparer deux instantanés, et comparer au banc", () => {
  it("① deux instantanés égaux rendent gleich: true, sans clef ni écart", () => {
    const { woche, bloecke, schichten, zeilen, kvWoche } = mondeEssai();
    const roh = rohDunInstantane({ woche, bloecke, schichten, zeilen, kvWoche });
    const s = schnappschussBauen(roh, { tag: "2026-11-26" });
    const v = schnappschussVergleichen(s, s);
    expect(v.gleich).toBe(true);
    expect(v.clefs).toEqual({ neu: [], weg: [], geaendert: [] });
  });

  it("② une clef neuve, une clef disparue, une clef changée sont chacune nommées", () => {
    const { woche, bloecke, schichten, zeilen, kvWoche } = mondeEssai();
    const roh1 = rohDunInstantane({ woche, bloecke, schichten, zeilen, kvWoche });
    const roh2 = {
      ...roh1,
      kv_liste: [...roh1.kv_liste, { key: "state:neu", updated_at: "t", octets: 1, md5: "m" }].filter((r) => r.key !== "app:stammdaten"),
      kv_werte: [...roh1.kv_werte, { key: "state:neu", value: JSON.stringify(1) }].filter((r) => r.key !== "app:stammdaten"),
      fiches: [],
    };
    const s1 = schnappschussBauen(roh1, { tag: "2026-11-26" });
    const s2 = schnappschussBauen(roh2, { tag: "2026-11-27" });
    const v = schnappschussVergleichen(s1, s2);
    expect(v.clefs.neu).toContain("state:neu");
    expect(v.clefs.weg).toContain("app:stammdaten");
    expect(v.gleich).toBe(false);
  });

  it("③ mitBancVergleichen rapproche les clefs communes à l'instantané du staging et à celui du banc (lot K2)", () => {
    const { woche, bloecke, schichten, zeilen, kvWoche } = mondeEssai();
    const roh = rohDunInstantane({ woche, bloecke, schichten, zeilen, kvWoche });
    const staging = schnappschussBauen(roh, { tag: "2026-11-26" });
    const banc = {
      tag: "2026-11-26", welt: "MEM", pfad: { planung: "kv", meldungen: "demo" },
      zustand: { mem: { "app:stammdaten": { mitarbeiter: [] }, "state:eventlog": [] }, meldungen: [1, 2, 3] },
    };
    const v = mitBancVergleichen(staging, banc);
    expect(v.verschieden).toContain("app:stammdaten"); // le staging porte M01, le banc rien
    expect(v.nur_banc).toContain("state:eventlog");
    expect(v.hinweis).toMatch(/tables/);
  });

  it("④ refuse un instantané de banc sans zustand.mem", () => {
    expect(() => mitBancVergleichen({ fingerabdruck: {} }, { tag: "x" })).toThrow(/zustand\.mem/);
  });
});

// ============================================================
//  8. Le D0 : Bestätigungen, Vorschüsse, LN, cloche — datés et bornés
// ============================================================
describe("LAUF 4 · K15 · le D0 de la fenêtre", () => {
  it("① les Schichten de la fenêtre sont datées par la semaine, et un jour hors fenêtre est écarté", () => {
    const { woche, bloecke, schichten, zeilen } = mondeEssai();
    const kvAvecHorsFenetre = { tag: TAG, ...KOPF_RETARD, blocks: [{ a: "", t: [], d: [["x", "", "", "", "", "", "y"]], p: [], m: [] }] };
    const roh = { plan_wochen: [woche], plan_bloecke: bloecke, schichten, schicht_zeilen: zeilen, kv_wochen: [{ key: `plan:week:${TAG}`, value: JSON.stringify(kvAvecHorsFenetre) }] };
    const sf = schichtenFenetre(roh);
    expect(sf[TAG].tabellen).toEqual([{ datum: "2026-11-26", kasten: 0, wochentag: 3, status: "Erfolgreich", personen: 1 }]);
    expect(sf[TAG].kv).toEqual([]); // wochentag 0 → 23.11, avant le J0 (25.11) : écarté
  });

  it("② les Vorschüsse se bornent au type « vorschuss » et au jour de création, dans la fenêtre", () => {
    const valeur = JSON.stringify({ antraege: [
      { id: "a1", mitarbeiterId: "m01", typ: "vorschuss", betrag: 300, status: "beantragt", createdAt: "2026-11-26T06:00:28Z" },
      { id: "a2", mitarbeiterId: "m02", typ: "tausch", betrag: null, status: "beantragt", createdAt: "2026-11-26T06:00:00Z" },
      { id: "a3", mitarbeiterId: "m01", typ: "vorschuss", betrag: 100, status: "beantragt", createdAt: "2026-10-01T06:00:00Z" },
    ] });
    const v = vorschuesseFenetre(valeur);
    expect(v).toEqual([{ id: "a1", ma: "M01", betrag: 300, statut: "beantragt", jour: "2026-11-26" }]);
  });

  it("③ les LN se datent par la clef de leur Schicht (source_key), jamais par une colonne datum", () => {
    const lignes = [
      { status: "angefordert", version: 1, tag: TAG, tjour: "t3", updated_at: "t" }, // 2026-11-26, dans la fenêtre
      { status: "angefordert", version: 1, tag: TAG, tjour: "t0", updated_at: "t" }, // 2026-11-23, avant le J0
    ];
    const v = lnFenetre(lignes);
    expect(v).toEqual([{ statut: "angefordert", version: 1, tag: TAG, jour: "2026-11-26" }]);
  });

  it("④ la cloche de la fenêtre compare lignes de table et avis KV par leur propre date", () => {
    const roh = {
      glocke: [{ avis: "av1", typ: "schicht_kritisch", created_at: "2026-11-26T04:00:00Z", zeilen: 1, offen: 1 }, { avis: "av2", typ: "x", created_at: "2026-10-01T00:00:00Z", zeilen: 1, offen: 0 }],
      kv_notifv2: [{ value: JSON.stringify([{ id: "av1", typ: "schicht_kritisch", created_at: "2026-11-26T04:00:00Z" }, { id: "av3", typ: "y", created_at: "2026-11-27T00:00:00Z" }]) }],
    };
    const v = glockeFenetre(roh);
    expect(v.tables.avis).toBe(1); // av2 est hors fenêtre
    expect(v.kv.avis).toBe(2);
    expect(v.kv_sans_ligne).toBe(1); // av3, sans ligne de table
  });

  it("⑤ d0Bauen assemble les quatre semaines, nomme le décalage, et ne jette sur aucune semaine vide", () => {
    const { woche, bloecke, schichten, zeilen, kvWoche } = mondeEssai();
    const roh = rohDuD0({ woche, bloecke, schichten, zeilen, kvWoche });
    const d0 = d0Bauen(roh, { erzeugt: "2026-10-12T00:00:00Z" });
    // `stabil` trie les clefs alphabétiquement (la stabilité du JSON, pas un
    // calendrier) : les quatre semaines sont toutes là, pas forcément dans
    // l'ordre chronologique.
    expect(Object.keys(d0.semaines).sort()).toEqual(semainesDeLaFenetre().slice().sort());
    expect(d0.semaines["30.11-06.12.26"].tabellen.kaesten).toBe(0); // semaine suivante, aucune table : pas de jet
    expect(d0.semaines[TAG].datum.urteil).toBe("un_jour_de_retard");
    expect(d0.ecarts.some((e) => e.art === "date_un_jour_de_retard")).toBe(true);
  });

  it("⑥ lesen joue chaque requête nommée, et seulement celles-là", async () => {
    const vues = [];
    const roh = await lesen(async (q, nom) => { vues.push(nom); return []; });
    expect(vues.sort()).toEqual(Object.keys(ABFRAGEN_D0).sort());
    expect(Object.keys(roh).sort()).toEqual(Object.keys(ABFRAGEN_D0).sort());
  });
});

// ------------------------------------------------------------
//  Les lignes brutes, à la forme exacte des requêtes (ABFRAGEN / ABFRAGEN_D0)
// ------------------------------------------------------------
function rohDunInstantane({ woche, bloecke, schichten, zeilen, kvWoche }) {
  return {
    read_from: [{ value: JSON.stringify({ planung: "tables", notifications: "tables", verwaltung: "tables", lohn: "tables" }) }],
    kv_liste: [
      { key: `plan:week:${TAG}`, updated_at: "t", octets: 10, md5: "m1" },
      { key: "app:stammdaten", updated_at: "t", octets: 5, md5: "m2" },
      { key: "state:lohnsaetze", updated_at: "t", octets: 5, md5: "m3" },
      { key: "state:notifv2", updated_at: "t", octets: 5, md5: "m4" },
      { key: "backup:x", updated_at: "t", octets: 5, md5: "m5" },
    ],
    kv_werte: [
      { key: `plan:week:${TAG}`, value: JSON.stringify(kvWoche) },
      { key: "app:stammdaten", value: JSON.stringify({ mitarbeiter: [{ id: "m01", name: "M01" }] }) },
      { key: "state:lohnsaetze", value: JSON.stringify({ loehne: { m01: { std: 50 } } }) },
      { key: "state:notifv2", value: JSON.stringify([]) },
    ],
    plan_wochen: [woche], plan_bloecke: bloecke, schichten, schicht_zeilen: zeilen,
    schicht_bestaetigungen: [], wochen_bestaetigungen: [],
    glocke: [], quittungen: [{ anzahl: "0" }],
    fiches: [{ r: JSON.stringify({ source_key: "m01", id: "u1", name: "M01", getragene_felder: ["name"] }) }],
    lohn_saetze: [{ source_key: "m01", satz: 50, gueltig_ab: "1970-01-01" }], lohn_zusaetze: [],
    ln: [], groesse: [{ base: "1000", app_state: "500" }],
    tabellen: [{ tabelle: "plan_wochen", lignes_estimees: "1", octets: "10" }],
    praefixe: [{ prefixe: "backup", clefs: "1", octets_texte: "5", octets_disque: "5" }],
  };
}
function rohDuD0({ woche, bloecke, schichten, zeilen, kvWoche }) {
  return {
    read_from: [{ value: JSON.stringify({ planung: "tables", notifications: "tables" }) }],
    plan_wochen: [woche], plan_bloecke: bloecke, schichten, schicht_zeilen: zeilen,
    kv_wochen: [{ key: `plan:week:${TAG}`, value: JSON.stringify(kvWoche), updated_at: "t" }],
    schicht_bestaetigungen: [], wochen_bestaetigungen: [],
    kv_conf2: [{ value: JSON.stringify({}) }], kv_conf: [{ value: JSON.stringify({}) }], kv_anwesen: [{ value: JSON.stringify({}) }],
    kv_antraege: [{ value: JSON.stringify({ antraege: [] }) }],
    ln: [], kv_dokumente: [{ value: JSON.stringify([]) }],
    glocke: [], kv_notifv2: [{ value: JSON.stringify([]) }],
    groesse: [{ base: "1000", app_state: "500" }],
  };
}
