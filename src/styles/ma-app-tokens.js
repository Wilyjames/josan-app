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
  /* Nachtblau-Schale (fest, kippt nicht mit dem Thema) : --mx-nacht, --ma-nacht et --mx-nacht3 sont ceux de l'image,
     posés UNE fois plus bas (« TOUT CORRIGER ») ; --mx-gold-tief l'est par thème (clair / sombre).
     Digue wortlaut-444 (A 14:28Z) : une valeur que la maison déclare déjà une fois (--rfp-*, refonte/index.js, sur :root,
     jamais redéfinie) se lit par var(), elle n'est pas écrite une seconde fois. */
  --mx-auf-nacht:var(--rfp-ffffff);
  /* Gold */
  --ma-gold-hell:var(--rfp-d4bc85);
  --ma-gold-blass:var(--rfp-f8efd8);
  /* Neutrale */
  --mx-blass:${C.slate2};
  --mx-hover:color-mix(in srgb,var(--grund) 60%,var(--flaeche));
  --mx-linie-stark:color-mix(in srgb,var(--linie),var(--tinte) 12%);
  /* Status, die der Maison fehlen */
  --mx-info-fl:color-mix(in srgb,var(--st-info) 12%,var(--flaeche));
  --mx-live:color-mix(in oklab,var(--st-ok),white 48%);
  /* Form */
  --mx-r:18px;
  /* Cible minimale d'un geste (A, M20 : 44 px partout, souris comme doigt). */
  --mx-ziel:44px;
  /* Centre de la lueur du héros (image : 54 px du bord droit, 26 px du haut), en pas de la maison. */
  --mx-halo-x:calc(var(--sp-7) + var(--sp-1) * 1.5);
  --mx-halo-y:calc(var(--sp-5) + var(--sp-1) / 2);
}
/* ---------- TOUT CORRIGER (Wilfrid 08.11 ~06:07Z, consigne A) : les couleurs de l'IMAGE ----------
   ma-app-tokens.json « farben » donne, pour chaque couleur du prototype, le jeton de la maison qui la porte ; la
   maison les rendait PROCHES (C.shell pour le Nachtblau de l'image, C.paper pour son fond…), assez loin pour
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
  /* FIX-TEAM 09.11 (A 01:32Z, passe sombre) : #E68B00 donnait 2,61:1 à l'icône blanche (< 3:1, clair ET sombre) ;
     l'or-brun de la maquette team-app.html#ma (#B7832F, mesuré) donne 3,33:1. */
  --mx-team-bau:#B7832F;
  --mx-team-alle:#208FDE;
  --mx-team-unterweisung:#6B90A3;
  --mx-team-sakra:#7B5CD1;
  --mx-team-neu:#2FD164;
  --mx-team-zahl:#1FD66A;
  --mx-team-aktion-a:#19BA88;
  --mx-team-aktion-b:#099274;
  /* Les DEUX dégradés de team.png (A 14:38Z / 14:55Z), déclarés UNE fois : le bloc du haut (135°, held-a → held-b) et
     « Einreichen » (180°, aktion-a → aktion-b). Calculés ici, sur .maapp, avec les valeurs du thème (le sombre redéfinit
     a/b sur le même élément). Aucun autre dégradé dans la coque (banc coque-ohne-verlauf). */
  --mx-grad-team-held:linear-gradient(135deg,var(--mx-team-held-a),var(--mx-team-held-b));
  --mx-grad-team-aktion:linear-gradient(180deg,var(--mx-team-aktion-a),var(--mx-team-aktion-b));
  /* MA-13 · 09.11.2026 — LES DÉGRADÉS MULTICOLORES DE TEAM MA (Wilfrid, mot pour mot : « quand on ouvre la
     messagerie ça doit être multicolore… on doit être inondé de couleur… mets bcp de dégradé », puis
     « le dégradé doit être plus ou moins transparent », « ça doit être presque transparent », puis
     « c'est trop rigide tes gradients, je t'ai dit que ça doit être des gradients multicolores dégradés »).
     Chacun est UNE fonction de dégradé à PLUSIEURS teintes qui se fondent — pas une couleur qui s'éteint.
     Ils lisent --c et --c2, les deux teintes du fil (maTeamB1/fadenFarbe.js : roue froide, sarcelle,
     turquoise, bleu, indigo, émeraude, violet ; ni rouge ni orange, « c'est à côté du vert très brutal »),
     substituées sur l'élément qui les porte : un seul jeton habille donc tous les fils, chacun dans SA
     couleur. Déclarés ici, UNE fois chacun, et lus par leurs seuls usages nommés (banc coque-ohne-verlauf) :
     la coque src/styles/ma-app.js, elle, n'écrit toujours aucun dégradé. */
  --mx-mix-team-faden:color-mix(in srgb,var(--mx-gold) 4%,var(--grund));
  --mx-mix-team-kopf:color-mix(in srgb,var(--c,var(--mx-gold)) 5%,var(--flaeche));
  --mx-mix-team-zeile:transparent;
  --mx-grad-team-bulle:linear-gradient(152deg,color-mix(in srgb,var(--mx-team-sakra) 26%,var(--mx-nacht3)) 0%,color-mix(in srgb,var(--mx-nacht3) 50%,var(--mx-nacht)) 48%,var(--mx-nacht) 100%);
  --mx-mix-team-voll:var(--grund);
  --mx-team-pille-aktiv:#D7FED1;
  /* Team en clair (A 10:03Z, C.rel-k4 c8ka, team.png) : page et panneau blancs, pilule inactive grise, « Einschalten » bleu vif,
     pastille rouge vive, heure non lue. Lus par la coque sous .mx-team, en clair seulement. */
  --mx-team-seite:var(--rfp-ffffff);
  --mx-team-pille:${C.teamPilleInaktiv};
  --mx-team-push:${C.teamPush};
  --mx-team-rot:${C.teamRot};
  --mx-team-zeit:${C.teamZeit};
  /* Bureau : largeur de la colonne liste de Team (dk-team.png : 450 px d'image à l'échelle 1285/1374 = 421 px CSS, A 10:25Z).
     FIX-TEAM 09.11 · ORDRE DE WILFRID (A 00:31Z, point 6) : « liste plus large » — 421 reste le plancher, 34 % de la fenêtre
     au-delà (490 à 1440), 500 au plus ; écart voulu à dk-team.png. */
  --mx-team-liste-b:clamp(421px,34vw,500px);
  /* Taille d'icône moyenne (A 11:12Z, ma-v22-k5 : .brk-ic / .mtk-ic de B, 18 px sur l'image) ; la palette n'a pas de
     taille d'icône 18 → jeton de rôle ; clair = sombre (défini ici seulement). */
  --mx-ic-m:18px;
  /* Petite icône (FIX-HEUTE ③, n°41) : le chevron des tuiles « Meine Woche » de Tank, 13 px sur tank.png ; clair = sombre. */
  --mx-ic-xs:13px;
  /* Avatars de Heute (A 10:45Z) : Neu in Team et Kontakte. */
  --mx-avatar-neu:${C.avatarNeu};
  --mx-avatar-see:${C.avatarSee};
  /* Avatars d'Abteilung (A 10:25Z) : fond et lettre, clair ; repris par B1. */
  --mx-team-abt-kr-hell:${C.teamAbtKrBg};
  --mx-team-abt-kr-bg:var(--mx-team-abt-kr-hell);
  --mx-team-abt-kr-fg:${C.teamAbtKrFg};
  --mx-team-abt-qu-hell:${C.teamAbtQuBg};
  --mx-team-abt-qu-bg:var(--mx-team-abt-qu-hell);
  --mx-team-abt-qu-fg:${C.teamAbtQuFg};
  --mx-team-abt-ei-hell:${C.teamAbtEiBg};
  --mx-team-abt-ei-bg:var(--mx-team-abt-ei-hell);
  --mx-team-abt-ei-fg:${C.teamAbtEiFg};
  --mx-team-abt-ma-hell:${C.teamAbtMaBg};
  --mx-team-abt-ma-bg:var(--mx-team-abt-ma-hell);
  --mx-team-abt-ma-fg:${C.teamAbtMaFg};
  --mx-team-abt-ve-hell:${C.teamAbtVeBg};
  --mx-team-abt-ve-bg:var(--mx-team-abt-ve-hell);
  --mx-team-abt-ve-fg:${C.teamAbtVeFg};
}
/* Clair seulement : en sombre, la maison garde ses jetons sémantiques (le prototype est « bewusst nur hell »). */
html:not([data-theme="dark"]) .maapp{
  --grund:#FAF8F4;
  --tinte:#1A2738;
  --tx-muted:#5F656F;
  --mx-blass:#5F656F; /* A 08.11 : même valeur que --tx-muted de ce bloc, en littéral (charte4b : un jeton de texte ne peint que du texte, et --mx-blass peint aussi un fond, team-b1.css:75) — C ehs4 (A 16:12Z) : « frei » (Woche, Plan) et les autres textes pâles à 2,48:1 sur --grund → 5,6:1 */
  --linie:#EAE5DB;
  --linie-weich:#F1ECE2;
  --akzent:#B0893C;
  --mx-gold:var(--akzent);
  --mx-gold-tief:#8A6F31; /* A 14:22Z (css2 46qc) : blanc des pastilles .mx-bdg.g 4,45 → 4,77:1 */
  --akzent-weich:#F4EBD6;
  --ma-gold-blass:var(--akzent-weich);
  --st-ok:#376E44;
  --st-ok-fl:#EAF2EB;
  --st-gefahr:#A2332F;
  --st-gefahr-fl:#F7E9E7;
  --st-warn:#8A5119;
  --st-warn-fl:#F8EFE3;
  --st-info:#3C6598;
  background:var(--grund);
}
/* Sombre (A 09:46Z, C1 C.rel-css + B3 6ejq) : l'or tief (C.primDeep) restait celui du clair, 3,1 à 3,6:1 sur les fonds de nuit
   (« Zum Plan », codes de la bande semaine, « Im Profil ansehen », « 150 SA »). En sombre, il prend l'or clair (≈ 9:1). */
[data-theme="dark"] .maapp{
  --mx-gold-tief:var(--ma-gold-hell);
  /* Team en sombre (A 09:46Z, C.rel-css jbnn) : les aplats verts de l'image portent du texte BLANC (compteurs, « Anträge &
     Belege », héros). Clairs, ils tombaient à 1,9–3,7:1 ; en sombre, la même teinte, assombrie, tient ≥ 5:1 sous le blanc.
     held-a (9,2:1) et la pilule active (sous held-a, 8,3:1) tiennent déjà. */
  --mx-team-held-b:${C.teamHeldBNacht};
  --mx-team-zahl:${C.teamZahlNacht};
  --mx-team-neu:${C.teamNeuNacht};
  --mx-team-aktion-a:${C.teamAktionANacht};
  --mx-team-aktion-b:${C.teamAktionBNacht};
  --mx-avatar-neu:${C.avatarNeuNacht};
  --mx-avatar-see:${C.avatarSeeNacht};
  /* Avatars d'Abteilung en sombre : fond de nuit teinté, lettre claire (≥ 9,5:1). */
  --mx-team-abt-kr-bg:${C.teamAbtKrNacht};
  --mx-team-abt-kr-fg:var(--mx-team-abt-kr-hell);
  --mx-team-abt-qu-bg:${C.teamAbtQuNacht};
  --mx-team-abt-qu-fg:var(--mx-team-abt-qu-hell);
  --mx-team-abt-ei-bg:${C.teamAbtEiNacht};
  --mx-team-abt-ei-fg:var(--mx-team-abt-ei-hell);
  --mx-team-abt-ma-bg:${C.teamAbtMaNacht};
  --mx-team-abt-ma-fg:var(--mx-team-abt-ma-hell);
  --mx-team-abt-ve-bg:${C.teamAbtVeNacht};
  --mx-team-abt-ve-fg:var(--mx-team-abt-ve-hell);
}
`;
