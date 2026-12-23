# rollen:vertretung_menue_1223 — qui remplace un profil en voit les écrans (compte 2, C2-EINSTELLEN K3, 23.12.2026)

**Clé** : `read_from["rollen:vertretung_menue_1223"] = "an"`, **livrée AUS** (absente). Lue par le client : `src/modules/vertretung/vertretungHeute.js`.
**Migration** : aucune. **Dépend de** : `fix:vertretung_recht_1217` allumée ET l'horloge de C2 qui donne les droits du jour. Sans droit donné, rien ne s'affiche.

**AUS** : rien n'est lu ; la liste des profils du compte est le même tableau qu'hier.

## Clé AN
- L'app lit `meine_vertretung_rechte()` à l'ouverture, au retour sur l'app et toutes les 10 minutes.
- Une bande dit « Heute in Vertretung für Unterkunft », avec « Öffnen: Unterkunft ». Un clic : menu, écrans et boutons de ce profil. « Zurück zu … » ramène au sien.
- Le profil remplacé est aussi dans « Profil wechseln » et, avec `glocke:alle_profile_1223`, dans la cloche.
- À minuit (Berlin), ou quand la Leitung retire le droit, le profil disparaît et l'app revient au profil du compte.
- `lohn` et `master` jamais. Rien n'est écrit au compte.

**Limite** : une fonction du serveur qui lit le profil du compte (`profiles.drole`) au lieu de `rollen_von` ne connaît pas le remplacement ; elle refuse et l'app montre le refus.

## Empfehlung
**Empfehlung: an**, après l'horloge de C2 et la liste des remplaçants de W2 (avant le 28.12., Unterkunft absente).
