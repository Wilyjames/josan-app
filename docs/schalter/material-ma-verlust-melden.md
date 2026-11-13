# Interrupteur `material.ma_verlust_melden` (AUS par défaut)

**H-MAT-VERLUST, volet MA** (12.11.2026, réponse du propriétaire, porteur M1.ba-16) : le MA déclare lui-même une perte depuis son app ; le bureau la voit et la traite.

## Deux clés, et pourquoi
| clé | valeur | lue par | rôle |
|---|---|---|---|
| `material:verlust_nachtraeglich` | `an` | le client (`schalterAn`) et la porte `material_verlust_nachtraeglich` | H-MAT : la feuille de perte du bureau |
| `material.ma_verlust_melden` | `ein` | la forme « schalter » de `app_state_ma_pruefen` (20261111429305) et le client (`verlustMaAn`) | ce volet : la déclaration du MA |

La forme « schalter » du serveur ne lit que la valeur `ein`, et on ne réécrit pas une migration posée. La partie MA a donc sa propre clé, sur le modèle d'A7 (`material.ma_nicht_erhalten`).
- Le bouton du MA n'apparaît que si **les deux** clés sont allumées.
- Si une seule est allumée, quelle qu'elle soit, le MA ne voit rien : c'est l'écran d'aujourd'hui, identique à l'octet près (bancs ① et ④).

## Ce qu'il fait
- **AUS** (défaut) : aucun bouton chez le MA. La règle serveur juge `verlustMeldungenMa` comme avant (`gleich`) et refuse toute écriture du MA (42501).
- **EIN** : dans « Mein Material », le MA a un bouton « Verlust melden ».
  - Il choisit la Baustelle (celles où il a eu du matériel, passées comprises), l'Artikel et la Menge. Le motif est obligatoire ; la date de constatation et la photo sont facultatives.
  - La déclaration va dans `state:material.verlustMeldungenMa`. **Le Bestand ne bouge pas.**
  - Le serveur n'accepte qu'une entrée NEUVE à son nom (`nur_neu`, `kein_weg`, `eigen: name:gemeldetVon`).
- **Le bureau** (profils Material, sous `material:verlust_nachtraeglich`) voit « Verlustmeldungen (MA) (N) » en tête de Verfolgung et de Lage.
  - « Übernehmen » ouvre la feuille H-MAT pré-remplie. Le Bestand baisse à ce moment-là, une seule fois, et la déclaration est fermée.
  - « Ablehnen » exige un motif.
  - La décision va dans `verlustMeldungenMaEntscheid` (le MA ne l'écrit jamais), et l'entrée du MA n'est jamais modifiée. Tout est tracé au Verlauf, et une glocke part vers `dispo:material`.

## Prérequis
- Migration `20261112418530_material_ma_verlust_melden.sql`, qui pose seulement la partie `teile.verlustMeldungenMa`. Numéro attribué par M1, relecture A.mig.
- H-MAT (`20261112418401`) pour le traitement du bureau.

## Allumer / éteindre
```sql
update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"material.ma_verlust_melden":"ein"}'::jsonb where key = 'read_from';
update public.app_config set value = value - 'material.ma_verlust_melden' where key = 'read_from';
```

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

## Risque accepté (comme A7)
`eigen` se juge par le NOM : un homonyme pourrait déclarer au nom de l'autre. Le bureau voit le nom avant de trancher, et rien ne bouge sans lui.

## Preuve avant d'allumer en prod
En staging, avec un compte MA et un profil Material :
1. le MA déclare, et le Bestand reste le même ;
2. le bureau voit la déclaration, l'« Übernehmen », et le Bestand baisse une fois ;
3. le bureau rejette une autre déclaration avec un motif ;
4. avec la clé éteinte, le MA ne voit aucun bouton et le serveur refuse son écriture.

## Bancs
- `src/__tests__/h-mat-verlust/verlust-ma.test.jsx` (client, écran AUS à l'octet, bureau)
- `src/__tests__/h-mat-verlust/verlust-ma-pglite.test.js` (règle serveur, toutes migrations, sous RLS)
