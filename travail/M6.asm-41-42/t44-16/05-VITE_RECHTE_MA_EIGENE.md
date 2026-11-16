# VITE_RECHTE_MA_EIGENE — fiche de préparation (aucun geste)

Lu dans /root/v41b (branche asm/train-44), 2026-11-16. Prod : variable non posée au build = AUS.
Fiche existante : `docs/schalter/rechte-ma-eigene.md`.

## Où la clé est lue
- `src/lib/rechte.js:60` — `MA_EIGENE = (VITE_RECHTE_MA_EIGENE).toLowerCase() === "an"` ; setter `rechteMaEigeneSetzen` l.61.
- `src/lib/rechte.js:155` — `nurRollen = MA_EIGENE && maWelt ? MA_ROLLEN : null` (session « Mitarbeiter »).
- Effet dans `rechteLaden` l.68 (`.in("rolle", rollen)`), mémoire hors ligne l.102 / l.111 (marque `nurRollen`).
- Aucun lecteur dans `supabase/`.
- **Valeur qui allume : `an`**.

## AUS → EIN
- AUS : la session MA lit toute la table `role_permissions` (+ catalogue).
- EIN : la session MA ne lit que les lignes du rôle `mitarbeiter` (+ catalogue inchangé). Sessions Dispo/TL/Büro : inchangées.
- Aucun droit ne change au serveur. Qui le voit : MA (chargement plus léger). Cas limite : compte MA qui porte aussi un autre rôle → l'écran MA répond « non » pour un droit de l'autre rôle (fiche existante, « Limites »).

## Envoi / écriture ?
**NON** pour DB/app_state et envois. Seule écriture : `localStorage` de l'appareil (table des droits gardée hors ligne, marquée `nurRollen`, l.102).
→ R9 non requis. Contrôle staging conseillé : session MA → une seule requête `role_permissions` filtrée `rolle=in.(mitarbeiter)` ; écrans MA identiques.

## Allumer / revenir
- Variable de BUILD : `VITE_RECHTE_MA_EIGENE=an`, puis déploiement front (pas `read_from`).
- Retour : rebuild sans la variable (ou `aus`) et redéployer. Une table partielle gardée ne sert jamais une session qui lit tout (l.111).

## Banc
- `src/__tests__/l-revue-c-1111/pr-ma-l-05-rechte-ma-eigene.test.js` — lancé : **4/4 vert**.

## Doutes
- Preuve demandée par la fiche existante avant bascule : 0 `permission` de `role_permissions` absente de `rechte_katalog` (comptage lecture seule) — non faite ici.
- Endroit exact de la variable au build : à confirmer (déploiement depuis wt-paie sans `.env`, lecture M4).
