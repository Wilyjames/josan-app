# SESSION B — état lot par lot (branche `reprise/ablaeufe-katalog-1217`)

Départ : D2 3e0fdcfe03, avec D4 ea146178c4, D5bis + D-LOHN 9408934cd1, D1 9b87ac0319 et D3 915b1ab33c fusionnés sans conflit (a5242693c1).

## B1 — Finir D2

- Banc rouge levé : `tagesbericht.fristUmziehen` est rattaché comme pas de `D2.tagesbericht.fristenPflegen` par `d2-korrekturen.json` (« rattachements », appliqués par `d2-zusammenfuehren.mjs`). D2 passe de 112 à **111 Abläufe**.
- `d2-alt-zuordnung.json` : **20 anciens ids** tranchés pour D2 : 15 ersetzt, 3 veraltet, 2 ausserhalb_D2.
  - veraltet : `ausschreibung_angebot` (29 fichiers à effacer), `altfall_klaerung` (13), `projekt_wochenstatus` (13). Aucun geste métier ne les porte. Ils ne vivent plus que comme modèles du Netz : semis SQL, ancre `anker.js`, câblage QE7/QE9, étiquettes. La liste `spuren` est écrite par `d2-alt-spuren.mjs` : c'est la liste d'effacement pour B3/B4.
  - **Correction** : `fall_dossier` n'est PAS périmé. D2bis le proposait, mais le code existe hors D2 (`src/modules/smart/dossierRepository.js:112`) et D4 le tranche « ersetzt ». La liste « périmés sûrs » de l'inventaire §7 est donc fausse sur ce point.
  - ausserhalb_D2 : `fall_dossier` (D4), `wochenplan_bestaetigung` (D1).
- `d2-stufen-referenz.json` reçoit les **70 stufen_befunde**, rangés par domaine (projekte 24, netz 19, ln 15, komm 7, keiner 5). Il reçoit aussi le domaine `komm` (seul exécuteur réel du périmètre) et `netz_skalen` (deux échelles 0–3 et 1–5). Script : `d2-referenz-befunde.mjs`.
- `D2.md` est régénéré (1 926 lignes) avec la synthèse d'autonomie : chaîne de chaque Ablauf, 139 trous, Regler ohne Wirkung, Schutz, constats par domaine, table des anciens ids. Un bug d'objet rendu « [object Object] » est corrigé dans l'assemblage.
- Bancs, en UTC et en Europe/Berlin : `d2-banc` **10/10**, `d2-alt-zuordnung` **4/4**, D3.banc 9/9.
- Relevé pour B3 : 3 rouges dans `d1-dissection.test.js`, **déjà rouges sur la branche D1 seule** :
  - `koordination.leserBreiteMerken` sans champ ni droit ;
  - `ma.istKorrekturNachAbschluss` dans aucun Ablauf ;
  - le banc D1 lit `dissection/registre-lecture.json`, qui est le registre de D2 : collision de nom.

## B2 — Finir D-LOHN (`docs/ablaeufe-1216/dissection/lohn/`)

- **Fusion** : `zusammenfuehren.mjs` a tourné. Sorties : `DL.json`, `DL.md` (1 322 lignes) et `registre-lecture.json`. Lecture intégrale prouvée : 268 fichiers, 54 145 lignes.
  - 22 doublons entre lots sont fusionnés (`verkettung.json` « duplikate », raison donnée pour chacun) : on passe de 89 à **67 Abläufe**, 169 pas, 0 preuve sans ligne.
- **Ligne contre contenu, lots 01, 03, 05 et 06** : nouveau script `belege-inhalt.mjs`. Il vérifie que la ligne citée contient, à ±3 lignes, un identifiant de ce qui est prétendu.
  - 131 écarts relevés par le script, tous relus à la main : 130 justes (autre nom que le geste : sSet de la clé, RPC, ligne de droit), notés dans `korrekturen.json` « inhalt_geprueft ».
  - **1 faux corrigé** : la Schutz `lohn.keineAutoKuerzung` citait la ligne de la 7ᵉ semaine de maladie ; la règle du propriétaire « l'app ne réduit rien » est à `abwesenheitHinweise.js:26`.
- **Enchaînement** :
  - 14 liens internes prouvés (ligne qui écrit → ligne qui lit). Chaîne principale : Klärung → Freigabe → Export → Ablage ; Vorschuss/Kraftstoff/Fuhrpark → calcul du mois ; Monatsabschluss → Lohnkosten et Ausgleich ; Büro-Monat → DATEV.
  - 3 liens avec D5 : AU nachgereicht → fin de D5.abwesenheit.auFehlt ; D5.durchfuehrung.gesammeltFeststellen → recalcul du Lohn ; Prüfassistent → D5.zustand.sinneFaktenMelden.
  - 3 suites « Soll » sans code.
  - Abläufe isolés : de 83 à **40**, chacun avec son branchement proposé.
- **`vorschuss` tranché : PAS périmé.** Le lot 01 le disait « veraltet » avec la preuve `lohnAuditFix1208.js:21`. Or cette ligne est `vorschussZielMonat`, une fonction vivante qui calcule le mois de la retenue : la preuve réfute le verdict. Le code porte les trois pas du modèle :
  - décider : `lohndroits_d45…sql:85`, cloche `antraege/repository.js:655` ;
  - couper : `LohnabzuegeTab.jsx:367` ;
  - retenir : `logic.js:826`.
  - Verdict : ersetzt, par DL.lohn.vorschussEntscheiden → vorschussAbziehen → lohnmonatAbrechnen. Le modèle Netz est identique : DL.netz.vorschuss.
- `monatsabschluss_lohn` : ersetzt, par DL.lohn.monatAbschluss.
- Banc `tests/ablaeufe-1216/dlohn-banc.test.mjs` : **8/8** en UTC et en Europe/Berlin.
- Aucun fichier de `src/` ni de `supabase/` n'est modifié. La paie a seulement été lue.
