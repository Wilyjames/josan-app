# Surveillance de la première heure après le déploiement des écrans MA et KOMM

Pour A. Ces commandes, c'est A qui les lance, et personne d'autre. Le lot qui les a écrites ne les a jamais lancées contre la production.

**Règle.** On ne fait que des lectures de comptes. Pas de données personnelles (aucun nom, texte, e-mail ni identifiant), pas d'écriture, pas de SQL tapé à la main. Les requêtes vivent dans les scripts et passent leurs gardes.

## Outils (déjà dans `scripts/`)

| Script | Ce qu'il compte | Gardes |
|---|---|---|
| `scripts/recette/surveillance-comptes.mjs` (APRÈS-A) | M1 à M4 ci-dessous, sur une fenêtre glissante | réutilise `nurLesen` et `zugangPruefen` de `scripts/k4/notif-kv-messung.mjs` : un seul SELECT, `begin transaction read only … rollback`, refs staging/prod seulement, jeton vérifié avant tout réseau et jamais affiché. Banc : `src/__tests__/recette/surveillance-comptes-pglite.test.js` (PGlite, toutes les migrations, données inventées) |
| `scripts/k4/notif-kv-messung.mjs` (K4) | cloches neuves de la table `notifications`, écritures KV de la cloche, collisions sur la cloche, entre deux lectures | mêmes gardes |
| `scripts/kollision/messung.mjs` (K3) | collisions et écritures mises de côté (`ausstand_*`), par famille de clés repliée | mêmes gardes, plus `read_only: true` |

Tous les trois prennent le jeton de l'API de gestion dans `SUPABASE_ACCESS_TOKEN`. Il vient de l'environnement de A et ne s'écrit jamais dans une commande, un fichier ou un message. Ref de production : `uvtruhrykxkvjutbzkup`.

## Déroulé

```bash
export REF=uvtruhrykxkvjutbzkup        # le jeton est déjà dans l'environnement de A

# T−5 min (avant le déploiement) : deux références
node scripts/recette/surveillance-comptes.mjs --ref $REF --fenster 60                    > /tmp/surv-avant-60.txt
node scripts/recette/surveillance-comptes.mjs --ref $REF --fenster 60 --versatz 10080    > /tmp/surv-semaine-passee.txt   # même heure, J−7
node scripts/recette/surveillance-comptes.mjs --ref $REF --fenster 15 --versatz 10080    > /tmp/surv-ref-15.txt           # fenêtre de 15 min, J−7

# T+15, T+30, T+45, T+60 : la fenêtre des 15 dernières minutes
node scripts/recette/surveillance-comptes.mjs --ref $REF --fenster 15; echo EXIT=$?

# T+60 : le bilan de l'heure, et la cloche par différence (30 min entre deux lectures)
node scripts/recette/surveillance-comptes.mjs --ref $REF --fenster 60
node scripts/k4/notif-kv-messung.mjs --ref $REF --fenster 30
```

Lire le code de sortie avant les chiffres :

| Exit | Sens |
|---|---|
| 0 | lu |
| 1 | jeton absent |
| 2 | ref refusée |
| 3 | erreur de lecture : **aucun verdict**. On relance une fois. Si l'erreur revient, on lit au mieux à T+15 suivant |

« Référence » désigne la même fenêtre il y a 7 jours (`--versatz 10080`). Elle tient compte de l'heure et du jour de la semaine. Si elle est nulle (heure creuse), les planchers absolus du tableau s'appliquent.

## Les mesures, leurs seuils et le geste

Les seuils valent pour une fenêtre de 15 minutes, sauf mention contraire. Ils se comparent à la référence.

| # | Mesure (ligne du script) | Ce qu'elle dit | Alerte si | Geste |
|---|---|---|---|---|
| **M1** | `client_fehler` : erreurs client remontées au journal (`errorLog.js` → `logEreignis`, domaene `system`, aktion `client_fehler`, démo exclue). Nettoyées, plafonnées à 10 par session et à 1 par empreinte toutes les 10 min | les écrans neufs cassent chez les utilisateurs | **> max(10, 3 × référence)** sur 15 min, ou en hausse deux fenêtres de suite | 1) Ouvrir **Diagnose / System-Health** dans l'app en administrateur (messages déjà nettoyés) et repérer l'écran en cause. 2) Si c'est un écran MA ou KOMM : rejouer le cas avec le kit (`RECETTE-ECRANS.md`, `--profils` concernés). 3) **> 30 en 15 min**, ou un écran blanc confirmé : proposer à le propriétaire le retour au paquet précédent (`npx wrangler rollback`, la procédure de déploiement habituelle). C'est la décision de A et de le propriétaire, pas celle d'un lot |
| **M2** | `zugriff_verweigert` : écritures refusées par les gardes de l'app (`torWache` / `schreibWache`), par **domaine / rôle** | un geste offert par l'écran est refusé, autrement dit un refus silencieux | un couple domaine/rôle **absent de la référence avec n ≥ 3**, ou un total **> 2 × référence + 5**. En particulier tout couple `…/mitarbeiter` dans un domaine des écrans neufs (tank, material, stunden/zeit, plan, chat) | 1) Comparer au tableau de la recette (section « Envois » et REFUS✓). Si le kit voyait le geste **offert** pour ce profil, c'est un défaut d'écran : ouvrir un ticket avec le couple domaine/rôle et le compte, sans contenu. 2) S'il touche tous les MA (n qui grandit à chaque fenêtre) : même décision de retour arrière qu'en M1 |
| **M2b** | `ausstand (client)` : écritures mises de côté par la file du client (`ausstand_*`) | une saisie n'est pas arrivée au serveur | **toute ligne `ausstand_automatisch_beiseitegelegt`** nouvelle dans l'heure, ou un total **> 2 × référence** | `node scripts/kollision/messung.mjs --ref $REF --tage 1 > /tmp/kollision.json` : famille de clés en cause, résolues ou ouvertes. Une saisie **ouverte** est une saisie perdue possible : la signaler à A avec la famille de clés, jamais avec la valeur |
| **M2c** | `kollisionen (jour)` : collisions de version au serveur (compteur du jour, cumulatif) | deux appareils écrivent la même clé | **delta de l'heure > 2 × delta de la même heure à J−7** (deux lectures, T−5 et T+60) | même commande que M2b, puis lire la `rangliste` : la domaine en tête nomme l'écran |
| **M3** | `glocken / dont push` : cloches créées, et parmi elles celles parties en push | les avis partent encore, et une seule fois | **0 cloche** sur 30 min alors que la référence en a ≥ 3 ; ou **push / cloches < 50 %** de la part de référence ; ou **> 3 × référence** (doublons) | 0 cloche ou push en chute : `node scripts/k4/notif-kv-messung.mjs --ref $REF --fenster 30` (la table vit-elle, et le commutateur ?), puis vérifier dans l'app l'état de la chaîne push (Einstellungen → Push). En cas de doublons : vérifier si la même ref sonne deux fois sur un compte de test de A, jamais sur un compte réel |
| **M4** | `akteure / schreiber` : auteurs distincts au journal, profils distincts qui ont écrit (`schreib_quittungen`) | les gens peuvent encore ouvrir l'app et travailler | **< 50 % de la référence** sur 15 min pendant les heures de travail, deux fenêtres de suite | regarder M1 d'abord : une chute d'actifs avec une hausse de `client_fehler` évoque un écran blanc ou une boucle. Sinon, vérifier que le paquet servi est le bon (`scripts/deploy-zeuge.mjs`, la routine du déploiement). Retour arrière : même décision qu'en M1 |
| **M5** | `messages MA chat/gruppen` : messages écrits par des comptes de rôle `mitarbeiter`, dans `nachrichten` (conversations) et `team_gruppen_nachrichten` (groupes Team). Compte seul, ni texte ni auteur | le Team MA fonctionne : une panne d'affichage rattrapée par une barrière d'erreur, ou un envoi sans effet, ne laisse aucun `client_fehler`, mais ce compte tombe | **0 sur 30 min en heures de travail** alors que la référence en a ≥ 3 ; ou **< 30 % de la référence** deux fenêtres de suite | 1) Le kit de recette sur la tête déployée (`--profils ma`), en dev local. 2) Demander à un MA de test de A d'ouvrir Team et d'envoyer, jamais sur un compte réel. 3) Retour arrière : même décision qu'en M1 |

## Lecture rapide

- **Tout sous les seuils à T+15 et T+30 :** on continue au rythme prévu. À T+60, on lit le bilan et on écrit une ligne à A, chiffres seuls.
- **Un seuil franchi :** on fait le geste de sa ligne, puis on relit la même mesure à la fenêtre suivante. Une alerte qui retombe d'elle-même se note, sans action.
- **Deux mesures liées franchies en même temps (M1 + M4, ou M1 + M2) :** c'est le signal le plus fort, celui du retour arrière. La décision revient à A et à le propriétaire.

## Ce que la surveillance ne voit pas

- Les refus du serveur (RLS) qui ne passent par aucune garde de l'app : ils remontent au mieux en `client_fehler` (M1).
- Une panne d'écran sans exception (bouton sans effet, liste vide) : seuls des comptes d'usage comme M5 la trahissent.
- Les erreurs d'un appareil hors ligne : elles remontent quand il revient (file `diag:errors`).
- La qualité des écrans : c'est le travail du kit de recette, avant le déploiement.
