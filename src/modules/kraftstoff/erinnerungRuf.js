// ============================================================
//  05.11.2026 · revue du coordinateur, réserve (1) — LA CLEF D'ENVOI
//  D'UNE RELANCE SURVIT AU SUCCÈS LE TEMPS D'UN DOUBLE CLIC.
//
//  La clef d'idempotence de `kraftstoffRepository.erinnern` est la SEULE
//  clef d'envoi (2058673a5). L'écran la frappait au clic et l'oubliait dès la
//  réponse : en DEMO ou sur un réseau rapide (< 100 ms), le second clic d'un
//  double clic arrivait APRÈS la réponse, sur un bouton déjà réactivé, et
//  frappait une clef NEUVE — deux crans, et le Lohnabzug comptait double.
//
//  La règle tenue ici : une clef reste en main
//    · tant que l'envoi court (rejeu = même clef) ;
//    · après un ÉCHEC, jusqu'au prochain succès (réessayer est le même envoi) ;
//    · après un SUCCÈS, encore `haltenMs` (2 s) : un second clic dans ce délai
//      rejoue la clef, le magasin répond « schon » et ne monte rien.
//  Passé ce délai, un clic est une relance RÉELLE et frappe une clef neuve —
//  pas de retour à la règle « une fois par jour ». Le délai part du PREMIER
//  succès : un rejeu avalé ne le prolonge pas.
// ============================================================

export const ERINNERUNG_RUF_HALTEN_MS = 2000;

export const neueRufId = () =>
  "r-" + Math.random().toString(36).slice(2, 12) + "-" + Date.now().toString(36);

export function erinnerungRufHalter({ haltenMs = ERINNERUNG_RUF_HALTEN_MS, frisch = neueRufId,
  jetzt = () => Date.now() } = {}) {
  let ruf = null;
  let bis = 0; // 0 : pas de succès en cours de garde (envoi en vol, ou échec)
  return {
    /** La clef de ce clic : la même tant que la garde tient, une neuve après. */
    nehmen() {
      if (ruf && bis && jetzt() >= bis) { ruf = null; bis = 0; }
      if (!ruf) ruf = frisch();
      return ruf;
    },
    /** L'envoi a répondu : la clef se garde encore `haltenMs`. */
    erfolg() { if (ruf && !bis) bis = jetzt() + haltenMs; },
  };
}
