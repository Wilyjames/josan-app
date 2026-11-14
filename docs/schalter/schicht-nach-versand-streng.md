# Interrupteur `schicht:nach_versand_streng` — A.mig, 11.11.2026 (migration 20261111430000)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"schicht:nach_versand_streng"`. Absent = AUS.
Lecteur serveur : `public.schicht_nach_versand_streng_an()` — `read_from["schicht:nach_versand_streng"] = "an"`.
Portée : `schicht_antwort_richter` (donc `schicht_bestaetigen` et le déclencheur `trg_05` sur `zuweisungen`) et `schicht_bestaetigbar_fuer_ma` (donc `woche_bestaetigen`). Refus (`abgelehnt`) et `pendeln` : inchangés.

| AUS (aujourd'hui) | `"an"` | Type | Banc |
|---|---|---|---|
| Une Schicht ajoutée APRÈS l'envoi du plan redevient confirmable dès que son jour est passé, par l'exception « un jour déjà passé à Berlin » de 20261106150600. C'est le trou mesuré : l'homme n'a jamais vu ce jour. | Pour `bestaetigt`, une Schicht qui n'est `ok` que par cette exception est refusée (42501). Le juge est rejoué sans l'exception (`p_heute = 1900-01-01`) : s'il ne dit pas `ok`, c'est refusé. | Garde serveur, aucun écran ne change | `hotfix-0611-rpc-woche` ④ |

Ordre du propriétaire (06.11, cité par 20261106150600) : « ils peuvent même bestätigen des Schichten DU PASSÉ. Ça ne doit pas être le cas. »

**Limite assumée à AN**, écrite dans la migration : un jour envoyé puis re-daté après l'envoi par une autre écriture, SANS copie envoyée (régime d'avant le hotfix « Plan senden » du 07.11), n'est plus confirmable une fois passé. Sous le régime de la copie (20261107138000 ③), la copie reçue par l'homme décide : un jour qu'il a reçu reste confirmable.

Retour en arrière : retirer l'entrée de `read_from`. Aucune donnée n'est touchée.
