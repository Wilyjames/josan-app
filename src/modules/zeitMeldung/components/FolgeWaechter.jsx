// ============================================================
//  M3 · LOT L2 · VAGUE 2 (30.11.2026, C09) — la sentinelle de la suite d'une Nachmeldung / Reklamation
//  accordée. Montée par AbwesenheitWaechter (déjà dans le shell Dispo : aucune ligne d'App.jsx).
//  Sous zeit:meldung_folge_1130 (AUS : rien, aucune lecture). Elle LIT le Zeitbefund (jamais n'y écrit),
//  et, pour le profil qui porte la suite, marque l'Antrag « erledigt » quand l'Ist ou la correction existe.
//  Rend null.
// ============================================================
import { useEffect } from "react";
import { sGet } from "../../../lib/storage.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { ZEITBEFUND_KEY } from "../../zeitbefund/logic.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { zeitMeldungFolgeErledigen } from "../../abwesenheit/zeitMeldungFolgeTor.js";
import { folgeLauf, folgeOffen, zeitMeldungFolgeAn } from "../folge.js";

export const FOLGE_TAKT_MS = 5 * 60_000;

export default function FolgeWaechter({ antraege = [] }) {
  useEffect(() => {
    if (!zeitMeldungFolgeAn() || !(antraege || []).some(folgeOffen)) return undefined;
    let lebt = true, laeuft = false;
    const tour = async () => {
      if (!lebt || laeuft) return;
      laeuft = true;
      try {
        const ak = verlaufAkteur() || {};
        const zeitbefunde = await sGet(ZEITBEFUND_KEY, null);
        if (lebt) await folgeLauf({ antraege, drole: ak.drole || null, zeitbefunde, akteur: ak.name || null,
          erledigen: zeitMeldungFolgeErledigen, glocke: notificationsRepository });
      } catch (e) { console.warn("[zeitMeldung] Folge-Wächter", e); }
      finally { laeuft = false; }
    };
    tour();
    const takt = setInterval(tour, FOLGE_TAKT_MS);
    return () => { lebt = false; clearInterval(takt); };
  }, [antraege]);
  return null;
}
