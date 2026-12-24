# `josan:stimme_haus_1224` — Wily : réentendre la phrase avec les mots et les noms de la maison

**Clé** : `read_from["josan:stimme_haus_1224"]` = `"an"`. Livrée AUS. Client seul : aucune migration, aucun droit, aucune donnée de plus, **aucun téléchargement**. N'a d'effet qu'avec `josan:stimme_geraet_1224` ; `josan:namen_1224` la complète.

**Pourquoi** : ordre du Chef, 24.12. : parler à Wily doit servir à quelque chose. Vosk ne connaît ni « Brachfeld » ni « Testdorf » : il écrit « brach fällt », « tester ». L'ordre était alors mal compris.

| Avant | AN |
|---|---|
| La phrase est écoutée une fois, avec tout le vocabulaire allemand | le même son est réécouté par le même moteur, avec les phrases de la maison (questions, ordres, jours, heures) et ses noms, coupés en morceaux que le moteur connaît (« brach feld ») |
| « Wer kann morgen für falsch demoskopie einspringen » | « Wer kann morgen für Falk Demowski einspringen » |
| « Schreibe Joris Fernbach dass er … » n'était pas lu comme un message | la virgule se pose seule : Wily prépare le message |
| — | deux noms qui sonnent pareil (« Meier », « Mayer ») : Wily demande lequel, avec un bouton par nom |
| — | un mot que la liste ne connaît pas (« Bagger », « Stellwerk ») reste comme il a été entendu ; un message ou un sujet étranger n'est pas transformé |

Les noms sont seulement ceux que l'écran de cette personne montre déjà ; un Mitarbeiter n'en a aucun. Rien ne sort de l'appareil. Si la réécoute échoue ou tarde, la première phrase part. Rien ne s'exécute sans le « Ja ». Avec `josan:stimme_zweit_1224`, le gros écouteur du bureau ne sert plus que pour les phrases longues d'un sujet étranger.

MESURE

Fichiers : `src/lib/stimme/hausSprache.js`, `src/lib/stimme/geraet.js` (`vokabeln`, `saetze`), `src/modules/assistent/stimmeGeraet.js`, `src/modules/assistent/namenDavor.js`.

**Rückweg** : `update public.app_config set value = value - 'josan:stimme_haus_1224' where key = 'read_from';`

**Banc** : `src/__tests__/stimme-geraet/haus-sprache.test.js`.

## Valeurs par défaut
Aucune valeur à régler.

**Empfehlung: an**
