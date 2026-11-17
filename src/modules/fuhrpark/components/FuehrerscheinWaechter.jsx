// ============================================================
//  30.10.2026 · K3-REPARATUR (Audit 09-K6) — sentinelle invisible du permis,
//  montée par `FuhrparkWaechter` (déjà dans la Dispo-Hülle : aucune ligne
//  d'App.jsx). Même mécanique que le TÜV : ids déterministes, envoi en un lot,
//  cache de session après succès seulement, et `raeumeAuf` retire les
//  relances d'un permis renouvelé.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { notificationsRepository } from "../../notifications/repository.js";
import { waechterTor, sollSignatur } from "../../notifications/waechterTor.js";
import { fuehrerscheinMeldungen, namenAusFuhrpark, FS_PRAEFIX } from "../fuehrerscheinWaechter.js"; import { fz02An } from "../fz02Schalter.js";   // FZ-02 : AUS = aucune cloche

export default function FuehrerscheinWaechter({ fp = {} }) {
  const gesendet = useRef(new Set());
  const [tor] = useState(() => waechterTor());
  useEffect(() => {
    if (!fz02An() || !fp || !fp.geladen || !fp.fuehrerscheine) return;
    const alle = fuehrerscheinMeldungen(fp.fuehrerscheine, namenAusFuhrpark(fp));
    const soll = alle.map((n) => n.id);
    const lot = alle.filter((n) => !gesendet.current.has(n.id));
    tor.lauf(sollSignatur(alle.map((n) => n.id + "|" + n.text), soll), async () => {
      if (lot.length) await notificationsRepository.sendeAlle(lot);
      for (const n of lot) gesendet.current.add(n.id);
      await notificationsRepository.raeumeAuf({ praefix: FS_PRAEFIX, typen: ["fz_fuehrerschein"], sollIds: soll });
    }).catch((e) => console.warn("[fuhrpark] fuehrerschein notification", e));
  }, [fp.fuehrerscheine, fp.geladen, fp.zuordnungen, fp.fahrzeugAnfragen, fp.protokolle]);   // eslint-disable-line react-hooks/exhaustive-deps -- `fp` est un objet recomposé à chaque rendu : l'effet suit les champs qu'il lit, sinon il rejouerait à chaque rendu ; `tor` ne change jamais (useState)
  return null;
}
