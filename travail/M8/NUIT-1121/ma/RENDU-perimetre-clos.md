M8.ma (relève 2), 02:58Z. PÉRIMÈTRE CLOS — les six points de la mission sont lus ; aucun module ne reste « pas encore lu ». Tableau : travail/M8/NUIT-1121/ma/CIRCUITS.md. Arbre de travail propre, tout est poussé.
LOTS DE LA RELÈVE 2 (base 3858760959, aucun rebase) :
1. m8/nuit-wochenplan-knopf-1121 @4fdce1a049 — clé ma:wochenplan_knopf_ehrlich_1121 (n°60, condition de M6 faite) : « ✓✓ Wochenplan bestätigen » armé pour un clic sans effet (unsicher en mode update).
2. m8/nuit-ln-upload-ehrlich-1121 @f1f589cd4e — SEUL (App.jsx l.1988), sans clé : « LN hochgeladen — Danke! » attend le verdict de l'écriture.
ÉCARTÉ : les deux pistes de la relève 1 (toast du refus ; attente de la cloche dans kannNicht) — raisons dans le RENDU du lot 1.
CONSTATS NON CORRIGÉS (mineurs, à trancher) :
- planGesten.js l.116–142 : lnDigital et lnEntfernen écrivent state:ln sans lire le verdict (« LN entfernt » dit tout de suite). Même famille que le lot 2 ; le correctif devient possible une fois le lot 2 posé (setLnState rend son verdict). Non fait : un lot = un défaut.
- Plan.jsx l.609 : en Nur-Ansicht, le bouton « Chat » de la ligne Sakra change d'onglet (rien ne s'écrit) alors que les lignes d'équipe sont muettes.
- TeamFil.jsx senden : `busy` n'est pas un verrou synchrone ; le message est dédoublonné par la clé d'envoi, une pièce jointe pourrait partir deux fois au magasin. Non prouvé.
- Pastille Material : compte les positions « Noch bei mir », pas les Übergaben à confirmer (voulu le 09.11 ; à trancher par qui tient Material).
- planGesten.js l.37 : un label sans tt() (allemand correct, autres langues non traduites).
- ma/MaPlan.jsx l.356–788 : repli non monté (MQ2.plan = true), code mort.
- « Tausch an mich » (team_tausch) : dormant et déjà documenté (tauschAntragRoute.js).
GARDE-FOU : un refus cette nuit (classifieur, sur `git checkout -- .` + `git clean` en fin de chaîne), signalé dans le RENDU du lot 1, non contourné : les chaînes ont été jouées dans des arbres de travail à part (scratchpad), rien n'a été effacé. Aucune lecture SQL tentée, aucune écriture en base, aucun deploy, aucune PR.
NON JOUÉ : suite entière (M6), sondes navigateur. Je m'arrête ici.
