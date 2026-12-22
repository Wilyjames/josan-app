# planspiel:ville_modi_1222 — Planspiel : les modes de l'écran Zwilling et le poste de direction, dans la ville (COMPTE 4 · K12, 22.12.2026)

**Clé** : `read_from["planspiel:ville_modi_1222"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspiel1215/host/plan1222/ville-modi/tor.js` (`villeModiAn`), par le branchement commun du compte 4 (`host/plan1222/compte4/lots/ville-modi.js`).
Le paquet s'appelle « ville-modi » ; la clé porte un `_` : la forme des clés (`scripts/messung-schalter-manifest.mjs`) refuse le tiret.

**Retour / Rückweg** : « aus » ou absente → aucun module n'est chargé, la ville d'hier à l'octet.
Retrait complet : supprimer `host/plan1222/ville-modi/` et `host/plan1222/compte4/lots/ville-modi.js`.

**Pourquoi** : ordre du Chef (22.12) — toutes les fonctionnalités de V1 et de V2 sont dans la ville. Concept V2, 10.1 à 10.4 et 10.7.

## Ce que fait la clé AN

La ville reste l'écran principal ; rien n'est retiré. Un bandeau dans l'en-tête : **Lage · Unternehmen · Karte · Szenarien · Organisation**.
Un mode met son poste en tête du panneau existant (« Überblick », ou « Was wäre, wenn? » pour Szenarien) et allume les vrais bâtiments.
Fermer le panneau, poser une autre question ou toucher le mode une seconde fois rend la ville d'avant.

- **Lage (10.2)** : heures à clarifier de l'horizon choisi, sources non lues par leur nom, frise Rückblick à 90 Tage avec ce qui a
  vraiment été lu, Einsatzzusagen blockiert / fragil / bereit / zu prüfen, et la décision choisie (rôle, conditions, temps restant, responsable, relais, gestes).
- **Unternehmen (10.3)** : services des 24 heures, points uniques de rupture, options qui expirent, changements depuis la dernière visite.
- **Karte und Abhängigkeiten (10.3)** : liens entre les Baustellen et les bâtiments qui tiennent leurs conditions ; filtres ; points de départ et trajets ; liste.
- **Szenarien (10.3)** : la question métier d'abord ; bandeau permanent « Simulation · keine Änderungen am Einsatzplan », aussi dans le bâtiment ouvert.
- **Organisation (10.3)** : lieux et écrans du travail, et ce que chaque profil tient.
- **Mein Platz (10.4)** : en tête du panneau existant, le rôle du jour, l'objectif du jour, la suppléance (durée, périmètre, retour), trois actions au plus
  (seule une alerte obligatoire urgente passe outre ; le reste dans « Alle anzeigen »), « Im Blick behalten » ; un zéro dit son périmètre, une lecture incomplète dit
  « Noch nicht vollständig geprüft ». Une action choisie montre son chemin sur la carte ; son verbe ouvre l'écran existant avec le cas. Pas pour le profil Lohn.
- **Droits** : un geste n'est offert que si le profil ouvre déjà l'écran (`ansichtenVon`, lib/roles.js).
- **10.1** : chaque mode a sa porte vers le grand écran existant ; au retour, mode, filtres et position de lecture reviennent.
- **Lien vers un cas (10.1)** : « Link kopieren » dans la décision ; il rouvre le jour, la Baustelle et la Schicht (`?v2fall=` de la V2, sous la forme `/?ort=…` que
  la coque ouvre à froid, puis l'onglet Planspiel). Un lien périmé montre l'état actuel et ce qui a changé ; un cas invisible ne rend aucun libellé.
- **10.7** : période non lue → « nicht gelesen », jamais la valeur d'une autre période. Pendant une relecture, la dernière valeur datée
  reste, avec « wird neu gelesen ». Szenarien : ce qui a changé depuis la simulation et ce qui reste valable (`v2/anschluss/seitSimulation.js`). « Womit gerechnet? » :
  la règle, l'heure de chaque lecture, ce qui a servi. L'échec partiel d'une exécution n'a pas de place ici : les modes n'exécutent rien.

## Sources (aucune écriture, aucune migration)

Einsatzzusagen : `lesen/engagement1221.js` sur les semaines déjà lues par la ville. Ausfallpunkte, Fahrten, Fristen :
`src/modules/v2/ansicht/zwilling/reel.js`, avec son filtre de droits ; une seule lecture serveur, `zwilling_buero_offen_lesen`, celle de
l'écran Zwilling, au premier « Unternehmen » ou « Karte ». Dans le navigateur : l'empreinte « letzter Besuch » (localStorage) et l'état du
retour (sessionStorage). « Mein Platz » : la part de la personne déjà lue par la ville, les règles de
`v2/ansicht/mz/modell.js` et `v2/audit104/erster.js`, et les objectifs du jour par la porte de l'écran d'aujourd'hui (`tagesbericht/zieleQuelle.js`).
Aucun montant, aucune paie.

**Dépend de** : `planspiel:baustellen_1218` (les maisons marquées), `planspiel:konzept_engagement_1221` et `planspiel:konzept_zeit_1221`
(chaîne et état des sources) ; sans elles, ces lignes disent « nicht gelesen ».

## Standardwerte
Horizon au départ : 7 Tage. « Bald » : 48 Std. et services : 24 Std. (`reel.js`).

**Profil** : profils du bureau avec Planspiel ; les droits restent ceux des lectures et des écrans ouverts.

**Empfehlung: an**

**Bancs** : `host/plan1222/ville-modi/__tests__/` (UTC et Europe/Berlin).
