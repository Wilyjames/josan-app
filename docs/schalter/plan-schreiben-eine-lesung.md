# Interrupteur `read_from["plan:schreiben_eine_lesung"]` — P122 (lenteur 3.2), v2 du 19.11.2026 (M6.perf)

Code : `src/data/repositories/planung.js` (l.2099-2100 la clé ; l.900-905 `readWeek` ; l.956 `writeWeekZusammengefuehrt`, seul appelant avec `{ ohneKv: true }` ; l.1573 et fin du fichier : les marques de la v2).
Bancs : `src/__tests__/lenteur-0611/l4-sauvegarde-une-seule-lecture.test.js` (v1, compteurs) et `src/__tests__/lenteur-0611/l4b-eine-lesung-kv-seul-und-zwei-posten.test.js` (v2 : KV-seul, deux postes, hors ligne, gain, AUS).
Aucune migration. Côté client seulement.

## Ce que c'est
À chaque pause de frappe, la sauvegarde du Wochenplan relit la semaine pour fusionner (W2) : les tables ET la copie KV (jusqu'à 81 Ko). Depuis R3.4 (27.10), la copie KV ne rapproche plus rien à la lecture : les tables font foi.

## AUS (défaut)
Comme avant : tables et copie KV relues ensemble.

## EIN (v2)
La sauvegarde lit les tables et la TÊTE de la copie KV (`sKopf`, quelques octets : sa version). La valeur de la copie n'est sautée que si cette version est celle que l'on sait égale aux tables :
- rendue par le serveur à notre propre écriture (`kv: "server"`, `kv_version`, D9) ;
- ou relue lors d'une lecture où tables et copie étaient égales.
Dans tous les autres cas, la copie est relue comme sous AUS : version inconnue, quelqu'un a écrit depuis, tête illisible (démo, hors ligne, saisie locale en file), ou panne KV connue.

## Pourquoi la v2
La v1 sautait la copie dès que la lecture des tables rendait quelque chose. Hors ligne, cette lecture rend la marque « copie de l'appareil » : la v1 la prenait pour la semaine, ne relisait pas la copie de l'appareil, et la sauvegarde LEVAIT là où AUS repart de la copie de l'appareil (banc l4b ③, rouge sur e040a4c9f2).

## Qui perd quoi
Personne. Le gain d'EIN : une lecture de la copie KV de moins par pause de frappe, quand personne d'autre n'a écrit la semaine depuis notre dernière écriture.

## Basculer
En base : `… value || '{"plan:schreiben_eine_lesung":"an"}'::jsonb …` ; retour : `value - 'plan:schreiben_eine_lesung'`.
