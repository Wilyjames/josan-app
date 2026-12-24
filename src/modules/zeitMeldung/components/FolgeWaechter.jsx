// ============================================================
//  M3 · LOT L2 · VAGUE 2 (30.11.2026, C09) — la sentinelle de la suite d'une Nachmeldung / Reklamation
//  accordée. Montée par AbwesenheitWaechter (déjà dans le shell Dispo : aucune ligne d'App.jsx).
//  Sous zeit:meldung_folge_1130 (AUS : rien, aucune lecture). Elle LIT le Zeitbefund (jamais n'y écrit),
//  et, pour le profil qui porte la suite, marque l'Antrag « erledigt » quand l'Ist ou la correction existe.
//  Mesure prod (30.11) : `state:zeitbefunde` (≈ 408 Ko) était lu chez TOUT profil Dispo dès qu'une suite
//  était ouverte, le filtre du profil venant après la lecture, et malgré `aktiv=false`. Désormais : rien
//  sans `aktiv` ; le filtre `folgenFuer(drole)` passe AVANT la lecture ; aucune suite pour ce profil, aucune lecture.
//  FONCTIONS-1 · 24.12.2026 — « le bouton est là, rien n'arrive au bout » : `aktiv` vient de la porte des
//  relances AU (abwesenheit:waechter_nicht_beim_lesen_1121, allumée) et n'est vrai que sur l'écran
//  « Abwesenheiten ». L'Ist se saisit ailleurs (Durchführung, Stunden) : la tâche « Zu erledigen » restait
//  ouverte et le Mitarbeiter ne lisait pas « erledigt » tant que personne n'ouvrait cet écran-là. Désormais
//  la suite se règle aussi sur les autres écrans, chez le profil qui la PORTE et qui a déjà le droit d'écrire
//  les Abwesenheiten (la porte `zeitMeldungFolgeErledigen` le juge de toute façon ; aucun droit changé).
//  La mesure du 30.11 tient : filtre du profil et du droit AVANT la lecture ; sans suite pour ce profil, aucune lecture.
//  Rend null.
// ============================================================
import { useEffect } from "react";
import { sGet } from "../../../lib/storage.js";
import { darfSchreiben, schreibRechteAktuell } from "../../../lib/roles.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { ZEITBEFUND_KEY } from "../../zeitbefund/logic.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { zeitMeldungFolgeErledigen } from "../../abwesenheit/zeitMeldungFolgeTor.js";
import { folgeLauf, folgeOffen, folgenFuer, zeitMeldungFolgeAn } from "../folge.js";

export const FOLGE_TAKT_MS = 5 * 60_000;

/** Hors de l'écran « Abwesenheiten » : seulement le profil qui écrit déjà les Abwesenheiten (sinon la porte sauterait l'écriture, et la lecture serait pour rien). */
const schreibt = (drole) => { try { return !!drole && darfSchreiben("abwesenheit", drole, schreibRechteAktuell()); } catch { return false; } };

export default function FolgeWaechter({ antraege = [], aktiv = true }) {
  useEffect(() => {
    if (!zeitMeldungFolgeAn() || !(antraege || []).some(folgeOffen)) return undefined;
    let lebt = true, laeuft = false;
    const tour = async () => {
      if (!lebt || laeuft) return;
      laeuft = true;
      try {
        const ak = verlaufAkteur() || {};
        const meine = folgenFuer(antraege, ak.drole || null);   // le profil d'ABORD (il peut changer entre deux tours)
        if (!meine.length || (!aktiv && !schreibt(ak.drole || null))) return;
        const zeitbefunde = await sGet(ZEITBEFUND_KEY, null);
        if (lebt) await folgeLauf({ antraege: meine, drole: ak.drole || null, zeitbefunde, akteur: ak.name || null,
          erledigen: zeitMeldungFolgeErledigen, glocke: notificationsRepository });
      } catch (e) { console.warn("[zeitMeldung] Folge-Wächter", e); }
      finally { laeuft = false; }
    };
    tour();
    const takt = setInterval(tour, FOLGE_TAKT_MS);
    return () => { lebt = false; clearInterval(takt); };
  }, [aktiv, antraege]);
  return null;
}
