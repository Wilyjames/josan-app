// ============================================================
//  V2 · ENTSCHEIDUNG ANLEGEN · dossierVerlauf.js (compte 2, besoin I120b n° 03, 19.12.2026) — PUR : le RACCORD de l'audit
//  §14 (lignes 14-13 et 14-18) à l'écran A2. Montre, en LECTURE SEULE, pour un dossier stocké :
//  · 14.2 — les versions de chaque option (dossier/variantenVerlauf.js variantenVersionen) : « Version n », l'histoire reste ;
//  · 14.3 point 4 — les conflits de réservation et l'alternative préparée (ausfuehrung/konfliktAlternative.js
//    konfliktMitAlternative), SEULEMENT si le dossier porte ses opérations ET la pré-vérification ses conflits ; sinon
//    « Konflikt: nicht gemessen » (jamais « kein Konflikt » sans mesure).
//  Clé concept:v2_audit_14_15_1219 (fiche existante, « sobald das Raccord gesetzt ist »). AUS → null : l'écran est identique.
//  Rien n'est écrit, rien n'est envoyé ; aucun montant (le coût d'une option n'est pas montré), aucun nom, aucun motif.
// ============================================================
import { AUDIT_14_15_SCHALTER, audit1415An, variantenVersionen } from "../../dossier/variantenVerlauf.js";
import { konfliktMitAlternative } from "../../ausfuehrung/konfliktAlternative.js";
import { schalterAn } from "../../../../lib/schalterKarte.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
export const NICHT_GEMESSEN = "nicht gemessen";

/** La clé lue par le lecteur de l'écran (karte(k) → true/false), traduite pour le moteur (objet { clé: "an" }). */
export function verlaufAn(karte = schalterAn) {
  try { return audit1415An({ [AUDIT_14_15_SCHALTER]: karte(AUDIT_14_15_SCHALTER) === true ? "an" : "aus" }); } catch { return false; }
}

/** Les versions de chaque option (nom), dans l'ordre d'apparition. → [{ name, versionen, text }] ou null (rien à lire). */
export function versionenZeilen(d) {
  const opt = d && Array.isArray(d.optionen) ? d.optionen.filter((o) => o && txt(o.id) && txt(o.name)) : [];
  if (!opt.length) return null;
  const varianten = opt.map((o) => ({ id: txt(o.id), name: txt(o.name), parent: txt(o.parent) || null }));
  const namen = [...new Set(varianten.map((v) => v.name))];
  return namen.map((name) => {
    const n = variantenVersionen({ varianten }, name).length;
    if (!n) return { name, versionen: null, text: `${name}: Version ${NICHT_GEMESSEN}` };
    return { name, versionen: n, text: n > 1 ? `${name}: Version ${n} (frühere Versionen unverändert)` : `${name}: Version 1` };
  });
}

/**
 * Le bloc de lecture d'un dossier stocké. `pruefung` = ce que la pré-vérification a rendu (peut manquer).
 * @returns null (clé AUS) | { varianten: [{ name, text }] | null, variantenText, konflikt: { gemessen, text, zeilen: [{ objekt, text, alternative }] } }
 */
export function dossierVerlauf(d, pruefung = null, karte = schalterAn) {
  if (!verlaufAn(karte)) return null;
  const varianten = versionenZeilen(d);
  const variantenText = varianten ? null : `Varianten: ${NICHT_GEMESSEN}`;
  const gemessen = !!d && Array.isArray(d.operationen) && !!pruefung && Array.isArray(pruefung.konflikt);
  if (!gemessen) return { varianten, variantenText, konflikt: { gemessen: false, text: `Konflikt: ${NICHT_GEMESSEN}`, zeilen: [] } };
  let r;
  try { r = konfliktMitAlternative(d, pruefung, { [AUDIT_14_15_SCHALTER]: "an" }); } catch { r = null; }
  if (!r || !r.aktiv) return { varianten, variantenText, konflikt: { gemessen: false, text: `Konflikt: ${NICHT_GEMESSEN}`, zeilen: [] } };
  const zeilen = (r.konflikte || []).map((k) => ({ objekt: k.objekt, text: k.text, alternative: k.alternative.text }));
  return { varianten, variantenText, konflikt: { gemessen: true, text: r.text, zeilen } };
}
