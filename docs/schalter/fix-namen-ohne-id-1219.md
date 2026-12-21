# fix:namen_ohne_id_1219 — V1 : ein fehlender Name wird « eine Person », nie eine Kennung

**Clé** : `read_from["fix:namen_ohne_id_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an.** Clé client seulement : aucune migration, aucune écriture, aucun réseau, aucune paie.

**Lue par** (`schalterAn` de `lib/schalterKarte.js`, littéral), trois fichiers, lignes existantes complétées seulement :
- **E1** `src/modules/zwillingRegler/q2/NotationFakten.jsx` (Leitstand, Notation « Aus erfassten Fakten ») : `name(id)`.
- **E2** `src/modules/zwillingRegler/verhalten/fahrgemeinschaftZwilling.js` (Leitstand, Fahrgemeinschaft) : Fahrer, Mitfahrer, Absage, « … nicht mehr eingeplant ».
- **E3** `src/modules/tagesbericht/components/StammEditor.jsx` (Tagesbericht, Stammdaten) : `name(profil_id)`.

**Défaut** (AUDIT-NOMS, relevé V1 du 19.12.) : quand le nom manque, l'écran montrait un identifiant :
- E1 : l'uuid du Mitarbeiter, tant que les Stammdaten ne sont pas lus (liste vide) ;
- E2 : la maId d'un Fahrer ou Mitfahrer sans nom, et la clé d'une Absage sans nom ;
- E3 : « Konto » suivi des 8 premiers caractères de l'uuid d'un compte sans nom ni e-mail.

**AN** : à ces endroits, « eine Person ». Un vrai nom reste le vrai nom. E2 : l'appariement (qui sort du groupe) garde la règle d'hier, seul l'affichage change ; la clé React interne n'est pas affichée.

**AUS** (absente, « aus », « AN ») : la sortie d'hier, à l'octet.

**Profil** : tout profil qui voit ces écrans (bureau). Le Mitarbeiter ne les voit pas.

**Rückweg** : clé absente ou ≠ « an » → l'app d'hier.

**Banc** : `src/modules/zwillingRegler/__tests__/namen-ohne-id-1219.test.jsx`, en UTC et en Berlin. E1 rendu, E2 Befund, E3 rendu. Pour chaque cas :
- clé AUS : le défaut d'hier est lisible, sortie à l'octet ;
- clé AN : 0 uuid lisible (ni entier ni 8 caractères), « eine Person », les vrais noms restent.
