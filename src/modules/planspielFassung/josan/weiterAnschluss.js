// ============================================================
//  VIER APPS · DIE STADT GEHT WEITER (SMART-3, 26.12.2026 ; clé zwilling:vier_apps_1226) — ce qu'on a touché dans la ville s'ouvre dans Smart, Team ou Wily.
//  Aller  : { kanal: 'josan-planspiel', v: 1, art: 'weiter-oeffnen', nr, app: 'smart' | 'team' | 'wily', sache, wort? }      Retour : { art: 'weiter-antwort', nr, ok }
//  Wohin dieses Profil darf, erfährt die Seite vorher : { …, art: 'weiter-darf', nr, sache } → { art: 'weiter-darf', nr, apps: [app] }  (Schalter aus : keine).
//  Zurück : { …, art: 'weiter-zurueck', nr } → { art: 'weiter-antwort', nr, ok } : dorthin, woher die Person mit dieser Sache in die Stadt kam (JUMEAU-2).
//  « Zurück zum Zwilling » öffnet die Stadt wieder auf derselben Sache (lib/vierApps/reise.js). Nichts wird geschrieben.
// ============================================================
import { harmlos } from "../host/harmlos.js";
import { heim, weiterBereit, weiterDarf, weiterOeffnen } from "../../../lib/vierApps/oeffnen.js";
import { APPS } from "../../../lib/vierApps/sache.js";

export const WEITER = "weiter-oeffnen", WEITER_DARF = "weiter-darf", WEITER_ANTWORT = "weiter-antwort", WEITER_ZURUECK = "weiter-zurueck";
/** Seuls comptent un message de NOTRE origine et venu de NOTRE iframe. → la fonction qui arrête l'écoute */
export function weiterAnschliessen({ rahmen, fenster = window, oeffnen = weiterOeffnen, darf = weiterDarf, bereit = weiterBereit, zurueck = heim }) {
  const hoeren = async (e) => {
    const d = e.data; if (e.origin !== fenster.location.origin || !d || d.kanal !== "josan-planspiel" || ![WEITER, WEITER_DARF, WEITER_ZURUECK].includes(d.art)) return;
    const seite = rahmen(); if (!seite || e.source !== seite) return;
    const sagen = (m) => { try { seite.postMessage(harmlos({ von: "josan-app", nr: d.nr, ...m }), fenster.location.origin); } catch { /* die Seite ist schon weg */ } };
    try {
      if (d.art === WEITER_DARF) { await bereit(); sagen({ art: WEITER_DARF, apps: Object.keys(APPS).filter((a) => a !== "zwilling" && darf(a, d.sache)) }); return; }
      if (d.art === WEITER_ZURUECK) { sagen({ art: WEITER_ANTWORT, ok: zurueck("zwilling") === true }); return; }
      const wort = typeof d.wort === "string" ? d.wort.trim().slice(0, 500) : "";
      sagen({ art: WEITER_ANTWORT, ok: d.app !== "zwilling" && await oeffnen(d.app, d.sache, { von: "zwilling", ...(wort ? { wort } : {}) }) === true });
    } catch (f) { console.warn("[vier-apps] Stadt", f && f.message); sagen({ art: d.art === WEITER_DARF ? WEITER_DARF : WEITER_ANTWORT, ok: false, apps: [] }); }
  };
  fenster.addEventListener("message", hoeren);
  return () => fenster.removeEventListener("message", hoeren);
}
