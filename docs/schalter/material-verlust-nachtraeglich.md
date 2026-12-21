# Interrupteur `material:verlust_nachtraeglich` (AUS par défaut)

**H-MAT-VERLUST**, hotfix du propriétaire du 12.11.2026, porteur M1.ba-05 : signaler la perte d'un matériel, même sur une Baustelle passée.

## Ce qu'il fait
- **AUS** (défaut) : aucun bouton. L'écran Material est exactement celui d'aujourd'hui, et la porte serveur refuse (42501).
- **EIN** : un bouton « Verlust melden » en tête de Verfolgung et de Lage, pour les profils qui écrivent déjà le matériel. Il ouvre la feuille « Material als verloren melden ».
  - Une sortie encore ouverte sur (Baustelle, Artikel) : on passe par `verlustBuchen`, la règle d'aujourd'hui, inchangée.
  - Aucune sortie ouverte : une écriture « Verlust (nachträglich) » va dans `state:material.verlusteNachtraeglich`.
    - Le Bestand baisse et l'écriture est datée du jour de la déclaration.
    - Aucune semaine passée et aucun mois clos ne sont réécrits.
    - Elle est tracée au Verlauf et annulable (Stornieren, qui rend le Bestand).

## Prérequis
Migration `20261112418401_material_verlust_nachtraeglich.sql`, qui crée `public.material_verlust_nachtraeglich`. Numéro attribué par A (travail/NUMEROS.md) ; relecture A.mig.

## Allumer / éteindre
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"material:verlust_nachtraeglich":"an"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'material:verlust_nachtraeglich' where key = 'read_from';
```

## Preuve avant d'allumer en prod
En staging, avec un profil Material :
1. une perte sur une Baustelle terminée ;
2. le Bestand qui baisse ;
3. la ligne de Verlauf ;
4. le Storno qui rend le Bestand ;
5. un profil Fuhrpark qui ne voit pas le bouton et que la porte refuse.

## Bancs
- `src/__tests__/h-mat-verlust/verlust-nachtraeglich.test.jsx` (client et écran)
- `src/__tests__/h-mat-verlust/verlust-nachtraeglich-pglite.test.js` (porte serveur)

## Volet MA (12.11.2026)
Le MA peut aussi déclarer une perte depuis son app, et le bureau la traite ici (« Verlustmeldungen (MA) »).

**La déclaration du MA demande les DEUX clés :**
- `material:verlust_nachtraeglich` = `an` ;
- ET `material.ma_verlust_melden` = `ein`.

**Si une seule est allumée, le MA ne voit rien** : aucun bouton, et son écran est celui d'aujourd'hui à l'octet. Les bancs `verlust-ma.test.jsx` ① et ④ couvrent chaque cas : une seule clé, l'autre seule, les deux.

Fiche détaillée : `docs/schalter/material-ma-verlust-melden.md`.

## Ordre d'allumage (décision M1, 12.11.2026)
**Allumer : d'abord H-MAT, puis la clé MA.**
1. `material:verlust_nachtraeglich` = `an` : le bureau voit sa feuille de perte, et la liste « Verlustmeldungen (MA) » quand il y en a.
2. Ensuite seulement, `material.ma_verlust_melden` = `ein` : le MA voit son bouton.

**Éteindre : dans l'ordre inverse.**
1. D'abord, retirer `material.ma_verlust_melden` : le MA ne voit plus rien et le serveur refuse ses nouvelles déclarations.
2. Ensuite, retirer `material:verlust_nachtraeglich`.

**RÈGLE ABSOLUE : la clé `material.ma_verlust_melden` ne s'allume JAMAIS avant `material:verlust_nachtraeglich`.** Elle s'éteint toujours la première.

Pourquoi la porte serveur ne peut pas exiger les deux clés (question de M1, 12.11.2026) :
- La seule forme conditionnelle de la règle MA, `schalter` (20261111429305), lit **une** clé et la compare au littéral `'ein'`.
- Une forme imbriquée (`ein` → une deuxième forme `schalter`) exigerait `material:verlust_nachtraeglich = 'ein'`.
- Or cette clé vaut `'an'` : c'est la valeur que lisent la porte H-MAT `material_verlust_nachtraeglich` (20261112418401, déjà relue OUI) et le client (`schalterAn`).
- Ajouter une forme qui lise `'an'` voudrait dire réécrire `app_state_ma_pruefen`, une fonction partagée par toutes les règles MA. Cela sort de 418530, qui ne pose que la partie `verlustMeldungenMa`.
- Conséquence : seul l'ordre d'allumage protège.

Si l'ordre n'était pas respecté, l'effet resterait borné :
- le MA ne voit aucun bouton (il faut les deux clés côté client) ;
- une écriture directe ne pourrait que DÉCLARER à son nom, sans toucher le Bestand ;
- la déclaration apparaîtrait au bureau dès que H-MAT serait allumée.

Pourquoi cet ordre :
- La règle serveur du MA ne lit QUE `material.ma_verlust_melden`.
- Si cette clé est allumée seule, le serveur accepterait une déclaration que le bureau ne peut pas encore voir ; le banc PGlite ④ le prouve.
- Avec cet ordre, ce cas ne se produit jamais.
