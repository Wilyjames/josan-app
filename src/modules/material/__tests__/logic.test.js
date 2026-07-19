// Tests de la logique pure Materialwirtschaft (P5) : Verlauf (aplati +
// filtre Tag/Woche/Monat), Bestand (dernier état), Rückgabe-Radar (sorti
// trop longtemps), Nachbestell-Radar (seuil min), Kachel de synthèse, et
// l'INVENTAIRE réel du Lager suivi en temps réel (mengeDraußen, lagerInventar,
// inventarRadar) — correction 18.07.
import { describe, it, expect } from "vitest";
import {
  mengeZahl, materialVerlauf, verlaufFiltern, materialBestand,
  rueckgabeRadar, radarWert, nachbestellRadar, stornoMaterial, materialKachel,
  normName, mengeDraussen, lagerInventar, inventarRadar, inventarKennzahlen,
  inventarArtikelFehler,
  matArtikelCode, scanArtikelId, artikelStand, baustelleEnde, offeneRueckgaben, verfolgungKennzahlen,
  materialVorschlaege, letzterEmpfaenger, matKategorieIcon,
} from "../logic.js";

// Deux semaines : matériel sorti « auf Baustelle » il y a longtemps (radar)
// + un matériel sous le seuil min + un jour storniert.
const MONTAG_ALT = "2026-06-01";   // > 7 Tage avant NOW
const MONTAG_NEU = "2026-07-13";
const NOW = new Date("2026-07-18T10:00:00");

const weeks = [
  { tag: "01.06-07.06", monday: MONTAG_ALT,
    blocks: [{
      titles: ["Baustelle Alpha", "", "", "", "", "", ""],
      days: Array.from({ length: 7 }, () => ({ status: "" })),
      mat: [
        { tag: 0, name: "Absperrgitter", menge: "10", status: "auf Baustelle", standort: "Gleis 3" },
        { tag: 1, name: "Warnwesten", menge: "2", status: "im Lager", standort: "Lager" },
      ],
    }] },
  { tag: "13.07-19.07", monday: MONTAG_NEU,
    blocks: [{
      titles: ["Baustelle Beta", "", "", "", "", "", ""],
      days: [{ status: "" }, { status: "Storniert" }, {}, {}, {}, {}, {}],
      mat: [
        { tag: 0, name: "Warnwesten", menge: "1", status: "auf Baustelle", standort: "Beta" },
        { tag: 1, name: "Kabeltrommel", menge: "1", status: "bei Mitarbeiter", standort: "Teddy" },
      ],
    }] },
];

describe("mengeZahl", () => {
  it("extrait le nombre en tête", () => {
    expect(mengeZahl("2 Rollen")).toBe(2);
    expect(mengeZahl("10")).toBe(10);
    expect(mengeZahl("1,5 t")).toBe(1.5);
    expect(mengeZahl("")).toBeNull();
    expect(mengeZahl(null)).toBeNull();
    expect(mengeZahl("Stück")).toBeNull();
  });
});

describe("materialVerlauf", () => {
  it("aplati tous les mouvements, plus récents d'abord, avec dayStatus", () => {
    const v = materialVerlauf(weeks);
    expect(v).toHaveLength(4);
    expect(v[0].baustelle).toBe("Baustelle Beta"); // semaine la plus récente d'abord
    const stor = v.find((x) => x.baustelle === "Baustelle Beta" && x.dtag === 1);
    expect(stor.dayStatus).toBe("Storniert");
  });
});

describe("verlaufFiltern", () => {
  const v = materialVerlauf(weeks);
  it("filtre par période (monat)", () => {
    const juni = verlaufFiltern(v, { periode: "monat", ankerIso: "2026-06-15T00:00:00" });
    expect(juni.every((x) => x.baustelle === "Baustelle Alpha")).toBe(true);
    expect(juni).toHaveLength(2);
  });
  it("recherche texte + statut", () => {
    expect(verlaufFiltern(v, { suche: "warnwesten" })).toHaveLength(2);
    expect(verlaufFiltern(v, { status: "auf Baustelle" })).toHaveLength(2);
  });
  it("période alle = pas de filtre temps", () => {
    expect(verlaufFiltern(v, { periode: "alle" })).toHaveLength(4);
  });
});

describe("materialBestand", () => {
  it("garde le dernier état par matériel", () => {
    const b = materialBestand(materialVerlauf(weeks));
    const ww = b.find((x) => x.name === "Warnwesten");
    expect(ww.baustelle).toBe("Baustelle Beta"); // dernière buchung
    expect(ww.status).toBe("auf Baustelle");
    expect(b.map((x) => x.name)).toEqual(["Absperrgitter", "Kabeltrommel", "Warnwesten"]); // trié
  });
});

describe("rueckgabeRadar", () => {
  it("remonte le matériel sorti depuis plus de 7 jours", () => {
    const r = rueckgabeRadar(materialBestand(materialVerlauf(weeks)), NOW);
    // Absperrgitter (auf Baustelle, semaine du 01.06 → > 7 j) ; Warnwesten
    // et Kabeltrommel datent du 13.07 (< 7 j) → hors radar.
    expect(r.map((x) => x.name)).toEqual(["Absperrgitter"]);
  });
  it("radarWert additionne les prix connus", () => {
    const r = rueckgabeRadar(materialBestand(materialVerlauf(weeks)), NOW);
    expect(radarWert(r, { Absperrgitter: 25 })).toBe(25);
  });
});

describe("nachbestellRadar", () => {
  it("remonte les matériels sous le seuil minimum", () => {
    const b = materialBestand(materialVerlauf(weeks));
    // Warnwesten dernier connu = 1, seuil 5 → fehlt 4 ; Absperrgitter 10, seuil 4 → ok.
    const n = nachbestellRadar(b, { Warnwesten: 5, Absperrgitter: 4 });
    expect(n).toHaveLength(1);
    expect(n[0]).toMatchObject({ name: "Warnwesten", menge: 1, min: 5, fehlt: 4 });
  });
  it("ignore les matériels sans seuil ou sans quantité numérique", () => {
    expect(nachbestellRadar([{ name: "X", menge: "viele" }], { X: 3 })).toHaveLength(0);
    expect(nachbestellRadar([{ name: "X", menge: "1" }], {})).toHaveLength(0);
  });
});

describe("stornoMaterial", () => {
  it("remonte le matériel posé sur un jour storniert", () => {
    const s = stornoMaterial(materialVerlauf(weeks));
    expect(s).toHaveLength(1);
    expect(s[0].dayStatus).toBe("Storniert");
  });
});

describe("materialKachel", () => {
  it("agrège positions / radar / nachbestellen (dérivation Verlauf sans inventaire)", () => {
    const k = materialKachel(weeks, { matmin: { Warnwesten: 5 }, now: NOW });
    expect(k.positionen).toBe(4);
    expect(k.materialien).toBe(3);
    expect(k.radar).toBe(1);
    expect(k.nachbestellen).toBe(1);
  });
});

// ============================================================
//  Inventaire réel du Lager — suivi TEMPS RÉEL (correction 18.07)
// ============================================================
const inventar = [
  { id: "a", name: "Absperrgitter", kategorie: "absperrung", einheit: "Stück", bestand: 60, mindest: 30, preis: 22 },
  { id: "w", name: "Warnwesten",    kategorie: "verbrauch",  einheit: "Stück", bestand: 40, mindest: 25, preis: 9 },
  { id: "k", name: "Kabeltrommel",  kategorie: "werkzeug",   einheit: "Stück", bestand: 1,  mindest: 3,  preis: 89 },
  { id: "x", name: "Leitkegel",     kategorie: "absperrung", einheit: "Stück", bestand: 18, mindest: 40, preis: 14 },
];

describe("normName", () => {
  it("normalise pour le rapprochement (minuscules, trim, espaces compactés)", () => {
    expect(normName("  ATWS   Anlage ")).toBe("atws anlage");
    expect(normName("Warnwesten")).toBe("warnwesten");
    expect(normName(null)).toBe("");
  });
});

describe("mengeDraussen", () => {
  it("somme par article la dernière buchung draußen, par Baustelle", () => {
    const d = mengeDraussen(materialVerlauf(weeks));
    // Alpha Absperrgitter (auf Baustelle 10) ; Alpha Warnwesten (im Lager → 0) ;
    // Beta Warnwesten (auf Baustelle 1) ; Beta Kabeltrommel (bei MA 1).
    expect(d.absperrgitter).toBe(10);
    expect(d.warnwesten).toBe(1);
    expect(d.kabeltrommel).toBe(1);
  });
});

describe("lagerInventar", () => {
  const inv = lagerInventar(inventar, materialVerlauf(weeks), { now: NOW });
  it("calcule verfügbar = bestand − draußen, en temps réel", () => {
    const abs = inv.find((a) => a.id === "a");
    expect(abs.draussen).toBe(10);
    expect(abs.verfuegbar).toBe(50);
    expect(abs.unterMindest).toBe(false);
    const kab = inv.find((a) => a.id === "k");
    expect(kab.verfuegbar).toBe(0); // 1 − 1
    expect(kab.unterMindest).toBe(true);
  });
  it("passe sous le seuil même sans mouvement (Leitkegel)", () => {
    const lk = inv.find((a) => a.id === "x");
    expect(lk.draussen).toBe(0);
    expect(lk.unterMindest).toBe(true);
  });
  it("trie les sous-seuil en premier", () => {
    expect(inv[0].unterMindest).toBe(true);
  });
});

describe("inventarRadar & inventarKennzahlen", () => {
  const inv = lagerInventar(inventar, materialVerlauf(weeks), { now: NOW });
  it("radar = articles sous le seuil, plus grand manque d'abord", () => {
    const r = inventarRadar(inv);
    expect(r.map((a) => a.id)).toEqual(["x", "k"]); // Leitkegel fehlt 22 > Kabeltrommel fehlt 3
    expect(r[0].fehlt).toBe(22);
    expect(r[1].fehlt).toBe(3);
  });
  it("kennzahlen : nb articles, total draußen, sous-seuil, valeur", () => {
    const k = inventarKennzahlen(inv);
    expect(k.artikel).toBe(4);
    expect(k.draussen).toBe(12);
    expect(k.unterMindest).toBe(2);
    expect(k.wert).toBe(2021); // 60*22 + 40*9 + 1*89 + 18*14
  });
});

describe("materialKachel avec inventaire réel", () => {
  it("le Nachbestell provient de l'inventaire dès qu'il est fourni", () => {
    const k = materialKachel(weeks, { inventar, now: NOW });
    expect(k.materialien).toBe(4);       // articles de l'inventaire
    expect(k.nachbestellen).toBe(2);     // Kabeltrommel + Leitkegel sous seuil
    expect(k.radar).toBe(1);             // Rückgabe reste dérivé du Verlauf
  });
});

describe("inventarArtikelFehler", () => {
  it("exige un nom, refuse les valeurs négatives", () => {
    expect(inventarArtikelFehler({ name: "" })).toMatch(/Name/);
    expect(inventarArtikelFehler({ name: "X", bestand: -1 })).toMatch(/Bestand/);
    expect(inventarArtikelFehler({ name: "X", mindest: -2 })).toMatch(/Mindest/);
    expect(inventarArtikelFehler({ name: "X", preis: -3 })).toMatch(/Preis/);
    expect(inventarArtikelFehler({ name: "ATWS", bestand: 4, mindest: 3, preis: 3200 })).toBeNull();
  });
});

// ============================================================
//  Suivi QR (Lager ↔ Baustelle) — Wortlaut 19.07
// ============================================================
describe("Suivi QR du matériel", () => {
  const artikel = { id: "mat-abc123def456", name: "ATWS-Set", bestand: 10, kategorie: "atws" };
  const bew = [
    { id: "b1", artikelId: "mat-abc123def456", typ: "ausgabe", baustelle: "Bf Nord", menge: 4, ts: "2026-07-10T08:00:00" },
    { id: "b2", artikelId: "mat-abc123def456", typ: "ausgabe", baustelle: "Bf Süd", menge: 3, ts: "2026-07-12T08:00:00" },
    { id: "b3", artikelId: "mat-abc123def456", typ: "rueckgabe", baustelle: "Bf Nord", menge: 4, ts: "2026-07-14T08:00:00" },
  ];

  it("matArtikelCode = M- + 6 derniers alphanum en maj", () => {
    expect(matArtikelCode(artikel)).toBe("M-DEF456");
  });

  it("scanArtikelId résout deep-link, id complet, code court et suffixe", () => {
    const inv = [artikel];
    expect(scanArtikelId("https://josan-cockpit.de/?mat=mat-abc123def456", inv)).toBe("mat-abc123def456");
    expect(scanArtikelId("mat-abc123def456", inv)).toBe("mat-abc123def456");
    expect(scanArtikelId("m-def456", inv)).toBe("mat-abc123def456"); // insensible à la casse
    expect(scanArtikelId("inexistant", inv)).toBe(null);
  });

  it("artikelStand : sortie 4+3, retour 4 → Süd reste dehors, im Lager = 7", () => {
    const st = artikelStand(artikel, bew);
    expect(st.jeBaustelle).toEqual({ "Bf Süd": 3 });
    expect(st.draussen).toBe(3);
    expect(st.imLager).toBe(7);
    expect(st.bestand).toBe(10);
  });

  it("baustelleEnde = dernier jour planifié de la Baustelle", () => {
    const wk = [{ tag: "x", monday: "2026-07-13",
      blocks: [{ titles: ["Bf Süd", "Bf Süd", "", "", "", "", ""],
        days: [{ uhrzeit: "07-15" }, { uhrzeit: "07-15" }, {}, {}, {}, {}, {}] }] }];
    const ende = baustelleEnde(wk, "Bf Süd");
    expect(ende).toBeTruthy();
    expect(ende.getDate()).toBe(14); // mardi 14.07
  });

  it("offeneRueckgaben : liste ce qui est dehors + überfällig si chantier fini", () => {
    const wk = [{ tag: "x", monday: "2026-07-06",
      blocks: [{ titles: ["Bf Süd", "", "", "", "", "", ""], days: [{ uhrzeit: "07-15" }, {}, {}, {}, {}, {}, {}] }] }];
    const offen = offeneRueckgaben([artikel], bew, wk, new Date("2026-07-20T00:00:00"));
    expect(offen).toHaveLength(1);
    expect(offen[0].baustelle).toBe("Bf Süd");
    expect(offen[0].menge).toBe(3);
    expect(offen[0].ueberfaellig).toBe(true); // Einsatz au 06.07 < 20.07
    expect(offen[0].seit).toBe("2026-07-12T08:00:00");
  });

  it("verfolgungKennzahlen agrège le suivi", () => {
    const kz = verfolgungKennzahlen([artikel], bew, []);
    expect(kz.artikelDraussen).toBe(1);
    expect(kz.baustellenMitMaterial).toBe(1);
    expect(kz.mengeDraussen).toBe(3);
  });
});

// ============================================================
//  Radar → Vorschläge (accept/refuse) + empfänger
// ============================================================
describe("materialVorschlaege + letzterEmpfaenger", () => {
  const inv = [
    { id: "atws1", name: "ATWS-Set", bestand: 10, mindest: 3, kategorie: "atws" },
    { id: "keg1", name: "Leitkegel", bestand: 5, mindest: 8, kategorie: "absperrung" },
  ];
  // ATWS: 4 sortis vers Bf Süd (empfänger Ben), rien rendu → 4 draußen, 6 im Lager.
  const bew = [
    { id: "b1", artikelId: "atws1", typ: "ausgabe", baustelle: "Bf Süd", menge: 4, empfaenger: "Ben Klar", ts: "2026-07-10T08:00:00" },
  ];
  // Bf Süd planifié la semaine du 06.07 (terminé le 06.07 < now 20.07).
  const wk = [{ tag: "x", monday: "2026-07-06",
    blocks: [{ titles: ["Bf Süd", "", "", "", "", "", ""], days: [{ uhrzeit: "07-15" }, {}, {}, {}, {}, {}, {}] }] }];
  const NOW2 = new Date("2026-07-20T00:00:00");

  it("propose rueckgabe_faellig (Einsatz fini) + nachbestellen (sous seuil)", () => {
    const v = materialVorschlaege(inv, bew, wk, { now: NOW2 });
    const rueck = v.find((x) => x.typ === "rueckgabe_faellig");
    expect(rueck).toBeTruthy();
    expect(rueck.artikelId).toBe("atws1");
    expect(rueck.empfaenger).toBe("Ben Klar");
    expect(rueck.aktion).toEqual({ typ: "rueckgabe", artikelId: "atws1", baustelle: "Bf Süd", menge: 4 });
    const nach = v.find((x) => x.typ === "nachbestellen" && x.artikelId === "keg1");
    expect(nach).toBeTruthy();
    expect(nach.menge).toBe(3); // mindest 8 − imLager 5
  });

  it("une décision (abgelehnt) retire le Vorschlag", () => {
    const rueckKey = "rueckgabe_faellig|atws1|bf süd";
    const v = materialVorschlaege(inv, bew, wk, { now: NOW2, entscheidungen: { [rueckKey]: { status: "abgelehnt" } } });
    expect(v.some((x) => x.key === rueckKey)).toBe(false);
  });

  it("letzterEmpfaenger retourne le dernier porteur", () => {
    expect(letzterEmpfaenger(bew, "atws1", "Bf Süd")).toBe("Ben Klar");
    expect(letzterEmpfaenger(bew, "atws1", "Andere")).toBe("");
  });
});
