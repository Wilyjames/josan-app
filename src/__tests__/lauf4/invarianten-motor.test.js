// ============================================================
//  LAUF 4 · LE MOTEUR DES INVARIANTS, MESURÉ (lot M7).
//
//  Un juge qui ne dit jamais rouge ne juge rien. Ce banc fausse le monde une
//  fois par invariant — toujours D'UN SEUL CÔTÉ, comme un défaut réel le
//  ferait — et exige :
//   · que le BON invariant devienne rouge (et pas un autre) ;
//   · que le rouge PORTE LES DEUX VALEURS qui se contredisent ;
//   · que le monde juste reste vert, et qu'un monde vide ne donne AUCUN vert.
//
//  Il mesure aussi les trois promesses du moteur : il n'écrit rien, il ne
//  touche pas le monde qu'on lui donne, et il ne demande pas l'heure à la
//  machine (l'horloge de la maison est déplacée de quatre ans sous lui).
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { invariantenPruefen, invariantenLesen } from "../../../scripts/v10/lauf4/invarianten/index.mjs";
import { beispielWelt, beispielWeltMitTabellen, beispielOrte, TAG, WOCHE_TAG }
  from "../../../scripts/v10/lauf4/invarianten/beispielwelt.mjs";
import { weltAusSchnappschuss } from "../../../scripts/v10/lauf4/invarianten/welt.mjs";
import { existsSync, readFileSync } from "node:fs";
import { weekToRows } from "../../data/repositories/planung.js";

const ORTE = beispielOrte();
// PLAN_TAG (13.10) : « vingt » ne se recopie plus en littéral — l'ENSEMBLE
// des ids du registre est la seule vérité, relue ici une fois.
const TOUS_LES_IDS = invariantenLesen().invarianten.map((i) => i.id).sort();

/** Un monde neuf, puis la main du farceur dessus. */
const mit = (hand) => { const w = beispielWelt(); hand(w, w.kv); return w; };

/** Le verdict d'UN invariant. */
function urteil(welt, id, opt = {}) {
  const b = invariantenPruefen(welt, { nur: [id], ...opt });
  return b.ergebnisse[0];
}

/** Le rouge attendu : le bon invariant, et les deux valeurs nommées. */
function rotMit(welt, id, aTeil, bTeil, opt = {}) {
  const r = urteil(welt, id, opt);
  expect(r.urteil, `${id}: ${r.grund || ""}`).toBe("rot");
  expect(r.paare.length).toBeGreaterThan(0);
  const text = JSON.stringify(r.paare);
  expect(text, `${id} · a`).toContain(String(aTeil));
  expect(text, `${id} · b`).toContain(String(bTeil));
  return r;
}

afterEach(() => { vi.useRealTimers(); });

describe("LAUF 4 · le monde juste, et ce que le moteur promet", () => {
  it("un monde juste : aucun rouge, et dix-huit invariants vraiment mesurés", () => {
    const b = invariantenPruefen(beispielWelt());
    expect(b.weltFehler).toEqual([]);
    expect(b.rot, b.text).toEqual([]);
    expect(b.zusammen.gruen).toBeGreaterThanOrEqual(18);
    expect(b.blockierend).toEqual([]);
  });

  it("avec la règle des tables injectée, PLUS AUCUN invariant ne reste muet", () => {
    const w = beispielWeltMitTabellen(weekToRows);
    const b = invariantenPruefen(w, { gesetze: { weekToRows } });
    expect(b.rot, b.text).toEqual([]);
    expect(b.zusammen.ohne_gegenstand, JSON.stringify(b.ergebnisse.filter((r) => r.urteil === "ohne_gegenstand").map((r) => r.id))).toBe(0);
    // ENSEMBLE, pas un compte : avec rot=[] et ohne_gegenstand=0 ci-dessus,
    // TOUS les ids du registre doivent se retrouver verts — comparer les
    // deux listes d'ids le dit sans jamais recopier leur nombre.
    expect(b.ergebnisse.filter((r) => r.urteil === "gruen").map((r) => r.id).sort()).toEqual(TOUS_LES_IDS);
  });

  it("le moteur ne touche pas le monde qu'on lui donne", () => {
    const w = beispielWelt();
    const vorher = JSON.stringify(w);
    invariantenPruefen(w);
    expect(JSON.stringify(w)).toBe(vorher);
  });

  it("l'heure de la machine ne change aucun verdict — seule `welt.uhr` compte", () => {
    const w = mit((welt, kv) => {
      kv["state:kaskade_journal"] = [{ id: "k1", art: "baustelle_loeschen", offen: true,
        zweige: ["chat", "dateien"], erledigt: { chat: true }, fehler: {},
        begonnenAm: `${TAG}T19:00:00.000Z`, letzterVersuchAm: `${TAG}T19:30:00.000Z`, versuche: 1 }];
    });
    const ohneUhrSpiel = urteil(w, "KASKADE-NICHT-HALB");
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2030-01-01T00:00:00.000Z"));
    const mitUhrSpiel = urteil(w, "KASKADE-NICHT-HALB");
    expect(mitUhrSpiel.urteil).toBe(ohneUhrSpiel.urteil);
    expect(mitUhrSpiel.urteil).toBe("gruen"); // la reprise n'est pas encore due
  });

  it("un monde vide ne donne AUCUN vert — il dit ce qu'il ne porte pas", () => {
    const b = invariantenPruefen({ tag: TAG, uhr: `${TAG}T20:00:00.000Z`, kv: {} });
    expect(b.zusammen.gruen).toBe(0);
    expect(b.zusammen.rot).toBe(0);
    // ENSEMBLE : un monde vide ne porte AUCUN invariant vert ni rouge, donc
    // ce qui reste est forcément TOUS les ids du registre, sans objet.
    expect(b.ergebnisse.filter((r) => r.urteil === "ohne_gegenstand").map((r) => r.id).sort()).toEqual(TOUS_LES_IDS);
    for (const r of b.ergebnisse) expect(String(r.grund || "").length, r.id).toBeGreaterThan(5);
  });

  it("une prüfung qui tombe NOMME sa panne au lieu de rendre un vert", () => {
    const w = beispielWelt();
    const r = urteil(w, "PERSON-NICHT-ZWEIMAL", {
      gesetze: { diagnose: () => { throw new Error("die Regel ist weg"); } },
    });
    expect(r.urteil).toBe("ohne_gegenstand");
    expect(r.grund).toContain("die Regel ist weg");
  });

  it("une prüfung manquante ne se fait pas passer pour un vert", () => {
    const b = invariantenPruefen(beispielWelt(), { nur: ["GIBT-ES-NICHT"] });
    expect(b.ergebnisse).toEqual([]);
  });
});

describe("LAUF 4 · une heure changée d'un seul côté", () => {
  it("IST-SPANNE-GLEICH : la case dit 12:00, le journal dit 13:00", () => {
    const w = mit((welt, kv) => { kv["state:ist"][ORTE.einsatzId].von = "12:00"; });
    rotMit(w, "IST-SPANNE-GLEICH", "12:00-19:00", "13:00-19:00");
  });

  it("IST-HAT-QUELLE : l'heure est là, la provenance a disparu", () => {
    const w = mit((welt, kv) => { kv["state:zeitbefunde"][`${TAG}|m01`].quellen = {}; });
    rotMit(w, "IST-HAT-QUELLE", "13:00-19:00", "fehlt");
  });

  it("DAUER-EINE-AUTORITAET : le Lohn lit 360 minutes, le Nachweis 300", () => {
    const w = mit((welt) => { welt.messungen[1].wert = 300; });
    rotMit(w, "DAUER-EINE-AUTORITAET", 360, 300);   // LN-KONFORMITÄT 05.11.2026 : 13:00–19:00 = 6 h brutto, ab 01.09.2026 ohne Pause (vorher 330)
  });
});

describe("LAUF 4 · les promesses d'état et de temps", () => {
  it("BESTAETIGUNG-FINGERPRINT : le plan a bougé et l'app ne le dit pas", () => {
    // Le plan change APRÈS la confirmation. Tant que `statusFuer` rend
    // `geaendert`, l'écart est NOMMÉ et l'invariant reste vert — c'est le cas
    // juste, et il est mesuré ici. Rouge seulement si la loi se taisait :
    // c'est exactement le défaut que l'invariant surveille, et on le joue en
    // faisant taire la loi.
    // 22.10.2026, ORDRE DE LE PROPRIÉTAIRE (15 h 12, famille clause 553) : l'UHRZEIT
    // ne périme plus une confirmation (`gleicherFingerprint` ignore le champ
    // u). Le plan se déplace donc ici par la BAUSTELLE — un champ qui exige
    // TOUJOURS la re-signature — et l'invariant reste mesuré en entier.
    const w = mit((welt, kv) => { kv[`plan:week:${WOCHE_TAG}`].blocks[0].titles[3] = "B05-Nord"; });
    expect(urteil(w, "BESTAETIGUNG-FINGERPRINT").urteil).toBe("gruen");
    rotMit(w, "BESTAETIGUNG-FINGERPRINT", ORTE.unterschrift, "B05-Nord",
      { gesetze: { statusFuer: () => ({ st: "bestaetigt" }) } });
    // Et la règle du 15 h 12 elle-même, épinglée : une heure déplacée, MÊME
    // la loi muselée, ne contredit plus la signature — l'empreinte la garde,
    // la comparaison l'ignore.
    const wu = mit((welt, kv) => { kv[`plan:week:${WOCHE_TAG}`].blocks[0].days[3].uhrzeit = "10:00-19:00"; });
    expect(urteil(wu, "BESTAETIGUNG-FINGERPRINT",
      { gesetze: { statusFuer: () => ({ st: "bestaetigt" }) } }).urteil).toBe("gruen");
  });

  it("GESCHLOSSENER-MONAT-KEINE-SCHRIFT : une heure écrite pendant la fermeture", () => {
    const w = mit((welt, kv) => {
      // 10:30 — entre la fermeture (10:00) et la réouverture (11:00).
      kv["state:ist"][ORTE.einsatzId].ts = `${TAG}T10:30:00.000Z`;
      kv["state:eventlog"].find((e) => e.aktion === "zeitbefund_ist_gesetzt").ts = `${TAG}T10:30:00.000Z`;
    });
    rotMit(w, "GESCHLOSSENER-MONAT-KEINE-SCHRIFT", `${TAG}T10:30:00.000Z`, `${TAG}T10:00:00.000Z`);
  });

  it("GESCHLOSSENER-MONAT-KEINE-SCHRIFT : une facture rattachée pendant la fermeture", () => {
    // Le Leistungszeitraum FINIT dans le mois fermé, et le rattachement est
    // écrit entre la fermeture et la réouverture. Le tor de l'app ne juge que
    // le DÉBUT de la période (constat du 12.10, classe A) : l'invariant est
    // justement l'endroit où cela se voit.
    const w = mit((welt, kv) => {
      kv["state:rechnungzuordnung"][`${WOCHE_TAG}|0`].zr_von = "2026-10-15";
      kv["state:rechnungzuordnung"][`${WOCHE_TAG}|0`].zr_bis = TAG;
      kv["state:rechnungzuordnung"][`${WOCHE_TAG}|0`].ts = `${TAG}T10:30:00.000Z`;
      kv["state:eventlog"].find((e) => e.aktion === "rechnung_zugeordnet").ts = `${TAG}T10:30:00.000Z`;
    });
    rotMit(w, "GESCHLOSSENER-MONAT-KEINE-SCHRIFT", `${TAG}T10:30:00.000Z`, "zr_bis");
  });

  it("… et le même rattachement APRÈS la réouverture est légitime", () => {
    const w = mit((welt, kv) => {
      kv["state:rechnungzuordnung"][`${WOCHE_TAG}|0`].zr_von = "2026-10-15";
      kv["state:rechnungzuordnung"][`${WOCHE_TAG}|0`].zr_bis = TAG;
      kv["state:rechnungzuordnung"][`${WOCHE_TAG}|0`].ts = `${TAG}T17:00:00.000Z`;
    });
    expect(urteil(w, "GESCHLOSSENER-MONAT-KEINE-SCHRIFT").urteil).toBe("gruen");
  });

  it("KASKADE-NICHT-HALB : une branche manque depuis plus que l'abklingzeit", () => {
    const w = mit((welt, kv) => {
      kv["state:kaskade_journal"] = [{ id: "k1", art: "baustelle_loeschen", offen: true,
        zweige: ["chat", "dateien", "material"], erledigt: { chat: true }, fehler: {},
        begonnenAm: `${TAG}T06:00:00.000Z`, letzterVersuchAm: `${TAG}T06:10:00.000Z`, versuche: 1 }];
    });
    rotMit(w, "KASKADE-NICHT-HALB", "chat, dateien, material", "chat");
  });
});

describe("LAUF 4 · qui est parti est parti partout", () => {
  it("AUSTRITT-IM-REGISTER : il est au registre ET encore dans la liste vivante", () => {
    const w = mit((welt, kv) => {
      kv["app:stammdaten"].mitarbeiter.push({ id: "m03", name: "Hasan Yilmaz" });
    });
    rotMit(w, "AUSTRITT-IM-REGISTER", "2026-11-20", "m03");
  });

  it("AUSTRITT-IM-REGISTER : son taux est resté dans la table des Löhne", () => {
    const w = mit((welt, kv) => { kv["app:stammdaten"].loehne.m03 = { satz: 19 }; });
    rotMit(w, "AUSTRITT-IM-REGISTER", "19", "19");
  });

  it("AUSTRITT-KEINE-PLANUNG : il est planifié six jours après son départ", () => {
    const w = mit((welt, kv) => {
      const b = kv[`plan:week:${WOCHE_TAG}`].blocks[0];
      b.pers.push({ perDay: [{}, {}, {},
        { funktion: "SIPO", gemeldet: "Hasan Yilmaz", maId: "m03" }, {}, {}, {}] });
    });
    rotMit(w, "AUSTRITT-KEINE-PLANUNG", "2026-11-20", TAG);
  });

  it("AUSTRITT-KEIN-OFFENER-WAGEN : sa voiture est restée ouverte à son nom", () => {
    const w = mit((welt, kv) => {
      kv["state:fuhrpark"].zuordnungen.push({ id: "z2", fahrzeugId: "f2", mitarbeiterId: "m03",
        mitarbeiterName: "Hasan Yilmaz", von: "2026-11-02T07:00:00.000Z", bis: null });
      kv["state:fuhrpark"].fahrzeuge[1].mitarbeiterId = "m03";
    });
    rotMit(w, "AUSTRITT-KEIN-OFFENER-WAGEN", "2026-11-20", "m03");
  });

  it("AUSTRITT-KEIN-OFFENES-BETT : son lit est resté ouvert", () => {
    const w = mit((welt, kv) => { delete kv["state:unterkunft"][0].belegungen[2].bis; });
    rotMit(w, "AUSTRITT-KEIN-OFFENES-BETT", "2026-11-20", "Bett Z2-A");
  });

  it("AUSTRITT-KEIN-OFFENES-BETT : la Belegung est fermée sans dire pourquoi", () => {
    const w = mit((welt, kv) => { kv["state:unterkunft"][0].belegungen[2].beendetGrund = ""; });
    rotMit(w, "AUSTRITT-KEIN-OFFENES-BETT", "2026-11-20", "leer");
  });

  it("AUSTRITT-KEIN-OFFENES-BETT : le lit libéré n'a été dit à personne", () => {
    const w = mit((welt, kv) => {
      kv["state:eventlog"] = kv["state:eventlog"].filter((e) => e.aktion !== "belegung_beendet");
    });
    rotMit(w, "AUSTRITT-KEIN-OFFENES-BETT", "2026-11-20", "keines von beiden");
  });

  it("un Ausgetretener qui REVIENT n'est plus parti : la fiche vivante fait foi", () => {
    const w = mit((welt, kv) => {
      // Fiche NEUVE, même nom, id neuf (lib/stammdaten.js l. 199-207) : il est
      // employé, et une Schicht après l'ancien départ est légitime.
      kv["app:stammdaten"].mitarbeiter.push({ id: "m04", name: "Hasan Yilmaz" });
      kv[`plan:week:${WOCHE_TAG}`].blocks[0].pers.push({ perDay: [{}, {}, {},
        { funktion: "SIPO", gemeldet: "Hasan Yilmaz", maId: "m04" }, {}, {}, {}] });
    });
    expect(urteil(w, "AUSTRITT-KEINE-PLANUNG").urteil).toBe("gruen");
  });
});

describe("LAUF 4 · un véhicule, un fahrer", () => {
  it("FAHRZEUG-EIN-OFFENER-FAHRER : deux périodes ouvertes sur la même voiture", () => {
    const w = mit((welt, kv) => {
      kv["state:fuhrpark"].zuordnungen.push({ id: "z9", fahrzeugId: "f1", mitarbeiterId: "m02",
        mitarbeiterName: "Ayse Demir", von: `${TAG}T06:00:00.000Z`, bis: null });
    });
    rotMit(w, "FAHRZEUG-EIN-OFFENER-FAHRER", "Max Mustermann", "Ayse Demir");
  });

  it("FAHRZEUG-EIN-OFFENER-FAHRER : le fahrer au véhicule n'est pas celui de la période", () => {
    const w = mit((welt, kv) => { kv["state:fuhrpark"].fahrzeuge[0].mitarbeiterId = "m02"; });
    rotMit(w, "FAHRZEUG-EIN-OFFENER-FAHRER", "m02", "m01");
  });
});

describe("LAUF 4 · l'argent", () => {
  it("VORSCHUSS-REST : 350 coupés sur 300 accordés", () => {
    const w = mit((welt, kv) => {
      const a = kv["state:sonstige_antraege"].antraege[0];
      a.abzuege = [{ monat: "2026-12", betrag: 200 }, { monat: "2027-01", betrag: 150 }];
    });
    rotMit(w, "VORSCHUSS-REST", 300, 350);
  });

  it("VORSCHUSS-REST : `abgezogen` alors qu'il reste 100", () => {
    const w = mit((welt, kv) => {
      const a = kv["state:sonstige_antraege"].antraege[0];
      a.status = "abgezogen";
      a.abzuege = [{ monat: "2026-12", betrag: 200 }];
    });
    rotMit(w, "VORSCHUSS-REST", "abgezogen", 100);
  });

  it("RECHNUNG-EIN-BETRAG-JE-NUMMER : deux Kästen, deux montants", () => {
    const w = mit((welt, kv) => {
      kv["state:rechnungzuordnung"][`${WOCHE_TAG}|1`] = { nr: "R-2026-0815", betrag: 3000,
        bestaetigt: true, ts: `${TAG}T17:05:00.000Z` };
    });
    rotMit(w, "RECHNUNG-EIN-BETRAG-JE-NUMMER", 4200, 3000);
  });

  it("RECHNUNG-EIN-BETRAG-JE-NUMMER : le Kasten dit 4100, le registre 4200", () => {
    const w = mit((welt, kv) => { kv["state:rechnungzuordnung"][`${WOCHE_TAG}|0`].betrag = 4100; });
    rotMit(w, "RECHNUNG-EIN-BETRAG-JE-NUMMER", 4100, 4200);
  });

  it("une facture stornée du registre ne contredit personne", () => {
    const w = mit((welt, kv) => {
      kv["state:rechnreg"].rows[0].status = "Storniert";
      kv["state:rechnreg"].rows[0].eingNetto = 0;
    });
    expect(urteil(w, "RECHNUNG-EIN-BETRAG-JE-NUMMER").urteil).toBe("gruen");
  });
});

describe("LAUF 4 · la trace et l'avis", () => {
  it("KEIN-AKT-OHNE-SPUR : l'heure est écrite, le journal est muet", () => {
    const w = mit((welt, kv) => {
      kv["state:eventlog"] = kv["state:eventlog"].filter((e) => e.aktion !== "zeitbefund_ist_gesetzt");
    });
    rotMit(w, "KEIN-AKT-OHNE-SPUR", `${TAG}T19:10:00.000Z`, "kein Eintrag");
  });

  it("ENTSCHEID-HAT-GLOCKE : l'accord est écrit, la cloche n'est pas partie", () => {
    const w = mit((welt, kv) => { kv["state:notifv2"] = []; });
    rotMit(w, "ENTSCHEID-HAT-GLOCKE", "genehmigt", "fehlt");
  });

  it("ENTSCHEID-HAT-GLOCKE : un refus sans motif", () => {
    const w = mit((welt, kv) => {
      const a = kv["state:sonstige_antraege"].antraege[0];
      a.status = "abgelehnt"; a.bearbeitungNotiz = "";
      kv["state:notifv2"][0].titel = "Vorschuss-Antrag abgelehnt";
    });
    rotMit(w, "ENTSCHEID-HAT-GLOCKE", "abgelehnt", "leer");
  });

  it("GLOCKE-HAT-EMPFAENGER : une cloche sans adresse", () => {
    const w = mit((welt, kv) => { kv["state:notifv2"].push({ id: "x1", an: "" }); });
    rotMit(w, "GLOCKE-HAT-EMPFAENGER", "x1", "dispo:*");
  });

  it("GLOCKE-HAT-EMPFAENGER : sans Stammdaten il se TAIT au lieu de verdir", () => {
    const w = mit((welt, kv) => { delete kv["app:stammdaten"]; });
    const r = urteil(w, "GLOCKE-HAT-EMPFAENGER");
    expect(r.urteil).toBe("ohne_gegenstand");
    expect(r.grund).toMatch(/nichts gemessen/);
  });

  it("DOPPELBETT-NIE-STUMM : deux hommes, un lit, cinq nuits, pas un mot", () => {
    const w = mit((welt, kv) => { kv["state:unterkunft"][0].belegungen[1].bett = "Z1-A"; });
    rotMit(w, "DOPPELBETT-NIE-STUMM", "Max Mustermann", "Ayse Demir");
  });

  it("DOPPELBETT-NIE-STUMM : le même lit, NOMMÉ au journal, est vert", () => {
    const w = mit((welt, kv) => {
      kv["state:unterkunft"][0].belegungen[1].bett = "Z1-A";
      kv["state:eventlog"].push({ id: "v7", ts: `${TAG}T08:00:00.000Z`, domaene: "unterkunft",
        aktion: "bett_doppelt_belegt", akteur: "Eva Leiter", ref: "u1",
        details: { bett: "Z1-A", haus: "Pension Lindenweg" } });
    });
    expect(urteil(w, "DOPPELBETT-NIE-STUMM").urteil).toBe("gruen");
  });
});

describe("LAUF 4 · le plan lui-même", () => {
  it("PERSON-NICHT-ZWEIMAL : le même homme sur deux chantiers à la même heure", () => {
    const w = mit((welt, kv) => {
      const week = kv[`plan:week:${WOCHE_TAG}`];
      week.blocks.push({
        addr: "Hauptbahnhof West", rechnr: "",
        titles: ["", "", "", "B07", "", "", ""],
        days: [{}, {}, {}, { uhrzeit: "14:00-20:00" }, {}, {}, {}],
        pers: [{ perDay: [{}, {}, {}, { funktion: "SIPO", gemeldet: "Max Mustermann", maId: "m01" }, {}, {}, {}] }],
        mat: [],
      });
    });
    rotMit(w, "PERSON-NICHT-ZWEIMAL", "B05", "B07");
  });

  it("PLAN-KV-UND-TABELLEN-GLEICH : les tables disent une autre heure que le KV", () => {
    // `weekToRows` est la règle de l'app ; elle s'injecte parce que son module
    // tire le stockage. Elle sert ici DEUX fois : à semer les tables (le monde
    // juste) et à les relire (la comparaison).
    const w = beispielWelt();
    const rows = weekToRows(w.kv[`plan:week:${WOCHE_TAG}`]);
    w.tabellen = { schichten: rows.schichten.map((s) => ({ ...s })) };
    expect(urteil(w, "PLAN-KV-UND-TABELLEN-GLEICH", { gesetze: { weekToRows } }).urteil).toBe("gruen");

    w.tabellen.schichten[0].bis = "18:00";
    rotMit(w, "PLAN-KV-UND-TABELLEN-GLEICH", "19:00", "18:00", { gesetze: { weekToRows } });
  });

  it("PLAN-KV-UND-TABELLEN-GLEICH : sans la règle injectée, il se tait", () => {
    const w = beispielWelt();
    w.tabellen = { schichten: [] };
    const r = urteil(w, "PLAN-KV-UND-TABELLEN-GLEICH");
    expect(r.urteil).toBe("ohne_gegenstand");
    expect(r.grund).toMatch(/weekToRows/);
  });
});

describe("LAUF 4 · la confirmation a un sujet", () => {
  it("BESTAETIGUNG-HAT-SUBJEKT : la ligne `undefined_` du monde du banc", () => {
    const w = mit((welt, kv) => {
      // Exactement ce que le banc du 26.11 porte : wKey(undefined, undefined).
      kv["state:conf2"]["undefined_"] = { ts: `${TAG}T17:10:00.000Z`, schichten: {},
        gedeckt: { am: `${TAG}T17:10:00.000Z`, schluessel: [] } };
    });
    rotMit(w, "BESTAETIGUNG-HAT-SUBJEKT", "undefined_", "<wochenTag>_<namensSchluessel>");
  });

  it("BESTAETIGUNG-HAT-SUBJEKT : une ligne sans personne", () => {
    const w = mit((welt, kv) => { kv["state:conf2"][`${WOCHE_TAG}_`] = { ts: `${TAG}T17:10:00.000Z`, schichten: {} }; });
    rotMit(w, "BESTAETIGUNG-HAT-SUBJEKT", `${WOCHE_TAG}_`, "<wochenTag>_<namensSchluessel>");
  });
});

describe("LAUF 4 · les cloches, où qu'elles vivent", () => {
  it("une file de cloches HORS du KV est jugée, pas ignorée", () => {
    // Le monde du banc tient ses cloches dans `zustand.meldungen` : une garde
    // qui n'interrogeait que `state:notifv2` se taisait devant elles.
    const w = beispielWelt();
    w.meldungen = [...w.kv["state:notifv2"], { id: "x9", an: "" }];
    delete w.kv["state:notifv2"];
    rotMit(w, "GLOCKE-HAT-EMPFAENGER", "x9", "dispo:*");
  });

  it("`ma:*` est une adresse que l'app livre — elle ne compte pas pour manquante", () => {
    const w = mit((welt, kv) => {
      kv["state:notifv2"].push({ id: "mn01", an: "ma:*", typ: "schicht_zuweisung",
        titel: "Neue Schicht zugewiesen" });
    });
    expect(urteil(w, "GLOCKE-HAT-EMPFAENGER").urteil).toBe("gruen");
  });
});

describe("LAUF 4 · le monde que le joueur écrit vraiment", () => {
  const PFAD = "docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-2026-11-26.json";

  it("l'instantané du banc se lit SANS conversion, et le moteur le juge", () => {
    if (!existsSync(PFAD)) { expect(true).toBe(true); return; } // le lot K2 ne l'a pas encore posé
    const snap = JSON.parse(readFileSync(PFAD, "utf8"));
    const w = weltAusSchnappschuss(snap);
    expect(w.tag).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(w.uhr).toBeTruthy();
    expect(Object.keys(w.kv).length).toBeGreaterThan(5);
    const vorher = JSON.stringify(w);
    const b = invariantenPruefen(w);
    // Aucun verdict figé ici : ce monde change à chaque tour du joueur. Ce que
    // ce banc garde, c'est que le moteur le LIT — vingt verdicts valides, pas
    // une panne, et le monde intact.
    expect(b.weltFehler).toEqual([]);
    // ENSEMBLE : un verdict pour CHAQUE id du registre, ni manquant ni en trop.
    expect(b.ergebnisse.map((r) => r.id).sort()).toEqual(TOUS_LES_IDS);
    for (const r of b.ergebnisse) {
      expect(["gruen", "rot", "ohne_gegenstand"]).toContain(r.urteil);
      if (r.urteil === "ohne_gegenstand") expect(String(r.grund || "")).not.toMatch(/gescheitert/);
    }
    expect(JSON.stringify(w)).toBe(vorher);
  });
});

describe("LAUF 4 · le rapport du soir", () => {
  it("un rouge bloquant se compte à part, et le texte le dit", () => {
    const w = mit((welt, kv) => { kv["state:ist"][ORTE.einsatzId].bis = "21:00"; });
    const b = invariantenPruefen(w);
    expect(b.zusammen.rot).toBeGreaterThanOrEqual(1);
    expect(b.blockierend.map((r) => r.id)).toContain("IST-SPANNE-GLEICH");
    expect(b.text).toMatch(/blockierend/);
  });

  it("le rapport dit d'où vient chaque loi, pour qu'on sache où aller", () => {
    const b = invariantenPruefen(beispielWelt());
    expect(b.gesetze.istEinsatz).toBe("src/lib/lohn.js:621");
    expect(b.gesetze.weekToRows).toBe("nicht eingespeist");
  });
});
