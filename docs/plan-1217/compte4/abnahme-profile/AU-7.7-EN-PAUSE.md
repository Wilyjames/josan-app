# AU-7.7, les quinze profils, Mitarbeiter et Sakra (K12, testeur D) : EN PAUSE le 22.12.2026

Pas encore reporté dans DEFAUTS-H94.md, PREUVES-ABNAHME-1222.md ni dans la colonne « Verdict ABNAHME ».
Base : c4/banc-h94-rapide-1222 @ 12ea008c205 (h94 50f7da4be46 et correctifs). QM, LN-Management, Teamleiter et Administrator rejoués avec 0592ca70512 en plus. Clés CLES-CONTROLE-H94.tsv, semaine inventée KW 52, 1440 et 390, vrais clics. Sorties brutes : AU-7.7-roh.txt (la dernière série d'un profil compte). Deux essais tournaient ensemble, parfois avec un build : les temps sont gonflés.

**Verdict proposé : pas encore.** Vu : les six panneaux s'ouvrent pour les 15 profils aux deux largeurs ; « Fenster öffnen » mène toujours à un écran du menu du profil ; aucune erreur de page, aucun mot technique relevé. Réglage « Wann eine offene Schicht dringend wird » : 72 → 84 Stunden par la Geschäftsführung, relu 84 par Kraftstoff, Rückgängig, relu 72 ; Kraftstoff voit pourquoi il ne peut pas régler. Mitarbeiter : deux Schichten confirmées, relues après une nouvelle connexion.

## Défauts
1. **Bloquant, corrigé** (c4/fix-neuladung-nur-chunk-1222 @ 0592ca70512) : QM, ouvrir la ville : toute l'app se recharge, la ville disparaît. Un refus du serveur (Verbandbuch) derrière `import().then()` était pris pour un fichier manquant. Rechargement vu aussi chez Teamleiter et LN-Management ; plus revu avec le correctif.
2. « Aufgabe zuweisen » puis « Rückgängig » : « ging nicht » pour 12 profils ; marche pour Geschäftsführung et Administrator. Cause lue : `hand/handgriffe/buero.js:132` écrit `p.wer().name` dans `zugewiesenVon`, la règle attend le profil (`p.wer().drole`). Fenêtre : C2-UEBERNEHMEN.
3. QM : « Aufgabe zuweisen » annoncé « bereit », refusé après le « Ja » (« Der Qualitätsmanager schlägt vor, er weist keine Aufgabe zu »). Le refus doit venir avant.
4. Tous : « Fenster öffnen » puis retour du navigateur : onglet « Mein Zwilling », pas la ville.
5. Mein Zwilling, Einsatzleitung et Projektmanager, 390 : « Heute keine eigenen Schritte oder Aufträge offen » et « 23 » (ou « 2 ») « eigene Schritte heute offen » sur le même écran.
6. Statistiker, Verwaltung : « 1 eigener Schritt heute offen » dans la ville, « keine » dans Mein Zwilling.
7. Étiquette « Bestätigt » : « 82,5 von 95,6 Std. » avec « −15 Std. » (la différence est 13,1). Pareil : « 75 von 80,9 », « −7,5 ».
8. Mitarbeiter : Heute dit « 3 offen » et « Heute: nichts offen », Plan dit « 4 Schichten warten » (celle du jour n'est pas confirmée).
9. Sakra : « Alles bereit » et « Nichts zu tun » au-dessus de « 3 offen, DRINGEND ».
10. Material remplace Fuhrpark : « Rückgabe heute um 24 Uhr », la carte dit bis 24.12. (lot de K12).
11. Lohnbuchhaltung : pas de ligne « Deine Rolle heute » (lot de K12) ; « Freigegeben : Ist nicht gelesen » pour le profil qui le porte.
12. 390, après le retour : le bâtiment propre ne se touche pas chez Geschäftsführung, Lohn et Administrator.

Pas des défauts, limites du banc : « Nur für Mitarbeiter » après « Ich bin vor Ort » (compte inventé sans identifiant) ; 400 sur papierkorb (cause pas cherchée).
Pas essayé : vrai téléphone, vraie base, clavier seul, thème clair.
