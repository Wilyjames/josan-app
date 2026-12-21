// ============================================================
//  LE MOTIF D'UNE CORRECTION APRÈS LA CLÔTURE — DEMANDÉ PAR L'ÉCRAN.
//  Audit du domaine, 11.11.2026.
//
//  LE FAIT, MESURÉ. Sur un mois clos, les portes du Zeitbefund laissent passer
//  une correction MOTIVÉE d'un profil autorisé (`korrekturPruefen`, §5.2 :
//  Einsatzleitung, Teamleiter, Geschäftsführung, Administrator) et refusent
//  la même correction sans motif :
//      « Grund ist Pflicht — ohne ihn ist die Änderung später nicht erklärbar »
//  L'écran Zeiterfassung, lui, n'envoyait JAMAIS de motif pour une heure
//  réelle, une libération, un « anwesend », un constat, ni pour ses trois
//  gestes de Kasten — et n'offrait aucun champ pour le donner. Le refus
//  réclamait donc ce que personne ne pouvait fournir : un verrou mort, de la
//  même famille que le constat ① de la clause 310 (l'absence impossible à
//  poser). La Präsenz-Kontrolle, sur le même mois clos, DEMANDE le motif
//  avant d'écrire (PraesenzKontrolle.jsx, `korrekturFreigabe`).
//
//  CE FICHIER POSE LA MÊME QUESTION, AVEC LES MÊMES MOTS (les clés existent
//  déjà au dictionnaire) : une boîte, un motif obligatoire, et le geste part
//  avec lui. Aucune règle n'est assouplie — la porte reste le seul juge :
//   · mois ouvert, ou mois non lu (`monatZu` ≠ true) : rien n'est demandé ;
//   · profil que §5.2 refuse de toute façon : rien n'est demandé non plus —
//     on ne fait pas taper un motif à quelqu'un pour le refuser ensuite ; la
//     porte dit son refus, nommé ;
//   · boîte fermée ou motif vide : `ok: false`, le geste ne part pas.
//
//  PUR, à la boîte près : `frage` et `tt` sont donnés par l'appelant.
// ============================================================
import { clean } from "../../lib/format.js";
import { korrekturPruefen } from "../durchfuehrung/abschluss.js";

export const SPAET_TITEL = "Korrektur in einem abgeschlossenen Monat — Grund ist Pflicht";
export const SPAET_DETAILS = "Der Monat ist abgeschlossen und bezahlt. Diese Änderung wird im Verlauf als späte Korrektur bzw. Nachtrag geführt — mit deinem Namen und diesem Grund.";
export const SPAET_FRAGE = "Warum wird das nachträglich geändert?";
export const SPAET_OK = "Korrektur speichern";

/** @returns {Promise<{ok:boolean, grund:string}>} `ok:false` = ne pas écrire. */
export async function grundNachAbschluss({ monatZu = null, rolle = "", text = "",
  frage = null, tt = (x) => x } = {}) {
  if (monatZu !== true || typeof frage !== "function") return { ok: true, grund: "" };
  if (!korrekturPruefen({ rolle: clean(rolle).toLowerCase(), grund: "x" }).erlaubt) return { ok: true, grund: "" };
  const a = await frage({ titel: tt(SPAET_TITEL), gefahr: false, text: clean(text),
    details: tt(SPAET_DETAILS),
    eingabe: { label: SPAET_FRAGE, pflicht: true, mehrzeilig: true },
    okLabel: tt(SPAET_OK) });
  const grund = clean(a && a.ok ? a.text : "");
  return grund ? { ok: true, grund } : { ok: false, grund: "" };
}

/** M1.ba-03b (étape 3, geste 2) — le refus d'un profil que §5.2 écarte, dit AVANT le clic : sur un mois
 *  clos (`monatZu === true`), rend le refus nommé de la porte (sans « Grund ist Pflicht » : ce profil ne
 *  peut pas en donner) ; sinon `""`. La porte reste le seul juge. */
export function spaetGesperrt({ monatZu = null, rolle = "" } = {}) {
  if (monatZu !== true) return "";
  const p = korrekturPruefen({ rolle: clean(rolle).toLowerCase(), grund: "x" });
  return p.erlaubt ? "" : (p.fehler || []).join(" · ");
}
