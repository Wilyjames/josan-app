# Mission L5 — Faire signer dans un mode dédié au client (concept LN digital v1, §3.5 ; Wortlaut 260 et 263 ④)

## Ce qui fait foi
Wortlaut 260 (« le client sur l'appareil du Sakra »), 263 ④ (« celui qui le reçoit, le Sakra ou qui de droit, fait signer le Bauüberwacher dans l'app au n° 12 »), 274, 276. Texte : docs/KONZEPT-LN-DIGITAL-SIGNATUR-2026-09-30.md (version 1), §3.5 « Faire signer dans un mode dédié au client », §4 « Le contrat des zones », §6.3 « Des droits vérifiés au moment de l'écriture », §8 « La continuité sur le terrain ». Lis le concept EN ENTIER d'abord, puis le rapport de M1 et celui de L4 s'il est livré.

## Le contexte de l'app
M1 (en ligne depuis le 01.10) : `src/components/MaDokument.jsx` (l'hôte du document chez le Mitarbeiter : voir, télécharger, partager, signer, retour au manager ; `nurLesen`), `src/components/SakraMappe.jsx` (section « Dokumente »), `src/lib/sakra-mappe.js` (`dokumenteDerSchicht`, `fuerMich`, `imApp`), `src/modules/dateien/components/DokumentAnsicht.jsx` (le pad, `unterschriftPruefen`, `onUnterschreiben`), `src/lib/dokument/unterschrift.js` (`zonenVon`, `darfZoneUnterschreiben` : la zone « auftraggeber » est `{ art: "kunde" }`), `ablage.js` (`unterschreiben`, porte sérielle), `lnwVordruck.js` et `kontrolle.js` (les zones), `roles.js` (`unterzeichnerName`).

## Ce que tu livres
1. Le mode client dans `MaDokument` : un geste « Kunde unterschreibt » (mot du concept, à confirmer par le libellé du §3.5) qui ouvre une vue RÉDUITE sur l'appareil du Sakra : le document, la seule zone du client (`art: "kunde"`), le nom du signataire client saisi en Blockschrift (décision L2 ouverte : « Blockschrift Auftraggeber », à poser à le propriétaire si elle n'est pas tranchée), le pad, aucun autre écran ni menu accessible tant que le mode est ouvert ; la sortie du mode rend l'app au Sakra avec sa session (le client n'a jamais la session du Sakra).
2. L'écriture passe par `dokumentAblage.unterschreiben` avec `akteur` = le nom client saisi et `imAuftragVon` = le Sakra (trace §6.2) ; les droits sont vérifiés à l'écriture (§6.3) : la zone client est la seule que ce mode peut signer ; idempotence (un second trait ne fait pas deux signatures).
3. La continuité (§8) : si le réseau manque au moment de signer, la signature se pose en file (doctrine B : `src/lib/storage.js`, la file de réessai) avec son heure vraie, et l'écran le dit.
4. Bancs à deux étages sur un monde inventé : le mode client ne peut signer que la zone client ; il ne peut ouvrir aucun autre document ; la trace nomme le client et le Sakra ; rejoué deux fois, une seule signature ; les six langues ; S38.

## Règles
Arbre séparé, jamais `git push`, commits fréquents en français, WIP nommé ; tu ne touches PAS `src/legacy/App.jsx` (M1 a déjà posé l'hôte ; si une prop manque, lignes au rapport) ; aucune donnée personnelle ; gardes jamais affaiblies ; `x || {}` interdit ; `null` ≠ `[]` ; Gate Sweep zéro rouge ; bancs ciblés. Rapport : branche, sha, fichiers, bancs, api, offen (Blockschrift, libellé du geste, preuve d'écran à faire sur staging), resume.
