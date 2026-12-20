// ============================================================
//  V2 · ÉCRANS · antwort1220/antwortEcht.js (C3, 20.12.2026, RESTE-CONCEPT l.506) — LE MODÈLE PUR de « Antworten offen ».
//  Concept 7.4 : « Ne pas considérer une personne sans réponse comme disponible avec certitude. Afficher l'effet de son
//  acceptation et celui de son refus. » Le moteur existe (personal/antwortWirkung.js via la porte personal/antwortTor.js, clé
//  concept:v2_antwort_1219) ; ici seulement sa lecture sur la VRAIE semaine et sa mise en texte pour le Dossier.
//  Sources, déjà lues par l'app : l'état partagé (appStand) et `lauf` (anschluss/echt.js, juges sans paie) — jamais modifiés.
//  Droits : sous darf.plan seulement (sinon rien n'est calculé) ; les noms passent par textFuer (règle des noms : un Mitarbeiter
//  ne voit que lui-même, jamais un id : « eine Person ») ; aucun id d'Einsatz à l'écran (seulement un compte) ; aucun motif
//  d'absence ; aucun montant. Absent → « nicht gelesen », jamais 0. Aucune horloge ici (`heute` vient de l'écran).
//  PUR : aucune lecture réseau, aucune écriture.
// ============================================================
import { lauf } from "../../anschluss/echt.js";
import { textFuer } from "../../anschluss/sicht.js";
import { antwortPruefen } from "../../personal/antwortTor.js";
import { stundenText } from "../../kern/index.js";

export const EINE_PERSON = "eine Person";
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-/i;
const liste = (x) => (Array.isArray(x) ? x : []);

const name = (p, L) => {
  const w = p && p.anzeige != null ? String(p.anzeige).trim() : "";
  if (!w || w === p.ressourceId || UUID.test(w)) return EINE_PERSON;
  const t = textFuer(w, L);
  return t && !UUID.test(t) ? t : EINE_PERSON;
};
const fall = (f, wort) => {
  if (!f || !Number.isFinite(f.minutenBereit) || !Number.isFinite(f.minutenGefordert) || !Number.isFinite(f.postenFehlend)) return `Bei ${wort}: nicht gemessen`;
  const n = liste(f.wechsel).length;
  const post = `${f.postenFehlend} ${f.postenFehlend === 1 ? "Posten fehlt" : "Posten fehlen"}`;
  const ein = n === 0 ? "kein Einsatz ändert sein Ergebnis" : n === 1 ? "1 Einsatz ändert sein Ergebnis" : `${n} Einsätze ändern ihr Ergebnis`;
  return `Bei ${wort}: ${stundenText(f.minutenBereit)} von ${stundenText(f.minutenGefordert)} bereit, ${post}; ${ein}`;
};

/**
 * @returns { art: "verweigert"|"aus"|"nicht_gelesen"|"leer"|"personen", personen?: [{ name, offeneAntwort, zusage, absage, posten }], nichtGerechnet?: n, basis?: text }
 */
export function antwortSicht(stand, L, { heute = "" } = {}) {
  if (!L || !L.darf || !L.darf.plan) return { art: "verweigert" };
  if (!stand || !Array.isArray(stand.weeks) || !stand.weeks.length) return { art: "nicht_gelesen" };
  let l = null;
  try { l = lauf(stand, { heute }); } catch { return { art: "nicht_gelesen" }; }
  if (!l || !l.gelesen || !l.a || !l.a.eingabe) return { art: "nicht_gelesen" };
  let w = null;
  try { w = antwortPruefen(l.a.eingabe); } catch { return { art: "nicht_gelesen" }; }
  return antwortAus(w, L);
}

/** La sortie du moteur (ou null : porte fermée) mise en texte d'écran. Exporté pour le banc. */
export function antwortAus(w, L) {
  if (w == null) return { art: "aus" };
  const quelleOffen = liste(w.nichtGelesen).length > 0;
  const personen = liste(w.personen).map((p) => ({
    name: name(p, L), posten: Number.isFinite(p.posten) ? p.posten : null, offeneAntwort: true,
    zusage: quelleOffen ? "Bei Zusage: nicht gemessen (Verfügbarkeit nicht gelesen)" : fall(p.zusage, "Zusage"),
    absage: quelleOffen ? "Bei Absage: nicht gemessen (Verfügbarkeit nicht gelesen)" : fall(p.absage, "Absage"),
  }));
  if (!personen.length) return { art: "leer" };
  const b = w.basis;
  return { art: "personen", personen, nichtGerechnet: liste(w.nichtGerechnet).length,
    basis: b && Number.isFinite(b.minutenBereit) ? `Jetzt: ${stundenText(b.minutenBereit)} von ${stundenText(b.minutenGefordert)} bereit` : "Jetzt: nicht gemessen" };
}
