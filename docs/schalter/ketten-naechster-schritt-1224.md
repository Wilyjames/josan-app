# ketten:naechster_schritt_1224 — « Ersatz vorbereiten » : le prochain pas et son bouton restent sous les yeux

**Clé** : `read_from["ketten:naechster_schritt_1224"] = "an"` — **livrée AUS** (absente). Côté client seulement, aucune migration.

**Profil** : qui ouvre déjà la Ersatzkette. Aucun droit changé : chaque geste passe par les mêmes portes.

**Le défaut** (journée jouée à 05:32, Schicht à 06:00) :
- après chaque geste, le pas suivant était deux ou trois écrans plus haut ou plus bas ; « Aus der Erfahrung: 0 » prenait le premier tiers de la fenêtre ;
- « Ja geben », puis « Ausführen », puis chercher le suivant : douze touches et beaucoup de défilement ;
- un pas bloqué disait « Eine Vorbedingung … ist nicht erfüllt », sans dire laquelle ;
- le dernier pas (« Kundeninformation ») attendait « Kundenregel geprüft ». Aucune règle n'est écrite dans la maison, rien ne pouvait remplir cette condition : le dossier ne se fermait **jamais** (corrigé sans clé).

**Ce que fait la clé** :
- une carte, la première de la fenêtre, qui revient sous les yeux à chaque pas (elle n'est collée ni en haut ni en bas) : « Schritt 2 von 6: … », ce que le pas fait, ce qui ne se défait pas, et son bouton « Ja, ausführen ». Un toucher, un pas ; rien n'enchaîne tout seul ;
- « Plan senden an … » vient dans la même carte quand c'est le prochain pas ;
- un pas qui échoue y reste, avec le motif en clair (« Fehlt noch: Plan an den Ersatz gesendet ») et « Ja, Schritt wiederholen » ;
- le dernier pas est la question « Muss der Kunde informiert werden? » : elle est là **aussi sans la clé** (correction d'une erreur certaine), la clé la pose seulement dans la carte ;
- à la fin : ce qui manque encore (« Kira hat noch nicht bestätigt. ») et « Das Dossier schließt sich danach von selbst. » ;
- les leçons qui ne valent pas ici et « Kette abbrechen » passent en bas.

**Rückweg** : « aus » ou absente → l'écran d'hier.

**Empfehlung: an**

**Bancs** : `src/modules/ketten/__tests__/naechster-schritt-1224.test.jsx`.
