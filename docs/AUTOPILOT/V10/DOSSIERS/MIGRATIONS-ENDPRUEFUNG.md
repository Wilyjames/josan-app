# MIGRATIONS-ENDPRÜFUNG — l'épreuve finale des migrations (Wortlaut 183)

ETAT : EN ATTENTE — se joue quand les 26 Reviere sont SEC, AVANT le
reset final. Le Greffier sert ce dossier de lui-même à ce moment-là
(greffier.mjs, --naechste) ; aucun humain n'a besoin d'y penser.

Ordre de le propriétaire, verbatim (27.08.2026) : « a la fin de la campagne
avant le reset final tu dois tester toutes les migrations..si elles
sont vraiment effectives et bien configurees tester avec l application
sur le browser..avec les valeurs de la consolescomparer ..bref toutes
les comparaisons possible. »

## Le protocole, migration par migration

L'inventaire : TOUS les fichiers de supabase/migrations/ au moment où
la phase se joue (46 au 27.08 ; 53 comptées le 03.09.2026 au matin,
54 après 20260903031700, **57 après les trois décisions du 03.09** —
la garde migrations-wache.mjs compare dépôt ↔ base, elle ne fige aucun
nombre : ses commentaires, eux, en citent encore 54). Le nombre
ci-dessus n'est pas une borne : il se RECOMPTE au moment de jouer, il
ne se recopie pas. Aucun échantillon, aucun « les plus importantes » :
toutes.

<!-- 03.09.2026 · le compte disait 46 quand la base en porte 53 : trois
     nées depuis, dont deux le 02.09 (20260902180000, le droit d'écrire
     state:verwaltung ; 20260902190000, l'Einsatzleitung qui lit la
     paie — décision Q23). Elles entrent dans l'épreuve comme les
     autres, et la mesure 3 « à l'écran » les vise nommément : le
     droit NEUF se prouve des deux côtés (Wortlaut 177) exactement
     comme un droit retiré. -->

<!-- 03.09.2026, matin · LE PROPRIÉTAIRE TRANCHE (« toutes les questions ont
     comme réponse ta recommandation … et tu implémentes tout ») :
     QUATRE migrations de plus, 53 → 57. La 4e du lot (20260903031700,
     posée avant les trois ci-dessous) rend leur rôle serveur à
     unterkunft / fahrgemeinschaft / projektmanager.
       · 20260903090000_q13_drei_profile_rechte.sql — Q13 : ces trois
         profils reçoivent dans role_permissions le MIROIR EXACT de
         leurs écrans (3, 4 et 3 lignes ; zéro ligne avant). Jamais
         lohn.*, jamais lohnsatz.*, jamais verwaltung.write.
       · 20260903091000_q15_lohnsatz_select.sql — Q15 : la paie se
         coupe en deux étages. Permission NEUVE `lohnsatz.select`
         (administrator, geschaeftsfuehrung, lohn) pour la seule clé
         state:lohnsaetze ; l'Einsatzleitung GARDE lohn.select (les
         euros du suivi, Bloc 15) et perd les barèmes qu'elle n'avait
         que depuis la veille.
       · 20260903092000_renvoi26_kosten_zuordnung_manuell_text.sql —
         renvoi #26 : la RPC prenait (uuid, uuid, text) quand le module
         Statistik lui envoie une clef de KV (« kp-1 ») et un NOM de
         chantier (« Karlsruhe Gbf »). Signature TEXTE unique, l'uuid
         reste accepté ; ambigu ou introuvable → REFUS, jamais un
         tirage au sort.
     Les trois sont éprouvées en double application sous PGlite :
     scripts/db-test.mjs, section Y (687 assertions vertes le 03.09),
     et lues à la source par
     src/__tests__/agenten-migrationen-drei-entscheidungen.test.js. -->

Les cinq dernières nées (02.09 et 03.09) sont les plus jeunes et donc
les moins éprouvées : elles OUVRENT un droit au lieu d'en fermer un
(sauf Q15, qui en referme un d'un jour), et un droit ouvert par erreur
ne se voit pas au refus — il se voit à ce qu'un profil lit et ne
devrait pas. Pour celles-là, la mesure 3 se joue d'abord par le côté
NÉGATIF : un profil voisin, qui n'a pas reçu le droit, reste refusé.
Pour Q13 nommément : unterkunft, fahrgemeinschaft et projektmanager
ouvrent leur Wochenplan ET échouent sur toute clé de paie. Pour Q15 :
l'Einsatzleitung ouvre le suivi Büro/Baustelle et reste dehors des
Stundenlöhne. Pour le renvoi #26 : une Zuordnung manuelle par le nom du
chantier atterrit sur CE chantier, et un nom porté par deux chantiers
vivants se solde par un refus visible, pas par un euro déplacé.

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

<!-- 03.09.2026 · la liste ne nommait que l'applicateur de marathon et
     ignorait les deux outils v10 nés depuis : la garde en continu
     (l'étage 1 du Wortlaut 184) et l'applicateur nommé. Un dossier qui
     envoie le joueur vers un script jetable fabrique le défaut que
     migration-anwenden.mjs a été écrit pour supprimer. -->
- scripts/v10/balayage/migration-anwenden.mjs (l'applicateur v10 : il
  refuse tout SQL qui n'est pas un FICHIER de supabase/migrations,
  s'arrête si la version est déjà inscrite, compte avant/après et
  n'imprime aucun secret ; `--pruefen` dit ce qu'il ferait sans écrire).
  C'est LUI qu'on appelle pour poser une migration, jamais un script
  écrit pour l'occasion.
- scripts/v10/balayage/migrations-wache.mjs (la garde en continu,
  étage 1 : la LISTE dépôt ↔ base et l'EMPREINTE des droits effectifs
  contre docs/AUTOPILOT/V10/MIGRATIONS-REFERENZ.json). Cette phase-ci
  est l'étage 3 ; elle NE remplace pas la garde et ne s'appuie pas non
  plus sur son verdict — elle re-mesure.
- scripts/marathon/migration-supabase.ps1 (l'applicateur, 7 gardes)
- le jeton DPAPI du coffre (lecture de la base par l'API de management)
- scripts/v10/schirm/ (les sondes d'écran, contexte isolé n376 pour
  l'anonyme, profil v10 pour l'authentifié)
- scripts/v10/balayage/filet-not-null.mjs (l'exemple du genre : rejouer
  les migrations du dépôt dans l'ordre pour en déduire la promesse —
  la même mécanique s'étend aux GRANTs et aux policies)
- le registre KONSTATE et la série n<NNN> qui ne repart jamais de zéro

---

Passage 1 (mesures 1-2, la base seule) joué le 04.09.2026 sur 58
migrations, voir docs/AUTOPILOT/V10/DOSSIERS/MIGRATIONS-ENDPRUEFUNG-2026-09-04.md
— 58/58 appliquées, 28 écarts nommés (14 critiques). Les mesures 3, 4 et
5 restent entières ; la phase n'est PAS SEC.
