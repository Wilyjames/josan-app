// ============================================================
//  PLANSPIEL 1222 · VILLE-PROGNOSE — UN état pour la carte et le bâtiment : la même prévision, le même horizon choisi, la même heure de calcul.
//  Rien n'est lu ni calculé avant la première place ouverte. La prévision garde son heure : elle est refaite quand la ville a relu ses
//  données, ou à la demande ; jamais en silence sous les yeux de la personne (`veraltet` le dit).
//  Les erreurs mesurées (rueckblick.js#gueteLauf) arrivent après, par morceaux : l'écran reste vivant.
// ============================================================
import { schichtenLesen } from "./fakten.js";
import { prognoseTafel } from "./modell.js";
import { bilanz, geschlosseneWochen, gueteLauf } from "./rueckblick.js";
import { prognoseLesen } from "./lesen.js";
import { versprechenAus } from "./promise.js";
import { aktuellerLeser, verweigertText } from "../../../../v2/anschluss/sicht.js";

const LEER = Object.freeze({ zustand: "leer", horizont: "woche", ansicht: "kommt", rueckWoche: "alle", rueckNach: "baustelle", tafel: null, bilanz: null, guete: null, versprechen: undefined, grund: null, veraltet: false });
export function prognoseSpeicher({ lesen = prognoseLesen, leser = aktuellerLeser, journal = () => import("../hand/tagebuchLesen.js").then((m) => m.tagebuchLesen()), uhr = Date.now, warten = (f) => setTimeout(f, 0) } = {}) {
  let S = LEER, app = null, q = null, lauf = 0, fakten = null, liest = false; const hoerer = new Set();
  const setze = (teil) => { S = Object.freeze({ ...S, ...teil }); for (const f of [...hoerer]) { try { f(S); } catch (e) { console.error(e); } } };
  async function neu() {
    const meine = (lauf += 1), L0 = leser(); q = app && app._q ? app._q.leitstand || null : null;
    if (!(L0 && L0.darf && L0.darf.plan)) { setze({ zustand: "verweigert", grund: verweigertText(L0), tafel: null, bilanz: null }); return; }
    setze({ zustand: "liest", grund: null, veraltet: false });
    let r; try { r = await lesen(app); } catch (e) { console.error(e); r = null; }
    if (meine !== lauf) return;
    if (!r || !r.weeks) { setze({ zustand: "ungelesen", grund: "Wochenplan: nicht gelesen. Ohne ihn gibt es keine Vorschau.", tafel: null, bilanz: null }); return; }
    const T = Math.floor(uhr() / 60000);
    warten(() => {
      if (meine !== lauf) return;
      try {
        const L = fakten = schichtenLesen(r), dazu = { T, historie: r.historie, weeks: r.weeks, projekte: r.projekte };
        setze({ zustand: "da", tafel: prognoseTafel(L, dazu), guete: null, bilanz: null, versprechen: undefined });
        const G = gueteLauf(L, T);
        const schritt = () => { if (meine !== lauf) return; let x; const ab = uhr(); try { do x = G.next(); while (!x.done && uhr() - ab < 24); } catch (e) { console.error(e); return; }
          if (!x.done) { warten(schritt); return; }
          setze({ guete: x.value, tafel: prognoseTafel(L, { ...dazu, guete: x.value }) });
          warten(() => { if (meine === lauf) { const W = geschlosseneWochen(L, T); setze({ bilanz: W.length ? bilanz(L, W.slice(0, 8), T) : { wochen: [] } }); } }); };
        warten(schritt);
      } catch (e) { console.error(e); setze({ zustand: "fehler", grund: "Die Vorschau konnte nicht gerechnet werden.", tafel: null }); }
    });
  }
  return {
    stand: () => S, neu, abonnieren: (f) => { hoerer.add(f); return () => hoerer.delete(f); },
    /** La ville donne sa lecture ; une prévision déjà montrée n'est pas remplacée, elle est dite ancienne. */
    app(a) { app = a; const l = a && a._q ? a._q.leitstand || null : null; if (S.zustand === "da" && l && l !== q && !S.veraltet) setze({ veraltet: true }); else if (S.zustand === "ungelesen" && l && l !== q) neu(); },
    oeffnen(a) { if (a) app = a; if (S.zustand === "leer" || S.zustand === "verweigert" || S.zustand === "fehler" || S.zustand === "ungelesen" || S.veraltet) neu(); },
    /** AU-1.6 : le journal des décisions, lu seulement quand la personne ouvre cette vue. undefined = pas encore lu, null = nicht gelesen. */
    async versprechen() {
      if (liest || !fakten || S.versprechen !== undefined) return; liest = true; const L = fakten; let v = null;
      try { v = versprechenAus(await journal(), L, Math.floor(uhr() / 60000)); } catch (e) { console.error(e); }
      liest = false; if (L === fakten) setze({ versprechen: v });
    },
    /** La maison : « kommt » (la prévision) ou « war » (prévu contre arrivé), la semaine rejouée et le classement. */
    rueck(teil) { setze(teil); },
    waehlen(horizont) { if (horizont !== S.horizont) setze({ horizont }); },
  };
}
export const PROGNOSE = prognoseSpeicher();
