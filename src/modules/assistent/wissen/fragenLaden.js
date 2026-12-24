// JOSAN · lire ce qu'une question demande, une fois, puis la reposer (S1-FRAGEN). Deux questions en même temps partagent la même lecture.
// N1 (24.12) : ce qui ne vient pas est relu tout seul (lib/assistent/selbstLesen1224.js) ; `nachgelesen` retient ce qui l'a déjà été, pour ne jamais tourner en rond.
import { selbstLesen, appHaelt, appLesen, gefallenesNeuLesen } from "../../../lib/assistent/selbstLesen1224.js";

/** Une lecture vaut une minute (la même durée que fragen/index.js, FRISCH_MS : le banc la tient). */
export const FRISCH_MS = 60000;

/** Le garde-manger d'un écran : `welt` se pose dans welt.fragen ; `holen(laedt, ctx, f)` lit ce qui manque et rend quand tout est arrivé. */
export function fragenVorrat({ quellen, jetzt = () => new Date(), pause, app = appLesen, neu = gefallenesNeuLesen } = {}) {
  const welt = {}, unterwegs = new Map(), marken = new Map();
  const nachgelesen = { has: (m) => marken.has(m) && jetzt().getTime() - marken.get(m) < FRISCH_MS, setzen: (m) => { if (m) marken.set(m, jetzt().getTime()); } };
  const eine = ({ name, schluessel, erneut = false }, ctx, f) => {
    if (unterwegs.has(schluessel)) return unterwegs.get(schluessel);
    const alt = welt[schluessel]; if (!erneut && alt && jetzt().getTime() - Date.parse(alt.stand) < FRISCH_MS) return Promise.resolve();
    const lauf = (async () => {
      if (appHaelt(name) && erneut) { await app(name); nachgelesen.setzen(schluessel); return; }   // tenu par l'app : elle le relit, la question le verra dans son monde
      let Q = null; try { Q = quellen || (await import("./fragen-quellen/index.js")).FRAGEN_QUELLEN; } catch (e) { console.warn("[josan] Quelle nicht gelesen:", name, e && e.message); }
      if (erneut) await neu();   // la lecture d'avant est tombée : d'abord ce que l'app tient en échec, puis la source
      const r = Q && Q[name] ? await selbstLesen(() => Q[name](ctx, f), { versuche: erneut ? 1 : 3, dazwischen: neu, ...(pause === undefined ? {} : { pause }) }) : { wert: null };
      welt[schluessel] = { wert: r.wert, stand: jetzt().toISOString() }; nachgelesen.setzen(schluessel);
    })().finally(() => unterwegs.delete(schluessel));
    unterwegs.set(schluessel, lauf); return lauf;
  };
  return {
    welt, nachgelesen,
    holen: (laedt, ctx, f) => Promise.all((laedt || []).map((l) => eine(l, ctx, f))).then(() => { for (const l of laedt || []) nachgelesen.setzen(l.marke); }),
    /** Après une vraie panne dite à la personne : son prochain essai relit tout de suite. */
    /** Josan vient d'exécuter un ordre (ou son retour) : ce qui a été lu avant ne vaut plus, la question suivante relit (A5, 24.12.). */
    nachAuftrag() { marken.clear(); for (const k of Object.keys(welt)) delete welt[k]; },
    vergessen() { marken.clear(); for (const k of Object.keys(welt)) if (welt[k] && welt[k].wert === null) delete welt[k]; },
  };
}
