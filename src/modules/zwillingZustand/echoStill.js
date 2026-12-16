// ============================================================
//  FIX-SERVEUR 16.12 (audit 3, A1) — clé `zwilling:echo_still_1216` (fiche docs/schalter/zwilling-echo-still-1216.md).
//  Serveur (migration 20261216100000) : le signal « zwilling » ne part qu'après un vrai changement.
//  Client (ici) : un abonné relit au plus une fois toutes les 2 s — les signaux reçus pendant ce temps sont regroupés en
//  UNE relecture à la fin de la fenêtre (rien n'est perdu, rien n'est relu deux fois).
//  AUS (absente, ≠ « an », carte illisible) : echoStillAn() faux → echtzeit.js appelle l'abonné comme hier.
//  Pur : ni React ni réseau ; l'horloge et la minuterie sont injectables (bancs).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const ECHO_STILL_SCHALTER = "zwilling:echo_still_1216";
export const ECHO_FENSTER_MS = 2000;
export function echoStillAn() { try { return schalterAn(ECHO_STILL_SCHALTER) === true; } catch { return false; } }

/** Rend { signal, stop } : `signal()` appelle `ruf` tout de suite si la dernière relecture a plus de `ms`, sinon une seule
 *  fois à la fin de la fenêtre. */
export function signalDrossel(ruf, { ms = ECHO_FENSTER_MS, jetzt = () => Date.now(), planen = setTimeout, abbrechen = clearTimeout } = {}) {
  let zuletzt = -Infinity;
  let timer = null;
  let aus = false;
  const los = () => { timer = null; if (aus) return; zuletzt = jetzt(); try { ruf(); } catch { /* un abonné n'en bloque pas un autre */ } };
  return {
    signal() {
      if (aus || timer !== null) return;
      const rest = ms - (jetzt() - zuletzt);
      if (rest <= 0) los();
      else timer = planen(los, rest);
    },
    stop() { aus = true; if (timer !== null) abbrechen(timer); timer = null; },
  };
}
