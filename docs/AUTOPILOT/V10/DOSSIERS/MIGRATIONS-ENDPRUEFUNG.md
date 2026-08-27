# MIGRATIONS-ENDPRÜFUNG — l'épreuve finale des migrations (Wortlaut 183)

ETAT : EN ATTENTE — se joue quand les 26 Reviere sont SEC, AVANT le
reset final. Le Greffier sert ce dossier de lui-même à ce moment-là
(greffier.mjs, --naechste) ; aucun humain n'a besoin d'y penser.

Ordre de Wilfrid, verbatim (27.08.2026) : « a la fin de la campagne
avant le reset final tu dois tester toutes les migrations..si elles
sont vraiment effectives et bien configurees tester avec l application
sur le browser..avec les valeurs de la consolescomparer ..bref toutes
les comparaisons possible. »

## Le protocole, migration par migration

L'inventaire : TOUS les fichiers de supabase/migrations/ au moment où
la phase se joue (46 au 27.08, plus celles nées pendant la campagne).
Aucun échantillon, aucun « les plus importantes » : toutes.

Pour CHAQUE migration, cinq mesures, dans cet ordre :

1. APPLIQUÉE — elle figure dans schema_migrations de la production
   (l'instrument : l'API de management, le jeton du coffre DPAPI).
   Une migration du dépôt absente de la base est un constat immédiat.

2. EFFECTIVE — l'objet promis existe et est configuré tel que le SQL
   le dit : table et ses colonnes (types, not null, defaults),
   contraintes, index, GRANTs par rôle, RLS activée et ses policies
   (leur USING/WITH CHECK, pas seulement leur existence), fonctions
   (security definer/invoker, droits d'exécution par rôle). Le SQL du
   dépôt est la PROMESSE, la base est le FAIT — on lit les deux et on
   les compare, on ne déduit jamais l'un de l'autre. La leçon n367
   vaut pour toujours : un revoke écrit n'est pas un droit retiré.

3. À L'ÉCRAN — l'application, en production au browser (profil v10),
   jouée sur les surfaces que la migration touche. Le n°177 en grand,
   des deux côtés : ce qui devait perdre a perdu (l'anonyme refusé,
   le rôle privé de son droit), ce qui devait garder a gardé (le
   profil légitime lit et écrit encore). Semis P-* si un geste
   d'écriture est nécessaire, sol rendu après.

4. LA CONSOLE COMPARÉE — deux choses distinctes : (a) la console du
   browser reste muette d'erreurs neuves sur chaque surface jouée ;
   (b) les VALEURS que la console permet de lire (l'état réellement
   chargé par l'application — spiegel, réponses réseau) se comparent
   aux valeurs lues dans la base par l'API : le même chiffre des deux
   côtés, jamais deux vérités.

5. LE RÉSEAU — les requêtes de l'application (statuts, refus 401/403
   attendus, absences de fuites) correspondent à ce que les GRANTs et
   la RLS mesurés en (2) prédisent.

TOUTES LES COMPARAISONS POSSIBLES : dépôt ↔ base ↔ écran ↔ console ↔
réseau. Chaque écart, quel qu'il soit, reçoit son numéro n<NNN>, est
jugé et corrigé AVANT que la phase continue — la règle Q18/182 vaut
ici : on insiste et on arrange, on ne contourne pas.

## Le verdict

La phase est SEC après DEUX passages complets sans écart neuf — la même
règle qu'un Revier. Le worker qui obtient le second passage propre
écrit au KAMPAGNE-STAND.json : "schlussphase_migrationen": "SEC", avec
la date et le compte des migrations éprouvées.

## Ce que cette phase VERROUILLE

Le reset final — le nettoyage des comptes P-*, des semis, le sol rendu
de toute la campagne — N'A PAS LIEU tant que cette phase n'est pas SEC.
On ne rend pas le sol d'une maison dont les fondations n'ont pas été
re-mesurées. L'ordre est donc : R01…R26 SEC → MIGRATIONS-ENDPRÜFUNG
SEC → reset final → campagne close.

## Les outils déjà en place

- scripts/marathon/migration-supabase.ps1 (l'applicateur, 7 gardes)
- le jeton DPAPI du coffre (lecture de la base par l'API de management)
- scripts/v10/schirm/ (les sondes d'écran, contexte isolé n376 pour
  l'anonyme, profil v10 pour l'authentifié)
- scripts/v10/balayage/filet-not-null.mjs (l'exemple du genre : rejouer
  les migrations du dépôt dans l'ordre pour en déduire la promesse —
  la même mécanique s'étend aux GRANTs et aux policies)
- le registre KONSTATE et la série n<NNN> qui ne repart jamais de zéro
