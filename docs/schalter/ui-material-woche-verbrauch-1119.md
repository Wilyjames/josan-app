# `ui:material_woche_verbrauch_1119` — Material : bandeau de la semaine, une ligne par article et Baustelle, consommation lue dans `mat.verbrauch`

**État livré : AUS.** Interrupteur CLIENT d'écran (lu par `kastenKarte()` dans `MaterialView`, `src/legacy/App.jsx`), aucune
migration, aucune écriture, hors paie. Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée
`"ui:material_woche_verbrauch_1119"`. Seule la valeur `"an"` allume ; absente ou autre = AUS (le comportement de
444f0ee967, octet pour octet).

## Origine
3e partie du lot n°451 (`m6/hf-oublis-ob01-appjsx-2-1119`, d34c48b3de ; audit M6, oublis u-app3-c : D7, material-4,
material-6), **sortie** du lot paie (voir `lohn-toggleab-garde-1119.md`). Recalée ici sur la tête T1 (444f0ee967) :
material-6 lisait des mouvements `typ: "verbrauch"` dans `mat.bewegungen` ; sur la prod la consommation confirmée vit dans
le tiroir `mat.verbrauch` (`useMaterial`, écrit par `verbrauchBuchen`) et se somme par `verbrauch30Je`
(`src/modules/material/bestandslage.js`, BA-05). C7 (démo `seedeDemoMaterial`) et E1 ne sont pas repris.

| | AUS | AN (`"an"`) |
|---|---|---|
| material-4 — onglet **Woche**, bandeau « MATERIAL-AUSGANG ANNULLIERT (n) » | compte les annulations de **toutes** les semaines chargées | seulement celles de la semaine affichée (`v.tag === week.tag`) ; sans semaine : toutes |
| material-4 — onglet **Bestand**, cascade « MATERIAL-AUSGANG ANNULLIERT » | toutes (`stornoMat`) | toutes (inchangé : `stornoMat`) ; le bandeau Woche lit `stornoMatWoche` |
| D7 — onglet **Lage** (`MaterialLage`, positions dehors / defekt) | une ligne par **jour** planifié : la même position comptée autant de fois que de jours (Bestandslage, « Verluste & Schäden », « Liegt draußen… ») | une ligne par Material (artikelId, sinon nom) et Baustelle : la plus récente |
| material-6 — onglet **Lage**, volet « Überbestand — Geld, das im Regal liegt » | `verbrauch30 = a.verbrauch30`, champ que la fiche ne porte jamais : le volet ne s'affiche pas | somme des lignes non stornierten de `mat.verbrauch` sur 30 jours (jour Berlin de la Schicht) ; aucune ligne : `0` pour un article `verbrauchbar` (→ « nie verbraucht »), inconnu pour un durable ou non renseigné ; tiroir pas encore lu : inconnu |

## Fichiers
- `src/legacy/App.jsx` — 6 lignes **remplacées** (734 import `verbrauch30Je` ; 15508 `matWocheAn`, `stornoMatWoche`, `matV30` ; 15635-15636 bandeau Woche ; 15766 D7 ; 15776 material-6), 22520 lignes.

## Banc
`src/__tests__/m8-material-woche-verbrauch-1122/material-woche-verbrauch.test.js` — joue le vrai texte d'App.jsx :
AUS (absente, "aus", "ein", "AN") identique aux lignes de 444f0ee967 ; AN : bandeau Woche, cascade Bestand, D7,
verbrauch30 (somme, storniert, fenêtre, durable, tiroir non lu, ancienne source ignorée). 6 rouges / 15 sur 444f0ee967.

## Allumage / retour
```sql
update public.app_config set value = value || '{"ui:material_woche_verbrauch_1119":"an"}'::jsonb where key = 'read_from';
```
Retour : `update public.app_config set value = value - 'ui:material_woche_verbrauch_1119' where key = 'read_from';`

`ETAT-CIBLE.json` : pas d'entrée (clé client, aucune migration — comme les autres `ui:*`). `echtzeitKarte.js` : inchangée
(`node scripts/echtzeit-karte.mjs --check` : à jour ; la clé n'est lue que par App.jsx).

**Profil** : jedes Profil mit der Ansicht „material“ (Standard: Administrator, Geschäftsführung, Teamleiter, Einsatzleitung, Materialwirtschaft, Qualitätsmanagement; die Rechte-Matrix kann sie öffnen oder schließen); die Mitarbeiter-App ist nicht betroffen. Beleg: `src/legacy/App.jsx:5735` (`view==="material"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
