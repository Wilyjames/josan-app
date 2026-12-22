// ============================================================
//  V2 · ÉCRANS · stammqualitaet/stammHost.jsx (C2-MONTAGES-C2, lot F33) — le relais de « Vom Büro zu erfassen » (F14)
//  sous la Lage (V2LageKopf.jsx : ligne du retour complétée, import sur une ligne existante, aucune ligne ajoutée).
//  Clé AUS (concept:v2_stammqualitaet_1219 ≠ « an ») : `stammDazu(el)` rend `el` LUI-MÊME (même objet), l'écran n'est
//  même pas chargé (import à la demande) → hôte identique à l'octet. `buero` : le compte a un profil du bureau (noms
//  visibles, règle du Chef du 18.12) ; un compte Mitarbeiter seul → seulement des nombres. `onGehZu` : celui de l'hôte.
// ============================================================
import { appFaul as faul } from "../../kern/appFaul.js";   /* A61 : FaulerBildschirm par la porte (kern/appTor.js), sans chaîne vers la paie */
import { verlaufAkteur } from "../../../../lib/akteurKarte.js";
import { stammQualitaetAn } from "../../stammqualitaet/schalter.js"; import { nichtZugeordnetAn } from "../../stammqualitaet/nichtZugeordnet1222.js";

const Bildschirm = faul(() => import("./V2StammQualitaet.jsx").then((m) => ({ default: m.V2StammQualitaet })), { still: true }); const NichtZugeordnet = faul(() => import("./V2NichtZugeordnet1222.jsx").then((m) => ({ default: m.V2NichtZugeordnet1222 })), { still: true });

/** Un profil du bureau parmi ceux du compte (`droles`, à défaut `drole`) ; aucun acteur → faux. `ich` : banc. */
export function istBueroKonto(ich) {
  let a = ich;
  if (a === undefined) { try { a = verlaufAkteur(); } catch { a = null; } }
  if (typeof a === "string" || a == null) a = a ? { drole: a } : null;
  if (!a) return false;
  const l = Array.isArray(a.droles) && a.droles.length ? a.droles : a.drole ? [a.drole] : [];
  return l.some((d) => { const s = String(d == null ? "" : d).trim(); return s !== "" && s !== "mitarbeiter"; });
}

/** Clé AUS : l'élément de l'hôte tel quel. AN : l'élément, puis la liste « vom Büro zu erfassen » en dessous. */
export function stammDazu(el, { onGehZu = null } = {}) { if (nichtZugeordnetAn() && istBueroKonto()) return <>{stammNur(el, { onGehZu })}<NichtZugeordnet onGehZu={onGehZu} /></>; return stammNur(el, { onGehZu }); }   // concept:v2_nicht_zugeordnet_1222 (concept 5.4) : la carte tout en bas ; AUS : l'élément d'hier LUI-MÊME
function stammNur(el, { onGehZu = null } = {}) { if (!stammQualitaetAn()) return el;
  return <>{el}<Bildschirm buero={istBueroKonto()} onGehZu={onGehZu} /></>;
}
