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

import { karteFehlt } from "../../lib/karteGelesen.js";

export const WAECHTER_NACHLAUF_MS = 15 * 60_000;
// R3.3 · Perf P2 (27.10.2026) — PAS DE TEMPÊTE SUR UNE PANNE QUI DURE.
// Rundgang de lecture 3.2.1 (production, écritures bloquées) : 399
// `glocke_senden` en 16 sessions — chaque relecture des sources rejouait le
// tour échoué. Le premier rejeu reste IMMÉDIAT (S137-3) ; à partir du
// deuxième échec de suite, le tour suivant attend 30 s, puis le double, au
// plus `nachlaufMs` — et il part SEUL à la fin de l'attente, avec la demande
// la plus récente : rien ne s'endort, rien ne bat.
export const WAECHTER_PAUSE_MS = 30_000;

/** Refus de droit (RLS, porte, banc) : rien que le même tour, rejoué, ne changerait. */
export function istVerweigerung(e) {
  const t = String((e && (e.code || "")) + " " + ((e && e.message) || e || ""));
  return /42501|\b403\b|permission denied|Keine Berechtigung|bank: blockiert|nicht berechtigt/i.test(t);
}

/** Une porte par sentinelle (`useRef(waechterTor())`). `lauf(signatur, fn)`
 *  rend une promesse : `true` si `fn` a tourné, `false` si le tour a été
 *  sauté (identique), remplacé par une demande plus récente, ou demandé sans
 *  la carte des interrupteurs. Le refus de
 *  `fn` remonte tel quel à l'appelant de CE tour. */
export function waechterTor({ nachlaufMs = WAECHTER_NACHLAUF_MS, jetztMs = () => Date.now(), pauseMs = WAECHTER_PAUSE_MS } = {}) {
  let erledigt = null;          // signature du dernier tour RÉUSSI
  let erledigtAm = -Infinity;
  let laeuft = false;
  let wartend = null;           // { signatur, fn, ok, nein } — la plus récente seulement
  let fehlschlaege = 0;         // échecs de suite
  let pauseBis = -Infinity;     // pas de tour avant (à partir du 2e échec)
  let wecker = null;

  const frisch = (s) => s === erledigt && jetztMs() - erledigtAm < nachlaufMs;

  const weiter = () => {
    const w = wartend; wartend = null;
    if (!w) return;
    if (frisch(w.signatur)) { w.ok(false); return; }
    if (jetztMs() < pauseBis) { wartend = w; wecken(); return; }
    starte(w.signatur, w.fn, w.ok, w.nein);
  };
  const wecken = () => {
    if (wecker) return;
    wecker = setTimeout(() => { wecker = null; if (!laeuft) weiter(); }, Math.max(0, pauseBis - jetztMs()));
  };

  const starte = (signatur, fn, ok, nein) => {
    laeuft = true;
    Promise.resolve()
      .then(fn)
      .then(() => { erledigt = signatur; erledigtAm = jetztMs(); fehlschlaege = 0; pauseBis = -Infinity; ok(true); },
        (e) => {
          // R3.4 (28.10.2026, ECRAN-TEST (4)) : un REFUS de droit (42501, 403, porte) n'est
          // pas une panne — le rejouer, c'est réécrire sans geste dans la vue qui se trouve
          // ouverte (8 → 4 → 3 → 1 glocke_senden mesurés). Le tour compte comme fait pour CETTE
          // signature ; un soll changé ou le Nachlauf repartent comme avant.
          if (istVerweigerung(e)) { erledigt = signatur; erledigtAm = jetztMs(); fehlschlaege = 0; pauseBis = -Infinity; nein(e); return; }
          if (erledigt === signatur) erledigt = null;
          fehlschlaege += 1;
          if (fehlschlaege >= 2) pauseBis = jetztMs() + Math.min(nachlaufMs, pauseMs * 2 ** (fehlschlaege - 2));
          nein(e);
        })
      .finally(() => { laeuft = false; weiter(); });
  };

  return {
    lauf(signatur, fn) {
      const s = String(signatur);
      // 23.12.2026 : app_config pas encore lu = le soll de l'appelant est calculé avec des clés fausses. Ce tour ne part pas, ne compte pas et n'est
      // PAS gardé pour plus tard : l'appelant recalcule quand la carte est là (lib/karteGelesen.js : NurMitKarte, useKarteGelesen).
      if (karteFehlt()) return Promise.resolve(false);
      return new Promise((ok, nein) => {
        if (!laeuft && jetztMs() < pauseBis && !frisch(s)) {
          if (wartend) wartend.ok(false);
          wartend = { signatur: s, fn, ok, nein };
          wecken();
          return;
        }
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
    /** Banc : la pause en cours (ms restantes, 0 si aucune). */
    pauseRest() { return Math.max(0, pauseBis - jetztMs()); },
  };
}

/** Signature stable d'un soll : JSON des valeurs telles que l'appelant les
 *  passe (ids, textes, priorités). Une valeur illisible rend une signature
 *  unique — le tour part, comme avant. */
export function sollSignatur(...teile) {
  try { return JSON.stringify(teile); }
  catch { return "?" + Math.random(); }
}
