// M10-A13 (04.12) lot T17 — la scène AN du banc Chromium (zwilling-verantwortung-1204-browser.test.js) : la scène de bout en bout
// des lots L + R + QV-2 + G2 (clés AN) + zwilling:eskalation_verantwortung_1204 « an », Leitung, sous la carte des clés d'en-tête de
// PROD. Clients simulés (aucun réseau), appels comptés (window.__rufe). Le juge simulé : un Ablauf avec une étape Lohn
// (personal_lohn) « paie », Auslagen « geld », le reste « frei » ; la liste blanche suit la règle du serveur.
// DONNÉES INVENTÉES, aucune personne, aucune donnée de paie.
import { szene } from "./_zwilling-jumeau-szene.jsx";
import { KARTE_AN, LM, LF } from "./_zwilling-jumeau-daten.js";
import { _bancReglageClientSetzen } from "../../rejeuReglageDienst.js";
import { _bancKetteClientSetzen } from "../../zwillingEskalation.js";
import { _bancVerantwortungClientSetzen } from "../../zwillingEskalationVerantwortung.js";
import { STANDARD } from "../../../../lib/zwilling/reglerSimulation.js";

const PROD_KOPF = { "ui:entete_alle_1123": "an", "ui:entete_modell_1123": "an", "ln:struktur_1203": "an", "ui:zentrale_kopf": "an" };
const client = szene({ ...KARTE_AN, ...PROD_KOPF, "zwilling:eskalation_1204": "an", "zwilling:eskalation_verantwortung_1204": "an" });
_bancReglageClientSetzen(client);
const aktiv = LM.filter((m) => !m.archiviert);
const schutzVon = (m) => (m.schritte.some((s) => s.funktion_id === "personal_lohn") ? "paie" : m.id === "auslagen" ? "geld" : null);
const SCHUTZ = Object.fromEntries(aktiv.flatMap((m) => m.schritte.map((s) => [`${m.id}#${s.nr}`, schutzVon(m)])));
_bancKetteClientSetzen({ rpc: async (n, a) => {
  window.__rufe.push([n, a === undefined ? null : JSON.parse(JSON.stringify(a))]);
  if (n === "netz_eskalation_lesen") return { data: { max_werktage: 60, paliers: ["erinnerung", "vertretung", "leitung", "gf"], standard: STANDARD.paliers, schutz: SCHUTZ, ketten: [], liste: [] }, error: null };
  return { data: null, error: null };
} });
const ALLE = LF.map((f) => f.id).sort();
const z = { stand: new Map(), liste: [], version: 0 };
function lesen() {
  return { motor: true, standard: "einsatzleitung",
    ablaeufe: aktiv.map((m) => { const s = schutzVon(m); const st = z.stand.get(m.id) || { funktion_id: null, version: 0 };
      return { ablauf_id: m.id, funktion_id: st.funktion_id, version: st.version, schutz: s,
        erlaubt: s === null ? ALLE : [...new Set(m.schritte.map((x) => x.funktion_id))].sort() }; }),
    liste: z.liste.slice().reverse().map((v) => ({ ...v, gilt: (z.stand.get(v.ablauf_id) || {}).version === v.version })) };
}
function setzen(art, ablauf, alt, neu, grund, auf = null) {
  z.version += 1; z.stand.set(ablauf, { funktion_id: neu, version: z.version });
  z.liste.push({ version: z.version, art, ablauf_id: ablauf, alt, neu, zurueck_auf: auf, ergebnis: {}, grund, von_ich: true, geaendert_am: "2026-12-04T09:00:00Z" });
  return { version: z.version, ablauf_id: ablauf, funktion_id: neu };
}
_bancVerantwortungClientSetzen({ rpc: async (n, a) => {
  window.__rufe.push([n, a === undefined ? null : JSON.parse(JSON.stringify(a))]);
  if (n === "netz_verantwortung_lesen") return { data: lesen(), error: null };
  if (n === "netz_verantwortung_anwenden") {
    const e = a.p_entwurf; const st = z.stand.get(e.ablauf_id) || { funktion_id: null, version: 0 };
    if (st.version !== a.p_stand) return { data: null, error: { code: "PT409", message: "geändert" } };
    return { data: setzen("anwenden", e.ablauf_id, st.funktion_id, e.funktion_id, a.p_grund), error: null };
  }
  if (n === "netz_verantwortung_zurueck") {
    const v = z.liste.find((x) => x.version === a.p_version);
    return { data: setzen("zurueck", v.ablauf_id, v.neu, v.alt, a.p_grund, v.version), error: null };
  }
  return { data: null, error: null };
} });
