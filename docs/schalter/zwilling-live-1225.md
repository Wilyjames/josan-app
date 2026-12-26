# `zwilling:live_1225` : la bande « Live », ce qui se passe dans l'app à la seconde

**Clé** : `read_from["zwilling:live_1225"] = "an"`. Livrée AUS (ordre du Chef, 25.12.2026, 15:30 ; concept : `ZEITFILM-1225.md`, « Le direct »). Avec `zwilling:nach_planspiel_1223`. Lue par le client et par la migration 20261224022400 (à poser avant d'allumer) ; aucun droit changé.

- **AN** : sur « Mein digitaler Zwilling », une ligne par action dès qu'elle arrive, sans recharger : heure, quoi, sur quoi, avant → après, ce que cela lance, qui, quel profil, quel module. « Alles live » ouvre les filtres (Profil, Modul, Person), le jour et le curseur du temps.
- **Pause, curseur, « Abspielen »** : le même curseur. La lecture continue pendant ce temps ; ce qui est arrivé après le curseur se compte sur le bouton « Jetzt ». « Abspielen » rejoue une minute par seconde.
- **« Letzte 5 Stunden »** (Chef, 25.12.2026) : bouton toujours visible. Le curseur recule de cinq heures, aussi par-dessus minuit ; dessous, ce qui vient ensuite. « Abspielen » en « Zeitraffer » : chaque Vorgang reste 1,8 s, le temps vide passe en 1,2 s au plus et se dit (« Übersprungen: 52 Min. ohne Vorgang »). « Echtzeit » : une seconde est une seconde. Quand rien n'arrive : « Seit 22:42 nichts Neues », et les dernières lignes avec leur âge. « 17 Vorgänge in 5 Stunden » compte les lignes que ce profil peut lire ; plus de 2 000 : « Mindestens ».
- **Toucher une ligne** : ses métadonnées en mots (heure de Berlin, Bereich, Aktion, champs), les codes de l’app sur une seule ligne « Kennung », et « In der Stadt ansehen ». « Öffnen » mène à l'écran (à la semaine quand la ligne la porte), seulement si le profil voit cet écran.
- **Pour qui** : les 15 profils de bureau. Direction, Administrator et Teamleiter voient tout, comme dans l'écran « Verlauf ». Chaque autre profil voit les domaines de ses propres écrans (les paires de `verlauf_domaene_recht`, au serveur) et ses propres gestes. Les salaires et les maladies restent cachés à qui n'a pas le droit de les lire. Le Mitarbeiter n'a pas l'écran « Mein digitaler Zwilling », donc pas la bande.
- **Source** : le journal existant (`event_log` par `verlauf_seite`), avec ses droits et ses masques. Un geste que l'app n'écrit pas dans le journal ne se voit pas ici.
- **Gestes jusque-là muets** : avec la clé, les gestes qui écrivaient sans laisser de ligne lisible (Tagesbericht, groupes et sondages, échange de Schicht, statut du Mitarbeiter, réglages du réseau et du Zwilling, Kraftstoff vers Lexoffice, droits par compte, Papierkorb, photo de profil, mot de passe changé, jamais lequel) en laissent une, après le oui du serveur (un « non » sans erreur n’en écrit pas) : `src/lib/liveSpur1225.js`. Seulement le numéro de la chose et un état choisi dans une liste ; jamais un texte libre, un motif, un nom, un montant ni la santé. Une ligne qui tombe n'arrête jamais le geste.
- **Sans ligne, exprès** : ce qui ne regarde que la personne (« Nicht stören », Hinweis gelesen, chat rangé), les lectures, les données de démonstration. Relevés rejouables : `node scripts/live-1225/luecken.mjs` et `node scripts/live-1225/tueren.mjs`.
- **Rythme** : rien n'est lu tant que rien ne change. Une ligne neuve au journal envoie un signal vide (thème « verlauf », un par transaction) ; la bande lit alors une fois, au plus toutes les 2 secondes. Filet : une lecture par minute, ou toutes les 5 minutes quand le signal marche. Onglet caché ou bande hors de l'image : aucune lecture. Sans la migration : la sonnette de l'app (`app_state`) sert à la place.
- **AUS** : rien n'est chargé, rien n'est lu, aucune ligne en plus, le serveur n'envoie aucun signal.

**Retour** : clé sur « aus » ; `supabase/rollback/20261224022400_live_signal_1225_inverse.sql`. **Essais** : `src/modules/zwillingNeu/live/__tests__/`.

## Ergänzung Z1 (25.12.2026) : was der Server von selbst tut

- Migration `20261224021100_live_server_1225.sql`, gleicher Schlüssel `zwilling:live_1225`. Aus : nichts ändert sich.
- Bisher fehlten im Verlauf alle Zeilen aus `verlauf_schreiben` (Abwesenheits-Abgleich, Stufe 4, Fenster-Lauf, Rappel, Ablage des Zwillings) : sie standen im Journal ohne die Marke, nach der `verlauf_seite` liest.
- Neu sichtbar, je Lauf und Art eine Zeile mit Anzahl : Hinweise, Aufträge des Zwillings, Papierkorb nach Frist, Sicherung. Kein Name, kein Text, kein Betrag.
- Begleitzeile ohne Nummer und Grund : Führerschein, Umbenennung, Abwesenheit aus dem Büro, Sicherheitsrisiko (nur wer alles liest), Konto nach Austritt, Löschungen nach Frist.
- Last am Prüfstand (4 Kerne, 49 000 Zeilen im Journal, Prüfstand ohne Realtime-Dienst) : eine Lesung 5 bis 7 ms ; 100 Lesungen auf einmal in etwa 0,35 s ; ein Hinweis schreiben 0,5 ms aus, 1,7 ms an.
