// ============================================================
//  30.10.2026 · COCKPIT-TEST K10.14s — le motif d'une demande de correction,
//  CHOISI par le manager (voir components/KorrekturGrundFeld.jsx).
// ============================================================
import { ABLEHNUNG_GRUENDE, grundLabel } from "./management.js";
import { logEreignis } from "../../lib/verlauf.js";
import { stammGruppeDarf } from "../../lib/roles.js";

/** Le texte envoyé à la porte, ou `null` tant qu'il manque quelque chose :
 *  aucun motif choisi, un motif inconnu, ou « Sonstiges » sans note. */
export function korrekturGrundText(grundId, notiz) {
  const id = String(grundId || "").trim();
  const n = String(notiz || "").trim();
  if (!id || !ABLEHNUNG_GRUENDE.some((g) => g.id === id)) return null;
  if (id === "sonstiges" && !n) return null;
  return n ? `${grundLabel(id)} — ${n}` : grundLabel(id);
}

// ============================================================
//  B-06 · K1E-08 (docs/INHABER-ENTSCHEIDE/K1-ENTSCHEIDE-2026-10-31.md) —
//  LA LISTE DES MOTIFS, UN RÉGLAGE DU LN.
//
//  Option (c) : la liste des motifs de la maison (`KorrekturGrundFeld`) est un
//  RÉGLAGE ; le standard reste le texte libre d'aujourd'hui (`LnPruefDialog`).
//  Rangé dans les Stammdaten (`sd.lnKorrekturGrundListe === true` = liste ;
//  absent = texte libre, aucune ligne pour le standard). Liste active : un
//  motif se choisit, la note reste libre pour chaque motif, et « Sonstiges »
//  exige sa note — la porte reçoit le texte ET le code (`grundCode`). Les
//  anciennes demandes en texte libre restent lisibles telles quelles.
// ============================================================
export const lnKorrekturGrundListe = (sd) => !!(sd && sd.lnKorrekturGrundListe === true);

/** La mutation pure des Stammdaten (pour `mutiereStammdaten`). */
export const grundListeMutation = (an) => (sd) => {
  const neu = { ...(sd || {}) };
  if (an) neu.lnKorrekturGrundListe = true; else delete neu.lnKorrekturGrundListe;
  return neu;
};

/** B-06 · Auflage A1 (K1-PRÜFER-R5, #43 6539831995) — LE TOR DE LA CASE ÉGAL
 *  AU TOR DU SERVEUR. Le réglage vit dans `app:stammdaten`, groupe `stamm` :
 *  le serveur ne l'accepte que de qui écrit ce groupe (`stammGruppeDarf`, le
 *  miroir de roles.js). Demander une correction (`korrekturDarf`) ne suffit
 *  pas. Sans ce droit, la case reste VISIBLE, en lecture seule, avec son
 *  motif — rien n'est retiré, aucun droit n'est donné.
 *  → `{ sichtbar, darf, grund }`. */
export const GRUNDLISTE_NUR_LESEN = "Nur lesen: Umstellen dürfen Profile mit Schreibrecht auf die Stammdaten.";
export function grundListeTor({ korrekturDarf = false, drole = "", schreibRechte = null, mutiereStammdaten = null } = {}) {
  if (!korrekturDarf || typeof mutiereStammdaten !== "function") return { sichtbar: false, darf: false, grund: "" };
  const darf = stammGruppeDarf("stamm", drole, schreibRechte);
  return { sichtbar: true, darf, grund: darf ? "" : GRUNDLISTE_NUR_LESEN };
}

/** Le code envoyé avec le texte : seulement un motif connu de la liste. */
export const korrekturGrundCode = (grundId) => {
  const id = String(grundId || "").trim();
  return ABLEHNUNG_GRUENDE.some((g) => g.id === id) ? id : null;
};

/** Le geste du réglage : la règle d'abord, le témoin ensuite (S164-5). */
export async function grundListeSetzen({ an, vorher, mutiereStammdaten, toast = null, tt = (s) => s, akteur = null }) {
  if (typeof mutiereStammdaten !== "function" || !!an === !!vorher) return false;
  try { await mutiereStammdaten(grundListeMutation(!!an)); }
  catch { if (toast) toast(tt("Einstellung nicht gespeichert"), "err"); return false; }
  try {
    logEreignis({ aktion: "ln_korrektur_grundliste_geaendert", akteur, domaene: "ln", ref: { regel: "Korrektur-Gründe als Auswahlliste" },
      vorher: vorher ? "Auswahlliste" : "Freitext", nachher: an ? "Auswahlliste" : "Freitext" });
  } catch { /* le journal ne bloque jamais un réglage */ }
  if (toast) toast(tt("Einstellung gespeichert"));
  return true;
}
