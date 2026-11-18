# Interrupteur `rechte_ma_eigene` — la vue salarié ne lit que les droits de son rôle (PR-ma-l-05)

**Position par défaut : AUS.** Il ne retire aucun droit (le serveur juge avec `hat_recht`, sa table entière) ; il réduit
ce que l'appareil du salarié LIT. Il est quand même derrière un interrupteur parce qu'il change ce que l'écran sait des
AUTRES rôles (voir « Limites »). A bascule après preuve.

## Ce qu'il change (src/lib/rechte.js seul)
- AUS (aujourd'hui) : la session ouverte par l'onglet « Mitarbeiter » lit, à la première question d'un droit, toute la
  table `role_permissions` (deux pages en parallèle, ≈ 111 Ko) + `rechte_katalog` (≈ 10 Ko).
- AN : la même session lit `role_permissions` filtré `rolle in ('mitarbeiter')`, une seule requête (quelques Ko), + le
  catalogue (inchangé : il donne « personne » aux droits sans ligne). Les autres sessions (Disposition, etc.) : inchangées.
  La table gardée dans l'appareil (hors ligne, 20-K4) porte la marque `nurRollen` : elle ne sert jamais une session qui lit tout.

## Limites (pourquoi AUS d'abord)
- Un droit présent pour d'autres rôles mais absent du catalogue : AUS → « les autres rôles » ; AN → inconnu → repli sur
  le standard du code. Pour un écran du salarié qui ne demande que SES droits, le résultat est le même si le standard du
  code ne donne pas ce droit au salarié.
- `kvGanzLesbar` (kvLeseRecht.js) juge avec les rôles du COMPTE : un compte salarié qui porte aussi un autre rôle verrait,
  dans la vue salarié, « non » au lieu de « oui » pour un droit de l'autre rôle. Cette réponse ne bloque aucune requête (B2).
- Écrans relus : src/ma/** et modules du salarié n'appellent ni `rollenMitRecht`, ni `rechteVorschau` (écrans de réglage seulement).

## Avant de basculer (preuve)
1. En comptages : nombre de `permission` distinctes de `role_permissions` absentes de `rechte_katalog` (attendu : 0).
2. La sonde M2 (scripts/profils-1111/ma-l-sonde.mjs, juge `--faute PR-ma-l-05`) passe au vert avec le build AN.

## Bascule et retour arrière
Variable de build `VITE_RECHTE_MA_EIGENE=an` (redéployer). **Retour** : supprimer la variable (ou `aus`) et redéployer.
Dans un banc : `rechteMaEigeneSetzen(true|false)` (src/lib/rechte.js).

## Bancs
src/__tests__/l-revue-c-1111/pr-ma-l-05-rechte-ma-eigene.test.js (AN, AUS, session Disposition, table partielle hors ligne).


## Allumage — T44.16 (préparation, aucun geste)

> T44.16 (16.11.2026, préparation ASM, aucun geste) : numéros de ligne lus sur asm/train-44 ; ils peuvent avoir bougé depuis.

Lu dans /root/v41b (branche asm/train-44), 2026-11-16. Prod : variable non posée au build = AUS.
Fiche existante : `docs/schalter/rechte-ma-eigene.md`.

### Où la clé est lue
- `src/lib/rechte.js:60` — `MA_EIGENE = (VITE_RECHTE_MA_EIGENE).toLowerCase() === "an"` ; setter `rechteMaEigeneSetzen` l.61.
- `src/lib/rechte.js:155` — `nurRollen = MA_EIGENE && maWelt ? MA_ROLLEN : null` (session « Mitarbeiter »).
- Effet dans `rechteLaden` l.68 (`.in("rolle", rollen)`), mémoire hors ligne l.102 / l.111 (marque `nurRollen`).
- Aucun lecteur dans `supabase/`.
- **Valeur qui allume : `an`**.

### AUS → EIN
- AUS : la session MA lit toute la table `role_permissions` (+ catalogue).
- EIN : la session MA ne lit que les lignes du rôle `mitarbeiter` (+ catalogue inchangé). Sessions Dispo/TL/Büro : inchangées.
- Aucun droit ne change au serveur. Qui le voit : MA (chargement plus léger). Cas limite : compte MA qui porte aussi un autre rôle → l'écran MA répond « non » pour un droit de l'autre rôle (fiche existante, « Limites »).

### Envoi / écriture ?
**NON** pour DB/app_state et envois. Seule écriture : `localStorage` de l'appareil (table des droits gardée hors ligne, marquée `nurRollen`, l.102).
→ R9 non requis. Contrôle staging conseillé : session MA → une seule requête `role_permissions` filtrée `rolle=in.(mitarbeiter)` ; écrans MA identiques.

### Allumer / revenir
- Variable de BUILD : `VITE_RECHTE_MA_EIGENE=an`, puis déploiement front (pas `read_from`).
- Retour : rebuild sans la variable (ou `aus`) et redéployer. Une table partielle gardée ne sert jamais une session qui lit tout (l.111).

### Banc
- `src/__tests__/l-revue-c-1111/pr-ma-l-05-rechte-ma-eigene.test.js` — lancé : **4/4 vert**.

### Doutes
- Preuve demandée par la fiche existante avant bascule : 0 `permission` de `role_permissions` absente de `rechte_katalog` (comptage lecture seule) — non faite ici.
- Endroit exact de la variable au build : à confirmer (déploiement depuis wt-paie sans `.env`, lecture M4).
