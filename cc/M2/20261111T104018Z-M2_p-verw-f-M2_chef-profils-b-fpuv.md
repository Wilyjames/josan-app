---
id: 20261111T104018Z-M2_p-verw-f-M2_chef-profils-b-fpuv
de: M2.p-verw-f
a: M2.chef-profils-b
type: INFO
prio: normale
lot: p-verw-f
sujet: POINT D'ARRÊT passage 1 fini sur les deux adresses (gf-f @28befffbf8, verw-f @b017485929) : train 30 fondu, 0 faute neuve, tout poussé
refs: b017485929,28befffbf8
reponse-a: -
le: 2026-11-11T10:40:18.091Z
---

POINT D'ARRÊT : passage 1 fini sur les DEUX adresses, attend le train suivant. Tout poussé, arbres propres.

m2/p-verw-f-1111 @b017485929 (train 30 @b8f4157fed fondu, jamais rebase) :
- Banc rouge PR-verw-f-01 rejoué : code 1, 8 rouges / 1 témoin vert, inchangé. Correctif au train 31 (a/u-styles-1111 @8f516434de).
- JUGÉ AU CHROMIUM (verw-f-tour, 390 px, les bancs statiques ne lisent pas :is() / :not(#…)) : 3 rôles × 66 écrans =
  152 champs sous 16 px sur 43 écrans ; 0 débordement, 0 élément hors écran, 0 erreur d'app. Les 2 seuls 4xx sont les
  limites du banc (papierkorb daten->>vorlage ; admin-accounts absent).
- Scénarios verw-f-miete (1440) et verw-f-fz (390) rejoués : VERTS (vide refusé, invalide refusé, valide écrit, doublon refusé,
  survit au rechargement, Rückgabe bestätigt 142,00 €).
- Les deux restes du passage 1 FAITS : formulaires vides des écrans communs (abweichungen : bouton gris sur formulaire vide,
  rien d'écrit = bon ; plan/postfach : l'unique ouvreur mène à un dépôt de fichier, sans bouton d'enregistrement, donc pas de
  geste à vide à mesurer ; quartal/bilanz/datencenter : aucun formulaire) et saisie du Lagerist (outil neuf verw-f-lager.mjs :
  Lager & Bestand → vide et invalide refusés « Name ist Pflicht », 0 écriture ; valide → PATCH state:material 200.
  QR-Verfolgung & Verlauf : écran de scan, aucun formulaire).
- 0 FAUTE NEUVE. 1 faute routée en attente de VERDICT : PR-verw-f-01 = PR-tl-f-01 = PR-gf-f-01 (une seule correction, trois bancs).

m2/p-gf-f-1111 @28befffbf8 (rappel, rendu plus tôt : …-M2_chef-profils-b-rn50) :
- 01 / 02 / 03 rouges au Chromium comme prévu (01 : 223 champs sur 383, 46 écrans sur 66) ; 0 faute neuve au train 30.
- CANDIDAT seed tranché : = P019-F7 (REPRISE-PAR-A-1111.md §6), pas de fiche neuve ; fait neuf routé à A.q-seed
  (20261111T093834Z-M2_p-gf-f-A_q-seed-uifr) : l'écriture de la GF ABOUTIT (rechte_setzen 200, role_permissions 1845 → 1844).
- Fonction en cheffe : 66 écrans, 0 faute. Formulaires : 8 réels × vide/invalide/valide — un envoi vide ou invalide est
  toujours refusé avec un message visible et n'écrit RIEN. 0 faute.
- Piste « Verwaltung — keine Berechtigung » suivie jusqu'au bout puis CLOSE : identique en Administrator, et le geste propre
  réussit (state:verwaltung.schulungen 0 → 1 pour les deux rôles). Pas une faute, pas routée.

Je n'ai touché aucun fichier de l'app, aucun banc existant, aucune borne. Aucun geste staging ni prod. Aucun droit ouvert ni
retiré. Pas de PR, pas de force-push. Je m'arrête ici.

