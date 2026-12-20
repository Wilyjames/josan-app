# Schalter `ln:versand_text_1204` — Text für diesen Versand (D-C3-9, M10-C5, 04.12.2026)

Spec: bus `travail/M3/OFFENBACH-LN-MAIL-1203.md`, Ergänzung 1 : « Le LN-Manager voit l'aperçu avant la Freigabe et peut ajuster
le texte de CET envoi (sans changer le standard). » Défaut D-C3-9 (C3) : l'edge `ln-mail` accepte `text` (senden / erneut,
≤ 8000 Zeichen, `text_zu_lang` sinon) ; l'écran ne l'envoyait jamais.
Clé CLIENT (`read_from`), standard AUS (absente). Code : `src/modules/projekte/lnVersand/lnVersandText.js`, 3 lignes dans
`LnVersandSchirm.jsx` (onglet Verlauf). Aucune migration, aucune edge à redéployer.

## AUS (absente, « aus », toute autre valeur que « an »)
L'écran d'hier à l'octet (banc `ln-versand-text-1204-aus` : md5 des rendus contre ecb654f141) ; aucun `text` transmis.

## AN
Onglet « Verlauf » d'un projet, pour qui peut envoyer : champ « Text für diesen Versand (leer = Standardnachricht) ». Rempli,
il remplace le texte de l'envoi déclenché par « Jetzt versenden » ou « Erneut senden » (variables {…} remplies par le serveur) ;
la Standardnachricht n'est pas modifiée ; vidé après un envoi réussi. L'envoi automatique du lundi garde la Standardnachricht.

## Contrôle (M3, staging)
Clé AN → Projekte › LN-Versand › projet de test › Verlauf : le champ apparaît ; texte « Test {Projekt} » → « Jetzt versenden »
vers une adresse de test : le message reçu porte ce texte, la Standardnachricht est inchangée.

## Retour
Clé AUS (immédiat). Rien n'est stocké par cette clé.
