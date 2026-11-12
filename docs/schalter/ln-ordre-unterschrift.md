# Interrupteur `ln:ordre_unterschrift` (LN-ORDRE, wagon W5, 12.11.2026)

Ordre du propriétaire (12.11) : « réorganiser efficacement le module LN ». Décision D3 : « Zur Unterschrift senden » en un geste — pour les LN digitaux commandés seulement (papier par défaut). Concept : docs/ln-ordre/KONZEPT.md §6.

- Où : `app_config.read_from["ln:ordre_unterschrift"]`. `"an"` = allumé ; absent ou autre valeur : AUS.
- Code : `src/modules/ln/lnOrdre.js` (`lnOrdreUnterschriftAn`, `ZUR_UNTERSCHRIFT_SENDEN`), `LnPostfach.jsx` (bouton `ln-postfach.freigeben`), `src/modules/dateien/components/DokumentAnsicht.jsx` (bouton ; la boîte de confirmation garde son titre « Zur Unterschrift freigeben », qui dit ce que le geste fait — banc z7 ⑯).

## AUS (défaut) : comme aujourd'hui
Deux mots pour le même geste : « ✅ Bereit zur Unterschrift » (LN-Postfach) et « 🔓 Zur Unterschrift freigeben » (Dokument-Schirm).

## AN
- Les deux boutons disent **« ✉ Zur Unterschrift senden »**. Le geste ne change pas : il libère la Fassung ET sonne chez ses destinataires (`zurUnterschriftMelden`), comme hier.
- L'**état** affiché garde son nom, « Bereit zur Unterschrift » (`lib/dokument/vertrauen.js`, non touché).

## Ce que W5 ne fait PAS (et pourquoi)
- **Fusionner les deux cloches** (`ln-zur-unterschrift:` à la libération, `ln-unterschrift:` à la relance manuelle du Postfach) : le serveur pose les rappels J+2/J+4 et retire chaque famille par son préfixe (migration 20261105040200, tâche `ma-fristen-glocken` ; banc pglite audit-e6). Changer un identifiant côté écran casserait ces rappels. Décision serveur : à M2.
- ~~Fondre « An den Sakra senden » et la libération~~ → **FAIT en W5 (b)** (12.11, branche m3/ln-ordre-w5b-1112), SANS toucher src/lib/dokument : sous AN, le bouton de la Vorbereitung dit « ✉ Zur Unterschrift senden » et `zurUnterschriftSenden` (lnOrdre.js) appelle `freigeben` (idempotent) PUIS `versenden` — une seule cloche (celle de versenden), un refus de la libération arrête tout. Sous AUS : `versenden` seul, appel identique. Banc `w5b-ein-geste.test.js`.

## Banc
`src/__tests__/ln-ordre-1112/w5-ein-wort.test.js`.

## Retour arrière
Retirer la valeur. Allumage par M2 seul, staging d'abord.
