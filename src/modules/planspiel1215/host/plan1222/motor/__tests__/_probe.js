//  Données INVENTÉES (aucun vrai nom, aucun montant), à la forme exacte des réponses du serveur.
import FICHE from "../../../../lesen/fiche.gen.json";
export const JETZT = Date.parse("2026-12-22T09:05:00Z");   // 10:05 à Berlin
export const vor = (min) => new Date(JETZT - min * 60000).toISOString();
export const in_ = (min) => new Date(JETZT + min * 60000).toISOString();
const netz = (o) => ({ id: "pt_000000000001", aktion: "erinnern", ablauf_id: "ln_anforderung", nr: 2, palier: 1, stufe: 3, gewollt: 3, schutz: null, simuliert: false, grund: null, zustand: "ausgefuehrt", erstellt_am: vor(30), erledigt_am: vor(5), durch_motor: true, ...o });
export const KARTE = { "zwilling:ein_zustand_1213": "an", "zwilling:alle_sinne_1213": "an", "zwilling:raccord_36_1213": "an", "zwilling:leitstand_voll_1213": "an", "zwilling:autopilot_1214": "an", "vernetzung:ausfuehrer_1217": "an", "zwilling:raccord_7_1213": "aus" };
const zeile = (id, o = {}) => ({ id, d: "ln", m: "ln", b: "Leistungsnachweise", e: `Aktion ${id}`, art: "aktion", stufe: 2, grenze: 4, gesetzt: false, verlauf: { ausgefuehrt: 0, korrigiert: 0, fehler: 0, erlaubt: 2 }, ...o });
const fakt = (id, o) => ({ id, quelle: "assistent", herkunft: "ln_pruefscore", regel: "ln_pruefscore", objekt_art: "ln", objekt_ref: id, titel: "LN prüfen · Baustelle Muster · 2 Abweichungen", daten: {}, frist: null, schwere: "orange", inhaber: ["lnb"], erste_am: vor(60), ...o });
export const probe = () => ({
  leitung: { testmodus: false, letzter_lauf: vor(5), letzter_modus: "echt", zaehler: { vorgeschlagen: 1, wuerde_laeuten: 0, glocken: 2 }, offen: [
    { ref: "pt_a", aktion: "starten", ablauf_id: "nachtrag", nr: 1, stufe: 1, schutz: "kunde", zustand: "vorgeschlagen", erstellt_am: vor(120) },
    { ref: "pt_b", aktion: "schliessen", ablauf_id: "unterkunft_einzug", nr: 3, stufe: 2, schutz: null, zustand: "wartet", faellig_ab: in_(95), erstellt_am: vor(20) }] },
  netzVerlauf: { aktionen: [netz(), netz({ id: "pt_2", erledigt_am: vor(300), erstellt_am: vor(320) }), netz({ id: "pt_3", erledigt_am: vor(60 * 30) }), netz({ id: "pt_4", durch_motor: false }),
    netz({ id: "pt_5", zustand: "vorgeschlagen", stufe: 1, schutz: "kunde", ablauf_id: "nachtrag", erledigt_am: null }), netz({ id: "pt_6", zustand: "vorgeschlagen", stufe: 1, schutz: "kunde", ablauf_id: "nachtrag", erledigt_am: null }),
    netz({ id: "pt_7", zustand: "kein_empfaenger", ablauf_id: "tuev", erledigt_am: null, durch_motor: false }), netz({ id: "pt_8", simuliert: true, zustand: "simuliert", schutz: "geld", stufe: 1 })] },
  auftraege: [
    { id: "a1", geste: "x", ablauf: "D1.abwesenheit.auMahnung", schritt: "abwesenheit.auMahnungenSenden", stufe: 4, status: "einspruch_frist", einspruch_bis: in_(30), erstellt_am: vor(10), entwurf: { name: "GEHEIM" }, grund: "GEHEIM" },
    { id: "a2", geste: "y", ablauf: "DL.lohn.azkKorrektur", stufe: 2, status: "vorschlag", erstellt_am: vor(10) },
    { id: "a3", geste: "z", ablauf: "ln_x", stufe: 4, status: "ausgefuehrt", ausgefuehrt_am: vor(200), erstellt_am: vor(900) },
    { id: "a4", geste: "z", ablauf: "ln_x", stufe: 4, status: "fehler", ausgefuehrt_am: vor(100), erstellt_am: vor(900) },
    { id: "a5", geste: "z", ablauf: "ln_x", stufe: 3, status: "wartet_ja", erstellt_am: vor(90) }],
  modelle: [{ id: "ln_anforderung", name: "LN anfordern" }, { id: "ln_x", name: "LN versenden" }, { id: "tuev", name: "TÜV erneuern" }],
  autonomie: { darf_autonomie: true, zeilen: [zeile("k1"), zeile("k2", { verlauf: { ausgefuehrt: 12, korrigiert: 1, fehler: 0, erlaubt: 3 } }), zeile("k3", { stufe: 4, verlauf: { ausgefuehrt: 40, korrigiert: 1, fehler: 0, erlaubt: 4 } }),
    zeile("k4", { stufe: 3, verlauf: { ausgefuehrt: 9, korrigiert: 0, fehler: 1, erlaubt: 2 } }), zeile("k5", { stufe: 1, d: "lohn", m: "lohn", grenze: 1 }), zeile("k6", { stufe: 1, verlauf: null }), zeile("k7", { grenze: 2, verlauf: { ausgefuehrt: 12, korrigiert: 0, fehler: 0, erlaubt: 3 } })] },
  stand: { gelesenAm: vor(1), ich: ["chefin"], fakten: [
    fakt("f1", { frist: "2026-12-20", daten: { stunden: 16, geschaetzt: true } }), fakt("f2", { frist: "2026-12-24", daten: { stunden: 8 } }),
    fakt("f3", { herkunft: "ln_postfach_radar", regel: "ln_fehlt", objekt_ref: "f1", daten: { stunden: 10 } }),
    fakt("f4", { quelle: "ereignis", herkunft: "krankmeldung", regel: null, titel: "Ausfall gemeldet · Person GEHEIM", schwere: "rot", objekt_art: "person", inhaber: ["einsatzleiter"] }),
    fakt("f5", { quelle: "ereignis", herkunft: "nachweis_ablauf", regel: null, objekt_art: "fahrzeug", titel: "TÜV läuft ab — Erneuerung vorbereiten" }),
    fakt("f6", { quelle: "kompass", herkunft: "unterkunft_fehlt", regel: "unterkunft_fehlt", titel: "Person GEHEIM ohne Unterkunft", frist: "2026-12-23" }),
    fakt("f7", { herkunft: "notation", regel: "notation", titel: "Notation offen" }), fakt("f8", { quelle: "netz", herkunft: "ablauf" }),
    fakt("f9", { quelle: "ereignis", herkunft: "sicherheitsrisiko", regel: null, objekt_art: "baustelle", objekt_ref: "Muster Nord", titel: "Sicherheitsrisiko", schwere: "rot", inhaber: ["chefin"], erste_am: vor(3) }),
    fakt("f10", { herkunft: "lohn_pruefung", regel: "lohn_pruefung", titel: "Lohn-Prüfung · Stunden fehlen", schwere: "info", inhaber: ["einsatzleiter"], daten: { ursache: "x" } })] },
  unfaelle: [{ id: "u1", ts: vor(60 * 50), baustelle: "Muster Süd" }],
  karte: KARTE, elemente: FICHE.elemente, profilNamen: { lnb: "LN-Management", einsatzleiter: "Einsatzleitung", chefin: "Geschäftsführung" },
});
