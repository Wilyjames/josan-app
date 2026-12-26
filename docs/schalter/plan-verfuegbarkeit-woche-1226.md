# `plan:verfuegbarkeit_woche_1226` : « Wer ist da? », la semaine dite par l'Einsatzleitung

**Clé** : `read_from["plan:verfuegbarkeit_woche_1226"] = "an"`. Livrée AUS (A4, 26.12.2026, ordre du Chef). Une seule clé pour la feuille, la règle, le Zwilling et Wily.
**Retour / Rückweg** : clé absente ou autre valeur → le Wochenplan et toutes les propositions d'hier ; aucune lecture, aucune écriture. Les lignes déjà dites restent au serveur.
**Avant d'allumer** : la migration `20261226011500_verfuegbarkeit_woche_1226` (Z4) est posée.

- **La feuille** : le bouton « Wer ist da? » au début du contenu du Wochenplan, sur la semaine du plan. Une ligne par personne, « Verfügbar » ou « Nicht verfügbar », un appui enregistre, « Rückgängig » reste huit secondes. Derrière la flèche : des jours, un mot, « bis », « Arbeitet nicht mehr hier » (ouvert chez ceux qui n'ont plus de Schicht depuis quatre semaines).
- **Pas rempli = la liste des Mitarbeiter fait loi, comme aujourd'hui** (le Chef, 26.12., 17:23). « nicht geprüft · laut Mitarbeiterliste » est un mot à lire, sans effet sur les calculs.
- **Rien deux fois** : Urlaub, krank, Austritt et le propre « Nein » de la personne viennent de ce que l'app a déjà lu. Le Büro n'est pas dans la feuille.
- **La semaine d'avant** est montrée comme départ, en pointillé ; elle ne compte qu'après « Woche geprüft ».
- **Sans réseau** : le geste vaut tout de suite sur l'appareil, attend, et part une seule fois. Si quelqu'un a dit autre chose entre-temps, le mot le plus récent reste.
- **Droits** : le serveur dit qui écrit (`darf_schreiben`) ; qui peut seulement lire voit la feuille sans boutons actifs ; qui ne peut pas lire ne voit pas le bouton.

**Essais** : `src/modules/verfuegbarkeit1226/__tests__/`.
