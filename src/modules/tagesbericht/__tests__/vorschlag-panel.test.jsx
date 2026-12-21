// ============================================================
//  TAGESBERICHT · F2 — le panneau « Aus dem Cockpit » et la marque « aus Vorschlag » (client, clé tagesbericht:vorschlag).
//  ① rendu réel (react-dom/server) :
//     · clé AUS (absente, « aus », autre valeur, clé sans module) : le TagEditor d'hier, MÊMES OCTETS que sans carte,
//       aucun hook du Vorschlag appelé, aucune requête ;
//     · AN : le panneau replié (« Vorschlag ansehen »), étiquette « Vorschlag – nicht gespeichert », rien demandé au
//       serveur avant l'ouverture ; refus · lecture (GF), jour futur, J−8, jour Krank / Urlaub / Frei → aucun panneau.
//  ② comportement (moteur miniHooks, sans navigateur) :
//     · ouvert : les comptes, « nicht gelesen » (jamais « 0 »), lu et vide, gesperrt, abgewaehlt + « Wieder einschalten » ;
//     · « Übernehmen » sans tâche reliée : il faut choisir la tâche (JosanWahl) ; « Weg » écarte la ligne ;
//     · dans le TagEditor : « Übernehmen » écrit dans le brouillon SEULEMENT (statut, Von, Bis jamais touchés), un champ
//       rempli reçoit une ligne de plus (« Anhängen »), l'envoi est celui d'une frappe ; la marque part APRÈS
//       l'enregistrement, la pastille « aus Vorschlag » se voit ; une frappe → « vorschlag_bearbeitet » ;
//     · « Geplant » d'hier → « Erledigt » ou « Noch offen » (geplant_uebernommen) ; « Vorschlag abschalten » (Art. 21).
//  hooks.js est un double. Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const D = vi.hoisted(() => ({ schreib: null, vorschlag: null, useVorschlag: null, useHerkunft: null, setzen: null, abwaehlen: null, herkunft: null, frage: null }));
vi.mock("../hooks.js", () => ({
  useTagSpeichern: () => ({ speichern: (...a) => D.schreib(...a), laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  tagesberichtNeuLaden: () => Promise.resolve(),
  useVorschlag: (...a) => { D.useVorschlag(...a); return (a[1] && a[1].an) ? D.vorschlag : { vorschlag: null, laedt: false, fehler: null, neuLaden: () => {} }; },
  useHerkunft: (...a) => { D.useHerkunft(...a); return { herkunft: (a[1] && a[1].an) ? D.herkunft : null, laedt: false, fehler: null, setzen: D.setzen, abwaehlen: D.abwaehlen, laeuft: false }; },
}));
vi.mock("../../../lib/frage.js", () => ({ frage: (...a) => D.frage(...a) }));

import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { TAGESBERICHT_SCHALTER } from "../konstanten.js";
import { VORSCHLAG_SCHALTER } from "../schalter.js";

const T1 = "00000000-0000-4000-8000-000000002801", T2 = "00000000-0000-4000-8000-000000002802";
const HEUTE = new Date("2026-11-24T10:00:00Z");   // mardi 24.11.2026 (Berlin)
const DI = "2026-11-24", MO = "2026-11-23";
function bericht(tage = []) {
  return {
    profil_id: "00000000-0000-4000-8000-0000000028aa",
    standard: { von: "09:00", bis: "17:30" }, person: null,
    funktionen: [{ id: "tank", name: "Tank", position: 1 }],
    zuordnungen: [{ funktion_id: "tank", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null }],
    themen: [
      { id: T1, funktion_id: "tank", titel: "Tankkarten prüfen", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null },
      { id: T2, funktion_id: "tank", titel: "Belege abgleichen", position: 2, gueltig_ab: "2026-01-01", gueltig_bis: null },
    ],
    tage, vertretung_aktiv: [],
  };
}
const GESTERN = { datum: MO, status: "buero", von: null, bis: null, version: 2, nachgetragen: false, geaendert_am: "2026-11-23T16:00:00Z",
  eintraege: [{ thema_id: T1, erledigt: null, geplant: "Karten der KW 48 prüfen", zielbezug: null }] };
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
const MODUL = { [TAGESBERICHT_SCHALTER]: "an" };
const AN = { ...MODUL, [VORSCHLAG_SCHALTER]: "an" };
const VORSCHLAG = {
  datum: DI, abgewaehlt: false, gesperrt: false,
  letzter_tag: { datum: MO, geplant: 1 },
  verlauf: { anzahl: 17, gruppen: [
    { rolle: "verwaltung", domaene: "planung", anzahl: 14, aktionen: [{ aktion: "schicht_zugewiesen", anzahl: 9 }], thema_id: T2 },
    { rolle: "verwaltung", domaene: "material", anzahl: 3, aktionen: [], thema_id: null },
  ] },
  auftragsbuch: null,
};
const vorschlagVon = (v) => ({ vorschlag: v, laedt: false, fehler: null, neuLaden: () => {} });

beforeEach(() => {
  D.useVorschlag = vi.fn(); D.useHerkunft = vi.fn();
  D.setzen = vi.fn(async (a) => ({ datum: DI, thema_id: a.thema_id, herkunft: { [a.feld]: a.wert } }));
  D.abwaehlen = vi.fn(async (aus) => ({ abgewaehlt: aus }));
  D.vorschlag = vorschlagVon(VORSCHLAG); D.herkunft = null; D.frage = vi.fn(async () => true);
  D.schreib = vi.fn(async ({ datum, tag, version }) => ({ datum, status: tag.status, von: tag.von, bis: tag.bis, version: (version || 0) + 1,
    nachgetragen: false, geaendert_am: "2026-11-24T10:00:00Z", eintraege: tag.eintraege }));
});
afterEach(() => { karte(undefined); });

// ① ------------------------------------------------------------------------------------------------
describe("① rendu réel : clé AUS = l'éditeur d'hier ; AN = le panneau replié", async () => {
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { default: TagEditor } = await import("../components/TagEditor.jsx");
  const html = (datum = DI, extra = {}, tage = [GESTERN]) => renderToStaticMarkup(<TagEditor bericht={bericht(tage)} datum={datum} onGespeichert={() => {}} {...extra} />);
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(HEUTE); });
  afterEach(() => { vi.useRealTimers(); });

  it("clé AUS (absente, « aus », autre valeur, sans module) : mêmes octets que sans carte, aucun hook du Vorschlag", () => {
    karte(undefined);
    const gestern = html();
    for (const k of [MODUL, { ...MODUL, [VORSCHLAG_SCHALTER]: "aus" }, { ...MODUL, [VORSCHLAG_SCHALTER]: "ja" }, { [VORSCHLAG_SCHALTER]: "an" }]) {
      karte(k);
      expect(html(), JSON.stringify(k)).toBe(gestern);
    }
    expect(gestern).not.toMatch(/tb-vorschlag|tb-herkunft|Aus dem Cockpit/);
    expect(D.useVorschlag).not.toHaveBeenCalled();
    expect(D.useHerkunft).not.toHaveBeenCalled();
  });

  it("AN : le panneau replié, l'étiquette, rien demandé au serveur avant l'ouverture ; jamais un <select> natif", () => {
    karte(AN);
    const h = html();
    expect(h).toContain('class="tb-vorschlag"');
    expect(h).toContain(">Aus dem Cockpit</h3>");
    expect(h).toContain("Vorschlag – nicht gespeichert");
    expect(h).toContain(">Vorschlag ansehen</button>");
    expect(h).toContain('aria-expanded="false"');
    expect(h).not.toContain("<select");
    expect(D.useVorschlag.mock.calls.every((c) => c[1] && c[1].an === false)).toBe(true);
    // le panneau est au-dessus des tâches
    expect(h.indexOf("tb-vorschlag")).toBeLessThan(h.indexOf("tb-funktion"));
  });

  it("refus · lecture (GF), jour futur, J−8, jour Krank / Urlaub / Frei : aucun panneau", () => {
    karte(AN);
    expect(html(DI, { nurLesen: true })).not.toContain("tb-vorschlag");
    expect(html("2026-11-25")).not.toContain("tb-vorschlag");
    expect(html("2026-11-16")).not.toContain("tb-vorschlag");   // J−8
    expect(html("2026-11-17")).toContain("tb-vorschlag");       // J−7
    for (const status of ["krank", "urlaub", "frei"]) {
      const tag = { ...GESTERN, datum: DI, status, eintraege: [] };
      expect(html(DI, {}, [tag]), status).not.toContain("tb-vorschlag");
    }
  });
});

// ② ------------------------------------------------------------------------------------------------
describe("② comportement (miniHooks)", async () => {
  vi.resetModules();
  const { miniReact, rendern, text, zuruecksetzen } = await import("../../anforderungen/__tests__/miniHooks.js");
  vi.doMock("react", async () => miniReact(await vi.importActual("react")));
  const R = await import("react");
  const { default: TagEditor } = await import("../components/TagEditor.jsx");
  const { default: VorschlagPanel } = await import("../components/VorschlagPanel.jsx");
  const { verlaufZeile, kurzDatum } = await import("../vorschlag.js");
  const { schalterLeserSetzen: karteSetzen } = await import("../../../lib/schalterKarte.js");
  const { themenAmTag } = await import("../logic.js");

  const ruhe = async () => { for (let k = 0; k < 20; k++) await Promise.resolve(); };
  const alle = (b, pred) => { const r = []; const geh = (n) => { if (Array.isArray(n)) return n.forEach(geh); if (!n || typeof n !== "object") return; if (pred(n)) r.push(n); (n.kinder || []).forEach(geh); }; geh(b); return r; };
  const knoepfe = (b, wort) => alle(b, (n) => n.type === "button" && text(n).trim() === wort);
  const knopf = (b, wort) => { const k = knoepfe(b, wort); expect(k.length, wort).toBeGreaterThan(0); return k[0]; };
  const feld = (b, themaId, key) => alle(b, (n) => n.type === "textarea" && String(n.props.id).endsWith("-" + themaId + "-" + key))[0];
  const zeilen = (b) => alle(b, (n) => n.props && n.props.className === "tb-vorschlag-zeile");
  const alles = (b) => text(b);

  beforeEach(() => {
    zuruecksetzen(); vi.useFakeTimers(); vi.setSystemTime(HEUTE); karteSetzen(() => AN);
    vi.stubGlobal("document", { addEventListener() {}, removeEventListener() {} });
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); karteSetzen(null); });

  const panel = (onUebernehmen = vi.fn(), entwurf = { eintraege: {} }) => {
    const b = bericht([GESTERN]);
    return <VorschlagPanel datum={DI} bericht={b} bloecke={themenAmTag(b, DI)} entwurf={entwurf} onUebernehmen={onUebernehmen} />;
  };

  it("la ligne décrit, ne juge pas ; la date courte", () => {
    expect(verlaufZeile(VORSCHLAG.verlauf.gruppen[1])).toBe("Material: 3 Vorgänge im Cockpit");
    expect(verlaufZeile({ rolle: "verwaltung", domaene: "planung", anzahl: 1, aktionen: [] })).toBe("Einsatzplanung: 1 Vorgang im Cockpit");
    expect(verlaufZeile(VORSCHLAG.verlauf.gruppen[0])).toMatch(/^Einsatzplanung: 14 Vorgänge im Cockpit \(.+ 9\)$/);
    expect(verlaufZeile(VORSCHLAG.verlauf.gruppen[0])).not.toMatch(/abgeschlossen|erledigt|fertig/i);
    expect(kurzDatum(MO)).toMatch(/^Mo 23\.11\.$/);
  });

  it("ouvert : comptes, tâche reliée nommée, « nicht gelesen » (jamais 0), le Geplant d'hier lu dans SON rapport", async () => {
    const e = panel();
    let b = await rendern(e, R);
    expect(zeilen(b)).toHaveLength(0);
    knopf(b, "Vorschlag ansehen").props.onClick();
    b = await rendern(e, R);
    expect(D.useVorschlag.mock.calls.at(-1)).toEqual([DI, { an: true }]);
    const t = alles(b);
    expect(t).toContain("Seit deinem letzten Bericht (Mo 23.11.)");
    expect(t).toContain("Karten der KW 48 prüfen");
    expect(t).toContain("Einsatzplanung: 14 Vorgänge im Cockpit");
    expect(t).toContain("für: Belege abgleichen");
    expect(t).toContain("Aufträge an Josan: nicht gelesen");
    expect(t).not.toMatch(/Josan[^.]*: 0/);
    expect(zeilen(b)).toHaveLength(3);   // Geplant d'hier + 2 groupes
    D.vorschlag = vorschlagVon({ ...VORSCHLAG, verlauf: null, auftragsbuch: { erledigt: 0 } });
    b = await rendern(e, R);
    expect(alles(b)).toContain("Cockpit-Verlauf: nicht gelesen");
    expect(alles(b)).toContain("An diesem Tag keine erledigten Aufträge an Josan");
    D.vorschlag = vorschlagVon({ ...VORSCHLAG, verlauf: { anzahl: 0, gruppen: [] } });
    b = await rendern(e, R);
    expect(alles(b)).toContain("An diesem Tag keine Vorgänge im Cockpit erfasst");
  });

  it("r1 · l'affichage ne nomme JAMAIS un code hors liste (paie, inconnu) ni un domaine / profil hors liste", async () => {
    const { VORSCHLAG_AKTIONEN } = await import("../vorschlag.js");
    const fautif = { anzahl: 12, gruppen: [
      { rolle: "verwaltung", domaene: "planung", anzahl: 8, thema_id: T2, aktionen: [
        { aktion: "lohnabzug", anzahl: 3 }, { aktion: "lohn_export", anzahl: 2 }, { aktion: "schicht_neu", anzahl: 2 },
        { aktion: "schicht_zugewiesen", anzahl: 1 }] },
      { rolle: "verwaltung", domaene: "lohn", anzahl: 2, thema_id: null, aktionen: [{ aktion: "schicht_geaendert", anzahl: 2 }] },
      { rolle: "lohn", domaene: "planung", anzahl: 2, thema_id: null, aktionen: [{ aktion: "schicht_geaendert", anzahl: 2 }] },
    ] };
    expect(VORSCHLAG_AKTIONEN).not.toContain("lohnabzug");
    expect(verlaufZeile(fautif.gruppen[0])).toBe("Einsatzplanung: 8 Vorgänge im Cockpit (Schicht zugewiesen 1)");
    expect(verlaufZeile(fautif.gruppen[1]), "domaine hors liste").toBeNull();
    expect(verlaufZeile(fautif.gruppen[2]), "profil hors liste").toBeNull();
    D.vorschlag = vorschlagVon({ ...VORSCHLAG, verlauf: fautif });
    const e = panel();
    let b = await rendern(e, R);
    knopf(b, "Vorschlag ansehen").props.onClick();
    b = await rendern(e, R);
    const t = alles(b);
    for (const w of ["lohn", "Lohn", "schicht_neu", "Schicht neu", "export", "Abzug"]) expect(t, w).not.toContain(w);
    expect(zeilen(b)).toHaveLength(2);   // Geplant d'hier + la seule ligne nommable
    D.vorschlag = vorschlagVon({ ...VORSCHLAG, verlauf: { anzahl: 2, gruppen: [fautif.gruppen[1]] } });
    b = await rendern(e, R);
    expect(alles(b), "rien de nommable : « keine Vorgänge »").toContain("An diesem Tag keine Vorgänge im Cockpit erfasst");
  });

  it("schicht sans heures : même si le serveur rendait des heures, le panneau ne montre qu'un NOMBRE d'actes schicht_*", async () => {
    const mitStunden = { anzahl: 5, gruppen: [{ rolle: "verwaltung", domaene: "planung", anzahl: 5, thema_id: T2,
      beginn: "08:00", ende: "16:30", stunden: 7.5, minuten: 450, dauer: "PT7H30M", von: "2026-11-24T07:00:00Z",
      aktionen: [{ aktion: "schicht_zugewiesen", anzahl: 2, beginn: "06:45", ende: "15:15", stunden: 8.5 },
        { aktion: "schicht_geaendert", anzahl: 1, dauer: "PT8H" }, { aktion: "schicht_entfernt", anzahl: 1, minuten: 90 }] }] };
    const z = verlaufZeile(mitStunden.gruppen[0]);
    expect(z).toBe("Einsatzplanung: 5 Vorgänge im Cockpit (Schicht zugewiesen 2 · Schicht geändert 1 · Schicht entfernt 1)");
    D.vorschlag = vorschlagVon({ ...VORSCHLAG, letzter_tag: null, verlauf: mitStunden });
    const e = panel();
    let b = await rendern(e, R);
    knopf(b, "Vorschlag ansehen").props.onClick();
    b = await rendern(e, R);
    const t = alles(b);
    expect(t).toContain(z);
    expect(t, "aucune heure").not.toMatch(/\d{1,2}:\d{2}/);
    for (const w of ["7.5", "7,5", "8.5", "450", "90", "PT", "Std", "Min", "Uhr", "Beginn", "Ende", "Stunden", "Dauer"]) expect(t, w).not.toContain(w);
  });

  it("gesperrt et abgewaehlt : aucune ligne ; « Wieder einschalten » → abwaehlen(false)", async () => {
    const e = panel();
    let b = await rendern(e, R);
    knopf(b, "Vorschlag ansehen").props.onClick();
    D.vorschlag = vorschlagVon({ datum: DI, abgewaehlt: false, gesperrt: true });
    b = await rendern(e, R);
    expect(zeilen(b)).toHaveLength(0);
    expect(alles(b)).toContain("An diesem Tag gibt es keinen Vorschlag.");
    D.vorschlag = vorschlagVon({ datum: DI, abgewaehlt: true, gesperrt: false });
    b = await rendern(e, R);
    expect(zeilen(b)).toHaveLength(0);
    knopf(b, "Wieder einschalten").props.onClick(); await ruhe();
    expect(D.abwaehlen).toHaveBeenCalledWith(false);
  });

  it("« Übernehmen » : avec la tâche reliée ; sans, il faut la choisir ; « Weg » écarte ; « Vorschlag abschalten » (Art. 21)", async () => {
    const auf = vi.fn();
    const e = panel(auf);
    let b = await rendern(e, R);
    knopf(b, "Vorschlag ansehen").props.onClick();
    b = await rendern(e, R);
    const [, planung, material] = zeilen(b);
    knoepfe(planung, "Übernehmen")[0].props.onClick();
    expect(auf).toHaveBeenLastCalledWith(T2, "erledigt", expect.stringMatching(/^Einsatzplanung: 14 Vorgänge im Cockpit/), "vorschlag");
    const ohne = knoepfe(material, "Übernehmen")[0];
    expect(ohne.props.disabled).toBe(true);
    expect(ohne.props.title, "S38 : un bouton désactivé dit pourquoi").toBe("Bitte zuerst eine Aufgabe wählen");
    expect(knoepfe(planung, "Übernehmen")[0].props.title, "actif : aucun title (undefined, pas \"\")").toBeUndefined();
    // TB-3 (décision TB.2 n° 3) : au doigt, le motif se lit en ligne visible (même texte), nommée par le bouton fermé
    const grund = alle(material, (n) => n.type === "span" && n.props.className === "tb-hinweis");
    expect(grund, "une ligne visible sous le bouton fermé").toHaveLength(1);
    expect(text(grund[0])).toBe("Bitte zuerst eine Aufgabe wählen");
    expect(grund[0].props.id).toMatch(/-grund$/);
    expect(ohne.props["aria-describedby"]).toBe(grund[0].props.id);
    expect(knoepfe(planung, "Übernehmen")[0].props["aria-describedby"], "ouvert : aucun describedby").toBeUndefined();
    expect(alle(planung, (n) => n.props && n.props["data-anker"] === "tagesbericht.vorschlag.grund"), "ouvert : aucune ligne").toHaveLength(0);
    ohne.props.onClick();
    expect(auf).toHaveBeenCalledTimes(1);
    b = await rendern(e, R);
    // la tâche choisie par JosanWahl
    const wahl = alle(zeilen(b).at(-1), (n) => n.type === "button" && String(n.props.id || "").endsWith("-ziel"))[0];
    wahl.props.onClick();
    b = await rendern(e, R, 1);
    const option = alle(b, (n) => n.props && n.props.role === "option" && n.props["data-wert"] === T1)[0];
    option.props.onClick();
    b = await rendern(e, R);
    knoepfe(zeilen(b).at(-1), "Übernehmen")[0].props.onClick();
    expect(auf).toHaveBeenLastCalledWith(T1, "erledigt", "Material: 3 Vorgänge im Cockpit", "vorschlag");
    b = await rendern(e, R);
    expect(zeilen(b)).toHaveLength(1);   // reprises : écartées de la liste
    knoepfe(zeilen(b)[0], "Entfällt")[0].props.onClick();
    b = await rendern(e, R);
    expect(zeilen(b)).toHaveLength(0);
    knopf(b, "Vorschlag abschalten").props.onClick(); await ruhe();
    expect(D.frage).toHaveBeenCalledTimes(1);
    expect(D.abwaehlen).toHaveBeenCalledWith(true);
  });

  it("dans le TagEditor : brouillon seulement (statut et heures intacts), « Anhängen », envoi comme une frappe, marque APRÈS, pastille, « vorschlag_bearbeitet »", async () => {
    const heute = { datum: DI, status: "buero", von: "08:00", bis: "16:00", version: 3, nachgetragen: false, geaendert_am: "2026-11-24T08:00:00Z",
      eintraege: [{ thema_id: T2, erledigt: "Belege bis Montag", geplant: null, zielbezug: null }] };
    const e = <TagEditor bericht={bericht([GESTERN, heute])} datum={DI} onGespeichert={() => {}} />;
    let b = await rendern(e, R);
    knopf(b, "Vorschlag ansehen").props.onClick();
    b = await rendern(e, R);
    const planung = zeilen(b).find((z) => text(z).includes("Einsatzplanung"));
    expect(text(planung)).toContain("Anhängen");   // le champ Erledigt de T2 est rempli : jamais écrasé
    knoepfe(planung, "Anhängen")[0].props.onClick();
    b = await rendern(e, R, 1);
    expect(feld(b, T2, "erledigt").props.value).toMatch(/^Belege bis Montag\nEinsatzplanung: 14 Vorgänge im Cockpit/);
    expect(D.schreib).not.toHaveBeenCalled();
    expect(D.setzen).not.toHaveBeenCalled();     // jamais avant l'enregistrement du champ
    expect(alle(b, (n) => n.props && n.props.className === "tb-herkunft").map(text)).toEqual(["aus Vorschlag"]);
    await vi.advanceTimersByTimeAsync(1600); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(1);
    const { tag, version } = D.schreib.mock.calls[0][0];
    expect(version).toBe(3);
    expect([tag.status, tag.von, tag.bis]).toEqual(["buero", "08:00", "16:00"]);
    expect(D.setzen).toHaveBeenCalledWith({ thema_id: T2, feld: "erledigt", wert: "vorschlag" });
    // une frappe sur le champ repris : « vorschlag_bearbeitet » au prochain enregistrement
    D.herkunft = { [T2]: { erledigt: "vorschlag" } };
    b = await rendern(e, R);
    feld(b, T2, "erledigt").props.onChange({ target: { value: feld(b, T2, "erledigt").props.value + " — geprüft" } });
    await vi.advanceTimersByTimeAsync(1600); await ruhe();
    expect(D.schreib).toHaveBeenCalledTimes(2);
    expect(D.setzen).toHaveBeenLastCalledWith({ thema_id: T2, feld: "erledigt", wert: "vorschlag_bearbeitet" });
  });

  it("« Geplant » d'hier : « Erledigt » → Erledigt d'aujourd'hui, « Noch offen » → Geplant (geplant_uebernommen) ; jamais d'Erledigt d'hier", async () => {
    const e = <TagEditor bericht={bericht([GESTERN])} datum={DI} onGespeichert={() => {}} />;
    let b = await rendern(e, R);
    knopf(b, "Vorschlag ansehen").props.onClick();
    b = await rendern(e, R);
    const g = zeilen(b).find((z) => text(z).includes("Karten der KW 48 prüfen"));
    knoepfe(g, "Noch offen")[0].props.onClick();
    b = await rendern(e, R, 1);
    expect(feld(b, T1, "geplant").props.value).toBe("Karten der KW 48 prüfen");
    expect(feld(b, T1, "erledigt").props.value).toBe("");
    await vi.advanceTimersByTimeAsync(1600); await ruhe();
    expect(D.schreib.mock.calls[0][0].version).toBeNull();
    expect(D.schreib.mock.calls[0][0].tag.status).toBeNull();
    expect(D.setzen).toHaveBeenCalledWith({ thema_id: T1, feld: "geplant", wert: "geplant_uebernommen" });
  });
});

// ③ ------------------------------------------------------------------------------------------------
describe("③ la démo suit le serveur (mêmes formes, mêmes refus)", async () => {
  const { demoSpeicherErstellen } = await import("../demo.js");
  const H = "2026-11-24";
  it("fenêtre, comptes seulement, gesperrt, opposition, provenance ; clé AUS → 42501", () => {
    const d = demoSpeicherErstellen({ heute: H });
    expect(d.vorschlagLesen("2026-11-16")).toMatchObject({ code: "22023" });
    expect(d.vorschlagLesen("2026-11-25")).toMatchObject({ code: "22023" });
    const v = d.vorschlagLesen(H);
    expect(Object.keys(v).sort()).toEqual(["abgewaehlt", "auftragsbuch", "datum", "gesperrt", "letzter_tag", "verlauf"]);
    expect(v.verlauf.anzahl).toBe(v.verlauf.gruppen.reduce((n, g) => n + g.anzahl, 0));
    for (const g of v.verlauf.gruppen) expect(Object.keys(g).sort()).toEqual(["aktionen", "anzahl", "domaene", "rolle", "thema_id"]);
    expect(d.vorschlagAbwahl(null)).toMatchObject({ code: "22023" });
    expect(d.vorschlagAbwahl(true)).toEqual({ abgewaehlt: true });
    expect(d.vorschlagLesen(H)).toEqual({ datum: H, abgewaehlt: true, gesperrt: false });
    d.vorschlagAbwahl(false);
    // un jour Krank : gesperrt ; la marque refusée
    const thema = d.lesen({ von: H, bis: H }).themen.find((t) => !t.gueltig_bis) || d.lesen({ von: H, bis: H }).themen[0];
    d.tagSchreiben({ datum: "2026-11-20", tag: { status: "krank", eintraege: [] }, version: (d.lesen({ von: "2026-11-20", bis: "2026-11-20" }).tage[0] || {}).version ?? null });
    expect(d.vorschlagLesen("2026-11-20")).toEqual({ datum: "2026-11-20", abgewaehlt: false, gesperrt: true });
    // provenance : avant l'enregistrement → 22023 ; après → posée, relue ; valeur inconnue → 22023
    const vorher = d.lesen({ von: H, bis: H }).tage[0];
    const args = { p_datum: H, p_thema_id: thema.id, p_feld: "erledigt", p_wert: "vorschlag" };
    if (!vorher || !(vorher.eintraege || []).some((e) => e.thema_id === thema.id && e.erledigt)) {
      expect(d.herkunftSetzen(args)).toMatchObject({ code: "22023" });
      d.tagSchreiben({ datum: H, tag: { status: "buero", eintraege: [{ thema_id: thema.id, erledigt: "Demo: übernommen" }] }, version: vorher ? vorher.version : null });
    }
    expect(d.herkunftSetzen({ ...args, p_wert: "ki" })).toMatchObject({ code: "22023" });
    expect(d.herkunftSetzen(args)).toMatchObject({ herkunft: { erledigt: "vorschlag" } });
    expect(d.herkunftLesen(H).herkunft[thema.id]).toEqual({ erledigt: "vorschlag" });
    expect(demoSpeicherErstellen({ heute: H, vorschlag: false }).vorschlagLesen(H)).toEqual({ fehler: "Der Vorschlag ist ausgeschaltet", code: "42501" });
  });
});
