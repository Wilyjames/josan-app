# `zwilling:live_1225` : la bande « Live », ce qui se passe dans l'app à la seconde

**Clé** : `read_from["zwilling:live_1225"] = "an"`. Livrée AUS (ordre du Chef, 25.12.2026, 15:30 ; concept : `ZEITFILM-1225.md`, « Le direct »). Avec `zwilling:nach_planspiel_1223`. Lue par le client seul ; aucune migration, aucun droit changé, rien n'est écrit.

- **AN** : sur « Mein digitaler Zwilling », une ligne par action dès qu'elle arrive, sans recharger : heure, quoi, sur quoi, avant → après, ce que cela lance, qui, quel profil, quel module. « Alles live » ouvre les filtres (Profil, Modul, Person), le jour et le curseur du temps.
- **Pause, curseur, « Abspielen »** : le même curseur. La lecture continue pendant ce temps ; ce qui est arrivé après le curseur se compte sur le bouton « Jetzt ». « Abspielen » rejoue une minute par seconde.
- **Toucher une ligne** : ses métadonnées, et « In der Stadt ansehen ». « Öffnen » mène à l'écran (à la semaine quand la ligne la porte), seulement si le profil voit cet écran.
- **Source** : le journal existant (`event_log` par `verlauf_seite`), avec les droits et les masques de l'écran « Verlauf ». Qui n'a pas le Verlauf n'a pas la bande ; la Verwaltung voit ses propres domaines. Un geste que l'app n'écrit pas dans le journal ne se voit pas ici.
- **Rythme** : toutes les 3 secondes, seulement quand la bande est à l'écran et l'app au premier plan ; tout de suite pour un geste fait sur le même appareil ; plus rarement après une panne (60 s au plus). Le courant de Z1 remplacera `lesen` et `horchen` dans `quelle.js`.
- **AUS** : rien n'est chargé, rien n'est lu.

**Retour** : clé sur « aus ». **Essais** : `src/modules/zwillingNeu/live/__tests__/`.
