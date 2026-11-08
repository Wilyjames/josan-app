// ============================================================
//  Mitarbeiter-App · Jetons der Palette (aus dem freigegebenen Prototyp
//  « Mitarbeiter-App », Palette « Atelier »).
//
//  Vorgesehener Ort : src/styles/ma-app-tokens.js (neu, eigene Datei).
//  Eingebunden wie MA_START_CSS in src/styles/qualitaet.js :
//    import { MA_APP_TOKENS_CSS, MA_APP_CSS } from "./ma-app.js";
//
//  Regeln der Maison (docs/DESIGN-PREMIUM.md), hier eingehalten :
//   · keine Farbe in einer Regel — alle kommen aus C (tokens.js) oder aus
//     bestehenden Jetons der Maison ; KEIN neuer Hex-Wert in dieser Datei ;
//   · alles hängt an .maapp, keine globalen Selektoren ;
//   · kein neuer Verlauf, kein !important, keine Graisse 700/900.
//
//  Was es in der Maison schon gibt, wird NICHT neu erklärt, nur zitiert :
//   --tinte --tx-body --tx-muted --akzent --akzent-weich --grund --flaeche
//   --linie --linie-weich --st-ok(-fl) --st-gefahr(-fl) --st-warn(-fl)
//   --st-info --lila(-fl) --jf --sh-1 --sh-2 --fw-text --fw-stark
//   --auf-akzent --nacht-dunst --nacht-elfenbein --voile-fin
// ============================================================
import { C } from "./tokens.js";

export const MA_APP_TOKENS_CSS = `
.maapp{
  /* Nachtblau-Schale (fest, kippt nicht mit dem Thema) */
  --mx-nacht:${C.shell};
  --ma-nacht:${C.shell2};
  --mx-nacht3:${C.shell3};
  --mx-auf-nacht:${C.card};
  /* Gold */
  --mx-gold-tief:${C.primDeep};
  --ma-gold-hell:${C.primSoft};
  --ma-gold-blass:${C.primPale};
  /* Neutrale */
  --mx-blass:${C.slate2};
  --mx-hover:color-mix(in srgb,var(--grund) 60%,var(--flaeche));
  --mx-linie-stark:color-mix(in srgb,var(--linie),var(--tinte) 12%);
  /* Status, die der Maison fehlen */
  --mx-info-fl:color-mix(in srgb,var(--st-info) 12%,var(--flaeche));
  --mx-live:color-mix(in oklab,var(--st-ok),white 48%);
  --mx-rot-nacht:${C.nachtRotText};
  /* Form */
  --mx-r:18px;
}
`;
