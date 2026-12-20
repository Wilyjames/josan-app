// ============================================================
//  ZWILLING · « PROFIL-VERTEILUNG (v3) » — LA CLÉ, LES TEXTES, LES TROIS APPELS (M3-P3, 07.12, lot 3 profil ; M3-V3, 08.12 : v3).
//  Clé read_from `netz:profil_verteilung_1207` (serveur ET client, en plus de `tagesbericht:netz`) ; serveur 20261207120700
//  (chaque fonction lève 55000 tant qu'elle n'est pas « an »). Seul « an » allume ; absente, « aus », « AN », carte illisible
//  ou lecteur en panne : faux — l'écran d'hier, octet pour octet, aucun appel.
//  La PROPOSITION est celle du serveur (v3 : src/modules/tagesbericht/profilVerteilungV3.json recopiée dans 20261208000700 — un
//  delta après la v2 appliquée, profilVerteilungV2.json / 20261207120700) : fermée,
//  jugée élément par élément (anwendbar, schon, gesperrt, nicht_anwendbar). Le client ne juge rien et n'ajoute rien.
//   · lesen()        → netz_profil_verteilung_lesen        : éléments, avant → après, compteurs, nicht anwendbar, versions
//   · uebernehmen()  → netz_profil_verteilung_uebernehmen  : le SEUL geste qui écrit (Leitung), idempotent
//   · zurueck()      → netz_profil_verteilung_zurueck      : reprend la dernière version appliquée
//  Démo : rien n'est appelé. docs/schalter/netz-profil-verteilung-1207.md
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { DEMO } from "../../lib/storage.js";
import { DROLE_LABEL } from "../../lib/roles.js";
import { tagesberichtNetzAn } from "./schalter.js";
import { verteilungDarf } from "./zwillingVerteilung.js";
import { fehlerAus } from "./repository.js"; import { vorabRpc, REGEL } from "../../lib/refusVorab1218.js";

export const PROFIL_VERTEILUNG_SCHALTER = "netz:profil_verteilung_1207";

/** La clé du lot (et celle du réseau). */
export function profilVerteilungAn() {
  try { return tagesberichtNetzAn() === true && schalterAn(PROFIL_VERTEILUNG_SCHALTER) === true; } catch { return false; }
}
/** La carte se monte-t-elle dans le Cockpit ? Droit de la Steuerung, clé, rôle Leitung (le même juge que T16) ; le serveur rejuge (42501). */
export function profilVerteilungHier(an, drole) { return !!an && an.steuerung === true && profilVerteilungAn() && verteilungDarf(drole); }

export const PROFIL_VERTEILUNG_TEXT = Object.freeze({
  titel: "Profil-Verteilung (v3)",
  was: "Der Vorschlag v3 nach der Prüfung der 53 Abläufe: einzelne Schritte bekommen nach der Verteilung v2 ein anderes Profil oder parallele Teile. Der Zwilling ändert nichts — nur du übernimmst, in einem Schritt; Zurücknehmen bleibt möglich (erst v3, dann v2).",
  lesen: "Vorschlag lesen",
  zu: "Schließen",
  nicht_gelesen: "nicht gelesen",
  server_aus: "Die Profil-Verteilung ist auf dem Server ausgeschaltet.",
  konflikt: "Inzwischen geändert — bitte den Vorschlag neu lesen.",
  schutz: "Die Liste ist fest. Der Server prüft jeden Schritt: was zum Lohn geht, bleibt beim Lohn; ein Schritt wird nur umgestellt, wenn er noch so ist, wie v2 ihn gesetzt hat — von Hand Geändertes wird nicht überschrieben.",
  uebernehmen: "Übernehmen",
  nichts: "Nichts mehr zu übernehmen — alles ist schon so.",
  zurueck: "Zurücknehmen",
  zurueckgenommen: "Zurückgenommen — die Abläufe sind wieder wie vorher.",
  versionen: "Übernommene Versionen",
  nicht_anwendbar: "Nicht anwendbar",
  hinweise: "Hinweise",
  ablaeufe: "Abläufe",
  leitung: "Nur die Geschäftsführung übernimmt. Laufende Abläufe behalten ihre Kopie; neue Abläufe starten mit den Profilen.",
});

const GRUND = Object.freeze({
  lohn: "Bleibt, wo es ist: was zum Lohn geht, bleibt beim Lohn.",
  vier_augen: "Vier-Augen-Prüfung: ein Profil kann „eine andere Person“ nicht ausdrücken.",
  ablauf_fehlt: "Ablauf nicht gefunden oder archiviert.",
  geaendert: "Der Schritt wurde inzwischen geändert — nicht gefunden.",
  mehrdeutig: "Mehrere gleiche Schritte im Ablauf — nicht eindeutig.",
  belegt: "Hat schon ein von Hand gesetztes Profil oder Teile — wird nicht überschrieben.",
  anders: "Der Schritt ist nicht mehr so, wie die Verteilung v2 ihn gesetzt hat — wird nicht überschrieben.",
  profil_aus: "Profile sind ausgeschaltet (netz:profil_empfang_1206).",
  teile_aus: "Parallele Teile sind ausgeschaltet (netz:profil_teile_1206).",
  ziel_fehlt: "Die Funktion des neuen Schritts fehlt.",
});
/** Le motif lisible d'un élément non applicable (texte fixe de la liste si présent, sinon le motif du juge). */
export function profilVerteilungGrund(e) {
  if (e && typeof e.text === "string" && e.text) return e.text;
  return GRUND[e && e.grund] || "Nicht anwendbar.";
}
const profilName = (p) => DROLE_LABEL[p] || String(p || "");
/** « vorher » / « nachher » d'un élément en mots : Profil, ou les Teile (Profil: Titel), ou « ohne Profil ». */
export function profilVerteilungZiel(z) {
  if (!z || typeof z !== "object") return "ohne Profil";
  if (typeof z.profil === "string") return profilName(z.profil);
  if (Array.isArray(z.teile)) return `Teile: ${z.teile.map((t) => `${profilName(t && t.profil)} (${t && t.titel})`).join(" · ")}`;
  return "ohne Profil";
}
/** Les éléments de la lecture, groupés par Ablauf dans l'ordre du serveur. */
export function profilVerteilungGruppen(lesung) {
  const g = new Map();
  for (const e of Array.isArray(lesung && lesung.elemente) ? lesung.elemente : []) {
    if (!e || typeof e !== "object") continue;
    if (!g.has(e.ablauf_id)) g.set(e.ablauf_id, { id: e.ablauf_id, name: e.ablauf_name || e.ablauf_id, elemente: [] });
    g.get(e.ablauf_id).elemente.push(e);
  }
  return [...g.values()];
}

// ---- les trois appels ------------------------------------------------------------------------------------------------------
const LESEN_NICHT = "Der Vorschlag konnte nicht geladen werden.";
const GESPEICHERT_NICHT = "Nicht übernommen — bitte erneut versuchen.";
export const PROFIL_VERTEILUNG_DEMO_TEXT = "Die Profil-Verteilung ist in der Demo nicht verfügbar.";
let bancClient = null;
/** Bancs : poser un client simulé (sinon le client de la maison). */
export function _bancProfilVerteilungClientSetzen(c) { bancClient = c || null; }
function demoAn() { try { return !!DEMO && !bancClient; } catch { return false; } }
async function aufruf(generisch, rufen) {
  if (demoAn()) return { fehler: PROFIL_VERTEILUNG_DEMO_TEXT, code: null };
  let res;
  try {
    const supabase = bancClient || (await import("../../supabase.js")).supabase;
    res = await rufen(supabase);
  } catch (e) { return fehlerAus(e, generisch); }
  const { data, error } = res || {};
  if (error) {
    const f = fehlerAus(error, generisch);
    if (String(error.code) === "55000" && /ausgeschaltet/i.test(String(error.message || ""))) return { ...f, fehler: PROFIL_VERTEILUNG_TEXT.server_aus, serverAus: true };
    if (String(error.code) === "PT409") return { ...f, fehler: PROFIL_VERTEILUNG_TEXT.konflikt, konflikt: true };
    return f;
  }
  return data;
}

export const profilVerteilungRepository = Object.freeze({
  /** → { an, stand, elemente, nicht_anwendbar, hinweise, zaehler, versionen } | { fehler, code } */
  lesen() { return aufruf(LESEN_NICHT, (s) => vorabRpc("netz_profil_verteilung_lesen", REGEL.LEITUNG, () => s.rpc("netz_profil_verteilung_lesen", {}))); },
  /** Übernehmen : l'empreinte de l'état lu ; tout ce qui est anwendbar, en une fois (le serveur rejuge). */
  uebernehmen({ stand } = {}) { return aufruf(GESPEICHERT_NICHT, (s) => s.rpc("netz_profil_verteilung_uebernehmen", { p_stand: stand || null })); },
  /** Zurücknehmen de la dernière version appliquée. */
  zurueck({ version } = {}) { return aufruf(GESPEICHERT_NICHT, (s) => s.rpc("netz_profil_verteilung_zurueck", { p_version: version ?? null })); },
});
