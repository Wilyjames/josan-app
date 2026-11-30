# S11 « Auslagen-Antrag » : concept et questions pour la propriétaire

M9 P4, 30.11.2026, sur la base de m3/train49 @eab71a3d38.

Ce document est un CONCEPT. Il ne s'accompagne d'aucun code, d'aucune migration et d'aucun signal : c'est la
restriction de la coordination du 30.11. Il ne contient aucun montant ni aucun nom.

## 1. Le constat : il n'existe aucune Antragsart « Auslagen »

Le lien S11 (`src/lib/zwilling/drahtVorschlaege.js:41`) part de `ereignis:antrag:auslagen` et démarre l'Ablauf
`auslagen`. Sa `frage` le disait déjà : « Es gibt im Code KEINE Antragsart Auslagen: anlegen? ». Le fichier D1 a
répondu « ja, stufe 1 — Antragsart Auslagen wird angelegt (D2): nur die Tatsache, nie der Betrag ».

Le relevé du 30.11 a cherché auslage, spesen, erstattung, reisekosten et rückzahlung dans `src/` et
`supabase/migrations/`. Il confirme qu'aucune Antragsart Auslagen n'existe :

| Où | Les types connus |
|---|---|
| Garde serveur des demandes, `typ_bekannt` (20261111429850_e8_antraege_form_check.sql:150-152) | urlaub, krank, gespraech, sonstige, sonst, tausch, vorschuss |
| Miroir KV `antraege_kv_eintraege`, `typ_liste` pour `state:sonstige_antraege` (20261105070000_audit_e8_status_check_12.sql:92-95) | tausch, vorschuss |
| Côté app : `ANTRAG_TYP` (src/modules/antraege/logic.js:53) | tausch, vorschuss |
| Côté app : `C2_ANTRAG_TYPEN` (src/modules/ma-einreichen/ma-c2-verdrahtung.js:16) | krank, gespraech, sonstige, vorschuss |
| Côté app : le menu d'envoi (src/modules/chat/einreichen.js:44 et :87) | urlaub, krank, gespraech, sonstiges, vorschuss |

Ce qui pourrait ressembler à des Auslagen, et qui n'en est PAS :

- **Vorschuss** : une AVANCE sur le salaire, retenue le 15 (antraege/logic.js:53-56 ; MaC2Einreichen.jsx:126,
  « Abzug am 15. »). L'argent va dans le sens inverse d'une Auslage, qui rembourse une dépense déjà faite.
- **Kraftstoff, Anfrage et Rückzahlung** : le circuit du carburant. Une Anfrage donne l'argent du plein AVANT. La
  « Rückzahlung » est la dette du MA envers l'entreprise quand la Schicht tombe (kraftstoff/rueckzahlungAusnahme.js:1-16).
  Ce circuit a ses propres Abläufe (`tankbeleg`, `tank_beleg_fehlt`, `tank_kontrolle`).
- **Sonstige** : un texte libre. Le serveur ne peut pas en tirer le fait « c'est une Auslage ».

Aucun type n'est donc inventé ici. Le signal S11 reste dans `FEHLENDE_SIGNALE`, ouvert (« à faire »).

## 2. L'Ablauf qui attend déjà (modèle de prod `auslagen`)

Le modèle de prod est « Auslagenerstattung eines Mitarbeiters », avec 5 étapes. Elles sont lues dans
src/modules/tagesbericht/__tests__/fixtures/e1-ablaufvorlagen-staging.json :

1. verwaltung : Antrag und Beleg des Mitarbeiters aufnehmen ;
2. einsatzleitung : Auslage dem Einsatz zuordnen und bestätigen ;
3. personal_lohn : Auslagenerstattung prüfen und mit der Lohnabrechnung erstatten ;
4. bilanz_eingang : Beleg in Lexoffice zuordnen ;
5. buchhaltung : Zahlung erfassen.

L'étape 3 touche la paie : le remboursement passe par la Lohnabrechnung. Toute règle de calcul (montant, plafond,
imposition) est HORS de ce concept.

## 3. Ce qu'il faudrait, si la propriétaire dit oui

Ce qui suit n'est qu'une description. Rien n'est rédigé.

### 3.1 L'Antragsart

- Un type `auslagen` dans `state:sonstige_antraege`, à côté de `vorschuss` (même magasin, même cycle
  `beantragt → pruefung → rueckfrage → genehmigt / abgelehnt → umgesetzt`). Le statut final serait « erstattet »,
  ou bien « umgesetzt » réutilisé.
- Les champs envisagés :
  - le jour de la dépense ;
  - le lien au Einsatz ou à la Schicht ;
  - la catégorie (question 2) ;
  - le Beleg en pièce jointe, obligatoire ;
  - le montant.
- Le montant ne sort JAMAIS du module de demande et de paie, et le réseau ne le lit jamais.
- La visibilité du montant suivrait la règle G40 du Vorschuss (`VORSCHUSS_BETRAG_NIE`, antraege/logic.js:404) :
  l'Einsatzleitung voit qu'une Auslage existe, pas combien.

### 3.2 L'écran

- **Côté MA :** une rangée de plus dans MaC2Einreichen (le modèle de la rangée Vorschuss,
  src/modules/ma-einreichen/MaC2Einreichen.jsx:118-126) et un formulaire dans MaC2Antrag. Le Beleg y est obligatoire,
  comme `C2_ANTRAG_MIT_DATEI` (ma-c2-verdrahtung.js:32). Le menu du chat a aussi son entrée (chat/einreichen.js:44, 87).
- **Côté bureau :** la liste des demandes (module antraege), avec une carte « Auslage » qui suit `typInfo`
  (antraege/logic.js:263-268).
- Tout cela se fait derrière une clé `read_from` absente = AUS. Sans la clé, rien ne change.

### 3.3 La porte serveur (des migrations neuves, posées par M3)

- Ajouter `auslagen` aux deux listes de types :
  - e8, `typ_bekannt` (20261111429850:152) ;
  - `antraege_kv_eintraege_typ_liste` (20261105070000:92-95).
- Chaque fois en `create or replace` à signature égale, avec l'inverse dans supabase/rollback.
- Un droit de décision dédié, sur le modèle de `antraege.vorschuss_entscheiden`. Il faut alors dire qui décide
  (question 4), et c'est un droit neuf : il suppose un brief explicite.
- La garde « pas pour soi-même », comme pour le Vorschuss (20261111429100_s2_vorschuss_nicht_selbst.sql).
- La garde « mois de paie clos », comme 20261111429940 et 20261111429941.

### 3.4 Le signal (sans montant)

- Le fait : « un Auslagen-Antrag est ouvert depuis N jours ». Il est lu dans `antraege_kv_eintraege`, colonnes
  `quelle = 'state:sonstige_antraege'`, `teil = 'antraege'`, `typ = 'auslagen'`, `status`, `eintrag_id` et
  `updated_at`.
- Il ne lit JAMAIS `daten` : ni montant, ni nom, ni texte.
- L'objet = l'id de la demande.
- Une clé `tagesbericht:netz_auslagen` absente = AUS.
- **Point de friction :** le type d'Ereignis `antrag:auslagen` suppose un groupe D2 « antrag ». La décision G2
  l'exclut aujourd'hui (src/lib/zwilling/netzLauf.js:32), parce qu'il toucherait Urlaub et Abwesenheit. Il y a deux voies :
  - (a) un groupe « antrag » limité par construction à `teil = 'antraege'` et `typ = 'auslagen'`, ce qui demande une
    décision de M3 contre G2 ;
  - (b) un autre groupe existant, par ex. `verwaltung:auslagen_offen`, ce qui demande de changer le `von` de S11. Comme
    c'est un lien neuf, il faudrait aussi une décision neuve.

### 3.5 L'Ablauf proposé

- S11 démarre `auslagen` au niveau 1. C'est une PROPOSITION : la GF accepte, rien ne démarre seul.
- Le garde-fou `geld` plafonne déjà à 1 (verdrahtungKern.js:45).
- L'étape 3 (personal_lohn) touche la paie. Il faut dire si le lien S11 doit porter `paie`, ce qui le mettrait au
  niveau 0, et donc ne rien proposer.
- Un dossier par demande : la convention D2 prend l'objet pour Anlass.

## 4. Questions pour la propriétaire

1. Les Auslagen d'un MA (une dépense faite pour l'entreprise et remboursée) doivent-elles entrer dans l'app ? Ou
   restent-elles hors de l'app, comme les Eingangsrechnungen (S45, 29.11) ? Si c'est hors app, S11 sera marqué
   `ausserhalb` comme S45.
2. Quelles catégories (Material, Parken, Fahrtkosten, Unterkunft, autre) ? Le carburant reste-t-il exclu, puisqu'il a
   son circuit Kraftstoff ?
3. Le remboursement passe-t-il toujours par la Lohnabrechnung (étape 3 du modèle), ou parfois par virement direct
   (étape 5 seule) ?
4. Qui décide : Lohn, la Geschäftsführung, l'Einsatzleitung pour la confirmation du Einsatz (étape 2) ?
5. Qui voit le montant ? Faut-il la même règle que le Vorschuss (l'Einsatzleitung voit le fait, pas le montant) ?
6. Le Beleg est-il obligatoire à la demande, ou peut-il suivre (comme une AU nachgereicht) ?
7. Après combien de jours une demande ouverte doit-elle être PROPOSÉE au réseau (N) ? Ou bien dès qu'elle est déposée ?
8. Pour le signal, faut-il ouvrir un groupe « antrag » limité aux Auslagen (contre G2), ou rattacher le fait à un
   groupe existant ?
9. Faut-il un délai de dépôt (une dépense de plus de X semaines n'est plus remboursée) ? C'est une règle métier, qui
   demande un brief explicite.
