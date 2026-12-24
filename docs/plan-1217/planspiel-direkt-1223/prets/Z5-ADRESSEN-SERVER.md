# Z5 : une mémoire commune pour les adresses (remplace « par notre serveur », plus bas)

**`c4/h98-adressen-gemeinsam-1224` @ f07b7c39af7**, réunie avec c4/h98-naechste-1224 @ 9e23fe3b6a8 (contient aussi le nombre de « Chats », 02ac62f0c79). Clé `fix:adressen_server_1224`, éteinte. **Rien posé.**

L'app demande d'abord à notre base ; rien là, l'appareil demande au service ; il rend la réponse, gardée pour toute l'entreprise. « Introuvable » : 30 jours. La route passe par la même mémoire.

| 3 adresses bonnes, 1 introuvable | 1re ouverture | 2e | 3e |
|---|---|---|---|
| Aujourd'hui | 6 demandes au dehors | 6 | 6 |
| Clé allumée | 6 | **0** | **0** |

**Pose (COORD2)** : 1. migration `20261224000200` ; sur le staging elle enlève aussi ce que `20261224000100` a laissé (retirée de l'arbre) ; 2. essai avec un lieu public ; 3. la clé. La fonction Edge `adressen` est retirée du code : l'enlever du staging. `kartenlink` garde son nom neutre, à redéployer.

**Trois limites**
- **Un Mitarbeiter lit, mais ne rend rien** : c'est son droit d'hier, ces kilomètres entrent dans le Kraftstoff. Une adresse que seul un Mitarbeiter demande ressort donc à chaque ouverture, jusqu'à ce que le bureau la demande une fois.
- Deux appareils qui posent la même question neuve au même instant la posent tous les deux.
- Les propositions pendant la frappe (demande de Kraftstoff) partent comme hier.

**Preuves** : 6 essais dans l'app (faux services), 5 en base PGlite (18 comptes, rien ne s'écrase, Allemagne seule, inverse, pose par-dessus l'ancienne), voisins verts. Les bancs PGlite sont hors de la suite : joués à part. `vertretung-pglite` est rouge à cause de 20261223150700, absente de la tête, pas de ce lot. **Pas essayé : les vrais services, la vraie base.**

---

# Z5-SERVER · les adresses passent par notre serveur

**`c4/h98-adressen-server-1224` @ 62c3fe41aeb**, sur c4/h98-suite-1224 @ 55c4988151f. Clé `fix:adressen_server_1224`, éteinte. **Rien posé, rien demandé au dehors pendant les essais** (faux services de cartes).

## Combien de demandes au dehors
| | 1re ouverture | chaque ouverture suivante |
|---|---|---|
| Aujourd'hui, depuis l'appareil de la personne | 1 par adresse trouvée, jusqu'à 3 par adresse introuvable | **les mêmes**, sauf les adresses trouvées et gardées après un clic dans la page |
| Clé allumée, depuis notre serveur | pareil, une seule fois pour toute l'entreprise | **0** (« introuvable » : redemandé après 30 jours) |

Essai, 3 adresses bonnes et 1 introuvable, trois ouvertures sans clic : 6, 6, 6 aujourd'hui ; 6, 0, 0 après. Le nombre réel en production n'est pas mesuré : je ne lis pas la vraie base.

## Ce qui part encore
La première fois, l'adresse seule, depuis notre serveur : ni nom, ni compte, ni appareil. Même chose pour la longueur d'une route (deux points). Pour que plus rien ne parte du tout, il faudrait notre propre service de cartes.

## Ordre de pose (COORD2)
1. migration `20261224000100_adressen_server_1224.sql` (trois tables fermées à tous les comptes, trois fonctions pour le serveur seul ; inverse dans supabase/rollback) ;
2. fonction Edge `adressen` : `index.ts` **et** `regeln.js` ;
3. un essai sur le staging avec une adresse de chantier ;
4. la clé. **Jamais la clé avant la fonction** : l'app dirait « Die Karte antwortet gerade nicht ».

Limites : une demande par seconde et par service, 300 neuves par compte et par heure. La fonction n'accepte que ces trois services et ces formes de questions, elle n'est pas un passage ouvert. Un refus n'est jamais gardé.

## À décider
Nominatim demande qu'un programme se nomme et donne un contact. La fonction dit « josan-adressen/1 », comme `kartenlink`, sans adresse de contact. À COORD2 ou au Chef de dire s'il en faut une.

## Preuves
5 essais de bout en bout (geo.js et regeln.js en vrai), 4 en base PGlite (fermeture, oubli, file, inverse), 474 voisins verts UTC et Berlin. Sur la grande série (8 458), 8 rouges déjà sur la base ; mes 2 (classes des tables, liste des migrations) sont réparés. **Pas essayé : la fonction Edge en marche (Deno), les vrais services.**

# lauf.js : arrêt après trois échecs de réseau
**`c4/h98-lauf-1224` @ 5be330159f5**, un seul commit, base c4/h98-suite-1224 (contient abad7f0c93c), sans clé (accord de COORD2). 101 ordres, réseau tombé après le 10e : 13 demandes au lieu de 101 ; au passage suivant les 91 manquants partent, une fois chacun. Un trou d'un ou deux, ou un refus du serveur, n'arrête rien. 1 243 voisins verts UTC et Berlin ; deux rouges de la base (motorteile, steuerung).

# À savoir pour la tête
- `node scripts/ablaeufe-1216/rassembler.mjs` ajoute aujourd'hui un Ablauf (« material_repository ») au registre. Mes deux lots réunis l'ont apporté sans le vouloir, et cela rend rouge `motor-id-1217`. Correction : 1698d7e241c et 122a7e33ebd remettent les deux fichiers (CATALOGUE-RASSEMBLE.md, ablaeufeV2_1216.gen.json) de la base.
- Sur 55c4988151f, la liste NACH de `vertretung-pglite` manque huit migrations (500000, 640000, 641000, 647000, 648000, 649000, 652000, 653000) et en a une en trop (150700).
- `planspiel_fassung` trop lent (2) : cause déjà trouvée par SRV2 (149000 avait annulé 629000), réparée par 20261223665000, dans la tête.

# La frappe dans l'Anfrage Kraftstoff

`c4/h98-tank-frappe-1224` @ f477ba979d5, base c4/h98-naechste-1224 @ 802bae9121a. Clé `fix:tank_adressen_bekannt_1224`, éteinte, aucune migration.

À la frappe, l'app propose d'abord les adresses déjà lues sur l'appareil : Schichten et Baustellen (aussi par leur nom), logement d'aujourd'hui, demandes d'avant, départ. photon seulement si rien ne correspond, après 0,9 s sans frappe.

| App montée, Mitarbeiter, 390 | Éteinte | Allumée |
|---|---|---|
| la rue ou le nom d'une Baustelle connue | 1 demande au dehors | **0**, l'adresse est proposée |
| une adresse inconnue | 1 | 1 |

**Limite** : la fiche exige une rue et un numéro. Une Baustelle « Bahnhof X » n'est donc pas proposée, et la frappe part encore au dehors. Les véhicules n'ont pas d'adresse dans l'app.

# Fahrgemeinschaft : l'erreur rouge du service de cartes

`c4/h98-karte-ruhig-1224` @ 2d3c9e473f1, base 87c0118d07a. Clé `fix:karte_ruhig_1224`, éteinte, aucune migration. Relu aussi : 20261224000500 (fiche, essais, inverse) est bon, 9 essais en base verts.

**Le service** : photon.komoot.io, demandé quand nominatim ne connaît pas l'adresse. **La distance qui ne venait jamais** : après trois refus de suite, l'app arrêtait ; une bonne adresse derrière trois adresses vagues n'était jamais cherchée.

| App montée, les deux services refusent | 1re ouverture | 2e | 3e |
|---|---|---|---|
| avant : demandes, erreurs rouges | 9 | 9 | 9 |
| clé allumée (avec la mémoire commune) | 2 | **0** | **0** |

Après un refus, l'appareil laisse le service tranquille 10 min, puis 1 h, 6 h, 24 h. L'écran le dit une fois. **Reste** : une ligne rouge est encore possible après chaque pause, au plus une par jour et par service ; c'est le navigateur qui l'écrit.

# Morgen-Digest

`c4/h98-digest-zahl-1224`, base 87c0118d07a, sans clé. Le titre ne porte plus de nombre. La phrase dit « Zeilen · Fälle », « Nicht in der Warteschlange » porte le sien.
