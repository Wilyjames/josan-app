//  Données INVENTÉES (aucun vrai nom, aucun montant), à la forme exacte des réponses du serveur.
import { probe as motorProbe, JETZT, vor, in_ } from "../../motor/__tests__/_probe.js";
export { JETZT, vor, in_ };
const T = 1440;
const a = (id, o = {}) => ({ id, schluessel: id, aktion: "erinnern", vorgang_id: null, vorschlag_id: null, ablauf_id: "ln_anforderung", nr: 2, signal: null, palier: 1, grund: null, stufe: 3, gewollt: 3, schutz: null, simuliert: false,
  zustand: "ausgefuehrt", faellig_ab: null, erstellt_am: vor(30), erledigt_am: vor(5), durch_motor: true, durch_mensch: false, empfaenger_n: 1, ...o });
const v = (id, o = {}) => ({ id, ablauf_id: "ln_anforderung", nr: 2, signal: null, herkunft: "motor", frist: "2026-12-21", eroeffnet_am: vor(3 * T), stand: "offen", geschlossen_am: null, durch_motor: null, grund: null, vorschlag_id: null, ...o });
const z = (id, o = {}) => ({ id, d: "ablaeufe", m: "ln", b: "Leistungsnachweise", e: `Aktion ${id}`, art: "aktion", stufe: 2, grenze: 4, gesetzt: false, verlauf: { ausgefuehrt: 0, korrigiert: 0, fehler: 0, erlaubt: 2 }, ...o });
export const probe = ({ folge = false } = {}) => ({
  ...motorProbe(),
  seite: { darf: true, global: 4, bereiche: [{ bereich: "ablaeufe", stufe: 3, wirksam: 3 }, { bereich: "planung", stufe: null, wirksam: 4 }] },
  netzVerlauf: { ablaeufe: [{ id: "ln_anforderung", schritte: [{ nr: 2, funktion_id: "ln_ausgang", frist_werktage: 1 }] }], einstellungen: { werte: { einspruch_stunden: 24, paliers: { erinnerung: 1, vertretung: 2, leitung: 3, gf: 5 } } }, uhr: { echt_seit: "2026-11-01T08:00:00Z" }, feiertage: ["2026-12-25"], vorschlaege: [], vorgaenge: [v("v1"), v("v2", { stand: "geschlossen", grund: "fakt_da", geschlossen_am: vor(2 * T) }), v("v3", { ablauf_id: "tuev", vorschlag_id: "p1", stand: "geschlossen", grund: "signal_weg", geschlossen_am: vor(T) })],
    aktionen: [
      ...(folge ? [1, 2, 3].map((i) => a(`f${i}`, { zustand: "kein_empfaenger", ablauf_id: "materialbestellung", nr: 1, erledigt_am: null, erstellt_am: vor(i * T + 7), durch_motor: false })) : []),
      a("n1", { vorgang_id: "v1" }), a("n2", { vorgang_id: "v1", palier: 2, erstellt_am: vor(T + 20), erledigt_am: vor(T) }), a("n2b", { vorgang_id: "v1", erstellt_am: vor(2 * T + 20), erledigt_am: vor(2 * T) }),
      a("n3", { vorgang_id: "v2", aktion: "weitergeben", palier: null, erledigt_am: vor(3 * T) }), a("n4", { vorschlag_id: "p1", aktion: "starten", ablauf_id: "tuev", nr: 1, palier: null, signal: "regel:kraftstoff_anfrage", erledigt_am: vor(4 * T) }),
      a("n5", { zustand: "vorgeschlagen", stufe: 1, gewollt: 3, schutz: "kunde", ablauf_id: "nachtrag", aktion: "starten", nr: 1, erledigt_am: null, durch_motor: false }),
      a("n6", { zustand: "wartet", stufe: 2, ablauf_id: "unterkunft_einzug", aktion: "schliessen", nr: 3, faellig_ab: in_(95), erledigt_am: null, durch_motor: false }),
      a("n7", { zustand: "eingespruch", erledigt_am: vor(5 * T), durch_motor: false, durch_mensch: true }), a("n8", { zustand: "kein_empfaenger", ablauf_id: "tuev", erledigt_am: null, erstellt_am: vor(T), durch_motor: false }),
      a("n9", { zustand: "hinfaellig", grund: "signal_weg" }), a("n10", { simuliert: true, zustand: "simuliert" }), a("n11", { ablauf_id: "lohn_pruefung" }), a("alt", { erstellt_am: vor(40 * T), erledigt_am: vor(40 * T) }),
      a("ja", { vorgang_id: "v2", durch_motor: false, durch_mensch: true, erledigt_am: vor(6 * T) })] },
  auftraege: [
    { id: "a1", geste: "x", ablauf: "D1.abwesenheit.auMahnung", schritt: "abwesenheit.auMahnungenSenden", stufe: 4, status: "einspruch_frist", einspruch_bis: in_(30), erstellt_am: vor(10), entwurf: { name: "GEHEIM" }, grund: "GEHEIM" },
    { id: "a2", geste: "y", ablauf: "DL.lohn.azkKorrektur", stufe: 2, status: "vorschlag", erstellt_am: vor(10) },
    { id: "a3", geste: "x", ablauf: "D1.abwesenheit.auMahnung", stufe: 4, status: "ausgefuehrt", ausgefuehrt_am: vor(200), erstellt_am: vor(900), ergebnis: { name: "GEHEIM" } },
    { id: "a4", geste: "x", ablauf: "D1.abwesenheit.auMahnung", stufe: 4, status: "fehler", ausgefuehrt_am: vor(2 * T), erstellt_am: vor(3 * T), ergebnis: { fehler: "ohne_ausfuehrer" } },
    { id: "a5", geste: "x", ablauf: "D1.abwesenheit.auMahnung", stufe: 4, status: "rueckgaengig", ausgefuehrt_am: vor(3 * T), rueckgaengig_am: vor(2 * T), erstellt_am: vor(4 * T), grund: "GEHEIM" }],
  autonomie: { darf_autonomie: true, zeilen: [
    z("k_hoch", { e: "Leistungsnachweis anfordern", verlauf: { ausgefuehrt: 14, korrigiert: 1, fehler: 0, erlaubt: 3 } }), z("k_hoch4", { e: "An offene Schritte erinnern", stufe: 3, verlauf: { ausgefuehrt: 41, korrigiert: 1, fehler: 0, erlaubt: 4 } }),
    z("k_runter", { e: "Schritt nach Nachweis schließen", stufe: 4, verlauf: { ausgefuehrt: 12, korrigiert: 1, fehler: 2, erlaubt: 2 } }), z("k_weg", { e: "TÜV-Termin vorschlagen", verlauf: { ausgefuehrt: 7, korrigiert: 0, fehler: 0, erlaubt: 2 } }),
    z("k_ohne"), z("k_ruhig", { stufe: 4, verlauf: { ausgefuehrt: 40, korrigiert: 0, fehler: 0, erlaubt: 4 } }), z("k_jung", { stufe: 4, verlauf: { ausgefuehrt: 3, korrigiert: 0, fehler: 0, erlaubt: 2 } }),
    z("k_lohn", { d: "lohn", m: "lohn", verlauf: { ausgefuehrt: 40, korrigiert: 0, fehler: 0, erlaubt: 4 } }), z("k_geld", { d: "geld", m: "finanzen", verlauf: { ausgefuehrt: 40, korrigiert: 0, fehler: 0, erlaubt: 4 } }),
    z("k_info", { art: "signal" })] },
  faelle: { tage: 28, bereiche: { ablaeufe: { losgeschickt: 4, beantwortet: 2, geschlossen: 2, versuche: 6 } } },
  seit: { an: true, zeilen: [{ id: "k_hoch4", am: "2026-12-10T08:00:00Z", ausgesetzt: false, eigen: null, vorher: 2, ausgefuehrt: 41, korrigiert: 1, fehler: 0 }] },
  regler: { verlauf: [{ art: "autonomie", ziel: "k_hoch4", vorher: { stufe: 2 }, nachher: { stufe: 3 }, grund: null, am: "2026-12-10T08:00:00Z" }, { art: "frist", ziel: "k_hoch4" }] },
});
