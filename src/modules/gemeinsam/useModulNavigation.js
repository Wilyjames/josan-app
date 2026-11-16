// ============================================================
//  useModulNavigation(modulId, { standard, speicher, schmal })
//
//  Le hook de la navigation commune (INHABER-AUFTRAG 30.10.2026 : Material,
//  Leistungsnachweis, Unterkunft, Kraftstoff). Il porte l'état — recherche,
//  filtres, regroupement, KW, Sheet ouvert — et le garde PAR MODULE sur cet
//  appareil (`app:modulnav:<modulId>`, try/catch). Toute la règle vit dans
//  modulNavigation.js ; ici, seulement React.
//
//  RENDU :
//    { modulId, suche, filter, gruppe, kw, sheetOffen, schmal, aktiveFilter,
//      setSuche(text), setFilter(id, wert, { mehrfach }), filterLeeren(),
//      setGruppe(id), setKw({jahr,kw}|"2026-W44"|null), kwSchritt(±n), kwHeute(),
//      setSheetOffen(bool), zuruecksetzen(),
//      treffer(liste, felder, { pruefer, datum }),
//      gruppieren(liste, schluessel, { label, ohne, absteigend, sortierung }) }
//
//  `standard` : { gruppe, kw: "heute" | {jahr,kw}, filter } — l'état d'un
//  premier passage, et celui que « Zurücksetzen » rétablit pour les filtres.
//  `schmal` : force la forme téléphone (bancs) ; sinon la fenêtre décide
//  (≤ 560 px, la règle .fsearch-bar de styles.js).
// ============================================================
import { useCallback, useEffect, useMemo, useReducer, useState } from "react";
import {
  navReduzieren, zustandLesen, zustandMerken, aktiveFilterZahl,
  treffer as trefferAus, gruppieren as gruppierenAus,
} from "./modulNavigation.js";

export const SCHMAL_MEDIA = "(max-width: 560px)";

function schmalJetzt() {
  try { return !!(globalThis.matchMedia && globalThis.matchMedia(SCHMAL_MEDIA).matches); } catch { return false; }
}

export function useModulNavigation(modulId, { standard = {}, speicher, schmal: schmalFest } = {}) {
  const [z, senden] = useReducer(navReduzieren, null, () => zustandLesen(modulId, standard, speicher)); const [fuer, setFuer] = useState(modulId);
  const [schmalFenster, setSchmalFenster] = useState(schmalJetzt); if (fuer !== modulId) { setFuer(modulId); senden({ typ: "laden", zustand: zustandLesen(modulId, standard, speicher) }); }   // revue 11.11 : autre module sur le même montage → son état gardé, avant toute écriture

  // Garder l'état du module (filtres, regroupement, KW) à chaque changement.
  //  (la recherche seule ne réécrit rien : `filter` et `kw` gardent leur identité)
  const { filter, gruppe, kw } = z;
  useEffect(() => { zustandMerken(modulId, { filter, gruppe, kw }, speicher); }, [modulId, filter, gruppe, kw, speicher]);

  // La forme téléphone suit la fenêtre (rotation, fenêtre redimensionnée).
  useEffect(() => {
    if (schmalFest != null) return undefined;
    let mq = null;
    try { mq = globalThis.matchMedia ? globalThis.matchMedia(SCHMAL_MEDIA) : null; } catch { mq = null; }
    if (!mq) return undefined;
    const neu = () => setSchmalFenster(!!mq.matches);
    try { mq.addEventListener("change", neu); } catch { return undefined; }
    return () => { try { mq.removeEventListener("change", neu); } catch { /* rien */ } };
  }, [schmalFest]);

  const setSuche = useCallback((wert) => senden({ typ: "suche", wert }), []);
  const setFilter = useCallback((id, wert, { mehrfach = false } = {}) => senden({ typ: "filter", id, wert, mehrfach }), []);
  const filterLeeren = useCallback(() => senden({ typ: "filterLeeren" }), []);
  const setGruppe = useCallback((wert) => senden({ typ: "gruppe", wert }), []);
  const setKw = useCallback((wert) => senden({ typ: "kw", wert }), []);
  const kwSchritt = useCallback((n) => senden({ typ: "kwSchritt", n }), []);
  const kwHeute = useCallback(() => senden({ typ: "kwHeute" }), []);
  const setSheetOffen = useCallback((offen) => senden({ typ: "sheet", offen }), []);
  const standardSchluessel = JSON.stringify(standard || {});
  const zuruecksetzen = useCallback(() => senden({ typ: "zuruecksetzen", standard: JSON.parse(standardSchluessel) }), [standardSchluessel]);

  const schmal = schmalFest != null ? !!schmalFest : schmalFenster;
  return useMemo(() => ({
    modulId, ...z, schmal, aktiveFilter: aktiveFilterZahl(z.filter),
    setSuche, setFilter, filterLeeren, setGruppe, setKw, kwSchritt, kwHeute, setSheetOffen, zuruecksetzen,
    treffer: (liste, felder = [], opt = {}) => trefferAus(liste, z, { ...opt, felder }),
    gruppieren: (liste, schluessel, opt) => gruppierenAus(liste, schluessel, opt),
  }), [modulId, z, schmal, setSuche, setFilter, filterLeeren, setGruppe, setKw, kwSchritt, kwHeute, setSheetOffen, zuruecksetzen]);
}

export default useModulNavigation;
