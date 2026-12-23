// ============================================================
//  ma-v22-k4 k4-2 · PLAN P1 (07.11.2026) — l'ORDRE du Plan selon la maquette MA v22.
//
//  Maquette : en-tête semaine → bandeau de confirmation → liste par jour. La
//  prod (mise en page du 03.11) ouvrait sur « Deine Woche » + la carte « Heute ·
//  nächste Schicht », la liste venait après. Décision de B (maquette = l'ordre
//  le plus récent de Proprietaire) : RIEN ne disparaît, les blocs sont DÉPLACÉS —
//  « Deine Woche » (kopf + 7 jours), la carte nächste Schicht, Wecker et
//  Hinweise passent SOUS la liste. Feuille injectée par un module (lib/maPlanV22.js),
//  scopée `.maapp`, un seul interrupteur : retirer la ligne d'import de main.jsx
//  rend l'ordre du 03.11, sans autre changement.
//
//  Sous 1100 px seulement : au-delà, la grille deux colonnes de maPlanFein.js
//  (barre latérale sticky + liste) reste telle quelle.
//  `.mwk` passe en `display:contents` : sa section (carte « Deine Woche ») se
//  scinde en trois pièces ordonnables — la ligne d'action (devenue le bandeau),
//  l'en-tête et les sept jours (qui retrouvent leur cadre de carte).
// ============================================================
export const MA_PLAN_V22_CSS = `
@media (max-width:1099px){
 .maapp .macontent:has(>.ma-week){display:flex;flex-direction:column}
 .maapp .macontent>.ma-week,.maapp .macontent>.ma-week~*,.maapp .macontent>:has(~.ma-week){order:6;min-width:0}
 .maapp .macontent:has(>.ma-week)>.ma-week{order:0}
 .maapp .macontent:has(>.ma-week)>.mwk{display:contents}
 .maapp .macontent:has(>.ma-week)>.mwk>.mwk-aktion{order:1}
 .maapp .macontent:has(>.ma-week)>.mpl-haupt{order:2}
 .maapp .macontent:has(>.ma-week)>.mwk>.mwk-kopf{order:3}
 .maapp .macontent:has(>.ma-week)>.mwk>.mwk-tage{order:4}
 .maapp .macontent:has(>.ma-week)>.mpl-seite{order:5}

 /* En-tête : la navigation au centre, « N Einsätze · hh h » dessous. */
 .maapp .macontent>.ma-week{flex-direction:column;align-items:stretch;gap:var(--sp-1);margin-bottom:var(--sp-3)}
 .maapp .macontent>.ma-week>.wp{order:0;min-width:0}
 .maapp .macontent>.ma-week>.ma-hsum{order:1;text-align:center;font-weight:var(--fw-text)}

 /* Bandeau de confirmation : sombre quand il y a quelque chose à confirmer, vert doux quand tout est fait. */
 .maapp .macontent>.mwk>.mwk-aktion{margin:0 0 var(--sp-4);padding:var(--sp-4);border:0;border-radius:var(--r-l);
  background:color-mix(in srgb,var(--st-ok) 12%,var(--flaeche));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--st-ok) 28%,var(--linie-weich))}
 .maapp .macontent>.mwk>.mwk-aktion:has(.mwk-zeichen:is(.bestaetigen,.geaendert)){background:var(--navy);box-shadow:var(--sh-2)}
 .maapp .macontent>.mwk>.mwk-aktion:has(.mwk-zeichen:is(.bestaetigen,.geaendert)) .mwk-aktion-text b{color:var(--nacht-elfenbein)}
 .maapp .macontent>.mwk>.mwk-aktion:has(.mwk-zeichen:is(.bestaetigen,.geaendert)) .mwk-aktion-text small{color:var(--nacht-dunst);white-space:normal}
 .maapp .macontent>.mwk>.mwk-aktion .mwk-cta{flex:1 1 100%}
 .maapp .macontent>.mwk>.mwk-aktion .mwk-cta:not(.geaendert){background:var(--nacht-gold);color:var(--tinte)}

 /* « Deine Woche » rutscht unter die Liste und bleibt eine Karte. */
 .maapp .macontent>.mwk>.mwk-kopf{margin:0;padding:var(--sp-4) var(--sp-4) var(--sp-3);background:var(--flaeche);
  border:1px solid var(--linie-weich);border-bottom:0;border-radius:var(--r-l) var(--r-l) 0 0}
 .maapp .macontent>.mwk>.mwk-tage{margin:0 0 var(--sp-4);padding:0 var(--sp-3) var(--sp-4);background:var(--flaeche);
  border:1px solid var(--linie-weich);border-top:0;border-radius:0 0 var(--r-l) var(--r-l);box-shadow:var(--sh-1)}
 .maapp .macontent:has(>.ma-week)>.mpl-haupt{margin-bottom:var(--sp-4)}
}
`;
