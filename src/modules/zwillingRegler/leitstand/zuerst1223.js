// ============================================================
//  S5-LAGE · 23.12.2026 — EN HAUT DE LA LAGE, D'ABORD CE QUI EST LU (COORD2 : « die Kette bleibt leer »). Clé josan:zwilling_eins_1223.
//  La lecture du Leitstand ne rend rien avant sa DERNIÈRE réponse (preuves, Versandtermin, Messung, toute la liste des documents).
//  Les étapes 1 à 3 (Beauftragt, Geplant, Bestätigt) n'ont besoin que de trois choses : les semaines, les projets, l'état des
//  confirmations. Dès que les trois sont là, elles sont montrées ; les étapes 4 à 7 et les tuiles disent « wird gelesen ».
//  Rien n'est lu en plus : la même promesse, regardée plus tôt. Une des trois tombée : rien n'est montré d'avance, jamais un faux chiffre.
//  Le calcul est celui de l'écran (leitstandRechnen) ; ce qui demande une autre source (Soll, Engpass, Verlust à juger) attend.
//  AUS : `zuerstFuer` rend null, laden.js lit comme hier.
// ============================================================
import { useEffect, useState } from "react"; import { flushSync } from "react-dom"; import "./vorab1224.js";
import { zwillingEinsAn } from "../../planspielFassung/josan/schalter.js";
import { weltAbwarten, wochenGefallen } from "../../../lib/lesungVollstaendig1222.js";

export const ZUERST_GLIEDER = 3;
const STAND = new Map(), HOERER = new Set();   // `${heute}|${profil}` → { weeks, projekte, stand }
const schluessel = (heute, profil) => `${heute}|${profil}`;
export const zuerstLesen = (heute, profil) => STAND.get(schluessel(heute, profil)) || null;
export const zuerstLeeren = () => STAND.clear();

/** Pour leitstandLesen : regarde passer « weeks » et « lv » sans les retenir. → (nom, promesse) => la même promesse. AUS : null. */
export function zuerstFuer(heute, profil, { an = zwillingEinsAn, abwarten = weltAbwarten, gefallen = wochenGefallen, jetzt = () => new Date().toISOString() } = {}) {
  if (!an()) return null;
  const da = {}; let fertig = false;
  const pruefen = async () => {
    if (fertig || !("weeks" in da) || !("lv" in da)) return; fertig = true;
    if (!Array.isArray(da.weeks) || !da.lv || !Array.isArray(da.lv.projekte) || gefallen(da.weeks, heute).length) return;
    if ((await abwarten()).length) return;
    STAND.clear(); STAND.set(schluessel(heute, profil), { weeks: da.weeks, projekte: da.lv.projekte, stand: jetzt() });
    flushSync(() => { for (const f of [...HOERER]) f(); });   // K11 : dessiné avant les compteurs du menu, que les mêmes lectures réveillent
  };
  return (nom, p) => { Promise.resolve(p).then((w) => { da[nom] = w; return pruefen(); }).catch(() => {}); return p; };
}

/** Ce qui est déjà lu, tant que la lecture entière (`da`) n'est pas là ; sinon null. */
export function useZuerst(heute, profil, da) {
  const [, setZ] = useState(0);
  useEffect(() => { if (da) return undefined; const f = () => setZ((x) => x + 1); HOERER.add(f); f(); return () => { HOERER.delete(f); }; }, [da, heute, profil]);
  return da ? null : zuerstLesen(heute, profil);
}
