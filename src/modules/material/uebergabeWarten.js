// ============================================================
//  MA-TELEFON 23.12.2026 — RÉPONDRE À UNE ÜBERGABE SANS RÉSEAU (« Alles annehmen », « Nur teilweise », « Ablehnen »).
//  Le chantier n'a souvent pas de réseau, et c'est là que le matériel arrive. La porte répondait « die Antwort ist NICHT gesendet »
//  et la saisie était perdue, sous un bandeau qui promet « Deine Eingaben werden gespeichert und später gesendet ».
//  La réponse attend maintenant sur l'appareil (lib/warteliste.js), avec l'heure du geste (`am`), et part par la même porte.
//  Jamais deux fois : le magasin et la porte refusent une remise déjà répondue ; si c'est la MÊME réponse, elle est arrivée.
//  Répondre autrement tant que rien n'est parti remplace la réponse qui attend. La photo a déjà sa file (lib/files.js).
// ============================================================
import { warteliste } from "../../lib/warteliste.js";

export const ANTWORT_WORT = { voll: "Alles angenommen", teilweise: "Teilweise angenommen", abgelehnt: "Abgelehnt" };
export const uebergabeWarten = warteliste({
  vor: "josan:material:uebergabe:warten:", karte: true,
  senden: async (e) => {
    const { materialRepository } = await import("./repository.js");
    try { return await materialRepository.uebergabeBestaetigen(e.id, e.maName, e.details); }
    catch (f) { if (f && f.gleicheAntwort) return { id: e.id, annahme: e.details.annahme }; throw f; }
  },
});
/** La porte de l'écran : mêmes arguments que `materialRepository.uebergabeBestaetigen` ; sans réseau → { wartet: true }. */
export const uebergabeAntworten = (id, maName, details) =>
  uebergabeWarten.sendenOderWarten({ id, maName, details: { am: new Date().toISOString(), ...details } });
/** Les réponses refusées dont la carte n'est plus à l'écran (`offen` : les remises encore affichées). */
export const nichtGezaehlt = (warten, offen) => (warten || []).filter((w) => w && w.fehler && !(offen || []).some((b) => b.id === w.id));
