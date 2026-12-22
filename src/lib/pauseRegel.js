// LA PAUSE DÉDUITE, une seule règle, sans import (22.12.2026, C2-SIM-KERN : la V2 et le Planspiel comptent les mêmes heures que la
// chaîne de la semaine). Corps déplacé tel quel de lib/arbzg.js, qui le réexporte.
const zahl = (x) => { const n = Number(x); return Number.isFinite(n) ? n : 0; };
export function arbzgArbeitsMinuten(brutto) {   // HOTFIX PAUSE (propriétaire 13.11 17:24Z ; règle A.mig …15l7, la MÊME que le serveur 20261113432660) : pause = la plus grande de la LÉGALE (> 360 : 30 ; > 540 : 45) et de celle de la PAIE effective (lohn.js pauseMinFor après le Stichtag : ≥ 600 : 60) — limites déclarées : une Pausenregel KV personnalisée n'est pas suivie ici, ni « P45 » (PAUSE_AUS_SCHICHTMODELL faux)
  const b = Math.max(0, zahl(brutto));
  return b >= 600 ? b - 60 : b > 540 ? b - 45 : b > 360 ? b - 30 : b;
}
