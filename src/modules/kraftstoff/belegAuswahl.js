// ============================================================
//  HOTFIX TANKBELEG · 07.12.2026 — LE TÉLÉVERSEMENT DES TANKBELEGE.
//  Banc : __tests__/hotfix-tankbeleg-upload-1207.test.js
//
//  H1 : préparer des photos prend du temps. Tant qu'un fichier se prépare,
//       l'envoi est fermé (« Datei wird vorbereitet … ») ; les ajouts passent
//       par une mise à jour fonctionnelle (jamais `[...fotos, ...neue]` sur un
//       état périmé), et un fichier préparé pour un brouillon DÉJÀ envoyé est
//       ignoré (il ne tombe pas dans le brouillon suivant).
//  H2 : chaque fichier se prépare seul — un HEIC illisible ou un PDF trop gros
//       est refusé et NOMMÉ (tt), les autres restent.
//  H4 : la pièce qui tombe sur réseau faible (navigator.onLine encore vrai)
//       suit le motif de Fuhrpark (fuhrpark/fotoAnhang.js#fotosAblegen) : la
//       première coupure bascule dans la file hors ligne des fichiers, les
//       suivantes y vont directement — plus 30 s par fichier.
//  Aucune règle de la porte (belegTuer.js) ne change : on n'y ajoute que
//  l'attente de la préparation.
// ============================================================
import { prepFile, anhangOderOhneNetz, dateiNachNetzausfallWarten } from "../../lib/files.js";
import { sendeKnopfGesperrt } from "./belegTuer.js";

export const VORBEREITUNG_TEXT = "Datei wird vorbereitet …";
export const NICHT_ANGEHAENGT_TEXT = "Nicht angehängt";
export const ANFRAGE_BELEG_HINWEIS = "Den Tankbeleg selbst lädst du nach dem Tanken hoch — sobald das Geld überwiesen ist, unter „Meine Anfragen“.";
export const BELEG_WARTET_TEXT = "Beleg-Datei wird gesendet, sobald wieder Netz da ist";
export const BELEG_OHNE_NETZ_TEXT = "Ohne Netz: der Beleg konnte nicht hochgeladen werden — bitte erneut senden, sobald Netz da ist.";
export const ANFRAGE_DOK_OHNE_NETZ_TEXT = "Ohne Netz: die Dokumente konnten nicht hochgeladen werden — die Anfrage ist noch nicht gesendet, bitte erneut senden, sobald Netz da ist.";

/** Prépare chaque fichier SEUL : `{ neue, abgelehnt: [{ name, grund }] }`. */
export async function dateienVorbereiten(files, prep = (f) => prepFile(f, 1600)) {
  const neue = []; const abgelehnt = [];
  for (const f of [...(files || [])]) {
    try { neue.push(await prep(f)); }
    catch (err) { abgelehnt.push({ name: (f && f.name) || "Datei", grund: String((err && err.message) || err || "") }); }
  }
  return { neue, abgelehnt };
}

/** « Nicht angehängt: „b.heic“ — <raison> · … » (traduit), ou "" s'il n'y a rien. */
export function ablehnungText(abgelehnt, uebersetzen = (x) => x) {
  if (!abgelehnt || !abgelehnt.length) return "";
  return uebersetzen(NICHT_ANGEHAENGT_TEXT) + ": " + abgelehnt.map((a) => `„${a.name}“ — ${uebersetzen(a.grund)}`).join(" · ");
}

/** Ajout fonctionnel, borné : `{ liste, zuViele }` (zuViele = fichiers qui ne rentrent pas). */
export function dateienAnhaengen(alt, neue, max = Infinity) {
  const platz = Math.max(0, max - (alt || []).length);
  const rein = (neue || []).slice(0, platz);
  return { liste: [...(alt || []), ...rein], zuViele: (neue || []).length - rein.length };
}

/** Le numéro du brouillon : une préparation lancée pour un brouillon déjà envoyé n'est plus valable. */
export function auswahlLauf() {
  let nr = 0;
  return { ticket: () => nr, gueltig: (t) => t === nr, neuerEntwurf: () => { nr++; } };
}

/** La porte de belegTuer.js, plus l'attente de la préparation. */
export function belegSendenGesperrt({ vorbereitung, ...rest }) {
  return (vorbereitung || 0) > 0 || sendeKnopfGesperrt(rest);
}

/** Enregistre les pièces sous LEURS ids (gardés d'un essai à l'autre).
 *  Même motif que fotosAblegen : `{ ids, wartend, ohneNetz }` — `ids` ne garde que les pièces parties ou en file. */
export async function dateienAblegen(ids, dateien, { ablegen = anhangOderOhneNetz, warten = dateiNachNetzausfallWarten } = {}) {
  const gespeichert = []; let ohneNetz = false, netzWeg = false, wartend = 0;
  for (const [i, datei] of (dateien || []).entries()) {
    if (ohneNetz) break;
    const id = ids[i];
    const r = netzWeg ? { gespeichert: false, ohneNetz: true } : await ablegen(id, datei);
    if (r.gespeichert) { gespeichert.push(id); if (r.wartet) { wartend++; netzWeg = true; } continue; }
    netzWeg = true;
    if (await warten(id, datei)) { gespeichert.push(id); wartend++; } else ohneNetz = true;
  }
  return { ids: gespeichert, wartend, ohneNetz };
}
