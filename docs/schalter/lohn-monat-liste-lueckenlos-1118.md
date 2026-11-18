# Interrupteur `lohn:monat_liste_lueckenlos_1118` — barre des mois du Lohn-Monat (18.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:monat_liste_lueckenlos_1118"`. Seule la valeur `"an"` allume ; une valeur absente ou différente = AUS.
Lu par `monateLueckenlos` (src/modules/lohn/monatListe.js), appelé une fois par la barre des mois du Lohn-Monat (src/modules/lohn/components/LohnBereich.jsx). Interrupteur client seulement, sans migration.
**Seul M6 allume.** Ordre : staging d'abord, puis prod.

Décision du propriétaire, 18.11.2026 (QCM, question « Mois vide ») : « Combler entre deux mois ». Elle desserre K-1417 (02.09.2026) sur ce seul point ; le banc `der-monat-in-dem-man-lebt-laesst-sich-oeffnen` ⑤ le dit et continue d'interdire tout autre comblement.

| AUS (aujourd'hui) | `"an"` | Type | Bancs |
|---|---|---|---|
| La barre porte les mois qui ont des Einsätze comptés, le mois courant et le mois suivant (K-1417, décision 43). Un mois sans Einsatz pris entre deux mois de la barre n'est pas ouvrable (R9 staging, constat 1a67 : « ‹ » saute de novembre à septembre), alors qu'il peut porter des absences payées, de l'AZK-Geld, un Ausgleich ou des Abzüge. | Tout mois situé ENTRE le premier et le dernier mois de la barre est ouvrable. Rien n'est ajouté avant le premier ni après le dernier. | affichage / navigation — aucun calcul ne change ; le mois devenu ouvrable se calcule, se clôture et s'exporte comme les autres | `lohn-1117/monat-liste-lueckenlos`, `der-monat-in-dem-man-lebt-laesst-sich-oeffnen` |

« Monat & Statistik » (MonatView) n'est pas touché.
Retour en arrière : supprimer l'entrée.
