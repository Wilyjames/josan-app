# Z0-SOCLE : ce qui existe pour « Was jetzt bei dir liegt » (code de c8df5beecde)
| Quoi | Où | État |
|---|---|---|
| La file d'un profil, relue toutes les 2 minutes | `src/modules/zwillingZustand/laden.js` (`zwilling_fakten_lesen`) | existe, réutilisée |
| La Lage la trie par métier puis urgence | `src/lib/kompass.js`, `kompassFuerProfil` | existe ; même nombre prouvé par test |
| Le Planspiel : liste et comptage par profil | `planspielFassung/direkt/teile/profil.js`, `dran` | existe ; comptage partagé |
| Les cas calculés, options et conséquences | `direkt/teile/faelle.js` | existe dans le Planspiel seulement ; MANQUE hors de lui |
| Qui porte un Ablauf ou une Aufgabe | `direkt/dran.js` | existe ; lu par la liste si l'écran le fournit |
| Mitarbeiter | `src/lib/smart/lageMitarbeiter.js` | existe, réutilisé |
| Conséquence et bouton par sujet | nulle part | FAIT : `zwillingNeu/kern/worte.js` |
| Un numéro commun entre un cas du Planspiel et un fait de la Lage | nulle part | FAIT pour les sujets de `SORTE` ; vu sur le monde inventé, pas sur les vraies données |
