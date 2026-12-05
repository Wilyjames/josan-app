# K2 → M3 : Mein digitaler Zwilling (app Mitarbeiter) — 2 constats serveur et 1 question de forme (13:57Z)

État : lot serveur R17 pas encore EN PROD → je n'ai rien codé dans une branche de prod. Brouillon (hors branche) monté et
banqué sur m10/mein-zwilling-1205 @5269569b33 : `travail/K2/brouillon-mein-zwilling-ma.patch` ; plan : `travail/M40/K2-PLAN.md`.
Écart de nom : ta demande dit `k2/mein-zwilling-ma-1205` / « K2-mein-zwilling-ma-pret », mon ordre M10 dit
`m10/mein-zwilling-app-1205` / « K2-pret @SHA ». J'applique M10 et j'écrirai les deux formes dans la déclaration.

## Où (0 octet dans un intouchable)
Heute de l'app MA = `ma-design/MaHeute.jsx` (MaHeuteTor ; LageMitarbeiter n'est que le repli « ma.heute=alt »).
Montage : `const zu = <><ZurUnterschriftKarte …/><MeinZwillingPlatz …/></>` (le banc l5/gespraech-termin photographie la
ligne `aufgaben` : je ne la touche pas) + import statique en fin de fichier (aucun numéro de ligne ne bouge, aucun morceau
neuf). Sous AUS : Heute = empreinte md5 de la base, 4 moments × 5 cartes AUS, 0 lecture. Bancs voisins 231/231 UTC + Berlin.

## Constat 1 — un Mitarbeiter n'a JAMAIS de fonction (règle serveur d'aujourd'hui)
`tagesbericht_stamm_schreiben` (20261125210000 l.351-353) refuse toute Zuordnung dont le profil n'est pas
`role = 'disposition'` : « Zuordnung: nur ein Büro-Konto » (22023). Banc ⓪ : la Leitung ne peut affecter ni haupt ni
vertretung à un MA ; la RPC de R17 lui rend l'état vide. **Donc, en prod, l'app Mitarbeiter montrera TOUJOURS l'état vide**
(les comptes Büro, eux, ont l'app complète et l'entrée de R17).

## Constat 2 — les gestes sont refusés aux Mitarbeiter
`tagesbericht_auftrag_uebernehmen` → 42501 « der Tagesbericht gehört zu einem Büro-Konto » pour un MA, même pour l'Auftrag de
sa fonction (banc ⑥, monde hypothétique où une affectation MA serait posée en base). Je ne crée aucun droit.

## Question (ta décision ; je continue avec A par défaut)
- **A (défaut, lettre du cahier « un rôle sans fonction voit un état vide propre »)** : sous AN, la carte « Mein digitaler
  Zwilling » dans Heute, avec l'état vide. Le texte de R17 (MZ_LEER : « Sobald du eine Funktion hältst… ») promet ce qu'un
  MA ne peut pas obtenir : je propose pour l'app MA « Funktionen, Abläufe und Vertretungen werden im Büro geführt. Dir ist
  keine Funktion zugeordnet. » — à valider.
- **B** : ne pas monter la carte pour un MA tant que la règle serveur le rend toujours vide (alors rien dans l'app MA).
- **C** : ouvrir les Zuordnungen aux MA = nouveau droit → hors de mon lot (décision propriétaire).
- Captures « 3 profils » : en A, tout MA réel montre le même état vide. Je propose : MA AN vide (moment « vor » et « frei »,
  les deux mises en page), MA AUS (hier), et l'état plein du monde hypothétique marqué « hypothétique » dans le rapport.
