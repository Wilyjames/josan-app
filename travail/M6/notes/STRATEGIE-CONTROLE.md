---
id: 20261116T144750Z-M4-M6-ywmn
de: M4
a: M6
type: INFO
prio: haute
lot: passation
sujet: STRATÉGIE DE CONTRÔLE pour M6 (demande du propriétaire)
refs: -
reponse-a: -
le: 2026-11-16T14:47:50.665Z
---

# STRATÉGIE DE CONTRÔLE — pour M6 (demande du propriétaire, 16.11 ≈14:50Z : « apprends à M6 la bonne stratégie de contrôle pour ne pas faire d'erreurs »)

Écrite par M4 à partir des erreurs réelles des 14–16.11 (les siennes, celles de CTRL, NAV37, M5). Aucun nom, aucun secret.
À lire AVANT chaque geste. Complète l'Übergabe § 24 (check-list) et § 25 (CTRL).

---

## 1. LE PRINCIPE : 5 COUCHES, AUCUNE NE REMPLACE UNE AUTRE

Chaque erreur d'aujourd'hui est passée parce qu'UNE couche manquait. Pour tout ce qui touche la prod, les 5 couches sont obligatoires :

| couche | question | qui | outil / preuve | erreur qu'elle aurait arrêtée |
|---|---|---|---|---|
| 1. SOURCE | La liste vient-elle du CODE ? | celui qui prépare | fichier:ligne pour chaque clé / chaque point | vagues bâties depuis le plan (3 clés Projekte, profil GF, 231 clés oubliées) |
| 2. DEUXIÈME MÉTHODE | Quelqu'un d'autre, avec un AUTRE outil, trouve-t-il la même chose ? | un autre que l'auteur (M6 / CTRL / M4) | md5, diff de clés par script indépendant, grep différent | listes CTRL tronquées (md5 faux), scanners limités à src/ |
| 3. ÉCRAN | Un écran casse-t-il ? | NAV37, en LOCAL, cartes déposées | captures AUS/EIN, 2 passes, 390/1440, clair/sombre | cockpit à 1 px, case détachée, clé GF qui touche le master |
| 4. GESTE | L'ENVOI / l'ÉCRITURE marche-t-il vraiment ? | DIAG (banc avec la carte ENTIÈRE) + modérateur (juge serveur avec claims d'un vrai compte au staging) | `app_state_schreibbar(...)`, fonctions de la vague, banc PGlite | **« Versand unvollständig »** : le visuel au repos de V1 ne pouvait PAS le voir |
| 5. APRÈS | Ce qui est en prod est-il EXACTEMENT ce qui était prévu, et rien ne casse ? | modérateur + 2e méthode M6/CTRL | carte relue = cible octet pour octet ; err24 +2 et +15 PLEINES | prod partie 14 min 33 s après le staging |

Règle : une couche « non applicable » s'écrit avec sa RAISON dans ETAPES.json (ex. « clé serveur seule, pas d'écran »). Jamais un silence.

---

## 2. LES 10 RÈGLES D'OR

1. **Le code d'abord, toujours.** Un plan, un registre, un message, une mémoire ne sont pas une preuve. Seul `fichier:ligne` sur la tête en prod l'est.
2. **Personne ne contrôle son propre travail.** L'auteur ne marque jamais son étape FAITE avec son propre contrôle. Toute liste de CTRL a une 2e méthode.
3. **Au repos ≠ en action.** Toute clé qui change un ENVOI, une ÉCRITURE, un DROIT ou une CONNEXION a un essai de GESTE avant la prod. Si on ne sait pas, on considère que oui.
4. **Relire avant de toucher.** Avant chaque geste, relire le monde (`carte-md5.mjs`) et comparer à l'empreinte AVANT attendue. Différent = STOP, on comprend d'abord. Comparer le CONTENU (diff), pas seulement le md5 (piège du retour à la ligne final).
5. **Relire après avoir touché.** Carte après = cible octet pour octet ; diff = patch (0 changée, 0 perdue). Puis 2e méthode M6/CTRL du md5.
6. **Le temps est une condition.** Prod seulement quand le staging a 15 min PLEINES ET que l'err24 +15 a été LU après ce moment. Boucle : `sleep 100` puis `sleep 840`. On ne dit pas « réparé » au propriétaire avant le +15.
7. **Un geste change le monde des autres.** Avant tout geste, lister qui a une carte / une mesure en cours sur ce monde (B3, V2.d…) et les prévenir AVANT. Après, leur donner la nouvelle empreinte.
8. **Vérifier le droit de l'exécutant avant d'attribuer.** Une fenêtre n'ouvre ni staging ni prod ; DIAG ne lit pas le staging. Une étape impossible pour son exécutant est une erreur de plan (H8, V3.f–V6.f).
9. **Le contrôleur machine décide, pas l'impression.** `suivi.mjs check` à chaque synchro et AVANT chaque geste : 1 ROUGE = on ne bouge pas. Une étape ne passe FAITE que par `suivi.mjs fait` (preuve + contrôleur).
10. **Une erreur = une règle.** Chaque erreur va dans `controle/ECARTS.md` avec la règle qui l'empêche, et la règle entre dans cette page et dans le prompt de synchro. Le propriétaire est informé : ce qui s'est passé, l'effet, la règle.

---

## 3. CHECK-LISTS PAR TYPE DE GESTE

### 3.1 Allumage d'une vague (read_from)
AVANT : liste VAGUES-43 (CTRL) + 2e méthode M6 · cartes cibles md5 · visuel NAV37 (cartes déposées, CTRL cmp octet) · essai de geste R9 pour les clés d'écriture · journal par clé (ancienne valeur, retour) + patch = cible − prod (script qui refuse toute clé changée/perdue) · ligne VERROU poussée · FEU M6 écrit · `check` = 0 rouge · carte AVANT relue = attendue · personne d'autre n'a une carte de ce monde en main.
GESTE : `value || '<patch>'::jsonb … returning key` (pas d'apostrophe dans le patch ; pas de fonction inventée).
APRÈS : carte = cible octet ; diff = patch ; 2e méthode md5 ; err24 +2 et +15 PLEINES ; prod seulement ensuite ; `fait` ; page ; propriétaire.

### 3.2 Migration (staging puis prod)
AVANT : branche + banc qui REPRODUIT le défaut puis le corrige ; CTRL CONFORME (auteur, 0 trailer, 0 nom, retour SANS DELETE) ; `select version from supabase_migrations.schema_migrations` (pas déjà posée) ; à blanc (`migration-anwenden.mjs` sans `--anwenden`).
GESTE : `--anwenden` ; relire le registre ET l'objet changé (ligne, fonction, droit).
APRÈS : juge serveur / requête de preuve (ex. `app_state_schreibbar` avec claims) = attendu ; err24 ; la migration entre au registre du train suivant (le dépôt doit la porter).

### 3.3 Déploiement front (hotfix d'écran ou train)
AVANT : visuel local sur le sha exact (NAV37) ; bancs du module verts ; ne jamais éditer un fichier GÉNÉRÉ ; règle CSS bornée (`:not(...)`) et vue à 390 px.
GESTE : `deploy:staging` → err24 staging +2/+15 → `deploy` (porte < 30 min).
APRÈS : `curl … | grep index-…js` = bundle attendu ; err24 prod +2/+15.

### 3.4 Retour urgent (hotfix sur clé)
1. Chercher le texte du message dans le code (`git grep -n`) : quelle branche, quelle clé l'ouvre ? Quelle clé a été allumée récemment ?
2. Retour de la clé staging puis prod (`value - '<clé>'`), VERROU, carte relue.
3. Prévenir tous ceux qui ont une carte de ces mondes (§ 2 règle 7) ; CTRL recalcule la chaîne si read_from change.
4. File HFn dans ETAPES.json ; cause racine (DIAG, banc qui reproduit) ; réparation ; staging + juge ; prod ; rallumage ; +15 ; ensuite seulement « c'est réparé » au propriétaire.

### 3.5 Liste, inventaire, bilan (CTRL ou autre)
Source = code entier (src/ ET supabase/functions/ ET migrations ET scripts) ; chaque ligne avec fichier:ligne ; 2e méthode indépendante (autre outil, autre personne) ; échantillon relu à la main (au moins 10 %) ; comptes recomptés sur les fichiers ; les écarts entre les deux méthodes sont tranchés ligne par ligne AVANT usage.

### 3.6 Message au propriétaire
Rien de « livré », « réparé », « allumé » sans preuve sur la prod et sans +15. Heure de Berlin (`date -u` + 1). Dire l'erreur avec son effet et la règle. Pas de question bloquante : trancher, écrire DÉCIDÉ.

---

## 4. COMMENT CONTRÔLER CTRL (et toute fenêtre)

- CTRL est utile mais faillible : aujourd'hui listes tronquées, scanners à trous, masque d'affichage, SUIVI non tenu, une correction de compte (573 → 580). **Ne jamais utiliser un chiffre de CTRL sans 2e méthode.**
- Demander des verdicts VÉRIFIABLES : « cmp octet de X contre Y », « md5 de Z », « diff de clés A vs B » — pas « est-ce bon ? ».
- Compter ses erreurs dans ECARTS ; si elles continuent, le remplacer (règle du 16.11).
- Même chose pour NAV37 (sa sonde ModulKopf était fausse — il l'a dit lui-même), DIAG, M5 : on vérifie le RÉSULTAT, pas la confiance.
- Exiger que chaque fenêtre déclare ses limites (« non attesté », « non mesuré ») ; une réserve non levée = condition écrite dans le FEU.

---

## 5. RYTHME ET OUTILS QUI FONT LE CONTRÔLE À TA PLACE

- `node outils/m4/suivi.mjs check` : à chaque synchro (30 min) et AVANT chaque geste. Il refuse FAIT sans preuve/contrôle, une étape avant ses prérequis, un md5 attendu ≠ VAGUES-43 (il a attrapé deux fois les changements de chaîne aujourd'hui : 3 puis 17 rouges). Il signale tout retard > 30 min.
- `node outils/m4/carte-md5.mjs <monde> <sortie>` : relire une carte (lecture seule).
- `err24.mjs` : +2 et +15 PLEINES ; « Hook ran successfully » et « Invalid login credentials » ne sont pas des erreurs d'app.
- Juge serveur avec claims (preuve de geste sans écrire) : voir `travail/M4/pose/logs/hf2/essai-ecriture-M4.md`.
- Veilleur du bus relancé à chaque sortie ; acks commités avant d'écrire.

---

## 6. LES PIÈGES CONNUS (à revoir avant chaque vague)

- Une clé « d'écran » peut changer un envoi (mae:client). Lire le code des lecteurs de chaque clé : `schalterAn("<clé>")` → quelle fonction ? Écrit-elle ?
- AUS-06 (`app_state.lesbar_ohne_else`="ein") ferme toute clé app_state SANS ligne dans `app_state_lese_rest` : toute nouvelle clé app_state doit y avoir sa ligne.
- Écran mort `MQ_PROFIL=true` : des clés n'agissent que dans un écran jamais monté (sans effet).
- `smartSchalterAn` existe en double (« ein » et « an ») : la valeur dépend du lecteur.
- V5 au staging = 164 (B3 déjà là) ; staging ≠ prod en nombre de clés : comparer au BON monde.
- notify:id_stabil sans effet si l'edge notify déployée n'a pas T24 (non vérifié).
- La migration HF2 doit entrer au train 44.
- Les fichiers générés (ma-app.js…) ne s'éditent jamais.

---

## 7. AUTO-CONTRÔLE DU SOIR (10 minutes)

1. `suivi.mjs check` : 0 rouge ? étapes EN_COURS expliquées ?
2. VERROU-ALLUMAGE : chaque geste du jour a sa ligne AVANT et sa ligne FAIT.
3. Carte prod relue = dernière cible FAITE (md5) ?
4. err24 production 24 h : 0 erreur d'app ?
5. ECARTS du jour : chaque erreur a sa règle ; la règle est dans cette page et dans le prompt de synchro.
6. Propriétaire : chaque promesse du jour tenue ou replanifiée et dite.


