// ============================================================
//  ZWILLING · SCHWELLE EINES SIGNALS (lot S, M10 04.12 ; clé zwilling:signal_schwelle_1204, AUS) — LE REJEU (pur).
//  DONNÉES INVENTÉES : un Ablauf « meldung » (étape 1 : einsatzleitung), un Ablauf « lohnlauf » classé paie, des propositions
//  « starten » d'un signal glocke:x sur 4 semaines ; aucune personne, aucune donnée de paie.
//   ① la différence : départs en moins (signal parti avant la Wartezeit), retardés (médiane), en plus (Schwelle baissée),
//      étapes ouvertes et charge par fonction ; décidé à la main avant ; encore en attente au jour du rejeu
//   ② « wirkt nicht » quand le départ n'est pas automatique (niveau < 2, paie ≤ 1) ; « nicht gelesen » ; types refusés
//   ③ le brouillon contre l'état en vigueur (gleich, version), le résumé chiffré (garde serveur), les mots, l'historique
// ============================================================
import { describe, it, expect } from "vitest";
import { STANDARD } from "../../../lib/zwilling/reglerSimulation.js";
import { schwelleSignale, geltendeSchwelle, schwelleAenderung, schwelleVergleich, schwelleZeilen, schwelleLastZeilen, schwelleFehler,
  schwelleVersionZeilen, schwelleText, SCHWELLE_TEXT, SCHWELLE_SIGNAL } from "../signalSchwelle.js";
import { entwurfNeu } from "../zwillingEntwurf.js";

const SIG = "glocke:x_meldung";
const uid = (n) => `pt_${String(n).padStart(12, "0")}`;
const vorschlag = (n, erstellt, { ablauf = "meldung", quelle = SIG, stand = "offen", entschieden = null } = {}) =>
  ({ id: uid(n), tun: "starten", ablauf_id: ablauf, nr: null, anlass: `x:${uid(900 + n)}`, quelle, stand, erstellt_am: erstellt, entschieden_am: entschieden });
const geste = (n, aktion, erstellt) => ({ id: uid(500 + n), schluessel: `${aktion}:vorschlag:${uid(n)}`, aktion, vorschlag_id: uid(n), ablauf_id: "meldung", nr: 1,
  signal: SIG, stufe: 2, simuliert: false, zustand: "ausgefuehrt", erstellt_am: erstellt });
const V = {
  format: 2, stichtag: "2026-11-30", von: "2026-11-02", tage: 28, schalter: { stufen_an: true, testmodus: false },
  einstellungen: { version: 4, werte: { ...STANDARD, stufe_max: 3 } },
  stufen: [{ art: "ablauf", element: "meldung", aktion: "alle", stufe: 2 }, { art: "ablauf", element: "lohnlauf", aktion: "alle", stufe: 3 }],
  ablaeufe: [{ id: "meldung", schritte: [{ nr: 1, funktion_id: "einsatzleitung", frist_werktage: 1 }, { nr: 2, funktion_id: "verwaltung", frist_werktage: 2 }] },
    { id: "lohnlauf", schritte: [{ nr: 1, funktion_id: "lohn", frist_werktage: 1 }] }],
  schutz: { "ablauf:meldung": null, "schritt:meldung#1": null, "ablauf:lohnlauf": "paie", "schritt:lohnlauf#1": "paie" },
  vorschlaege: [
    vorschlag(1, "2026-11-10T08:00:00Z"),                                      // départ à 08:00 ; signal parti à 09:00 → évité sous 4 h
    vorschlag(2, "2026-11-11T08:00:00Z"),                                      // départ à 08:00 ; le signal reste → retardé de 4 h
    vorschlag(3, "2026-11-12T08:05:00Z"),                                      // aucun départ réel, le signal reste → départ retardé
    vorschlag(4, "2026-11-13T08:00:00Z", { stand: "angenommen", entschieden: "2026-11-13T09:00:00Z" }),   // la Leitung décide à 09:00
    vorschlag(5, "2026-11-30T21:00:00Z"),                                      // fin de fenêtre : sous 4 h, encore en attente au jour du rejeu
    vorschlag(6, "2026-11-14T08:00:00Z", { ablauf: "lohnlauf" }),              // paie : niveau ≤ 1, la Schwelle n'y fait rien
    vorschlag(7, "2026-10-20T08:00:00Z"),                                      // hors fenêtre
    vorschlag(8, "2026-11-15T08:00:00Z", { quelle: "kalender:monatlich" }),   // pas une Glocke
    vorschlag(9, "2026-11-16T08:00:00Z", { quelle: `glocke:${"pt_aaaaaaaaaaaa"}` }),   // pseudonyme : jamais réglable
  ],
  aktionen: [geste(1, "starten", "2026-11-10T08:00:00Z"), geste(1, "schliessen", "2026-11-10T09:00:00Z"), geste(2, "starten", "2026-11-11T08:00:00Z"),
    geste(4, "starten", "2026-11-13T08:00:00Z")],
  vorgaenge: [], dossiers: [], feiertage: [],
};
const LESEN = { max_stunden: 168, schwellen: [], liste: [] };
const a4 = () => schwelleAenderung({ art: "signal_schwelle", signal: SIG, wert: 4 }, LESEN);

describe("① la différence (4 semaines, Schwelle 0 → 4 h)", () => {
  it("départs : en moins (signal parti), retardés (médiane), à la main, en attente ; étapes ouvertes et charge par fonction", () => {
    const r = schwelleVergleich(V, a4());
    expect(r.fehler).toBeUndefined();
    expect(r.vorschlaege).toBe(6);              // 1–6 (hors fenêtre et autres signaux exclus)
    expect(r.ohneAutomatik).toBe(1);            // lohnlauf (paie)
    expect(r.starts).toEqual({ alt: 5, neu: 2 });   // alt : 1, 2, 3, 4, 5 ; neu : 2, 3
    expect(r.vermieden).toBe(3);                // 1 (signal parti), 4 (Leitung avant), 5 (encore en attente)
    expect(r.entstanden).toBe(0);
    expect(r.verzoegert).toMatchObject({ anzahl: 2, frueher: 0 });
    expect(r.verzoegert.median_h).toBe(4);       // 2 : 08:00 → 12:00 ; 3 : 08:15 → 12:15
    expect(r.wie.neu).toEqual({ weg: 1, hand: 1, wartet: 1 });
    expect(r.last).toEqual([{ funktion_id: "einsatzleitung", alt: 5, neu: 2 }]);
    expect(r.ergebnis).toMatchObject({ von: "2026-11-02", stichtag: "2026-11-30", art: "signal_schwelle", stunden_alt: 0, stunden_neu: 4,
      starts_alt: 5, starts_neu: 2, vermieden: 3, entstanden: 0, verzoegert: 2, verzoegert_median_h: 4 });
    expect(JSON.stringify(r.ergebnis).length).toBeLessThan(4000);   // garde serveur
    expect(r.hinweise).toContain(SCHWELLE_TEXT.lohn);
    const t = schwelleZeilen(r).map((z) => z.text);
    expect(t).toContain("Automatische Starts (= geöffnete Schritte): 5 → 2 (-3)");
    expect(t).toContain("Weniger ausgelöst (Signal vorher verschwunden — Fehlstart vermieden): 3");
    expect(t).toContain("Später gestartet: 2 (Median 4 h)");
    expect(schwelleLastZeilen(r, { funktionen: [{ id: "einsatzleitung", name: "Einsatzleitung" }] }).map((z) => z.text)).toEqual(["Einsatzleitung: Starts 5 → 2 (-3)"]);
    expect(schwelleText(r.aenderung)).toBe(`Schwelle · ${SIG}: keine → 4 Stunden`);
  });
  it("Schwelle baissée (4 → 0) : des départs EN PLUS, plus tôt ; même vérité vue de l'autre côté", () => {
    const r = schwelleVergleich(V, schwelleAenderung({ art: "signal_schwelle", signal: SIG, wert: 0 }, { ...LESEN, schwellen: [{ signal: SIG, stunden: 4, version: 7 }] }));
    expect(r.aenderung).toMatchObject({ alt: 4, wert: 0, stand: 7 });
    expect(r.starts.neu).toBeGreaterThan(r.starts.alt);
    expect(r.entstanden).toBe(r.starts.neu - r.starts.alt);
    expect(r.verzoegert.frueher).toBeGreaterThan(0);
    expect(schwelleZeilen(r).map((z) => z.key)).toContain("frueher");
  });
  it("une Schwelle plus courte que le départ réel ne change rien ; la même valeur : « gleich »", () => {
    const r = schwelleVergleich(V, schwelleAenderung({ art: "signal_schwelle", signal: SIG, wert: 0 }, { ...LESEN, schwellen: [{ signal: SIG, stunden: 0, version: 1 }] }));
    expect(r.fehler).toBe(SCHWELLE_TEXT.gleich);
    const p = schwelleVergleich(V, { ...a4(), wert: 0 });
    expect(p.starts.alt).toBe(p.starts.neu);
    expect(p.vermieden + p.entstanden + p.verzoegert.anzahl).toBe(0);
  });
  it("déterministe ; l'entrée n'est pas touchée", () => {
    const vor = JSON.stringify(V);
    expect(schwelleVergleich(V, a4())).toEqual(schwelleVergleich(V, a4()));
    expect(JSON.stringify(V)).toBe(vor);
  });
});

describe("② wirkt nicht · nicht gelesen · types", () => {
  it("niveau < 2 (proposer seulement) : « wirkt nicht », aucun chiffre de départ", () => {
    const r = schwelleVergleich({ ...V, stufen: [] }, a4());
    expect(r.wirktNicht).toBe(true);
    expect(r.starts).toEqual({ alt: 0, neu: 0 });
    expect(r.hinweise).toContain(SCHWELLE_TEXT.wirkt_nicht);
    expect(schwelleZeilen(r).map((z) => z.key)).toEqual(["vorschlaege"]);
  });
  it("verlauf absent / sans stichtag : « nicht gelesen », jamais « in Ordnung » ; Schwellen non lues : idem", () => {
    for (const v of [null, undefined, {}, { ...V, stichtag: "x" }]) expect(schwelleVergleich(v, a4())).toMatchObject({ nichtGelesen: true, fehler: SCHWELLE_TEXT.nicht_gelesen });
    for (const l of [null, {}, { fehler: "x" }]) expect(schwelleAenderung({ art: "signal_schwelle", signal: SIG, wert: 4 }, l)).toMatchObject({ nichtGelesen: true });
  });
  it("signal absent de la fenêtre : « nicht verfügbar »", () => {
    expect(schwelleVergleich(V, schwelleAenderung({ art: "signal_schwelle", signal: "glocke:nie", wert: 2 }, LESEN))).toMatchObject({ nichtVerfuegbar: true, fehler: SCHWELLE_TEXT.kein_signal });
  });
  it("types : glocke / ereignis seulement ; kalender, schritt, kette, ende, frist, regel, pseudonyme : refusés ; heures 0–168 entières", () => {
    for (const s of ["kalender:monatlich", "schritt:a#1", "kette:x", "ende:x", "frist:x", "regel:x", `glocke:${"pt_0123456789ab"}`, "glocke:00000000-0000-4000-8000-000000000001"]) {
      expect(schwelleAenderung({ art: "signal_schwelle", signal: s, wert: 2 }, LESEN), s).toMatchObject({ typ: true });
    }
    expect(SCHWELLE_SIGNAL.test("ereignis:antrag:auslagen")).toBe(true);
    for (const w of [-1, 169, 1.5, "3", null]) expect(schwelleAenderung({ art: "signal_schwelle", signal: SIG, wert: w }, LESEN).fehler, String(w)).toBe(SCHWELLE_TEXT.ungueltig);
    expect(schwelleSignale(V)).toEqual([SIG]);   // ni kalender, ni pseudonyme, ni lohnlauf exclu (le type est le même)
    expect(schwelleSignale(V, [{ signal: "ereignis:y", stunden: 3, version: 2 }])).toEqual(["ereignis:y", SIG]);
  });
});

describe("③ brouillon, état en vigueur, mots", () => {
  it("un brouillon du contrat commun (zwillingEntwurf) passe tel quel ; la version lue part avec Übernehmen (PT409 au serveur)", () => {
    const e = entwurfNeu({ art: "signal_schwelle", signal: SIG, wert: 6, quelle: "lernen", beleg: { n: 12, tage: 28 } });
    const a = schwelleAenderung(e, { ...LESEN, schwellen: [{ signal: SIG, stunden: 2, version: 3 }] });
    expect(a).toEqual({ art: "signal_schwelle", signal: SIG, wert: 6, alt: 2, stand: 3, quelle: "lernen", beleg: { n: 12, tage: 28 } });
    expect(geltendeSchwelle(LESEN, SIG)).toEqual({ stunden: 0, version: 0 });
  });
  it("erreurs du dépôt en mots ; historique avec Zurücksetzen sur la version qui vaut", () => {
    expect(schwelleFehler({ code: "42501" })).toMatchObject({ gesperrt: true, text: SCHWELLE_TEXT.kein_recht });
    expect(schwelleFehler({ code: "40001" })).toMatchObject({ neuLaden: true });
    expect(schwelleFehler({ code: "55000", simulation: true }).gesperrt).toBe(false);
    expect(schwelleFehler({ code: "55000" })).toMatchObject({ gesperrt: true, text: SCHWELLE_TEXT.aus });
    const z = schwelleVersionZeilen({ liste: [{ version: 2, art: "zurueck", signal: SIG, alt: 4, neu: 0, zurueck_auf: 1, grund: "zurück", von_ich: true, gilt: true },
      { version: 1, art: "anwenden", signal: SIG, alt: 0, neu: 4, grund: "Fehlstarts", von_ich: false, gilt: false }] });
    expect(z.map((x) => [x.version, x.art, x.text, x.kannZurueck, x.von])).toEqual([
      [2, "Zurückgesetzt", `Schwelle · ${SIG}: 4 Stunden → keine`, true, "ich"], [1, "Übernommen", `Schwelle · ${SIG}: keine → 4 Stunden`, false, "Leitung"]]);
  });
});
