// ============================================================
//  C2-PLAN-BILD 23.12.2026 — L'APP DERRIÈRE LA VILLE SE REPOSE. Profil de production (COORD2) : pendant qu'on clique dans le Planspiel, l'app
//  cachée derrière se redessine sur le même fil, 0,4 à 0,7 s à chaque fois, et le clic attend. Tant que la ville couvre tout l'écran, le
//  travail ordinaire de React attend ici ; ses données continuent d'arriver, il rattrape en une seule fois. RIEN N'EST PERDU, seulement plus tard :
//   · tout de suite : la ville se ferme, l'app doit montrer quelque chose (durch : une cloche rouge, un dialogue), une autre fenêtre de l'app est ouverte, le réseau change ;
//   · sinon dès RUHIG_MS quand personne n'a cliqué depuis quelques secondes, et au plus tard après ALLE_MS, même si l'on clique sans arrêt.
//  Un clic ou une saisie dans l'app ne passe jamais par ici (React les sert à part), une priorité haute non plus.
//  Importé par main.jsx AVANT react-dom : il prend `scheduleCallback` au moment où il se charge. Tant que personne n'appelle appRuhtLos, rien ne change.
// ============================================================
import S from "scheduler";

export const RUHIG_MS = 15000, ALLE_MS = 29000, TAKT_MS = 1000, DURCH_MS = 1500;
const echt = S.unstable_scheduleCallback, HOCH = S.unstable_UserBlockingPriority;
let ruht = false, frei = 0, takt = null, seit = 0, brauchtApp = () => false;
let wartend = [];

/** Une tâche gardée a la forme de celles du planificateur : React l'annule en vidant `callback`, et la reconnaît quand elle rend sa suite. */
const lauf = (t, ruf = t.callback) => (zuSpaet) => {
  if (t.callback === null) return null;
  const weiter = ruf(zuSpaet);
  return typeof weiter === "function" ? lauf(t, weiter) : null;
};
const offen = () => performance.now() < frei;
function planen(prio, callback, o) {
  if (!ruht || prio <= HOCH || offen()) return echt(prio, callback, o);
  const t = { callback, prio, o };
  if (!wartend.length) seit = performance.now();
  wartend.push(t);
  return t;
}
S.unstable_scheduleCallback = planen;
const nachholen = () => { const l = wartend; wartend = []; for (const t of l) if (t.callback !== null) echt(t.prio, lauf(t), t.o); };

/** L'app doit montrer quelque chose maintenant : tout ce qui attend passe, et ce qui suit pendant `ms`. */
export function durch(ms = DURCH_MS) { if (!ruht) return; frei = Math.max(frei, performance.now() + ms); nachholen(); }
const geklickt = () => { try { return !!navigator.userActivation && navigator.userActivation.isActive; } catch { return false; } };
const schlag = () => {
  if (brauchtApp()) durch(TAKT_MS * 2);
  else if (wartend.length) { const alt = performance.now() - seit; if (alt >= ALLE_MS || (alt >= RUHIG_MS && !geklickt())) durch(); }
};
const netz = () => durch(5000);

/** La ville couvre l'écran. `braucht` : () => vrai si une fenêtre de l'app est ouverte par-dessus. Rend la fin, qui rattrape tout. */
export function appRuhtLos(braucht = () => false) {
  brauchtApp = braucht; ruht = true;
  if (takt === null) { takt = setInterval(schlag, TAKT_MS); window.addEventListener("online", netz); window.addEventListener("offline", netz); }
  let zu = false;
  return () => {
    if (zu) return; zu = true; ruht = false; frei = 0; clearInterval(takt); takt = null;
    window.removeEventListener("online", netz); window.removeEventListener("offline", netz); nachholen();
  };
}
