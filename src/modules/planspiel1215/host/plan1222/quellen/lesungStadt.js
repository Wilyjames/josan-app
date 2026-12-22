// C2-PLAN-QUELLEN 1222 — la ville suit l'état qui juge ses heures (clé fix:lesung_vollstaendig_1222, AUS : rien n'est posé).
// Une confirmation arrive, ou l'état manquait à l'ouverture : la chaîne est refaite d'un coup, toutes les gares ensemble.
import { lesungVollstaendigAn, beiNeuerWelt, weltZeichen, weltFehlt } from "../../../../../lib/lesungVollstaendig1222.js";
import { neuMalen } from "../../neuMalen.js";

const istObj = (x) => !!x && typeof x === "object";
/** Après chaque lecture de l'hôte. Un seul abonnement par ville ; il s'arrête quand la ville n'est plus à l'écran. */
export function lesungStadtAnlegen(app, { profil, laden, leser, nachladen, da = () => typeof document === "undefined" || !!document.querySelector(".ps1215") } = {}) {
  if (!lesungVollstaendigAn()) return false;
  const pruefen = async () => {
    const l = app._q && app._q.leitstand;
    if (!istObj(l) || app._lesungLaeuft) return;
    if (l.weltFehlt ? weltFehlt().length : !l.welt || l.welt === weltZeichen()) return;
    app._lesungLaeuft = true;
    try {
      const neu = l.weltFehlt ? await leser.leitstand({ profil: app._profil || profil, heute: app._heute }) : { ...l, welt: weltZeichen() };
      if (istObj(neu)) await nachladen(app, app._profil || profil, Object.assign(async () => ({ ...(app._q || {}), leitstand: neu, _teil: new Set(["leitstand"]) }), { voll: (laden && laden.voll) || laden })).then(neuMalen);
    } catch { /* la prochaine relecture de la ville reprend */ } finally { app._lesungLaeuft = false; }
    if (app._q && istObj(app._q.leitstand) && !app._q.leitstand.weltFehlt && app._q.leitstand.welt !== weltZeichen()) setTimeout(pruefen, 0);
  };
  if (!app._lesungAb) { const ab = beiNeuerWelt(() => { if (!da()) { ab(); app._lesungAb = null; return; } pruefen(); }); app._lesungAb = ab; }
  setTimeout(pruefen, 0);   // l'état a pu changer pendant la lecture
  return true;
}
