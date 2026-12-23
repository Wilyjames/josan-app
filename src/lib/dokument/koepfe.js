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
import { DEMO, istTeamModus, ausstehendeSchreibungen, aufSchreiben } from "../storage.js";
import { kopfStandLesen, kopfStandStoerung, istNetzStoerung } from "./kopfStand.js";

import { perfSchalterAn } from "../imLeerlauf.js";
export const DOKUMENTE_KOEPFE_QK = ["dokumente", "koepfe"];
import { KOPF_FELDER } from "./kopfWache.js"; export { KOPF_FELDER };   // K3-SCHALTER-D2 : la liste vit dans kopfWache.js (ablage.js la lit sans cycle)

/** La tête d'UNE fiche brute (la règle de 20261029160610, mot pour mot ; 20261030350100 : sans le trait des signatures). */
export function dokumentKopf(d) {
  if (!d || typeof d !== "object" || Array.isArray(d)) return d;
  const { tabellen: _t, ...rest } = d;
  void _t;
  if (rest.felder && typeof rest.felder === "object" && !Array.isArray(rest.felder)) {
    const f = {};
    for (const k of KOPF_FELDER) if (Object.prototype.hasOwnProperty.call(rest.felder, k)) f[k] = rest.felder[k];
    rest.felder = f;
  }
  if (Array.isArray(rest.unterschriften)) rest.unterschriften = rest.unterschriften.map(kopfUnterschrift);
  return rest;
}

// R3.5.5 · EXT-27 · H5 (28.10.2026, 20261030350100) — der Strich einer
// Unterschrift (PNG als data URL) bleibt im Katalog ; im Kopf steht EIN festes
// 1×1-GIF. Nicht `true` : `unterschriftEintrag` behält nur `data:image/…` —
// der Platzhalter hält Menü, planFolger, inhaltGesperrt gleich. Jedes andere
// Feld bleibt. Bank : src/__tests__/w4/r355-kopf-ohne-bild-pglite.test.js
export const KOPF_BILD = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
function kopfUnterschrift(u) {
  if (!u || typeof u !== "object" || Array.isArray(u) || typeof u.bild !== "string" || !u.bild.startsWith("data:image/")) return u;
  return { ...u, bild: KOPF_BILD };
}

let tuerFehlt = false;
// 23.12 · Z5 : `(name) => rpc(name)` perdait les arguments. Le « depuis » (p_zug, LOT B2) n'arrivait donc jamais au serveur, qui rendait la liste ENTIÈRE à chaque fois. AUS (perf:start_lesen_1223) : comme hier.
const standardRpc = async (name, args) => { const { supabase } = await import("../../supabase.js"); return perfSchalterAn("perf:start_lesen_1223") ? supabase.rpc(name, args) : supabase.rpc(name); };

// R3.5 · 28.10.2026 (perf, coordination (1) + Zusatz) — UNE lecture des têtes
// au démarrage, partagée SANS attendre : chaque lecture se range dans `frisch`
// (valable `TEILEN_MS`, effacée par toute écriture de `state:dokumente` de ce
// poste). Le planFolger (`koepfeFuerPlanFolger`) reprend une lecture fraîche ;
// le menu reprend, à SA PREMIÈRE lecture seulement, celle que le planFolger
// vient de faire — ses relectures (temps réel, invalidation) relisent.
// Avant (R3.4 / (1)) : le menu attendait la décision du planFolger (≈ 2 s).
export const TEILEN_MS = 5000;
let frisch = null;          // { p, am }
let menueGelesen = false;
let horcht = false;
const merken = (p) => { frisch = { p, am: Date.now() }; p.catch(() => { if (frisch && frisch.p === p) frisch = null; }); return p; };
const nochFrisch = () => frisch && Date.now() - frisch.am < TEILEN_MS ? frisch.p : null;
function horchen() {
  if (horcht) return; horcht = true;
  try { aufSchreiben((key) => { if (key === DOKUMENTE_KEY) frisch = null; }); } catch { /* hors navigateur */ }
}

// K3-LN-MITTEL · 30.10.2026 (Audit 12-8) — LA TÊTE TOMBÉE NE COÛTE PLUS LE
// CATALOGUE AU planFolger. Réseau ou 5xx sur la porte des têtes : le menu
// garde son repli (il doit montrer quelque chose) ; le planFolger, lui, reçoit
// `KOEPFE_AUSGEFALLEN` et ne mesure pas ce passage (planFolger.js,
// `nichtGemessen`) au lieu de lire ≈ 8 Mo au démarrage. Un serveur d'avant la
// porte (404 sur les deux) garde le catalogue : sans lui, rien ne naîtrait là.
export const KOEPFE_AUSGEFALLEN = "koepfe_ausgefallen";
const ausgefallen = () => Object.assign(new Error("Dokument-Köpfe nicht lesbar"), { code: KOEPFE_AUSGEFALLEN });

async function lesen(rpc, teilen = false, katalogRueckfall = true) {
  const ausServer = !DEMO && istTeamModus() && !tuerFehlt
    && !ausstehendeSchreibungen().some((x) => x && x.key === DOKUMENTE_KEY);
  if (ausServer) {
    // EXT-17 : la porte unique (têtes + nombre du badge, une lecture partagée) ; R3.4 contre un serveur d'avant
    const s = await kopfStandLesen({ rpc, frischMs: teilen ? TEILEN_MS : 0 });
    if (s && Array.isArray(s.liste)) return s.liste.map(normDokument).filter(Boolean);
    if (s === null && !katalogRueckfall && kopfStandStoerung() === "netz") throw ausgefallen();   // refus de droit ou réponse invalide : le catalogue, comme avant (K3-PRÜFER-D ②)
    if (s === undefined) {
      let netz = false;
      try {
        const { data, error, status } = await rpc("dokumente_koepfe_lesen");
        if (error) { if (status === 404 || /PGRST202|42883/.test(String(error.code || ""))) tuerFehlt = true; else netz = istNetzStoerung(status); }
        else if (data && Array.isArray(data.liste)) return data.liste.map(normDokument).filter(Boolean);
      } catch { netz = true; /* réseau : le catalogue, comme avant — sauf pour le planFolger */ }
      if (netz && !katalogRueckfall) throw ausgefallen();
    }
  }
  return (await dokumentAblage.liste()).map((d) => normDokument(dokumentKopf(d))).filter(Boolean);
}

/** Les têtes, sous la forme de `dokumentAblage.liste()` (normalisées). */
export async function dokumenteKoepfe({ rpc = standardRpc } = {}) {
  horchen();
  const erste = !menueGelesen; menueGelesen = true;
  const p = erste ? nochFrisch() : null;
  if (p) { try { return await p; } catch { /* lecture du planFolger tombée : la nôtre */ } }
  return merken(lesen(rpc, erste));
}

/** La lecture des têtes du planFolger : reprend une lecture fraîche (menu ou planFolger). */
export function koepfeFuerPlanFolger({ rpc = standardRpc } = {}) {
  horchen();
  return nochFrisch() || merken(lesen(rpc, true, false));
}

/** Pour les bancs. */
export function _koepfeVergessen() { tuerFehlt = false; frisch = null; menueGelesen = false; }
