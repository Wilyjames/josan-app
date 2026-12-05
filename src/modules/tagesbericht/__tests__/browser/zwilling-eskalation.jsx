// M10 (04.12) lot G2 — la scène AN du banc Chromium (zwilling-eskalation-1204-browser.test.js) : la scène de bout en bout des lots
// L + R + QV-2 (3 clés AN) + la clé zwilling:eskalation_1204 « an », Leitung. Le client simulé des chaînes (aucun réseau) garde
// l'état : netz_eskalation_anwenden pose la chaîne et une version, netz_eskalation_zurueck la retire (version neuve) ; tous les
// appels sont comptés (window.__rufe). Le juge simulé : Lohn (personal_lohn) « paie », Auslagen « geld », le reste « frei ».
// DONNÉES INVENTÉES, aucune personne, aucune donnée de paie.
import { szene } from "./_zwilling-jumeau-szene.jsx";
import { KARTE_AN, LM } from "./_zwilling-jumeau-daten.js";
import { _bancReglageClientSetzen } from "../../rejeuReglageDienst.js";
import { _bancKetteClientSetzen } from "../../zwillingEskalation.js";
import { STANDARD } from "../../../../lib/zwilling/reglerSimulation.js";

const client = szene({ ...KARTE_AN, "zwilling:eskalation_1204": "an" });
_bancReglageClientSetzen(client);
const SCHUTZ = Object.fromEntries(LM.filter((m) => !m.archiviert).flatMap((m) => m.schritte.map((s) => [`${m.id}#${s.nr}`,
  s.funktion_id === "personal_lohn" ? "paie" : m.id === "auslagen" ? "geld" : null])));
const zustand = { ketten: [], liste: [], version: 0 };
const zeile = (a, n) => zustand.ketten.find((k) => k.ablauf_id === a && k.nr === n);
function lesen() {
  return { max_werktage: 60, paliers: ["erinnerung", "vertretung", "leitung", "gf"], standard: STANDARD.paliers, schutz: SCHUTZ,
    ketten: zustand.ketten.map((k) => ({ ...k })), liste: zustand.liste.slice().reverse().slice(0, 50).map((v) => ({ ...v,
      gilt: JSON.stringify((zeile(v.ablauf_id, v.nr) || {}).kette ?? null) === JSON.stringify(v.neu ?? null) && (zeile(v.ablauf_id, v.nr) || {}).version === v.version })) };
}
function setzen(art, a, n, alt, neu, grund, quelle) {
  zustand.version += 1;
  const z = zeile(a, n);
  if (z) { z.kette = neu; z.version = zustand.version; } else zustand.ketten.push({ ablauf_id: a, nr: n, kette: neu, version: zustand.version });
  zustand.liste.push({ version: zustand.version, art, ablauf_id: a, nr: n, alt, neu, zurueck_auf: null, quelle, grund, von_ich: true, geaendert_am: "2026-12-04T09:00:00Z" });
  return { version: zustand.version, ablauf_id: a, nr: n, kette: neu };
}
_bancKetteClientSetzen({ rpc: async (n, a) => {
  window.__rufe.push([n, a === undefined ? null : JSON.parse(JSON.stringify(a))]);
  if (n === "netz_eskalation_lesen") return { data: lesen(), error: null };
  if (n === "netz_eskalation_anwenden") {
    const e = a.p_entwurf; const z = zeile(e.ablauf_id, e.nr);
    if ((z ? z.version : 0) !== a.p_stand) return { data: null, error: { code: "PT409", message: "Stand veraltet" } };
    return { data: setzen("anwenden", e.ablauf_id, e.nr, z ? z.kette : null, e.wert, a.p_grund, e.quelle || "hand"), error: null };
  }
  if (n === "netz_eskalation_zurueck") {
    const v = zustand.liste.find((x) => x.version === a.p_version);
    return { data: setzen("zurueck", v.ablauf_id, v.nr, v.neu, v.alt, a.p_grund, "hand"), error: null };
  }
  return { data: null, error: null };
} });
