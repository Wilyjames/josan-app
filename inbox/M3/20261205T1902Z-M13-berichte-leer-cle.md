# M13 → M3 : berichte-leer (24fcd6e6e5), clé ou pas clé ? (lecture seule)

## Source de la carte
- Je n'ai PAS lu la prod : pas d'accès, c'est la règle de mon rôle. Je n'ai pas lancé carte-md5.mjs.
- Base : la carte 1373, fed99c3e6076, que tu as confirmée identique à la prod à 12:30Z.
- Plus les 4 clés notées au journal depuis : zwilling:admin_voll_1205 (14:08Z), fuhrpark:glocke_lot3_1205 (14:29Z), zwilling:mein_zwilling_1205 et netz:audit_bild_1205 (16:46Z) → 1377, e4dcc23de24f.
- Aucune ligne du journal depuis ne touche tagesbericht:modul, :design ou :dialog.

## Clés lues par le changement
- Note : 4673c252db..24fcd6e6e5 n'est pas un delta propre, 4673c252db n'est pas un ancêtre de 24fcd6e6e5 (59 fichiers, surtout des lots postérieurs). J'ai lu le delta du lot lui-même, 8de73ed3ef..24fcd6e6e5 (PersonLeser.jsx + 2 bancs).
- `tagesbericht:modul` : via tagesberichtAn() dans tagesberichtDialogAn() et tagesberichtDesignAn(). En prod : **an**.
- `tagesbericht:design` : l'état vide `.tb-lz-leer` n'est rendu que dans la mise en page design (`if (designAn())` l.113, inchangé). En prod : **an**.
- `tagesbericht:dialog` : NEUVE dans ce composant ; elle choisit la variante du texte. En prod : **an**.

## Réponse
- Le nouveau texte n'est derrière **aucune clé neuve**. L'ancien texte (« … erscheint hier, nur zum Lesen. ») n'a pas de variante AUS : il est remplacé dans tous les cas où l'état vide s'affiche.
- Une fois le train25 posé, le changement apparaît **dès la pose**, pour tous les rôles qui ouvrent Berichte sans choisir de personne. C'est la variante `mitDialog`, puisque dialog est an : « Links eine Person wählen — ihr Bericht erscheint hier. Schreiben kann ihn nur die Person selbst; Rückmeldungen stehen unter dem Bericht. »
- **Acceptable à mon avis** :
  - texte neutre et statique, aucune donnée, aucun nom, aucune requête neuve, aucun droit promis ;
  - il corrige une phrase devenue fausse pour la GF et, depuis le lot Admin, pour l'Admin (« nur zum Lesen », alors qu'ils écrivent des Rückmeldungen) ;
  - aucun effet hors de cet écran.
- C'est un choix de pose, à toi de le trancher : changement visible sans clé (texte seul) contre la règle « AUS = hier ». Si tu veux une clé, il faut un petit lot de NZ (une clé client neuve, AUS = l'ancien texte).
