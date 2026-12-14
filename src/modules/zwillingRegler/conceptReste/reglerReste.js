// ============================================================
//  Z1 · C-reste (13.12.2026) — LES LECTURES ET LE GESTE DU RESTE DU CONCEPT (clé zwilling:concept_reste_1213 ;
//  migration 20261213170000_zwilling_concept_reste.sql). AUS : rien n'est lu, rien n'est écrit.
//   · dossierLesen        (R6, concept A ch. 7) : chaque décision du régulateur, une seule liste (Regler + Soll de la chaîne) ;
//   · titulareLesen       (R10, M4.7) : qui tient chaque profil du bureau, absent ou non ;
//   · stoerungMelden      (R2, concept A ch. 2) : une Sperrpause qui tombe, une panne — un événement de la file unique,
//     routé par le serveur vers ses profils (porte zwilling_ereignis_melden, clé zwilling:ein_zustand_1213).
//  Une lecture tombée vaut { fehler, code } : l'écran le dit, n'invente rien. Aucune donnée de paie.
// ============================================================
import { useEffect, useState } from "react";
import { conceptResteAn } from "./schalter.js";
import { ereignisMelden } from "../../zwillingZustand/laden.js";

async function echtesRpc(name, args) {
  const { supabase } = await import("../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}
async function tor(name, args, rpc) {
  try { return await rpc(name, args); } catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
}

export async function dossierLesen({ rpc = echtesRpc, an = conceptResteAn } = {}) {
  if (!an()) return null;
  const r = await tor("zwilling_dossier_lesen", {}, rpc);
  if (r && r.fehler) return r;
  return { eintraege: r && Array.isArray(r.eintraege) ? r.eintraege : [], gelesenAm: (r && r.gelesen_am) || null };
}

/** Le Dossier dans la forme de la chronologie premium : le Soll de la chaîne est une part (0..1), le retour au Soll
 *  déduit se dit en mots. Les traces du Regler passent telles quelles. */
export function dossierAlsVerlauf(eintraege = []) {
  const teil = (x) => (x && x.wert != null && x.einheit == null && Number(x.wert) <= 1 ? { ...x, einheit: "anteil" } : x);
  return (Array.isArray(eintraege) ? eintraege : []).map((h) => {
    if (h.quelle !== "kette") return h;
    const zurueck = h.nachher && (h.nachher.geste === "zuruecksetzen" || h.nachher.wert == null);
    return { ...h, vorher: teil(h.vorher), nachher: zurueck ? { titel: "abgeleiteter Wert" } : teil(h.nachher) };
  });
}

let TITULARE = null;
export function _titulareSetzen(x) { TITULARE = x; }
export async function titulareLesen({ rpc = echtesRpc, an = conceptResteAn } = {}) {
  if (!an()) return null;
  const r = await tor("zwilling_regler_titulare", {}, rpc);
  if (r && r.fehler) return r;
  TITULARE = Array.isArray(r) ? r : [];
  return TITULARE;
}

/** Le crochet commun des cartes de la matrice : une lecture pour toutes. */
let LAEUFT = null;
export function useTitulare(an = true) {
  const ein = an && conceptResteAn();
  const [t, setT] = useState(TITULARE);
  useEffect(() => {
    if (!ein) return undefined;
    let aus = false;
    if (TITULARE == null) { LAEUFT = LAEUFT || titulareLesen().finally(() => { LAEUFT = null; }); LAEUFT.then((x) => { if (!aus) setT(x); }); }
    return () => { aus = true; };
  }, [ein]);
  return ein ? t : null;
}

/** Les perturbations que l'app suit (concept A ch. 2). */
export const STOERUNGEN = Object.freeze({
  sperrpause: { titel: "Sperrpause entfällt", objektArt: "schicht", hinweis: "Einsatzleitung, Projektleitung, Fahrgemeinschaft, Unterkunft und LN werden benachrichtigt." },
  panne: { titel: "Panne am Fahrzeug", objektArt: "fahrzeug", hinweis: "Fuhrpark, Einsatzleitung und Fahrgemeinschaft werden benachrichtigt." },
  // Z1 AUTO-VERW (14.12) concept §12 : l'alarme directe à la GF ; seulement clés autopilot:verwaltung_1214 + zwilling:autopilot_1214 AN
  sicherheitsrisiko: { titel: "Sicherheitsrisiko", objektArt: "schicht", hinweis: "Geht sofort direkt an die Geschäftsführung, mit Glocke.", autopilot: true },
});
const REF_OK = /^[A-Za-z0-9_:.#|-]{1,120}$/;
/** La référence d'un objet, au format que le serveur accepte (lettres, chiffres, « _:.#|- »). */
export const objektRef = (s) => String(s || "").trim().replace(/\s+/g, "-").replace(/[^A-Za-z0-9_:.#|-]/g, "").slice(0, 120);

export async function stoerungMelden(art, ref, { melden = ereignisMelden, an = conceptResteAn } = {}) {
  const s = STOERUNGEN[art];
  if (!an() || !s) return null;
  if (s.autopilot) return autopilotVerwAn() ? sicherheitsrisikoMelden(s.objektArt, objektRef(ref)) : null;   // Z1 AUTO-VERW (14.12) : sa porte à lui (AUS : rien)
  const fz = art === "panne" && objektSchluesselAn() ? fahrzeugKette(ref) : "";   // Z1 N3 339 (2) : AN → la Panne porte la clé t7 du véhicule
  const r = fz ? kurzHash(fz) : objektRef(ref);
  if (!REF_OK.test(r)) return { fehler: true, code: "22023" };
  const out = await melden({ art, objektArt: s.objektArt, objektRef: r, titel: s.titel });
  return out == null ? { fehler: true, code: "55000" } : out;
}
import { objektSchluesselAn, fahrzeugKette } from "../../zwillingZustand/objektSchluessel1213.js"; import { kurzHash } from "../../zwillingZustand/assistenten.js";   // Z1 N3 (13.12) ligne 339 (2) — AUS : la référence d'hier
import { autopilotVerwAn } from "../../verwaltung/autopilot/schalter.js"; import { sicherheitsrisikoMelden } from "../../verwaltung/autopilot/sicherheit.js";   // Z1 AUTO-VERW (14.12) — AUS : rien
