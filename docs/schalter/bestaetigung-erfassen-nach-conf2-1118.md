# Interrupteur `bestaetigung:erfassen_nach_conf2_1118` — la saisie « à la place » écrit state:conf2 D'ABORD (18.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"bestaetigung:erfassen_nach_conf2_1118"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `erfassenNachConf2An()` (`src/modules/bestaetigung/erfassenNachConf2Schalter.js`). Interrupteur CLIENT, aucune migration.
**Seul M6 allume.**

## Pourquoi
Ticket M3 (b), 18.11.2026 (harnais d'écran 7d8db9f44d, E1 cas 2) : le geste « Erfassen » de l'écran Bestätigungen (`UnbestaetigtBoard.erfasse`) enchaîne `rueckRepository.erfassen` (state:warueck, retour « offen ») puis `validieren` (state:conf2). Quand state:conf2 est refusée (mois clos à l'écran ou au serveur — `20261118140000` AN —, droit, réseau), le retour reste rangé « offen » : une écriture à moitié.

| AUS (aujourd'hui) | `"an"` | Bancs |
|---|---|---|
| `erfassen` range le retour dans state:warueck, puis `validieren` écrit state:conf2 et passe le retour « validiert ». | La saisie de l'écran (option `nachConf2`, posée par `UnbestaetigtBoard.erfasse` seulement) ne range rien : le retour attend en mémoire. `validieren` écrit state:conf2, PUIS ajoute le retour déjà « validiert » à state:warueck, puis les lignes du Verlauf (erfasst, validiert). conf2 refusée → rien dans state:warueck ; le second essai (même clef d'envoi) reprend le même retour. Conf2 qui passe : résultat identique à AUS (retour, conf2, Verlauf). Tout autre appelant d'`erfassen` : inchangé. | `modules/bestaetigung/__tests__/m3b-erfassen-nach-conf2` |

## Réserve
Un retour saisi puis jamais validé (onglet fermé entre les deux appels) n'est plus rangé dans la file : c'est voulu (« state:warueck seulement si conf2 passe »).
De même (note CTRL b98g) : sous EIN, un retour dont la conf2 a été REFUSÉE n'existe plus qu'en mémoire de la page ; recharger la page le perd — la saisie est à refaire (rien n'a été écrit, ni conf2 ni state:warueck).
**Avertissement (M3, avant la prod)** : tant qu'un retour attend ainsi (saisi, pas encore rangé), quitter ou recharger la page demande confirmation (`beforeunload`, « Rückmeldung noch nicht gespeichert ») ; l'avertissement tombe dès que le second essai a réussi. Rien ne se perd donc en silence ; le navigateur affiche son propre texte de confirmation. Banc : `m3b-erfassen-nach-conf2` (bloc « ne se perd pas en silence »).

## Basculer
```sql
update public.app_config set value = value || '{"bestaetigung:erfassen_nach_conf2_1118": "an"}'::jsonb where key = 'read_from';
```
Contrôle (staging) : une Rückmeldung d'un mois ouvert s'inscrit et passe au vert ; la même sur un mois clos est refusée et n'apparaît pas dans la file.
Retour en arrière : supprimer l'entrée.
