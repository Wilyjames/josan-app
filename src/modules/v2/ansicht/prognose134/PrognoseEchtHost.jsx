// ============================================================
//  V2 · ANSICHT · prognose134/PrognoseEchtHost.jsx (V2-RACCORD, I166b, 19.12.2026) — L'HÔTE du lecteur réel du §13.4
//  (prognoseEcht.js + PrognoseEcht.jsx, compte 2). Monté dans l'écran Zeit (zeit/V2ZeitBand.jsx `v2ZeitDazu`, ligne existante
//  complétée, par prognose134/dazu.js), sous la Bezugszeit : la prévision juste se lit là où le ch. 13 la place.
//  Clé `concept:v2_prognose_echt_1219` (AUS) ET concept:v2_echte_daten_1217 : sinon `prognoseEchtDazu()` (dazu.js) rend null, aucun hook,
//  aucun nœud, aucune requête → l'écran Zeit identique à l'octet.
//  AN : le client de la base par la porte commune (kern/appTor.js `appSupabase`, déposé par src/supabase.js, hors V2 : aucun
//  import de la base ni de la paie ici), le profil par le lecteur courant (anschluss/leserHook.js) ; un SELECT seul
//  (n3_prognose_ist). Porte vide, erreur ou lecture en cours → « nicht gelesen ». Mitarbeiter : « Keine Berechtigung ».
// ============================================================
import { useEffect, useState } from "react";
import { appSupabase } from "../../kern/appTor.js";
import { useLeser } from "../../anschluss/leserHook.js";
import { prognoseHostLesen, NOCH_NICHT } from "./hostLesen.js";
import { PrognoseEcht } from "./PrognoseEcht.jsx";

export function PrognoseEchtHost({ jetzt = null }) {
  const L = useLeser();
  const profil = (L && L.profil) || "";
  const [r, setR] = useState(NOCH_NICHT);
  useEffect(() => {
    let lebt = true;
    prognoseHostLesen({ client: appSupabase(), profil, jetzt: jetzt || new Date() }).then((x) => { if (lebt) setR(x); });
    return () => { lebt = false; };
  }, [profil, jetzt]);
  return <PrognoseEcht r={r} />;
}
