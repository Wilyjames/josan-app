// JOSAN VOLL (Z1, 13.12.2026) — groupe « betrieb » : chaque domaine se reconnaît (de, fr), lit
// welt, dit « nicht gelesen » sans sa source, refuse sans sa vue, et répond en mode Überblick.
// Noms inventés (« Muster », « Beispiel »). Aucune donnée de santé, aucun montant dans les réponses.
import { describe, it, expect, vi, beforeEach } from "vitest";

let karte = {};
vi.mock("../../../schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => karte[k] === "an" }));
vi.mock("../../../roles.js", async (orig) => {
  const o = await orig();
  return { ...o, ansichtenVon: (d) => (d === "ohne" ? ["konto"] : (o.DISPO_ALLOW[d] || [])) };
});

const { wissenStellen } = await import("../stellen.js");
const { DOMAENEN } = await import("../gruppe-betrieb.js");
const { QUELLEN } = await import("../../../../modules/assistent/wissen/quellen-betrieb.js");
const { frageStellen } = await import("../../faktenraum.js");

beforeEach(() => { karte = {}; });

const tage = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const WOCHE = {
  tag: "KW51", monday: "2026-12-14T00:00:00.000Z",
  blocks: [
    { titles: tage((d) => (d < 5 ? "Bahnhof Muster" : "")), spur: "F",
      days: tage((d) => (d < 5 ? { uhrzeit: "06:00-14:00", status: d === 1 ? "Problem" : "", tp: "Tor Nord" } : {})),
      pers: [{ perDay: tage((d) => (d < 5 ? { gemeldet: "Muster Anna", funktion: "SAKRA" } : {})) },
        { perDay: tage((d) => (d < 5 ? { funktion: "SAKRA" } : {})) }] },
    { titles: tage((d) => (d < 5 ? "Gleis Beispiel" : "")), spur: "N",
      days: tage((d) => (d < 5 ? { uhrzeit: "22:00-06:00" } : {})),
      pers: [{ perDay: tage((d) => (d < 5 ? { gemeldet: "Beispiel Ben", funktion: "SIPO" } : {})) }] },
  ],
};

function welt() {
  return {
    jetzt: "2026-12-16T10:00:00",
    data: { weeks: [WOCHE], stammdaten: {} },
    antraege: [
      { id: "u1", typ: "urlaub", name: "Muster Anna", von: "2026-12-21", bis: "2026-12-23", status: "eingereicht" },
      { id: "u2", typ: "urlaub", name: "Beispiel Ben", von: "2026-12-16", bis: "2026-12-18", status: "genehmigt" },
      { id: "k1", typ: "krank", name: "Muster Carl", von: "2026-12-15", bis: "2026-12-17", status: "eingereicht", grund: "GEHEIMER-GRUND" },
      { id: "z1", typ: "reklamation", name: "Muster Anna", datum: "2026-12-10", status: "eingereicht" },
      { id: "z2", typ: "nachmeldung", name: "Beispiel Ben", datum: "2026-12-12", status: "eingereicht" },
    ],
    file: {
      schichtUnbestaetigt: [{ sid: "s1", name: "Muster Anna", baustelle: "Bahnhof Muster", tag: "2026-12-17" }],
      problemSchichten: [{ name: "Bahnhof Muster", tag: 1 }],
      einweisungFehlt: 2,
      todosUeberfaellig: 1,
    },
    wissen: {
      betriebDurchfuehrung: {},
      betriebZeitbefunde: {
        a: { tag: "2026-12-15", person: { name: "Muster Anna" }, praesenz: { status: "anwesend" }, ist: null, ort: null, durchfuehrung: { status: "offen" } },
        b: { tag: "2026-12-14", person: { name: "Beispiel Ben" }, praesenz: { status: "anwesend" }, ist: { von: "07:00", bis: "19:00", abgleich: "offen" }, plan: { von: "07:00", bis: "15:00" }, ort: null },
      },
      betriebSonstigeAntraege: [
        { id: "t1", typ: "tausch", status: "beantragt", name: "Muster Anna" },
        { id: "v1", typ: "vorschuss", status: "pruefung", name: "Beispiel Ben", betrag: 777 },
      ],
      betriebKoordination: {
        todos: [
          { id: "x1", titel: "Muster prüfen", status: "offen", besitzerRolle: "chefin", deadline: "2026-12-10" },
          { id: "x2", titel: "Beispiel klären", status: "blockiert", besitzerRolle: "teamleiter" },
        ],
        berichte: [{ id: "b1", abteilung: "verwaltung", titel: "Wochenbericht Muster", status: "neu" }],
      },
      betriebBautagebuch: [],
      betriebTagesbericht: { tage: [{ datum: "2026-12-01", status: "einsatz", eintraege: [{ erledigt: "Muster" }] }], zuordnungen: [{ gueltig_ab: "2026-01-01", art: "haupt" }] },
      betriebMitteilungen: { ungelesen: 3 },
      betriebPostfach: { ungelesen: 1 },
      betriebGlocke: { ungelesen: 4, kritisch: 1, wichtig: 2 },
    },
  };
}

const BUERO = { drole: "chefin", person: { name: "Muster Anna", maId: "" }, kontoId: "k-1" };
const ohne = (w, pfad) => { const [a, b] = pfad.split("."); if (b) delete w[a][b]; else delete w[a]; return w; };

// id, de, fr, ce qu'on retire pour « nicht gelesen »
const FAELLE = [
  ["meine_schicht", "Wann ist meine nächste Schicht?", "Quand est mon prochain service ?", "data"],
  ["meine_antraege", "Ist mein Urlaub genehmigt?", "Où en est ma demande ?", "antraege"],
  ["schichten_unbesetzt", "Welche Schichten sind unbesetzt?", "Quels postes sont non pourvus ?", "data"],
  ["schichten_problem", "Welche Schichten haben ein Problem?", "Quels problèmes dans le planning ?", "data"],
  ["bestaetigung", "Welche Schichten sind nicht bestätigt?", "Combien de services non confirmés ?", "file"],
  ["zeitbefund", "Welche Ist-Zeiten sind offen?", "Où en sont les feuilles d'heures ?", "wissen.betriebZeitbefunde"],
  ["zeitmeldung", "Welche Reklamationen sind offen?", "Quelles réclamations sont ouvertes ?", "antraege"],
  ["durchfuehrung", "Welche Schichten sind nicht durchgeführt?", "Combien de constats sont ouverts ?", "wissen.betriebDurchfuehrung"],
  ["bautagebuch", "Wie steht das Bautagebuch?", "Quel est l'état du journal de chantier ?", "wissen.betriebBautagebuch"],
  ["mein_tagesbericht", "Wie vollständig ist mein Tagesbericht?", "Mon rapport journalier est-il complet ?", "wissen.betriebTagesbericht"],
  ["abteilungsberichte", "Welche Berichte sind offen?", "Quels rapports des services sont ouverts ?", "wissen.betriebKoordination"],
  ["abwesenheit", "Welche Urlaubsanträge sind offen?", "Quels congés sont en attente ?", "antraege"],
  ["antraege_sonstige", "Welche Schichttausch-Anträge sind offen?", "Combien de demandes d'avance ?", "wissen.betriebSonstigeAntraege"],
  ["aufgaben", "Welche Aufgaben sind überfällig?", "Quelles tâches sont en retard ?", "wissen.betriebKoordination"],
  ["entscheidungsliste", "Was steht in der Entscheidungsliste?", "Que contient la liste des décisions ?", "file"],
  ["einsatzsteuerung", "Was ist in der Einsatzsteuerung zu tun?", "Qu'y a-t-il à faire dans le pilotage ?", "data"],
  ["nachrichten", "Habe ich ungelesene Nachrichten?", "Ai-je des messages non lus ?", "wissen"],
  ["benachrichtigungen", "Wie viele Benachrichtigungen habe ich?", "Combien de notifications ?", "wissen.betriebGlocke"],
  ["wochenplan", "Wie sieht der Wochenplan aus?", "Montre-moi le planning de la semaine", "data"],
];

describe("Josan voll — groupe betrieb", () => {
  it("chaque domaine du groupe a son banc, des objekte dans les six langues, un id unique", () => {
    expect(FAELLE.map((f) => f[0]).sort()).toEqual(DOMAENEN.map((d) => d.id).sort());
    expect(new Set(DOMAENEN.map((d) => d.id)).size).toBe(DOMAENEN.length);
    for (const d of DOMAENEN) for (const l of ["de", "fr", "en", "tr", "pl", "ro"]) expect(d.objekte[l].length, `${d.id}/${l}`).toBeGreaterThan(0);
  });

  for (const [id, de, fr, quelle] of FAELLE) {
    describe(id, () => {
      it("reconnaît la phrase allemande et la phrase française", () => {
        expect(wissenStellen(de, BUERO, welt()).frage).toBe(`wissen:${id}`);
        expect(wissenStellen(fr, BUERO, welt()).frage).toBe(`wissen:${id}`);
      });
      it("lit welt et répond en allemand", () => {
        const e = wissenStellen(de, BUERO, welt());
        expect(e.refus).toBeNull();
        expect(e.antwort.gemessen).toBe(true);
        expect(e.antwort.kopf.length).toBeGreaterThan(5);
        const alles = JSON.stringify(e.antwort);
        expect(alles).not.toMatch(/777|GEHEIMER|Muster Carl|undefined|NaN|\[object/);
      });
      it("dit « nicht gelesen » quand la source manque", () => {
        const e = wissenStellen(de, BUERO, ohne(welt(), quelle));
        expect(e.antwort.gemessen).toBe(false);
        expect(e.antwort.kopf).toMatch(/noch nicht gelesen/);
      });
      it("refuse sans la vue du domaine", () => {
        const d = DOMAENEN.find((x) => x.id === id);
        const e = wissenStellen(de, d.ansicht ? { drole: "ohne" } : { drole: null }, welt());
        expect(e.refus.code).toBe("kein_recht");
        expect(e.antwort).toBeUndefined();
      });
      it("mode Überblick : une tête courte et l'ouvert seulement", () => {
        const d = DOMAENEN.find((x) => x.id === id);
        if (d.ueberblick === false) { expect(d.ueberblick).toBe(false); return; }
        const a = d.leser({ text: de, absichten: ["ueberblick"], zeit: null, drole: "chefin", person: BUERO.person, kontext: BUERO, ueberblick: true }, welt());
        expect(a.gemessen).toBe(true);
        expect(a.kopf).toMatch(/^[^.]+: \d+/);
        expect(a.zeilen.length).toBeGreaterThan(0);
      });
    });
  }

  it("Wochenplan : qui travaille un jour donné, et la Spur N", () => {
    const e = wissenStellen("Wer arbeitet morgen?", BUERO, welt());
    expect(e.antwort.kopf).toBe("Donnerstag, 17.12.: 2 Personen im Einsatz.");
    const n = wissenStellen("Wer arbeitet diese Woche in der Nachtschicht?", BUERO, welt());
    expect(n.antwort.kopf).toMatch(/Nachtschicht.*1 Person/);
  });

  it("Meine Schicht : la prochaine, et le lieu de demain pour le Mitarbeiter", () => {
    const ma = { drole: "lnb", person: { name: "Muster Anna", maId: "" } };
    expect(wissenStellen("Wann ist meine nächste Schicht?", ma, welt()).antwort.kopf).toMatch(/^Deine nächste Schicht: Mittwoch, 16\.12\., 06:00–14:00, Bahnhof Muster \(Frühschicht\)/);
    const wo = wissenStellen("Wo arbeite ich morgen?", ma, welt()).antwort.kopf;
    expect(wo).toMatch(/^Donnerstag, 17\.12\.: .*Bahnhof Muster.*Treffpunkt: Tor Nord/);
    expect(wissenStellen("Wo arbeite ich morgen?", { drole: "lnb", person: { name: "Niemand Muster" } }, welt()).antwort.kopf).toMatch(/keine Schicht/);
  });

  it("Abwesenheit : la Krankmeldung se compte, sans nom ni motif", () => {
    const a = wissenStellen("Welche Urlaubsanträge sind offen?", BUERO, welt()).antwort;
    expect(a.kopf).toMatch(/2 Anträge offen \(1 Urlaub, 1 Krankmeldung\)/);
    expect(a.zeilen.map((z) => z.text)).toContain("Krankmeldungen in Prüfung: 1");
  });

  it("Aperçu sans domaine nommé : « Was ist offen? » rassemble le groupe", () => {
    const e = wissenStellen("Was ist offen?", BUERO, welt());
    expect(e.frage).toBe("wissen:ueberblick");
    const k = e.antwort.zeilen.map((z) => z.text).join(" | ");
    expect(k).toMatch(/Wochenplan: 3 Posten unbesetzt/);
    expect(k).toMatch(/Durchführung:/);
  });

  it("Faktenraum : AUS = refus d'hier ; AN = le domaine répond", () => {
    expect(frageStellen("Wie steht das Bautagebuch?", BUERO, welt()).refus.code).toBe("nicht_erkannt");
    karte["josan:wissen_voll_1213"] = "an";
    const e = frageStellen("Wie steht das Bautagebuch?", BUERO, welt());
    expect(e.antwort && e.antwort.art).toBe("wissen");
  });

  it("les sources ne lèvent jamais : une chute rend null", async () => {
    for (const [name, laden] of Object.entries(QUELLEN)) {
      const r = await laden({ drole: "chefin", kontoId: null });
      expect(r === null || typeof r === "object", name).toBe(true);
    }
  });
});
