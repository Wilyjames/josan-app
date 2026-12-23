// Tests de la logique pure Materialwirtschaft (P5) : Verlauf (aplati +
// filtre Tag/Woche/Monat), Bestand (dernier état), la liste du PLAN encore
// dehors (planDraussenVorwochen), Nachbestell-Radar (seuil min), Kachel, et
// l'INVENTAIRE réel du Lager suivi en temps réel (mengeDraußen, lagerInventar,
// inventarRadar) — correction 18.07.
import { describe, it, expect } from "vitest";
import {
  mengeZahl, materialVerlauf, materialDokumentVerlauf, verlaufFiltern, materialBestand,
  planDraussenVorwochen, nachbestellRadar, stornoMaterial, materialKachel,
  normName, mengeDraussen, lagerInventar, inventarRadar, inventarKennzahlen,
  inventarArtikelFehler,
  matArtikelCode, scanArtikelId, scanArtikel, qrEinheiten, geplanteAusgabe, artikelStand, baustelleEnde, offeneRueckgaben, verfolgungKennzahlen,
  materialVorschlaege, positionsTraeger,
  meinMaterial, materialEngpass, materialWochenBericht, materialPlanStatus, offeneRueckgabeMenge,
  echtzeitUebersicht, MAT_STATUS,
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
        { tag: 1, name: "Kabeltrommel", menge: "1", status: "bei Mitarbeiter", standort: "Timon" },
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
  it("garde le premier Baustellenkasten en premier le même jour et supprime les lignes vides", () => {
    const wk = [{ tag: "03.08", monday: "2026-08-03", blocks: [
      { titles: ["Premier", "", "", "", "", "", ""], days: [{}, {}, {}, {}, {}, {}, {}], mat: [{ tag: 0, name: "ATWS", menge: 1 }, { tag: 0, name: "", menge: "" }] },
      { titles: ["Deuxième", "", "", "", "", "", ""], days: [{}, {}, {}, {}, {}, {}, {}], mat: [{ tag: 0, name: "Box", menge: 1 }] },
    ] }];
    const v = materialVerlauf(wk);
    expect(v.map((x) => x.baustelle)).toEqual(["Premier", "Deuxième"]);
    expect(v).toHaveLength(2);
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

// n°309 / Wortlaut 164 : cette liste s'appelait « rueckgabeRadar » et portait
// à l'écran le nom du radar QR (`offeneRueckgaben`). Nom rendu, population
// inchangée. `radarWert` a été retiré — verdict écrit de la clause ④ : aucun
// lecteur en production (voir le motif dans logic.js).
describe("planDraussenVorwochen", () => {
  it("remonte le matériel planifié encore dehors sur une semaine passée", () => {
    const r = planDraussenVorwochen(materialBestand(materialVerlauf(weeks)), NOW);
    // Absperrgitter (auf Baustelle, semaine du 01.06 → > 7 j) ; Warnwesten
    // et Kabeltrommel datent du 13.07 (< 7 j) → hors liste.
    expect(r.map((x) => x.name)).toEqual(["Absperrgitter"]);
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
    expect(inventarArtikelFehler({ name: "" })).toMatch(/Bezeichnung ist Pflicht/);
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
    // BUGS-947 — LE JOUR SE LIT AU CALENDRIER DE BERLIN, PAS A CELUI DE LA
    // MACHINE. `baustelleEnde` rend l'instant 23:59:59 DE BERLIN ; `getDate()`
    // lit le fuseau du runtime, et sous un fuseau a l'est de Berlin (mesure
    // sous TZ=Asia/Tokyo) ce meme instant tombe le 15. Le code etait juste ;
    // c'est la lecture du banc qui dependait de la machine. On nomme le
    // fuseau, et le fait mesure — « le dernier jour planifie est le mardi
    // 14.07 » — devient verifiable partout.
    expect(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin",
      year: "numeric", month: "2-digit", day: "2-digit" }).format(ende),
    "mardi 14.07, a Berlin").toBe("2026-07-14");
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
describe("materialVorschlaege + positionsTraeger", () => {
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

  it("positionsTraeger retourne les porteurs de la position (n°294)", () => {
    expect(positionsTraeger(bew, { artikelId: "atws1", baustelle: "Bf Süd", menge: 4 }))
      .toEqual({ traeger: [{ name: "Ben Klar", menge: 4, empfaengerId: null }], ohneTraeger: 0 });
    expect(positionsTraeger(bew, { artikelId: "atws1", baustelle: "Andere", menge: 4 }))
      .toEqual({ traeger: [], ohneTraeger: 4 });
  });
});

// ============================================================
//  Côté MA + alerte Engpass + Bericht par chantier
// ============================================================
describe("meinMaterial / materialEngpass / materialWochenBericht", () => {
  const inv2 = [
    { id: "g1", name: "Absperrgitter", bestand: 10, mindest: 4, kategorie: "absperrung" },
    { id: "s1", name: "Spezialzange", bestand: 0, mindest: 0, kategorie: "werkzeug" },
  ];
  const bew2 = [
    { id: "m1", artikelId: "g1", typ: "ausgabe", baustelle: "Bf Nord", menge: 6, empfaenger: "Ben Klar", wer: "Ben Klar", ts: "2026-07-10T08:00:00" },
    { id: "m2", artikelId: "g1", typ: "rueckgabe", baustelle: "Bf Nord", menge: 2, wer: "Ben Klar", ts: "2026-07-14T08:00:00" },
  ];

  it("meinMaterial : ce que le MA a pris moins rendu (par Baustelle)", () => {
    const mine = meinMaterial(inv2, bew2, "Ben Klar");
    expect(mine).toHaveLength(1);
    expect(mine[0]).toMatchObject({ name: "Absperrgitter", baustelle: "Bf Nord", menge: 4 });
    expect(meinMaterial(inv2, bew2, "Andere Person")).toHaveLength(0);
  });

  it("réserve le stock entre plusieurs chantiers planifiés", () => {
    const wk = [{ tag: "x", monday: "2026-08-03", blocks: [
      { titles: ["Bf A"], days: [{ uhrzeit: "07-15" }], mat: [{ tag: 0, name: "Absperrgitter", menge: 6 }] },
      { titles: ["Bf B"], days: [{ uhrzeit: "07-15" }], mat: [{ tag: 0, name: "Absperrgitter", menge: 6 }] },
    ] }];
    const eng = materialEngpass([{ id: "g", name: "Absperrgitter", bestand: 10 }], [], wk, { now: new Date("2026-08-03") });
    expect(eng).toHaveLength(1);
    expect(eng[0]).toMatchObject({ baustelle: "Bf B", fehlt: 2, reserviert: 6 });
  });

  it("le QR donne le statut par défaut et une restitution en attente reste en Prüfung", () => {
    const a = { id: "a1", name: "ATWS", bestand: 2 };
    const m = { artikelId: "a1", name: "ATWS", menge: 1 };
    const bew = [{ artikelId: "a1", typ: "ausgabe", menge: 1, baustelle: "Bf", empfaenger: "Ben", ts: "2026-07-20T08:00:00Z" }];
    expect(materialPlanStatus(m, "Bf", [a], bew, [])).toMatchObject({ status: "bei Mitarbeiter", standort: "Ben" });
    const req = [{ artikelId: "a1", baustelle: "Bf", maName: "Ben", menge: 1, status: "pruefung" }];
    expect(offeneRueckgabeMenge(req, { artikelId: "a1", baustelle: "Bf", maName: "Ben" })).toBe(1);
    expect(materialPlanStatus(m, "Bf", [a], bew, req).status).toBe("Rückgabe in Prüfung");
    const retour = [...bew, { id: "r1", artikelId: "a1", typ: "rueckgabe", menge: 1,
      baustelle: "Bf", zustand: "einsatzbereit", ts: "2026-07-20T10:00:00Z" }];
    expect(materialPlanStatus(m, "Bf", [a], retour, [])).toMatchObject({ status: "im Lager", standort: "Lager" });
  });

  it("documente la Rückgabe, sa photo, son état et le Prüfer dans le Verlauf", () => {
    const a = { id: "a1", name: "ATWS", bestand: 2, standort: "Regal A" };
    const bew = [{ id: "b1", artikelId: "a1", typ: "rueckgabe", menge: 1, baustelle: "Bf",
      wer: "Ben", zustand: "beschaedigt", notiz: "Kabel prüfen", fotoId: "foto-1",
      fotoName: "retour.jpg", quelle: "rueckgabe_pruefung", freigegebenVon: "Material Manager",
      pruefTs: "2026-07-20T10:00:00Z", ts: "2026-07-20T10:00:00Z" }];
    const req = [{ id: "req1", artikelId: "a1", baustelle: "Bf", menge: 1, maName: "Ben",
      status: "akzeptiert", zustand: "beschaedigt", notiz: "Kabel prüfen", fotoId: "foto-1",
      createdAt: "2026-07-20T09:00:00Z", pruefer: "Material Manager", pruefTs: "2026-07-20T10:00:00Z" }];
    const v = materialDokumentVerlauf([], { inventar: [a], bewegungen: bew, rueckgaben: req });
    expect(v).toHaveLength(2);
    expect(v[0]).toMatchObject({ aktion: "Rückgabe freigegeben", status: "im Lager",
      fotoId: "foto-1", zustand: "beschaedigt", pruefer: "Material Manager" });
    expect(v[1]).toMatchObject({ aktion: "Rückgabe eingereicht", status: "Rückgabe in Prüfung", fotoId: "foto-1" });
  });

  it("affiche une Ausgabe depot non confirmée comme Ausgabe in Prüfung", () => {
    const a = { id: "a1", name: "ATWS", bestand: 2 };
    const m = { artikelId: "a1", name: "ATWS", menge: 1 };
    const bew = [{ artikelId: "a1", typ: "ausgabe", menge: 1, baustelle: "Bf", empfaenger: "Ben",
      uebergabeArt: "depot", empfangBestaetigt: false, ts: "2026-07-20T08:00:00Z" }];
    expect(materialPlanStatus(m, "Bf", [a], bew, [])).toMatchObject({ status: "Ausgabe in Prüfung", standort: "Ben" });
  });

  it("materialEngpass : alerte si le plan demande plus que le Lager / article absent", () => {
    // Plan : Bf Süd (semaine future) demande 8 Absperrgitter (dispo 4 après sortie) + une Spezialzange absente du stock.
    const wk = [{ tag: "x", monday: "2026-07-13",
      blocks: [{ titles: ["Bf Süd", "", "", "", "", "", ""],
        days: [{ uhrzeit: "07-15" }, {}, {}, {}, {}, {}, {}],
        mat: [{ tag: 0, name: "Absperrgitter", menge: "8", status: "auf Baustelle" },
              { tag: 0, name: "Kabelbrücke", menge: "2", status: "auf Baustelle" }] }] }];
    const eng = materialEngpass(inv2, bew2, wk, { now: new Date("2026-07-13T00:00:00") });
    const gitter = eng.find((e) => e.name === "Absperrgitter");
    expect(gitter).toBeTruthy();
    expect(gitter.imBestand).toBe(true);
    expect(gitter.imLager).toBe(6);   // 10 − 4 dehors
    expect(gitter.fehlt).toBe(2);     // 8 − 6
    const kabel = eng.find((e) => e.name === "Kabelbrücke");
    expect(kabel.imBestand).toBe(false); // pas du tout dans l'inventaire
  });

  it("materialWochenBericht : par chantier ausgegeben/zurück/offen", () => {
    const ber = materialWochenBericht(inv2, bew2);
    expect(ber).toHaveLength(1);
    expect(ber[0]).toMatchObject({ baustelle: "Bf Nord", ausgegeben: 6, zurueck: 2, offen: 4 });
    expect(ber[0].posten[0]).toMatchObject({ name: "Absperrgitter", offen: 4 });
  });
});

describe("QR individuel et préremplissage Einsatzplan", () => {
  const a = { id: "std-gmsr", name: "GMSR", kategorie: "signalmittel", bestand: 6 };
  it("génère 6 unités seulement quand la catégorie est activée", () => {
    expect(qrEinheiten(a, {})).toEqual([null]);
    expect(qrEinheiten(a, { signalmittel: true })).toEqual([1, 2, 3, 4, 5, 6]);
  });
  it("résout l'article et l'unité depuis le deep-link QR", () => {
    // n°287 : la réponse porte désormais `mehrdeutig` — la liste des articles
    // qui se disputent le code. Vide ici : « std-gmsr » n'appartient qu'à un.
    expect(scanArtikel("https://josan-cockpit.de/?mat=std-gmsr&unit=4", [a]))
      .toEqual({ artikelId: "std-gmsr", einheitNr: 4, mehrdeutig: [] });
    expect(scanArtikelId("https://josan-cockpit.de/?mat=std-gmsr&unit=4", [a])).toBe("std-gmsr");
  });
  it("préremplit Baustelle et Menge depuis la première planification", () => {
    const wk=[{monday:"2026-08-03",tag:"KW32",blocks:[{titles:["Hamburg"],days:[{uhrzeit:"07-15"}],mat:[{tag:0,artikelId:a.id,name:a.name,menge:3}]}]}];
    expect(geplanteAusgabe(a,wk,[],new Date("2026-08-01"))).toMatchObject({baustelle:"Hamburg",menge:3,wi:0,bi:0,mi:0});
  });
  it("does not suggest another issue after the planned quantity was assigned", () => {
    const wk=[{monday:"2026-08-03",tag:"KW32",blocks:[{titles:["Hamburg"],days:[{uhrzeit:"07-15"}],mat:[{tag:0,artikelId:a.id,name:a.name,menge:3}]}]}];
    const bew=[{id:"b1",artikelId:a.id,typ:"ausgabe",baustelle:"Hamburg",menge:3,empfaenger:"Dorian",wer:"Lager",ts:"2026-08-03T06:00:00Z"}];
    expect(materialVorschlaege([a],bew,wk,{now:new Date("2026-08-01")})
      .some((v)=>v.typ==="ausgeben_geplant"&&v.baustelle==="Hamburg")).toBe(false);
  });
});

// ============================================================
//  Bloc 23 — matériel et Schichten annulées : AUCUN besoin actif pour un
//  jour storniert/Ausfall ; l'historique reste visible (stornoMaterial).
// ============================================================
describe("Bloc 23 — le radar se tait pour les Schichten annulées", () => {
  const inv = [{ id: "a1", name: "Absperrgitter", bestand: 20 }];
  const wk = (status) => [{ tag: "10.08-16.08", monday: "2026-08-10",
    blocks: [{ titles: ["Hamburg", "", "", "", "", "", ""],
      days: [{ uhrzeit: "07:00-15:00", kunde: "DB", anr: "A-1", status }, {}, {}, {}, {}, {}, {}],
      mat: [{ tag: 0, name: "Absperrgitter", menge: "5", status: "Ausgabe geplant", standort: "Lager" }],
    }] }];
  const vorschlag = (status) => materialVorschlaege(inv, [], wk(status), { now: new Date("2026-08-10") })
    .some((v) => v.typ === "ausgeben_geplant");

  it("jour normal : le besoin existe ; storniert / Ausfall (bezahlt OU unbezahlt) : plus rien", () => {
    expect(vorschlag(""), "① normal → Vorschlag").toBe(true);
    expect(vorschlag("Storniert"), "② storniert → aucun besoin actif").toBe(false);
    expect(vorschlag("Ausfallschicht bezahlt"), "③ Ausfall bezahlt : pas de prestation réelle").toBe(false);
    expect(vorschlag("Ausfallschicht unbezahlt"), "④ unbezahlt non plus").toBe(false);
  });

  it("geplanteAusgabe ne pré-remplit rien pour un jour annulé — l'historique reste listé", () => {
    expect(geplanteAusgabe(inv[0], wk("Storniert"), [], new Date("2026-08-10")),
      "pas de pré-remplissage").toBe(null);
    const hist = stornoMaterial(materialVerlauf(wk("Storniert")));
    expect(hist, "…mais le Verlauf montre le matériel du jour storniert").toHaveLength(1);
    expect(hist[0].dayStatus).toBe("Storniert");
  });
});

// ============================================================
//  Bloc 18 — l'aperçu ECHTZEIT : les quatorze statuts minimums existent
//  au catalogue, et la table dit ses huit colonnes.
// ============================================================
describe("Bloc 18 — Echtzeit-Übersicht du matériel", () => {
  it("les quatorze statuts de la mission existent au minimum", () => {
    for (const s of ["im Lager", "reserviert", "zugewiesen", "unterwegs",
      "auf Baustelle angekommen", "vollständig angenommen", "teilweise angenommen",
      "abgelehnt", "defekt", "Rückgabe ausstehend", "zurück im Lager",
      "umgebucht", "Ausgabe fehlgeschlagen", "storniert"])
      expect(MAT_STATUS, s).toContain(s);
  });

  it("huit colonnes par ligne : QR (Lager/zugewiesen/angekommen/unterwegs) + plan (Mosaik)", () => {
    const inventar = [{ id: "a1", name: "Absperrgitter", bestand: 10, standort: "Lager Rodgau" }];
    const bewegungen = [
      { id: "b1", artikelId: "a1", typ: "ausgabe", menge: 4, baustelle: "Baustelle Alpha",
        empfaenger: "Timon", ts: "2026-08-01T08:00:00Z" },
      { id: "b2", artikelId: "a1", typ: "ausgabe", menge: 2, baustelle: "Baustelle Beta",
        uebergabeArt: "depot", empfangBestaetigt: false, ts: "2026-08-02T08:00:00Z" },
    ];
    const rows = echtzeitUebersicht({ inventar, bewegungen, weeks });
    const lager = rows.find((r) => r.status === "im Lager" && r.material === "Absperrgitter");
    expect(lager.menge, "10 − 4 − 2").toBe(4);
    expect(lager.standort).toBe("Lager Rodgau");
    const zu = rows.find((r) => r.status === "zugewiesen");
    expect(zu, "chez Timon = ZUGEWIESEN (mission)").toMatchObject({
      material: "Absperrgitter", menge: 4, baustelle: "Baustelle Alpha", empfaenger: "Timon" });
    expect(zu.letzteBewegung).toBe("Ausgabe");
    expect(zu.datum).toBe("2026-08-01T08:00:00Z");
    const uw = rows.find((r) => r.status === "unterwegs");
    expect(uw, "Depot pas encore bestätigt = UNTERWEGS").toMatchObject({ menge: 2, baustelle: "Baustelle Beta" });
    // les positions du plan (mosaïque) remontent aussi, avec leur statut
    const plan = rows.find((r) => r.letzteBewegung === "Plan (Mosaik)" && r.material === "Kabeltrommel");
    expect(plan).toMatchObject({ status: "bei Mitarbeiter", baustelle: "Baustelle Beta", standort: "Timon" });
    for (const k of ["material", "menge", "standort", "baustelle", "empfaenger", "letzteBewegung", "datum", "status"])
      expect(Object.keys(zu), k).toContain(k);
  });
});

// ============================================================
//  Test final 09.08 — CE QUI EST CASSÉ N'EST PAS DISPONIBLE.
//
//  Mesuré en production : une radio rendue `defekt` — photographiée, motivée
//  « Gehäuse gebrochen, Antenne ab », validée par le gestionnaire — remontait
//  dans le stock comme n'importe quel retour. `Verfügbar 5`, alors qu'il n'y en
//  avait que 4 en état de servir, et `Lagerwert` inchangé à 600 €.
//
//  Le mouvement de retour portait pourtant son `zustand` depuis toujours.
//  Personne ne le lisait ici : encore une règle incapable de se déclencher
//  faute de recevoir ce qu'on lui envoyait déjà.
//
//  Trois conséquences en chaîne, et c'est pour elles que ce banc existe :
//  le radar de réapprovisionnement reste muet, on peut ressortir l'appareil
//  cassé sur un chantier, et le coût ne suit jamais.
// ============================================================
describe("le stock disponible exclut ce qui est rendu défectueux", () => {
  const art = { id: "a1", name: "Funkgerät", bestand: 5 };
  const sortie = (menge, baustelle = "BAU-1") =>
    ({ artikelId: "a1", typ: "ausgabe", menge, baustelle });
  const retour = (menge, zustand, baustelle = "BAU-1") =>
    ({ artikelId: "a1", typ: "rueckgabe", menge, baustelle, zustand });

  it("un retour intact rend l'article au disponible", () => {
    const s = artikelStand(art, [sortie(2), retour(2, "einsatzbereit")]);
    expect(s.draussen).toBe(0);
    expect(s.defekt).toBe(0);
    expect(s.imLager).toBe(5);
  });

  it("un retour défectueux revient au dépôt SANS revenir au disponible", () => {
    const s = artikelStand(art, [sortie(1), retour(1, "defekt")]);
    expect(s.bestand, "l'objet existe encore, il est au dépôt").toBe(5);
    expect(s.draussen, "il n'est plus sur le chantier").toBe(0);
    expect(s.defekt).toBe(1);
    expect(s.imLager, "mais on ne peut plus s'en servir").toBe(4);
  });

  it("abîmé ou incomplet reste disponible — on ne décide pas à la place du magasin", () => {
    for (const z of ["beschaedigt", "unvollstaendig", "gebraucht"]) {
      const s = artikelStand(art, [sortie(1), retour(1, z)]);
      expect(s.defekt, `${z} ne doit pas immobiliser l'article`).toBe(0);
      expect(s.imLager).toBe(5);
    }
  });

  it("plusieurs casses s'additionnent, et le disponible tombe sous le minimum", () => {
    const s = artikelStand(art, [sortie(2), retour(1, "defekt"), retour(1, "defekt")]);
    expect(s.defekt).toBe(2);
    expect(s.imLager).toBe(3);
    // C'est CE chiffre que lit le radar de réapprovisionnement.
    expect(s.imLager < 4, "un minimum à 4 doit désormais déclencher l'alerte").toBe(true);
  });

  it("le défectueux ne peut jamais dépasser le stock ni rendre le disponible négatif", () => {
    const s = artikelStand(art, [sortie(5), ...Array.from({ length: 9 }, () => retour(1, "defekt"))]);
    expect(s.defekt).toBeLessThanOrEqual(5);
    expect(s.imLager).toBeGreaterThanOrEqual(0);
  });
});
