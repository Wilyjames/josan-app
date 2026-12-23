# Verlauf : qui lit quoi (A3, 23.12.2026, pour le Chef)

**Mesuré, pas déduit.** Base jetable, toutes les migrations de `c4/app-a3-personal-1223` @ 97093dfbfda, droits et clés copiés de la production, une vraie session par profil. 391 sortes de lignes que l'app écrit, valeurs inventées. Rien n'a été changé, aucun droit touché. Limite : 25 domaines trouvés dans le code ; les lignes écrites par le serveur seul n'y sont pas toutes.

## Qui a l'écran Verlauf
Administrator, Geschäftsführung, Teamleitung, QM. Peuvent corriger une ligne (« richtigstellen ») : les trois premiers.
Les autres profils n'ont pas l'écran. Ils voient seulement l'histoire d'un objet dans leur propre écran ; la colonne dit ce que le serveur leur donnerait.

| Profil | Sortes de lignes, sur 391 | Domaines |
|---|---|---|
| Administrator, Geschäftsführung | 391 | tout |
| Teamleitung, QM | 389 | tout, sauf une pièce médicale archivée ; 5 lignes de salaire sans le montant |
| Einsatzleitung | 217 | plan, temps, Stammdaten, Anträge, Material, Unterkunft, Fahrgemeinschaft, Fuhrpark, Durchführung |
| Lohn | 195 | Lohn, Kraftstoff, temps, Anträge, Verwaltung, plan |
| Fahrgemeinschaft | 155 | la sienne, Unterkunft, Fuhrpark, Anträge, plan |
| Unterkunft | 153 | la sienne, Fahrgemeinschaft, Anträge, plan |
| Verwaltung | 147 | la sienne, Stammdaten, Anträge, Unterkunft, Fuhrpark, plan |
| LN-Manager | 141 | LN, temps, Unterkunft, plan |
| Kraftstoff | 125 | le sien, Fuhrpark, plan |
| Statistiker, Projektmanager | 118 | Statistik, Projekte, plan |
| Material | 111 | le sien, plan |
| Fuhrpark | 104 | le sien, Fahrgemeinschaft, plan |

Tous ces profils reçoivent aussi : Chat (envoyé, modifié, repris), Dateien, Koordination, Bestätigung, Einsatzsteuerung.

## Ce qui est bien fermé
- Salaire d'une personne (Kondition, Fixgehalt, taux resté sur la fiche) : « — » pour QM et Teamleitung ; la lecture directe ne rend pas la ligne.
- Pièce médicale archivée : seulement qui peut la lire.
- Motifs des Anträge : seulement qui décide ce type (migrations 520000 à 520200, en production).
- Anniversaire, adresse, téléphone, e-mail : encore en clair, jusqu'à la migration 520300 et sa clé, déjà décidées.

## Trois questions au Chef
1. **Taux de paie généraux.** QM et Teamleitung ne peuvent pas lire les Lohnsätze (droit `lohn.saetze_lesen` : direction et Lohn). Le Verlauf leur montre pourtant l'ancien et le nouveau taux quand quelqu'un les change (`lohn_einstellung_gesetzt`, `lohn_konfig_geaendert`, `vma_regel_geaendert`). **Ma proposition : la ligne reste, le taux devient « — »**, comme pour le salaire d'une personne. À faire avec P7.
2. **Unterkunft et Fahrgemeinschaft** reçoivent les lignes des Anträge (qui, quand ; pas le motif). Est-ce voulu ?
3. **Lignes du Chat** (envoyé, modifié, repris) : données à tous les profils du bureau. Le contenu du message n'est pas mesuré ici. Est-ce voulu ?
