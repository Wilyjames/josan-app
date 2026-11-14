# Captures interrupteurs du 38 — paquet 3 (M2.nav37, 14.11 10:43Z)
Même cadre que p1/p2 : LOCAL sur la PROD @86cba9abef, piège v2 @497c453ffc, **tentatives sortantes : 0**, AUS puis EIN, 390/1440, clair/sombre (thème vérifié sur chaque capture sombre). 40 captures.
Mesures : erreurs console 0, REST en erreur 0, débordement horizontal 0, boutons nus 0, textes collés au bord 0.

| n° | interrupteur | défauts vus | captures |
|---|---|---|---|
| 7 | fuhrpark:schaden_jedes_fahrzeug | 1 | p3/*-schaden-ma-{profil,formular}-*.png, p3/*-schaden-fuhrpark-ereignisse-*.png |
| 8 | fuhrpark:schaden_nur_eigenes_fahrzeug | 0 | p3/*-eigenes-*.png |

n°7 (MA Profil, carte MEIN FAHRZEUG, véhicule inventé RB-RS 101) : sous AUS, pas de bouton ; sous EIN, « Schaden / Unfall melden » apparaît, même style que « Panne melden » et « Foto zur Panne » ; il ouvre le formulaire « Schaden oder Unfall melden ».
- Défaut 1 (mineur, 390 clair ET sombre) : le formulaire garde deux colonnes à 390 : le titre se coupe (« Schaden oder Un-fall melden »), Panne / Schaden / Unfall sont empilés à gauche pendant que « Wann? » est collé à droite, le champ date est serré. À 1440, le formulaire est propre (3 boutons en ligne). Écran : ein-schaden-ma-formular-390-{hell,dunkel}.png. Cause probable : grille deux colonnes sans repli mobile dans components/SchadenMelden.jsx (à confirmer au code par le lot T02).
- Vue Ereignisse du Fuhrpark (view fzereignis) : identique AUS / EIN (la clé n'y change rien). Vu en passant, ancien et sans lien avec la clé : à 390, la ligne d'un Ereignis range la puce date, le crayon et la corbeille sur trois endroits différents (la corbeille seule sur sa ligne).
n°8 : c'est une garde SERVEUR (une écriture sur un véhicule que le MA n'a pas utilisé est refusée en 42501). Aucun écran ne change : Profil et Ereignisse identiques AUS / EIN, 390 et 1440, clair et sombre. Le formulaire du MA ne propose que les véhicules qu'il a utilisés (liste filtrée côté client), donc le refus ne se voit pas à l'écran ; l'effet ne se prouve qu'au serveur (banc pglite du lot, pas au navigateur).

Limites (honnêtes) : le monde du banc lit state:fuhrpark par le KV, alors que la prod lit le Fuhrpark par les tables (kvs:fuhrpark = tables) ; 2 véhicules et 1 panne INVENTÉS, le texte de la panne n'apparaît pas dans la liste (nom du champ non vérifié), non jugé. Le texte rendu à 390 est coupé à 1500 caractères : AUS/EIN à 390 jugés à l'œil, pas par le texte.
Avis : n°7 et n°8 peuvent être allumés, le défaut 1 est cosmétique à 390 et ne bloque pas.
