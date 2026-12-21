// ============================================================
//  TAGESBERICHT · A+2 — « Meine Daten im Tagesbericht » (Art. 15, 17, 20 DSGVO ; fiche TB.2 FICHE 2).
//  ① rendu RÉEL (react-dom/server) : le sommaire (Hinweis lu, ligne personnelle, Funktionen, Erinnerungen sans
//     « qui », années) ; refus · aucun choix de profil possible à l'écran (ni champ, ni liste, ni paramètre).
//  ② comportement (moteur miniHooks) : sommaire puis année ; korrekturen rendues en clair ; « Verlauf schwärzen »
//     demande confirmation, Abbrechen = aucun appel, oui = soi (profil null) avec la version lue ; refus du
//     serveur → son message ; téléchargement = le JSON reçu, sans ajout.
//  hooks.js et lib/frage.js sont des doubles. Données inventées (aucune personne).
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const D = vi.hoisted(() => ({ summe: null, jahr: null, useAuskunft: null, schwaerzen: null, holen: null, frage: null }));
vi.mock("../hooks.js", () => ({
  useAuskunft: (jahr, opt) => { D.useAuskunft(jahr, opt); return jahr == null ? D.summe : D.jahr; },
  useSchwaerzen: () => ({ schwaerzen: (...a) => D.schwaerzen(...a), laeuft: false, fehler: null }),
  auskunftHolen: (...a) => D.holen(...a),
}));
vi.mock("../../../lib/frage.js", () => ({ frage: (...a) => D.frage(...a) }));

const T1 = "00000000-0000-4000-8000-000000000001";
const SUMME = {
  person: { profil_id: "00000000-0000-4000-8000-0000000000aa", std_von: "08:00:00", std_bis: "16:30:00", farbe: "saphir",
    geaendert_am: "2026-01-01T08:00:00Z", hinweis_fassung: 1, hinweis_am: "2026-11-25T08:00:00Z" },
  zuordnungen: [
    { funktion_id: "f1", funktion: "Disposition", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
    { funktion_id: "f2", funktion: "Archiv", art: "vertretung", gueltig_ab: "2026-02-01", gueltig_bis: "2026-03-31", archiviert: true },
  ],
  jahre: [{ jahr: 2026, tage: 3 }],
  erinnerungen: [{ tag: "2026-11-10", tage: ["2026-11-06", "2026-11-07"], gesendet_am: "2026-11-10T08:40:00Z", kanal: "team", archiviert: false }],
};
const JAHR = {
  jahr: 2026,
  tage: [
    { datum: "2026-11-02", status: "buero", von: "09:00", bis: "17:00", version: 4, nachgetragen: false, geaendert_am: "2026-11-03T10:00:00Z",
      eintraege: [{ thema_id: T1, erledigt: "Touren geplant", geplant: null, zielbezug: null }],
      korrekturen: [
        { feld: "status", vorher: "homeoffice", am: "2026-11-02T15:00:00Z" },
        { feld: "zeit", vorher: { von: "08:30", bis: "16:00" }, am: "2026-11-02T15:00:00Z" },
        { feld: "erledigt", thema_id: T1, am: "2026-11-02T16:00:00Z", art: "text_geaendert" },
      ], erstellt_am: "2026-11-02T09:00:00Z", archiviert: false },
    { datum: "2026-11-03", status: "buero", von: null, bis: null, version: 3, nachgetragen: false, geaendert_am: "2026-11-04T10:00:00Z",
      eintraege: [{ thema_id: T1, erledigt: null, geplant: null, zielbezug: null }],
      korrekturen: [
        { feld: "status", vorher: null, am: "2026-11-03T15:00:00Z" },
        { art: "geschwaerzt", feld: "verlauf", thema_id: null, am: "2026-11-04T09:00:00Z", durch: "selbst" },
        { art: "geschwaerzt", feld: "erledigt", thema_id: T1, am: "2026-11-04T10:00:00Z", durch: "leitung" },
      ], erstellt_am: "2026-11-03T09:00:00Z", archiviert: false },
    { datum: "2026-11-02", status: "einsatz", von: null, bis: null, version: 2, nachgetragen: false, geaendert_am: "2026-11-02T08:00:00Z",
      eintraege: [], korrekturen: [{ feld: "status", vorher: "buero", am: "2026-11-02T08:00:00Z" }], erstellt_am: "2026-11-01T09:00:00Z", archiviert: true },
  ],
  themen: [{ id: T1, funktion_id: "f1", titel: "Touren planen" }],
};
const lesen = (daten, extra = {}) => ({ auskunft: daten, laedt: false, fehler: null, neuLaden: () => {}, ...extra });

beforeEach(() => {
  D.summe = lesen(SUMME); D.jahr = lesen(null); D.useAuskunft = vi.fn();
  D.schwaerzen = vi.fn(async (a) => ({ datum: a.datum, version: a.version + 1, eintraege: [] }));
  D.holen = vi.fn(async () => JSON.parse(JSON.stringify(JAHR)));
  D.frage = vi.fn(async () => true);
});

// ① ------------------------------------------------------------------------------------------------
describe("① rendu réel : le sommaire", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: MeineDaten } = await import("../components/MeineDaten.jsx");
  const html = (p = {}) => renderToStaticMarkup(<MeineDaten {...p} />);
  const nurText = (h) => h.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

  it("titre, phrase d'ouverture, Hinweis lu (date, Fassung), ligne personnelle, Funktionen (archivées comprises), Erinnerungen, années", () => {
    const t = nurText(html());
    expect(t).toContain("Meine Daten im Tagesbericht");
    expect(t).toContain("Hier steht alles, was der Tagesbericht über dich speichert.");
    expect(t).toContain("Datenschutzhinweis gelesen am 25.11.2026 (Fassung 1)");
    expect(t).toContain("Eigene Standardzeit: 08:00–16:30");
    expect(t).toContain("Farbe: Saphir");
    expect(t).toContain("Funktionen");
    expect(t).toContain("Disposition · Hauptfunktion · ab 01.01.2026");
    expect(t).toContain("Archiv · Vertretung · ab 01.02.2026 bis 31.03.2026 · archiviert");
    expect(t).toContain("Erinnerungen");
    expect(t).toContain("10.11.2026 — für 06.11.2026, 07.11.2026 · über Team gesendet");
    expect(t).toContain("Jahr 2026 · 3 Tage");
    expect(t).toContain("Anzeigen");
    expect(t).toContain("Als Datei herunterladen");
    expect(D.useAuskunft).toHaveBeenCalledWith(null, undefined);          // le sommaire
    expect(D.useAuskunft).toHaveBeenCalledWith(null, { an: false });      // l'année : éteinte tant que rien n'est déplié
  });

  it("Hinweis jamais confirmé → « Datenschutzhinweis noch nicht bestätigt »", () => {
    D.summe = lesen({ ...SUMME, person: { ...SUMME.person, hinweis_fassung: null, hinweis_am: null } });
    expect(nurText(html())).toContain("Datenschutzhinweis noch nicht bestätigt");
    D.summe = lesen({ ...SUMME, person: null });
    expect(nurText(html())).toContain("Datenschutzhinweis noch nicht bestätigt");
  });

  it("G1 (R2 de TB.2) : les quittances d'Auftrag (auftrag_quittungen) — jour, fonction, Vertretung, Frist, référence ; jamais un uuid ni l'Abteilung", () => {
    const Q = [
      { auftrag_id: "tba-1a2b3c4d-eins", funktion_id: "f1", funktion: "Disposition", rolle: "kraftstoff", art: "haupt",
        datum: "2026-11-20", am: "2026-11-20T08:10:00Z", frist: "2026-11-26T12:00:00Z" },
      { auftrag_id: "tba-5e6f7a8b-zwei", funktion_id: "f2", funktion: "Archiv", rolle: "kraftstoff", art: "vertretung",
        datum: "2026-11-24", am: "2026-11-24T13:00:00Z", frist: "2026-11-27T12:00:00Z" },
      { auftrag_id: "00000000-0000-4000-8000-0000000000cc", funktion: "Fremd", art: "haupt", datum: "2026-11-25", frist: null },
    ];
    D.summe = lesen({ ...SUMME, auftrag_quittungen: Q });
    const h = html();
    expect(h).toContain('data-anker="tagesbericht.meine-daten.auftraege"');
    const t = nurText(h);
    expect(t).toContain("Aufträge");
    expect(t).toMatch(/20\.11\.2026 — Von dir übernommen · Disposition · Frist: 26\.11\.2026, \d\d:\d\d · Auftrag tba-1a2b3c4d-eins/);
    expect(t).toMatch(/24\.11\.2026 — Von dir übernommen · Archiv · Vertretung · Frist: 27\.11\.2026, \d\d:\d\d · Auftrag tba-5e6f7a8b-zwei/);
    expect(t).toContain("25.11.2026 — Von dir übernommen · Fremd · Frist: —");
    expect(h).not.toContain("0000000000cc");               // jamais un uuid
    expect(t).not.toMatch(/kraftstoff|Kraftstoff|f1|f2/);   // ni Abteilung, ni funktion_id
    expect(t.indexOf("Erinnerungen")).toBeLessThan(t.indexOf("Aufträge"));
    expect(t.indexOf("Aufträge")).toBeLessThan(t.indexOf("Tagesberichte"));
  });

  it("G1 (R2) : sans quittance (section absente ou vide) → aucune section « Aufträge », le rendu d'hier", () => {
    const ohne = html();
    expect(ohne).not.toContain("tagesbericht.meine-daten.auftraege");
    expect(ohne).not.toContain("Aufträge");
    D.summe = lesen({ ...SUMME, auftrag_quittungen: [] });
    expect(html()).toBe(ohne);
  });

  it("refus · lecture refusée (42501 clé AUS) : le message du serveur tel quel", () => {
    D.summe = lesen(null, { fehler: { fehler: "Datenschutz-Funktionen sind ausgeschaltet", code: "42501" } });
    expect(html()).toContain('<p class="tb-fehler" role="alert">Datenschutz-Funktionen sind ausgeschaltet</p>');
  });

  it("refus · pas de choix de profil possible à l'écran : ni champ, ni liste, ni paramètre ; un profil glissé ne change rien", () => {
    const h = html();
    expect(h).not.toMatch(/<(select|input|textarea)\b/);
    expect(h).not.toContain("jw-");                       // pas de JosanWahl non plus
    const avec = html({ profil: "00000000-0000-4000-8000-0000000000bb" });
    expect(avec).toBe(h);
    for (const c of D.useAuskunft.mock.calls) expect(c[0] === null || typeof c[0] === "number").toBe(true);
    const quelle = readFileSync(fileURLToPath(new URL("../components/MeineDaten.jsx", import.meta.url)), "utf8");
    expect(quelle.match(/profil\s*:/g)).toEqual(["profil:"]);   // un seul : « profil: null » (soi)
    expect(quelle).toMatch(/profil: null, datum: tag\.datum, thema_id: null, feld: "verlauf"/);
    expect(quelle).not.toMatch(/dangerouslySetInnerHTML|innerHTML|#[0-9a-fA-F]{3,8}\b|style=\{/);
  });
});

// ② ------------------------------------------------------------------------------------------------
describe("② comportement (miniHooks)", async () => {
  vi.resetModules();
  const { miniReact, rendern, finden, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  const { default: MeineDaten } = await import("../components/MeineDaten.jsx");
  const ruhe = async () => { for (let k = 0; k < 20; k++) await Promise.resolve(); };
  const anker = (b, a) => finden(b, "data-anker", a);
  beforeEach(() => { zuruecksetzen(); });

  async function aufklappen(e, jahrDaten = JAHR) {
    let b = await rendern(e, R);
    expect(anker(b, "tagesbericht.meine-daten.anzeigen")[0].props["aria-expanded"]).toBe(false);
    anker(b, "tagesbericht.meine-daten.anzeigen")[0].props.onClick();
    D.jahr = lesen(jahrDaten);
    b = await rendern(e, R);
    return b;
  }

  it("sommaire puis année : « Anzeigen » lit l'année (useAuskunft(2026)), les jours et leurs entrées s'affichent", async () => {
    const e = <MeineDaten />;
    const b = await aufklappen(e);
    expect(D.useAuskunft).toHaveBeenCalledWith(2026, { an: true });
    expect(anker(b, "tagesbericht.meine-daten.anzeigen")[0].props["aria-expanded"]).toBe(true);
    const tage = finden(b, "className", "tb-meine-daten-tag");
    expect(tage).toHaveLength(3);
    expect(text(tage[0])).toContain("02.11.2026");
    expect(text(tage[0])).toContain("Büro · 09:00–17:00");
    expect(text(tage[0])).toContain("Touren planen");
    expect(text(tage[0])).toContain("Touren geplant");
    expect(text(tage[2])).toContain("archiviert");
  });

  it("korrekturen rendues en clair — et jamais un ancien texte", async () => {
    const b = await aufklappen(<MeineDaten />);
    const vermerke = finden(b, "className", (c) => String(c).startsWith("tb-korrektur")).map((n) => [n.props.className, text(n)]);
    expect(vermerke).toEqual([
      ["tb-korrektur", "Status geändert, vorher: Homeoffice · 02.11.2026"],
      ["tb-korrektur", "Zeit geändert, vorher: 08:30–16:00 · 02.11.2026"],
      ["tb-korrektur", "Text geändert (alter Text nicht aufbewahrt) — Touren planen · Erledigt — was genau? Ergebnis? · 02.11.2026"],
      ["tb-korrektur", "Status geändert, vorher: — · 03.11.2026"],
      ["tb-korrektur tb-korrektur--geschwaerzt", "Geschwärzt am 04.11.2026 — von dir (Verlauf)"],
      ["tb-korrektur tb-korrektur--geschwaerzt", "Geschwärzt am 04.11.2026 — von der Geschäftsführung (Touren planen · Erledigt — was genau? Ergebnis?)"],
      ["tb-korrektur", "Status geändert, vorher: Büro · 02.11.2026"],
    ]);
  });

  it("« Verlauf schwärzen » seulement sur un jour non archivé qui a encore une ancienne valeur", async () => {
    const b = await aufklappen(<MeineDaten />);
    const knoepfe = anker(b, "tagesbericht.meine-daten.verlauf");
    expect(knoepfe).toHaveLength(1);
    expect(text(knoepfe[0])).toBe("Verlauf schwärzen");
    expect(knoepfe[0].props.className).toBe("tb-schwaerzen");
  });

  it("« Verlauf schwärzen » demande confirmation ; Abbrechen = aucun appel", async () => {
    D.frage = vi.fn(async () => false);
    const b = await aufklappen(<MeineDaten />);
    anker(b, "tagesbericht.meine-daten.verlauf")[0].props.onClick(); await ruhe();
    expect(D.frage).toHaveBeenCalledTimes(1);
    expect(D.frage.mock.calls[0][0]).toMatchObject({
      titel: "Verlauf dieses Tages schwärzen?",
      text: "Frühere Status- und Zeitangaben dieses Tages werden endgültig gelöscht. Der Vermerk „geschwärzt“ bleibt.",
      okLabel: "Schwärzen", abbrechenLabel: "Abbrechen",
    });
    expect(D.schwaerzen).not.toHaveBeenCalled();
  });

  it("confirmé : schwärzen SOI (profil null), feld « verlauf », sans tâche, avec la version lue", async () => {
    const b = await aufklappen(<MeineDaten />);
    anker(b, "tagesbericht.meine-daten.verlauf")[0].props.onClick(); await ruhe();
    expect(D.schwaerzen).toHaveBeenCalledWith({ profil: null, datum: "2026-11-02", thema_id: null, feld: "verlauf", version: 4 });
  });

  it("refus · le serveur refuse (40001) : son message tel quel, sous le jour", async () => {
    D.schwaerzen = vi.fn(async () => ({ fehler: "Ein anderes Gerät war schneller — bitte neu laden", code: "40001" }));
    const e = <MeineDaten />;
    let b = await aufklappen(e);
    anker(b, "tagesbericht.meine-daten.verlauf")[0].props.onClick(); await ruhe();
    b = await rendern(e, R);
    const tag = finden(b, "data-datum", "2026-11-02")[0];
    expect(text(finden(tag, "role", "alert")[0])).toBe("Ein anderes Gerät war schneller — bitte neu laden");
  });

  it("DSGVO2 · le texte du champ retiré de l'éditeur reste rendu dans l'Auskunft (Art. 15) et dans le fichier (Art. 20)", async () => {
    const mit = JSON.parse(JSON.stringify(JAHR));
    mit.tage[0].eintraege[0].zielbezug = "Alter Text im Feld 51";
    D.holen = vi.fn(async () => JSON.parse(JSON.stringify(mit)));
    const datei = vi.fn();
    const e = <MeineDaten herunterladen={datei} />;
    const b = await aufklappen(e, mit);
    const tag = finden(b, "className", "tb-meine-daten-tag")[0];
    expect(text(tag)).toContain("Zielbezug & Hindernisse");
    expect(text(tag)).toContain("Alter Text im Feld 51");
    anker(b, "tagesbericht.meine-daten.datei")[0].props.onClick(); await ruhe();
    expect(JSON.parse(datei.mock.calls[0][1]).tage[0].eintraege[0].zielbezug).toBe("Alter Text im Feld 51");
  });

  it("téléchargement = le JSON reçu, sans ajout", async () => {
    const datei = vi.fn();
    const e = <MeineDaten herunterladen={datei} />;
    const b = await rendern(e, R);
    anker(b, "tagesbericht.meine-daten.datei")[0].props.onClick(); await ruhe();
    expect(D.holen).toHaveBeenCalledWith(2026);
    expect(datei).toHaveBeenCalledTimes(1);
    const [name, inhalt] = datei.mock.calls[0];
    expect(name).toBe("tagesbericht-meine-daten-2026.json");
    expect(JSON.parse(inhalt)).toEqual(JAHR);
    expect(inhalt).toBe(JSON.stringify(JAHR, null, 2));
  });

  it("k97p R2 · « Überblick als Datei herunterladen » : le sommaire déjà chargé, tel quel, quittances comprises ; aucune lecture de plus", async () => {
    const Q = [{ auftrag_id: "tba-test-00000001", funktion_id: "tank", funktion: "Tank", rolle: "kraftstoff", art: "vertretung",
      datum: "2026-11-24", am: "2026-11-24T09:00:00Z", frist: "2026-11-26T11:00:00Z" }];
    const UEBER = { ...SUMME, auftrag_quittungen: Q };
    D.summe = lesen(UEBER);
    const datei = vi.fn();
    const e = <MeineDaten herunterladen={datei} />;
    const b = await rendern(e, R);
    const k = anker(b, "tagesbericht.meine-daten.datei-ueberblick")[0];
    expect(text(k)).toBe("Überblick als Datei herunterladen");
    k.props.onClick(); await ruhe();
    expect(D.holen).not.toHaveBeenCalled();
    expect(datei).toHaveBeenCalledTimes(1);
    const [name, inhalt] = datei.mock.calls[0];
    expect(name).toBe("tagesbericht-meine-daten-ueberblick.json");
    expect(inhalt).toBe(JSON.stringify(UEBER, null, 2));
    expect(JSON.parse(inhalt).auftrag_quittungen).toEqual(Q);
  });

  it("refus · le téléchargement ne se lit pas (42501) : le message du serveur, aucun fichier", async () => {
    D.holen = vi.fn(async () => ({ fehler: "Datenschutz-Funktionen sind ausgeschaltet", code: "42501" }));
    const datei = vi.fn();
    const e = <MeineDaten herunterladen={datei} />;
    let b = await rendern(e, R);
    anker(b, "tagesbericht.meine-daten.datei")[0].props.onClick(); await ruhe();
    b = await rendern(e, R);
    expect(datei).not.toHaveBeenCalled();
    expect(text(finden(b, "role", "alert")[0])).toBe("Datenschutz-Funktionen sind ausgeschaltet");
  });
});
