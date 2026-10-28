// ============================================================
//  R3.4 · 28.10.2026 (perf boot) — LES TÊTES DES DOCUMENTS, POUR LE MENU.
//
//  Les compteurs du Postfach LN du menu (`useLnMenueQuellen`) tiraient le
//  catalogue ENTIER (boot-bank : 8 245 Ko, repos ≈ 8,2 s au lieu de ≈ 5 s pour
//  master, chefin, teamleiter, lnb, qm). Ce qu'ils lisent d'une fiche : tout
//  sauf `tabellen`, et de `felder` trois champs (`KOPF_FELDER`). La tête vient
//  du serveur (`dokumente_koepfe_lesen`, 20261029160610, sous la RLS de
//  l'appelant) ; sans elle (démo, poste seul, porte absente, refus, saisie de
//  ce poste encore en file), du catalogue lu comme avant, réduit ICI par la
//  MÊME règle — le banc r34-ln-menue-koepfe tient les deux égales, et les
//  sources du menu égales sur catalogue entier ou têtes.
// ============================================================
import { dokumentAblage, DOKUMENTE_KEY } from "./ablage.js";
import { normDokument } from "./objekt.js";
import { DEMO, istTeamModus, ausstehendeSchreibungen } from "../storage.js";
import { katalogFuerKoepfeTeilen } from "./planFolgerEntscheid.js";

export const DOKUMENTE_KOEPFE_QK = ["dokumente", "koepfe"];
export const KOPF_FELDER = Object.freeze(["anr", "lnNr", "baustelle"]);

/** La tête d'UNE fiche brute (la règle de 20261029160610, mot pour mot). */
export function dokumentKopf(d) {
  if (!d || typeof d !== "object" || Array.isArray(d)) return d;
  const { tabellen: _t, ...rest } = d;
  void _t;
  if (rest.felder && typeof rest.felder === "object" && !Array.isArray(rest.felder)) {
    const f = {};
    for (const k of KOPF_FELDER) if (Object.prototype.hasOwnProperty.call(rest.felder, k)) f[k] = rest.felder[k];
    rest.felder = f;
  }
  return rest;
}

let tuerFehlt = false;
const standardRpc = async (name) => (await import("../../supabase.js")).supabase.rpc(name);

// R3.5 · 28.10.2026 (perf, coordination (1)) — UNE lecture des têtes au 1er
// démarrage, partagée : le planFolger compare désormais sur les têtes
// (`koepfeFuerPlanFolger`), et la PREMIÈRE lecture des têtes du menu, quand le
// planFolger passe (planFolgerEntscheid.js), reçoit la même réponse au lieu de
// relire. Avant (R3.4) : le menu dérivait ses têtes du catalogue ENTIER que le
// planFolger lisait.
let geteilt = null;

async function lesen(rpc) {
  const ausServer = !DEMO && istTeamModus() && !tuerFehlt
    && !ausstehendeSchreibungen().some((x) => x && x.key === DOKUMENTE_KEY);
  if (ausServer) {
    try {
      const { data, error, status } = await rpc("dokumente_koepfe_lesen");
      if (error) { if (status === 404 || /PGRST202|42883/.test(String(error.code || ""))) tuerFehlt = true; }
      else if (data && Array.isArray(data.liste)) return data.liste.map(normDokument).filter(Boolean);
    } catch { /* réseau : le catalogue, comme avant */ }
  }
  return (await dokumentAblage.liste()).map((d) => normDokument(dokumentKopf(d))).filter(Boolean);
}

/** Les têtes, sous la forme de `dokumentAblage.liste()` (normalisées). */
export async function dokumenteKoepfe({ rpc = standardRpc, warteMs } = {}) {
  if (await katalogFuerKoepfeTeilen(warteMs) && geteilt) {
    try { return await geteilt; } catch { /* lecture du planFolger tombée : la nôtre */ }
  }
  return lesen(rpc);
}

/** La lecture des têtes du planFolger : la même réponse sert la première lecture du menu. */
export function koepfeFuerPlanFolger({ rpc = standardRpc } = {}) {
  const p = lesen(rpc);
  if (!geteilt) geteilt = p;
  return p;
}

/** Pour les bancs. */
export function _koepfeVergessen() { tuerFehlt = false; geteilt = null; }
