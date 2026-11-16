// ============================================================
//  08.11.2026 · MA-DESIGN-2b (A 08:10Z) — LE TANKBELEG DU MONDE PALETTE (DEV seul, ?dev=ma&welt=palette).
//
//  heute-vor.png / heute-frei.png : « Tankbeleg seit einer Woche offen » · « KA-118 · 68,40 € gesendet am … ·
//  +1 weiterer » · « seit 7 Tagen ». La ligne vient de la prod (maHeute/aufgabenQuellen.js → tankUebersicht) :
//  ici seulement la DONNÉE, au magasin `state:fuelreq` (paletteVersen : demoStates.fuelreq → state:fuelreq).
//
//  DÉCIDÉ (2b) : versé le So. 01.11 07:45 (et non le Mo. 02.11 du commentaire de la ligne) — c'est la seule
//  heure qui donne « seit 7 Tagen » à la fois le dimanche 08.11 08:00 (heute-frei) et le lundi 09.11 06:30
//  (heute-vor) ; l'image coupe la date (« gesendet a… »). Le second Beleg manquant (« +1 weiterer ») a 3 jours.
// ============================================================
import { PALETTE_MA_ID } from "./seedPalette.stunden.js";

export const TANK_PALETTE_VERSANDT = "2026-11-01T06:45:00.000Z";   // So. 01.11.2026, 07:45 à Berlin

export function tankPalette() {
  const anfrage = (id, nummer, datum, baustelle, createdAt) => ({
    id, nummer, maId: PALETTE_MA_ID, status: "freigegeben", createdAt,
    schichtInfo: { datum, baustelle },
  });
  const anfragen = [
    anfrage("pal-kf-118", "KA-118", "2026-11-02", "BS-021 · Hafenblock · Weiche 12", "2026-10-31T15:10:00.000Z"),
    anfrage("pal-kf-121", "KA-121", "2026-11-05", "BS-040 · BÜ Lindenweg", "2026-11-04T14:20:00.000Z"),
  ];
  const transaktionen = [
    { id: "pal-tx-118", anfrageId: "pal-kf-118", maId: PALETTE_MA_ID, betrag: 68.4, gesendetAm: TANK_PALETTE_VERSANDT },
    { id: "pal-tx-121", anfrageId: "pal-kf-121", maId: PALETTE_MA_ID, betrag: 52.1, gesendetAm: "2026-11-05T05:30:00.000Z" },
  ];
  return { fuelreq: { anfragen, transaktionen, belege: [], bewegungen: [], konten: {}, chats: [] } };
}
