# `zwilling:live_1225` : la bande « Live », ce qui se passe dans l'app à la seconde

**Clé** : `read_from["zwilling:live_1225"] = "an"`. Livrée AUS (ordre du Chef, 25.12.2026, 15:30 ; concept : `ZEITFILM-1225.md`, « Le direct »). Avec `zwilling:nach_planspiel_1223`. Lue par le client et par la migration 20261224022400 (à poser avant d'allumer) ; aucun droit changé, rien n'est écrit.

- **AN** : sur « Mein digitaler Zwilling », une ligne par action dès qu'elle arrive, sans recharger : heure, quoi, sur quoi, avant → après, ce que cela lance, qui, quel profil, quel module. « Alles live » ouvre les filtres (Profil, Modul, Person), le jour et le curseur du temps.
- **Pause, curseur, « Abspielen »** : le même curseur. La lecture continue pendant ce temps ; ce qui est arrivé après le curseur se compte sur le bouton « Jetzt ». « Abspielen » rejoue une minute par seconde.
- **Toucher une ligne** : ses métadonnées, et « In der Stadt ansehen ». « Öffnen » mène à l'écran (à la semaine quand la ligne la porte), seulement si le profil voit cet écran.
- **Pour qui** : les 15 profils de bureau. Direction, Administrator et Teamleiter voient tout, comme dans l'écran « Verlauf ». Chaque autre profil voit les domaines de ses propres écrans (les paires de `verlauf_domaene_recht`, au serveur) et ses propres gestes. Les salaires et les maladies restent cachés à qui n'a pas le droit de les lire. Le Mitarbeiter n'a pas l'écran « Mein digitaler Zwilling », donc pas la bande.
- **Source** : le journal existant (`event_log` par `verlauf_seite`), avec ses droits et ses masques. Un geste que l'app n'écrit pas dans le journal ne se voit pas ici.
- **Rythme** : rien n'est lu tant que rien ne change. Une ligne neuve au journal envoie un signal vide (thème « verlauf », un par transaction) ; la bande lit alors une fois, au plus toutes les 2 secondes. Filet : une lecture par minute, ou toutes les 5 minutes quand le signal marche. Onglet caché ou bande hors de l'image : aucune lecture. Sans la migration : la sonnette de l'app (`app_state`) sert à la place.
- **AUS** : rien n'est chargé, rien n'est lu, le serveur n'envoie aucun signal.

**Retour** : clé sur « aus » ; `supabase/rollback/20261224022400_live_signal_1225_inverse.sql`. **Essais** : `src/modules/zwillingNeu/live/__tests__/`.
