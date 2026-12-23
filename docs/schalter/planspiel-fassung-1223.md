# planspiel:fassung_1223 — Planspiel : la nouvelle Fassung, servie par l'app derrière la connexion (ordre du Chef, 23.12.2026)

**Clé** : `read_from["planspiel:fassung_1223"] = "an"` — **livrée AUS** (absente). Lue par le client seulement :
`src/modules/planspiel1215/host/schalter.js` (`fassungAn`), appelée par `host/PlanspielTor.jsx` (`PlanspielReiter`).

**Profil** : Nur die Leitung (Geschäftsführung und Administrator) sieht den Knopf und liest die Daten; alle anderen Profile sehen den Bildschirm wie vorher.

**Pourquoi** : le Chef (23.12.) : « ce que tu changes tu mets directement cette version en production », « la dernière version va
directement en prod ». La Fassung du Planspiel (la ville complétée, les neuf moteurs, les vraies données) est une page à elle :
`/planspiel-fassung/` (`public/planspiel-fassung/`). Elle ne remplace pas l'onglet « Planspiel » d'aujourd'hui ; elle s'ouvre à côté.

## Ce que fait la clé AN

- Dans l'écran « Mein Zwilling | Planspiel », sous les deux onglets, un bouton **« Neue Fassung des Planspiels öffnen »**
  (`data-geste="planspiel-fassung-oeffnen"`), pour la Leitung seule : le droit `sonder.vollzugriff`, jugé comme la Zentrale
  (`rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG)`).
- Le bouton ouvre `/planspiel-fassung/` dans le même onglet. La page ne porte que son CODE (fichiers statiques, CSP de l'app
  inchangée : aucun script en ligne). Ses données sont lues par le passage `/planspiel-fassung-laden`
  (`src/modules/planspielFassung/`, route de `src/router.jsx`) : il exige une session, lit les trois blocs de la version dans
  `public.planspiel_fassung` avec le client de l'app, les remet à l'onglet (sessionStorage, retiré dès la lecture) et rend la main
  à la page. Sans session : retour à `/`. Sans ligne lisible : « Für dein Profil ist diese Ansicht nicht freigegeben, oder die Daten
  dieser Fassung sind noch nicht hinterlegt. » et « Zurück zur App ».
- Le serveur rejuge : `public.planspiel_fassung` (migration `20261223005900_planspiel_fassung_1223.sql`), RLS,
  `hat_recht('sonder.vollzugriff')` en lecture, aucune écriture par l'API. Les blocs sont déposés en SQL à chaque nouvelle version.
- Dans la page, rien n'est écrit en base : chaque geste est une Probe dans la page. Lohn/Projekte : manuell, auf Wunsch des Chefs.
- La page dit de quand date sa copie des données : ce n'est pas une lecture en direct.

## Sobald der direkte Rahmen mit ausgeliefert ist (`src/modules/planspielFassung/host/`)

- Für die Leitung öffnet der Reiter **« Planspiel »** direkt die neue Fassung im ganzen Fenster; darunter ein kleiner Knopf
  **« Bisherige Ansicht »** für die Stadt von vorher. Den Knopf « Neue Fassung des Planspiels öffnen » gibt es dann nicht mehr.
- Telefon und Tablet: sichere Ränder (Notch, untere Leiste, Seiten im Querformat), die Tastatur verdeckt nichts; die
  Zurück-Geste, der Zurück-Knopf des Browsers und Esc schließen den Rahmen, nicht den Bildschirm darunter.

## Empfehlung

**Empfehlung: an** — après la pose de la migration et le dépôt des trois blocs de la version servie. Tant que les blocs ne sont
pas déposés, le bouton mène au message « noch nicht hinterlegt » : allumer la clé seulement ensuite.

## Standardwerte

Rien à régler : aucune valeur à poser. Source : `src/modules/planspiel1215/host/schalter.js` (`FASSUNG_SCHALTER`), `host/PlanspielTor.jsx`,
`src/modules/planspielFassung/laden.js` (le contrat avec la page), `public/sw.js` (`EIGENE_SEITEN`, `SEITEN_OHNE_FRIST`), `public/_headers`.

**Rückweg** : clé « aus » ou absente → aucun bouton, l'écran d'hier identique à l'octet (unverändert, wie vorher). La page statique et le
passage restent servis mais ne montrent rien sans le droit et sans les blocs. Ce qui reste en base : la table
`public.planspiel_fassung` et ses lignes (des copies emballées ; aucune donnée d'origine n'y est écrite ni modifiée) ; pour les
retirer : `supabase/rollback/20261223005900_planspiel_fassung_1223_inverse.sql`, ou `delete` des lignes d'une version en SQL.

## Bancs

- `src/modules/planspielFassung/__tests__/laden.test.js` : la décision (sans session, sans ligne, lecture tombée, paquet remis).
- `src/modules/planspielFassung/__tests__/Laden.test.jsx` : l'écran de passage (retour à `/`, remise et renvoi, messages).
- `src/modules/planspiel1215/host/__tests__/fassung-1223.test.jsx` : le bouton (clé AN et Leitung seulement ; AUS : à l'octet).
- `src/__tests__/planspiel-fassung-1223/passage-und-seite.test.js` : la règle de l'accueil, la route, le service worker, les en-têtes.
- `src/__tests__/planspiel-fassung-1223/planspiel-fassung-rls-pglite.test.js` : la Leitung lit, un autre profil ne lit rien, personne n'écrit.
- `scripts/planspiel-fassung-1223/essai.mjs` (sous `scripts/profils-1111/lanceur-sur.sh`) : le parcours entier dans un vrai navigateur, build
  réel, service worker actif, RLS réelle (PGlite), bouton → passage → page → retour ; réseau lent, réseau tombé, autre profil, sans session.

## Publier une version de la page

1. Remplacer TOUT le dossier `public/planspiel-fassung/` (aucun nom à empreinte n'est écrit ailleurs dans le dépôt).
2. Les blocs d1, d2, d3 déposés sous le code d'une version doivent venir du MÊME état du programme : des blocs plus anciens laissent la
   page sur « Die Stadt wird aufgebaut … » (vu à l'essai du 23.12.).
3. Après la pose et AVANT d'allumer la clé : `/planspiel-fassung/ps-<code>.js` doit répondre en JavaScript. Un fichier encore absent
   d'un serveur reçoit la coquille de l'app (repli SPA) sous un nom gardé un an par le navigateur.
