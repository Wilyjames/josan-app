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

## Dans le périmètre — NON corrigé, décision à prendre

A. **`src/components/RichtigstellungMarke.jsx:162-168`** — une marque déjà affichée ne se relit
   pas quand une Richtigstellung est enregistrée (l'effet ne dépend que de `bezug`) ; le « ✎ »
   n'apparaît qu'au prochain montage du panneau. La corriger = relire le Verlauf à chaque
   écriture du journal pendant qu'un plan est affiché (une lecture de plus par geste, sur
   chaque poste). C'est l'inverse du travail « r3638 TEMPO » sur ce même fichier.
   → DÉCISION du propriétaire : fraîcheur immédiate du « ✎ » contre une lecture serveur de plus.

B. **`src/components/OfflineLeiste.jsx:280-295`** — HORS LIGNE, les avis « Eingabe konnte nicht
   gesendet werden … Automatisch wird es nicht mehr versucht » et « vom Server abgelehnt »
   (avec « Kopieren ») ne sont pas rendus ; la ligne grise dit « n Änderungen warten —
   sie werden automatisch gesendet », ce qui est faux pour une saisie refusée. L'ordre du
   22.10 (« je ne veux plus voir ces bandes jaunes ») couvre le cas EN LIGNE ; hors ligne
   c'est une lecture possible de l'ordre, pas une certitude. → DÉCISION.

C. **`src/components/DokumentLeser.jsx:390, 423`** — `role="dialog" aria-modal="true"` sans
   prise de focus ni piège à tabulation : au clavier (bureau), Tab atteint les boutons
   derrière le voile. Non corrigé : poser le focus sur le voile à l'ouverture peut fermer le
   clavier du téléphone quand le pad du Bauüberwacher s'ouvre avec lui ; à régler avec un
   essai sur appareil.

D. **`src/components/ZahlFeld.jsx:61-70`** — après une frappe hors bornes puis un blur, le
   champ reprend la valeur du magasin mais ne rappelle pas `onGueltig(true)`. Voulu
   (AUD-D11-406, voir le point 4) : laissé tel quel.
