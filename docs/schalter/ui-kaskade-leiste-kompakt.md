# ui:kaskade_leiste_kompakt

> **Sans objet depuis le 23.12.2026.** Le bandeau « Löschung unterbrochen – prüfen » n'existe plus : une suppression interrompue se règle d'après les faits
> (`src/lib/loeschReste.js`), le reste est une ligne de l'Administrator (`src/components/LoeschResteKarte.jsx`). Plus aucun code ne lit cette clé.

- **Clé** : `ui:kaskade_leiste_kompakt` (carte `app_config.read_from`) — allumée : `"an"` (`schalterAn`). Absente ou autre valeur : éteinte.
- **Lecteurs** : `src/components/OfflineLeiste.jsx` (la bannière) ; `src/components/KaskadeListe.jsx` (le repli) ;
  `src/components/kaskadeLeiste.js` (la clé, la mesure du téléphone) ; `src/components/kaskadeListe.css`.
- **État à la livraison** : AUS (clé neuve, 17.11.2026, M6.DIAG, après la R9 de hf/1127).

## Constat
La bannière « Löschung unterbrochen – prüfen » (`.off-leiste`, collée en haut) liste une puce Baustelle et un bouton
« Prüfen » par suppression interrompue (`state:kaskade_journal`, entrées `offen` de l'art `baustelle_geloescht`).
Au staging, à 390 px, 7 entrées couvrent ~45 % de l'écran du téléphone (capture bus
travail/M6/cap-1117/r9-1127/b-lageplan-390-telefon.png). Elle ne s'affiche qu'aux profils qui ont
`sonder.baustelle_ueberall_loeschen` et le droit d'écrire le plan.

## Ce qu'elle change
- **Éteinte** : rien, octet pour octet.
- **Allumée, à partir de 2 entrées** : les puces passent dans un repli « N Baustellen ».
  - Au téléphone (≤ 640 px), il est FERMÉ au chargement.
  - Au bureau, il est ouvert.
  - Ouvert au téléphone, la liste est bornée à 25 % de la hauteur, avec défilement.
- **Une seule entrée** : comme avant.
- Ni les boutons, ni la porte (aperçu → question → reprise), ni les désarmements (vue empruntée, hors ligne)
  ne changent. Aucune écriture, aucun envoi.

## Compter (prod, lecture seule)
```sql
select count(*) filter (where (e->>'offen')::boolean and e->>'art' = 'baustelle_geloescht') as unterbrochen,
       count(*) filter (where (e->>'offen')::boolean) as offen_alle_arten,
       min(e->>'begonnenAm') filter (where (e->>'offen')::boolean) as aelteste
  from app_state a, json_array_elements(coalesce(nullif(a.value,''),'[]')::json) e
 where a.key = 'state:kaskade_journal' and json_typeof(e) = 'object';
```

## Preuve
`src/__tests__/kaskade-leiste-1117/kaskade-leiste-kompakt.test.jsx`.

## Retour arrière
Retirer la clé de `read_from` : effet à la relecture de la carte (5 minutes).

## 18.11.2026 — Un dialogue ouvert n'est plus jamais couvert

Constat du R9 au staging 1b38 (M6) :
- à 390 : PASS ;
- à 1280 : FAIL. La liste ouverte monte à 184 px. La barre (`.off-leiste`, sticky, z-index 9800) couvre « Speichern » et le haut de LN drehen (voile `.datei-vorschau-bg`, z-index 120).

Ce qui change, sous la même clé :
- Tant qu'un dialogue modal est ouvert (`[aria-modal="true"]` ou `<dialog open>`), la liste se replie, à toute largeur.
- La barre passe alors sous tout voile de la maison : `z-index: 1` par `data-unter-dialog` dans kaskadeListe.css.
- Quand le dialogue se ferme, la barre revient comme avant (ouverte au bureau, repliée au téléphone).
- Sous AUS, ou avec une seule entrée, rien n'est observé et rien ne change.

Comment c'est fait :
- L'observation passe par un MutationObserver sur `body` (`useKaskadeDialogOffen`, dans kaskadeLeiste.js).
- Il n'est posé que si la liste est repliable.

Banc : `src/__tests__/kaskade-leiste-1117/kaskade-dialog-chromium.test.js`, dans un vrai Chromium, avec les vraies règles CSS, à 1280 et à 390.
- Rouge sur 1b38179e1e : à 1280, et aussi à 390 (la barre repliée, 39 px, couvre un bouton posé à 18 px du haut).
- Vert avec le correctif.
