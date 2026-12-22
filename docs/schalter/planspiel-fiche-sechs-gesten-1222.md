# planspiel:fiche_sechs_gesten_1222

**Clé** : `read_from["planspiel:fiche_sechs_gesten_1222"]` = "an". Livrée AUS.
**Profil** : tout profil qui ouvre un bâtiment dessiné, avec les droits de ses écrans.
**Rückweg** : clé absente ou ≠ "an" → le modèle ne porte pas `sechs`, la fiche d'hier est rendue à l'identique. SQL : `update public.app_config set value = value - 'planspiel:fiche_sechs_gesten_1222' where key = 'read_from';`
**Prérequis** : `planspiel:innen_modell_1222` (les bâtiments dessinés). « Was wäre, wenn? » demande `planspiel:wenn_eins_1222` ; sans elle, la fiche dit que ce n'est pas allumé.

**Pourquoi** : audit du Chef du 22.12, lignes AU-4.3 et AU-6.16. La fiche d'un objet doit répondre d'abord aux cinq questions et offrir les mêmes gestes partout.

**Ce que la clé fait**, dans tous les bâtiments, avec le même composant :
- les cinq réponses passent en premier : ce qui le fait avancer, prévu, fait, preuve, manque ;
- puis six boutons identiques : **Kurz gesagt**, **Was hängt daran?**, **Nach Stunden**, **Warum?**, **Was wäre, wenn?**, **Verlauf** ;
- « Warum? » va de la valeur affichée à la Schicht, au fait, à la preuve et au lieu lu ; chaque objet nommé s'ouvre d'un clic ;
- « Frage an Josan » écrit une question que l'assistant connaît, avec le jour de l'objet quand il en a un. Elle n'est pas envoyée. Le bouton de retour ramène à l'objet ;
- « Was wäre, wenn? » ouvre la simulation unique avec l'événement déjà choisi. Un objet qui ne se joue pas dit pourquoi et quel geste reste possible.

**Rien d'inventé** : une donnée absente reste « nicht gelesen », une heure absente n'est jamais 0. Aucune écriture.
**Limite** : « Verlauf » montre ce que l'objet dit de lui-même (prévu, fait, maintenant, délai, suite). Le journal complet des changements reste dans l'écran Verlauf de l'app, ouvert par un bouton si le profil y a droit.

**Fichiers** : `lesen/innen/modell1222/sechs1222.js`, `lesen/innen/modell1222/bild/Sechs.jsx`, `host/ficheSechs1222.js`.
**Bancs** : `lesen/innen/modell1222/__tests__/sechs-1222.test.jsx` (UTC et Europe/Berlin).

**Empfehlung: an**
