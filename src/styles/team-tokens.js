// ============================================================
//  Team · Jetons (Modul Kommunikation → Team)
//  Quelle : Team-Ansicht der Maquette « Josan Kommunikation ».
//
//  Vorgesehener Ort : src/styles/team-tokens.js (neu, eigene Datei).
//  Eingebunden wie MA_START_CSS in src/styles/qualitaet.js :
//    import { TEAM_TOKENS_CSS } from "./team-tokens.js";
//    import { TEAM_CSS } from "./team.js";   // team-komponenten.css als Template-String
//
//  Regeln der Maison (docs/DESIGN-PREMIUM.md), hier eingehalten :
//   · KEIN neuer Hex-Wert : alles kommt aus C (tokens.js) ;
//   · alles hängt an .teamapp, keine globalen Selektoren.
//
//  Was es in der Maison schon gibt, wird NICHT neu erklärt, nur zitiert :
//   --grund --flaeche --flaeche-tief --linie --linie-stark --tinte --tx-body
//   --tx-muted --akzent --akzent-weich --akzent-tx --fokus --auf-akzent
//   --st-ok(-fl) --st-gefahr(-fl) --st-warn --st-info(-fl) --lila(-fl)
//   --nacht-dunst --nacht-creme --jf --fs-* --fw-text --fw-stark
// ============================================================
import { C } from "./tokens.js";

export const TEAM_TOKENS_CSS = `
.teamapp{
  /* Nachtblau (fest, kippt nicht mit dem Thema) : Team-Tinte, aktive Rubrik */
  --tm-nacht:${C.shell};
  --tm-nacht2:${C.shell2};
  --tm-nacht3:${C.shell3};
  --tm-tinte2:${C.ink2};
  --tm-auf-nacht:${C.card};          /* Text und Häkchen auf Nachtblau / Gold */
  /* Gold */
  --tm-gold-hell:${C.primSoft};
  --tm-gold-mitte:${C.wmHeute};  /* Badge, Zähler, Team-« Grün » */
  /* Neutrale */
  --tm-blass:${C.slate2};
  --tm-wm-linie:${C.wmLinie};
  --tm-wm-we:${C.wmWe};
  --tm-sand:${C.sky};
  --tm-sand-fl:${C.skyPale};
  /* Bordeaux (dringend, kritisch) */
  --tm-bordeaux:${C.bordeaux};
  --tm-bordeaux-fl:${C.bordeauxPale};
}
`;
