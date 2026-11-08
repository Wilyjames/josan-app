// ============================================================
//  R35 · 28.10.2026 — C2 (Staging, Écran-Tester) : l'Einsatzleiter coche les
//  18 cases OK (A.1.1–B.4), recharge : toutes à aria-pressed=false.
//
//  Deux pertes muettes, deux règles :
//   ① L'écran AVALAIT le clic tant qu'une coche précédente était en vol
//     (`if (punktLaeuft.current) return;`). Sur un staging lent, 17 clics sur
//     18 partaient au néant, sans un mot. Désormais chaque clic ATTEND SON
//     TOUR : la file les joue l'un après l'autre, dans l'ordre des clics, et
//     l'échec de l'un n'arrête pas les suivants (chacun rend son propre refus).
//   ② Sans Akte, rien ne peut s'abzeichnen : la case n'est plus un bouton
//     actif qui promet, elle est désactivée et la phrase le dit
//     (`OK_OHNE_AKTE`), avec le bouton « Akte anlegen » juste au-dessus.
//  PUR.
// ============================================================

export const OK_OHNE_AKTE = "Erst Akte anlegen — dann abzeichnen";

/** Une file de gestes : `anstellen(fn)` joue `fn` après tous ceux d'avant et
 *  rend SA promesse (résultat ou refus de ce geste-là). `offen` compte ceux
 *  qui ne sont pas encore revenus. */
export function punktFolge() {
  let kette = Promise.resolve();
  let offen = 0;
  return {
    anstellen(fn) {
      offen++;
      const p = kette.then(() => fn()).finally(() => { offen--; });
      kette = p.catch(() => {});
      return p;
    },
    get offen() { return offen; },
  };
}
