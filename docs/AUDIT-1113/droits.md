# AUDIT 1113 — lot DROITS, cœur des droits côté client (M2.a2-droits, 13.11.2026)

Lecture seule. Rien n'est corrigé dans `src/`, aucune migration. Code audité : `a/train36-1112` @ee18deeb2c.
Données inventées. Aucun nom de personne, aucune donnée de paie.

Question : un profil peut-il voir ou faire plus (ou moins) que son rôle côté client, et le client est-il d'accord avec le serveur ?

## 1. Ce qui a été lu, et comment

| Fichier | Lignes | Lu |
|---|---:|---|
| src/lib/rechte.js | 202 | en entier |
| src/lib/rechteSpeicher.js | 127 | en entier |
| src/lib/rechteLive.js | 24 | en entier |
| src/lib/rechteKatalogEinmal.js | 15 | en entier |
| src/lib/rechteModulKarte.js | 117 | en entier |
| src/lib/rechteModule.js | 148 | en entier |
| src/lib/recht-gedaechtnis.js | 177 | en entier |
| src/lib/kvLeseRecht.js | 113 | en entier |
| src/lib/treffpunktRecht.js | 32 | en entier |
| src/lib/roles.js (lien) | 1901 | parties qui lisent la table : l.1, 555-580, 825-876, 966, 1005, 1061, 1754-1901 |
| src/lib/rechteKatalog.js (lecture seule, jeton M2.s-droits37) | 263 | l.1-30, 78-95, 165-263 |
| Serveur | — | `hat_recht`, `authorize`, `rollen_von` (C14), `rechte_setzen`, `app_state_schreibbar`, `app_state_lesbar`, `app_state_lesematrix`, `ansicht_rechte`, `rechte_katalog` |

Mesure serveur : un monde PGlite (toutes les migrations + seed, puis la photo des droits de prod `supabase/baseline/rollenrechte-produktion.json` du 03.11, comme `m2-s-droits/_welt.js`), relu table par table et croisé avec les tables du client (`MODUL_KARTE`, `ANSICHT_BRAUCHT`, `rechteKatalog()`, `STATE_GANZ_RECHTE`). Scripts de mesure non commités (jetables).

## 2. FICHES

| Id | Gravité | Où | Ce que fait le code | Ce qu'il devrait faire (exigence) | Scénario | Banc | Rouge aussi sur a5949920d9 (prod) ? |
|---|---|---|---|---|---|---|---|
| **FAUTE-A2-droits-01** | **MAJEUR** | src/lib/rechte.js:22-31 ; src/lib/baustelleCascade.js:3182 (appel l.2011) | `hatRecht(name)` sans profil juge `AKTUELL`. `AKTUELL` n'est posé que par `setRechteProfil()`, qui n'a **aucun appelant** dans `src/` : `hatRecht(name)` est toujours faux. `adresseNurRechtGesperrt()` l'appelle ainsi : sous EIN, le verrou est fermé pour tout le monde. | Juger le profil de la session (le `drole` de l'appelant, comme les autres portes). Exigence : en-tête L-REFUS-6, baustelleCascade.js:3165-3172 : « Avec le droit, ou sous AUS : comme avant, mot pour mot ». | `read_from["stammdaten.adresse_nur_recht"] = "ein"`. L'Administrator (qui porte `baustellen.adresse_bearbeiten`) supprime un chantier : l'adresse reste au carnet, le rendu dit `adresseBehalten: true`. Le banc existant (l-refus-6/w4-kaskade-adresse-ohne-recht) ne le voit pas : il remplace `hatRecht` par un double et passe `darf` à la main. | `src/__tests__/m2-a2-droits/a2-droits-01-adresse-ohne-profil.rouge.test.js` : 3/3 ROUGES, tentatives sortantes : 0 | **OUI** (3/3 rouges) |
| FAUTE-A2-droits-02 | mineur | src/lib/kvLeseRecht.js:65 | `STATE_GANZ_RECHTE["state:verwaltung"]` = `verwaltung.daten_lesen | schreiben.abschluss`. | Le miroir doit suivre la lesematrix du serveur, qui vaut `dokumente.medizinisch.select` depuis 20261106120500 l.177-180 (mesuré dans le monde PGlite). L'en-tête du fichier l'exige : « Kommt ein Schlüssel oder ein Recht hinzu, gehört es hierher ». | Un profil avec `verwaltung.daten_lesen` sans le médical (Lohn, EL, TL) reçoit la projection ; si elle est vide, la bande dit « Lesefehler » au lieu de « eingeschränkte Sicht ». Effet : la bande seulement (seul lecteur : OfflineLeiste.jsx:230). Le banc gardien `k4/quelle-fehlt-lesematrix` compare à 20261029180500 seulement : il reste vert malgré l'écart. | — (mineur) | non mesuré |
| FAUTE-A2-droits-03 | mineur | src/lib/rechteKatalog.js:91 (lecture seule ici) | `sonder.verdienst_eigen` : standard du code = `["mitarbeiter"]`, et **aucun code ne lit ce droit**. | Décision du propriétaire ② (20261028030100 l.9-12) : « Mitarbeiter sieht keine eigenen €-Beträge ». La matrice affiche le salarié comme « Standard » et le Haken ne change rien. | L'Administrator coche ou décoche ce droit dans « Alle Rechte » : l'écran du salarié ne bouge pas (Haken mort). | — | non mesuré |
| FAUTE-A2-droits-04 | mineur | src/lib/rechteSpeicher.js:84-89 + rechteKatalog.js:253 (repli) ; roles.js:570 | Tant que la table n'est pas lue (premier login sur l'appareil, lecture en échec sans table gardée), chaque porte prend le standard du CODE. Ce standard est celui des migrations, pas celui de la prod : mesuré, le QM a dans le code `ansicht.lohn`, `lohnauto`, `lohnmonat`, `loehne`, `diagnose`, `gfcockpit`, `koord`, `todosall`, `finanzen`, `rentab`, `statzuord`, `statkosten`, `defizit`, `speicher` ; la photo de prod ne les lui donne pas. | « kein sichtbarer Menüpunkt ohne Recht » (rechteSpeicher.js:27-28). | QM, premier login, réseau lent : le menu montre Lohn et Diagnose jusqu'à la lecture de la table (ou toute la session si elle échoue). Le serveur masque les montants (lohn.select absent) : pas de fuite de montant, un menu de trop. | — | non mesuré |
| FAUTE-A2-droits-05 | mineur | src/lib/recht-gedaechtnis.js:99-118 ; appelants lib/lohnsaetze.js:327, 336, 379, 399, 473, 491 | Tout échec compte, panne réseau comprise : après 7 échecs d'affilée (≈ 30 min de panne), le domaine est fermé pour la session. Un refus 42501 reste retenu même si l'Administrator rend le droit en direct (`rechte_setzen`, temps réel). | L'en-tête dit « une panne réseau d'une minute ne condamne pas la journée » (l.86-87) et « un refus de droit ne réussira jamais pour ce profil » (l.7) — faux depuis W4 (droits réglables en direct). | Verwaltung sur tablette, 30 min sans réseau le matin : jusqu'au rechargement, la copie en lignes (`mitarbeiter`, barèmes) ne suit plus ; le bloc KV part toujours (les écrans le lisent). | — | non mesuré |
| FAUTE-A2-droits-06 | mineur | src/lib/rechteModule.js:112-118 (et 109-110) | « Kein » ou « Lesen » sur un module dont le domaine d'écriture est partagé (koordination ×4, fuhrpark ×11, verwaltung ×7, lohn ×4, bestaetigung ×2) ne retire jamais le domaine, même si TOUS les modules qui le partagent passent à « Kein » dans la même Vorschau (chacun voit l'autre encore en écriture). | Le choix de l'Administrator (« Kein ») doit produire « Kein » quand tous les modules du domaine le demandent. | Mettre Koordination, Alle Aufgaben, Überwachung et Aufgaben à « Kein » : après Speichern, les quatre reviennent en « Schreiben » (seul un hinweis le dit). | — | non mesuré |

## 3. VU, JUSTE (une ligne chacun)

- rechteSpeicher.js:84-89 `liveRollen` : table lue → la table seule ; droit du catalogue sans ligne → `[]` (personne), jamais le standard — vu, juste (K3-D2).
- rechteSpeicher.js:62-75 `setRechteZeilen` : liste vide ou illisible n'efface jamais vers « personne » — vu, juste.
- rechteSpeicher.js:122-127 `ansichtOffen` ↔ serveur `ansicht_rechte` : mesuré, mêmes droits par vue ; les seuls écarts (lohn, lohnauto, lohnmonat, loehne, medizinisch) sont les droits KOPPLUNG_NIE, filtrés des deux côtés — vu, juste.
- rechteModulKarte.js : toute vue des menus (`DISPO_ALLOW`) a une ligne dans `MODUL_KARTE` (mesuré : 0 vue sans carte) — vu, juste.
- rechte.js:64-81 `rechteLaden` : lecture par pages (max-rows), la plus ancienne ne recouvre jamais une plus récente (`LESUNG_NR`/`GESETZT_NR`) — vu, juste.
- rechte.js:97-116 table gardée dans l'appareil : liée au compte, jamais à la place d'une lecture réussie, table partielle (MA) jamais servie à une session qui lit tout — vu, juste.
- rechte.js:131-170 `starteRechte` : aucune requête sans session (anon n'a aucun GRANT), une lecture en vol sert login et getSession, déconnexion = retour au standard — vu, juste.
- rechte.js:184-191 `rechteSetzen` : une relecture en échec n'est pas un échec de l'écriture ; le serveur juge tout (rechte.write, admin seul, dernier rôle, auto-verrouillage) — vu, juste ; côté client `DARF_RECHTE_AENDERN = ["master"]` (roles.js:1754) = serveur — vu, juste.
- rechte.js:60-62 interrupteur `rechte_ma_eigene` : la prod n'a aucune ligne `mitarbeiter` dans role_permissions ; AN, la session MA lit 0 ligne et prend le standard du code. Seul droit du code avec « mitarbeiter » : `sonder.verdienst_eigen`, qu'aucun code ne lit (fiche 03). Effet nul aujourd'hui — vu, juste.
- rechteModule.js `modulAenderungen` : master non modifiable, droits `unentziehbar` gardés, KOPPLUNG_NIE jamais posé par « Lesen » ; `fest()` prend le catalogue du serveur avant celui du code — vu, juste.
- Écarts `unentziehbar` serveur/code (lesen.bilanz.*, lesen.thema.* : master au serveur ; schreiben.chat_gruppen : chefin dans le code seul) : l'écran fusionne le catalogue du serveur (katalogZusammen) et `rechte_setzen` refuse de toucher l'Administrator — vu, sans effet.
- rechteKatalogEinmal.js : une lecture partagée, oubliée en cas d'erreur ; les autres tables passent telles quelles — vu, juste.
- rechteLive.js : la racine Dispo rend à chaque pose de la table et à chaque réponse médicale — vu, juste.
- recht-gedaechtnis.js:156-164 `kontoMelden` : la mémoire des refus tombe au changement de compte, tient au rafraîchissement du jeton — vu, juste (hors fiche 05).
- kvLeseRecht.js : « false » seulement si chaque droit de la ligne est connu et absent ; n'arrête aucune requête (le serveur juge) — vu, juste ; `state:notation` et `state:fuhrpark` = lesematrix du serveur (mesuré) — vu, juste.
- treffpunktRecht.js : AUS = `true`, comportement d'avant ; EIN = master, chefin, unterkunft, kraftstoff. Pas de garde serveur : CONNU, écrit dans docs/schalter/plan-treffpunkt-nur-uk-kraft.md (« Kein Server-Tor ») — vu, juste (connu).
- roles.js:1807 `schreibRollen` : la table juge `schreiben.<bereich>` ; la surcharge des Stammdaten n'est plus qu'un repli sans table — vu, juste.
- roles.js:874 `einladeRollen` ↔ edge admin-accounts l.384 (`hat_recht_fuer('sonder.mitarbeiter_einladen')`, même repli) — vu, juste.
- Union des rôles : le serveur unit `rolle`, `drole` et `droles` (`rollen_von`) ; l'écran juge le profil choisi. CONNU (C14, 20261031123730, interrupteur `rechte_nur_aktives_profil`, AUS) — non refait.
- src/data/kvTabellenLesen.js (porte `kv_tabellen_lesen*`) : le client ne juge aucun droit ; clé refusée = absente de la réponse, chemin ordinaire ; tampon vidé au changement de compte — vu, juste.

## 4. Ce qui n'a pas pu être lu, et pourquoi

- Le contenu réel de `role_permissions` en prod après le 03.11 : la seule source du dépôt est la photo du 03.11 (`rollenrechte-produktion.json`). Fiche 04 mesurée sur cette photo ; prod non interrogée (pas indispensable).
- roles.js : lu seulement là où il lit la table des droits (1901 lignes, le reste est hors question).
- Écrans RechteMatrix.jsx et ModuleJeProfil.jsx : composants, hors des 9 fichiers ; leur logique est dans rechteModule.js (lu).

## 5. Compte

BLOQUANT 0 · MAJEUR 1 · mineur 5. Banc rouge : 1 fichier, 3 cas, rouge aussi sur la prod.
