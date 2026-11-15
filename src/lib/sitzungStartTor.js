// ============================================================
//  LE TAMPON D'INACTIVITÉ SE LIT À LA PORTE, PAS APRÈS LE DÉMARRAGE.
//
//  15.11.2026 · URGENCE lenteur — « l'app démarre deux fois au téléphone ».
//  Le garde de session (components/SitzungsWache.jsx, G31) ferme une session
//  restée sans geste plus longtemps que le délai, même après un rechargement.
//  Mais il ne lisait le tampon qu'une fois MONTÉ, c'est-à-dire après le
//  démarrage complet de l'app (profil, coque, données) : au téléphone rouvert
//  après la pause, l'app démarrait en entier, se fermait trois secondes plus
//  tard, et il fallait se reconnecter pour un second démarrage.
//
//  La règle ne change pas (même tampon, même délai, même verdict) ; elle est
//  rendue AVANT que la session soit posée : une session reprise dont le tampon
//  est échu n'entre pas, l'écran de connexion vient tout de suite.
//
//  Le verdict ne se rend qu'une fois, sur la PREMIÈRE session que la porte
//  voit : ensuite c'est le garde monté qui compte, comme avant. Pendant que la
//  fermeture court, toute session qui arrive encore (les deux lectures du
//  démarrage se croisent) reste dehors.
// ============================================================
import { SITZUNG_FRIST_MS, SITZUNG_WARNUNG_MS } from "./sitzungsablauf.js";
import { startNachStempel, stempelLesen, stempelLoeschen } from "./sitzungsStempel.js";

const magazinStandard = () => { try { return typeof localStorage !== "undefined" ? localStorage : null; } catch { return null; } };

/** @param {{ schliessen: () => any, speicher?: any, jetzt?: () => number, fristMs?: number, warnungMs?: number }} opt
 *  @returns {{ pruefen: (sitzung: any) => any, durch: (antwort: any) => any, anmeldung: () => void, zu: () => boolean }} — `pruefen` rend la session à poser (`null` = dehors). */
export function sitzungStartTor({ schliessen, speicher = undefined, jetzt = () => Date.now(), fristMs = SITZUNG_FRIST_MS, warnungMs = SITZUNG_WARNUNG_MS } = {}) {
  let entschieden = false;
  let zu = false;
  const pruefen = (sitzung) => {
    const konto = (sitzung && sitzung.user && sitzung.user.id) || null;
    if (!konto) return sitzung;
    if (zu) return null;
    if (entschieden) return sitzung;
    entschieden = true;
    const magazin = speicher === undefined ? magazinStandard() : speicher;
    const start = startNachStempel(stempelLesen(magazin, konto), jetzt(), { fristMs, warnungMs });
    if (start.tun !== "abmelden") return sitzung;
    zu = true;
    stempelLoeschen(magazin);   // comme le garde : la prochaine connexion repart de zéro
    Promise.resolve().then(() => (typeof schliessen === "function" ? schliessen() : null)).catch(() => null).then(() => { zu = false; });
    return null;
  };
  /** Pour `getSession().then(durch)` : la même réponse, sa session passée par le verdict. */
  const durch = (antwort) => ({ ...antwort, data: { ...(antwort && antwort.data), session: pruefen(antwort && antwort.data && antwort.data.session) } });
  /** Une connexion par mot de passe part : la personne EST là. Un vieux tampon échu du même compte (session
   *  tombée sans passer par le garde) ne doit pas fermer la session qui naît — ni ici, ni au garde monté. */
  const anmeldung = () => { stempelLoeschen(speicher === undefined ? magazinStandard() : speicher); entschieden = true; };
  return { pruefen, durch, anmeldung, zu: () => zu };
}
