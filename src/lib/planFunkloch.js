// ============================================================
//  23.12.2026 · K11 — LA SAISIE DU WOCHENPLAN PENDANT UNE COUPURE N'EST PLUS PERDUE.
//  read_from["fix:plan_funkloch_1223"] === "an" (AUS par défaut ; fiche docs/schalter/fix-plan-funkloch-1223.md).
//
//  Mesuré à deux navigateurs (1440 et 390) : 8 s sans réseau, un champ tapé, retour du réseau → l'écran revient seul à
//  l'ancienne valeur et le serveur n'a jamais rien reçu. L'écriture tombait à sa relecture, la file (schreibfile.js)
//  oubliait la valeur, et le bandeau promettait « Deine Eingaben werden gespeichert und später gesendet ».
//
//  Sous AN, une écriture qui tombe FAUTE DE RÉSEAU (istNetzAusfall ; un refus du serveur garde son chemin) attend et
//  repart au retour. Tant qu'elle attend elle est « en vol » pour la file : la relecture de l'écran ne la recouvre pas,
//  une saisie plus récente attend derrière elle, et le dernier souffle la dépose sur l'appareil si la page se ferme.
//  La base de fusion est celle du moment de la saisie : une relecture faite entre-temps ne fait pas passer le travail
//  d'un collègue pour le mien. Même champ des deux côtés : le conflit se montre, comme toujours.
// ============================================================
import { schalterAn } from "../data/backendFlag.js";
import { istNetzAusfall } from "./netzAusfall.js";

export const PLAN_FUNKLOCH_SCHALTER = "fix:plan_funkloch_1223";
export function planFunklochAn() { try { return schalterAn(PLAN_FUNKLOCH_SCHALTER) === true; } catch { return false; } }

let anschluss = null;          // { basis(tag), konto() } — posé par planung.js : ce fichier n'importe pas le magasin
const gehalten = new Map();    // semaine → base de fusion du moment de la saisie, seulement pendant l'attente
export function planFunklochAnschliessen(a) { anschluss = a; }
/** La base que l'écriture qui a attendu doit employer ; null hors attente (chemin d'hier). */
export function gehalteneBasis(tag) { return gehalten.get(String(tag)) || null; }

/** Tenue au retour du réseau, ou après `ms` : sans événement « online » (Wi-Fi sans Internet), on réessaie quand même. */
export function netzAbwarten(ms = 5000, fenster = typeof window !== "undefined" ? window : null) {
  return new Promise((fertig) => {
    let t = null; const los = () => { clearTimeout(t); try { fenster && fenster.removeEventListener("online", los); } catch { /* sans fenêtre */ } fertig(); };
    t = setTimeout(los, ms); try { fenster && fenster.addEventListener("online", los); } catch { /* sans fenêtre */ }
  });
}

/** Écrit, et attend le réseau au lieu d'oublier. `sagen(e)` : une seule fois, quand l'appareil se croit en ligne (sinon le bandeau le dit déjà). */
export async function mitFunkloch(tag, wert, schreiben, { sagen = null, an = planFunklochAn, warten = netzAbwarten } = {}) {
  const basis = an() && anschluss ? anschluss.basis(tag) : null;
  if (!basis) return schreiben(tag, wert);   // AUS, ou aucune lecture de confiance : comme hier
  const konto = anschluss.konto(); let gesagt = false;
  try {
    for (;;) {
      try { return await schreiben(tag, wert); }
      catch (e) {
        if (!istNetzAusfall(e) || anschluss.konto() !== konto) throw e;   // un refus du serveur, ou un autre compte : jamais rejoué
        gehalten.set(String(tag), basis);
        if (!gesagt && sagen && !(typeof navigator !== "undefined" && navigator && navigator.onLine === false)) { gesagt = true; sagen(e); }
        await warten();
        if (anschluss.konto() !== konto) throw e;
      }
    }
  } finally { gehalten.delete(String(tag)); }
}
