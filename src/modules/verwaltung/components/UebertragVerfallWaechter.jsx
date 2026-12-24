// ============================================================
//  30.10.2026 · AUDIT 18-K4 — LA DÉCHÉANCE DU REPORT SE BOOKE SANS ÉCRAN.
//
//  Le report de l'année passée meurt le 01.04 (`uebertragVerfaelltAm`). Le
//  solde le savait déjà à la lecture (`uebertragGueltig`), mais la MARQUE
//  (`uebertragVerfallGebucht[jahr]`) et la ligne de Verlauf
//  `urlaub_uebertrag_verfallen` ne naissaient que si quelqu'un ouvrait
//  l'écran « Urlaub » (`VerwaltungBereich`, effet du bloc 10). Même défaut que
//  les échéances de documents du 03.09 : un constat qui attend un regard.
//
//  Cette sentinelle vit dans la coquille Dispo, à côté de celle des AU. Elle
//  lit le MÊME cache TanStack (`useVerwaltung`, clé ["verwaltung",
//  "uebersicht"]) que les autres écrans : aucune lecture de plus. Sans le
//  droit, la porte est `still` (repository.js) — rien ne s'écrit, rien ne se
//  dit. La marque anti-double reste celle de la porte : une ligne par année.
//
//  LE DÉMENTI TIENT. Une année dont la marque a été VUE puis a disparu, c'est
//  un humain qui l'a retirée (`uebertragVerfallAufheben`, motif obligatoire) :
//  la sentinelle ne la rebooke pas dans la session — même règle que l'écran
//  (`verfallAufgehoben`), et comme lui, un rechargement la repose si la
//  déchéance est vraiment due.
// ============================================================
import { useEffect, useRef } from "react"; import { nachAnzeige } from "../../../lib/motorReihe1223.js";
import { useVerwaltung } from "../hooks.js";
import { verfallJetztBuchen, verfallBetroffene } from "../uebertragVerfall.js";
import { isoDay } from "../../../lib/dates.js";
import { verlaufAkteur } from "../../../lib/verlauf.js";
import { luAn, LU_SCHALTER } from "../../abwesenheit/luSchalter.js";   // P1 P39 (train 41) : AUS = la sentinelle ne fait rien (la déchéance reste bookée à l'ouverture de l'écran, comme aujourd'hui)

function UebertragVerfallWaechter({ mitarbeiter }) {   // eslint-disable-line react-refresh/only-export-components -- exporté en bas, par nachAnzeige
  const vw = useVerwaltung();
  const gesehen = useRef(new Set());
  const versucht = useRef(new Set());   // une tentative par année et par session : sans le droit, la porte se tait

  useEffect(() => {
    if (!luAn(LU_SCHALTER.UEBERTRAG_VERFALL_WAECHTER) || vw.laedt || !vw.uebertragVerfallBuchen) return;
    if (vw.ohneWert || vw.lesefehler) return;   // MA-1 24.12 : ohne gelesene Konten kein « Verfall gebucht, niemand betroffen »
    const now = new Date();
    const jahr = now.getFullYear();
    const marken = vw.uebertragVerfallGebucht || {};
    if (marken[jahr]) { gesehen.current.add(jahr); return; }
    if (versucht.current.has(jahr) || !verfallJetztBuchen({ jahr, heuteIso: isoDay(now), marken, gesehen: gesehen.current.has(jahr) })) return;
    versucht.current.add(jahr);
    vw.uebertragVerfallBuchen({ jahr, betroffene: verfallBetroffene(mitarbeiter, vw.urlaubKonto, now),
      akteur: (verlaufAkteur() && verlaufAkteur().name) || "System" })
      .catch((e) => console.warn("[verwaltung] Übertragsverfall", e));
  }, [vw, mitarbeiter]);

  return null;
} export default nachAnzeige(UebertragVerfallWaechter, "UebertragVerfallWaechter");   // Z5 23.12 · perf:start_motoren_1223 (AUS : comme hier)
