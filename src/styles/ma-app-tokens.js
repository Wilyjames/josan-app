// ============================================================
//  Mitarbeiter-App · Jetons der Palette (aus dem freigegebenen Prototyp
//  « Mitarbeiter-App », Palette « Atelier »).
//
//  Vorgesehener Ort : src/styles/ma-app-tokens.js (neu, eigene Datei).
//  Eingebunden wie MA_START_CSS in src/styles/qualitaet.js :
//    import { MA_APP_TOKENS_CSS } from "./ma-app-tokens.js";
//
//  Regeln der Maison (docs/DESIGN-PREMIUM.md), hier eingehalten :
//   · keine Farbe in einer Regel — alle kommen aus C (tokens.js) oder aus
//     bestehenden Jetons der Maison — SAUF le bloc « couleurs de l'IMAGE » en fin de fichier (ordre « tout corriger ») ;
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
  /* Cible minimale d'un geste (A, M20 : 44 px partout, souris comme doigt). */
  --mx-ziel:44px;
}
/* ---------- TOUT CORRIGER (Wilfrid 08.11 ~06:07Z, consigne A) : les couleurs de l'IMAGE ----------
   ma-app-tokens.json « farben » donne, pour chaque couleur du prototype, le jeton de la maison qui la porte ; la
   maison les rendait PROCHES (C.shell #1B2537 pour #0C1826, C.paper #F6F4EE pour #FAF8F4…), assez loin pour
   compter à chaque pixel. Ces valeurs sont celles du prototype, telles que la table les nomme, sous .maapp seulement.
   Nachtblau : fixe, dans les deux thèmes (la coque ne bascule pas). */
.maapp{
  --mx-nacht:#0C1826;
  --ma-nacht:#13233A;
  --mx-nacht3:#1B324E;
  --mx-rot-nacht:#FF9B8F;
  --mx-live-nacht:#6BCB84;
  /* Team (ecrans/team.png, couleur la plus fréquente de chaque aplat ; RESTE de B1-r4, lignes 1–5) : posés ici une
     fois, B1 les reprend dans maTeamB1. Héros : dégradé vert (coin haut-gauche → bas-droite) ; catégories d'avatar ;
     vert des non-lus et des compteurs de pilules ; action « Anträge & Belege » ; pilule active. */
  --mx-team-held-a:#045244;
  --mx-team-held-b:#0B9675;
  --mx-team-bau:#E68B00;
  --mx-team-alle:#208FDE;
  --mx-team-unterweisung:#6B90A3;
  --mx-team-sakra:#7B5CD1;
  --mx-team-neu:#2FD164;
  --mx-team-zahl:#1FD66A;
  --mx-team-aktion-a:#19BA88;
  --mx-team-aktion-b:#099274;
  --mx-team-pille-aktiv:#D7FED1;
  /* Team en clair (A 10:03Z, C.rel-k4 c8ka, team.png) : page et panneau blancs, pilule inactive grise, « Einschalten » bleu vif,
     pastille rouge vive, heure non lue. Lus par la coque sous .mx-team, en clair seulement. */
  --mx-team-seite:${C.card};
  --mx-team-pille:${C.teamPilleInaktiv};
  --mx-team-push:${C.teamPush};
  --mx-team-rot:${C.teamRot};
  --mx-team-zeit:${C.teamZeit};
  /* Bureau : largeur de la colonne liste de Team (dk-team.png : 450 px d'image à l'échelle 1285/1374 = 421 px CSS, A 10:25Z). */
  --mx-team-liste-b:421px;
  /* Taille d'icône moyenne (A 11:12Z, ma-v22-k5 : .brk-ic / .mtk-ic de B, 18 px sur l'image) ; la palette n'a pas de
     taille d'icône 18 → jeton de rôle ; clair = sombre (défini ici seulement). */
  --mx-ic-m:18px;
  /* Avatars de Heute (A 10:45Z) : Neu in Team et Kontakte. */
  --mx-avatar-neu:${C.avatarNeu};
  --mx-avatar-see:${C.avatarSee};
  /* Avatars d'Abteilung (A 10:25Z) : fond et lettre, clair ; repris par B1. */
  --mx-team-abt-kr-bg:${C.teamAbtKrBg};
  --mx-team-abt-kr-fg:${C.teamAbtKrFg};
  --mx-team-abt-qu-bg:${C.teamAbtQuBg};
  --mx-team-abt-qu-fg:${C.teamAbtQuFg};
  --mx-team-abt-ei-bg:${C.teamAbtEiBg};
  --mx-team-abt-ei-fg:${C.teamAbtEiFg};
  --mx-team-abt-ma-bg:${C.teamAbtMaBg};
  --mx-team-abt-ma-fg:${C.teamAbtMaFg};
  --mx-team-abt-ve-bg:${C.teamAbtVeBg};
  --mx-team-abt-ve-fg:${C.teamAbtVeFg};
}
/* Clair seulement : en sombre, la maison garde ses jetons sémantiques (le prototype est « bewusst nur hell »). */
html:not([data-theme="dark"]) .maapp{
  --grund:#FAF8F4;
  --tinte:#1A2738;
  --tx-muted:#5F656F;
  --linie:#EAE5DB;
  --linie-weich:#F1ECE2;
  --akzent:#B0893C;
  --mx-gold:#B0893C;
  --mx-gold-tief:#8A6F31; /* A 14:22Z (css2 46qc) : blanc des pastilles .mx-bdg.g 4,45 → 4,77:1 */
  --akzent-weich:#F4EBD6;
  --ma-gold-blass:#F4EBD6;
  --st-ok:#376E44;
  --st-ok-fl:#EAF2EB;
  --st-gefahr:#A2332F;
  --st-gefahr-fl:#F7E9E7;
  --st-warn:#8A5119;
  --st-warn-fl:#F8EFE3;
  --st-info:#3C6598;
  background:var(--grund);
}
/* Sombre (A 09:46Z, C1 C.rel-css + B3 6ejq) : l'or tief (#8A6A1F) restait celui du clair, 3,1 à 3,6:1 sur les fonds de nuit
   (« Zum Plan », codes de la bande semaine, « Im Profil ansehen », « 150 SA »). En sombre, il prend l'or clair (≈ 9:1). */
[data-theme="dark"] .maapp{
  --mx-gold-tief:var(--ma-gold-hell);
  /* Team en sombre (A 09:46Z, C.rel-css jbnn) : les aplats verts de l'image portent du texte BLANC (compteurs, « Anträge &
     Belege », héros). Clairs, ils tombaient à 1,9–3,7:1 ; en sombre, la même teinte, assombrie, tient ≥ 5:1 sous le blanc.
     held-a (#045244, 9,2:1) et la pilule active (#D7FED1 sous held-a, 8,3:1) tiennent déjà. */
  --mx-team-held-b:${C.teamHeldBNacht};
  --mx-team-zahl:${C.teamZahlNacht};
  --mx-team-neu:${C.teamNeuNacht};
  --mx-team-aktion-a:${C.teamAktionANacht};
  --mx-team-aktion-b:${C.teamAktionBNacht};
  --mx-avatar-neu:${C.avatarNeuNacht};
  --mx-avatar-see:${C.avatarSeeNacht};
  /* Avatars d'Abteilung en sombre : fond de nuit teinté, lettre claire (≥ 9,5:1). */
  --mx-team-abt-kr-bg:${C.teamAbtKrNacht};
  --mx-team-abt-kr-fg:${C.teamAbtKrBg};
  --mx-team-abt-qu-bg:${C.teamAbtQuNacht};
  --mx-team-abt-qu-fg:${C.teamAbtQuBg};
  --mx-team-abt-ei-bg:${C.teamAbtEiNacht};
  --mx-team-abt-ei-fg:${C.teamAbtEiBg};
  --mx-team-abt-ma-bg:${C.teamAbtMaNacht};
  --mx-team-abt-ma-fg:${C.teamAbtMaBg};
  --mx-team-abt-ve-bg:${C.teamAbtVeNacht};
  --mx-team-abt-ve-fg:${C.teamAbtVeBg};
}
`;
