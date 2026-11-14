# Interrupteur · `fuhrpark:fz04_tuev_grenzen` — bornes du NOUVEAU TÜV (FZ-04, BA-05 F-02)

M1.a2-ma (couloir C6a), train 41. Source : `m1/ba-05-material-1111` @371e5ebea4, part `fuhrpark/` seule.
Client seul, **aucune migration**. **Standard AUS.**

## Clé
`app_config.read_from["fuhrpark:fz04_tuev_grenzen"]` — `"an"` = EIN ; absente ou toute autre valeur = AUS.
Lue par `src/modules/fuhrpark/tuevNeu.js` → `fz04TuevGrenzenAn()` (carte illisible = AUS).

## AUS (défaut) = aujourd'hui
La boîte « TÜV & Wartung » écrit toute date lisible.

## EIN
Un nouveau TÜV **passé** est refusé (« Das Datum liegt in der Vergangenheit … ») ; **au-delà de 3 ans** aussi (« Ein TÜV gilt höchstens 3 Jahre … »). Rien n'est écrit.

## Hors clé (correction d'horloge, pas de conduite neuve)
F-03 : les cloches TÜV et « braucht ein Fahrzeug » changent de jour à **minuit de Berlin** (`tagesTakt.js`, `useBerlinTag`).

## Banc
`src/modules/fuhrpark/__tests__/ba05-tuev-neu-grenzen.test.js` (EIN : bornes ; AUS : comme avant), `ba05-tagestakt.test.js`.

## Écran à vérifier (local, clé EIN)
Fuhrpark › TÜV & Wartung : saisir 15.03.2017 → refus ; 15.11.2028 → écrit.
