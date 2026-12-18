// ============================================================
//  C21 (17.12.2026) — L'APPEL SERVEUR DU LECTEUR UNIQUE (src/lib/vernetzung/leser.js), posé par la couche d'I/O de l'app.
//  leser.js reste PUR (clés, plafonds, niveaux) : il n'importe plus src/supabase.js. Ce module lui donne l'appel par
//  défaut, le même qu'avant à l'octet (import paresseux du client, supabase.rpc, erreur levée). Importé par
//  src/data/backendFlag.js (chargé au démarrage de l'app, avant toute carte des clés) et par les deux écrans qui lisent
//  au serveur (SchutzRegler.jsx, KettenRegler.jsx). Les lecteurs purs (Planspiel lesen/**, netzSteuerung.js) ne
//  l'importent pas : ils n'atteignent plus supabase (garde H4 ④).
// ============================================================
import { vernetzungRpcSetzen, vernetzungKarteHoererSetzen } from "./leser.js"; import { pontKarteGekommen } from "./pontHoerer.js"; import { readFromKarte } from "../schalterKarte.js"; import { verlaufAkteur } from "../akteurKarte.js";   // H4 ④ (18.12) : le pont (LOT 56) est posé ici, pas dans leser.js

vernetzungKarteHoererSetzen((k) => pontKarteGekommen(k)); vernetzungRpcSetzen(leserAufruf);

// ------------------------------------------------------------
//  C25 (18.12.2026, journaux prod) — 124 refus 403 « Nur für das Büro » en 24 h : zwilling_schutz_regler_lesen et
//  zwilling_ablauf_stufen_lesen partaient à CHAQUE carte des clés pour des comptes sans profil du bureau.
//  La règle du serveur (20261217120200 l.456 et 20261217120300 l.753 → zwilling_regler_garde, 20261213090000 l.116) :
//  zwilling_konto_profile(auth.uid()) non vide, c.-à-d. role disposition ET un profil de zwilling_buero_profile().
//  Le client la connaît déjà : la règle de zwillingBuero() (zwillingRegler/freigabe1216.js), rejouée ici (bueroKonto).
//  Sous la clé zwilling:freigabe_vorab_1216 (AN en prod) : ① bueroKonto() === false → AUCUN appel, l'erreur
//  « FREIGABE » est levée sur place (leser.js la prend comme un échec de lecture : null, les constantes d'aujourd'hui) ;
//  ② filet : un refus 42501 de ces lectures est retenu pour la session, la lecture n'est plus relancée.
//  Acteur inconnu : on appelle, le serveur juge (comme hier). Clé AUS : l'appel d'hier, à l'octet.
// ------------------------------------------------------------
export const NUR_BUERO = Object.freeze(["zwilling_schutz_regler_lesen", "zwilling_ablauf_stufen_lesen"]);
export const FREIGABE_SCHALTER_1216 = "zwilling:freigabe_vorab_1216";
/** zwilling_buero_profile() (20261213030000 l.115), dans l'ordre ; = BUERO_PROFILE de zwillingRegler/stand.js (banc ①). */
export const BUERO_LISTE = Object.freeze(["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung",
  "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"]);
const ABGELEHNT = new Set();
// Lectures synchrones de modules purs (la carte que pose backendFlag.js, l'acteur courant) : même règle que
// freigabe1216.js#zwillingBuero, sans l'importer (il importe backendFlag.js, qui importe ce fichier).
const ECHT = Object.freeze({ an: () => readFromKarte()[FREIGABE_SCHALTER_1216] === "an", akteur: verlaufAkteur });
let quellen = ECHT;
let rufen = async (n, a) => { const { supabase } = await import("../../supabase.js"); return supabase.rpc(n, a); };
/** Bancs seulement : la clé et l'acteur ({ an, akteur }) et l'appel injectés ; null = les vrais. Vide la mémoire des refus. */
export function _leserRpcSetzen({ q = null, rpc = null } = {}) {
  ABGELEHNT.clear();
  quellen = q || ECHT;
  rufen = rpc || (async (n, a) => { const { supabase } = await import("../../supabase.js"); return supabase.rpc(n, a); });
}
/** Le compte a-t-il un profil du bureau du Zwilling ? true / false ; null = inconnu (règle de freigabe1216.js). */
export function bueroKonto(a) {
  if (!a) return null;
  if (a.drole === "mitarbeiter" || a.rolle === "mitarbeiter") return false;   // C2b : la session MA se lit au profil
  return [a.drole, ...(Array.isArray(a.droles) ? a.droles : [])].filter(Boolean).map(String).some((p) => BUERO_LISTE.includes(p));
}
const freigabeFehler = () => Object.assign(new Error("Nicht freigegeben."), { code: "FREIGABE" });
/** L'appel serveur du lecteur unique. */
export async function leserAufruf(n, a) {
  let an = false;
  if (NUR_BUERO.includes(n)) {
    try { an = quellen.an() === true; } catch { an = false; }
    let buero = null;
    if (an) { try { buero = bueroKonto(quellen.akteur()); } catch { buero = null; } }
    if (an && (buero === false || ABGELEHNT.has(n))) throw freigabeFehler();
  }
  const { data, error } = await rufen(n, a);
  if (error) { if (an && error.code === "42501") ABGELEHNT.add(n); throw error; }
  return data;
}
