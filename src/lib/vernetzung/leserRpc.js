// ============================================================
//  C21 (17.12.2026) — L'APPEL SERVEUR DU LECTEUR UNIQUE (src/lib/vernetzung/leser.js), posé par la couche d'I/O de l'app.
//  leser.js reste PUR (clés, plafonds, niveaux) : il n'importe plus src/supabase.js. Ce module lui donne l'appel par
//  défaut, le même qu'avant à l'octet (import paresseux du client, supabase.rpc, erreur levée). Importé par
//  src/data/backendFlag.js (chargé au démarrage de l'app, avant toute carte des clés) et par les deux écrans qui lisent
//  au serveur (SchutzRegler.jsx, KettenRegler.jsx). Les lecteurs purs (Planspiel lesen/**, netzSteuerung.js) ne
//  l'importent pas : ils n'atteignent plus supabase (garde H4 ④).
// ============================================================
import { vernetzungRpcSetzen, vernetzungKarteHoererSetzen } from "./leser.js"; import { pontKarteGekommen } from "./pontHoerer.js";   // H4 ④ (18.12) : le pont (LOT 56) est posé ici, pas dans leser.js

vernetzungKarteHoererSetzen((k) => pontKarteGekommen(k)); vernetzungRpcSetzen(leserAufruf);

// ------------------------------------------------------------
//  C25 (18.12.2026, journaux prod) — 124 refus 403 « Nur für das Büro » en 24 h : zwilling_schutz_regler_lesen et
//  zwilling_ablauf_stufen_lesen partaient à CHAQUE carte des clés pour des comptes sans profil du bureau.
//  La règle du serveur (20261217120200 l.456 et 20261217120300 l.753 → zwilling_regler_garde, 20261213090000 l.116) :
//  zwilling_konto_profile(auth.uid()) non vide, c.-à-d. role disposition ET un profil de zwilling_buero_profile().
//  Le client la connaît déjà : zwillingBuero() (zwillingRegler/freigabe1216.js, BUERO_PROFILE = zwilling_buero_profile).
//  Sous la clé zwilling:freigabe_vorab_1216 (AN en prod) : ① zwillingBuero() === false → AUCUN appel, l'erreur
//  « FREIGABE » est levée sur place (leser.js la prend comme un échec de lecture : null, les constantes d'aujourd'hui) ;
//  ② filet : un refus 42501 de ces lectures est retenu pour la session, la lecture n'est plus relancée.
//  Acteur inconnu : on appelle, le serveur juge (comme hier). Clé AUS : l'appel d'hier, à l'octet.
//  freigabe1216.js est importé à la demande (il importe backendFlag.js, qui importe ce fichier : pas de cycle au chargement).
// ------------------------------------------------------------
export const NUR_BUERO = Object.freeze(["zwilling_schutz_regler_lesen", "zwilling_ablauf_stufen_lesen"]);
const ABGELEHNT = new Set();
let pruefung = async () => { const f = await import("../../modules/zwillingRegler/freigabe1216.js"); return { an: f.freigabeVorabAn(), buero: f.zwillingBuero() }; };
let rufen = async (n, a) => { const { supabase } = await import("../../supabase.js"); return supabase.rpc(n, a); };
/** Bancs seulement : la vérification (clé, bureau) et l'appel injectés ; null = les vrais. Vide aussi la mémoire des refus. */
export function _leserRpcSetzen({ pruefen = null, rpc = null } = {}) {
  ABGELEHNT.clear();
  pruefung = pruefen || (async () => { const f = await import("../../modules/zwillingRegler/freigabe1216.js"); return { an: f.freigabeVorabAn(), buero: f.zwillingBuero() }; });
  rufen = rpc || (async (n, a) => { const { supabase } = await import("../../supabase.js"); return supabase.rpc(n, a); });
}
const freigabeFehler = () => Object.assign(new Error("Nicht freigegeben."), { code: "FREIGABE" });
/** L'appel serveur du lecteur unique. */
export async function leserAufruf(n, a) {
  let an = false;
  if (NUR_BUERO.includes(n)) {
    let p = null;
    try { p = await pruefung(); } catch { p = null; }
    an = !!(p && p.an);
    if (an && (p.buero === false || ABGELEHNT.has(n))) throw freigabeFehler();
  }
  const { data, error } = await rufen(n, a);
  if (error) { if (an && error.code === "42501") ABGELEHNT.add(n); throw error; }
  return data;
}
