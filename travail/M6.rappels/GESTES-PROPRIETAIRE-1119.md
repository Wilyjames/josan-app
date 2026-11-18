# T44.13 — Les 21 gestes en attente : qui, quoi, comment, retour

Rédigé par M6.rappels, le 2026-11-18T23:48Z (heure prise par date -u).
Source de la liste : travail/M4/controle/BILAN-39-42.md, partie « GESTES EN ATTENTE (21) ». Le détail de chaque geste est dans les fichiers bilan/*.md et travail/M5/BILAN-P1-39-42.md.
État de la prod pris comme référence : code e27d61b295 (index-BolgA_75.js, servi à 23:47Z). Carte : travail/M4/pose/logs/LOTFA/prod-apres.json, 958 clés, md5 516c6ad99518 (le même md5 que la carte prod de 19:54Z).
Méthode : je lis la carte, le code de e27d61b295 et les décisions écrites sur le bus. Je n'ai fait aucune écriture en prod ni au staging. Il n'y a ici ni nom de personne, ni montant.

## En bref

- **10 gestes sont FAITS.** Leur clé est déjà allumée en prod. Il n'y a plus rien à faire.
- **2 gestes ne sont plus à faire comme gestes** (D10 et H9). C'est du travail d'équipe, pas du propriétaire. Un seul point à confirmer, en lecture seule.
- **9 gestes RESTENT pour le propriétaire ou un profil métier.** Ils sont listés plus bas dans la partie B. Cela fait 7 fiches, parce que P51 = P107 et L6 = P34.

## A. Déjà faits : la clé est allumée dans la carte prod 958

| n° | geste prévu | clé | valeur en prod |
|---|---|---|---|
| 41 P2 B1 | allumer l'écran Verlauf avec masque à la sortie | verlauf:austritt_satz_maske | an |
| 41 P2 D6 | heures sans plan, porte d'écriture | stunden_ohne_plan_write | ein |
| 41 P2 D7 | journal de clôture en ajout seul | lohn.abschluss_journal_nur_anfuegen | ein |
| 41 P3 P46 | ajout de trajet après la Schicht | zeit:schicht_fahrt_nachtrag | an |
| 41 P3 P66 | colonne des congés restants | abwesenheit:resturlaub_spalte | an |
| 41 P3 P68 | réclamation sur une déclaration tardive | zeit:nachmeldung_reklamation | an |
| 41 P3 P82 | parcours guidé de l'audit | audit:parcours_gefuehrt | ein |
| 41 P4 ST-12 | coût salarial par Baustelle côté serveur | statistik:lohnkosten_server | an |
| 41 P4 UK-09 | cloche du veilleur seulement avec le droit | waechter:glocke_nur_mit_recht | an |
| 41 P4 VW-18 | changement d'année des congés à 18 h | urlaub:jahreswechsel_18h | an |

Retour : rien à faire. Ces lignes peuvent passer à FAIT dans le SUIVI. La preuve est la carte 516c.

## B. Gestes qui restent pour le propriétaire ou pour un profil métier (dans l'app)

### B1. P1 P04 — Retirer le droit « lire le Brutto libéré » au rôle Qualitätsmanagement
- **Qui :** le propriétaire.
- **Quoi :** retirer le droit `lohn.freigabe_brutto_lesen` au rôle qualitaetsmanagement.
- **Comment :** Verwaltung › écran des droits › rôle Qualitätsmanagement › décocher le droit › enregistrer. Le code est en prod (migration 433000) et ne retire rien de lui-même.
- **Retour :** dire « fait » à M6, avec l'heure. M6 relit le droit en lecture seule.
- **Encore nécessaire ?** OUI. Je n'ai trouvé aucune trace écrite que c'est fait.

### B2. P1 P50 — Réaligner les paramètres de paie (E4)
- **Qui :** le profil Lohn ou la Verwaltung, dans l'app.
- **Quoi :** corriger les fiches signalées par le rapport du 14.11 (en lecture seule, comptes sans nom) :
  - E4-01 : salaire de base absent (19 personnes) ;
  - E4-06 : jours de congé restés au défaut (93) ;
  - E4-07 : maladie non payée par défaut (71) ;
  - E4-08 : contrat sans Zuschläge (1).
  E4-13 est une information. E4-04 est reporté à APRES-43.
- **Comment :** dans l'app, sur les écrans de la légende du rapport, fiche par fiche. Rien en SQL.
- **Retour :** dire à M6 « réalignement fait ». M6 relance le rapport E4 en lecture seule et compare les comptes.
- **Encore nécessaire ?** OUI. Les comptes datent du 14.11. Ils sont à recompter avant de commencer, parce que des fiches ont pu changer depuis.

### B3. P1 P52 — Revoir 129 pointages (semaine dupliquée d'octobre, R5-15)
- **Qui :** le Lohn-Manager, dans l'app.
- **Quoi :** revoir les 129 pointages de la semaine du 05.10 au 11.10 trouvés en double par la lecture du 14.11.
- **Comment :** dans l'app, pointage par pointage, sur l'écran des pointages de cette semaine.
- **Retour :** dire à M6 « revu ». M6 relance la lecture R5-15 (2 SELECT, en lecture seule) : le compte doit tomber à 0.
- **Encore nécessaire ?** OUI. Je n'ai trouvé aucune relecture après le 14.11.

### B4. P1 P51 = 42 P3 P107 — Marquer « P0 » les 2 Kästen de la KW47
- **Qui :** un profil Einsatzleitung, Geschäftsführung ou Admin, dans l'app.
- **Quoi :** marquer en P0 les Schichten des 2 Kästen de la KW47 nommés dans la décision du 14.11 (16:54Z). La clé `lohn:ohne_pause_schicht` est déjà « an » en prod.
- **Comment :** Plan › KW47 › ouvrir chaque Kasten › marquer P0 › enregistrer.
- **Retour :** dire « fait » à M6. M4 ou M6 relit en lecture seule.
- **Encore nécessaire ?** À DÉCIDER. La KW47 finit le 22.11. Après cette date, le geste n'a plus d'effet. Le propriétaire dit : on le fait cette semaine, ou on l'abandonne.

### B5. 40 P2 L6 = 40 P3 P34 — Redéployer la fonction Edge push-dispatch
- **Qui :** le propriétaire (accès Supabase).
- **Quoi :** redéployer la fonction `push-dispatch`. Le code de e27d61b295 encode déjà le lien du push (`url: "/?notif=" + encodeURIComponent(id)`, index.ts:91). Mais rien ne prouve que la version en ligne est celle-là.
- **Comment :** déployer la fonction push-dispatch depuis e27d61b295 (Supabase › Edge Functions, ou la commande de déploiement de fonction). Puis envoyer un push de test à un compte de test.
- **Retour :** l'heure du déploiement et la version affichée par Supabase. M6 vérifie qu'une cloche ouverte depuis le push ouvre le bon élément.
- **Encore nécessaire ?** OUI, tant qu'il n'y a pas de preuve de déploiement.

### B6. 41 P2 A15 — Variable de build VITE_RECHTE_RT_SITZUNG
- **Qui :** le propriétaire (réglages du build Cloudflare). Seulement après les preuves de la règle de 05:33Z.
- **Quoi :** mettre `VITE_RECHTE_RT_SITZUNG=an` dans les variables du build, puis redéployer.
- **Comment :** la variable n'est écrite nulle part dans le dépôt : wrangler.jsonc ne porte que ASSETS_OHNE_LUECKE. Elle se règle donc dans le tableau de bord du build. Le nom de la variable n'apparaît pas dans le bundle prod BolgA_75. Elle est donc très probablement AUS aujourd'hui.
- **Retour :** l'heure du redéploiement et le nouvel index. M6 mesure la vitesse et relit err24.
- **Encore nécessaire ?** À DÉCIDER. C'est un allumage, pas un oubli. Il suit la règle de 05:33Z : R9 à 390 et 1280 px, vitesse AN contre AUS, err24. Sans ces preuves, il ne se fait pas.

### B7. 42 P3 P105 — Contrôle visuel de l'app MA et signature de la planche 76
- **Qui :** le propriétaire.
- **Quoi :** regarder l'app MA (Heute, Team, Profil) à côté des maquettes signées, puis valider ou refuser la planche 76 (MaPlan).
- **Comment :** à la borne ou sur un téléphone, avec la liste travail/M4/controle/P105-LISTE-CONTROLE-MA-DESIGN.md. Aujourd'hui il y a la liste seule, sans aucune capture.
- **Retour :** « OUI » ou « NON + ce qui ne va pas », écrit à M6.
- **Encore nécessaire ?** OUI. Rien n'est prouvé à ce jour.

## C. Plus des gestes du propriétaire

### C1. 39 P2 D10 — Pose hors ordre des migrations anciennes
- **Qui :** M6 (couloir SQL), pas le propriétaire.
- **Constat :** 432920 est posée (lecture prod du 16.11, 09:55Z). schema_migrations en prod va jusqu'à 20261116140100.
- **Reste :** une lecture seule de schema_migrations pour 432970 à 433010, 433050, 433120 et 433130. Si tout est là, D10 passe à FAIT.

### C2. 42 P2 H9 — Mesure de vitesse MA (H9)
- **Qui :** M6.perf, pas le propriétaire.
- **Constat :** la clé de la mesure, `perf:ma_heute_wartet`, est « an » dans la carte prod 958. La mesure a donc été faite à l'allumage.
- **Reste :** rien. H9 passe à FAIT.

## D. Gestes du train 44 qui touchent la même liste (T44.3, T44.4, T44.5)

Ils ne font pas partie des 21. Ils sont « par l'écran » et M6 les porte. Ils restent tous à faire : aucune de ces clés n'est dans la carte 958.
- **T44.3** — `kv_spiegel` pour azkeinstellungen, puis `schreib_zeile` et `lies_zeile.azkeinstellungen`. Ces clés sont absentes de la carte. Le contrôle est fait par M5.
- **T44.4** — `lohn:teamleiter_lesen` : un seul geste, 3 droits donnés par l'écran des droits, SANS rejouer 433690. La clé est absente de la carte. Le contrôle est fait par M5.
- **T44.5** — `lohn:urlaub_kuerzung_entscheidung`, par l'écran. La clé est absente de la carte. Le contrôle est fait par M5.

## Comptes
21 = 10 faits (A) + 2 plus des gestes du propriétaire (C) + 9 restants (B, en 7 fiches).
Parmi les 9 restants : 6 sont à faire tels quels (P04, P50, P52, L6, P34, P105) et 3 attendent une décision du propriétaire (P51, P107, A15).
