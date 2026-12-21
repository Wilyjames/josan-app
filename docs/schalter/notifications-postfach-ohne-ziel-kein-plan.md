# Interrupteur `read_from["notifications:postfach_ohne_ziel_kein_plan"]` — dans la boîte d'un autre, pas d'« Im Plan öffnen » sans cible (⑥ sim5-postfach, T41)

RAPPELS (M4), 14.11.2026, branche `m4/t41-sandkasten-1114`. Décision de M4 à 17:25Z ; interrupteur demandé par CTRL à 18:07Z sur la mesure de DIAG.
**Clé purement CLIENT : aucune migration ne la lit, elle n'entre donc PAS dans `docs/schalter/ETAT-CIBLE.json`.** Aucune migration, aucun Edge.
**Ce document ne bascule rien.** Seul A bascule, sur preuve, staging d'abord, puis prod.

## Où la clé est lue

- Constante : `src/modules/notifications/logic.js:733` (`POSTFACH_OHNE_ZIEL_SCHALTER = "notifications:postfach_ohne_ziel_kein_plan"`), exportée.
- Lecture : `logic.js:734-737`, `ohneZielKeinPlanAn()` → `schalterAn(POSTFACH_OHNE_ZIEL_SCHALTER)`.
- `schalterAn` (`src/data/backendFlag.js:169-172`) : `konfig[cle] === "an"`. **Valeur EIN = `"an"`.** Absente ou toute autre valeur = AUS. Interrupteur illisible = AUS (`try/catch`).
- Point d'effet : `aktionenFuer`, dans le bloc `if (n.nurAnsicht)` (`logic.js:434`) — `const ersatzWeg = ohneZielKeinPlanAn(opts)`.
- Surcharge d'essai : `aktionenFuer(n, { an: true })`, comme les autres interrupteurs de la maison (même forme que `chat:teamchat_id_drossel`). Elle ne sert qu'aux bancs ; l'app ne la passe jamais.

## Ce que fait chaque valeur

| Valeur | Comportement |
|---|---|
| absente / tout sauf `"an"` (**Standard : AUS**) | **L'écran d'aujourd'hui, octet pour octet.** Dans la boîte d'un autre, un avis de Schicht SANS cible garde son bouton de repli « Im Plan öffnen ». |
| `"an"` | Ce repli n'est plus offert dans la boîte d'un autre : la liste d'actions est vide. Un avis qui porte SA cible garde son ouverture, dans les deux états. |

## Pourquoi

`SCHICHT_OHNE_ZIEL` (`logic.js`) offre « Im Plan öffnen » à une `schicht_zuweisung` / `schicht_aenderung` **sans `ziel`**, en remplacement de « Bestätigen / Ablehnen » que la maison ne sait pas tenir sans cible de Schicht (mesure K11.7, staging du 30.10 : 21 cloches serveur `ziel = null`). Ce repli n'est pas la cible de l'avis : son seul emploi est d'aller **DONNER** la Bestätigung dans le plan. Dans la boîte d'un autre (`nurAnsicht`), c'est l'écriture même qu'on interdit — le bouton mènerait à un écran où le lecteur ne peut rien faire pour cet avis, et « un bouton qui ne peut rien faire est un mensonge d'écran » (n°302, R6).

## La chaîne jusqu'à l'écran (mesurée par DIAG, 18:07Z)

`src/legacy/App.jsx` monte `<NotificationBell>` (l.5580, l.19833) → `NotificationBell.jsx` l.14 et l.60 appellent `usePostfach` (défini dans `src/modules/notifications/postfach.js:300`) → `postfach.js:120` estampille `nurAnsicht` sur la COPIE de lecture d'une boîte étrangère → `NotificationCenter.jsx:231` appelle `aktionenFuer`.
**Correction d'une affirmation de RAPPELS** : j'avais écrit que « rien ne monte cet écran », donc qu'aucune clé n'était nécessaire. C'était faux — mon `grep` excluait `postfach.js`, le fichier même où vit le hook public. La clé est donc requise comme pour tout comportement d'écran neuf.

## Ce qui ne change dans aucun des deux états

- Aucun geste d'écriture n'est jamais offert sous `nurAnsicht` (bestaetigen, ablehnen, snooze, antworten) : cela ne dépend pas de cette clé.
- L'estampille `nurAnsicht` vit sur la copie de lecture, jamais dans le magasin.
- Un avis qui porte sa cible garde son « Öffnen ».

## Bancs

`src/__tests__/sim5-postfach-profile.test.js` — 30 clauses, dont quatre pour cette clé :
- un avis avec cible garde son ouverture **dans les deux états** ;
- **AUS** : le repli survit (`key: "plan"`, `ziel: { tab: "plan" }`) ;
- **AN** : la liste est vide ;
- **la vraie porte** : sans surcharge d'essai, le banc passe par `read_from` (`_readFromFuerBank`) et vérifie les trois cas — absente = AUS, `"aus"` = AUS, `"an"` = EIN — pour qu'un banc vert ne prouve pas seulement une option de fonction.

## Retour en arrière

Retirer la valeur de `read_from`. Le cache se relit toutes les 5 minutes, sans redéploiement. Rien n'est écrit nulle part par cette clé : il n'y a aucune donnée à défaire.
