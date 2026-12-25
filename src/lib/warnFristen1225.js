// ============================================================
//  AB WANN WIR VOR EINEM ABLAUF WARNEN (REGLER-100 n° 1, 25.12.2026) : une source pour la cloche, les écrans et la ville.
//  Avant : la Leitung pouvait régler « TÜV, zweite Vorwarnung » (table zwilling_frist), le serveur sonnait au nouveau jour, mais le Fuhrpark,
//  la ville et la page des Scheine gardaient un « 30 » écrit dans leur propre fichier. Ici la règle est celle du serveur
//  (zwilling_frist_waechter_tage, 20261213700000) : une Frist réglée remplace son palier ; l'ordre cassé rend la base.
//  Une feuille : aucun import. fristenWirken.js y pose son lecteur (`fristLeserSetzen`) ; sans lui, ou rien de réglé : les jours d'avant.
// ============================================================
export const WARN_STANDARD = Object.freeze([60, 30, 7]);
export const NACHWEIS_STANDARD = 30;
const SIGNAL = Object.freeze({ tuev: "fahrzeug_tuev_laeuft_ab", fuehrerschein: "fuehrerschein_laeuft_ab" });

let leser = null;
let basisLeser = null;
/** `f(signal)` → les paliers réglés pour le signal lui-même (fuhrpark/reglerSeuils.js) ou null : la base ; une Frist passe devant. Sans eux : 60, 30, 7. */
export function warnBasisLeser(f) { const alt = basisLeser; basisLeser = typeof f === "function" ? f : null; return alt; }
/** `f(art, element, hier, opt)` → la valeur qui vaut (leitstand/fristenWirken.js#fristWirkt). */
export function fristLeserSetzen(f) { leser = typeof f === "function" ? f : null; }
const lesen = (element, hier, opt) => { if (!leser) return hier; try { const n = Math.round(Number(leser("vorwarnung", element, hier, { einheit: "tage", ...opt }))); return n >= 1 ? n : hier; } catch { return hier; } };

/** Les trois paliers en jours, du plus large au plus serré. */
export function warnTage(wofuer = "tuev") {
  const s = SIGNAL[wofuer] || wofuer, basis = (basisLeser && basisLeser(s)) || WARN_STANDARD, t = basis.map((v, i) => lesen(`${s}#${i + 1}`, v));
  return t.length === 3 && t[0] > t[1] && t[1] > t[2] ? t : [...basis];
}
/** « bald » : le deuxième palier. */
export const baldTage = (wofuer = "tuev") => warnTage(wofuer)[1];
/** Un Nachweis : combien de jours avant la fin (Frist « nachweis » de la Verwaltung). */
export const nachweisTage = (hier = NACHWEIS_STANDARD) => lesen("nachweis", hier, { profil: "verwaltung" });
/** Une phrase qui cite 60, 30 et 7 : avec les jours réglés ; rien de réglé, la phrase telle quelle. */
export function warnText(text, wofuer = "tuev") {
  const t = warnTage(wofuer); if (typeof text !== "string" || t.every((v, i) => v === WARN_STANDARD[i])) return text;
  return text.replace(/\b(60|30|7)\b/g, (m) => String(t[WARN_STANDARD.indexOf(Number(m))]));
}

// ---- des jours fixes, lus par le module ET par la ville : écrits une fois, ici ----
export const RADAR_TAGE = 7;               // Material dehors depuis plus longtemps : à regarder
export const MIETE_WARN_TAGE = 3;          // fin d'une location
export const VERTRAG_WARNUNG_TAGE = 60;    // fin d'un contrat de logement (standard ; « Regeln » de l'Unterkunft passe devant)
export const NACHFASS_TAGE = 7;            // « Noch aktuell? » d'un logement

// ---- des délais que seule l'app compte (aucun jumeau au serveur) : réglables dans « Einstellungen », le standard sinon ----
const relance = (element, hier, einheit) => { if (!leser) return hier; try { const n = Math.round(Number(leser("relance", element, hier, { einheit }))); return n >= 1 ? n : hier; } catch { return hier; } };
/** Une Aufgabe sans réponse passe plus haut après … heures : la même Frist que le serveur (aufgabe_eskalation). */
export const eskalationStunden = (hier = 24) => relance("aufgabe_eskalation", hier, "stunden");
/** Kommunikation, « Ohne Antwort » : les messages des … derniers jours. */
export const ohneAntwortTage = (hier = 7) => relance("ohne_antwort", hier, "tage");
