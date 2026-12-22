# planspiel:ville_propagation_1222 — Planspiel : les conséquences d'un fait se voient dans la ville, au moment du fait (K6, compte 4, 22.12.2026)

**Clé** : `read_from["planspiel:ville_propagation_1222"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspiel1215/host/plan1222/ville-propagation/tor.js`, branchée par `host/plan1222/compte4/lots/ville-propagation.js`.

**Profil** : alle Profile, die das Planspiel sehen. Geschäftsführung, Administrator und Teamleitung sehen alle Vorfälle; die anderen Profile nur, was sie trifft, und nur aus Bereichen, die sie lesen dürfen.

**Rückweg** : « aus » ou absente → `compte4Anlegen` rend `app` tel quel, `teil.js` n'est pas chargé, l'app est identique à l'octet ; rien n'est écrit en base, rien n'est à défaire. Retrait complet : supprimer le dossier `plan1222/ville-propagation/`, `plan1222/compte4/lots/ville-propagation.js`, cette fiche.

**Pourquoi** : lignes M.3, G.5, G.13 et 5.6 du tableau de recette. Le moteur `src/modules/v2/propagation` (17 événements) tournait pour « Meine Signale », la ville n'en montrait rien : seulement des histoires racontées.

## Ce que fait la clé AN
- **Au moment du fait** : une absence, un changement de plan, un véhicule, un lit ou du matériel change dans l'app → la sonnette temps réel existante (`app_state`) → la lecture que l'app sait déjà faire (`src/lib/v2Zufuhr.js`) → le moteur → les traits s'allument sur la carte, du lieu du fait vers chaque profil touché, avec « Gerade passiert: … ». Une fiche ouverte ou une histoire en cours n'est jamais remplacée.
- **Un incident = un dossier** : les causes qui parlent de la même Schicht, de la même personne empêchée, ou du lit de la même équipe au même chantier sont réunies ; chaque cause garde son propre dossier dans le moteur. Chaque Schicht compte une fois.
- **« Was läuft? »** : les incidents ouverts, en tête (tout le contenu d'avant reste dessous). Toucher un incident allume ses traits et ouvre son dossier : qui est touché, les Schichten, si un Ersatz est possible, ce qui est à contrôler, quand c'est fini.
- **Tous les chemins** : les 17 événements du code, chacun montrable sur la carte même sans cas ouvert.
- **Ce qui se règle** : « Erledigt: … » quand la cause a disparu de la lecture ; si d'autres causes du même dossier restent, elles sont nommées (« noch offen: … »).
- **Les ponts** : l'étiquette d'une condition dit « 2 Vorfälle offen » au lieu de « in Ordnung » ou « frei » quand un incident y est ouvert.
- **Les 10 chaînes de l'app** (`src/lib/ketten`, ligne 5.6) : leur trajet numéroté d'un porteur au suivant ; celles qui courent, avec l'étape en attente et qui elle attend ; quand une étape est faite, le trait part vers le suivant (« Kette geht weiter »). Les suites à fonctions (`funktion_folge`) restent à leur place dans « Was läuft? ».
- **La fiche d'un bâtiment** touché montre ce qui y arrive en ce moment.

Traits : jaune = le profil qui handelt ; bleu = informé ; bleu pâle = a quelque chose à contrôler dans son module ; rouge = une autre cause du même dossier.

- **La ville reprend son dessin** : les traits de « Mein Platz », d'une question ou d'une fiche reviennent quand le fait n'est plus montré.

## Limites dites
- Seule la semaine en cours est calculée (celle du moteur). Aucun motif d'absence, aucun nom de personne. Le Lohn n'est jamais tracé.
- « Prüft mit » : le moteur dit QUOI contrôler (`pruefen`) ; le profil est celui du module concerné (`orte.js`, table `PRUEFEN`).
- Faits du serveur : chaque métier voit ceux qui lui sont adressés ; Geschäftsführung, Administrator und Teamleitung ceux de tout le bureau (lecture existante `zwilling_buero_offen_lesen`, sans paie, clé `concept:v2_zwilling_echt_1218`). « Aufnahme » est adressée par le serveur au Lohn et au Material seulement : le bureau la voit comme chaîne (« Neue Person kommt »).
- Krankmeldung et Arbeitsunfall : le serveur ne les recopie pas (décision du 13.12, santé). Une absence se voit seulement comme « Schicht ohne Besetzung », sans motif ; un Arbeitsunfall ne se voit pas ici.
- Chaînes : la réponse d'un remplaçant est relue par la porte de l'app pour 12 dossiers au plus ; non lue, elle est dite « Antwort nicht gelesen ». Aucun nom de personne : l'identifiant de l'app, qui peut en porter un, devient une empreinte.
- Une source pas lue (Fahrzeuge, Material, Unterkünfte, Vertretungsplan) est nommée ; lue pour la première fois, elle n'est pas annoncée comme un fait qui arrive.
- Sans canal temps réel : relecture toutes les 5 minutes.
- Remplace le bloc « Was daraus folgt » de `plan1222/ablaeufe` (clé `planspiel:plan_konzept_1222`) quand les deux clés sont AN : un seul bloc.

**Dépend de** : `concept:planspiel_1215`, `concept:v2_echte_daten_1217` ; faits du serveur : `concept:v2_audit_terrain_1218`.

**Empfehlung: an**
