# Interrupteur `read_from["antraege:ma_antrag_maid_1122"]` — hotfix « le Mitarbeiter ne voit pas son propre Antrag » (22.11.2026, M3.smart)

Code : `src/modules/abwesenheit/antragMaId.js` (`antragMitMaId`), appelé par `submit` dans `src/legacy/App.jsx` (2 lignes remplacées : l'import l.403 et le dépôt l.19720 ; 22520 lignes inchangé).
Bancs : `src/__tests__/hf-antrag-maid-1122/antrag-maid-pglite.test.js` (règle + porte SQL réelle `app_state_eigen_lesen` sous `antraege_eigen_strikt`) et `antrag-maid-schreiben-pglite.test.js` (le dépôt ÉCRIT par une session Mitarbeiter, par la vraie porte `app_state_eigen_schreiben_eintrag`, puis relu).
Clé lue par le client seul ; aucune migration ; pas d'entrée dans ETAT-CIBLE.json.

## Ce que c'est
Constat de M6 au staging : un Antrag déposé par le formulaire du Mitarbeiter (« Antrag stellen » › Urlaub & Abwesenheit, Krankmeldung, et tout type écrit dans `state:antraege` par `submit`) n'a pas de champ `maId`. La saisie du bureau (« Abwesenheit erfassen ») le pose, elle. Or `read_from.antraege_eigen_strikt = "ein"` au staging et en prod : la porte du Mitarbeiter ne rend « le sien » que par `maId` (migration 20261111419500), le repli par le nom est coupé. Conséquence : Team › Für dich › Gesendet affiche 0, et le bouton de retrait (`team:gesendet_zurueckziehen_1121`) n'a rien à montrer.

## AUS (défaut : absente, "", "aus", toute autre valeur, carte illisible)
Comme aujourd'hui : l'objet écrit est celui d'avant, à l'octet (la règle rend l'objet reçu, sans copie).

## AN (la seule valeur "an")
Le dépôt porte `maId` = l'id de la fiche liée au compte connecté (`me.id`, la fiche de `app:stammdaten`, la même identité que celle posée par le bureau). Sans fiche liée : rien n'est ajouté (jamais un id inventé). Un `maId` déjà présent n'est pas écrasé.

## Ce que la clé touche ailleurs
- Les lecteurs qui rattachent un Antrag à une personne (`antragGehoertZu` : l'identifiant d'abord, le nom en repli — Verwaltung, Stundenkonto-Gutschrift) lisent alors l'identifiant au lieu du nom, pour la MÊME personne : c'est déjà le cas de chaque Antrag saisi par le bureau. Aucun calcul de paie n'est modifié. Contrôle demandé à la pose : cmp-paie AN/AUS identique.
- Les Anträge « sonstige » (Vorschuss, Tausch, …) vivent ailleurs (`mitarbeiterId`) et ne sont pas concernés.

## Les Anträge ANCIENS sans maId
- Lesquels : tous ceux déposés par le formulaire du Mitarbeiter avant l'allumage de cette clé (ce chemin n'a jamais posé `maId`), plus les saisies du bureau d'avant le 27.10.2026. Le nombre exact se mesure en lecture seule : entrées de `state:antraege` dont `maId` est vide.
- Comment ils se voient : le bureau (Verwaltung, Lohn, Einsatzleitung) les voit et les traite comme avant. Leur auteur, sous `antraege_eigen_strikt`, ne les voit que réduits à l'absence (dates, statut), sans détail, et pas sous « Gesendet ».
- Ils ne se corrigent JAMAIS par SQL. Aucun geste de l'app ne leur pose un `maId` aujourd'hui : c'est un lot à part s'il est voulu (rattachement par le bureau, avec trace).

## Écran à contrôler (clé AN)
Compte Mitarbeiter lié à une fiche : déposer un Urlaubsantrag → il apparaît sous Team › Für dich › Gesendet, avec son détail ; le bureau le voit comme avant.
