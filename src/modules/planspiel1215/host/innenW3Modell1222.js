// ============================================================
//  C2-PS-INNEN-W3 · 22.12.2026 — L'ACCROCHE : le lecteur d'aujourd'hui (host/innen.js) garde sa sortie ; clé planspiel:innen_modell_1222 AN,
//  elle porte en plus `modell1222`, le bâtiment du lieu (pièces, objets, portes, sortie, contenus d'aujourd'hui) que le dessin du socle lit.
//  AUS : le modèle reçu lui-même, rien n'est chargé ni lu. Modèle ou lecture en échec : le champ manque, l'intérieur d'hier reste.
// ============================================================
import { innenModell1222An, innenW3Quellen1222 } from "./innenW3Lesen1222.js";
import { schalterAn } from "../../../lib/schalterKarte.js";

/** Les lieux de W3 (un profil par son id) → leur modèle pur, chargé à la première ouverture. */
export const W3_MODELLE = Object.freeze({
  antraege: () => import("../lesen/innen/modell1222/domaenen/antraege.js"), finanzen: () => import("../lesen/innen/modell1222/domaenen/finanzen.js"),
  kommunikation: () => import("../lesen/innen/modell1222/domaenen/kommunikation.js"), verwaltung: () => import("../lesen/innen/modell1222/domaenen/verwaltung.js"),
  qm: () => import("../lesen/innen/modell1222/domaenen/qm.js"), signale: () => import("../lesen/innen/modell1222/domaenen/signale.js"),
  "profil/chefin": () => import("../lesen/innen/modell1222/domaenen/chefin.js"), "profil/statistiker": () => import("../lesen/innen/modell1222/domaenen/statistiker.js"),
  "profil/projektmanager": () => import("../lesen/innen/modell1222/domaenen/projektmanager.js"), "profil/master": () => import("../lesen/innen/modell1222/domaenen/administrator.js"),
});

/** Le nom de chaque bâtiment, comme sur la carte. */
const TITEL = Object.freeze({ antraege: "Anträge", finanzen: "Finanzen", kommunikation: "Kommunikation", verwaltung: "Verwaltung", qm: "Qualität", signale: "Signale", "profil/chefin": "Geschäftsführung", "profil/statistiker": "Statistik und Rechnung", "profil/projektmanager": "Projektleitung", "profil/master": "Administration" });

/**
 * `modell` (la sortie d'aujourd'hui) avec `modell1222`, ou `modell` lui-même (AUS, lieu d'une autre fenêtre, refus, échec).
 * @param {{ domaene: string, ziel?: string|null }} e  @param {object} modell  @param {object} quellen
 */
export async function innenW3Modell1222(e, modell, quellen, { rechte = null, profil = null, heute = null, kw = null, selbst = null, an = schalterAn, leser = null, jetzt } = {}) {
  const ort = e && (e.domaene === "profil" ? `profil/${e.ziel}` : e.domaene);
  if (!Object.prototype.hasOwnProperty.call(W3_MODELLE, ort) || !innenModell1222An(an) || !modell || modell.verweigert === true) return modell;
  try {
    const [m, gelesen] = await Promise.all([W3_MODELLE[ort](), innenW3Quellen1222(ort.replace("profil/", ""), quellen, { rechte, profil, heute, kw, an, leser, ...(jetzt ? { jetzt } : {}) })]);
    const [B, R] = await Promise.all([import("../lesen/innen/modell1222/domaenen/_bild.js"), import("../lesen/innen/modell1222/register.js")]);
    const voll = m.modell({ gelesen: { ...gelesen, alt: modell }, heute, kw, rechte, profil, selbst }), n = R.nachbarn(e.domaene, e.ziel);
    // rien de lu du tout : l'intérieur d'hier vaut mieux qu'un bâtiment vide
    if (!voll.objekte.length && !voll.inhalte.length && voll.nichtGelesen.length) return modell;
    return { ...modell, modell1222: { ...voll, ...B.bildModell(voll, { kw, heute }) }, ort1222: { schluessel: R.ortSchluessel(e.domaene, e.ziel), titel: TITEL[ort], von: n.von, nach: B.ausgangOrt(voll.ausgang) || n.nach }, gestern1222: e.domaene };
  } catch { return modell; }
}
