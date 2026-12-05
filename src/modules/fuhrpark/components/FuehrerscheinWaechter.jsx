// ============================================================
//  30.10.2026 · K3-REPARATUR (Audit 09-K6) — sentinelle invisible du permis,
//  montée par `FuhrparkWaechter` (déjà dans la Dispo-Hülle : aucune ligne
//  d'App.jsx). Même mécanique que le TÜV : ids déterministes, envoi en un lot,
//  cache de session après succès seulement, et `raeumeAuf` retire les
//  relances d'un permis renouvelé.
// ============================================================
import { useEffect, useRef, useState } from "react";
import { notificationsRepository } from "../../notifications/repository.js"; import { lotOhne60, server60SchalterAn, FS_60_SERVER_SCHALTER } from "../server60.js";   // M10 T4a (04.12) : le palier 60 au serveur sous sa clé (AUS : hier)
import { waechterTor, sollSignatur } from "../../notifications/waechterTor.js";
import { fuehrerscheinMeldungen, namenAusFuhrpark, FS_PRAEFIX } from "../fuehrerscheinWaechter.js"; import { fz02An } from "../fz02Schalter.js";   // FZ-02 : AUS = aucune cloche

export default function FuehrerscheinWaechter({ fp = {} }) {
  const gesendet = useRef(new Set());
  const [tor] = useState(() => waechterTor());
  useEffect(() => {
    if (!fz02An() || !fp || !fp.geladen || fp.lesefehler || !fp.fuehrerscheine) return;   // M3 audit (28.11.2026) : lecture tombée = miroir, rien à retirer dessus
    const alle = fuehrerscheinMeldungen(fp.fuehrerscheine, namenAusFuhrpark(fp));
    const soll = alle.map((n) => n.id);
    const lot = alle.filter((n) => !gesendet.current.has(n.id));
    tor.lauf(sollSignatur(alle.map((n) => n.id + "|" + n.text), soll), async () => {
      const senden = server60SchalterAn(FS_60_SERVER_SCHALTER) ? await lotOhne60(lot, new Set(lot.filter((n) => n.id.slice(0, n.id.length - String(n.an).length - 1).endsWith(":60")).map((n) => n.id)), FS_60_SERVER_SCHALTER) : lot; if (senden.length) await notificationsRepository.sendeAlle(senden);   // M10 T4a : clé AUS → `lot` tel quel
      for (const n of lot) gesendet.current.add(n.id);
      await notificationsRepository.raeumeAuf({ praefix: FS_PRAEFIX, typen: ["fz_fuehrerschein"], sollIds: soll });
    }).catch((e) => console.warn("[fuhrpark] fuehrerschein notification", e));
  }, [fp.fuehrerscheine, fp.geladen, fp.zuordnungen, fp.fahrzeugAnfragen, fp.protokolle]);
  return null;
}
