// ============================================================
//  26.10.2026 · PERF WP3 — LA PORTE DES SENTINELLES.
//
//  MESURÉ (staging, Admin en Disposition, 240 s SANS UN GESTE) : 54
//  `glocke_senden` et autant de relectures de `state:notifv2` (~115 kB) au
//  repos. Les Wächter (Fuhrpark, Kraftstoff, Abwesenheit, Unterkunft…)
//  relançaient `sendeAlle` + `raeumeAuf` à CHAQUE nouvelle référence de leurs
//  sources — un relevé du temps réel, le filet des deux minutes, un `setData`
//  du plan — alors que ce qu'ils avaient à dire n'avait pas bougé d'un mot.
//  En mode tables, `sendeAlle` part au serveur même pour une réémission
//  identique, puis invalide toute la cloche : chaque tour en entraînait
//  d'autres.
//
//  LA RÈGLE. Un tour ne part que si son SOLL (ce que la règle émettrait et
//  garderait MAINTENANT, mis en signature par l'appelant) diffère du dernier
//  tour RÉUSSI. Un seul tour à la fois par sentinelle : une demande qui arrive
//  pendant un tour attend la fin et ne garde que la plus récente. Un tour
//  ÉCHOUÉ n'endort rien (BUGS-947 S137-3 / S174-6) : sa signature n'est pas
//  retenue, le tour suivant rejoue. Et une signature identique repart quand
//  même après `nachlaufMs` : la sentinelle se ressaisit de temps en temps
//  (une cloche retirée ailleurs, un autre onglet), sans battre au repos.
// ============================================================

export const WAECHTER_NACHLAUF_MS = 15 * 60_000;

/** Une porte par sentinelle (`useRef(waechterTor())`). `lauf(signatur, fn)`
 *  rend une promesse : `true` si `fn` a tourné, `false` si le tour a été
 *  sauté (identique) ou remplacé par une demande plus récente. Le refus de
 *  `fn` remonte tel quel à l'appelant de CE tour. */
export function waechterTor({ nachlaufMs = WAECHTER_NACHLAUF_MS, jetztMs = () => Date.now() } = {}) {
  let erledigt = null;          // signature du dernier tour RÉUSSI
  let erledigtAm = -Infinity;
  let laeuft = false;
  let wartend = null;           // { signatur, fn, ok, nein } — la plus récente seulement

  const frisch = (s) => s === erledigt && jetztMs() - erledigtAm < nachlaufMs;

  const starte = (signatur, fn, ok, nein) => {
    laeuft = true;
    Promise.resolve()
      .then(fn)
      .then(() => { erledigt = signatur; erledigtAm = jetztMs(); ok(true); },
        (e) => { if (erledigt === signatur) erledigt = null; nein(e); })
      .finally(() => {
        laeuft = false;
        const w = wartend; wartend = null;
        if (!w) return;
        if (frisch(w.signatur)) { w.ok(false); return; }
        starte(w.signatur, w.fn, w.ok, w.nein);
      });
  };

  return {
    lauf(signatur, fn) {
      const s = String(signatur);
      return new Promise((ok, nein) => {
        if (laeuft) {
          if (wartend) wartend.ok(false);     // remplacée : la plus récente parle
          wartend = { signatur: s, fn, ok, nein };
          return;
        }
        if (frisch(s)) { ok(false); return; }
        starte(s, fn, ok, nein);
      });
    },
    /** Oublie le dernier tour réussi : le prochain repart quoi qu'il dise. */
    vergessen() { erledigt = null; erledigtAm = -Infinity; },
  };
}

/** Signature stable d'un soll : JSON des valeurs telles que l'appelant les
 *  passe (ids, textes, priorités). Une valeur illisible rend une signature
 *  unique — le tour part, comme avant. */
export function sollSignatur(...teile) {
  try { return JSON.stringify(teile); }
  catch { return "?" + Math.random(); }
}
