# Interrupteur `ln:sakra_aendern` (train 42, P3 P94, 14.11.2026)

**État voulu : aus.** Le Chef a refusé ce droit le 23.12.2026 (20:26) : le Sakra ne corrige pas lui-même son Leistungsnachweis. La clé est éteinte dans les deux bases ; ne pas la rallumer sans son mot.

Repris de feat/sakra-ln-aendern@f69c47201d (K3, Punkt 22). Décision du propriétaire : « Der Sakra muss den LN (digitalisiert) selbst ändern können, wenn sich an der Baustelle etwas ändert. »

- Où : `app_config.read_from["ln:sakra_aendern"]`. `"an"` = allumé ; absent ou autre valeur : AUS.
- Code client :
  - `src/lib/dokument/sakraAendern.js` (neuf : `lnSakraAendernAn`, `sakraAendernPruefen`, porte `sakraLnAendern`, `sakraFaeden`) ;
  - `src/components/MaDokument.jsx` (2 lignes) ;
  - `src/modules/dateien/components/DokumentAnsicht.jsx` (3 lignes, prop `sakraPruefen`).
- Droit : `ln.sakra_aendern` (Standard mitarbeiter, écran Droits).
- Serveur : migration 4334xx (A.mig, après 433010 et 433050). Le catalogue, rechte-saat et le banc pglite de la source vont avec elle. Voir le bus, travail/M4/lignes/T42/P94.txt.

## AUS (défaut) : comme aujourd'hui
Le Sakra voit son LN en lecture, sans bouton « Bearbeiten ». La porte `sakraLnAendern` refuse (`sakra_aus`).

## AN — SEULEMENT APRÈS LA MIGRATION (sans elle, trg_15 recoud la Fassung du Sakra)
Le Sakra du Kasten du LN (Funktion 150/175, n'importe quel jour) peut modifier la dernière Fassung, avec le droit ln.sakra_aendern, tant que :
- aucun client n'a signé (Kundenmodus ou zone « auftraggeber ») ;
- le LN-Manager n'a pas accepté ;
- le LN n'est pas clos.
Chaque modification crée une NOUVELLE Fassung, avec l'origine « sakra », le motif au Verlauf et une cloche au LN-Manager. L'ancienne Fassung reste.

## Bancs
- `src/__tests__/t42b-ln-a-1114/p94-sakra-aendern.test.js` (AUS, AN : la règle, la porte, l'écran).
- Avec la migration : `k3/sakra-ln-aendern-pglite` (source).

## Écran
Profil Sakra › Dokumente › un LN de sa Baustelle : « Bearbeiten » ; LN-Management : la cloche, et la Fassung neuve.

## Retour arrière
Retirer la valeur. Les Fassungen déjà créées restent : ce sont des versions normales. Allumage par M4 seul, staging d'abord, après la migration.
