# mod-components-1111 — fautes vues HORS périmètre, et décisions à prendre

Périmètre du lot : `src/components/`, `src/hooks/`. Ce qui suit n'a PAS été modifié ;
chaque ligne dit fichier:ligne, obtenu → attendu, correction proposée.

## Hors périmètre (à faire corriger par la fenêtre propriétaire)

1. **`src/lib/unterwegs-mappe.js:468-469`** (`gesteWiederherstellen`) — la file est écrite
   (`alleGestenSchreiben`, qui émet `UNTERWEGS_EREIGNIS`) AVANT la corbeille (`platteSchreiben`,
   sans événement). Obtenu : pendant l'écriture du Verlauf, la bande relit et montre le geste
   DEUX fois (dans la liste et dans la corbeille). Attendu : une seule place. Correction :
   écrire la corbeille d'abord, la file ensuite (inverser les deux lignes), ou émettre
   l'événement après la seconde écriture. (Le double appui, lui, est corrigé côté bande :
   `mod-components 6`.)

2. **`src/modules/dateien/components/DokumentAnsicht.jsx:1062`** — « Bauüberwacher
   unterschreiben lassen » n'est fermé que par `disabled={laeuft}` : il s'ouvre avant que
   l'aperçu (`ansicht`) soit peint, donc le lecteur s'ouvre sans page. Le démontage du pad
   à l'arrivée des pages est corrigé dans le lecteur (`mod-components 7`) ; reste que le
   Bauüberwacher peut commencer à signer sans voir la feuille. Correction proposée :
   `disabled={laeuft || !ansicht}` avec le title « Das Blatt wird geladen … ».

3. **`src/modules/dateien/components/DokumentAnsicht.jsx:424-432`** (PLAUSIBLE, non tracé
   jusqu'au bout) — quand le document change (`stueckId !== gesehenId`), `setKundePad(null)`
   ferme le pad du mode direct SANS appeler `kundenDirekt.schliessen()` : le verrou posé par
   `kundenModusMerken` (MaDokument.jsx:436) reste en mémoire ; au prochain rechargement le
   téléphone tombe sur l'écran de verrou du Kundenmodus (App.jsx:1039). Correction :
   appeler `kundenDirekt.schliessen()` à cet endroit quand `kundePad` était ouvert.
   → DÉCISION : c'est un mécanisme de protection de l'appareil, je n'y ai pas touché.

4. **`src/modules/kraftstoff/components/KraftstoffEinstellungen.jsx:66`** et
   **`WegToleranzEinstellung.jsx`** (même motif) — saisie « 5000 » (max 500) puis sortie du
   champ : le champ reprend « 500 » avec « Wert unverändert », mais `gueltig` reste `false`
   et « Speichern » reste fermé avec un `title` VIDE jusqu'à une nouvelle frappe. Le maintien
   fermé est voulu (AUD-D11-406 : ne pas enregistrer le préfixe « 500 » d'un clic) ; ce qui
   manque est la raison. Correction : dans la chaîne du `title`, ajouter
   `: !gueltig ? tt("Wert außerhalb des erlaubten Bereichs — bitte neu eingeben") : ""`.

5. **`src/lib/sakra-mappe.js:317`** (`nachweisDerSchicht`) — rend `rec.st` brut
   (« geprueft », « whatsapp »). L'affichage est corrigé dans la Mappe (`mod-components 5`) ;
   la table de mots vit maintenant à deux endroits (App.jsx:14452 `LN_STATI`, SakraMappe.jsx).
   Correction propre : une table exportée par `src/lib` et lue par les deux.

## Dans le périmètre — décisions TRANCHÉES (délégation de le propriétaire du 10.11, relayée par le coordinateur)

Règle suivie : le choix le plus prudent (change le moins ce que chaque profil voit et peut
faire, ne perd rien, se défait facilement).

A. **`RichtigstellungMarke.jsx:162-168`** — une marque déjà affichée ne se relit pas quand une
   Richtigstellung est enregistrée ; le « ✎ » apparaît au prochain montage du panneau.
   TRANCHÉ : **inchangé**. Alternative écartée : relire le Verlauf à chaque écriture du
   journal pendant qu'un plan est affiché (une lecture serveur de plus par geste, sur chaque
   poste — l'inverse du travail « r3638 TEMPO » sur ce fichier). Rien n'est faux à l'écran,
   la marque est seulement en retard d'un montage.

B. **`OfflineLeiste.jsx`** — CORRIGÉ (`mod-components 16`) : hors ligne, une saisie refusée qui
   ne repart plus seule (`teilAutoAus`) n'est plus comptée dans « sie werden automatisch
   gesendet » ; une phrase GRISE le dit, sans bande jaune ni bouton. Alternative écartée :
   remontrer hors ligne les bandes jaunes (ordre du 22.10). Reste vrai : « Kopieren » d'une
   saisie mise de côté n'est offert qu'en ligne.

C. **`DokumentLeser.jsx`** — CORRIGÉ (`mod-components 15`, `leserFokus.js`) : le voile prend le
   focus à l'ouverture et le rend à la fermeture ; JAMAIS avec un pad ; pas de piège à
   tabulation. Alternative écartée : piège complet et focus aussi avec le pad (clavier du
   téléphone). À regarder une fois sur appareil.

D. **`ZahlFeld.jsx:61-70`** — après une frappe hors bornes puis un blur, `onGueltig` reste
   `false`. TRANCHÉ : **inchangé sur cette branche** (AUD-D11-406 : ne pas enregistrer d'un
   clic le préfixe « 500 » de « 5000 »).
   ⚠ La revue (`a/rev-components-1111`, rev-components 15) a fait le choix inverse :
   `onGueltig(true)` au blur. Conséquence à connaître : « 5000 » (max 500) puis clic DIRECT
   sur « Speichern » → le blur du clic rouvre le bouton → le même clic enregistre 500 sans
   que la personne l'ait relu. À arbitrer par le coordinateur au moment de la fusion.
