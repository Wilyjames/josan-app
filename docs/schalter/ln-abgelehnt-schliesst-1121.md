# ln:abgelehnt_schliesst_1121

- **Clé** : `app_config.read_from["ln:abgelehnt_schliesst_1121"]` — allumée : `"an"` seul. Absente ou toute autre valeur : AUS.
- **Lecteur** : `src/modules/ln/abgelehntSchliesst.js` (`lnAbgelehntEintragSchliessen`), appelé en fin de ligne par `akzeptieren` et `alsErhalten` (`ln/managementRepository.js`).
- **État à la livraison** : AUS (clé neuve, nuit du 21.11.2026, n°180, décision du propriétaire QCM 04:52Z question 10 → A). Aucune migration, aucun droit.

## AUS (défaut)
Aujourd'hui, octet pour octet : l'entrée de Koordination « LN abgelehnt: … » (`ln-abgelehnt:<key>`) reste ouverte chez l'Einsatzleitung jusqu'à ce qu'un humain la ferme. La porte des tâches n'est ni lue ni appelée.

## AN
Après « Akzeptieren » ou « Als erhalten » d'un Leistungsnachweis, en tâche de fond (la décision n'attend pas) : si l'entrée `ln-abgelehnt:<key>` existe et n'est pas déjà close (geprüft, storniert, verworfen), elle passe « geprüft » par `koordinationRepository.todoStatus`, au titre du LN-Management qui l'a posée (rolle `lnb`). Effets de la porte existante : ligne au Verlauf, cloche « Aufgabe abgeschlossen » à l'Einsatzleitung, rappels de la tâche retirés. Si la porte refuse, l'entrée reste ouverte (comme aujourd'hui) ; la décision sur le Nachweis n'est jamais défaite.

## Ce qui ne change pas
Le refus, le texte de l'entrée, les cloches du LN (clé voisine `ln:glocken_nach_entscheidung_1121`), les droits, l'écran.

## Preuve
`src/__tests__/m8-nuit-1121/ln-abgelehnt-schliesst.test.js` (AN, déjà close, jamais refusé, porte muette, porte qui lève, témoin des cartes AUS).

## Umlegen (Staging zuerst)
```sql
update public.app_config set value = value || '{"ln:abgelehnt_schliesst_1121":"an"}'::jsonb where key = 'read_from';
```

## Retour arrière
```sql
update public.app_config set value = value - 'ln:abgelehnt_schliesst_1121' where key = 'read_from';
```
