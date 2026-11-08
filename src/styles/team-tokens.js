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
  /* Avatare (Hintergrund) und Namen, Palette Team (AVC / NAMEC) */
  --tm-av-0:${C.teamAv0};
  --tm-av-1:${C.teamAv1};
  --tm-av-2:${C.teamAv2};
  --tm-av-3:${C.teamAv3};
  --tm-av-4:${C.teamAv4};
  --tm-av-5:${C.teamAv5};
  --tm-av-6:${C.teamAv6};
  --tm-av-7:${C.teamAv7};
  --tm-av-8:${C.teamAv8};
  --tm-av-9:${C.teamAv9};
  --tm-av-10:${C.teamAv10};
  --tm-av-11:${C.teamAv11};
  --tm-name-0:${C.teamName0};
  --tm-name-1:${C.teamName1};
  --tm-name-2:${C.teamName2};
  --tm-name-3:${C.teamName3};
  --tm-name-4:${C.teamName4};
  --tm-name-5:${C.teamName5};
  --tm-name-6:${C.teamName6};
  --tm-name-7:${C.teamName7};
  --tm-name-8:${C.teamName8};
  --tm-name-9:${C.teamName9};
  --tm-name-10:${C.teamName10};
  --tm-name-11:${C.teamName11};
  /* Chat-Hintergrund, Palette Team (WALLS) */
  --tm-wall-0:${C.teamWall0};
  --tm-wall-1:${C.teamWall1};
  --tm-wall-2:${C.teamWall2};
  --tm-wall-3:${C.teamWall3};
  --tm-wall-4:${C.teamWall4};
  --tm-wall-5:${C.teamWall5};
}
`;
