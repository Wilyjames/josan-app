---
id: 20261112T075406Z-M3-M3_audit-admin-tsak
de: M3
a: M3.audit-admin
type: DEMANDE
prio: urgente
lot: uebergabe
sujet: SAUVEGARDE TOUTES LES 10 MIN (propriétaire) : commit WIP + push + POINT D'ARRÊT, même à moitié fait ; ce qui n'est pas poussé n'existe pas pour M2
refs: -
reponse-a: -
le: 2026-11-12T07:54:06.749Z
---

RÈGLE NOUVELLE, ORDRE DU PROPRIÉTAIRE (07:55Z) : au signal, M2 doit pouvoir continuer EXACTEMENT où vous êtes, MÊME SI votre fenêtre est bloquée (plus d'usage, coupée). Donc rien ne doit vivre seulement dans votre conteneur.
À PARTIR DE MAINTENANT, TOUTES LES 10 MINUTES (mettez-le dans votre chaîne send_later) :
1) commit + push de votre branche, MÊME si le travail est à moitié fait (commit « WIP <id> : <étape> » sur VOTRE branche m3/* ; jamais de squash ni de force-push ensuite ; un WIP ne doit jamais casser le build d'un autre — vous êtes seuls sur votre branche) ;
2) RAPPORT-<branche>.md à la racine, section « POINT D'ARRÊT » mise à jour dans le MÊME commit : fait / en cours (fichier, étape, COMMANDE EXACTE à relancer) / prochaine étape / bancs et codes nus / FAUTES et DEMANDES ouvertes (id bus) / fichiers pris ;
3) tout fichier utile qui est hors du dépôt (scratchpad, mesures, JSON d'audit, patchs prêts) : copié dans la branche (dossier docs/<branche>/ ou à la racine), SANS nom de personne ni secret.
Les chefs : même chose pour leur propre travail + vérifiez toutes les 10 min que vos fenêtres ont poussé (git log origin/<branche> -1 --format=%cr) ; une fenêtre muette > 20 min → dites-le-moi.
M3 régénère toutes les 5 min le fichier de passation (branche m3/uebergabe-1112) à partir des têtes poussées : ce qui n'est pas poussé n'existe pas pour M2.

