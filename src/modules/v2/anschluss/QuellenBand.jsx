// ============================================================
//  V2 · ANSCHLUSS · QuellenBand.jsx (V2-RACCORD LOT 4) — clé concept:v2_echte_daten_1217 AN : à la place du bandeau
//  « Kopie · alle Daten erfunden », l'état des sources réellement lues (gelesen / nicht gelesen) et ce qui n'est pas
//  vérifié. Rien n'est écrit ni envoyé : le bandeau le redit. Monté par ansicht/Teile.jsx (KopieBand, ligne complétée).
// ============================================================
import { useEffect, useMemo, useSyncExternalStore } from "react";
import { tt } from "../../../i18n.js";
import { appStand, appStandAbonnieren } from "./appStand.js";
import { echtLesen, NICHT_GEPRUEFT } from "./echt.js";
import { pflichtQuellen } from "./quellen.js";
import { tagVon } from "../kern/index.js";
import { v2ZusatzMelden } from "./zusatz.js";
import { v2EchteDatenAn } from "./schalter.js";

/** LOT 4b (décision coordination 18.12) : LECTURE DÉDIÉE côté anschluss par la porte storage EXISTANTE (lib/storage.js
 *  `sGet`) et la file du catalogue (zwillingRegler/stand.js), chargées à la demande ici (composant d'écran) : les modules
 *  .js de la V2 n'importent rien qui tire la paie (keine-paie). Clé AUS : rien chargé, rien lu. Aucune ligne dans les hôtes. */
export function zusatzAnstossen({ an = v2EchteDatenAn } = {}) {
  if (!an()) return null;
  return Promise.all([import("../../../lib/storage.js"), import("../../zwillingRegler/stand.js"), import("../../verwaltung/medizinUrteil.js")])
    .then(([st, ks, mz]) => v2ZusatzMelden(st.sGet, { an, katalog: () => { const k = ks.verteilungStand(); return k ? [...k.zeilen].map(([id, profile]) => ({ id, profile })) : null; },
      dossierSichtbar: () => !mz.medizinVerdeckt() }))   // LOT 4c : pièces médicales masquées → dossier non passé
    .catch(() => null);
}

export const heuteIso = () => tagVon(Math.floor(Date.now() / 60000));
export const useAppStand = () => useSyncExternalStore(appStandAbonnieren, appStand, appStand);
const ZEIGEN = [...pflichtQuellen(["personal"]), "Verfügbarkeit", "Mitarbeiter-Dokumente", "Schulungen"];   // les deux dernières : lues par le relais (LOT 4c) ; non lues, elles empêchent « bereit »

export function QuellenBand() {
  const stand = useAppStand();
  useEffect(() => { if (stand) zusatzAnstossen(); }, [stand]);
  const q = useMemo(() => echtLesen(stand, { heute: heuteIso() }), [stand]);
  return (
    <div className="v2e-kopie" role="note" style={{ flexDirection: "column", alignItems: "flex-start" }} data-v2-quellen="" data-gelesen={q.gelesen ? "ja" : "nein"}>
      <p><b>{tt("Echte Daten · nur lesen")}</b> · {tt("nichts wird gespeichert, niemand wird benachrichtigt")}{q.von ? ` · ${q.von} – ${q.bis}` : ""}</p>
      {q.gelesen ? null : <p>{tt("Noch kein Wochenplan geöffnet: die Daten sind nicht gelesen.")}</p>}
      <div className="v2e-quellen" aria-label={tt("Quellen")}>
        {ZEIGEN.map((k) => { const s = q.a.quellen[k] === "gelesen" ? "gelesen" : "nicht gelesen"; return <span key={k} className="v2e-chip" data-quelle={k} data-gelesen={s === "gelesen" ? "ja" : "nein"}>{tt(k)}: {tt(s)}</span>; })}
      </div>
      <p className="v2e-leise">{tt(NICHT_GEPRUEFT)}</p>
    </div>
  );
}
