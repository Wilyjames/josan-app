// PLAN 1222 · REGLER — donnée d'essai INVENTÉE, à la forme des lectures de l'app (bancs, captures, écran sans serveur).
import { FRISTEN_KATALOG, F2B_FRISTEN, Q1_FRISTEN, BEDINGUNG_FRISTEN } from "../../../../zwillingRegler/leitstand/fristenWirken.js";
import { VERTRETUNG_VORSCHLAG } from "../../../../zwillingRegler/vertretungVorschlag.js";
import { SELBST_BEREICHE } from "../../../../zwillingRegler/selbst/selbst.js";

export const RECHTE_ALLE = Object.freeze({ sollRegeln: true, reglerRegeln: true, selbstDarf: true, autonomieDarf: true, netzLeitung: true, profilzielRegeln: true, traegerRegeln: true, verteilungRegeln: true, stufe5Darf: true, ablaufDarf: true });
const WOCHEN = ["2026-11-23", "2026-11-30", "2026-12-07", "2026-12-14"];
export function probeQuellen() {
  const profile = Object.keys(VERTRETUNG_VORSCHLAG);
  return {
    bekannt: [...FRISTEN_KATALOG, ...F2B_FRISTEN, ...Q1_FRISTEN, ...BEDINGUNG_FRISTEN].filter((f) => !f.element.includes("<")), stufe5An: true, bedingungSollAn: true, dossier: { eintraege: [] },
    soll: { soll: [{ ziel: "glied:5", wert: 0.8, einheit: "anteil", art: "ersetzt", stand: "2026-12-01T08:00:00Z" }], darf_regeln: true },
    leitstand: { historie: { montag_heute: "2026-12-21", zeilen: WOCHEN.flatMap((montag, i) => [[1, 100], [2, 96 - i], [3, 90 - i], [5, 88 - i], [7, 80 - i]].map(([glied, stunden]) => ({ montag, glied, stunden }))) } },
    regler: { darf_regeln: true, darf_autonomie: true, matrix: profile.map((profil) => ({ profil, vertretung: profil === "qm" ? "verwaltung" : null, abwesend: false })),
      fristen: [{ art: "objektiv", element: "ln_3t", portee: "firma", portee_ref: "", wert: 5, einheit: "werktage", herkunft: "leitung", aktiv: true, geaendert_am: "2026-12-10T09:00:00Z" },
        { art: "objektiv", element: "ln_3t", portee: "projekt", portee_ref: "Baustelle B", wert: 2, einheit: "werktage", herkunft: "leitung", aktiv: true, geaendert_am: "2026-12-11T09:00:00Z" }] },
    selbst: { global: 2, darf: true, bereiche: Object.keys(SELBST_BEREICHE).map((bereich) => ({ bereich, stufe: bereich === "terrain" ? 3 : null, wirksam: bereich === "terrain" ? 3 : 2 })) },
    autonomie: { darf_autonomie: true, zeilen: [{ id: "z1", d: "planung", m: "plan", e: "Plan senden", v: ["einsatzleiter"], stufe: 2, grenze: 4, gesetzt: false, verlauf: { ausgefuehrt: 12, korrigiert: 1, fehler: 0, erlaubt: 3 } },
      { id: "z2", d: "planung", m: "plan", e: "Wochenkontingent freigeben", v: ["chefin"], stufe: 1, grenze: 4, gesetzt: true, verlauf: { ausgefuehrt: 0, korrigiert: 0, fehler: 0, erlaubt: 2 } },
      { id: "zl", d: "geld", m: "lohn", e: "Lohnprüfung", v: ["lohn"], stufe: 1, grenze: 1, gesetzt: false, verlauf: null }] },
    katalog: { darf_regeln: true, zeilen: [{ id: "z1", d: "planung", m: "plan", e: "Plan senden", v: ["einsatzleiter", "teamleiter"], vorschlag: ["einsatzleiter"], herkunft: "vorschlag" },
      { id: "z2", d: "planung", m: "plan", e: "Wochenkontingent freigeben", v: ["chefin"], vorschlag: ["einsatzleiter"], herkunft: "inhaberin" }, { id: "zl", d: "geld", m: "lohn", e: "Lohnprüfung", v: ["lohn"], vorschlag: ["lohn"], herkunft: "vorschlag" }] },
    modelle: [{ id: "ersatz", name: "Ersatz finden", schritte: [{ nr: 1, titel: "Ersatz suchen", funktion_id: "einsatzleitung", frist_werktage: 1 }, { nr: 2, titel: "Ersatz bestätigen", funktion_id: "einsatzleitung", frist_werktage: 2 }] },
      { id: "lohn_abschluss", name: "Monat abschließen", schritte: [{ nr: 1, titel: "Monat prüfen", funktion_id: "lohnbuero", frist_werktage: 3 }] }],
    netzVerlauf: { einstellungen: { version: 7, werte: { einspruch_stunden: 48, max_aktionen_pro_lauf: 50, max_glocken_pro_lauf: 20 } } },
    traeger: { darf_regeln: true, konten: [{ id: "k1", name: "Konto Eins", drole: "chefin", profile: ["chefin", "master"] }, { id: "k2", name: "Konto Zwei", drole: "qm", profile: ["qm", "fuhrpark"] }],
      profile: profile.map((profil) => ({ profil, quelle: profil === "fuhrpark" ? "ohne" : "haupt", ohne_haupttraeger: profil === "fuhrpark", konten: profil === "fuhrpark" ? [] : ["k1"], gewaehlt: [] })) },
    profilziel: { darf_regeln: true, soll: [{ profil: "lnb", ziel: "ln_3t", wert: 2, stand: "2026-12-10T09:00:00Z" }] },
    stufe5: { darf_setzen: true, zeilen: [{ id: "s5", e: "Nachweis erneuern", stufe: 4, schwelle: { art: "vorwarnung", element: "nachweis", einheit: "tage", hier: 30 }, wert: 30, grenzen: null }] },
    pult: { darf: true, domaenen: [{ id: "plan", ablaeufe: [{ id: "D1.x", titel: "Fehlende Bestätigung wird angemahnt", paie: false, deckel: 4, stufe: 2, quelle: "domaene", eigen: null }] }], lohn: { id: "lohn", ablaeufe: [{ id: "L1.x", titel: "Lohnprüfung läuft", paie: true, deckel: 4, stufe: null, eigen: null }] } },
  };
}
