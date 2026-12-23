// ============================================================
//  V2 · DIGITALER ZWILLING · proben1223.js (C2-VITESSE, 23.12.2026, clé perf:app_tempo_1223) — LES « AUSFALLPUNKTE », UNE PROBE À LA FOIS.
//  Chaque personne et chaque véhicule des prochains services demande un calcul complet de la semaine (`gesamtPruefen`). Tous à la
//  suite pendant le rendu : l'écran restait figé 0,4 à 0,7 s (ordinateur), plusieurs secondes au téléphone.
//  AN : l'écran se montre tout de suite, les probes suivent dans le Worker (sinon dans la page, une par tâche) et la carte dit
//  « Wird gerechnet … (n von m) » jusqu'à la dernière. Même calcul, même liste, même ordre. AUS : comme avant, pendant le rendu.
// ============================================================
import { useEffect, useState } from "react";
import { appTempoAn } from "../../../../lib/appTempo1223.js";
import { gesamtImHintergrund, laufWorkerAn } from "../../anschluss/laufHintergrund.js";
import { gesamtPruefen } from "../../szenario/gesamt.js";

export const probenSpaeterAn = () => appTempoAn();
const rechne = (welt) => (laufWorkerAn() ? gesamtImHintergrund(welt) : new Promise((ok) => setTimeout(ok, 0)).then(() => gesamtPruefen(welt)));

/** Toutes les probes, l'une après l'autre. `weiter(n)` après chacune ; `lebt()` faux → on s'arrête (null). Une probe qui lève : l'erreur sort. */
export async function probenRechnen(proben, { weiter = () => {}, lebt = () => true, rechnen = rechne } = {}) {
  const aus = [];
  for (const p of proben) {
    if (!lebt()) return null;
    const x = p.urteil(await rechnen(p.welt()));
    if (x) aus.push(x);
    if (!lebt()) return null;
    weiter(aus.length, proben.length);
  }
  return aus;
}

/** `u` = unternehmenEcht(…, { spaeter }). Sans `u.proben` : la liste de `u`. → { liste | null, fertig, von, fehler } */
export function useEinzelpunkte(u) {
  const proben = u && u.proben ? u.proben : null;
  const [stand, setStand] = useState(null);   // { proben, liste, fertig, fehler }
  useEffect(() => {
    if (!proben) return undefined;
    let an = true, n = 0;
    probenRechnen(proben, { lebt: () => an, weiter: () => { n += 1; setStand({ proben, liste: null, fertig: n }); } })
      .then((liste) => { if (an && liste) setStand({ proben, liste, fertig: proben.length }); }, () => { if (an) setStand({ proben, liste: null, fertig: n, fehler: true }); });
    return () => { an = false; };
  }, [proben]);
  if (!proben) return { liste: (u && u.einzelpunkte) || [], fertig: 0, von: 0, fehler: false };
  const s = stand && stand.proben === proben ? stand : { liste: null, fertig: 0 };
  return { liste: s.liste, fertig: s.fertig, von: proben.length, fehler: !!s.fehler };
}
