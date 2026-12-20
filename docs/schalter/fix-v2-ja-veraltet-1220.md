# fix:v2_ja_veraltet_1220 — Vernetzung: ein „Ja“ gilt nur für den gesehenen Entwurf (n°105, lot 15, compte 3, 20.12.2026)

**Clé** : `read_from["fix:v2_ja_veraltet_1220"] = "an"` — livrée **AUS**. Clé `fix:` : aucune ligne dans `src/modules/v2/pilot/plan.js`.
Lue par le client (`src/lib/vernetzung/jaVeraltet1220.js`, `jaVeraltetAn`) ET par le serveur (migration écrite).

**Retour** : concept §14.6 l. 1074, niveau 3 « Je le fais après ton accord » : « attendre un « Ja » valable pour cette version et ce
périmètre ». Hier : un même ordre redemandé avec un brouillon différent (le projet a changé) rendait l'ordre ancien, et un « Ja » donné
ensuite exécutait l'ANCIEN brouillon.

**Ce que fait la clé** (exécuteur unique de la Vernetzung, `src/lib/vernetzung/ausfuehren.js`) :
- `stufeHandeln` : le même ordre (même clé d'ordre) redemandé avec un AUTRE brouillon alors qu'il attend son Ja → le Ja en attente
  **tombe** (au serveur : `ja_ungueltig_am`) ; l'appelant reçoit `veraltet` (« Der Entwurf hat sich geändert: dieses Ja gilt nicht
  mehr. Bitte den neuen Entwurf prüfen. »). Aucun second ordre, rien d'exécuté.
- `jaSagen` : le Ja porte la version vue (le brouillon de l'ordre affiché) ; le serveur refuse (PT409) si le brouillon stocké diffère ou
  si le Ja est tombé → `{ grund: "veraltet" }`, rien d'exécuté.
- Sans la migration : `zwilling_auftrag_ja_version` absente (42883 / PGRST202) → le Ja d'hier ; rien n'est cassé.
Performance : une comparaison de brouillon plat seulement quand un ordre EXISTANT est redemandé, clé AN.

**Profil** : celui de l'exécuteur (Büro ; garde zwilling_regler_garde au serveur).

**Empfehlung: an** dès que la migration est posée (BESOIN COORD2).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun montant, aucun nom ; la paie n'est ni lue ni importée.

## À allumer avec
`concept:vernetzung_1217` et `vernetzung:ausfuehrer_1217` (l'exécuteur). Côté serveur : la même clé dans `app_config.read_from`.

## Migration (écrite, jamais posée par le lot) — BESOIN COORD2
`docs/plan-1217/compte3/besoins/fix-v2-ja-veraltet-1220.sql` et `…_inverse.sql` : colonne nullable `zwilling_auftraege.ja_ungueltig_am`,
RPC `zwilling_auftrag_ja_entwerten(uuid, jsonb)` et `zwilling_auftrag_ja_version(uuid, jsonb)`, et `zwilling_auftrag_ja(uuid)` qui, clé AN,
refuse aussi un Ja tombé (clé AUS : même appel qu'hier).

## Standardwerte
Deux brouillons sont « la même version » si leurs champs plats sont identiques (ordre des clés indifférent) — c'est le brouillon que
l'exécuteur stocke déjà (`flach`) ; aucun seuil.

## Rückweg
Clé « aus » : `stufeHandeln` et `jaSagen` rendent le résultat d'hier à l'octet et appellent les mêmes portes (banc). En base : l'inverse.
Retrait complet : `src/lib/vernetzung/jaVeraltet1220.js`, les lignes marquées `fix:v2_ja_veraltet_1220` de `ausfuehren.js`.

## Écart
L'écran affiche aujourd'hui « Nicht ausgeführt — bitte erneut versuchen. » pour un Ja refusé ; le texte précis (`JA_VERALTET_TEXT`) est rendu
par l'exécuteur mais pas encore repris par l'écran (fichier d'écran hors de ce lot).

## Fichiers
`src/lib/vernetzung/{jaVeraltet1220.js,ausfuehren.js}`, cette fiche, la migration écrite.

## Bancs
`src/lib/vernetzung/__tests__/ja-veraltet-1220.test.js` (UTC + Europe/Berlin) ; `src/lib/vernetzung/__tests__/ja-veraltet-1220-pglite.test.js`
(PGlite, NON PROUVÉ sous la garde n°46 : à jouer par COORD2 en mode autorisé).
