# `fuhrpark:fahrzeug_akte` — l'Akte du véhicule, le Fahrtenbuch et la cloche du Mitarbeiter

**Lot** HF-FUHRPARK-ÜBERGABE (18.11.2026) · branche `m6/hf-fuhrpark-uebergabe-1118` · base `f89a34820a`
**État livré** ÉTEINT (clé absente = AUS = l'écran et la cloche d'avant, au mot près)

## Le besoin (propriétaire, 18.11)

« Le Übergabeprotokoll n'est pas suivable. On ne peut pas nachvollziehen qui a
réellement la voiture. Les protocoles signés ne sont pas visibles. En cas
d'audit, on doit savoir qui avait la voiture, à quel moment, quand il l'a
remise. » Et : « le compte Mitarbeiter approprié doit recevoir la notification ».

## Ce que fait la clé

| | AUS | AN |
|---|---|---|
| Carte « Übergabe / Rückgabe je Fahrzeug » | 3 boutons, badge `frei`/détenteur | + dernier mouvement (Übernahme/Rückgabe · qui · quand · km · Tank), + écart dossier ↔ protocole, + bouton **Verlauf (n)** |
| Liste des protocoles | inchangée | le Kennzeichen ouvre l'Akte sur la pièce |
| Akte du véhicule (nouveau) | — | tête (Fahrer au dossier, dernier protocole, km, Tank, alertes TÜV/Werkstatt/écart/Pannen), Fahrer successifs avec durée, Wochenplan contre protocole, chronique filtrable (Übergabe, Papier, Ereignisse/Pannen, Zuordnung, Wochenplan, Tank) |
| Protocole en lecture | — | tous les champs, Unterschrift, Fotos, **Herunterladen (PDF)** `KENNZEICHEN_AAAA-MM-JJ_Uebergabe.pdf` ; Papier-Protokoll : fichier d'origine |
| Fahrtenbuch de la flotte (nouveau) | — | une ligne par détention (Übernahme → Rückgabe/Weitergabe), filtre Fahrzeug / Person / Von / Bis, durée ; liste des écarts |
| Cloche MA à l'Übernahme/Rückgabe | `ma:<maId>`, « <Kz> — Protokoll gespeichert… », `ziel {tab:"profil"}` | même id `fz-protokoll-ma:<pid>` ; texte « Übernahme <Kz> · <date heure> · km <x> · protokolliert von <rôle> » ; `ziel {tab:"profil", fzProtokoll}` ; de main en main : aussi `ma:<ancien>` (`fz-protokoll-ma-vorher:<pid>`) |
| Cloche MA au Papier-Protokoll | aucune | `ma:<maId de la pièce>` (`fz-papier-ma:<did>`) ; rien sans personne |

Jamais de diffusion (`ma:*`, `dispo:*`) pour ces cloches. Ids stables par pièce :
rejouée (même `clientRequestId`), la pièce rend la pièce déjà au dossier et ne sonne pas.

## Lecteurs de la clé

- client : `src/modules/fuhrpark/fahrzeugAkte.js#fahrzeugAkteAn`, lu par
  `components/FahrzeugAkte.jsx` (carte, Akte, Fahrtenbuch),
  `components/FuhrparkBereich.jsx` (lien Kennzeichen de la liste des protocoles),
  `repository.js#protokollAnlegen` et `#fahrzeugDokumentAnlegen` (cloches).
- serveur : **aucun**. Aucune migration.

## Droits

Aucune lecture nouvelle : tout se construit sur `state:fuhrpark` tel que
`useFuhrpark()` le lit déjà (projection serveur par profil inchangée), sur les
fichiers déjà référencés par la pièce (`getFile`), sur le Wochenplan (`data`) et
sur les Kraftstoff-Anfragen que « Fahrten je Fahrzeug » lit déjà. `fahrzeuge.notiz`
et `fahrzeuge.daten` ne sont lus nulle part. Profil en lecture seule
(Kraftstoff-Manager, QM) : tout est visible, rien n'écrit (gestes `role="button"`).
Un protocole signé n'est jamais réécrit ; aucun DELETE.

## Bancs

`src/modules/fuhrpark/__tests__/hf-1118-fahrzeug-akte.test.js` — rouge sur la base
(4/17 : cloche AN ×3, écran AN), vert sur la branche (17/17).

## Retour

Retirer la clé de `read_from` (ou toute autre valeur que `"an"`).
