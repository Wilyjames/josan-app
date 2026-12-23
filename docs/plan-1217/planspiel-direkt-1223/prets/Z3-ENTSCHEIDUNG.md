# Z3-ENTSCHEIDUNG · Entscheidungen

**EN COURS · lot 3, l'écran marche dans l'app montée** · `c4/zwilling-neu-entscheidung-1223` @ 26d8332e3b8, base c8df5beecde, socle Z0 4c7e87b72e8 dedans. **Pas à poser : trop lent (voir Mesuré).** Clé : `zwilling:nach_planspiel_1223`, éteinte.

**Ce qui marche** (app montée, monde inventé, Geschäftsführung, 360 × 780)
- « Mein digitaler Zwilling » montre les mêmes décisions que le Planspiel : mêmes Teile (`FAELLE`, `ENTSCHIEDEN`), pas de deuxième calcul.
- « Diesen Weg nehmen » ouvre la feuille « In der App übernehmen » avec le bon Weg. Elle relit tout et demande le Ja.
- Un Ja joué sans « Plan senden » ni « Aufgabe zuweisen » : 2 remplacements écrits, la feuille dit « Nur teilweise übernommen: 2 von 4 erledigt », la décision revient ici sous « Entschieden ».
- Un Weg impossible n'est pas offert ; sa raison est dite plus bas.
- L'écran d'hier reste au deuxième niveau.

**Mesuré**, processeur ×4 : cadre 2,8 s, première décision 3,8 s, 34 appels, deux blocages de 294 et 336 ms. **La cible (2 s, une lecture, 200 ms) n'est pas tenue.**

**Contrôles** : 36 fichiers de tests touchés, 461/461 en UTC et à Berlin. ESLint : 4 points dans `EntscheidungAnlegen.jsx`, les mêmes que la base. Suite du dépôt : pas jouée.

**Fichiers qui ne sont pas à moi**
- `tagesbericht/components/MeinZwillingFokus.jsx` (Z1) : un import et une ligne sous la clé.
- `v2/ansicht/entscheidung/EntscheidungAnlegen.jsx` : le nouvel écran sous la clé, l'ancien chemin inchangé.
- `direkt/teile/faelle_werkzeug.js` : champs ajoutés aux étapes, rien d'enlevé.

**Trouvé en route**
- Défaut ancien : `hatRecht(name)` sans profil répond toujours non, car `setRechteProfil` n'est appelé nulle part. L'écran d'hier « Entscheidung anlegen » reste donc caché à tous, même clés allumées. Corrigé seulement sous la nouvelle clé, pour les profils de la session.
- Au premier toucher de l'écran, l'app envoie ses rappels d'Aufgaben. Vu aussi clé éteinte, avec un clic sur le titre : cela ne vient pas de Z3.

**À trancher :** le droit `ansicht.entscheidungen` n'est donné qu'à Administrator, Geschäftsführung et QM. L'Einsatzleitung ne voit donc pas cet écran (essayé). Rien n'a été élargi.

**Pas essayé :** l'autre sens dans la page du Planspiel, l'Administrator, QM et les autres profils, 768 et 1440 dans l'app montée, le vrai délai de retour après le Ja.

**Reste :** vitesse, coût d'un Weg (toujours « nicht gelesen »), véhicule et trajet souvent « nicht gelesen », décisions du dossier V2 dans le même objet, inventaire, suite du dépôt.

Images : `compte4/captures/zwilling-1223/z3-*.png`, noms inventés.
