// ============================================================
//  BANK · K3-LN-NAVI · 30.10.2026 — DIE EINGEGANGENEN LEISTUNGSNACHWEISE,
//  UNTERSCHIEDEN UND EINGEORDNET (Inhaber-Auftrag #43 6534206218).
//
//  Wörtlich : « on doit bien unterscheiden les Leistungsnachweis reçus et ça
//  doit être bien classé... avec un système de recherche.. »
//
//  Diese Bank misst REINE Funktionen auf erfundenen Welten : kein Speicher,
//  kein Browser, keine Uhr. Sie sagt nichts über den Bildschirm — eine Bank
//  ist kein Browser.
//
//  Die Namen sind Bank-Namen („P-…“, „… Muster“) : es kommen keine echten
//  Personen, Kunden oder Baustellen hier herein.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { lnKey } from "../logic.js";
import { postfachRechnen } from "../postfachLage.js";
import {
  postfachLesen, attentenAusPlan, deckung, NICHT_GEMESSEN,
  ACHSE_WOCHE, ACHSE_MONAT, KONTROLLE_OFFEN,
} from "../postfach.js";
import { erwartungenBilden } from "../postfachRadar.js";
import { LNW_VORLAGE_ID } from "../../../lib/lnwVordruck.js";
import { LNW_INFRAGO } from "../../../lib/kunden.js";
import { Z_ARCHIVIERT } from "../../../lib/dokument/objekt.js";
import {
  baustelleIdent,
  quelleVonDossier, quelleGeerbt, quelleMetaVon, quellenZaehler,
  LN_EINGANG_QUELLE, LN_EINGANG_QUELLE_META,
  QUELLE_SAKRA, QUELLE_MITARBEITER, QUELLE_BUERO, QUELLE_DIGITAL, QUELLE_UNBEKANNT,
  eingangsZustand, eingangOffen, eingangsListen, zustandMetaVon,
  LN_EINGANG_ZUSTAND, ZUSTAND_EINGEGANGEN, ZUSTAND_ZUZUORDNEN, ZUSTAND_IN_KORREKTUR,
  ZUSTAND_ABGELEHNT, ZUSTAND_AKZEPTIERT, ZUSTAND_ARCHIVIERT, ZUSTAND_UNBEKANNT,
  kwVonDossier, kwsVonDossier, kwAuswahl,
  gruppenNachBaustelleUndZeitraum,
  eingangSuchHeu, eingangFiltern, luecken, eingangsTafel,
} from "../eingangNavigation.js";
import { kwSchluessel } from "../../gemeinsam/modulNavigation.js";

// ------------------------------------------------------------
//  DIE ERFUNDENEN WELTEN.
// ------------------------------------------------------------
const TAG_A = "28.09-04.10.26";          // ISO-KW 40
const TAG_B = "05.10-11.10.26";          // ISO-KW 41
const mkPers = () => ({ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
function block(titel, anr, kunde) {
  const b = emptyBlock();
  for (const d of [1, 3]) {
    b.titles[d] = titel;
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde, anr };
  }
  b.pers = [mkPers()];
  return b;
}
const woche = (tag, monday) => ({
  tag, monday,
  blocks: [block("P-Baustelle Nord", "A-N1", "P-Kunde Nord"), block("P-Baustelle Sued", "A-S1", "P-Kunde Sued")],
});
const WOCHEN = [
  woche(TAG_A, new Date(2026, 8, 28).toISOString()),
  woche(TAG_B, new Date(2026, 9, 5).toISOString()),
];

/** Die wirkliche Form von `upLn` (MaPlan, App.jsx) : `von`/`bis`/`tage`. */
const upLn = (o) => ({
  fileId: `f-${o.st}-${o.wer}`, fname: "LN-Muster.pdf", ts: "2026-10-28T10:00:00.000Z",
  quelle: "sakra", baustelle: "", anr: "", ...o,
});

// Sechs Einreichungen des klassischen Flusses : zwei Sakra, eine MA, eine
// Büro, eine abgelehnte, eine ohne Datei und ohne Quelle.
const LN_STATE = {
  [lnKey(TAG_A, 0, 1)]: upLn({ st: "hochgeladen", wer: "P-Sakra C", von: "2026-09-29", bis: "2026-09-29", tage: [1], fname: "nord-kw40.pdf" }),
  [lnKey(TAG_A, 0, 3)]: upLn({ st: "geprueft", wer: "P-Sakra C", von: "2026-10-01", bis: "2026-10-01", tage: [3], fname: "nord-geprueft.pdf" }),
  [lnKey(TAG_A, 1, 1)]: upLn({ st: "hochgeladen", quelle: "mitarbeiter", wer: "P-Mitarbeiter A", von: "2026-09-29", bis: "2026-09-29", tage: [1], fname: "sued-ma.pdf" }),
  [lnKey(TAG_A, 1, 3)]: upLn({ st: "abgelehnt", quelle: "mitarbeiter", wer: "P-Mitarbeiter A", motiv: "unleserlich", von: "2026-10-01", bis: "2026-10-01", tage: [3], fname: "sued-abgelehnt.pdf" }),
  [lnKey(TAG_B, 0, 1)]: upLn({ st: "hochgeladen", quelle: "ln_manager", wer: "P-Buero B", von: "2026-10-06", bis: "2026-10-06", tage: [1], fname: "buero-kw41.pdf" }),
};

const welt = (over = {}) => postfachRechnen({ dokumente: [], lnState: LN_STATE, weeks: WOCHEN, ...over });
const dossiers = (over = {}) => welt(over).lesung.dossiers;
const vonId = (liste) => (liste || []).map((d) => d.id).sort();

/** Ein LNW, der IN DER APP entstanden und dort unterschrieben ist : keine
 *  Einreichung von außen, also auch kein Absender (`eingang: null`). */
const dokDigital = {
  id: "dok-digital-1", wurzel: "dok-digital-1", version: 1,
  vorlage: LNW_VORLAGE_ID(LNW_INFRAGO), vorlageVersion: "1",
  baustelle: null, zeitraum: null,
  felder: { lnNr: { wert: "LN-9001", schicht: "plan" } },
  zustand: "Entwurf", erstelltAm: "2026-10-02T08:00:00.000Z",
  unterschriften: [{ zone: "ma", name: "P-Unterzeichner U", zeit: "2026-10-02T09:00:00.000Z", bild: "data:image/png;base64,AAA", maId: null, geraet: null, von: null }],
};

describe("K3-LN-NAVI · die QUELLE eines Eingangs wird gelesen, nie erfunden", () => {
  it("die vier Quellen des Auftrags sind benannt und tragen je einen Satz", () => {
    expect(LN_EINGANG_QUELLE).toEqual([QUELLE_SAKRA, QUELLE_MITARBEITER, QUELLE_BUERO, QUELLE_DIGITAL]);
    for (const q of [...LN_EINGANG_QUELLE, QUELLE_UNBEKANNT]) {
      expect(LN_EINGANG_QUELLE_META[q].label).toBeTruthy();
      expect(LN_EINGANG_QUELLE_META[q].satz.length).toBeGreaterThan(10);
    }
    // Sakra, MA und Büro sind die drei Speicherwörter von `logic.js`.
    expect(quelleVonDossier({ eingang: { quelle: "ln_manager" } })).toBe(QUELLE_BUERO);
    expect(quelleVonDossier({ eingang: { quelle: "mitarbeiter" } })).toBe(QUELLE_MITARBEITER);
    expect(quelleVonDossier({ eingang: { quelle: "sakra" } })).toBe(QUELLE_SAKRA);
  });

  it("die Quellen der erfundenen Welt werden auseinandergehalten", () => {
    const alle = dossiers();
    const je = {};
    for (const d of alle) je[quelleVonDossier(d)] = (je[quelleVonDossier(d)] || 0) + 1;
    expect(je[QUELLE_SAKRA]).toBe(2);
    expect(je[QUELLE_MITARBEITER]).toBe(2);
    expect(je[QUELLE_BUERO]).toBe(1);
    const z = quellenZaehler(alle);
    expect(z.gesamt).toBe(alle.length);
    expect(z[QUELLE_SAKRA] + z[QUELLE_MITARBEITER] + z[QUELLE_BUERO] + z[QUELLE_DIGITAL] + z[QUELLE_UNBEKANNT])
      .toBe(z.gesamt);
  });

  it("ein in der App entstandener LNW ist „Digital“ — keine Einreichung ohne Absender", () => {
    const l = postfachLesen({ dokumente: [dokDigital], klassisch: {}, kaesten: [] });
    expect(l.dossiers.length).toBe(1);
    const d = l.dossiers[0];
    expect(d.eingang).toBeFalsy();
    expect(quelleVonDossier(d)).toBe(QUELLE_DIGITAL);
    expect(quelleMetaVon(QUELLE_DIGITAL).label).toBe("Digital");
  });

  it("eine Quelle, die kein Feld belegt, bleibt unbekannt — kein stummer Rückfall", () => {
    // Kein `eingang`, kein `herkunft`, keine Datei : nichts belegt etwas.
    expect(quelleVonDossier({})).toBe(QUELLE_UNBEKANNT);
    expect(quelleVonDossier(null)).toBe(QUELLE_UNBEKANNT);
    expect(quelleVonDossier({ herkunft: "klassisch", dateien: [] })).toBe(QUELLE_UNBEKANNT);
    expect(quelleMetaVon("etwas-neues").label).toBe("Quelle unbekannt");
  });

  it("die EINE benannte Ausnahme: v1-Einreichung mit Datei und ohne Quelle = Sakra, und sie sagt es an", () => {
    const d = { herkunft: "klassisch", eingang: { quelle: null }, dateien: [{ fileId: "f1", fname: "alt.pdf" }] };
    expect(quelleVonDossier(d)).toBe(QUELLE_SAKRA);
    expect(quelleGeerbt(d)).toBe(true);
    // Eine Quelle, die IM FELD steht, ist nicht geerbt.
    expect(quelleGeerbt({ eingang: { quelle: "sakra" } })).toBe(false);
  });
});

describe("K3-LN-NAVI · jeder Eingang bekommt GENAU EIN Wort", () => {
  it("die Zustände stehen in Arbeitsreihenfolge und tragen je einen Satz", () => {
    expect(LN_EINGANG_ZUSTAND).toEqual([
      ZUSTAND_EINGEGANGEN, ZUSTAND_ZUZUORDNEN, ZUSTAND_IN_KORREKTUR,
      ZUSTAND_ABGELEHNT, ZUSTAND_AKZEPTIERT, ZUSTAND_ARCHIVIERT, ZUSTAND_UNBEKANNT,
    ]);
    for (const z of LN_EINGANG_ZUSTAND) {
      expect(zustandMetaVon(z).label).toBeTruthy();
      expect(zustandMetaVon(z).satz.length).toBeGreaterThan(10);
    }
  });

  it("„eingegangen“ und „akzeptiert“ sind NIE dasselbe Wort", () => {
    const offen = { kontrolle: { stand: "offen" }, baustelleKey: "b1", zeitraumBestaetigt: true };
    const ange = { kontrolle: { stand: "angenommen" }, baustelleKey: "b1", zeitraumBestaetigt: true };
    expect(eingangsZustand(offen)).toBe(ZUSTAND_EINGEGANGEN);
    expect(eingangsZustand(ange)).toBe(ZUSTAND_AKZEPTIERT);
    expect(eingangsZustand(offen)).not.toBe(eingangsZustand(ange));
    expect(eingangOffen(offen)).toBe(true);
    expect(eingangOffen(ange)).toBe(false);
  });

  it("was nicht eingeordnet ist, heißt zuerst „zuzuordnen“ — es zählt für keine Woche", () => {
    expect(eingangsZustand({ kontrolle: { stand: KONTROLLE_OFFEN }, baustelleKey: "", zeitraumBestaetigt: true })).toBe(ZUSTAND_ZUZUORDNEN);
    expect(eingangsZustand({ kontrolle: { stand: KONTROLLE_OFFEN }, baustelleKey: "b1", zeitraumBestaetigt: false })).toBe(ZUSTAND_ZUZUORDNEN);
    // Ein ENTSCHIEDENER Stand bleibt entschieden, auch ohne Zuordnung.
    expect(eingangsZustand({ kontrolle: { stand: "abgelehnt" }, baustelleKey: "" })).toBe(ZUSTAND_ABGELEHNT);
  });

  it("ein Archiv-Zustand schlägt alles, und ein unbekannter Stand heißt unbekannt", () => {
    expect(eingangsZustand({ zustand: Z_ARCHIVIERT, kontrolle: { stand: "angenommen" } })).toBe(ZUSTAND_ARCHIVIERT);
    expect(eingangsZustand({ klassischZustand: Z_ARCHIVIERT, kontrolle: { stand: "offen" } })).toBe(ZUSTAND_ARCHIVIERT);
    expect(eingangsZustand({ kontrolle: { stand: "unbekannt" } })).toBe(ZUSTAND_UNBEKANNT);
    expect(eingangsZustand({ kontrolle: { stand: "" } })).toBe(ZUSTAND_UNBEKANNT);
    expect(eingangsZustand({ kontrolle: { stand: "korrektur" } })).toBe(ZUSTAND_IN_KORREKTUR);
    expect(eingangsZustand(null)).toBe(ZUSTAND_UNBEKANNT);
  });

  it("eine Eingangsliste je Zustand, mit Zählern, und keine Summe über Überschneidungen", () => {
    const alle = dossiers();
    const e = eingangsListen(alle);
    expect(e.gemessen).toBe(true);
    expect(e.listen.map((l) => l.zustand)).toEqual([...LN_EINGANG_ZUSTAND]);
    // Die Zustände schließen sich aus : die Summe ist das Ganze.
    expect(e.listen.reduce((s, l) => s + l.anzahl, 0)).toBe(e.gesamt);
    expect(e.gesamt).toBe(alle.length);
    // Jede Liste nennt ihren Leerzustand, statt nur leer zu sein.
    for (const l of e.listen) expect(l.leerSatz).toContain(l.label);
    expect(e.offen).toBe(e.listen.filter((l) => l.offen).reduce((s, l) => s + l.anzahl, 0));
  });

  it("eine NICHT gelesene Quelle gibt „nicht gemessen“, nie eine Null", () => {
    const e = eingangsListen(null);
    expect(e.gemessen).toBe(false);
    expect(e.grund).toBe(NICHT_GEMESSEN);
    expect(e.listen).toBeNull();
    expect(e.gesamt).toBeNull();
    // Eine TEILWEISE Lesung gibt ihre Listen aus und sagt die Lücke an.
    const t = eingangsListen(dossiers(), { gemessen: false });
    expect(t.gemessen).toBe(false);
    expect(t.grund).toBe(NICHT_GEMESSEN);
    expect(t.listen.length).toBe(LN_EINGANG_ZUSTAND.length);
  });
});

describe("K3-LN-NAVI · eingeordnet nach Baustelle und KW", () => {
  it("die Woche kommt aus dem Leistungszeitraum; ohne ihn aus dem Empfang, und MARKIERT", () => {
    const alle = dossiers();
    const d = alle.find((x) => x.zeitraumBestaetigt);
    expect(kwVonDossier(d).nachEmpfang).toBe(false);
    expect(kwVonDossier(d).schluessel).toMatch(/^\d{4}-W\d{2}$/);
    const ohne = { zeitraumBestaetigt: false, empfangAm: "2026-10-02T08:00:00.000Z" };
    expect(kwVonDossier(ohne)).toMatchObject({ nachEmpfang: true, kw: 40, jahr: 2026 });
    expect(kwVonDossier({})).toBeNull();
  });

  it("ein Zeitraum über zwei Wochen gehört zu BEIDEN", () => {
    const d = { zeitraumBestaetigt: true, zeitraum: { von: "2026-10-01", bis: "2026-10-06" },
      tage: ["2026-10-01", "2026-10-02", "2026-10-05", "2026-10-06"] };
    expect(kwsVonDossier(d)).toEqual(["2026-W40", "2026-W41"]);
  });

  it("Gruppen je Baustelle, darin die Perioden des Postfachs, mit Zählern", () => {
    const g = gruppenNachBaustelleUndZeitraum(dossiers(), { achse: ACHSE_WOCHE });
    expect(g.gemessen).toBe(true);
    expect(g.achse).toBe(ACHSE_WOCHE);
    expect(g.gruppen.length).toBe(2);
    expect(g.gruppen.map((x) => x.baustelle)).toEqual(["P-Baustelle Nord", "P-Baustelle Sued"]);
    for (const x of g.gruppen) {
      expect(x.anzahl).toBeGreaterThan(0);
      // Die zweite Ebene ist NICHT neu geschrieben : es ist `nachZeitraum`.
      expect(x.perioden.achse).toBe(ACHSE_WOCHE);
      expect(x.perioden.gruppen.length).toBeGreaterThan(0);
      for (const p of x.perioden.gruppen) expect(p.schluessel).toMatch(/^\d{4}-W\d{2}$/);
      expect(Object.keys(x.zustaende).sort()).toEqual([...LN_EINGANG_ZUSTAND].sort());
      expect(x.quellen.gesamt).toBe(x.anzahl);
    }
    // DIESELBE Baustelle über zwei Wochen ist EINE Gruppe : Nord trägt
    // KW 40 (Sakra) und KW 41 (Büro), unter zwei Stellungs-Schlüsseln.
    const nord = g.gruppen.find((x) => x.baustelle === "P-Baustelle Nord");
    expect(nord.identGenau).toBe(true);
    expect(nord.baustelleKeys.length).toBe(2);
    expect(nord.perioden.gruppen.map((p) => p.schluessel)).toEqual(["2026-W40", "2026-W41"]);
  });

  it("die Identität einer Baustelle ist Name UND A-Nummer (Entscheidung 24.07)", () => {
    const a = baustelleIdent({ baustelle: "Baustelle  Müster", anr: "a-104", baustelleKey: "w1|0" });
    const b = baustelleIdent({ baustelle: "baustelle muster", anr: "A-104", baustelleKey: "w2|3" });
    expect(a.identGenau).toBe(true);
    expect(a.ident).toBe(b.ident);
    // Fehlt eines von beiden, wird NICHTS zusammengelegt.
    const c = baustelleIdent({ baustelle: "Baustelle Muster", anr: "", baustelleKey: "w1|0" });
    const d = baustelleIdent({ baustelle: "Baustelle Muster", anr: "", baustelleKey: "w2|3" });
    expect(c.identGenau).toBe(false);
    expect(c.ident).not.toBe(d.ident);
    expect(baustelleIdent({})).toBeNull();
  });

  it("der Filter auf die Baustelle-Identität hält ALLE ihre Wochen", () => {
    const alle = dossiers();
    const g = gruppenNachBaustelleUndZeitraum(alle, {});
    const nord = g.gruppen.find((x) => x.baustelle === "P-Baustelle Nord");
    expect(eingangFiltern(alle, { baustelleIdent: nord.ident }).length).toBe(nord.anzahl);
    // Der Stellungs-Schlüssel allein hätte nur eine Woche behalten.
    expect(eingangFiltern(alle, { baustelle: nord.baustelleKeys[0] }).length).toBeLessThan(nord.anzahl);
  });

  it("die vier Achsen von Klausel 266 kommen mit", () => {
    const m = gruppenNachBaustelleUndZeitraum(dossiers(), { achse: ACHSE_MONAT });
    expect(m.achse).toBe(ACHSE_MONAT);
    for (const x of m.gruppen) for (const p of x.perioden.gruppen) expect(p.schluessel).toMatch(/^\d{4}-\d{2}$/);
    // Eine unbekannte Achse fällt auf die Woche zurück, sie leert nichts.
    expect(gruppenNachBaustelleUndZeitraum(dossiers(), { achse: "quatsch" }).achse).toBe(ACHSE_WOCHE);
  });

  it("ohne Baustelle wird getrennt gezeigt und gesagt, nicht verschwiegen", () => {
    const l = postfachLesen({ dokumente: [dokDigital], klassisch: {}, kaesten: [] });
    const g = gruppenNachBaustelleUndZeitraum(l.dossiers, {});
    expect(g.gruppen).toEqual([]);
    expect(g.ohneBaustelle.anzahl).toBe(1);
    expect(g.ohneBaustelle.satz).toContain("keiner Baustelle zugeordnet");
  });

  it("nicht gelesen gibt „nicht gemessen“", () => {
    const g = gruppenNachBaustelleUndZeitraum(null, {});
    expect(g.gemessen).toBe(false);
    expect(g.grund).toBe(NICHT_GEMESSEN);
    expect(g.gruppen).toBeNull();
    expect(kwAuswahl(null)).toBeNull();
    expect(kwAuswahl(dossiers())).toEqual(["2026-W40", "2026-W41"]);
  });
});

describe("K3-LN-NAVI · die Suche findet, was der Inhaber nennt", () => {
  it("Person und Dateiname sind im Heuhaufen — genau das, was `filtern` nicht sah", () => {
    const alle = dossiers();
    const heu = eingangSuchHeu(alle.find((d) => d.eingang && d.eingang.von === "P-Mitarbeiter A"));
    expect(heu).toContain("p-mitarbeiter a");
    expect(heu).toContain(".pdf");
    expect(eingangFiltern(alle, { suche: "P-Mitarbeiter A" }).length).toBe(2);
    expect(vonId(eingangFiltern(alle, { suche: "sued-abgelehnt.pdf" })).length).toBe(1);
  });

  it("Baustelle, Kunde, A-Nummer, Nummer und Zeitraum finden auch", () => {
    const alle = dossiers();
    expect(eingangFiltern(alle, { suche: "Baustelle Nord" }).length).toBeGreaterThan(0);
    expect(eingangFiltern(alle, { suche: "P-Kunde Sued" }).length).toBeGreaterThan(0);
    expect(eingangFiltern(alle, { suche: "A-N1" }).length).toBeGreaterThan(0);
    expect(eingangFiltern(alle, { suche: "2026-09-29" }).length).toBeGreaterThan(0);
    const l = postfachLesen({ dokumente: [dokDigital], klassisch: {}, kaesten: [] });
    expect(eingangFiltern(l.dossiers, { suche: "LN-9001" }).length).toBe(1);
  });

  it("„KW 41“, „kw41“ und „2026-W41“ finden dieselbe Woche", () => {
    const alle = dossiers();
    const n = eingangFiltern(alle, { suche: "2026-KW41" }).length;
    expect(n).toBeGreaterThan(0);
    expect(eingangFiltern(alle, { suche: "kw41" }).length).toBe(n);
    expect(eingangFiltern(alle, { suche: "kw 41" }).length).toBe(n);
  });

  it("mehrere Wörter gelten ZUSAMMEN, nicht als „alles von beidem“", () => {
    const alle = dossiers();
    const beide = eingangFiltern(alle, { suche: "P-Mitarbeiter A kw40" });
    const nurPerson = eingangFiltern(alle, { suche: "P-Mitarbeiter A" });
    expect(beide.length).toBeLessThanOrEqual(nurPerson.length);
    expect(beide.every((d) => kwsVonDossier(d).includes("2026-W40"))).toBe(true);
    // Zwei Wörter, die nie zusammen auftreten, finden nichts — und das ist
    // eine gemessene Leere, keine nicht gelesene Quelle.
    expect(eingangFiltern(alle, { suche: "P-Mitarbeiter A P-Buero B" })).toEqual([]);
  });

  it("ein leeres Kriterium filtert NICHTS, und `null` herein gibt `null` heraus", () => {
    const alle = dossiers();
    expect(eingangFiltern(alle, {}).length).toBe(alle.length);
    expect(eingangFiltern(alle, { suche: "   " }).length).toBe(alle.length);
    expect(eingangFiltern(alle, { quelle: "", kw: "", zustandEingang: "" }).length).toBe(alle.length);
    expect(eingangFiltern(null, { suche: "x" })).toBeNull();
  });
});

describe("K3-LN-NAVI · die Filter des Auftrags: Zustand, Quelle, Baustelle, KW", () => {
  it("nach Quelle", () => {
    const alle = dossiers();
    expect(eingangFiltern(alle, { quelle: QUELLE_MITARBEITER }).length).toBe(2);
    expect(eingangFiltern(alle, { quelle: QUELLE_BUERO }).length).toBe(1);
    expect(eingangFiltern(alle, { quelle: QUELLE_SAKRA }).length).toBe(2);
    expect(eingangFiltern(alle, { quelle: QUELLE_DIGITAL })).toEqual([]);
    expect(eingangFiltern(alle, { quelle: QUELLE_MITARBEITER })
      .every((d) => quelleVonDossier(d) === QUELLE_MITARBEITER)).toBe(true);
  });

  it("nach Zustand des Eingangs", () => {
    const alle = dossiers();
    for (const z of LN_EINGANG_ZUSTAND) {
      const teil = eingangFiltern(alle, { zustandEingang: z });
      expect(teil.every((d) => eingangsZustand(d) === z)).toBe(true);
      expect(teil.length).toBe(eingangsListen(alle).zaehler[z]);
    }
  });

  it("nach KW und nach Baustelle, und die beiden zusammen", () => {
    const alle = dossiers();
    const kw40 = eingangFiltern(alle, { kw: "2026-W40" });
    const kw41 = eingangFiltern(alle, { kw: "2026-W41" });
    expect(kw40.length).toBe(4);
    expect(kw41.length).toBe(1);
    const bk = alle.find((d) => d.baustelle === "P-Baustelle Sued").baustelleKey;
    const sued = eingangFiltern(alle, { baustelle: bk });
    expect(sued.length).toBe(2);
    expect(eingangFiltern(alle, { baustelle: bk, kw: "2026-W41" })).toEqual([]);
  });

  // ------------------------------------------------------------
  //  K4-PRÜFER-12 · #43 6535724555 — DIE ZWEI SCHLÜSSEL, DIE NIE PASSTEN.
  //
  //  Der Schirm bildet den Schlüssel über `kwSchluessel` der GEMEINSAMEN
  //  Komponente; diese Schicht gab ihn in einem eigenen Format. Beide Bänke
  //  waren grün, weil jede nur ihre eigene Seite prüfte. Diese Zusicherung
  //  hält die beiden Seiten aneinander: sie bildet den Schlüssel mit
  //  DERSELBEN Funktion wie der Schirm. Driftet eine der beiden Seiten,
  //  wird sie rot — nicht erst der Bildschirm.
  // ------------------------------------------------------------
  it("der Schlüssel der gemeinsamen Komponente TRIFFT die Woche des Dossiers", () => {
    const alle = dossiers();
    const schirmSchluessel = kwSchluessel({ jahr: 2026, kw: 40 });
    expect(kwAuswahl(alle)).toContain(schirmSchluessel);
    for (const d of alle) {
      for (const s of kwsVonDossier(d)) expect(s).toBe(kwSchluessel(s));
    }
    const treffer = eingangFiltern(alle, { kw: schirmSchluessel });
    expect(treffer.length).toBe(4);
    expect(treffer.every((d) => kwsVonDossier(d).includes(schirmSchluessel))).toBe(true);
  });

  it("die Kriterien des Postfachs wirken unverändert weiter", () => {
    const alle = dossiers();
    // `eingang`, `maStatus`, `herkunft` gehen durch `filtern` — unberührt.
    expect(eingangFiltern(alle, { eingang: "mitarbeiter" }).length).toBe(2);
    expect(eingangFiltern(alle, { herkunft: "klassisch" }).length).toBe(alle.length);
    expect(eingangFiltern(alle, { von: "2026-10-05", bis: "2026-10-11" }).length).toBe(1);
  });
});

describe("K3-LN-NAVI · die Lücken „ohne LN“ je Baustelle und Woche", () => {
  // Vier bestätigte Erwartungen (zwei Wochen, zwei Baustellen) und eine, die
  // nur geplant ist. Gedeckt wird keine : es gibt hier keine Dossiers.
  const schichten = [
    { sid: "s1", baustelleKey: "bk-nord", datum: "2026-09-29", durchgefuehrt: true },
    { sid: "s2", baustelleKey: "bk-nord", datum: "2026-10-06", durchgefuehrt: true },
    { sid: "s3", baustelleKey: "bk-sued", datum: "2026-09-29", durchgefuehrt: true },
    { sid: "s4", baustelleKey: "bk-sued", datum: "2026-10-01", durchgefuehrt: true },
    { sid: "s5", baustelleKey: "bk-sued", datum: "2026-10-02", durchgefuehrt: false },
  ];
  const KAESTEN = [{ key: "bk-nord", titel: "P-Baustelle Nord" }, { key: "bk-sued", titel: "P-Baustelle Sued" }];
  const stand = () => deckung(attentenAusPlan(erwartungenBilden(schichten, []).zeilen), [], {});

  it("jede Lücke steht unter ihrer Baustelle und ihrer Woche", () => {
    const l = luecken(stand(), { kaesten: KAESTEN });
    expect(l.gemessen).toBe(true);
    expect(l.gruppen.map((g) => g.baustelle)).toEqual(["P-Baustelle Nord", "P-Baustelle Sued"]);
    const nord = l.gruppen[0];
    expect(nord.wochen.map((w) => w.schluessel)).toEqual(["2026-W40", "2026-W41"]);
    expect(nord.wochen.map((w) => w.offen)).toEqual([1, 1]);
    const sued = l.gruppen[1];
    expect(sued.wochen.find((w) => w.schluessel === "2026-W40").offen).toBe(2);
    expect(l.gesamtOffen).toBe(4);
    expect(l.gesamtErwartet).toBe(4);
  });

  it("eine bloß GEPLANTE Schicht ist keine Lücke — sie wird getrennt gezählt", () => {
    const l = luecken(stand(), { kaesten: KAESTEN });
    expect(l.gesamtZuBestaetigen).toBe(1);
    const sued = l.gruppen.find((g) => g.baustelleKey === "bk-sued");
    expect(sued.zuBestaetigen).toBe(1);
    // Sie taucht in KEINER Lücken-Liste auf.
    const alleSids = l.gruppen.flatMap((g) => g.wochen.flatMap((w) => w.erwartungen.map((e) => e.sid)));
    expect(alleSids).not.toContain("s5");
    expect(alleSids.sort()).toEqual(["s1", "s2", "s3", "s4"]);
  });

  it("jede Woche sagt ihren Satz, und der Anteil bleibt ungemessen", () => {
    const l = luecken(stand(), { kaesten: KAESTEN });
    expect(l.gruppen[0].wochen[0].satz).toContain("ohne Nachweis");
    // Die Einheit je Kunde/Modell ist nicht entschieden : keine erfundene Quote.
    expect(l.quote).toBeNull();
    expect(l.quoteGrund).toBe(NICHT_GEMESSEN);
  });

  it("eine ungemessene Deckung gibt „nicht gemessen“ — NIE null Lücken", () => {
    for (const roh of [null, undefined, { gemessen: false }, deckung(null, [], {})]) {
      const l = luecken(roh, {});
      expect(l.gemessen).toBe(false);
      expect(l.grund).toBe(NICHT_GEMESSEN);
      expect(l.gruppen).toBeNull();
      expect(l.gesamtOffen).toBeNull();
    }
  });

  it("ein Kasten ohne Titel behält seinen Schlüssel, und ohne Baustelle steht am Ende", () => {
    const s = [{ sid: "s9", baustelleKey: null, datum: "2026-09-29", durchgefuehrt: true },
      { sid: "s8", baustelleKey: "bk-nord", datum: "2026-09-29", durchgefuehrt: true }];
    const l = luecken(deckung(attentenAusPlan(erwartungenBilden(s, []).zeilen), [], {}), { kaesten: null });
    expect(l.gruppen.map((g) => g.ohneBaustelle)).toEqual([false, true]);
    expect(l.gruppen[0].baustelle).toBe("bk-nord");
  });
});

describe("K3-LN-NAVI · die EINE Lesung für den Bildschirm", () => {
  it("ein Aufruf gibt Liste, Zustände, Gruppen, Quellen, KW-Angebot und Lücken", () => {
    const w = welt();
    const t = eingangsTafel(w.lesung, { filter: {}, achse: ACHSE_WOCHE, deckungsStand: w.deck, kaesten: w.kaesten });
    expect(t.gemessen).toBe(true);
    expect(t.gesamt).toBe(w.lesung.dossiers.length);
    expect(t.gezeigt).toBe(t.gesamt);
    expect(t.listen.listen.length).toBe(LN_EINGANG_ZUSTAND.length);
    expect(t.gruppen.gruppen.length).toBe(2);
    expect(t.quellen.gesamt).toBe(t.gesamt);
    expect(t.kwAuswahl).toEqual(["2026-W40", "2026-W41"]);
    // Ohne gelesene Manager-Entscheidungen bleibt die Deckung ungemessen.
    expect(t.luecken.gemessen).toBe(false);
    expect(t.luecken.grund).toBe(NICHT_GEMESSEN);
  });

  it("ein Filter verkleinert die Liste und sagt, wie viel von wie viel", () => {
    const w = welt();
    const t = eingangsTafel(w.lesung, { filter: { quelle: QUELLE_BUERO } });
    expect(t.gezeigt).toBe(1);
    expect(t.gesamt).toBe(w.lesung.dossiers.length);
    // Das KW-Angebot kommt aus der GANZEN Lesung, nicht aus dem Filterrest :
    // sonst verschwindet die Woche, in die man gerade springen will.
    expect(t.kwAuswahl).toEqual(["2026-W40", "2026-W41"]);
  });

  it("keine Lesung gibt „nicht gemessen“ auf der ganzen Linie", () => {
    const t = eingangsTafel(null, {});
    expect(t.gemessen).toBe(false);
    expect(t.grund).toBe(NICHT_GEMESSEN);
    expect(t.dossiers).toBeNull();
    expect(t.listen).toBeNull();
    expect(t.gruppen).toBeNull();
    expect(t.gesamt).toBeNull();
  });
});
