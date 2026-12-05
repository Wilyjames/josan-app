// ============================================================
//  ZWILLING · REJEU GLOBAL (M10, 04.12 ; lot G1, clé zwilling:rejeu_global_1204) — données des bancs. DONNÉES INVENTÉES :
//  aucune personne, aucune donnée de paie (la paie n'existe ici qu'en classe « paie » d'une étape inventée).
// ============================================================
import { STANDARD } from "../../../lib/zwilling/reglerSimulation.js";
import { M, F } from "./_netz-cockpit-daten.js";

export const GLOBAL_SCHALTER_NAME = "zwilling:rejeu_global_1204";
export const FIXTURE = "src/modules/tagesbericht/__tests__/fixtures/zwilling-rejeu-global-1204-aus.json";
export const KARTE_R = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:leitung_bildschirm_1201": "an",
  "zwilling:steuerung_1201": "an", "netz:echt_anwenden_1202": "an", "netz:schutz_liste_1202": "an", "zwilling:leitstand_1201": "an",
  "netz:cockpit_1202": "an", "zwilling:rejeu_reglage_1203": "an" };
/** Les formes d'AUS de la clé G1 (seul « an » allume). */
export const AUS_WERTE = [undefined, "aus", "AN", "true", "", "1"];

const uid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const vorgang = (i, ablauf, nr, funktion, tag, stand) => ({ id: uid(i), ablauf_id: ablauf, nr, anlass: `pt_${String(i).padStart(12, "0")}`, signal: null, herkunft: "dossier",
  funktion_id: funktion, traeger_da: true, frist: tag, eroeffnet_am: "2026-11-10T08:00:00Z", stand, geschlossen_am: stand === "geschlossen" ? "2026-11-13T09:00:00Z" : null,
  durch_motor: false, grund: null, vorschlag_id: null });
/** Le verlauf de la scène navigateur (netz-rejeu-global.jsx), à l'identique. */
export const VERLAUF = {
  format: 2, stichtag: "2026-12-02", von: "2026-11-04", tage: 28, schalter: { stufen_an: false, testmodus: false },
  einstellungen: { version: 7, werte: { ...STANDARD, testmodus: false } }, stufen: [],
  ablaeufe: M.map((m) => ({ id: m.id, schritte: m.schritte.map((s) => ({ nr: s.nr, funktion_id: s.funktion_id, frist_werktage: s.frist_werktage })) })),
  schutz: Object.fromEntries(M.flatMap((m) => [[`ablauf:${m.id}`, null], ...m.schritte.map((s) => [`schritt:${m.id}#${s.nr}`, s.funktion_id === "lohn_buchhaltung" ? "paie" : null])])),
  stand: "0123456789abcdef0123456789abcdef", feiertage: [],
  funktionen: F.map((f) => ({ id: f.id, ohne_traeger: [], ohne_vertretung: [] })), gf_anzahl: 1, vorschlaege: [], aktionen: [], dossiers: [],
  vorgaenge: [...Array.from({ length: 6 }, (_, i) => vorgang(100 + i, "urlaubsantrag", 2, "disposition_el", "2026-11-12", "offen")),
    ...Array.from({ length: 3 }, (_, i) => vorgang(200 + i, "urlaubsantrag", 1, "personal_buero", "2026-11-12", "geschlossen")),
    ...Array.from({ length: 4 }, (_, i) => vorgang(300 + i, "krankmeldung", 2, "disposition_el", "2026-11-11", "offen"))],
};
export const REGLAGE = { liste: [{ version: 3, art: "anwenden", feld: "frist", ablauf_id: "krankmeldung", nr: 1, alt: { nr: 1, frist_werktage: 2 }, neu: { nr: 1, frist_werktage: 1 },
  grund: "Messung: Median 1 Werktag", geaendert_am: "2026-12-01T10:00:00Z", von_ich: true, gilt: true }], ablaeufe: M.map((m) => ({ id: m.id, version: m.version })) };
/** Les brouillons rendus (formulaire ouvert). */
export const ENTWUERFE = {
  leer: null,
  frist: { art: "frist", ablaufId: "urlaubsantrag", nr: 2, wert: 20, alt: 2, quelle: "lernen", beleg: { n: 6, median_wt: 9, tage: 28 } },
  traeger: { art: "traeger", ablaufId: "urlaubsantrag", nr: 2, wert: "personal_buero", quelle: "entlastung" },
  stufe: { art: "stufe", ablaufId: "krankmeldung", nr: null, wert: 3, quelle: "hand" },
  kette: { art: "eskalation", ablaufId: "urlaubsantrag", nr: 2, wert: ["erinnerung", "vertretung", "leitung"], quelle: "lernen", beleg: { n: 9, tage: 30 } },
  paliers: { art: "eskalation", ablaufId: "urlaubsantrag", nr: 2, wert: ["erinnerung:2", "vertretung:3", "leitung:5"], quelle: "lernen" },
};
