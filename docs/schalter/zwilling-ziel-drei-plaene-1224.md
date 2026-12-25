# zwilling:ziel_drei_plaene_1224 — « Ein Ziel, drei Pläne » (ZWILLING-SMART-4, T4, 24.12.2026)

**Clé** : `read_from["zwilling:ziel_drei_plaene_1224"] = "an"` — **livrée AUS** (absente). Client seulement ; aucune migration.
Modules : `src/modules/zielPlan1224/`. Moteurs appelés, aucun nouveau : `v2/ziel/lesen/realZustand.js`, `v2/ziel/rbPruefer.js`, la recherche de la maison (`sucheFuer()`), `v2/anschluss/gesamtEcht.js`, `v2/ziel/rahmen.js`.

**Retour / Rückweg** : « aus » ou absente → rien n'est monté, rien n'est calculé ; les écrans d'hier, à l'octet.

## Le défaut

« Ziel suchen » compare trois variantes sur le plan de la semaine, mais ne rend que des heures et un état : ni les personnes ni les Schichten d'un plan ne sortent, donc rien ne peut être pris. Un chantier neuf (« Baustelle X, 12 Leute, KW 2 ») ne se demande nulle part.

## Ce qui change, clé allumée

Lot 1 (ce commit) : le calcul. `dreiPlaene(stand, { heute, ziel, rolle })` :

- le but devient un mandat : une Schicht par jour de la KW pour le chantier, équipe entière. Ce qui n'est pas dit (heures, jours, fonctions) vient du plan lu et sort comme « Annahme », modifiable ;
- trois plans au plus, différents par leur équipe : « Sparsam » et « Robust » de la recherche, puis la même recherche avec un départage (`mandat.vorzug`) : « Festes Team », « Fahrzeug zuerst », « Gleichmäßig verteilt », « Erfahren ». Moins de trois plans différents : la phrase le dit ;
- chaque plan est complet : par jour les personnes (identifiant, fonction, titre « gültig » ou « offen », repos avant et après), les postes tenus par un renfort externe, véhicule, lit et matériel jugés par le moteur avec CETTE équipe, le coût pour qui a le droit des montants (`sonder.gewinn_sehen`) ;
- la semaine du but n'est pas chargée : « nicht gelesen », la semaine manquante est nommée (l'écran la charge lui-même, lot 2).

Le plan tenu reste en place : le juge du personnel refuse une personne déjà prise, absente, sans titre ou sans 11 Std. de repos.

Lot 2 : la page calme `DreiPlaene1224.jsx` — le but en une ligne, A, B, C côte à côte (l'un sous l'autre au téléphone), un chiffre fort par plan, « Wer an welchem Tag », « Ziel ändern » et « Wie gerechnet wurde » repliés. Le calcul vient après l'affichage, un plan par tour.

Lot 3 : un « Ja », un « Rückgängig » (`uebernehmen.js`). « Plan B übernehmen » montre d'abord ce qui sera écrit (chantier, semaine, jours, heures, équipe, ce qui reste ouvert). « Ja, eintragen » pose UN Kasten avec l'équipe par UNE écriture de la semaine, relue au serveur dans la file d'écriture ; si le plan n'est plus celui que le calcul a vu, ou si le mois est clos, rien ne s'écrit et la raison se lit. « Rückgängig » enlève ce Kasten s'il est resté tel que posé et s'il est encore le dernier ; sinon il le dit et ne supprime rien. Trace au Verlauf (`schichten_angelegt`, `schicht_geloescht`, « über den Zwilling »). Un poste tenu par un renfort externe reste une ligne ouverte. Les personnes ne sont prévenues qu'avec « Plan senden » ; lit, véhicule et trajet se saisissent après (dit sur la carte).

Lot 4 : Wily (`wily.js`). « Baustelle X, 12 Leute, KW 2 » dit ou écrit à Wily : la même fonction `dreiPlaene` répond par trois phrases (A, B, C) et trois réponses à toucher « Nimm Plan A/B/C ». « Nimm Plan B » montre la carte de ce qui sera écrit ; le « Ja » de Wily passe par la même porte que la page (`zielPlanUebernehmen`), son « Rückgängig » par la même porte de retour. Trois lignes ajoutées dans `assistent/voll1224/haus.js` et `lib/assistent/widerruf1224/haus.js`. Les moteurs ne sont chargés qu'à la demande.

Lot 6 (T6) : la trace du « Ja » au Verlauf porte aussi `geplant` (par jour, les identifiants posés, aucun nom), pour le prévu → réel de `zwilling:ein_gedaechtnis_1224`.

La semaine du but se charge toute seule (`wocheLaden.js`) : si elle n'est pas en mémoire, la page la relit elle-même par la porte du plan (lecture seule), sans bouton. Semaine jamais créée : dit (« … noch nicht angelegt »), rien n'est inventé ; lecture tombée : dit, avec « Noch einmal ».

Anfahrt (`anfahrt.js`) : chaque plan porte la route de ses personnes jusqu'au chantier (« 351 km in der Woche · weiteste 90 km · 2 ohne Strecke »), avec la lecture de distance du Wochenplan (`planenSmart/planung/saetze.js#entfernung` sur `state:distanzmatrix`), remise par l'hôte : aucun second calcul. L'adresse du chantier vient du but (« Ziel ändern ») ou d'un Kasten qui porte déjà ce chantier. Route pas calculée, adresse absente, matrice pas lue : dit, jamais zéro.

Matériel dans le même « Ja » (décision COORD 24.12, b) : si le chantier a déjà tourné, ce qu'il a porté alors (par article, la quantité la plus fréquente par jour, jamais un destinataire) est écrit dans le Kasten lui-même (`mat`), par la même écriture ; le même « Rückgängig » enlève tout. L'empreinte du Kasten porte le matériel : modifié entre-temps, le retour refuse au lieu d'effacer en silence. Chantier neuf : rien n'est inventé.

Lit réservé en silence (décision COORD 24.12, c) : `unterkunftBelegen` accepte `still` ; le séjour est écrit et compté, aucune cloche ne part, et les écrans de la personne ne le montrent pas encore (`unterkunft/stilleBetten.js`). « Plan senden » l'annonce à qui vient de recevoir son plan (clé allumée ; éteinte : rien n'est lu). Repris avant l'envoi : la personne n'en sait rien. Si l'annonce est refusée, l'écran nomme les personnes. Avant d'éteindre la clé, envoyer les plans déjà pris : sinon leurs lits restent muets. Preuve : `unterkunft/__tests__/stille-betten-1224.test.js`.

Les lits dans le même « Ja » (`betten.js`) : qui a besoin d'un lit vient de la règle de la maison Unterkunft (`ukBedarf`) ; la maison proche avec de la place vient de `haeuserInDerNaehe` ; une maison « loin ou inconnue » n'est jamais prise. La carte montre les maisons avant le oui. Un refus reprend tout en ordre inverse et l'écran nomme le pas (« Unterkunft: … »). « Rückgängig » rend les lits puis le Kasten ; si le Kasten a changé, rien ne bouge. Le même chemin sert la page et Wily. L'adresse du chantier, si elle est connue, entre dans le Kasten. Preuve : `zielPlan1224/__tests__/betten-1224.test.js`.

Les trajets dans le même « Ja » (`fahrten.js`) : seulement des Vorschläge, par la porte existante `fahrtenPlanen` (`fest: false`), calculés après les lits. Aucune personne n'est prévenue ; le bureau Fahrgemeinschaft les voit et les confirme. Un refus reprend trajets, lits et Kasten, et l'écran dit « Fahrten: … ». Ordre du « Ja » : Kasten et matériel, lits, trajets ; « Rückgängig » dans l'ordre inverse. Preuve : `zielPlan1224/__tests__/fahrten-1224.test.js` (vraies portes).

Différence des plans : chaque plan dit en une ligne ce qui le distingue (personne, véhicule, euros selon le droit, sinon route), par `src/lib/planUnterschied1224.js`, la même fonction que « Der beste Plan » de la ville.

Le calcul hors de l'écran (`hintergrund.js`, `dreiPlaene.worker.js`) : les trois plans se cherchent dans un Worker, à la page comme chez Wily ; l'écran reste vivant. Un but changé ferme le calcul d'avant. Sans Worker ou en panne : le même calcul dans la page. Le droit aux montants est jugé par la page, et le Worker masque avant de rendre. Preuve : `hintergrund-1224.test.js` (même résultat à l'octet, dans un vrai Chromium ; un seul fichier, jamais l'app entière).

Chez Wily : « Mach mir einen Plan für 30 Mann in <Ort> » (semaine facultative : la semaine prise est dite), « Baustelle X, 12 Leute, KW 2 », puis « Nimm Plan B », « Mach es rückgängig ». Les trois plans sont trois lignes calmes : le nom, les heures, la différence ; ce qui est pareil partout est dit une fois. Preuve : `wily-1224.test.js` et le parcours dans l'app montée `scripts/planspiel-direkt-1223/ziel-wily-1224.mjs` (1440 et 390), qui a trouvé un vrai défaut : les boutons « Nimm Plan … » étaient emballés deux fois et faisaient tomber le bloc de Wily.

« Ziel suchen » commence par ce qui manque (25.12, `offeneZiele.js`) : chaque chantier avec des places ouvertes dans les 7 jours qui viennent est un bouton (jours, heure, nombre) ; un appui, et A, B, C se calculent pour ces places-là. Le plus proche est déjà choisi ; « Neue Baustelle » reste. Après le « Ja », « Weiter mit einem anderen Ziel ». Clé allumée, la carte des trois variantes à lire et sa « Störung » ne s'affichent plus ; la nuit la plus tendue et la Strategie restent dessous. Dans l'onglet calme (`zwilling:ruhe_1224`), la page est en haut, une seule fois. Une des deux semaines pas en mémoire : relue une fois, sinon nommée. Preuve : `offene-ziele-1225.test.js`, `host-1224.test.jsx` et `scripts/planspiel-direkt-1223/ziel-offen-1225.mjs` (app montée, 1440 et 390).

Qui planifie (25.12, ordre du Chef de 13:18, clé `planung:nur_einsatzleitung_1225`) : le « Ja » et le « Rückgängig » de cette page et de Wily sont à l'Einsatzleitung et à l'Administrator. Un autre profil qui écrivait le plan (la Geschäftsführung) voit les mêmes trois plans, avec « Das entscheidet: Einsatzleitung. » et « Plan B vorschlagen » : son choix part comme tâche à l'Einsatzleitung (chantier, semaine, heures, équipe par jour), le Wochenplan ne change pas, « Rückgängig » la reprend tant que personne n'y travaille. La porte relit le profil au moment du oui. Clé éteinte : comme avant. Preuve : `zielPlan1224/__tests__/vorschlag-1225.test.jsx`.

## Ce qui ne change pas

Rien n'est écrit sans « Ja ». Aucun nom ne sort du calcul (la page lit les noms dans la liste déjà chargée). L'Anfahrt est une distance (aller simple), pas encore un coût ni un temps.

## Essais

`src/modules/zielPlan1224/__tests__/` : `drei-plaene-1224.test.js`, `uebernehmen-1224.test.js`, `drei-plaene-1224-chromium.test.js`, `host-1224.test.jsx`, `wily-1224.test.js` (monde inventé, dépôt du plan en mémoire) : trois plans différents et complets ; personne prise deux fois, repos tenu ; le même jugement que « Neue Baustelle: ab wann geht ein ganzes Team? » ; montants cachés sans le droit.

Le parcours dans l'app montée (24.12., `scripts/planspiel-direkt-1223/ziel-ja-1224.mjs`, monde inventé, 1440 et 390) : but → Plan B → « Ja » → lits réservés en silence et Vorschläge → « Rückgängig » ; puis « Ja » → « Plan senden » → chaque personne apprend son lit une fois → « Rückgängig ». Ce qu'il a fait corriger :
- Rien ne se planifie dans le passé : les jours d'hier et la Schicht d'aujourd'hui déjà commencée sortent du but, et la page le dit ; le week-end, sans jour dit, c'est la semaine qui vient.
- Le volet « Ziel ändern » reste ouvert pendant le calcul ; il reste là aussi quand la semaine n'est pas encore dans le Wochenplan.
- Un lit réservé mais jamais annoncé se reprend aussi le jour même ; annoncé et commencé, il demande un Auszug, comme avant.
- « Rückgängig » après « Plan senden » suit la règle du Wochenplan : la demande de confirmation tombe, l'avis « nicht mehr eingeplant » va à qui avait confirmé, et la page dit combien de personnes l'apprennent ou non. Confirmations illisibles : rien n'est repris.
- L'annonce du lit couvre toute la semaine de Berlin, dimanche compris.
- « Rückgängig » ne fait plus sonner « Unterkunft-Bedarf offen » au bureau pour un chantier déjà reparti : sous la clé, le gardien de l'Unterkunft attend quatre secondes de calme avant de parler. Un vrai besoin sonne donc quatre secondes plus tard ; clé éteinte, rien ne change.

Un service qui tombe pendant le « Ja » (25.12., `wartet1225.js`, sonde `scripts/planspiel-direkt-1223/ziel-503-1225.mjs`) : l'écriture des lits ou des trajets attend alors sur l'appareil et part toute seule. Avant, la page disait quand même « Reserviert ». Maintenant la ligne dit « Noch nicht gesendet: … », regarde la file, relit le serveur quand elle est vide, puis dit « Reserviert » ou « Nicht auf dem Server angekommen ». « Rückgängig » dit aussi ce qui n'est pas encore reparti. Une place de voiture encore en attente ne demande plus de l'inscrire soi-même (ce serait deux fois).

Un lit ou un trajet refusé pendant le « Ja » (25.12.) : la page nomme l'étape et offre deux boutons, « Noch einmal versuchen » et « Ohne Unterkunft eintragen » (ou « Ohne Fahrten eintragen »). Rien n'est inscrit à moitié sans que ce soit dit.

Le but en une phrase (25.12.) : sans semaine dite, si celle-ci n'a plus rien à planifier, la page et Wily prennent la suivante et le disent (« Annahme: KW 53 …, denn in dieser Woche ist es dafür schon zu spät »). Une semaine pas encore en mémoire : Wily la lit lui-même, comme la page.

L'Anfahrt en argent (25.12.) : sous les kilomètres, « etwa 595 € Sprit hin und zurück, wenn jeder selbst fährt », avec la règle du Kraftstoff (`betragVorschlag`), Verbrauch et Preis des Stammdaten. Seulement avec le droit de voir les montants, sinon le montant n'est pas dans le résultat. Verbrauch ou Preis absent : nommé. La durée du trajet n'est enregistrée nulle part : la page le dit, rien n'est estimé.
