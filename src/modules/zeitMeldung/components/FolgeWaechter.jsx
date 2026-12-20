// ============================================================
//  M3 · LOT L2 · VAGUE 2 (30.11.2026, C09) — la sentinelle de la suite d'une Nachmeldung / Reklamation
//  accordée. Montée par AbwesenheitWaechter (déjà dans le shell Dispo : aucune ligne d'App.jsx).
//  Sous zeit:meldung_folge_1130 (AUS : rien, aucune lecture). Elle LIT le Zeitbefund (jamais n'y écrit),
//  et, pour le profil qui porte la suite, marque l'Antrag « erledigt » quand l'Ist ou la correction existe.
//  Mesure prod (30.11) : `state:zeitbefunde` (≈ 408 Ko) était lu chez TOUT profil Dispo dès qu'une suite
//  était ouverte, le filtre du profil venant après la lecture, et malgré `aktiv=false`. Désormais : rien
//  sans `aktiv` ; le filtre `folgenFuer(drole)` passe AVANT la lecture ; aucune suite pour ce profil, aucune lecture.
//  Rend null.
// ============================================================
import { useEffect } from "react";
import { sGet } from "../../../lib/storage.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { ZEITBEFUND_KEY } from "../../zeitbefund/logic.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { zeitMeldungFolgeErledigen } from "../../abwesenheit/zeitMeldungFolgeTor.js";
import { folgeLauf, folgeOffen, folgenFuer, zeitMeldungFolgeAn } from "../folge.js";

export const FOLGE_TAKT_MS = 5 * 60_000;

export default function FolgeWaechter({ antraege = [], aktiv = true }) {
  useEffect(() => {
    if (!aktiv || !zeitMeldungFolgeAn() || !(antraege || []).some(folgeOffen)) return undefined;
    let lebt = true, laeuft = false;
    const tour = async () => {
      if (!lebt || laeuft) return;
      laeuft = true;
      try {
        const ak = verlaufAkteur() || {};
        const meine = folgenFuer(antraege, ak.drole || null);   // le profil d'ABORD (il peut changer entre deux tours)
        if (!meine.length) return;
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
