# REMESURE-24-10 · S1 (bureau) — RENDU

## ⚠ Réponse à d2 : déblocage KW45 (demandé 24.10 ~23h50 UTC)

Voir **[DEBLOCAGE-KW45.md](DEBLOCAGE-KW45.md)** pour le détail complet.
Résumé : la précondition T3 citée par `kap-06-planung` est déjà levée
depuis le 23.10 (branche périmée, pas la cause). Geste réel tenté sous
Einsatzleitung pour M01 et M02 (fixture A, 150 SA / 100 SI) : les deux
sont correctement refusés, l'alerte listant la quasi-totalité du
catalogue de qualifications comme manquante — cohérent avec une table de
documents Verwaltung restée vide pour tous les salariés, conséquence
directe de l'écart de persistance déjà documenté
(ABW-S013-S017-S019-S020-PERSISTANCE-RECONFIRME-24-10). **Aucun geste
bureau ne peut lever ce blocage** : il faut d'abord une correction Opus
sur `storage.js:711`, puis un rejeu Verwaltung de S013/S015/S017/S019/S020
pour que les documents existent réellement. M03 non concluant (bug de
script, pas une nouvelle donnée).

Ligne S1, branche `sim5-remesure-s1`. Re-mesure à l'écran (BROWSER_STAGING,
Playwright/Chromium) sur le build servi `index-Cj1OXjO1.js`, après les
correctifs posés depuis la campagne d'origine (SIM5-2026-10-21).

## ⚠ Re-périmétrage en cours de passe (24.10, ~17h51 UTC)

La coordination (d2) a retiré en cours de passe les cinq comptes
`p-sim5-m01..m05` de ma ligne : ils appartiennent désormais à deux
nouvelles lignes, **S1B** (m01-m03) et **S1C** (m04-m05). Je ne me suis
plus connectée à aucun compte `p-sim5-m0x` après réception de ce message
(aucune session ouverte dessus au moment du message, aucune depuis). **Mes
comptes, à partir de ce point et pour le reste de cette passe** :
`p-rolle-master`, `p-rolle-chefin`, `p-rolle-teamleiter`,
`p-rolle-einsatzleiter`, `p-rolle-verwaltung`. Toute instance S1 qui exige
un compte `p-sim5-m0x` est donc **DELEGUE_MA** dans ce rendu, pas mesurée
par moi.

## Chiffres de cette passe

| | |
|---|---|
| Chapitres touchés | 1, 2, 3-4, 6, 20, 21 |
| Étapes mesurées (dont indirect/partiel) | S001, S002, S003, S005, S006, S007, S009, S013, S017, S019, S020, S027, S028-M01, S098, S099, S100, S101, S102, S103 — **19 étapes/instances** |
| Étapes en PASS (écran confirmé) | S001, S002, S005 (indirects), S003 (partiel), S006, S007, S009, S027, S028-M01 (refus correctement vérifié), S099 (écran) — **10** |
| Étapes en ÉCART confirmé | S013, S017, S019, S020 (même écart, reconfirmé) — **1 écart, 4 étapes** |
| Étapes en BLANC | S098, S100, S101, S102, S103 — **5** |
| Étapes NOT_RUN / DELEGUE_MA | S004, S028-M02..M05, S029-S031, S104 (NOT_RUN) ; S004-M0x (DELEGUE_MA, 5 instances) |
| Comptes smoke-testés | 10/10 au départ (5 bureau + 5 MA), puis 5/5 bureau seuls après le re-périmétrage |

Ce chiffre ne couvre **pas** les 90 étapes du périmètre complet de S1 : la
campagne reste bloquée en amont par l'écart ci-dessous (S028, qui
conditionne la quasi-totalité des chapitres 7-29), et le re-périmétrage a
retiré les salariés en cours de passe. Cette passe a priorisé : (1) la
re-vérification des écarts déjà connus de la campagne d'origine, pour
savoir si les correctifs posés les ont fermés ; (2) les étapes
indépendantes de S028 trouvées dans PLAN-DE-JEU.md (S098-S104).

## L'écart confirmé — toujours ouvert

### ABW-S013-S017-S019-S020-PERSISTANCE-RECONFIRME-24-10 (bloquant)

**Le verrou de toute la campagne (S028) N'EST PAS LEVÉ.** Déjà trouvé le
21-22.10 (`BLANC-S1-chap3-005`), sensé être corrigé par O2
(`verlauf.js#ohneWarten`, commit `5b0bbe54a`). Re-mesuré cette passe sur un
build bien plus récent (`index-Cj1OXjO1.js`, postérieur à la fonte
« SIM5 FONTE LOT PDF » du 24.10) : **symptôme identique**.

- **Instances** : S013-M01, S013-M02, S017-M03, S019-M01, S020 — toutes
  sous `p-rolle-verwaltung`.
- **SOLL** : la création d'un document/d'une formation/d'un médical/d'un
  article PSA persiste (toast, nouvelle ligne visible, survit à un
  rechargement complet).
- **IST** : le type/la personne/l'article est bien sélectionné, Speichern
  est bien cliqué — et ensuite rien : aucun toast, aucune ligne nouvelle,
  **zéro requête réseau** vers la ressource métier (seules des écritures
  annexes `glocke_senden`/`app_state` partent).
- **Lecture de code faite à titre de piste pour Opus, pas une
  correction** : `spure()` (repository.js:48-51) porte bien `ohneWarten` —
  le correctif nommé par l'écart d'origine EST présent. Mais
  `dokumentSpeichern` attend `sSet(...)` **avant** d'atteindre `spure()`,
  et `sSet` (`storage.js:711`) retourne la promesse de
  `seriellSchreiben(key, …)` — donc pas fire-and-forget. Si la file
  sérielle de `state:verwaltung` reste bloquée derrière une écriture
  antérieure qui ne se résout jamais, rien ne part jamais pour la
  nouvelle écriture — exactement ce que montrent les relevés réseau.
- **Preuve** : `REMESURE-24-10/S1/ist/kapitel-03-04.json`,
  `evidence/chap3-journal/chap3-reprise-droits-2026-10-24T17-51-33-286Z.json`.
- **Corroboration indépendante trouvée cette passe** : S099 (Datencenter
  sous Verwaltung) est un écran fonctionnel mais **totalement vide** (0
  document dans toutes les catégories) — cohérent avec le fait que rien
  n'a jamais pu s'écrire en amont. `REMESURE-24-10/S1/ist/kapitel-20-21.json`.

**Impact** : le geste d'ouverture de S028 (affectation des noms aux
chantiers, chapitre 6) **a été trouvé cette passe** (clic sur la carte
résumée `data-anker="wochenplan.karte"` → `openKasten` → formulaire réel
`k2-gemeldet-feld`). Testé avec M01 (Alice Muster) : elle est inéligible
pour la Schicht essayée (quals manquantes), l'app refuse correctement et
affiche une alerte lisible — conforme au Soll. Un deuxième symptôme de
file locale bloquée (`1 Änderung wartet` qui survit à un rechargement
complet et à un nouveau lancement du navigateur) a été observé côté
Einsatzleitung/Kasten, **corroborant indépendamment** le même mécanisme de
file (`sSet`/`seriellSchreiben`) déjà repéré côté Verwaltung — signe que le
problème dépasse un seul module. Reste à tester un sujet M02-M05 réellement
éligible pour vérifier si une affectation VALIDE persiste ou non après
rechargement ; c'est ce test, pas le geste d'ouverture (désormais connu),
qui conditionne encore S029-S031 et la suite.

## Les blancs

| Id | Étape(s) | Cause |
|---|---|---|
| BLANC-REMESURE-S1-S003-COMPLET | S003 | une seule ligne (verwaltung) de la matrice Schreibrechte relue, pas les quinze domaines × seize profils |
| BLANC-REMESURE-S1-S028-M02-M05-NON-JOUES | S028-M02..M05 | geste d'ouverture désormais connu (carte → openKasten → k2-gemeldet-feld), mais seul M01 (cas de refus) a été essayé ; aucun cas ALLOW réel/éligible testé cette passe |
| BLANC-REMESURE-S1-S098-S100-S104 | S098, S100-S102, S103, S104 | S098/S103 : délai de chargement insuffisant (4 s) dans le script de cette passe ; S100-S102/S104 : dépendent d'un document/checklist qui n'existe pas encore, faute de la persistance réparée |

## Ce qui est confirmé bon (PASS)

- **S001, S002, S005** (indirect) : les 16 comptes existent, les 5 fiches
  MA stables, rôles assignés.
- **S003** (partiel) : droits Schreibrechte de Verwaltung conformes au
  standard de la maison, pas de surcharge.
- **S006** : rename Mitarbeiter, round-trip complet (écrit → persiste
  après rechargement → restauré) — **chemin d'écriture DIFFÉRENT de
  `dokumentSpeichern`, et celui-là fonctionne**, malgré un indicateur
  interne de file (`ausstand`) qui ne retombe jamais (même famille de
  symptôme que l'écart ci-dessus, mais sans conséquence sur ce chemin).
- **S007** : droits Kombinationen corrects (verwaltung refusé, master
  autorisé), catalogue de fonctions avec les sigles renommés du 21.10
  (250 BAE, 400 ATWS BED) bien affichés.
- **S009** : KUNDE-MUSTER présent, type LNW = FWD conforme à la décision
  du 21.10, aucune fiche client supplémentaire créée.
- **S027** : les trois chantiers Musterstadt A/B/C existent bien sur KW45
  (02.11-08.11.26), rattachés à KUNDE-MUSTER.
- **S028-M01** : geste d'ouverture trouvé (carte résumée → `openKasten` →
  `k2-gemeldet-feld`) ; Alice Muster (inéligible, quals manquantes)
  correctement refusée avec alerte lisible, rien de fabriqué/persisté
  après rechargement — conforme à l'instance_policy du Soll.
- **S099** (écran) : Datencenter fonctionnel (filtres, tri, recherche).

## Prochaine action exacte (pour la ligne qui reprend)

1. Rejouer S028 avec M02..M05 (le geste d'ouverture est connu) pour
   obtenir au moins un cas ALLOW réel/éligible, et vérifier si une
   affectation VALIDE persiste après rechargement — c'est ce point,
   et non plus le geste d'ouverture, qui conditionne encore S029-S031
   et la suite.
2. Signaler à la coordination/Opus deux pistes convergentes sur le même
   mécanisme de file locale bloquée (`sSet`/`seriellSchreiben`,
   storage.js:711) : (a) le correctif O2 nommé par `BLANC-S1-chap3-005`
   n'a PAS fermé l'écart Verwaltung malgré sa présence dans le code
   (`ohneWarten` bien là) ; (b) un symptôme analogue (`1 Änderung wartet`
   qui ne se nettoie jamais) vient d'être observé côté Einsatzleitung/
   Kasten, hors Verwaltung — le problème semble transversal, pas limité
   à un seul module.
3. Reprendre S098/S103 avec un délai de chargement plus long.
